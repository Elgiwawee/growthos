from __future__ import annotations

from drf_spectacular.utils import extend_schema
from rest_framework.permissions import IsAuthenticated
from rest_framework.views import APIView
from shared.pagination import CursorResultPagination

from modules.governance.api.serializers import AuditEventListSerializer
from modules.governance.models import AuditEntry
from modules.governance.services import serialise_audit
from modules.tenancy.services import Role, require_roles


@extend_schema(
    tags=["governance"],
    summary="Read the append-only audit trail",
    responses={200: AuditEventListSerializer},
)
class AuditEventListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        require_roles(request.user, {Role.ORG_ADMIN})
        paginator = CursorResultPagination()
        paginator.ordering = "-sequence"
        queryset = AuditEntry.objects.all()
        page = paginator.paginate_queryset(queryset, request, view=self)
        data = [serialise_audit(entry) for entry in page]
        return paginator.get_paginated_response(data)
