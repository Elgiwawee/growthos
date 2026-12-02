# GrowthOS AI

**The Autonomous Intelligence and Execution Platform for Business Growth.**

This repository is the Phase 1 foundation for GrowthOS AI: a multi-tenant, API-first
business intelligence and AI execution platform. It currently implements the Handbook
milestones **M1.1 (repository and CI)**, **M1.2 (identity, tenancy and audit skeleton)**
and **M1.3 (the static Three.js landing page)** only.

> **Prototype honesty.** The landing page contains illustrative, simulated product
> demonstrations. No live AI model, email, calendar, CRM or payment integration exists.
> The platform API implements only the foundation endpoints documented below. Phase 2
> capabilities (knowledge ingestion, cited answers, the Growth-Gap playbook, approval
> inbox and public API pilot) are deliberately **not** implemented.

## What is in the repository

| Path                     | Purpose                                                                             |
| ------------------------ | ----------------------------------------------------------------------------------- |
| `apps/api/`              | Django 5 modular-monolith foundation: identity, tenancy, governance, platform       |
| `apps/landing/`          | Static marketing site: React, TypeScript, react-three-fiber                         |
| `apps/web/`              | Product web shell (foundation routes only)                                          |
| `packages/ui/`           | Shared brand tokens and primitive UI helpers                                        |
| `packages/api-contract/` | OpenAPI 3.1 contract (source of truth for the API)                                  |
| `brand/`                 | Versioned SVG/PNG logo system and usage guidance                                    |
| `docs/handbook/`         | The controlling Handbook, split one file per Part without changing meaning          |
| `docs/adr/`              | Architecture Decision Records, including OPEN dependencies                          |
| `docs/`                  | Architecture, local development, testing, deployment, security and status docs      |
| `ai/`                    | Extension points only (prompts, skills, playbooks, evals). No AI behaviour is live. |
| `infra/`                 | Local Docker assets; cloud Terraform is deferred until D-003                        |

## Quick start

Prerequisites: Node 20+, Python 3.12, npm 10+. PostgreSQL 16 with pgvector is required
for the API. Docker Compose is the supported local path.

```bash
cp .env.example .env
npm run setup          # install JS workspaces + create .venv + Python deps
docker compose up -d db redis
npm run migrate
npm run dev            # API :8000, web :5173, landing :5174
```

Without Docker, see `docs/local-development.md` for the embedded PostgreSQL test path
and the SQLite-limited fallback (RLS is PostgreSQL-only and is skipped, never faked).

### Verification

```bash
npm run quality        # boundaries, lint, types, unit/integration tests, builds
npm run test:isolation # cross-tenant and RLS suite (requires PostgreSQL)
npm run test:policy    # D-001 autonomy ceiling tests
npm run openapi        # regenerate and validate the contract
```

## Architecture at a glance

- Modular monolith, one deployable, domain modules with explicit public service
  interfaces and an enforced import-boundary check.
- Organisation-scoped data with `organisation_id`, a tenant-aware ORM manager,
  PostgreSQL row-level security and a retrieval-layer rule reserved for Phase 2.
- Append-only, hash-chained audit log protected against update/delete at database level.
- Deterministic D-001 policy engine: platform ceilings cannot be overridden by tenant
  policy or model output. Consequential actions always require approval.
- OpenAPI 3.1 contract first; thin HTTP adapters and application services.

See `docs/architecture.md` for diagrams and `docs/implementation-status.md` for exactly
what is and is not complete.

## Controlling documents

- `docs/handbook/` — GrowthOS AI Master Engineering Handbook v1.0 (CONFIRMED source).
- `docs/adr/` — decisions taken, with status and dependencies.
- `docs/implementation-plan.md` — Stage 1 inspection, plan and deviations.
- `docs/handover.md` — final Phase 1 report, limitations and next milestone.
- `docs/security/threat-model.md` — Phase 1 assets, threats and residual risk.

## Licence and confidentiality

Proprietary and confidential. No part may be published or redistributed without
authorisation. No production deployment, external publication or paid service is
performed by this repository.
