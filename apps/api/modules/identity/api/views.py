from __future__ import annotations

from django.contrib.auth import login, logout
from django.middleware.csrf import get_token
from django.utils.decorators import method_decorator
from django.views.decorators.csrf import csrf_protect, ensure_csrf_cookie
from drf_spectacular.utils import extend_schema
from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from shared.db import set_db_tenant
from shared.ids import public_id
from shared.tenant import TenantContext, current_tenant, tenant_context

from modules.governance.services import record_audit
from modules.identity.api.serializers import (
    ActiveOrganisationSerializer,
    CsrfSerializer,
    LoginSerializer,
    MeMembershipSerializer,
    MeSerializer,
    RegisterResponseSerializer,
    RegisterSerializer,
    UserSerializer,
)
from modules.identity.services import (
    authenticate_credentials,
    establish_active_organisation,
    record_logout,
    register_account,
)
from modules.tenancy.services import (
    ROLE_LABELS,
    list_user_memberships,
    switch_organisation,
)


def user_payload(user) -> dict:
    return UserSerializer(
        {
            "id": public_id("usr", user.pk),
            "email": user.email,
            "full_name": user.full_name,
            "is_staff": user.is_staff,
            "mfa_enabled": user.mfa_enabled,
        }
    ).data


def membership_payload(membership) -> dict:
    return {
        "id": public_id("mem", membership.pk),
        "organisation": {
            "id": public_id("org", membership.organisation_id),
            "name": membership.organisation.name,
            "slug": membership.organisation.slug,
            "created_at": membership.organisation.created_at,
        },
        "role": membership.role,
        "role_label": ROLE_LABELS.get(membership.role, membership.role),
        "created_at": membership.created_at,
    }


def me_payload(user, request) -> dict:
    memberships = list_user_memberships(user)
    active_id = request.session.get("active_organisation_id")
    return {
        "user": user_payload(user),
        "memberships": [membership_payload(item) for item in memberships],
        "active_organisation_id": active_id,
    }


@extend_schema(
    tags=["auth"],
    summary="Fetch a CSRF token and cookie",
    responses={200: CsrfSerializer},
)
class CsrfView(APIView):
    authentication_classes: list = []
    permission_classes = [AllowAny]

    @method_decorator(ensure_csrf_cookie)
    def get(self, request):
        return Response({"csrfToken": get_token(request)})


@extend_schema(
    tags=["auth"],
    summary="Create a user and first Organisation",
    request=RegisterSerializer,
    responses={201: RegisterResponseSerializer},
)
class RegisterView(APIView):
    authentication_classes: list = []
    permission_classes = [AllowAny]

    @method_decorator(csrf_protect)
    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        user, organisation = register_account(
            email=data["email"],
            password=data["password"],
            full_name=data["full_name"],
            organisation_name=data["organisation_name"],
        )
        login(request, user)
        request.session["active_organisation_id"] = str(organisation.pk)
        request.session.cycle_key()
        return Response(
            {
                "user": user_payload(user),
                "organisation": {
                    "id": public_id("org", organisation.pk),
                    "name": organisation.name,
                    "slug": organisation.slug,
                },
            },
            status=status.HTTP_201_CREATED,
        )


@extend_schema(
    tags=["auth"],
    summary="Sign in and start a session",
    request=LoginSerializer,
    responses={200: MeSerializer},
)
class LoginView(APIView):
    authentication_classes: list = []
    permission_classes = [AllowAny]

    @method_decorator(csrf_protect)
    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        ip = request.META.get("REMOTE_ADDR")
        user = authenticate_credentials(
            email=serializer.validated_data["email"],
            password=serializer.validated_data["password"],
            ip=ip,
        )
        active_org = establish_active_organisation(user)
        login(request, user)
        if active_org is not None:
            request.session["active_organisation_id"] = str(active_org)
        return Response(me_payload(user, request))


@extend_schema(
    tags=["auth"],
    summary="Sign out and revoke the session",
    request=None,
    responses={204: None},
)
class LogoutView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        record_logout(request.user)
        logout(request)
        return Response(status=status.HTTP_204_NO_CONTENT)


@extend_schema(
    tags=["auth"],
    summary="Current user and memberships",
    responses={200: MeSerializer},
)
class MeView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response(me_payload(request.user, request))


@extend_schema(
    tags=["auth"],
    summary="Select the active Organisation",
    request=ActiveOrganisationSerializer,
    responses={200: MeMembershipSerializer},
)
class ActiveOrganisationView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = ActiveOrganisationSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        from shared.ids import parse_public_id

        org_id = parse_public_id(serializer.validated_data["organisation_id"], "org")
        membership = switch_organisation(user=request.user, organisation_id=org_id)
        request.session["active_organisation_id"] = str(org_id)

        previous = current_tenant()
        set_db_tenant(org_id, request.user.pk)
        context = TenantContext(
            organisation_id=org_id,
            user_id=request.user.pk,
            role=membership.role,
            source="session",
        )
        with tenant_context(context):
            record_audit(
                action="auth.active_organisation_changed",
                resource_type="organisation",
                resource_id=str(org_id),
                details={
                    "role": membership.role,
                    "previous": str(previous.organisation_id) if previous else None,
                },
            )
        return Response(membership_payload(membership))
