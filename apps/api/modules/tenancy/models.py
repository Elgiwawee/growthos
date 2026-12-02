from __future__ import annotations

import uuid

from django.conf import settings
from django.db import models
from django.utils import timezone
from shared.tenant import TenantManager


class Organisation(models.Model):
    """Tenant root. Application access is always constrained through Membership."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=200)
    slug = models.SlugField(max_length=80, unique=True)
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="created_organisations",
        null=True,
        blank=True,
    )
    created_at = models.DateTimeField(default=timezone.now)
    updated_at = models.DateTimeField(auto_now=True)

    objects = models.Manager()

    class Meta:
        db_table = "tenancy_organisations"
        ordering = ["name"]

    def __str__(self) -> str:
        return self.name


class Workspace(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    organisation_id: uuid.UUID
    organisation = models.ForeignKey(
        Organisation, on_delete=models.CASCADE, related_name="workspaces"
    )
    name = models.CharField(max_length=200)
    slug = models.SlugField(max_length=80)
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="created_workspaces",
        null=True,
        blank=True,
    )
    created_at = models.DateTimeField(default=timezone.now)
    updated_at = models.DateTimeField(auto_now=True)

    objects = TenantManager()

    class Meta:
        db_table = "tenancy_workspaces"
        constraints = [
            models.UniqueConstraint(
                fields=["organisation", "slug"], name="tenancy_workspace_org_slug_unique"
            )
        ]
        ordering = ["name"]

    def __str__(self) -> str:
        return self.name


class Role(models.TextChoices):
    ORG_ADMIN = "org_admin", "Organisation admin"
    CONSULTANT = "consultant", "Consultant"
    CLIENT = "client", "Client"
    TEAM_MEMBER = "team_member", "Team member"


class Membership(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    organisation_id: uuid.UUID
    organisation = models.ForeignKey(
        Organisation, on_delete=models.CASCADE, related_name="memberships"
    )
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="memberships"
    )
    role = models.CharField(max_length=32, choices=Role.choices)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(default=timezone.now)

    objects = TenantManager()

    class Meta:
        db_table = "tenancy_memberships"
        constraints = [
            models.UniqueConstraint(
                fields=["organisation", "user"], name="tenancy_membership_org_user_unique"
            )
        ]
        indexes = [models.Index(fields=["user", "organisation"], name="tenancy_mem_user_org")]

    def __str__(self) -> str:
        return f"{self.user_id} → {self.organisation_id} ({self.role})"
