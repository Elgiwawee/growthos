# ADR 0003: Backend framework — Django 5 and DRF

- **Status:** Proposed (reversible; depends on D-002 discovery)
- **Date:** 2026-12-01
- **Related:** Handbook III.1, XII.4; D-002

## Context

The Handbook recommends Python 3.12, Django 5, Django REST Framework and
drf-spectacular, but discovery (D-002) may find an existing suitable framework that should
be reused. M1.1/M1.2 cannot wait indefinitely for discovery.

## Decision

Implement the Phase 1 foundation with Django 5.2 / DRF. HTTP handlers are thin adapters;
business logic lives in `modules/<m>/services`. OpenAPI 3.1 is generated and checked in.
This is a **reversible temporary choice** until D-002 is resolved.

## Consequences

- Mature auth, ORM, migrations and admin accelerate the secure foundation.
- Pydantic v2 remains the contract for AI structured outputs in Phase 2.
- If D-002 selects another backend, the domain contracts, OpenAPI, database schema and
  tests remain usable; the adapter layer changes.

## Validation

Fresh clone runs migrations and tests; contract generation validates. Revisit at the end
of discovery and before M2.1.

## Reversal plan

Re-implement HTTP adapters and framework-specific auth against the same OpenAPI contract
and database schema; keep services and policy tests unchanged where feasible.
