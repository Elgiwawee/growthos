# Phase 1 threat model

- **Status:** Initial model for the implemented foundation; not independently reviewed
- **Date:** 2026-12-01
- **Scope:** M1.1–M1.3 only
- **Related:** `SECURITY.md`, `docs/architecture.md`, ADR-0004, ADR-0009, ADR-0010

## 1. Assets

| Asset                                  | Why it matters                                               |
| -------------------------------------- | ------------------------------------------------------------ |
| Tenant business data                   | Cross-tenant exposure is the highest-severity failure        |
| Credentials and sessions               | Account takeover and unauthorised tenant access              |
| API keys                               | Scoped programmatic access; leakage enables automation abuse |
| Audit trail                            | Evidence of who did what; integrity is required for D-001    |
| Autonomy policy                        | Prevents consequential actions above the approved ceiling    |
| Secrets (`SECRET_KEY`, audit HMAC key) | Session forgery and audit-chain forgery                      |

No client data, model provider keys, payment credentials or production secrets are part
of Phase 1.

## 2. Actors and trust boundaries

- **Anonymous internet user** — reaches the static landing page and the public auth
  endpoints.
- **Authenticated user** — has a session bound to a user and an active Organisation.
- **Organisation admin** — may read the audit trail and manage tenancy data.
- **API-key client** — a machine principal with explicit scopes.
- **Operator/developer** — holds repository and environment access.
- **Future model provider** — not connected. No prompt or response crosses a provider
  boundary in Phase 1.

Trust boundaries: browser to API, API to PostgreSQL, CI to repository, and operator to
secrets. The static landing page has no server boundary because it makes no API calls.

## 3. Threats and controls

| Threat                                     | Phase 1 control                                                                              | Residual risk                                            |
| ------------------------------------------ | -------------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| Cross-tenant read via a guessed identifier | Tenant-scoped manager, explicit service checks, PostgreSQL RLS, isolation suite              | Shared schema is temporary pending D-005                 |
| Forged or stale active Organisation        | Server-side active Organisation, membership verification, explicit 403, no silent fallback   | None known in the implemented path                       |
| Session theft                              | `HttpOnly`, `SameSite=Lax`, secure-cookie setting, rotation at login, server-side expiry     | No MFA enforcement, no device management                 |
| CSRF on mutations                          | Django CSRF middleware, token endpoint, trusted origins                                      | Misconfigured origins could weaken it                    |
| API-key leakage                            | `gos_` prefix, hashed storage, scopes, expiry, revocation, last-used metadata                | No key UI, no automated rotation                         |
| Password cracking                          | Argon2id, password validators, per-IP login throttling                                       | No breached-password service                             |
| Privilege escalation                       | Fixed role set, service-level `require_roles`, admin-only audit route                        | No fine-grained permission matrix yet                    |
| Audit tampering                            | Append-only triggers, HMAC chain, per-Organisation sequence                                  | HMAC key rotation and external anchoring not implemented |
| Autonomous action above policy             | Deterministic D-001 engine, immutable approval classes, fail-to-approval, kill switch blocks | No execution runtime or approval inbox yet               |
| Secret leakage                             | `.env` ignored, `.env.example` placeholders, startup validation, secret scanning workflow    | No managed secret store                                  |
| Dependency compromise                      | Lockfile, dependency review, CodeQL, image build workflow                                    | No SBOM signing or registry policy                       |
| Malicious landing content                  | Static assets, no remote scripts, no analytics, no form endpoint                             | CDN/hosting controls are deferred                        |
| SQL injection                              | ORM parameterisation, no raw SQL with user input                                             | New raw SQL must be reviewed                             |
| Denial of service                          | Framework defaults and request-size limits                                                   | No edge rate limiting or WAF; no deployed environment    |

## 4. Abuse cases explicitly out of scope

- Prompt injection and model-output manipulation: no model is connected.
- Retrieval poisoning: no ingestion or vector index exists.
- Connector over-permission: no connector exists.
- Payment or billing fraud: no payment integration exists.
- Multi-region data residency: D-006 is open.

## 5. Verification performed

- Cross-tenant isolation and RLS tests on PostgreSQL 16.
- Audit append-only trigger tests and hash-chain tamper detection.
- D-001 ceiling, approval-floor, ambiguity and kill-switch tests.
- OpenAPI generation with no undocumented foundation endpoints.
- Module-boundary enforcement in CI.
- Browser check of the landing page for console errors and misleading claims.

## 6. Open security decisions

D-002 (reuse of existing systems), D-005 (isolation model), D-006 (legal entity, data
locations, retention), D-007 (channels and connectors), D-008 (model providers and data
terms), D-009 (billing provider), D-010 (brand and domain), D-011 (team composition and
ownership) and D-012 (third-party platform rules) remain **OPEN**. This model must be
revisited before any real client data is processed.
