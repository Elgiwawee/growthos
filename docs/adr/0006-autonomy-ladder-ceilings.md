# ADR 0006: Autonomy ladder and platform ceilings

- **Status:** Accepted (implements D-001)
- **Date:** 2026-12-01
- **Related:** Handbook 0.2, II.6.3, V.11, Appendix J; D-001

## Context

D-001 is approved and binding. The Agent may research, analyse, organise, prepare,
recommend, monitor and draft autonomously. External communication, third-party contact,
consequential record changes, purchases, payments, permission changes and other sensitive
or irreversible actions require explicit human approval. The policy decision must not be
made by an LLM.

## Decision

Implement a deterministic policy engine with A0–A4 levels and per-duty platform ceilings.
Approval-required classes can never be lowered by tenant policy, Agent configuration or
model output. Effective autonomy is the minimum of ceiling, tenant policy, Agent level
and action risk. Unknown or ambiguous inputs fail to approval. A kill switch blocks.

## Consequences

- Autonomy is a dial, not a switch, inside the autonomous classes.
- Some manual work remains by design; this is the accepted product risk position.
- The Phase 2 approval inbox must persist these decisions; Phase 1 tests the engine only.

## Validation

`npm run test:policy` covers ceilings, risk elevation, fail-to-approval and kill switch.
Red-team and sandbox suites are added in Phase 2.

## Reversal plan

None without product-owner approval. Changes to D-001 require a new decision record and
Handbook change, not an ADR alone.
