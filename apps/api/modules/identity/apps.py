from django.apps import AppConfig


class IdentityConfig(AppConfig):
    default_auto_field = "django.db.models.BigAutoField"
    name = "modules.identity"
    label = "identity"

    def ready(self) -> None:
        # Importing registers the API-key scheme with drf-spectacular.
        from modules.identity.api import schema  # noqa: F401
