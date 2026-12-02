# Phase 1 handover

- **Date:** 2026-12-02
- **Status:** Phase 1 (M1.1–M1.3) implemented and verified locally. Awaiting product-owner
  review and the first commit.
- **Controlling source:** `docs/handbook/` (Handbook v1.0; D-001 approved)

## 1. Delivered

| Milestone | Delivered                                                                                                                                                                                                                                                                           |
| --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| M1.1      | Monorepo, npm workspaces, Python 3.12 environment, one-command scripts, module-boundary check, CI/security/image workflows, ADRs 0001–0013, PR/issue templates, handbook split                                                                                                      |
| M1.2      | Argon2id auth, server-side sessions, CSRF, scoped hashed API keys, organisations/workspaces/memberships, active-Organisation verification, tenant context, PostgreSQL RLS (temporary pending D-005), append-only hash-chained audit, deterministic D-001 policy engine, OpenAPI 3.1 |
| M1.3      | Static landing page with sections A–I, fixed brand palette, full SVG/PNG logo set, three autonomous Three.js demonstrations, reduced-motion/WebGL/static fallbacks, mobile menu, accessibility and honest simulated labels                                                          |

The foundation web app is included as a minimal console over the real Phase 1 API. It is
not a product dashboard and claims no Phase 2 capability.

## 2. Verification

Final local evidence:

- `npm run quality` — boundaries, ESLint, TypeScript, Vitest, ruff, pytest (SQLite) and
  both production builds pass.
- `npm run test:postgres` — **62 passed** on a real PostgreSQL 16 instance, including RLS
  isolation, audit triggers and tamper detection.
- `pytest` on SQLite — **57 passed, 5 skipped**; the skips are PostgreSQL-only and are
  never faked.
- `mypy .` from `apps/api` — **73 source files**, no issues.
- `npm run openapi` — regenerated and validated with zero warnings/errors.
- `npm run boundaries` — **4 domain modules**, no violations.
- Lighthouse (Chromium, production build) — **Accessibility 1.0, Best Practices 1.0,
  SEO 1.0**, no reported failures.
- Browser console — no errors or warnings after scrolling every section.
- Responsive spot checks — desktop 1280px and mobile 390px; the mobile menu button stays
  inside the viewport and the menu exposes all links plus the CTA.

## 3. How to run

```bash
cp .env.example .env        # replace both secrets with independent 32+ character values
npm run setup
docker compose up -d db redis
npm run migrate
npm run dev                 # API :8000, web :5173, landing :5174
```

Docker could not be started on the development machine (missing WSL2 kernel). See
`docs/local-development.md` for the embedded PostgreSQL path that was actually used.

## 4. Limitations

- Docker Compose, images and Nginx configs were not executed locally; CI image builds and
  a working daemon are the remaining evidence.
- No cloud account, staging URL, DNS, Terraform apply or paid service exists (D-003).
- Shared schema + RLS is a labelled temporary isolation model pending D-005.
- No AI provider, embedding, retrieval, prompt, connector, payment or email delivery.
- No approval inbox, agent runtime, kill-switch API/UI, MFA enrolment, SSO/SCIM or API-key
  management UI.
- The landing demonstrations are simulated and connect to nothing.
- Brand, name and domain are provisional pending D-010; no trademark clearance is claimed.
- No commit exists yet. Review the working tree before creating the initial commit.

Full detail: `docs/known-limitations.md`, `docs/implementation-status.md`.

## 5. Open decisions

D-002, D-003, D-004, D-005, D-006, D-007, D-008, D-009, D-010, D-011 and D-012 remain
**OPEN**. The implementation does not answer them. The most immediate blockers for Phase 2
are:

- **D-004** — confirm the Growth-Gap Diagnostic as the first use case and name pilot users.
- **D-002** — decide what existing systems are reused.
- **D-008** — choose model providers, regions, data terms and a budget.
- **D-006** — legal entity, data locations, retention and DPIA before real client data.
- **D-005** — confirm the isolation model before enterprise contracting.

## 6. Next milestone

**M2.1 — Knowledge and cited answers.** Exit criteria in the Handbook: upload, parse,
index, hybrid retrieval, cited answers, evaluation set v1, and retrieval/groundedness
thresholds met.

Suggested entry work, all gated by the decisions above:

1. Accept ADRs for the first use case (D-004), provider/data terms (D-008) and the
   isolation confirmation (D-005).
2. Specify ingestion and retrieval with tenant isolation, citation provenance, deletion
   and retention; add the OpenAPI contract before implementation.
3. Implement document upload/parse/index in the `knowledge` module behind public services,
   with tenant-aware jobs and no cross-tenant retrieval.
4. Build the evaluation set and thresholds before exposing answers to users.
5. Wire the approval inbox and kill switch early in the agent path, not after it, so no
   consequential action is ever reachable without D-001 enforcement.
