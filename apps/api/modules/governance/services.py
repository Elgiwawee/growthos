"""Governance application services: append-only audit and autonomy policy."""

from __future__ import annotations

import hashlib
import hmac
import json
import logging
from datetime import datetime
from typing import Any
from uuid import UUID

from django.conf import settings
from django.db import connection
from django.utils import timezone
from shared.errors import DomainError
from shared.ids import public_id
from shared.tenant import require_tenant

from modules.governance.models import AuditEntry, AutonomyPolicy
from modules.governance.policy import PLATFORM_CEILINGS, AutonomyLevel

logger = logging.getLogger("growthos.audit")

GENESIS_HASH = "0" * 64


def _canonical_payload(
    *,
    organisation_id: UUID,
    sequence: int,
    created_at: datetime,
    actor_type: str,
    actor_id: UUID | None,
    action: str,
    resource_type: str,
    resource_id: str,
    outcome: str,
    details: dict[str, Any],
    request_id: str,
) -> str:
    return json.dumps(
        {
            "organisation_id": str(organisation_id),
            "sequence": sequence,
            "created_at": created_at.isoformat(),
            "actor_type": actor_type,
            "actor_id": str(actor_id) if actor_id else None,
            "action": action,
            "resource_type": resource_type,
            "resource_id": resource_id,
            "outcome": outcome,
            "details": details,
            "request_id": request_id,
        },
        sort_keys=True,
        separators=(",", ":"),
        ensure_ascii=False,
    )


def _hash(previous_hash: str, payload: str) -> str:
    key = settings.AUDIT_HASH_KEY.encode()
    message = f"{previous_hash}:{payload}".encode()
    return hmac.new(key, message, hashlib.sha256).hexdigest()


def record_audit(
    *,
    action: str,
    resource_type: str,
    resource_id: str = "",
    outcome: str = "success",
    details: dict[str, Any] | None = None,
    actor_type: str = "user",
    actor_id: UUID | None = None,
    request_id: str | None = None,
) -> AuditEntry:
    context = require_tenant()
    actor = actor_id if actor_id is not None else context.user_id
    from shared.tenant import current_request_id

    created_at = timezone.now()
    clean_details = details or {}

    # Serialise chain append per Organisation. PostgreSQL advisory locks are
    # transaction-scoped; SQLite tests rely on Django's write transaction.
    with connection.cursor() as cursor:
        if connection.vendor == "postgresql":
            cursor.execute(
                "SELECT pg_advisory_xact_lock(hashtext(%s))",
                [str(context.organisation_id)],
            )

    last = (
        AuditEntry.objects.filter(organisation_id=context.organisation_id)
        .order_by("-sequence")
        .first()
    )
    sequence = (last.sequence + 1) if last else 1
    previous_hash = last.entry_hash if last else GENESIS_HASH
    rid = request_id if request_id is not None else (current_request_id() or "")
    payload = _canonical_payload(
        organisation_id=context.organisation_id,
        sequence=sequence,
        created_at=created_at,
        actor_type=actor_type,
        actor_id=actor,
        action=action,
        resource_type=resource_type,
        resource_id=resource_id,
        outcome=outcome,
        details=clean_details,
        request_id=rid,
    )
    entry = AuditEntry.objects.create(
        organisation_id=context.organisation_id,
        sequence=sequence,
        actor_type=actor_type,
        actor_id=actor,
        action=action,
        resource_type=resource_type,
        resource_id=resource_id,
        outcome=outcome,
        details=clean_details,
        request_id=rid,
        previous_hash=previous_hash,
        entry_hash=_hash(previous_hash, payload),
        created_at=created_at,
    )
    logger.info("audit %s %s %s", action, resource_type, resource_id)
    return entry


def verify_audit_chain(organisation_id: UUID) -> tuple[bool, str | None]:
    entries = (
        AuditEntry.objects.unscoped().filter(organisation_id=organisation_id).order_by("sequence")
    )
    previous = GENESIS_HASH
    expected_sequence = 1
    for entry in entries:
        if entry.sequence != expected_sequence:
            return False, f"sequence gap at {entry.sequence}"
        payload = _canonical_payload(
            organisation_id=entry.organisation_id,
            sequence=entry.sequence,
            created_at=entry.created_at,
            actor_type=entry.actor_type,
            actor_id=entry.actor_id,
            action=entry.action,
            resource_type=entry.resource_type,
            resource_id=entry.resource_id,
            outcome=entry.outcome,
            details=entry.details,
            request_id=entry.request_id,
        )
        if entry.previous_hash != previous:
            return False, f"previous hash mismatch at {entry.sequence}"
        if not hmac.compare_digest(entry.entry_hash, _hash(previous, payload)):
            return False, f"entry hash mismatch at {entry.sequence}"
        previous = entry.entry_hash
        expected_sequence += 1
    return True, None


def serialise_audit(entry: AuditEntry) -> dict[str, Any]:
    return {
        "id": public_id("aud", entry.pk),
        "sequence": entry.sequence,
        "action": entry.action,
        "resource_type": entry.resource_type,
        "resource_id": entry.resource_id,
        "outcome": entry.outcome,
        "actor_type": entry.actor_type,
        "actor_id": public_id("usr", entry.actor_id) if entry.actor_id else None,
        "details": entry.details,
        "request_id": entry.request_id,
        "previous_hash": entry.previous_hash,
        "entry_hash": entry.entry_hash,
        "created_at": entry.created_at.isoformat(),
    }


def list_audit_entries(*, limit: int = 50) -> list[AuditEntry]:
    require_tenant()
    return list(AuditEntry.objects.all().order_by("-sequence")[: min(limit, 100)])


def upsert_policy(
    *, user, duty: str, level: int, agent_key: str = "growth_agent"
) -> AutonomyPolicy:
    context = require_tenant()
    ceiling = PLATFORM_CEILINGS.get(duty)
    if ceiling is None:
        raise DomainError("unknown_duty", "Duty is not in the approved catalogue.")
    if level < AutonomyLevel.A0 or level > AutonomyLevel.A4:
        raise DomainError("invalid_autonomy_level", "Autonomy must be A0–A4.")
    applied = min(level, int(ceiling))
    policy, _ = AutonomyPolicy.objects.update_or_create(
        organisation_id=context.organisation_id,
        agent_key=agent_key,
        duty=duty,
        defaults={"autonomy_level": applied, "updated_by": user},
    )
    record_audit(
        action="autonomy_policy.updated",
        resource_type="autonomy_policy",
        resource_id=str(policy.pk),
        details={
            "duty": duty,
            "requested_level": level,
            "applied_level": applied,
            "platform_ceiling": int(ceiling),
        },
    )
    return policy
