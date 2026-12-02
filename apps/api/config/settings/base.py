"""Base Django settings. Environment-specific modules import from here."""

from __future__ import annotations

from pathlib import Path

import dj_database_url

from .env import load_settings

CONFIG = load_settings()

BASE_DIR = Path(__file__).resolve().parents[2]

SECRET_KEY = CONFIG.secret_key.get_secret_value()
DEBUG = CONFIG.debug
ALLOWED_HOSTS = CONFIG.allowed_hosts_list

INSTALLED_APPS = [
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",
    "corsheaders",
    "rest_framework",
    "drf_spectacular",
    "modules.identity",
    "modules.tenancy",
    "modules.governance",
    "modules.platform",
]

MIDDLEWARE = [
    "shared.middleware.RequestIdMiddleware",
    "shared.middleware.SecurityHeadersMiddleware",
    "corsheaders.middleware.CorsMiddleware",
    "django.middleware.security.SecurityMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "modules.tenancy.middleware.TenantContextMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
]

ROOT_URLCONF = "config.urls"
WSGI_APPLICATION = "config.wsgi.application"
ASGI_APPLICATION = "config.asgi.application"

handler404 = "shared.errors.not_found_view"
handler500 = "shared.errors.server_error_view"

TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        "DIRS": [BASE_DIR / "templates"],
        "APP_DIRS": True,
        "OPTIONS": {
            "context_processors": [
                "django.template.context_processors.request",
                "django.contrib.auth.context_processors.auth",
                "django.contrib.messages.context_processors.messages",
            ],
        },
    },
]

DATABASES = {
    "default": dj_database_url.parse(
        CONFIG.db_url,
        conn_max_age=CONFIG.db_conn_max_age,
        conn_health_checks=True,
    )
}

AUTH_USER_MODEL = "identity.User"
PASSWORD_HASHERS = [
    "django.contrib.auth.hashers.Argon2PasswordHasher",
    "django.contrib.auth.hashers.PBKDF2PasswordHasher",
    "django.contrib.auth.hashers.PBKDF2SHA1PasswordHasher",
    "django.contrib.auth.hashers.ScryptPasswordHasher",
]

AUTHENTICATION_BACKENDS = ["django.contrib.auth.backends.ModelBackend"]

AUTH_PASSWORD_VALIDATORS = [
    {"NAME": "django.contrib.auth.password_validation.UserAttributeSimilarityValidator"},
    {
        "NAME": "django.contrib.auth.password_validation.MinimumLengthValidator",
        "OPTIONS": {"min_length": 12},
    },
    {"NAME": "django.contrib.auth.password_validation.CommonPasswordValidator"},
    {"NAME": "django.contrib.auth.password_validation.NumericPasswordValidator"},
]

SESSION_ENGINE = "django.contrib.sessions.backends.db"
SESSION_COOKIE_NAME = "growthos_session"
SESSION_COOKIE_HTTPONLY = True
SESSION_COOKIE_SECURE = CONFIG.session_cookie_secure
SESSION_COOKIE_SAMESITE = CONFIG.session_cookie_samesite
SESSION_COOKIE_AGE = CONFIG.session_cookie_age_seconds
SESSION_SAVE_EVERY_REQUEST = False
SESSION_EXPIRE_AT_BROWSER_CLOSE = False

CSRF_COOKIE_HTTPONLY = False
CSRF_COOKIE_SECURE = CONFIG.session_cookie_secure
CSRF_COOKIE_SAMESITE = CONFIG.session_cookie_samesite
CSRF_TRUSTED_ORIGINS = CONFIG.csrf_trusted_origins_list
CSRF_FAILURE_VIEW = "shared.errors.csrf_failure"

LANGUAGE_CODE = "en-gb"
TIME_ZONE = "UTC"
USE_I18N = True
USE_TZ = True

STATIC_URL = "static/"
STATIC_ROOT = BASE_DIR / "staticfiles"
DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"

CACHES = {
    "default": {
        "BACKEND": "django.core.cache.backends.locmem.LocMemCache",
        "LOCATION": "growthos-local",
    }
}

REST_FRAMEWORK = {
    "DEFAULT_AUTHENTICATION_CLASSES": [
        "modules.identity.authentication.ApiKeyAuthentication",
        "rest_framework.authentication.SessionAuthentication",
    ],
    "DEFAULT_PERMISSION_CLASSES": ["rest_framework.permissions.IsAuthenticated"],
    "DEFAULT_SCHEMA_CLASS": "drf_spectacular.openapi.AutoSchema",
    "EXCEPTION_HANDLER": "shared.errors.problem_details_exception_handler",
    "DEFAULT_PAGINATION_CLASS": "shared.pagination.CursorResultPagination",
    "PAGE_SIZE": 50,
    "UNAUTHENTICATED_USER": "django.contrib.auth.models.AnonymousUser",
}

SPECTACULAR_SETTINGS = {
    "TITLE": "GrowthOS AI Platform API",
    "DESCRIPTION": (
        "Phase 1 foundation API: identity, tenancy and audit. "
        "Phase 2 capabilities (knowledge, answers, assessments, runs, approvals) are not implemented. "
        "Status: PROPOSED / foundation preview."
    ),
    "VERSION": "0.1.0",
    "SERVE_INCLUDE_SCHEMA": False,
    "SCHEMA_PATH_PREFIX": "/v1",
    "COMPONENT_SPLIT_REQUEST": True,
    "SORT_OPERATIONS": True,
    "TAGS": [
        {"name": "auth", "description": "Registration, session lifecycle and identity"},
        {"name": "tenancy", "description": "Organisations, workspaces and memberships"},
        {"name": "governance", "description": "Auditable governance records"},
        {"name": "platform", "description": "Health and readiness"},
    ],
}

CELERY_BROKER_URL = CONFIG.redis_url
CELERY_RESULT_BACKEND = CONFIG.redis_url
CELERY_TASK_ALWAYS_EAGER = False
CELERY_TASK_SERIALIZER = "json"
CELERY_ACCEPT_CONTENT = ["json"]
CELERY_TIMEZONE = "UTC"
CELERY_TASK_TRACK_STARTED = True
CELERY_TASK_TIME_LIMIT = 900

CORS_ALLOW_CREDENTIALS = True
CORS_ALLOWED_ORIGINS = CONFIG.cors_allowed_origins_list
CORS_ALLOW_HEADERS = [
    "accept",
    "authorization",
    "content-type",
    "idempotency-key",
    "x-csrftoken",
    "x-request-id",
]
CORS_EXPOSE_HEADERS = ["X-Request-Id"]

APPEND_SLASH = False

AUDIT_HASH_KEY = CONFIG.audit_hash_key.get_secret_value()

LOGGING = {
    "version": 1,
    "disable_existing_loggers": False,
    "formatters": {
        "json": {"()": "shared.logging.JsonFormatter"},
        "plain": {"format": "[{levelname}] {name}: {message}", "style": "{"},
    },
    "filters": {
        "request_context": {"()": "shared.logging.RequestContextFilter"},
    },
    "handlers": {
        "console": {
            "class": "logging.StreamHandler",
            "formatter": "plain" if DEBUG else "json",
            "filters": ["request_context"],
        }
    },
    "root": {"handlers": ["console"], "level": "INFO"},
    "loggers": {
        "django.request": {"handlers": ["console"], "level": "WARNING", "propagate": False},
        "growthos.audit": {"handlers": ["console"], "level": "INFO", "propagate": False},
    },
}

# Phase 1 deliberately has no AI provider. See ADR-0005 and D-008.
AI_PROVIDER = CONFIG.ai_provider
