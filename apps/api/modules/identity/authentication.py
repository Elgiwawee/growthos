"""DRF authentication adapters.

API keys are checked before session authentication. Session-authenticated unsafe
requests are protected by DRF's CSRF enforcement. Login and registration views add
explicit CSRF protection, so a client must first fetch /v1/auth/csrf.
"""

from __future__ import annotations

from rest_framework.authentication import BaseAuthentication, SessionAuthentication
from rest_framework.exceptions import AuthenticationFailed

from modules.identity.services import authenticate_api_key


class ApiKeyAuthentication(BaseAuthentication):
    keyword = "Bearer"

    def authenticate(self, request):
        header = request.headers.get("Authorization", "")
        if not header.startswith(f"{self.keyword} gos_"):
            return None
        raw = header[len(self.keyword) :].strip()
        result = authenticate_api_key(raw)
        if result is None:
            raise AuthenticationFailed("Invalid, expired or revoked API key.")
        user, api_key = result
        if not user.is_active:
            raise AuthenticationFailed("The key owner is inactive.")
        request.api_key = api_key
        return (user, api_key)

    def authenticate_header(self, request) -> str:
        return "Bearer"


__all__ = ["ApiKeyAuthentication", "SessionAuthentication"]
