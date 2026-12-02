# Contributing to GrowthOS AI

The Handbook (`docs/handbook/`) is the controlling engineering authority. Product
behaviour, architecture, security and testing rules come from it. If this file and the
Handbook disagree, the Handbook wins.

## Ground rules

1. **Do not silently change CONFIRMED statements.** A change to a CONFIRMED requirement
   needs product-owner approval and a Handbook change record.
2. **Do not invent answers to OPEN decisions D-002 to D-012.** A reversible temporary
   approach must be labelled in an ADR and in code comments where it matters.
3. **D-001 is non-negotiable.** No model output, tenant policy or feature flag may lower
   an approval-required class or exceed a platform ceiling.
4. **Tenant isolation is a release gate.** A change to a data path must add isolation
   tests for list, get, search, export, job and retrieval behaviour where applicable.
5. **Do not misrepresent simulated capability.** Landing-page demonstrations are
   illustrative; label them accordingly.
6. **No secrets in the repository.** Use `.env` (ignored) and the platform secret manager.

## Workflow

- Trunk-based development. Short-lived branches named `type/short-description`.
- Conventional Commits, for example `feat(governance): add approval-required ceiling`.
- Small pull requests (guideline under 400 changed lines, excluding generated code).
- Every pull request states: what changed, why, how it was tested, risk and rollback.
- A change that affects architecture adds or supersedes an ADR in `docs/adr/`.
- A change that affects the API changes `packages/api-contract/openapi.yaml` first.
- Documentation changes in the same pull request as the behaviour.

## Quality gates

Run `npm run quality`. The gate includes:

- import-boundary check (`tools/check_boundaries.py`);
- ESLint, Prettier and TypeScript across workspaces;
- Ruff and mypy for the API;
- unit and integration tests;
- tenant isolation and D-001 policy suites on PostgreSQL;
- production builds of web and landing;
- OpenAPI validation (`npm run openapi`).

CI additionally runs dependency and secret scanning. A release blocks on any unresolved
critical or high security finding.

## Code conventions

- Python: PEP 8, `snake_case`, classes `PascalCase`, services in `services/`, HTTP
  adapters in `api/` with no business logic.
- TypeScript: `camelCase` variables, `PascalCase` components, kebab-case files.
- Database: `<module>_<entity>` plural tables, snake_case columns, `organisation_id` on
  every tenant-owned row.
- API: `/v1/`, plural kebab-case resources, RFC 9457 problem details, cursor pagination.
- Events: `<aggregate>.<past-tense-verb>`.
- Environment variables: `GROWTHOS_<AREA>_<NAME>`.

## Definition of Done

A work item is done when code is reviewed and merged, tests pass, isolation and policy
tests are updated where relevant, the OpenAPI contract and docs are current, an ADR is
written if a decision was made, migrations have a rollback or documented forward-fix,
logs and metrics exist for new behaviour, risky behaviour has a feature flag, and the
changelog/release note is written.

## Reporting security issues

Do not open a public issue. See `SECURITY.md`.
