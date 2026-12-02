"""GrowthOS AI URL configuration."""

from django.urls import path
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView
from modules.governance.api.views import AuditEventListView
from modules.identity.api.views import (
    ActiveOrganisationView,
    CsrfView,
    LoginView,
    LogoutView,
    MeView,
    RegisterView,
)
from modules.platform.api.views import health, readiness
from modules.tenancy.api.views import OrganisationListCreateView, WorkspaceListCreateView

urlpatterns = [
    path("healthz", health, name="health"),
    path("readyz", readiness, name="readiness"),
    path("v1/auth/csrf", CsrfView.as_view(), name="auth-csrf"),
    path("v1/auth/register", RegisterView.as_view(), name="auth-register"),
    path("v1/auth/login", LoginView.as_view(), name="auth-login"),
    path("v1/auth/logout", LogoutView.as_view(), name="auth-logout"),
    path("v1/auth/me", MeView.as_view(), name="auth-me"),
    path(
        "v1/auth/active-organisation",
        ActiveOrganisationView.as_view(),
        name="auth-active-organisation",
    ),
    path(
        "v1/organisations",
        OrganisationListCreateView.as_view(),
        name="organisation-list",
    ),
    path("v1/workspaces", WorkspaceListCreateView.as_view(), name="workspace-list"),
    path("v1/audit-events", AuditEventListView.as_view(), name="audit-event-list"),
    path("api/schema", SpectacularAPIView.as_view(), name="schema"),
    path(
        "api/docs",
        SpectacularSwaggerView.as_view(url_name="schema"),
        name="swagger-ui",
    ),
]

# Django resolves these from the URLconf module, not from settings.
handler404 = "shared.errors.not_found_view"
handler500 = "shared.errors.server_error_view"
