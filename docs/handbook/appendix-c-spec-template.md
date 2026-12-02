<!--
Status: CONFIRMED source text (converted from the controlling PDF).
Owner: GrowthOS AI product owner / technical lead.
Source: GrowthOS AI Master Engineering Handbook v1.0, 30 November 2026.
Change control: do not edit content without product-owner approval (Part XI).
-->

# Appendix C — Technical specification template

File: `docs/specs/<feature-name>.md` 

```
# Spec: <Feature name>
- Status: Draft | In review | Approved | Implemented
- Owner: <name>   Reviewers: <names>   Date: YYYY-MM-DD
- Requirements covered: FR-nn, NFR-nn
1. Summary and user outcome
2. Goals and non-goals
3. Background and constraints (include discovery findings and status labels)
4. Users and scenarios (primary flow, alternatives, failure flows)
5. Design
   5.1 Modules and boundaries affected
   5.2 Data model changes and migration plan
   5.3 API changes (link to API spec)
   5.4 Events emitted and consumed
   5.5 AI behaviour: prompts, tools, retrieval; D-001 class (autonomous or
       approval-required), risk class and autonomy level per Action
   5.6 Diagrams (Mermaid)
6. Security and privacy: threat model, permissions, tenant isolation, data handling
7. Observability: metrics, logs, traces, alerts, audit records
8. Testing plan: unit, integration, API, isolation, policy, end-to-end, evaluation cases
9. Rollout: feature flag, phases, migration, rollback
10. Acceptance criteria (testable, numbered)
11. Open questions and decisions
12. Alternatives considered
13. Documentation to update
```

Controlling engineering reference · Conceptual design: nothing described is claimed to be built
