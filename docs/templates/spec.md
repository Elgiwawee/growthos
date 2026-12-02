# <Capability> specification

- **Status:** Draft / Proposed / Approved (choose one, do not overstate)
- **Milestone:** Mx.y
- **Owner:**
- **Controlling requirement:** Handbook Part …, section …
- **Open decisions:** D-nnn (state whether blocking)

## Problem and outcome

What user outcome does this deliver, and how will it be measured?

## Scope

### In scope

### Out of scope

## Design

- Affected modules and their public service interfaces
- Data model and migration
- OpenAPI paths and error responses
- Events and background jobs (tenant context required)
- Frontend surfaces

## Security and governance

- Tenant isolation impact
- Audit events produced
- D-001 autonomy class, approval requirement and kill-switch behaviour
- Data retention and privacy impact (reference D-006, D-008)

## Failure modes

What happens on provider failure, timeout, ambiguous input, partial write and retry?
State which failures fail closed.

## Acceptance criteria

- [ ] Testable criterion
- [ ] Negative and cross-tenant test
- [ ] Approval/ceiling test
- [ ] Contract updated and validated

## Assumptions and open questions

Use the Handbook labels: CONFIRMED, RECOMMENDED, ASSUMPTION, OPEN, REPORTED, FUTURE.
