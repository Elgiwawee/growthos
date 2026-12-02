"""Audit trail integrity tests."""

from __future__ import annotations

import pytest
from django.db import DatabaseError, connection
from modules.governance.models import AuditEntry
from modules.governance.services import record_audit, verify_audit_chain
from shared.tenant import TenantContext, TenantContextMissing, tenant_context

pytestmark = pytest.mark.django_db


def test_audit_entries_are_hash_chained(account_a):
    user, organisation = account_a
    context = TenantContext(organisation_id=organisation.pk, user_id=user.pk, source="test")
    with tenant_context(context):
        first = record_audit(action="test.first", resource_type="test", resource_id="1")
        second = record_audit(action="test.second", resource_type="test", resource_id="2")

    # Registration already wrote organisation.created, so assert the link, not the index.
    assert second.sequence == first.sequence + 1
    assert second.previous_hash == first.entry_hash
    ok, reason = verify_audit_chain(organisation.pk)
    assert ok is True, reason


def test_audit_chain_is_scoped_per_organisation(account_a, account_b):
    context_a = TenantContext(organisation_id=account_a[1].pk, user_id=account_a[0].pk)
    context_b = TenantContext(organisation_id=account_b[1].pk, user_id=account_b[0].pk)
    with tenant_context(context_a):
        record_audit(action="org.a.event", resource_type="test")
    with tenant_context(context_b):
        record_audit(action="org.b.event", resource_type="test")

    entries_a = AuditEntry.objects.unscoped().filter(organisation=account_a[1])
    entries_b = AuditEntry.objects.unscoped().filter(organisation=account_b[1])
    assert entries_a.count() == 2  # organisation.created + org.a.event
    assert entries_b.count() == 2
    assert set(entries_a.values_list("sequence", flat=True)) == {1, 2}
    assert set(entries_b.values_list("sequence", flat=True)) == {1, 2}
    assert verify_audit_chain(account_a[1].pk) == (True, None)
    assert verify_audit_chain(account_b[1].pk) == (True, None)


def test_audit_requires_tenant_context():
    with pytest.raises(TenantContextMissing):
        record_audit(action="no.context", resource_type="test")


@pytest.mark.postgres
def test_audit_entries_cannot_be_updated(account_a):
    user, organisation = account_a
    context = TenantContext(organisation_id=organisation.pk, user_id=user.pk, source="test")
    with tenant_context(context):
        entry = record_audit(action="immutable.check", resource_type="test")

    if connection.vendor != "postgresql":
        pytest.skip("PostgreSQL trigger not present on this vendor")

    with pytest.raises(DatabaseError):
        AuditEntry.objects.unscoped().filter(pk=entry.pk).update(action="tampered")


@pytest.mark.postgres
def test_audit_entries_cannot_be_deleted(account_a):
    user, organisation = account_a
    context = TenantContext(organisation_id=organisation.pk, user_id=user.pk, source="test")
    with tenant_context(context):
        entry = record_audit(action="immutable.delete", resource_type="test")

    if connection.vendor != "postgresql":
        pytest.skip("PostgreSQL trigger not present on this vendor")

    with pytest.raises(DatabaseError):
        entry.delete()


def test_tampering_is_detected_by_chain_verification(account_a):
    """Simulates a privileged tamper that bypasses the trigger; the chain must notice."""
    user, organisation = account_a
    context = TenantContext(organisation_id=organisation.pk, user_id=user.pk, source="test")
    with tenant_context(context):
        record_audit(action="one", resource_type="test")
        record_audit(action="two", resource_type="test")

    if connection.vendor == "postgresql":
        with connection.cursor() as cursor:
            # Disable triggers for this transaction only, emulating a privileged attacker.
            cursor.execute("SET LOCAL session_replication_role = 'replica'")
            cursor.execute(
                "UPDATE governance_audit_entries SET action = 'tampered' WHERE sequence = 1"
            )
            cursor.execute("SET LOCAL session_replication_role = 'origin'")
    else:
        AuditEntry.objects.unscoped().filter(sequence=1).update(action="tampered")

    ok, reason = verify_audit_chain(organisation.pk)
    assert ok is False
    assert reason is not None
