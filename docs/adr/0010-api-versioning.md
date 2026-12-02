# ADR 0010: API versioning and deprecation policy

- **Status:** Accepted
- **Date:** 2026-12-01
- **Related:** Handbook VII.2, VII.3, VII.4

## Context

The public API is contract-first and will outlive individual frontends. Clients need
predictable compatibility.

## Decision

- Major version in the path (`/v1`).
- Additive changes ship without a new version; breaking changes require a new major
  version, an ADR, a migration guide and a minimum 12-month deprecation window (proposed).
- Cursor pagination, opaque prefixed ids, UTC ISO 8601 timestamps, integer minor units
  for money, RFC 9457 problem details, `X-Request-Id`, idempotency keys.
- Unknown request fields are rejected.
- OpenAPI 3.1 is reviewed before implementation and validated in CI.

## Consequences

- Contract and implementation cannot drift silently.
- Some changes require more ceremony; this is deliberate for external consumers.

## Validation

Contract tests and Redocly lint in CI; deprecation headers checked when the first
deprecation occurs.

## Reversal plan

A versioning policy change requires its own ADR and product-owner approval.
