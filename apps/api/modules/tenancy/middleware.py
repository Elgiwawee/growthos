"""Tenant-context middleware.

Tenant resolution belongs to the tenancy module, not to ``shared``: the shared layer
must not depend on any domain module (Handbook Part IV.4). Identity is reached through
its public service interface only.
"""

from __future__ import annotations

from collections.abc import Callable

from django.db import connection, transaction
from django.http import HttpRequest, HttpResponse, JsonResponse
from shared.tenant import (
    TenantContext,
    clear_tenant,
    reset_tenant,
    set_tenant,
)

from modules.identity.services import authenticate_api_key
from modules.tenancy.models import Membership

TENANT_PATHS = ("/v1/",)


def _header(request: HttpRequest, name: str) -> str:
    return request.headers.get(name, "")


def _resolve_session_tenant(request: HttpRequest) -> TenantContext | None:
    user = getattr(request, "user", None)
    if user is None or not getattr(user, "is_authenticated", False):
        return None

    memberships = Membership.objects.unscoped().filter(user=user)
    active_id = (
        request.session.get("active_organisation_id") if hasattr(request, "session") else None
    )
    membership = None
    if active_id:
        # A stale or forged active Organisation must never silently fall back to another
        # membership: that would let a client probe a tenant it cannot access. The
        # middleware turns this case into an explicit 403.
        membership = memberships.filter(organisation_id=active_id).first()
        if membership is None:
            request.tenant_denied = True  # type: ignore[attr-defined]
            return None
    if membership is None:
        membership = memberships.order_by("created_at").first()
        if membership is not None and hasattr(request, "session"):
            request.session["active_organisation_id"] = str(membership.organisation_id)
    if membership is None:
        return None
    return TenantContext(
        organisation_id=membership.organisation_id,
        user_id=user.pk,
        role=membership.role,
        source="session",
    )


def _resolve_api_key_tenant(request: HttpRequest) -> TenantContext | None:
    header = _header(request, "Authorization")
    if not header.startswith("Bearer gos_"):
        return None

    result = authenticate_api_key(header.removeprefix("Bearer ").strip())
    if result is None:
        return None
    user, api_key = result
    request.user = user  # type: ignore[attr-defined]
    request.api_key = api_key  # type: ignore[attr-defined]
    return TenantContext(
        organisation_id=api_key.organisation_id,
        user_id=user.pk,
        role=None,
        source="api_key",
    )


def _apply_database_tenant(context: TenantContext | None, user_id) -> None:
    """Switch to the unprivileged runtime role and set the RLS session variables.

    Runs for every /v1 request, including anonymous auth endpoints, so a bug cannot
    accidentally query tenant tables under the migration/owner role. Must run inside a
    transaction: SET LOCAL is scoped to it.
    """
    if connection.vendor != "postgresql":
        return
    with connection.cursor() as cursor:
        cursor.execute("SET LOCAL ROLE growthos_runtime")
        cursor.execute(
            "SELECT set_config('growthos.organisation_id', %s, true)",
            [str(context.organisation_id) if context else ""],
        )
        cursor.execute(
            "SELECT set_config('growthos.user_id', %s, true)",
            [
                str(context.user_id)
                if context and context.user_id
                else (str(user_id) if user_id else "")
            ],
        )


class TenantContextMiddleware:
    def __init__(self, get_response: Callable[[HttpRequest], HttpResponse]) -> None:
        self.get_response = get_response

    def __call__(self, request: HttpRequest) -> HttpResponse:
        if not request.path.startswith(TENANT_PATHS):
            return self.get_response(request)

        context = _resolve_session_tenant(request) or _resolve_api_key_tenant(request)

        if getattr(request, "tenant_denied", False) and not request.path.startswith("/v1/auth/"):
            from shared.errors import _problem

            return JsonResponse(
                _problem(
                    code="forbidden",
                    title="Forbidden",
                    status_code=403,
                    detail="You do not have access to this Organisation.",
                ),
                status=403,
            )

        user = getattr(request, "user", None)
        user_id = user.pk if user is not None and getattr(user, "is_authenticated", False) else None
        if context is not None:
            request.tenant = context  # type: ignore[attr-defined]

        with transaction.atomic():
            _apply_database_tenant(context, user_id)
            token = set_tenant(context) if context is not None else None
            try:
                response = self.get_response(request)
            finally:
                if token is not None:
                    reset_tenant(token)
                clear_tenant()
            return response
