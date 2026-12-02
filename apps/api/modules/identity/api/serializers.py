from __future__ import annotations

from rest_framework import serializers


class RegisterSerializer(serializers.Serializer):
    email = serializers.EmailField(max_length=254)
    password = serializers.CharField(
        min_length=8, max_length=128, write_only=True, trim_whitespace=False
    )
    full_name = serializers.CharField(max_length=200, required=False, allow_blank=True, default="")
    organisation_name = serializers.CharField(max_length=200)


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField(max_length=254)
    password = serializers.CharField(max_length=128, write_only=True, trim_whitespace=False)


class ActiveOrganisationSerializer(serializers.Serializer):
    organisation_id = serializers.CharField(max_length=80)


class UserSerializer(serializers.Serializer):
    id = serializers.CharField()
    email = serializers.EmailField()
    full_name = serializers.CharField()
    is_staff = serializers.BooleanField()
    mfa_enabled = serializers.BooleanField()


class MeOrganisationSerializer(serializers.Serializer):
    id = serializers.CharField()
    name = serializers.CharField()
    slug = serializers.CharField()
    created_at = serializers.DateTimeField()


class MeMembershipSerializer(serializers.Serializer):
    id = serializers.CharField()
    organisation = MeOrganisationSerializer()
    role = serializers.CharField()
    role_label = serializers.CharField()
    created_at = serializers.DateTimeField()


class OrganisationSummarySerializer(serializers.Serializer):
    id = serializers.CharField()
    name = serializers.CharField()
    slug = serializers.CharField()


class CsrfSerializer(serializers.Serializer):
    csrfToken = serializers.CharField()


class RegisterResponseSerializer(serializers.Serializer):
    user = UserSerializer()
    organisation = OrganisationSummarySerializer()


class MeSerializer(serializers.Serializer):
    user = UserSerializer()
    memberships = MeMembershipSerializer(many=True)
    active_organisation_id = serializers.CharField(allow_null=True)


class ProblemSerializer(serializers.Serializer):
    type = serializers.CharField()
    title = serializers.CharField()
    status = serializers.IntegerField()
    code = serializers.CharField()
    detail = serializers.CharField()
    request_id = serializers.CharField(allow_null=True)
