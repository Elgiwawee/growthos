from __future__ import annotations

import pytest
from modules.identity.services import register_account
from modules.tenancy.models import Membership, Organisation, Workspace
from rest_framework.test import APIClient


@pytest.fixture
def make_account(db):
    def _make(
        *,
        email: str,
        organisation_name: str,
        password: str = "Correct-Horse-Battery-9",
        full_name: str = "Test Person",
    ):
        return register_account(
            email=email,
            password=password,
            full_name=full_name,
            organisation_name=organisation_name,
        )

    return _make


@pytest.fixture
def account_a(make_account):
    return make_account(email="owner.a@example.test", organisation_name="Alpha Consulting")


@pytest.fixture
def account_b(make_account):
    return make_account(email="owner.b@example.test", organisation_name="Beta Logistics")


@pytest.fixture
def user_a(account_a):
    return account_a[0]


@pytest.fixture
def org_a(account_a):
    return account_a[1]


@pytest.fixture
def user_b(account_b):
    return account_b[0]


@pytest.fixture
def org_b(account_b):
    return account_b[1]


@pytest.fixture
def workspace_a(org_a):
    return Workspace.objects.unscoped().get(organisation=org_a)


@pytest.fixture
def workspace_b(org_b):
    return Workspace.objects.unscoped().get(organisation=org_b)


@pytest.fixture
def auth_client(user_a, org_a):
    client = APIClient()
    client.force_login(user_a)
    session = client.session
    session["active_organisation_id"] = str(org_a.pk)
    session.save()
    return client


def client_for(user, organisation: Organisation) -> APIClient:
    client = APIClient()
    client.force_login(user)
    session = client.session
    session["active_organisation_id"] = str(organisation.pk)
    session.save()
    return client


@pytest.fixture
def team_member_a(org_a):
    from modules.identity.models import User

    user = User.objects.create_user(
        email="member.a@example.test",
        password="Correct-Horse-Battery-9",
        full_name="Team Member A",
    )
    Membership.objects.unscoped().create(organisation=org_a, user=user, role="team_member")
    return user


@pytest.fixture
def consultant_a(org_a):
    from modules.identity.models import User

    user = User.objects.create_user(
        email="consultant.a@example.test",
        password="Correct-Horse-Battery-9",
        full_name="Consultant A",
    )
    Membership.objects.unscoped().create(organisation=org_a, user=user, role="consultant")
    return user
