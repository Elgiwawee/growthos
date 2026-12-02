"""Tenancy application services. This is the module's public interface."""

from __future__ import annotations

import logging
import secrets
import uuid

from django.db import transaction
from django.utils.text import slugify as django_slugify
from shared.db import set_db_tenant
from shared.errors import DomainError
from shared.tenant import TenantContext, current_tenant, require_tenant, tenant_context

from modules.tenancy.models import Membership, Organisation, Role, Workspace

logger = logging.getLogger("growthos.tenancy")

# Public interface. Other modules import Role from here, never from ``models``.
__all__ = [
    "Role",
    "active_membership",
    "add_membership",
    "create_organisation",
    "create_workspace",
    "list_user_memberships",
    "list_workspaces",
    "require_membership",
    "require_roles",
    "switch_organisation",
]

ROLE_LABELS = {
    Role.ORG_ADMIN: "Organisation admin",
    Role.CONSULTANT: "Consultant",
    Role.CLIENT: "Client",
    Role.TEAM_MEMBER: "Team member",
}


def _slugify(value: str, max_length: int = 60) -> str:
    slug = django_slugify(value)[:max_length].strip("-")
    return slug or "organisation"


def _unique_org_slug(name: str) -> str:
    base = _slugify(name, 50)
    for _ in range(10):
        candidate = f"{base}-{secrets.token_hex(3)}"
        if not Organisation.objects.filter(slug=candidate).exists():
            return candidate
    raise DomainError("slug_unavailable", "Could not allocate an organisation slug.")


def _unique_workspace_slug(organisation_id: uuid.UUID, name: str) -> str:
    base = _slugify(name, 50)
    for _ in range(10):
        candidate = f"{base}-{secrets.token_hex(2)}"
        exists = (
            Workspace.objects.unscoped()
            .filter(organisation_id=organisation_id, slug=candidate)
            .exists()
        )
        if not exists:
            return candidate
    raise DomainError("slug_unavailable", "Could not allocate a workspace slug.")


def create_organisation(
    *,
    user,
    name: str,
    organisation_id: uuid.UUID | None = None,
    default_workspace_name: str = "General",
) -> Organisation:
    """Create an Organisation, its first Workspace and the creator's owner membership.

    The caller may be unauthenticated (registration) or an existing user creating an
    additional Organisation. RLS is switched to the new Organisation for the inserts and
    restored to the previous context afterwards.
    """
    cleaned = " ".join(name.split())
    if len(cleaned) < 2 or len(cleaned) > 200:
        raise DomainError(
            "invalid_organisation_name", "Organisation name must be 2–200 characters."
        )

    org_id = organisation_id or uuid.uuid4()
    previous = current_tenant()
    with transaction.atomic():
        set_db_tenant(org_id, user.pk)
        context = TenantContext(
            organisation_id=org_id,
            user_id=user.pk,
            role=Role.ORG_ADMIN,
            source="organisation_creation",
        )
        try:
            with tenant_context(context):
                organisation = Organisation.objects.create(
                    id=org_id,
                    name=cleaned,
                    slug=_unique_org_slug(cleaned),
                    created_by=user,
                )
                workspace = Workspace.objects.unscoped().create(
                    organisation=organisation,
                    name=default_workspace_name,
                    slug=_unique_workspace_slug(org_id, default_workspace_name),
                    created_by=user,
                )
                Membership.objects.unscoped().create(
                    organisation=organisation,
                    user=user,
                    role=Role.ORG_ADMIN,
                )
                from modules.governance.services import record_audit

                record_audit(
                    action="organisation.created",
                    resource_type="organisation",
                    resource_id=str(organisation.pk),
                    details={
                        "name": organisation.name,
                        "workspace_id": str(workspace.pk),
                        "role": Role.ORG_ADMIN,
                    },
                )
        finally:
            if previous is not None:
                set_db_tenant(previous.organisation_id, previous.user_id)
    return organisation


def add_membership(
    *,
    organisation_id: uuid.UUID,
    user,
    role: str,
    actor=None,
) -> Membership:
    context = require_tenant()
    if context.organisation_id != organisation_id:
        raise DomainError(
            "cross_tenant_denied",
            "Membership creation is outside the active Organisation.",
            status_code=403,
        )
    if role not in Role.values:
        raise DomainError("invalid_role", "Unknown role.")
    membership, created = Membership.objects.unscoped().get_or_create(
        organisation_id=organisation_id,
        user=user,
        defaults={"role": role},
    )
    if not created and membership.role != role:
        membership.role = role
        membership.save(update_fields=["role"])
    return membership


def require_membership(user, *, organisation_id: uuid.UUID | None = None) -> Membership:
    context = current_tenant()
    target = organisation_id or (context.organisation_id if context else None)
    if target is None:
        raise DomainError("organisation_required", "Select an Organisation first.", status_code=400)

    membership = (
        Membership.objects.unscoped()
        .select_related("organisation")
        .filter(user=user, organisation_id=target, is_active=True)
        .first()
    )
    if membership is None:
        logger.warning("Membership denied for user=%s org=%s", user.pk, target)
        raise DomainError(
            "forbidden",
            "You do not have access to this Organisation.",
            status_code=403,
        )
    return membership


def require_roles(
    user, roles: set[str] | frozenset[str], *, organisation_id: uuid.UUID | None = None
) -> Membership:
    membership = require_membership(user, organisation_id=organisation_id)
    if membership.role not in roles:
        _audit_denial(membership, required_roles=sorted(roles))
        raise DomainError(
            "forbidden",
            "Your role does not permit this action.",
            status_code=403,
            extra={"required_roles": sorted(roles)},
        )
    return membership


def _audit_denial(membership: Membership, *, required_roles: list[str]) -> None:
    context = current_tenant()
    if context is None:
        return
    try:
        from modules.governance.services import record_audit

        record_audit(
            action="permission.denied",
            resource_type="membership",
            resource_id=str(membership.pk),
            outcome="denied",
            details={"role": membership.role, "required_roles": required_roles},
        )
    except Exception:  # pragma: no cover - auditing must not leak or replace the 403
        logger.exception("Failed to record permission denial audit event")


def list_user_memberships(user) -> list[Membership]:
    # Deliberately cross-Organisation: this is the caller's own membership discovery.
    return list(
        Membership.objects.unscoped()
        .select_related("organisation")
        .filter(user=user, is_active=True)
        .order_by("created_at")
    )


def active_membership(user) -> Membership | None:
    context = current_tenant()
    if context is None:
        return None
    return require_membership(user, organisation_id=context.organisation_id)


def create_workspace(*, user, name: str) -> Workspace:
    membership = require_roles(user, {Role.ORG_ADMIN, Role.CONSULTANT})
    cleaned = " ".join(name.split())
    if len(cleaned) < 2 or len(cleaned) > 200:
        raise DomainError("invalid_workspace_name", "Workspace name must be 2–200 characters.")
    workspace = Workspace.objects.create(
        organisation_id=membership.organisation_id,
        name=cleaned,
        slug=_unique_workspace_slug(membership.organisation_id, cleaned),
        created_by=user,
    )
    from modules.governance.services import record_audit

    record_audit(
        action="workspace.created",
        resource_type="workspace",
        resource_id=str(workspace.pk),
        details={"name": workspace.name},
    )
    return workspace


def list_workspaces(user) -> list[Workspace]:
    require_membership(user)
    return list(Workspace.objects.all().order_by("created_at"))


def switch_organisation(*, user, organisation_id: uuid.UUID) -> Membership:
    membership = require_membership(user, organisation_id=organisation_id)
    return membership
