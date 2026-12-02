# Architecture

- **Status:** Implemented foundation (Phase 1 / M1.1–M1.3)
- **Owner:** Technical lead
- **Related ADRs:** 0001–0012
- **Controlling source:** Handbook Parts II, III, IV, V

## 1. Shape

GrowthOS AI is one modular monolith organised by domain, deployed as one API
deployable plus separate worker and scheduler processes. Access channels (product web,
public API, future embeds and events) call the same application services, permissions
and audit. No domain microservices exist.

```mermaid
flowchart TB
  subgraph Channels
    WEB[Product web app]
    LAND[Static landing site]
    API[Public API /v1]
  end
  GW[Gateway middleware<br/>auth, tenant context, request id, CSRF]
  subgraph Core[Modular monolith]
    ID[identity]
    TEN[tenancy]
    GOV[governance]
    PLAT[platform]
    SH[shared infrastructure]
  end
  PG[(PostgreSQL 16 + RLS + pgvector)]
  REDIS[(Redis)]
  OBJ[(Object storage — Phase 2)]
  subgraph Deferred[Phase 2 extension points]
    KNOW[knowledge]
    INT[intelligence]
    AG[agents]
    WF[workflows]
    CON[connectors]
    DIAG[diagnostics]
    TASK[tasks]
  end
  WEB --> GW
  API --> GW
  GW --> ID
  GW --> TEN
  GW --> GOV
  GW --> PLAT
  ID --> PG
  TEN --> PG
  GOV --> PG
  SH --> REDIS
  Core -. events / outbox .-> Deferred
  Deferred -. not implemented .-> OBJ
  LAND -. illustrative only .-> LAND
```

The dashed Phase 2 modules are **not present**; only documented extension points exist.
The landing site calls no API and contains no live AI.

## 2. Request pipeline (implemented)

1. `RequestIdMiddleware` assigns/propagates `X-Request-Id` and structured log context.
2. `TenantContextMiddleware` authenticates the credential, resolves the active
   Organisation from the session or API key, verifies membership, and sets a request-
   scoped `TenantContext`. It never reads a tenant from an arbitrary client header.
3. Inside `transaction.atomic()`, the middleware switches to the runtime database role
   and sets `growthos.organisation_id` for RLS.
4. Service-layer functions re-check membership + role before acting. HTTP handlers are
   thin adapters.
5. Mutating sensitive operations write an audit record in the same transaction.
6. On exit, the tenant context, role and session variable are cleared; missing context
   fails closed.

## 3. Modules

| Module         | Owns                                                                     | Public interface                    | Phase |
| -------------- | ------------------------------------------------------------------------ | ----------------------------------- | ----- |
| `identity`     | users, sessions, credentials, API keys                                   | `services` auth + key operations    | 1     |
| `tenancy`      | organisations, workspaces, memberships, roles                            | `services` org/workspace/membership | 1     |
| `governance`   | autonomy policies, platform ceilings, audit, approvals (schema reserved) | `services` policy + audit           | 1     |
| `platform`     | health, readiness, config, feature flags                                 | `services` health                   | 1     |
| `knowledge`    | sources, chunks, embeddings                                              | not implemented                     | 2     |
| `intelligence` | model router, prompts, context, evals                                    | not implemented                     | 2     |
| `agents`       | agents, runs, memory                                                     | not implemented                     | 2     |
| `workflows`    | playbooks, state machines                                                | not implemented                     | 2     |
| `connectors`   | OAuth vault, tools, webhooks                                             | not implemented                     | 3     |
| `diagnostics`  | Growth-Gap domain                                                        | not implemented                     | 2     |
| `tasks`        | tasks, owners, evidence                                                  | not implemented                     | 2     |

Boundary rules are enforced by `tools/check_boundaries.py`: no module imports another
module's `models`, `api` or `jobs`; `shared` imports no module. Tenant-context middleware
therefore lives in `modules/tenancy/middleware.py`, while `shared/middleware.py` holds
only request-id and security-header middleware.

## 4. Tenancy and isolation

Three independent layers:

1. **Application:** `TenantContext` (contextvar) and `TenantManager`. A tenant-owned
   queryset without context raises `TenantContextMissing`. Platform code must call
   `.unscoped()` deliberately, and that call is audited in code review.
2. **Database:** every tenant-owned table has `organisation_id`; RLS policies compare it
   with `current_setting('growthos.organisation_id', true)`. Tables use
   `FORCE ROW LEVEL SECURITY`; requests run as a non-login `growthos_runtime` role with
   only DML grants.
3. **Future retrieval:** Phase 2 must apply a server-side tenant filter derived from the
   authenticated context and per-tenant index namespaces. Not implemented yet.

Jobs use `TenantAwareTask`: a task without tenant context raises and is not executed.
Webhooks (Phase 2) must follow the same rule.

The Phase 1 isolation model is shared schema + RLS (Handbook recommendation). It is
temporary pending D-005 and is recorded as such in ADR-0004.

## 5. Audit

`governance_audit_entries` is append-only:

- sequence per Organisation;
- `previous_hash` and `entry_hash` form an HMAC-SHA256 chain keyed by
  `GROWTHOS_AUDIT_HASH_KEY`;
- a PostgreSQL trigger rejects `UPDATE`, `DELETE` and `TRUNCATE`;
- reads are Organisation-scoped; export is a Phase 2 operations task.

An audit entry records actor, action, resource, outcome, request id, IP-derived metadata
(no secrets) and structured details. Sensitive values are redacted before writing.

## 6. D-001 policy engine

`modules/governance/policy.py` is pure, deterministic code:

- autonomy levels A0 Observe, A1 Recommend, A2 Prepare, A3 Act within limits,
  A4 Autonomous work;
- platform ceilings by duty and risk class;
- effective autonomy = minimum(platform ceiling, tenant policy, agent level, action risk);
- approval-required classes (external communication, third parties, consequential
  records, purchases, payments, permission changes, contracts, bulk messaging,
  publishing, deletion, legally binding actions) cannot be lowered;
- unknown duty/tool/risk/ambiguity → approval required;
- kill switch → block, not approve.

The engine is not connected to a model or a tool runtime in Phase 1. Policy tests prove
the ceilings and fail-to-approval behaviour.

## 7. API

Contract-first OpenAPI 3.1 in `packages/api-contract/openapi.yaml`, generated from
drf-spectacular annotations and validated in CI. Foundation endpoints:

| Endpoint                            | Purpose                                     |
| ----------------------------------- | ------------------------------------------- |
| `POST /v1/auth/register`            | Create user + Organisation owner membership |
| `POST /v1/auth/login`               | Session login (Argon2id, CSRF on mutations) |
| `POST /v1/auth/logout`              | End session                                 |
| `GET /v1/auth/me`                   | Current user and memberships                |
| `POST /v1/auth/active-organisation` | Select an Organisation the user belongs to  |
| `GET/POST /v1/organisations`        | Read/own; create additional Organisation    |
| `GET/POST /v1/workspaces`           | Tenant-scoped workspaces                    |
| `GET /v1/audit-events`              | Org-admin audit read                        |
| `GET /healthz`, `/readyz`           | Liveness and readiness                      |

API keys, approvals inbox, knowledge, assessments and runs are Phase 2. API key storage
exists at the model/service layer for the foundation security baseline; no key-management
UI is exposed.

## 8. Frontend

- `apps/landing`: static, no API calls, Three.js demonstrations with demand-driven
  rendering, IntersectionObserver, reduced-motion and WebGL fallbacks.
- `apps/web`: a small foundation console that exercises the real Phase 1 API — session
  login/registration, organisation switching, tenant-scoped workspaces and the audit
  trail. It is not a product dashboard and does not claim Phase 2 features. There is no
  router or query cache; the app is deliberately minimal.
- `packages/ui`: shared colour tokens, typography scale and class helper, consumed by
  both apps. The brand assets under `brand/` are the visual source of truth.
