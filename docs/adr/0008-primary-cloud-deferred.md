# ADR 0008: Primary cloud and runtime — deferred

- **Status:** Open / deferred (D-003)
- **Date:** 2026-12-01
- **Related:** Handbook III.7, X.3, XII.4; D-003

## Context

GCP aligns with reported Google services; DigitalOcean is simpler and cheaper at small
scale. The decision belongs to the product owner and CTO and is not made.

## Decision

Do not select or provision a cloud. Local Docker Compose is the only supported runtime.
CI builds images without publishing them. Terraform directories are documented but no
cloud-specific resource, credential or deployment workflow exists.

## Consequences

- No cloud cost, lock-in or premature infrastructure.
- A staging URL cannot be claimed; M1.1's staging foundation is limited to portable
  containers and environment configuration until D-003 is resolved.
- The architecture keeps cloud-specific code out of domain modules.

## Validation

D-003 decision record, then Terraform modules and staging deployment with smoke tests.

## Reversal plan

Not applicable; no cloud binding exists.
