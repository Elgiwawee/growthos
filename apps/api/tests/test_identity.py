"""Identity, session and tenant-context tests."""

from __future__ import annotations

import pytest
from django.core.cache import cache
from modules.identity.services import (
    authenticate_api_key,
    authenticate_credentials,
    create_api_key,
    establish_active_organisation,
    register_account,
    revoke_api_key,
)
from modules.tenancy.models import Membership, Role
from modules.tenancy.services import require_membership, require_roles
from rest_framework.test import APIClient
from shared.errors import DomainError
from shared.tenant import TenantContext, current_tenant, tenant_context

pytestmark = pytest.mark.django_db


def test_registration_creates_user_org_workspace_and_owner_membership(make_account):
    user, organisation = make_account(email="New.Owner@Example.test", organisation_name="Northwind")

    assert user.email == "new.owner@example.test"
    assert organisation.name == "Northwind"
    membership = Membership.objects.unscoped().get(user=user, organisation=organisation)
    assert membership.role == Role.ORG_ADMIN
    assert organisation.workspaces.unscoped().count() == 1


def test_registration_rejects_duplicate_email(make_account):
    make_account(email="dupe@example.test", organisation_name="First")
    with pytest.raises(DomainError) as exc:
        make_account(email="DUPE@example.test", organisation_name="Second")
    assert exc.value.code == "email_in_use"
    assert exc.value.status_code == 409


def test_registration_rejects_weak_password(db):
    with pytest.raises(DomainError) as exc:
        register_account(
            email="weak@example.test",
            password="password",
            full_name="Weak",
            organisation_name="Weak Co",
        )
    assert exc.value.code == "weak_password"


def test_password_is_hashed_with_argon2(make_account):
    user, _ = make_account(email="hash@example.test", organisation_name="Hash Co")
    assert user.password.startswith("argon2$")


def test_login_records_audit_entry(account_a):
    user, organisation = account_a
    cache.clear()
    authenticated = authenticate_credentials(
        email="owner.a@example.test",
        password="Correct-Horse-Battery-9",
        ip="127.0.0.1",
    )
    assert authenticated.pk == user.pk
    establish_active_organisation(user)
    from modules.governance.models import AuditEntry

    entries = AuditEntry.objects.unscoped().filter(organisation=organisation, action="auth.login")
    assert entries.count() == 1


def test_login_throttle_after_repeated_failures(user_a):
    cache.clear()
    for _ in range(5):
        with pytest.raises(DomainError):
            authenticate_credentials(
                email="owner.a@example.test", password="wrong-password", ip="10.0.0.1"
            )
    with pytest.raises(DomainError) as exc:
        authenticate_credentials(
            email="owner.a@example.test", password="Correct-Horse-Battery-9", ip="10.0.0.1"
        )
    assert exc.value.code == "rate_limited"


def test_tenant_manager_refuses_query_without_context(org_a):
    from modules.tenancy.models import Workspace

    with pytest.raises(Exception) as exc:
        list(Workspace.objects.all())
    assert "Tenant context is required" in str(exc.value)


def test_scoped_queryset_returns_only_active_organisation(org_a, org_b):
    from modules.tenancy.models import Workspace

    context = TenantContext(organisation_id=org_a.pk, source="test")
    with tenant_context(context):
        assert current_tenant() is not None
        workspaces = list(Workspace.objects.all())
    assert len(workspaces) == 1
    assert workspaces[0].organisation_id == org_a.pk


def test_cross_tenant_membership_is_denied(user_a, org_b):
    context = TenantContext(organisation_id=org_b.pk, user_id=user_a.pk, source="test")
    with tenant_context(context):
        with pytest.raises(DomainError) as exc:
            require_membership(user_a)
    assert exc.value.status_code == 403


def test_role_check_denies_team_member(team_member_a, org_a):
    context = TenantContext(organisation_id=org_a.pk, user_id=team_member_a.pk, source="test")
    with tenant_context(context):
        with pytest.raises(DomainError):
            require_roles(team_member_a, {Role.ORG_ADMIN})


def test_api_key_is_hashed_and_authenticates(org_a, user_a, account_a):
    context = TenantContext(organisation_id=org_a.pk, user_id=user_a.pk, source="test")
    with tenant_context(context):
        key, raw = create_api_key(user=user_a, name="CI key", scopes=["workspace.read"])
        assert raw.startswith("gos_")
        assert raw not in key.key_hash
        assert key.salt

        result = authenticate_api_key(raw)
        assert result is not None
        owner, authenticated = result
        assert owner.pk == user_a.pk
        assert authenticated.pk == key.pk
        assert authenticated.scopes == ["workspace.read"]

        revoke_api_key(user=user_a, key_id=key.pk)
    assert authenticate_api_key(raw) is None


def test_api_key_scope_format_is_validated(org_a, user_a):
    context = TenantContext(organisation_id=org_a.pk, user_id=user_a.pk, source="test")
    with tenant_context(context):
        with pytest.raises(DomainError) as exc:
            create_api_key(user=user_a, name="bad", scopes=["everything"])
    assert exc.value.code == "invalid_scopes"


def test_me_endpoint_returns_memberships(auth_client, org_a):
    response = auth_client.get("/v1/auth/me")
    assert response.status_code == 200
    payload = response.json()
    assert payload["user"]["email"] == "owner.a@example.test"
    assert len(payload["memberships"]) == 1
    assert payload["memberships"][0]["organisation"]["id"].startswith("org_")
    assert payload["active_organisation_id"] == str(org_a.pk)


def test_unauthenticated_request_is_rejected():
    client = APIClient()
    response = client.get("/v1/workspaces")
    assert response.status_code in (401, 403)


def test_workspace_creation_requires_admin(org_a, team_member_a):
    from tests.conftest import client_for

    client = client_for(team_member_a, org_a)
    response = client.post("/v1/workspaces", {"name": "Sneaky"}, format="json")
    assert response.status_code == 403
    assert response.json()["code"] == "forbidden"


def test_workspace_creation_audited_for_admin(auth_client, org_a):
    response = auth_client.post("/v1/workspaces", {"name": "Delivery"}, format="json")
    assert response.status_code == 201
    from modules.governance.models import AuditEntry

    assert (
        AuditEntry.objects.unscoped()
        .filter(organisation=org_a, action="workspace.created")
        .exists()
    )


def test_csrf_is_enforced_on_mutating_auth_routes():
    client = APIClient(enforce_csrf_checks=True)
    response = client.post(
        "/v1/auth/login",
        {"email": "nobody@example.test", "password": "irrelevant"},
        format="json",
    )
    assert response.status_code == 403
    assert response.json()["code"] == "csrf_failed"


def test_csrf_token_endpoint_sets_cookie():
    client = APIClient(enforce_csrf_checks=True)
    response = client.get("/v1/auth/csrf")
    assert response.status_code == 200
    assert "csrftoken" in response.cookies


def test_problem_details_shape_on_validation_error():
    client = APIClient()
    response = client.post("/v1/auth/register", {"email": "not-an-email"}, format="json")
    assert response.status_code == 400
    payload = response.json()
    assert payload["code"] == "validation_error"
    assert payload["status"] == 400
    assert "errors" in payload
    assert "X-Request-Id" in response.headers


def test_request_id_is_echoed():
    client = APIClient()
    response = client.get("/healthz", HTTP_X_REQUEST_ID="req_abc123")
    assert response.headers["X-Request-Id"] == "req_abc123"
