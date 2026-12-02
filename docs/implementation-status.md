# Implementation status

- **Status:** Phase 1 complete for M1.1–M1.3, pending product-owner review
- **Date:** 2026-12-02
- **Controlling source:** `docs/handbook/` (Handbook v1.0, D-001 approved)
- **Scope:** Phase 1 only. Phase 2 and later are not implemented.

## Status labels

The Handbook labels are used unchanged: **CONFIRMED**, **RECOMMENDED**, **ASSUMPTION**,
**OPEN**, **REPORTED**, **FUTURE**. A label describes the evidence, not optimism.

## Milestones

| Milestone                                 | Status                    | Evidence                                                                                                                   |
| ----------------------------------------- | ------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| M1.1 Repository, CI, documentation        | **CONFIRMED** implemented | Monorepo, workspace scripts, boundary check, CI workflows, ADRs, templates, handbook split                                 |
| M1.2 Identity, tenancy and audit skeleton | **CONFIRMED** implemented | Auth, sessions, API keys, organisations, workspaces, roles, RLS, tenant context, audit chain, D-001 policy engine, OpenAPI |
| M1.3 Landing page                         | **CONFIRMED** implemented | Sections A–I, responsive layout, brand system, three autonomous Three.js demonstrations, fallbacks and accessibility       |
| M2.1 Knowledge and cited answers          | **FUTURE**                | Not started; requires D-002, D-004 and D-008 input                                                                         |
| M2.2 Approval inbox and kill switch UI    | **FUTURE**                | Policy engine exists; inbox and runtime enforcement are not implemented                                                    |
| M2.3 Growth-Gap playbook                  | **FUTURE**                | Not started                                                                                                                |
| M2.4 Public API pilot                     | **FUTURE**                | Foundation API exists; pilot is blocked by D-003, D-006 and D-009                                                          |

## M1.1 — repository and CI

Implemented:

- npm workspaces for `apps/landing`, `apps/web` and `packages/ui`; Python virtual
  environment created by `tools/setup.mjs`.
- One-command entry points in `package.json` and `Makefile`.
- Module-boundary checker (`tools/check_boundaries.py`) enforcing Handbook Part IV.4.
- CI: frontend lint/typecheck/test/build, Python lint/typecheck/migrations/tests against
  `pgvector/pgvector:pg16`, OpenAPI validation, documentation checks.
- Security workflow (dependency review, CodeQL, secret scanning) and image build workflow
  with no registry push.
- Local Docker assets and Nginx configuration. Local Docker execution is untested
  because the Docker daemon cannot start on the development machine (see limitations).
- ADRs 0001–0013, pull-request template, issue templates, `CODEOWNERS`, security policy.

## M1.2 — identity, tenancy and audit

Implemented in `apps/api`:

- Email/password registration and login with Argon2id hashing, password validators,
  server-side sessions, session rotation on login, CSRF on mutations.
- Hashed, scoped, expiring and revocable API keys (`gos_` prefix, secret shown once).
- Organisations, workspaces, memberships and four roles (owner, admin, member, viewer).
- Active Organisation stored server-side in the session; a forged or stale organisation
  returns 403 rather than silently falling back.
- Request-scoped `TenantContext` and tenant-aware ORM manager that fails closed when no
  context is present; `.unscoped()` is the only deliberate escape hatch.
- PostgreSQL row-level security on tenant-owned tables, a non-login runtime role with
  DML-only grants, and session-variable setup/teardown in middleware.
- Append-only audit log with per-organisation sequence, HMAC-SHA256 hash chain and
  database triggers rejecting `UPDATE`, `DELETE` and `TRUNCATE`. Tamper detection is
  tested.
- Deterministic D-001 policy engine: autonomy ladder A0–A4, platform ceilings, immutable
  approval classes, unknown/ambiguous input fails towards approval, kill switch blocks.
- OpenAPI 3.1 contract generated from annotations and validated; no undocumented
  foundation endpoints.
- Health (`/healthz`) and readiness (`/readyz`) probes.

Not implemented in M1.2:

- MFA reset/recovery flows, SSO/OIDC, SCIM, email delivery, password reset.
- Approval inbox, tool registry runtime, agent runs, kill-switch API/UI.
- Admin UI for API keys or memberships.
- Audit export, retention automation and external log shipping.
- Dedicated database per tenant (D-005 remains open; the current model is explicitly
  temporary in ADR-0004).

## M1.3 — landing page

Implemented in `apps/landing`:

- Sections A–I from the approved sketch: hero with atmospheric rain/stars, prompt-style
  concept control, capability fan, moving growth strip, three explainer sections with
  product demonstrations, guardrail/autonomy section, audience cards, three-question
  FAQ, final call to action and footer.
- Browser-local visual identity using the fixed palette `#14b5a5`, `#b4ede7`, `#1b7068`.
- Three autonomous canvas-textured Three.js scenes. Each loops independently, starts in a
  populated state, pauses when off screen and disposes its renderer with the component.
- Static poster, reduced-motion and no-WebGL fallbacks; no demo depends on a remote font,
  video, CDN or network request.
- Accessible skip link, landmarks, ordered headings, visible focus, keyboard-operable
  disclosure FAQ and a mobile menu; 44px-class targets on primary controls.
- Honest labelling: every demonstration is marked “Simulated” and “Illustrative”, and the
  page states that no live model, customer data or connected account exists.
- No analytics, advertising cookies, contact form endpoint or invented legal/social
  details.

The page is static and makes no API calls. This is intentional for M1.3 and for D-003.

## Verification performed

| Gate                                 | Result                                                                                                                      |
| ------------------------------------ | --------------------------------------------------------------------------------------------------------------------------- |
| `ruff check` / `ruff format --check` | Pass                                                                                                                        |
| `mypy .` from `apps/api`             | Pass, 73 source files                                                                                                       |
| `pytest` on SQLite                   | 57 passed, 5 PostgreSQL-only tests skipped (never faked)                                                                    |
| `pytest` on embedded PostgreSQL 16   | 62 passed, including RLS and audit triggers                                                                                 |
| OpenAPI generation + validation      | Pass, zero warnings/errors after annotation fixes                                                                           |
| Boundary check                       | Pass                                                                                                                        |
| Frontend typecheck                   | Pass (landing, web)                                                                                                         |
| Frontend lint                        | Pass (landing, web)                                                                                                         |
| Vitest landing tests                 | 4 passed                                                                                                                    |
| Production builds                    | Landing and foundation web build successfully                                                                               |
| Lighthouse (landing)                 | Accessibility 1.0, Best Practices 1.0, SEO 1.0 with no reported failures after final heading, label and mobile-header fixes |
| Browser console on landing           | No errors or warnings during scroll through all sections                                                                    |
| Mobile header at 390px               | Menu button inside the viewport; menu opens with all links and the CTA                                                      |
| Desktop header at 1280px             | Primary navigation visible; no horizontal overflow                                                                          |

## Open decisions

D-002, D-003, D-004, D-005, D-006, D-007, D-008, D-009, D-010, D-011 and D-012 remain
**OPEN**. This implementation does not answer them. The highest-impact dependencies are:

- **D-003** — no cloud account, staging URL, Terraform apply or paid service is used.
- **D-005** — shared schema plus RLS is a labelled temporary approach.
- **D-006 / D-008** — no real client data and no AI provider or model calls.
- **D-010** — the name, logo and domain are provisional and must not be treated as
  trademark-cleared.
