from __future__ import annotations

from rest_framework import serializers


class OrganisationCreateSerializer(serializers.Serializer):
    name = serializers.CharField(max_length=200)


class WorkspaceCreateSerializer(serializers.Serializer):
    name = serializers.CharField(max_length=200)


class OrganisationSerializer(serializers.Serializer):
    id = serializers.CharField()
    name = serializers.CharField()
    slug = serializers.CharField()
    created_at = serializers.DateTimeField()


class WorkspaceSerializer(serializers.Serializer):
    id = serializers.CharField()
    name = serializers.CharField()
    slug = serializers.CharField()
    created_at = serializers.DateTimeField()


class MembershipSerializer(serializers.Serializer):
    id = serializers.CharField()
    organisation = OrganisationSerializer()
    role = serializers.CharField()
    role_label = serializers.CharField()
    created_at = serializers.DateTimeField()


class MembershipListSerializer(serializers.Serializer):
    data = MembershipSerializer(many=True)


class WorkspaceListSerializer(serializers.Serializer):
    data = WorkspaceSerializer(many=True)


__all__ = [
    "MembershipListSerializer",
    "MembershipSerializer",
    "OrganisationCreateSerializer",
    "OrganisationSerializer",
    "WorkspaceCreateSerializer",
    "WorkspaceListSerializer",
    "WorkspaceSerializer",
]
