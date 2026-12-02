# ADR 0002: Modular monolith in a monorepo

- **Status:** Accepted (Handbook RECOMMENDED)
- **Date:** 2026-12-01
- **Related:** Handbook II.3, IV.1, IV.2

## Context

The first release must exercise tenancy, retrieval, orchestration, approvals, audit and
tasks without the operational burden of many services. Modules must remain extractable
if measured scale later justifies it.

## Decision

One monorepo, one API deployable, domain modules with explicit public service interfaces.
No cross-module imports of private `models`, `api` or `jobs`. Background workers are the
same codebase deployed as a separate process. A boundary linter fails CI on violations.

## Consequences

Positive: one transaction boundary, simple local development, shared contract and UI.
Negative: discipline is required to prevent a ball of mud; enforced by lint and review.
Extraction later is possible because module interfaces are narrow and data access is
owned per module.

## Validation

`tools/check_boundaries.py` in CI. Review at Phase 2 extraction spikes.

## Reversal plan

If a module needs independent scaling or release cadence, extract it behind its existing
service interface; no domain-code rewrite should be needed.
