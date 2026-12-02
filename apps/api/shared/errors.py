"""RFC 9457 problem-details errors with a stable machine-readable code."""

from __future__ import annotations

import logging
from typing import Any

from django.core.exceptions import PermissionDenied as DjangoPermissionDenied
from django.http import Http404, JsonResponse
from rest_framework import status
from rest_framework.exceptions import APIException, PermissionDenied, ValidationError
from rest_framework.response import Response

from shared.tenant import current_request_id

logger = logging.getLogger("growthos.errors")


class DomainError(Exception):
    def __init__(
        self,
        code: str,
        detail: str,
        *,
        status_code: int = status.HTTP_400_BAD_REQUEST,
        extra: dict[str, Any] | None = None,
    ) -> None:
        super().__init__(detail)
        self.code = code
        self.detail = detail
        self.status_code = status_code
        self.extra = extra or {}


def _problem(
    *,
    code: str,
    title: str,
    status_code: int,
    detail: str,
    extra: dict[str, Any] | None = None,
) -> dict[str, Any]:
    payload: dict[str, Any] = {
        "type": "about:blank",
        "title": title,
        "status": status_code,
        "code": code,
        "detail": detail,
        "request_id": current_request_id(),
    }
    if extra:
        payload.update(extra)
    return payload


def problem_details_exception_handler(exc: Exception, context: dict[str, Any]) -> Response | None:
    if isinstance(exc, DomainError):
        return Response(
            _problem(
                code=exc.code,
                title=exc.code.replace("_", " ").capitalize(),
                status_code=exc.status_code,
                detail=exc.detail,
                extra=exc.extra,
            ),
            status=exc.status_code,
        )

    if isinstance(exc, (PermissionDenied, DjangoPermissionDenied)):
        return Response(
            _problem(
                code="forbidden",
                title="Forbidden",
                status_code=403,
                detail="You do not have permission to perform this action.",
            ),
            status=403,
        )

    if isinstance(exc, Http404):
        return Response(
            _problem(
                code="not_found",
                title="Not found",
                status_code=404,
                detail="The requested resource was not found in your organisation.",
            ),
            status=404,
        )

    # Imported lazily: shared.errors is referenced from authentication modules that DRF
    # imports while rest_framework.views is still initialising.
    from rest_framework.views import exception_handler

    response = exception_handler(exc, context)
    if response is None:
        logger.exception("Unhandled API exception")
        return Response(
            _problem(
                code="internal_error",
                title="Internal error",
                status_code=500,
                detail="An unexpected error occurred. Quote the request id when reporting it.",
            ),
            status=500,
        )

    detail = exc.detail if isinstance(exc, APIException) else response.data
    code = getattr(exc, "default_code", "error")
    status_code = response.status_code
    extra: dict[str, Any] = {}
    if isinstance(exc, ValidationError):
        code = "validation_error"
        detail = "One or more fields are invalid."
        extra["errors"] = response.data
    elif isinstance(detail, dict):
        extra["errors"] = detail
        detail = detail.get("detail", "Request could not be processed.")
    elif isinstance(detail, list):
        detail = " ".join(str(item) for item in detail)

    response.data = _problem(
        code=code,
        title=str(code).replace("_", " ").capitalize(),
        status_code=status_code,
        detail=str(detail),
        extra=extra,
    )
    return response


def csrf_failure(request: Any, reason: str = "") -> JsonResponse:
    return JsonResponse(
        _problem(
            code="csrf_failed",
            title="CSRF verification failed",
            status_code=403,
            detail=(
                "The CSRF token is missing or invalid. Fetch /v1/auth/csrf and send the "
                "resulting token in the X-CSRFToken header."
            ),
            extra={"reason": reason} if reason else None,
        ),
        status=403,
    )


def not_found_view(request: Any, exception: Exception | None = None) -> JsonResponse:
    return JsonResponse(
        _problem(
            code="not_found",
            title="Not found",
            status_code=404,
            detail="The requested resource was not found in your organisation.",
        ),
        status=404,
    )


def server_error_view(request: Any) -> JsonResponse:
    return JsonResponse(
        _problem(
            code="internal_error",
            title="Internal error",
            status_code=500,
            detail="An unexpected error occurred. Quote the request id when reporting it.",
        ),
        status=500,
    )
