from __future__ import annotations

from drf_spectacular.utils import extend_schema
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from shared.ids import public_id

from modules.tenancy.api.serializers import (
    MembershipListSerializer,
    MembershipSerializer,
    OrganisationCreateSerializer,
    OrganisationSerializer,
    WorkspaceCreateSerializer,
    WorkspaceListSerializer,
    WorkspaceSerializer,
)
from modules.tenancy.services import (
    ROLE_LABELS,
    create_organisation,
    create_workspace,
    list_user_memberships,
    list_workspaces,
)


def organisation_payload(organisation) -> dict:
    return OrganisationSerializer(
        {
            "id": public_id("org", organisation.pk),
            "name": organisation.name,
            "slug": organisation.slug,
            "created_at": organisation.created_at,
        }
    ).data


def membership_payload(membership) -> dict:
    return MembershipSerializer(
        {
            "id": public_id("mem", membership.pk),
            "organisation": organisation_payload(membership.organisation),
            "role": membership.role,
            "role_label": ROLE_LABELS.get(membership.role, membership.role),
            "created_at": membership.created_at,
        }
    ).data


@extend_schema(
    tags=["tenancy"],
    summary="List or create Organisations",
    request=OrganisationCreateSerializer,
    responses={200: MembershipListSerializer, 201: OrganisationSerializer},
)
class OrganisationListCreateView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        memberships = list_user_memberships(request.user)
        return Response({"data": [membership_payload(item) for item in memberships]})

    def post(self, request):
        serializer = OrganisationCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        organisation = create_organisation(
            user=request.user, name=serializer.validated_data["name"]
        )
        request.session["active_organisation_id"] = str(organisation.pk)
        return Response(
            organisation_payload(organisation),
            status=status.HTTP_201_CREATED,
        )


@extend_schema(
    tags=["tenancy"],
    summary="List or create Workspaces in the active Organisation",
    request=WorkspaceCreateSerializer,
    responses={200: WorkspaceListSerializer, 201: WorkspaceSerializer},
)
class WorkspaceListCreateView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        workspaces = list_workspaces(request.user)
        return Response(
            {
                "data": [
                    WorkspaceSerializer(
                        {
                            "id": public_id("ws", workspace.pk),
                            "name": workspace.name,
                            "slug": workspace.slug,
                            "created_at": workspace.created_at,
                        }
                    ).data
                    for workspace in workspaces
                ]
            }
        )

    def post(self, request):
        serializer = WorkspaceCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        workspace = create_workspace(user=request.user, name=serializer.validated_data["name"])
        return Response(
            WorkspaceSerializer(
                {
                    "id": public_id("ws", workspace.pk),
                    "name": workspace.name,
                    "slug": workspace.slug,
                    "created_at": workspace.created_at,
                }
            ).data,
            status=status.HTTP_201_CREATED,
        )
