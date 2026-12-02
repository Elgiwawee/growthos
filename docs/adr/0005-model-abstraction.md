# ADR 0005: Model abstraction and router

- **Status:** Proposed / deferred to Phase 2 (D-008)
- **Date:** 2026-12-01
- **Related:** Handbook II.7, III.5, VI.2; D-008

## Context

Model independence is a confirmed requirement, but providers, regions, data-retention
terms and budgets are OPEN in D-008. No model call may be implemented in Phase 1.

## Decision

Reserve a single `ModelProvider` interface (chat, structured, embed, vision/document,
stream, usage accounting) behind the future `intelligence` module. Phase 1 implements no
provider adapter, no router and no prompt execution. `ai/prompts`, `ai/skills`,
`ai/playbooks` and `ai/evals` contain documentation and schemas only.

## Consequences

- No AI cost, privacy or availability risk in the foundation.
- Phase 2 must add the interface, capability registry, fallback chain and evaluation gate
  before any live AI behaviour.
- The landing page's simulated AI is clearly labelled and independent of this interface.

## Validation

A Phase 2 ADR must record the chosen provider, data terms, regions, budgets and eval
thresholds before implementation.

## Reversal plan

Not applicable in Phase 1; the interface is not yet code.
