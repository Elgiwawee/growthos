# Changelog

All notable changes are recorded here. Format follows Keep a Changelog and the project
uses Semantic Versioning for packages once released.

## [0.1.0] — 2026-12-01

### Added

- Monorepo foundation with npm workspaces, Python 3.12 API, shared UI tokens and a
  versioned OpenAPI 3.1 contract.
- Handbook converted to `docs/handbook/` one file per Part/Appendix, with source and
  change-control notes. The newer v1.0 PDF is controlling; the older copy is superseded.
- Identity, tenancy and governance modules: Argon2id authentication, secure cookie
  sessions, organisation/workspace membership, roles, scoped API keys, tenant context,
  tenant-aware ORM manager, PostgreSQL RLS (temporary pending D-005), fail-closed job
  context and append-only hash-chained audit.
- Deterministic D-001 policy engine with platform ceilings and policy tests.
- Cross-tenant isolation suite and OpenAPI contract tests.
- Static landing page (M1.3) with brand system, responsive sections, accessible FAQ,
  reduced-motion/WebGL fallbacks and three autonomous Three.js product demonstrations.
- Architecture Decision Records 0001–0013, foundation checklists and implementation
  status documentation.
- Phase 1 threat model, incident/local-recovery runbooks, specification and postmortem
  templates, and the final handover report.

### Known limitations

See `docs/known-limitations.md`. Phase 2 features are not implemented. Cloud deployment
is blocked by D-003. Brand and domain are provisional pending D-010.
