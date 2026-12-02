"""Opaque, prefixed public identifiers (Handbook VII.3)."""

from __future__ import annotations

from uuid import UUID

from shared.errors import DomainError

PREFIXES = {
    "user": "usr",
    "organisation": "org",
    "workspace": "ws",
    "membership": "mem",
    "audit": "aud",
    "policy": "pol",
    "apikey": "key",
}


def public_id(prefix: str, value: UUID) -> str:
    return f"{prefix}_{value.hex}"


def parse_public_id(value: str, prefix: str) -> UUID:
    expected = f"{prefix}_"
    if not value.startswith(expected):
        raise DomainError("invalid_id", f"Expected an identifier beginning with '{expected}'.")
    raw = value[len(expected) :]
    try:
        return UUID(hex=raw)
    except (ValueError, AttributeError) as exc:
        raise DomainError("invalid_id", "Malformed identifier.") from exc
