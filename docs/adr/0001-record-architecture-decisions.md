# ADR 0001: Record architecture decisions

- **Status:** Accepted
- **Date:** 2026-12-01
- **Decision owner:** Technical lead
- **Reviewers:** Product owner
- **Related:** Handbook Part XI, Appendix B

## Context

GrowthOS AI is a long-lived platform with several unresolved decisions (D-002 to D-012).
Without a decision history, reversible temporary choices become accidental permanent
architecture, and future engineers cannot tell what was approved.

## Options considered

1. Keep decisions in meeting notes and the Handbook only.
2. Use a lightweight ADR log under `docs/adr/`.
3. Adopt a heavyweight formal architecture board process.

## Decision

Use the Handbook's ADR template under `docs/adr/`, numbered sequentially, immutable once
accepted and superseded rather than edited. An ADR is required whenever a change selects
a framework, storage, isolation, authentication, AI-routing, workflow or deployment
approach, or resolves/temporarily works around an OPEN decision.

## Consequences

- Decisions and their dependencies on D-nnn are visible in the repository.
- The Handbook remains controlling; ADRs may not silently change CONFIRMED text.
- A small amount of process overhead per architectural change.

## Validation

Pull-request checklist requires an ADR for architectural changes. Review at each phase
gate.

## Reversal plan

If the ADR log becomes unmanageable, add an index and review cadence before considering
any replacement.
