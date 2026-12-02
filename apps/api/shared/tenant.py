"""Request-scoped tenant context and tenant-aware ORM primitives.

The context is set only from an authenticated credential (session membership or API key)
and is propagated to jobs explicitly. A query on a tenant-owned model without context
fails closed; platform code must use ``.unscoped()`` deliberately and be reviewed.
"""

from __future__ import annotations

from collections.abc import Iterator
from contextlib import contextmanager
from contextvars import ContextVar, Token
from dataclasses import dataclass
from uuid import UUID

from django.db import models


class TenantContextMissing(RuntimeError):
    """Raised when tenant-owned data is accessed without an organisation context."""


@dataclass(frozen=True)
class TenantContext:
    organisation_id: UUID
    user_id: UUID | None = None
    role: str | None = None
    workspace_id: UUID | None = None
    source: str = "session"

    def __post_init__(self) -> None:
        if not isinstance(self.organisation_id, UUID):
            raise TypeError("organisation_id must be a UUID")


_tenant: ContextVar[TenantContext | None] = ContextVar("growthos_tenant", default=None)
_request_id: ContextVar[str | None] = ContextVar("growthos_request_id", default=None)


def set_tenant(context: TenantContext) -> Token[TenantContext | None]:
    return _tenant.set(context)


def reset_tenant(token: Token[TenantContext | None]) -> None:
    _tenant.reset(token)


def clear_tenant() -> None:
    _tenant.set(None)


def current_tenant() -> TenantContext | None:
    return _tenant.get()


def require_tenant() -> TenantContext:
    context = _tenant.get()
    if context is None:
        raise TenantContextMissing(
            "Tenant context is required for this operation. Refusing to access tenant data."
        )
    return context


@contextmanager
def tenant_context(context: TenantContext) -> Iterator[TenantContext]:
    token = set_tenant(context)
    try:
        yield context
    finally:
        reset_tenant(token)


def set_request_id(value: str) -> Token[str | None]:
    return _request_id.set(value)


def reset_request_id(token: Token[str | None]) -> None:
    _request_id.reset(token)


def current_request_id() -> str | None:
    return _request_id.get()


class TenantQuerySet(models.QuerySet):
    """QuerySet used by TenantManager. Never returns rows from another Organisation."""

    def unscoped(self) -> TenantQuerySet:
        """Explicit, reviewable bypass for platform code (e.g. membership discovery)."""
        return self


class TenantManager(models.Manager):
    def get_queryset(self) -> TenantQuerySet:
        context = require_tenant()
        return TenantQuerySet(self.model, using=self._db).filter(
            organisation_id=context.organisation_id
        )

    def unscoped(self) -> TenantQuerySet:
        return TenantQuerySet(self.model, using=self._db)
