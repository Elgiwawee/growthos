"""drf-spectacular extension for the hashed, scoped API-key authenticator."""

from __future__ import annotations

from drf_spectacular.extensions import OpenApiAuthenticationExtension


class ApiKeyAuthenticationScheme(OpenApiAuthenticationExtension):
    target_class = "modules.identity.authentication.ApiKeyAuthentication"
    name = "apiKeyAuth"

    def get_security_definition(self, auto_schema):
        return {
            "type": "http",
            "scheme": "bearer",
            "bearerFormat": "gos_<prefix>_<secret>",
            "description": (
                "Scoped organisation API key. Sent as `Authorization: Bearer gos_...`. "
                "The secret is shown once at creation and stored only as a hash."
            ),
        }


__all__ = ["ApiKeyAuthenticationScheme"]
