# Security Policy

## Scope

This repository contains a Phase 1 prototype foundation. It must not be used with real
client data until the compliance and privacy decisions D-006 (legal entity, data
locations, retention) and D-008 (model providers and data terms) are resolved and a data
protection impact assessment has been completed.

## Reporting a vulnerability

Report suspected vulnerabilities privately to the repository owner or the security
reviewer named in `CODEOWNERS`. Do not create a public issue, pull request or discussion.
Include:

- affected component and version/commit;
- reproduction steps or proof of concept;
- impact, especially any cross-tenant data exposure or autonomous-action risk;
- suggested mitigation, if known.

Acknowledgement target: within two working days. Fix targets follow the Handbook's
severity model (`docs/handbook/part-08-software-development-lifecycle.md`, VIII.6).

## Security invariants

- No cross-tenant read, write, search, count, export or inference.
- Jobs and webhooks without tenant context fail closed.
- Agent actions above the effective autonomy level produce an approval request, never
  execution. Platform ceilings cannot be overridden by tenant policy or model output.
- Audit records are append-only and hash-chained.
- Secrets are never committed. `.env` is ignored; `.env.example` contains no secrets.
- API keys are stored as salted hashes, scoped, expiring and revocable.
- Model output never makes a permission decision.

## Out of scope for Phase 1

Knowledge ingestion, retrieval, AI model calls, connectors, payments, cloud deployment
and production support access are not implemented. Reports about those surfaces should
state that they are observing documentation or simulated UI, not a live capability.
