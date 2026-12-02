# ADR 0011: npm workspaces and tooling

- **Status:** Accepted (reversible)
- **Date:** 2026-12-01
- **Related:** Handbook IV.1, IV.2

## Context

The Handbook requires a monorepo but does not mandate a package manager. The working
environment has Node 20 and npm 10; pnpm is not installed. Adding a new package manager
is possible but unnecessary for Phase 1.

## Decision

Use npm workspaces for `apps/landing`, `apps/web` and `packages/ui`. Python dependencies
are pinned in `apps/api/requirements.txt` / `requirements-dev.txt` and installed into a
local `.venv` by `npm run setup`. Ruff, mypy, pytest, ESLint, Prettier and TypeScript are
the quality tools.

## Consequences

- No additional global tooling requirement.
- npm workspace hoisting can surprise; packages declare their own scripts and types.
- A future switch to pnpm is mechanical and does not affect application architecture.

## Validation

Fresh clone `npm run setup` and `npm run quality`.

## Reversal plan

Adopt pnpm with a lockfile migration and update CI; no source changes expected.
