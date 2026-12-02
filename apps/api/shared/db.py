"""PostgreSQL session helpers used by tenant middleware and privileged setup paths."""

from __future__ import annotations

from uuid import UUID

from django.db import connection


def set_db_tenant(organisation_id: UUID | str, user_id: UUID | str | None) -> None:
    """Set the RLS session variables for the current transaction (PostgreSQL only)."""
    if connection.vendor != "postgresql":
        return
    with connection.cursor() as cursor:
        cursor.execute(
            "SELECT set_config('growthos.organisation_id', %s, true)",
            [str(organisation_id)],
        )
        cursor.execute(
            "SELECT set_config('growthos.user_id', %s, true)",
            [str(user_id) if user_id else ""],
        )


def set_db_user(user_id: UUID | str | None) -> None:
    if connection.vendor != "postgresql":
        return
    with connection.cursor() as cursor:
        cursor.execute(
            "SELECT set_config('growthos.user_id', %s, true)",
            [str(user_id) if user_id else ""],
        )


def set_db_role_runtime() -> None:
    """Assume the unprivileged runtime role. Must run inside a transaction."""
    if connection.vendor != "postgresql":
        return
    with connection.cursor() as cursor:
        cursor.execute("SET LOCAL ROLE growthos_runtime")
