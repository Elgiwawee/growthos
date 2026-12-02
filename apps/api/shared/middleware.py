"""Cross-cutting request middleware: request id and security headers.

Tenant-context middleware lives in ``modules.tenancy.middleware`` because ``shared``
must not depend on a domain module (Handbook Part IV.4).
"""

from __future__ import annotations

import logging
import uuid
from collections.abc import Callable

from django.http import HttpRequest, HttpResponse

from shared.tenant import current_request_id, reset_request_id, set_request_id

logger = logging.getLogger("growthos.request")


def _header(request: HttpRequest, name: str) -> str:
    return request.headers.get(name, "")


class RequestIdMiddleware:
    def __init__(self, get_response: Callable[[HttpRequest], HttpResponse]) -> None:
        self.get_response = get_response

    def __call__(self, request: HttpRequest) -> HttpResponse:
        incoming = _header(request, "X-Request-Id")
        request_id = incoming if incoming and len(incoming) <= 128 else f"req_{uuid.uuid4().hex}"
        token = set_request_id(request_id)
        request.request_id = request_id  # type: ignore[attr-defined]
        try:
            response = self.get_response(request)
            response["X-Request-Id"] = request_id
            return response
        finally:
            reset_request_id(token)


class SecurityHeadersMiddleware:
    def __init__(self, get_response: Callable[[HttpRequest], HttpResponse]) -> None:
        self.get_response = get_response

    def __call__(self, request: HttpRequest) -> HttpResponse:
        response = self.get_response(request)
        response.setdefault("X-Content-Type-Options", "nosniff")
        response.setdefault("Referrer-Policy", "strict-origin-when-cross-origin")
        response.setdefault("Permissions-Policy", "camera=(), microphone=(), geolocation=()")
        if request.path.startswith("/v1/") or request.path.startswith("/api/"):
            response.setdefault("Cache-Control", "no-store")
            response.setdefault("Pragma", "no-cache")
            response.setdefault(
                "Content-Security-Policy",
                "default-src 'none'; frame-ancestors 'none'; base-uri 'none'",
            )
        return response


# Keep the request-id helper importable for tests and operational code.
__all__ = [
    "RequestIdMiddleware",
    "SecurityHeadersMiddleware",
    "current_request_id",
]
