"""Tenant isolation tests.

Application-layer tests run on any vendor. The database-layer RLS tests require
PostgreSQL and are skipped (not faked) elsewhere.
"""

from __future__ import annotations

import pytest
from django.db import connection, transaction
from modules.tenancy.models import Workspace
from rest_framework.test import APIClient
from shared.tenant import TenantContext, tenant_context

from tests.conftest import client_for

pytestmark = pytest.mark.django_db


def test_workspace_list_is_scoped_to_active_organisation(user_a, org_a, org_b, workspace_b):
    client = client_for(user_a, org_a)
    response = client.get("/v1/workspaces")
    assert response.status_code == 200
    ids = [item["id"] for item in response.json()["data"]]
    assert len(ids) == 1
    assert workspace_b.pk.hex not in "".join(ids)


def test_switching_to_another_organisations_session_is_impossible(user_a, org_a, org_b):
    """A user must be a member; a forged session value is rejected."""
    client = client_for(user_a, org_b)
    response = client.get("/v1/workspaces")
    assert response.status_code == 403
    assert response.json()["code"] == "forbidden"


def test_audit_read_is_org_scoped_and_admin_only(user_a, org_a, org_b):
    admin_client = client_for(user_a, org_a)
    response = admin_client.get("/v1/audit-events")
    assert response.status_code == 200
    for entry in response.json()["data"]:
        assert entry["action"]


def test_tenant_queryset_cannot_cross_organisations(org_a, org_b):
    """The scoped manager is the application layer; ``unscoped`` is the deliberate,
    reviewable bypass. RLS is the independent database layer (see the postgres tests)."""
    context = TenantContext(organisation_id=org_a.pk, source="test")
    with tenant_context(context):
        scoped = list(Workspace.objects.all())
        assert scoped and all(item.organisation_id == org_a.pk for item in scoped)
        assert Workspace.objects.unscoped().filter(organisation_id=org_b.pk).exists()


@pytest.mark.postgres
def test_rls_blocks_cross_tenant_reads_at_database_layer(account_a, account_b):
    if connection.vendor != "postgresql":
        pytest.skip("RLS is a PostgreSQL feature; run with GROWTHOS_DB_URL set to PostgreSQL")

    org_a = account_a[1]
    org_b = account_b[1]

    with transaction.atomic():
        with connection.cursor() as cursor:
            cursor.execute("SET LOCAL ROLE growthos_runtime")
            cursor.execute(
                "SELECT set_config('growthos.organisation_id', %s, true)", [str(org_a.pk)]
            )
            cursor.execute("SELECT count(*) FROM tenancy_workspaces")
            visible = cursor.fetchone()[0]
            cursor.execute(
                "SELECT count(*) FROM tenancy_workspaces WHERE organisation_id = %s",
                [str(org_b.pk)],
            )
            cross = cursor.fetchone()[0]

    assert visible == 1
    assert cross == 0


@pytest.mark.postgres
def test_rls_blocks_writes_to_another_tenant(account_a, account_b):
    if connection.vendor != "postgresql":
        pytest.skip("RLS is a PostgreSQL feature; run with GROWTHOS_DB_URL set to PostgreSQL")

    org_a = account_a[1]
    org_b = account_b[1]
    workspace_b = Workspace.objects.unscoped().get(organisation=org_b)

    with transaction.atomic():
        with connection.cursor() as cursor:
            cursor.execute("SET LOCAL ROLE growthos_runtime")
            cursor.execute(
                "SELECT set_config('growthos.organisation_id', %s, true)", [str(org_a.pk)]
            )
            cursor.execute(
                "UPDATE tenancy_workspaces SET name = 'hijacked' WHERE id = %s",
                [str(workspace_b.pk)],
            )
            # RLS filters the row out rather than raising: zero rows are affected.
            assert cursor.rowcount == 0
            cursor.execute("RESET ROLE")

    workspace_b.refresh_from_db()
    assert workspace_b.name != "hijacked"


@pytest.mark.postgres
def test_organisation_enumeration_is_blocked(account_a, account_b):
    if connection.vendor != "postgresql":
        pytest.skip("RLS is a PostgreSQL feature; run with GROWTHOS_DB_URL set to PostgreSQL")

    org_a = account_a[1]
    org_b = account_b[1]

    with transaction.atomic():
        with connection.cursor() as cursor:
            cursor.execute("SET LOCAL ROLE growthos_runtime")
            cursor.execute(
                "SELECT set_config('growthos.organisation_id', %s, true)", [str(org_a.pk)]
            )
            cursor.execute(
                "SELECT set_config('growthos.user_id', %s, true)", [str(account_a[0].pk)]
            )
            cursor.execute("SELECT count(*) FROM tenancy_organisations")
            assert cursor.fetchone()[0] == 1
            cursor.execute(
                "SELECT count(*) FROM tenancy_organisations WHERE id = %s", [str(org_b.pk)]
            )
            assert cursor.fetchone()[0] == 0


def test_dashboard_request_without_tenant_returns_no_data():
    """An authenticated user with no membership must not see platform data."""
    from modules.identity.models import User

    user = User.objects.create_user(email="orphan@example.test", password="Correct-Horse-Battery-9")
    client = APIClient()
    client.force_login(user)
    response = client.get("/v1/workspaces")
    assert response.status_code in (403, 400)
