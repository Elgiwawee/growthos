<!--
Status: CONFIRMED source text (converted from the controlling PDF).
Owner: GrowthOS AI product owner / technical lead.
Source: GrowthOS AI Master Engineering Handbook v1.0, 30 November 2026.
Change control: do not edit content without product-owner approval (Part XI).
-->

# Appendix F — Initial project foundation checklist

Complete before feature work begins (milestones M1.1 and M1.2). 

#### Repository and workflow
- ☐ Monorepo created with the structure in IV.2 (only directories that are needed now) 

- ☐ README, CONTRIBUTING, SECURITY, CODEOWNERS, pull request and issue templates 

- ☐ Branch protection, required checks, required review, secret scanning, dependency alerts 

- ☐ Handbook converted to `docs/handbook/` files; ADR 0001 to 0003 and 0006 (D-001) recorded; templates in `docs/templates/` 

#### Developer experience
- ☐ `make setup` , `make run` , `make test` , `make lint` , `make migrate` work from a fresh clone 

- ☐ Docker Compose runs api, worker, database, cache, object store; seed data script 

- ☐ Pre-commit hooks: formatting, linting, secret detection, module-boundary check 

- ☐ `.env.example` complete; typed settings validation fails fast 

#### Backend baseline
- ☐ Django project with settings split by environment; health and readiness endpoints 

- ☐ Modules `identity` , `tenancy` , `governance` , `platform` scaffolded with README and public service interface 

- ☐ Tenant context middleware, ORM manager, and PostgreSQL row-level security policies 

- ☐ Append-only, hash-chained audit log with tests 

- ☐ Policy engine skeleton implementing the D-001 floor and default-to-approval, with tests 

- ☐ Standard error format, request id, idempotency middleware, structured logging 

- ☐ OpenAPI generation wired; contract checked in CI 

#### CI/CD and infrastructure
- ☐ CI pipeline in VIII.4 through the build stage, including isolation suite, policy suite and boundary check 

- ☐ Container images built, scanned and signed; registry configured 

- ☐ Terraform for staging (network, database, cache, storage, runtime, secrets, observability) 

- ☐ Staging deploys automatically on merge; smoke test runs; rollback tested once 

- ☐ Backups configured and one restore drill completed 

#### Observability and security
- ☐ OpenTelemetry traces, structured logs, error tracking, uptime check 

- ☐ Secret manager in use; no secrets in repository or images 

- ☐ Argon2id password hashing, MFA-ready authentication, rate limiting baseline 

- ☐ Initial threat model for tenancy, identity and the Agent policy engine recorded in `docs/security/` 

#### Frontend baseline
- ☐ `apps/web` with routing, generated API client, design-system package, accessibility linting 

- ☐ `apps/landing` scaffolded separately for M1.3 with performance budget configured 

#### Governance
- ☐ D-001 approved and recorded (done); open decisions D-002 to D-004 resolved or scheduled; owners named (D-011) 

- ☐ Definition of Ready and Definition of Done adopted 

Controlling engineering reference · Conceptual design: nothing described is claimed to be built
