from __future__ import annotations

from rest_framework import serializers


class AuditEventSerializer(serializers.Serializer):
    id = serializers.CharField()
    sequence = serializers.IntegerField()
    action = serializers.CharField()
    resource_type = serializers.CharField()
    resource_id = serializers.CharField()
    outcome = serializers.CharField()
    actor_type = serializers.CharField()
    actor_id = serializers.CharField(allow_null=True)
    details = serializers.JSONField()
    request_id = serializers.CharField()
    previous_hash = serializers.CharField()
    entry_hash = serializers.CharField()
    created_at = serializers.DateTimeField()


class AuditEventListSerializer(serializers.Serializer):
    data = AuditEventSerializer(many=True)
    next_cursor = serializers.CharField(allow_null=True)
    previous_cursor = serializers.CharField(allow_null=True)


__all__ = ["AuditEventListSerializer", "AuditEventSerializer"]
