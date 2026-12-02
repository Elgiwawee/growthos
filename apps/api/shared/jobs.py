"""Fail-closed tenant context for background jobs (Handbook II.4, II.9)."""

from __future__ import annotations

from collections.abc import Callable
from typing import Any, TypeVar
from uuid import UUID

from celery import Task

from shared.tenant import TenantContext, TenantContextMissing, current_tenant, tenant_context

T = TypeVar("T")


def job_tenant_context(
    organisation_id: str | UUID, *, user_id: str | UUID | None = None
) -> TenantContext:
    """Build a job context from an explicit payload. Missing/invalid values fail closed."""
    if not organisation_id:
        raise TenantContextMissing("Job payload has no organisation context; refusing to run.")
    try:
        org = UUID(str(organisation_id))
        user = UUID(str(user_id)) if user_id else None
    except (ValueError, TypeError) as exc:
        raise TenantContextMissing("Job payload has an invalid organisation context.") from exc
    return TenantContext(organisation_id=org, user_id=user, source="job")


def run_job_with_tenant[T](organisation_id: str | UUID, operation: Callable[[], T]) -> T:
    context = job_tenant_context(organisation_id)
    with tenant_context(context):
        return operation()


class TenantAwareTask(Task):
    """Base task that refuses to execute without a pre-set tenant context.

    The dispatcher is responsible for setting the context (from the job payload) before
    invoking the task. This guard prevents an accidental global query.
    """

    abstract = True

    def __call__(self, *args: Any, **kwargs: Any) -> Any:
        if current_tenant() is None:
            raise TenantContextMissing(
                "Background job started without tenant context; refusing to execute."
            )
        return super().__call__(*args, **kwargs)
