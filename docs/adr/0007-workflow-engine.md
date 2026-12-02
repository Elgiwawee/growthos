# ADR 0007: Workflow engine — Celery state machines first

- **Status:** Proposed / deferred to a Phase 2 spike
- **Date:** 2026-12-01
- **Related:** Handbook III.1, VI.1, XII.4

## Context

The Growth-Gap playbook is a multi-step, human-gated workflow. It may need durable state
across days. Celery is already selected for background work; Temporal is the main
alternative if multi-day durable execution becomes complex.

## Decision

No workflow engine is implemented in Phase 1. The Phase 2 spike will compare Celery
state machines plus a persisted workflow-instance table against a durable-execution
engine, using the playbook's longest human-wait path and failure recovery as criteria.

## Consequences

- Phase 1 avoids premature orchestration infrastructure.
- The worker process and tenant-aware task base are established so Phase 2 can choose
  without rewriting tenancy or audit.

## Validation

Phase 2 spike records failure-injection results and an ADR supersedes this one.

## Reversal plan

Not applicable until the Phase 2 choice.
