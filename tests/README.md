# Cross-application tests

- **Status:** No browser or end-to-end suite exists in Phase 1.

The Python cross-module suites (isolation, contract, audit) live in
`apps/api/tests/`. The landing unit tests live in `apps/landing/src/App.test.tsx`.

A future `tests/e2e/` suite would need a running API, database and frontend, and is
deferred until there is a staging environment (D-003). Do not add a test that silently
mocks the isolation boundary it claims to verify.
