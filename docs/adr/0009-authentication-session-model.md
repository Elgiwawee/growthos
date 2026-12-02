# ADR 0009: Authentication and session model

- **Status:** Accepted for Phase 1
- **Date:** 2026-12-01
- **Related:** Handbook V.1, V.2, V.4, FR-01, FR-03

## Context

M1.2 needs an agreed authentication foundation with roles and tenant membership. SSO is
FUTURE. The product web app and API must share one identity model.

## Decision

- Custom email-based user model; Argon2id password hashing.
- Short-lived secure session cookies (`HttpOnly`, `SameSite=Lax`, secure in non-local
  environments) with CSRF protection on mutations.
- Session records with expiry and revocation; no long-lived JWT in the browser.
- TOTP MFA fields and admin enforcement flag reserved; full enrolment UI is not part of
  Phase 1 and is recorded as a limitation.
- Hashed, prefixed, scoped, expiring API keys for server-to-server operations.
- Active Organisation is stored server-side in the session and verified against
  membership on every request; never trusted from a client header.

## Consequences

- Simple, browser-safe foundation with revocable sessions.
- OIDC/SAML, passkeys and MFA enrolment UI remain future work.
- API keys are a foundation capability, not the Phase 2 public API pilot.

## Validation

Auth, CSRF, session expiry, permission-denial and API-key hashing tests. Manual keyboard
and screen-reader checks on the web shell.

## Reversal plan

Add OIDC as an additional authentication backend behind the same user/session model;
sessions remain revocable.
