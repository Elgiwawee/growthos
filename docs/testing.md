# Testing and quality assurance

- **Status:** Phase 1 suites implemented and green on SQLite and PostgreSQL
- **Controlling source:** Handbook Part IX, Appendix E and Appendix G
- **Last run:** 2026-12-02

## Test layers

| Layer                       | Tool                                  | What it proves                                                        |
| --------------------------- | ------------------------------------- | --------------------------------------------------------------------- |
| Python unit and API         | pytest + Django test client           | Auth, permissions, tenancy services, validation, audit semantics      |
| Isolation                   | pytest on PostgreSQL                  | No cross-tenant read/write, ORM fail-closed, RLS enforcement          |
| D-001 policy                | pytest (pure functions + integration) | Ceilings, approval floor, unknown/ambiguous defaults, kill switch     |
| Contract                    | drf-spectacular + OpenAPI validation  | Documented paths and serializers; no unannotated foundation endpoints |
| Frontend unit               | Vitest + Testing Library + jsdom      | Copy honesty, D-001 boundary present, no invented contact details     |
| Static analysis             | ruff, mypy, ESLint, TypeScript        | Style, types, module boundaries                                       |
| Build                       | Vite production builds                | Deployable static artefacts; lazy Three.js chunk                      |
| Accessibility and behaviour | Lighthouse + in-app browser           | Headings, labels, focus, no console errors                            |

## Commands

```bash
npm run quality          # all static checks, tests and builds
npm run test             # JS and SQLite Python suites
npm run test:postgres    # full Python suite against embedded PostgreSQL 16
npm run test:isolation   # RLS and cross-tenant suite on PostgreSQL
npm run test:policy      # D-001 suite
npm run openapi          # regenerate and validate the contract
npm run boundaries       # module import rules
```

CI runs the same gates. The Python job uses `pgvector/pgvector:pg16`; it is the
authoritative isolation gate because local Docker was unavailable during development.

## Current results

| Suite                                | Result                                                  |
| ------------------------------------ | ------------------------------------------------------- |
| `ruff check apps/api`                | Pass                                                    |
| `ruff format --check apps/api`       | Pass                                                    |
| `mypy .` (from `apps/api`)           | Pass, 73 files                                          |
| `pytest` with SQLite                 | 57 passed, 5 skipped                                    |
| `pytest` with embedded PostgreSQL 16 | 62 passed                                               |
| OpenAPI generation + validation      | Pass, 0 warnings, 0 errors                              |
| `tsc --noEmit` (landing, web, ui)    | Pass                                                    |
| ESLint (landing, web)                | Pass with zero warnings                                 |
| Vitest                               | 4 passed                                                |
| Landing production build             | Pass                                                    |
| Foundation web production build      | Pass                                                    |
| Lighthouse (landing)                 | A11y 1.0, Best Practices 1.0, SEO 1.0, no failures      |
| Responsive spot checks               | Desktop 1280 and mobile 390 without horizontal overflow |

The five SQLite skips are PostgreSQL-specific: three RLS isolation tests and two audit
trigger tests. They are the reason the embedded/CI PostgreSQL path exists; they are never
replaced with SQLite equivalents that would give false confidence.

## Rules

- Isolation and RLS tests must run against real PostgreSQL. A skipped test is reported as
  skipped, never silently passed.
- New external action classes must add a case to the D-001 suite proving that approval
  cannot be lowered and that unknown input fails towards approval.
- Any schema change requires a migration, a test on PostgreSQL and an OpenAPI update if
  the HTTP surface changes.
- Landing copy changes must keep the “simulated/illustrative” labels and must not imply a
  live model, real customer data or a deployed product.
- Screenshots and visual checks are evidence; they do not replace automated tests.

## Not covered in Phase 1

- Load, soak and penetration testing (no deployed environment).
- Live connector, payment or email tests (not implemented).
- Cross-browser visual regression (Chromium checks only).
- AI groundedness or retrieval evaluation (no retrieval or model provider).
- Disaster recovery and backup restore drills (no production environment).
