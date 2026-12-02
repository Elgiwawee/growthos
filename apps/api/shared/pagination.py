"""Cursor pagination returning the Handbook's ``{data, next_cursor}`` envelope."""

from __future__ import annotations

from typing import Any

from rest_framework.pagination import CursorPagination
from rest_framework.response import Response


class CursorResultPagination(CursorPagination):
    page_size = 50  # type: ignore[assignment]
    max_page_size = 100  # type: ignore[assignment]
    page_size_query_param = "limit"  # type: ignore[assignment]
    ordering = "-created_at"

    def get_paginated_response(self, data: list[Any]) -> Response:
        return Response(
            {
                "data": data,
                "next_cursor": self.get_next_link(),
                "previous_cursor": self.get_previous_link(),
            }
        )
