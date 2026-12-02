from __future__ import annotations

import uuid

from django.conf import settings
from django.db import models
from django.utils import timezone
from shared.tenant import TenantManager


class AuditEntry(models.Model):
    """Append-only, hash-chained governance record.

    A database trigger rejects UPDATE, DELETE and TRUNCATE. The chain is per Organisation;
    each entry hashes the previous entry plus a canonical payload with an HMAC key that
    application users do not possess (it lives only in configuration).
    """

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    organisation_id: uuid.UUID
    organisation = models.ForeignKey(
        "tenancy.Organisation", on_delete=models.CASCADE, related_name="audit_entries"
    )
    sequence = models.PositiveIntegerField()
    actor_type = models.CharField(max_length=20, default="user")
    actor_id = models.UUIDField(null=True, blank=True)
    action = models.CharField(max_length=120)
    resource_type = models.CharField(max_length=80)
    resource_id = models.CharField(max_length=120, blank=True)
    outcome = models.CharField(max_length=40, default="success")
    details = models.JSONField(default=dict)
    request_id = models.CharField(max_length=128, blank=True)
    previous_hash = models.CharField(max_length=64)
    entry_hash = models.CharField(max_length=64)
    created_at = models.DateTimeField(default=timezone.now)

    objects = TenantManager()

    class Meta:
        db_table = "governance_audit_entries"
        constraints = [
            models.UniqueConstraint(
                fields=["organisation", "sequence"], name="governance_audit_org_sequence_unique"
            )
        ]
        indexes = [
            models.Index(fields=["organisation", "-created_at"], name="gov_audit_org_created"),
            models.Index(fields=["organisation", "action"], name="gov_audit_org_action"),
        ]
        ordering = ["-sequence"]

    def __str__(self) -> str:
        return f"{self.action} ({self.sequence})"


class AutonomyPolicy(models.Model):
    """Tenant-selected autonomy per duty. Effective level is still clamped by code."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    organisation_id: uuid.UUID
    organisation = models.ForeignKey(
        "tenancy.Organisation", on_delete=models.CASCADE, related_name="autonomy_policies"
    )
    agent_key = models.CharField(max_length=80, default="growth_agent")
    duty = models.CharField(max_length=80)
    autonomy_level = models.PositiveSmallIntegerField()
    updated_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="policy_updates"
    )
    updated_at = models.DateTimeField(auto_now=True)

    objects = TenantManager()

    class Meta:
        db_table = "governance_autonomy_policies"
        constraints = [
            models.UniqueConstraint(
                fields=["organisation", "agent_key", "duty"],
                name="governance_policy_org_agent_duty_unique",
            )
        ]

    def __str__(self) -> str:
        return f"{self.duty}=A{self.autonomy_level}"
