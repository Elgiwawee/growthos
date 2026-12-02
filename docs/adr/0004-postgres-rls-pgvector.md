# ADR 0004: PostgreSQL with RLS and pgvector — temporary isolation model

- **Status:** Proposed / temporary pending D-005
- **Date:** 2026-12-01
- **Related:** Handbook II.4, III.1, V.3; D-005

## Context

M1.2 requires tested tenant isolation. D-005 (shared schema with RLS only, or dedicated
database/deployment above a threshold) is OPEN and needed "before M1.2". A reversible,
clearly labelled approach is required to make progress without resolving the decision.

## Decision

Use PostgreSQL 16 with a shared schema, mandatory `organisation_id`, application scoping,
and row-level security policies with `FORCE ROW LEVEL SECURITY`. Requests run as a
non-login `growthos_runtime` role under `SET LOCAL ROLE`; a session variable
`growthos.organisation_id` is set per request and per job transaction. pgvector is
available in the database image for Phase 2, but no vector tables or retrieval exist yet.

This is **not** a resolution of D-005. Enterprise dedicated-database isolation remains an
open option.

## Consequences

- Isolation is tested at application and database layers now.
- One database and one migration path operate cheaply.
- The runtime role and RLS add local setup complexity; migrations still run as owner.
- Dedicated deployments can later reuse the same application contract and queries.

## Validation

`npm run test:isolation` attempts cross-tenant reads through list, detail, search, audit
and job paths. CI blocks on failure. A direct RLS test runs as the runtime role.

## Reversal plan

If D-005 selects dedicated databases, add a tenant-to-database resolver and per-tenant
migration orchestration; application services and `organisation_id` remain unchanged.
