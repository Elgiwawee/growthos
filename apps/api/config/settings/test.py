"""Test settings.

Default is SQLite so unit and policy tests run anywhere. The isolation and RLS suites
require PostgreSQL and are skipped (never faked) when the vendor is not postgresql.
CI and the documented local integration command set GROWTHOS_DB_URL to PostgreSQL.
"""

from __future__ import annotations

import os

os.environ.setdefault("GROWTHOS_SECRET_KEY", "test-only-secret-key-with-32-characters-minimum")
os.environ.setdefault("GROWTHOS_AUDIT_HASH_KEY", "test-only-audit-key-with-32-characters-minimum")
os.environ.setdefault("GROWTHOS_ENV", "test")
os.environ.setdefault("GROWTHOS_DEBUG", "false")
os.environ.setdefault("GROWTHOS_DB_URL", "sqlite://:memory:")

from .base import *  # noqa: F403

DEBUG = False
ALLOWED_HOSTS = ["testserver", "localhost", "127.0.0.1"]
CACHES = {
    "default": {
        "BACKEND": "django.core.cache.backends.locmem.LocMemCache",
        "LOCATION": "growthos-tests",
    }
}
PASSWORD_HASHERS = ["django.contrib.auth.hashers.Argon2PasswordHasher"]
EMAIL_BACKEND = "django.core.mail.backends.locmem.EmailBackend"

# The embedded PostgreSQL build used by `npm run test:postgres` ships without the
# timezone database; pass GROWTHOS_DB_TIME_ZONE=GMT to avoid a session SET that the
# server cannot resolve. CI and any normal PostgreSQL install leave this unset.
_db_time_zone = os.environ.get("GROWTHOS_DB_TIME_ZONE")
if _db_time_zone:
    DATABASES["default"]["TIME_ZONE"] = _db_time_zone  # noqa: F405
