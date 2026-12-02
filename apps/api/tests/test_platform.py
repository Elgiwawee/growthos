"""API contract and platform endpoint tests."""

from __future__ import annotations

import pytest
from rest_framework.test import APIClient

pytestmark = pytest.mark.django_db


def test_health_is_public():
    response = APIClient().get("/healthz")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"


def test_readiness_checks_database():
    response = APIClient().get("/readyz")
    assert response.status_code == 200
    assert response.json()["database"] == "up"


def test_openapi_schema_generates():
    pytest.importorskip("drf_spectacular")
    response = APIClient().get("/api/schema")
    assert response.status_code == 200
    content = response.content.decode()
    assert "openapi: 3." in content
    assert "/v1/auth/login" in content


def test_security_headers_are_present():
    response = APIClient().get("/v1/auth/csrf")
    assert response.headers["X-Content-Type-Options"] == "nosniff"
    assert "Content-Security-Policy" in response.headers
    assert response.headers["Cache-Control"] == "no-store"


def test_unknown_api_route_returns_problem_details():
    response = APIClient().get("/v1/does-not-exist")
    assert response.status_code == 404
    assert response.json()["code"] == "not_found"
