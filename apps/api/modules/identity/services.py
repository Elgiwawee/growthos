"""Identity application services. Public interface for auth and API keys."""

from __future__ import annotations

import base64
import hashlib
import hmac
import logging
import re
import secrets
import uuid
from datetime import datetime
from typing import cast

from django.contrib.auth import authenticate
from django.contrib.auth.password_validation import validate_password
from django.core.cache import cache
from django.core.exceptions import ValidationError
from django.db import IntegrityError, transaction
from django.utils import timezone
from shared.db import set_db_tenant, set_db_user
from shared.errors import DomainError
from shared.tenant import TenantContext, current_tenant, tenant_context

from modules.identity.models import ApiKey, User
from modules.tenancy.services import Role, create_organisation, list_user_memberships, require_roles

logger = logging.getLogger("growthos.identity")

EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
SCOPE_RE = re.compile(r"^[a-z][a-z0-9_-]*\.(read|write|execute)$")
LOGIN_LIMIT = 5
LOGIN_WINDOW_SECONDS = 300
PBKDF2_ITERATIONS = 120_000


def normalise_email(email: str) -> str:
    return email.strip().lower()


def _password_error(exc: ValidationError) -> DomainError:
    return DomainError(
        "weak_password",
        " ".join(str(item) for item in exc.messages),
        status_code=400,
    )


def register_account(
    *,
    email: str,
    password: str,
    full_name: str,
    organisation_name: str,
) -> tuple[User, object]:
    email = normalise_email(email)
    if not EMAIL_RE.match(email):
        raise DomainError("invalid_email", "Enter a valid email address.")
    if User.objects.filter(email=email).exists():
        raise DomainError(
            "email_in_use", "An account with this email already exists.", status_code=409
        )
    try:
        validate_password(password)
    except ValidationError as exc:
        raise _password_error(exc) from exc

    user_id = uuid.uuid4()
    org_id = uuid.uuid4()
    try:
        with transaction.atomic():
            # The registration path is privileged only for this explicit, pre-generated
            # Organisation. RLS is set before tenant-owned rows are written.
            set_db_tenant(org_id, user_id)
            user = User.objects.create_user(
                id=user_id,
                email=email,
                password=password,
                full_name=" ".join(full_name.split())[:200],
            )
            organisation = create_organisation(
                user=user,
                name=organisation_name,
                organisation_id=org_id,
            )
    except IntegrityError as exc:
        raise DomainError(
            "email_in_use", "An account with this email already exists.", status_code=409
        ) from exc
    return user, organisation


def _throttle_key(email: str, ip: str | None) -> str:
    return f"login:{email}:{ip or 'unknown'}"


def check_login_throttle(email: str, ip: str | None) -> None:
    key = _throttle_key(normalise_email(email), ip)
    attempts = cache.get(key, 0)
    if attempts >= LOGIN_LIMIT:
        raise DomainError(
            "rate_limited",
            "Too many failed sign-in attempts. Try again later.",
            status_code=429,
        )


def record_login_failure(email: str, ip: str | None) -> None:
    key = _throttle_key(normalise_email(email), ip)
    try:
        cache.incr(key)
    except ValueError:
        cache.set(key, 1, timeout=LOGIN_WINDOW_SECONDS)


def clear_login_failures(email: str, ip: str | None) -> None:
    cache.delete(_throttle_key(normalise_email(email), ip))


def authenticate_credentials(*, email: str, password: str, ip: str | None = None) -> User:
    email = normalise_email(email)
    check_login_throttle(email, ip)
    user = cast(User, authenticate(username=email, password=password))
    if user is None or not user.is_active:
        record_login_failure(email, ip)
        raise DomainError(
            "invalid_credentials",
            "Email or password is incorrect.",
            status_code=401,
        )
    clear_login_failures(email, ip)
    # Membership RLS permits a user to read their own memberships once this is set.
    set_db_user(user.pk)
    return user


def establish_active_organisation(user: User) -> uuid.UUID | None:
    memberships = list_user_memberships(user)
    if not memberships:
        return None
    active = memberships[0]
    context = TenantContext(
        organisation_id=active.organisation_id,
        user_id=user.pk,
        role=active.role,
        source="login",
    )
    set_db_tenant(active.organisation_id, user.pk)
    with tenant_context(context):
        from modules.governance.services import record_audit

        record_audit(
            action="auth.login",
            resource_type="session",
            resource_id=str(user.pk),
            details={"email": user.email},
        )
    return active.organisation_id


def record_logout(user: User) -> None:
    context = current_tenant()
    if context is None:
        return
    from modules.governance.services import record_audit

    record_audit(
        action="auth.logout",
        resource_type="session",
        resource_id=str(user.pk),
    )


def _derive_key(raw_key: str, salt: bytes) -> str:
    digest = hashlib.pbkdf2_hmac("sha256", raw_key.encode(), salt, PBKDF2_ITERATIONS)
    return base64.b64encode(digest).decode()


def create_api_key(
    *,
    user,
    name: str,
    scopes: list[str],
    expires_at: datetime | None = None,
) -> tuple[ApiKey, str]:
    membership = require_roles(user, {Role.ORG_ADMIN})
    if not name.strip():
        raise DomainError("invalid_key_name", "Give the key a name.")
    invalid = [scope for scope in scopes if not SCOPE_RE.match(scope)]
    if invalid:
        raise DomainError(
            "invalid_scopes",
            "Scopes must use <resource>.<read|write|execute>.",
            extra={"invalid_scopes": invalid},
        )
    if expires_at is not None and expires_at <= timezone.now():
        raise DomainError("invalid_expiry", "Expiry must be in the future.")

    raw = "gos_" + secrets.token_urlsafe(32)
    prefix = raw[:16]
    salt = secrets.token_bytes(16)
    api_key = ApiKey.objects.create(
        organisation_id=membership.organisation_id,
        name=name.strip()[:120],
        prefix=prefix,
        salt=base64.b64encode(salt).decode(),
        key_hash=_derive_key(raw, salt),
        scopes=sorted(set(scopes)),
        created_by=user,
        expires_at=expires_at,
    )
    return api_key, raw


def authenticate_api_key(raw_key: str) -> tuple[User, ApiKey] | None:
    if not raw_key.startswith("gos_") or len(raw_key) < 20:
        return None
    prefix = raw_key[:16]
    candidate = ApiKey.objects.unscoped().select_related("created_by").filter(prefix=prefix).first()
    if candidate is None or candidate.revoked_at is not None:
        return None
    if candidate.expires_at is not None and candidate.expires_at <= timezone.now():
        return None
    try:
        salt = base64.b64decode(candidate.salt)
    except (ValueError, TypeError):
        return None
    if not hmac.compare_digest(candidate.key_hash, _derive_key(raw_key, salt)):
        return None
    ApiKey.objects.unscoped().filter(pk=candidate.pk).update(last_used_at=timezone.now())
    return candidate.created_by, candidate


def revoke_api_key(*, user, key_id: uuid.UUID) -> ApiKey:
    membership = require_roles(user, {Role.ORG_ADMIN})
    api_key = ApiKey.objects.filter(pk=key_id, organisation_id=membership.organisation_id).first()
    if api_key is None:
        raise DomainError("not_found", "API key not found.", status_code=404)
    if api_key.revoked_at is None:
        api_key.revoked_at = timezone.now()
        api_key.save(update_fields=["revoked_at"])
        from modules.governance.services import record_audit

        record_audit(
            action="api_key.revoked",
            resource_type="api_key",
            resource_id=str(api_key.pk),
            details={"name": api_key.name, "prefix": api_key.prefix},
        )
    return api_key
