<!--
Status: CONFIRMED source text (converted from the controlling PDF).
Owner: GrowthOS AI product owner / technical lead.
Source: GrowthOS AI Master Engineering Handbook v1.0, 30 November 2026.
Change control: do not edit content without product-owner approval (Part XI).
-->

# Part VII — API and Developer Experience

All interfaces in this part are PROPOSED and illustrative until accepted through the API specification process (Appendix D). 

## VII.1 API design standards
- REST over HTTPS with JSON; resources are plural nouns; actions that are not CRUD use sub-resources ( `POST /v1/runs/{id}/cancel` ). 

- Contract first in OpenAPI 3.1, reviewed before implementation; the contract is the source for documentation, SDKs, mock servers and contract tests. 

- Every endpoint documents required scopes, idempotency behaviour, rate-limit class and risk class (including whether it can trigger an approval-required Action). 

- Long operations return `202 Accepted` with a Run or job resource and progress events; clients poll or subscribe to webhooks or server-sent events. 

- Pagination: cursor-based ( `?limit=50&cursor=...` ), stable ordering, `next_cursor` in the body. Filtering and sorting through documented query parameters. 

- Timestamps in UTC ISO 8601; identifiers are opaque prefixed strings ( `org_...` , `run_...` , `act_...` ); money as integer minor units with currency code. 

- Tenant is derived from the credential, never from a client-supplied header, except for explicit multi-organisation user tokens which must state the organisation and are verified against membership. 

## VII.2 Versioning
Major version in the path ( `/v1` ). Additive changes (new fields, endpoints, optional parameters, new enum values documented as extensible) are non-breaking and ship without a new version. Breaking changes require a new major version, an ADR, a published migration guide, and a deprecation period (proposed minimum of 12 months for public API) announced through `Deprecation` and `Sunset` headers and the changelog. Webhook event payloads carry a schema version and follow the same rules. 

## VII.3 Request and response conventions
Illustrative request (PROPOSED): `POST /v1/assessments` 

```
{
  "workspace_id": "ws_8f2c",
  "client_name": "Example Logistics Ltd",
  "playbook": "growth_gap_diagnostic",
  "autonomy": { "mode": "prepare" },
  "metadata": { "source": "website_enquiry" }
}
```

Illustrative response `201 Created` : 

```
{
```

```
"id": "asm_41d7",
```

```
"object": "assessment",
"status": "collecting_information",
"workspace_id": "ws_8f2c",
```

```
  "created_at": "2026-12-01T09:30:00Z",
  "links": { "self": "/v1/assessments/asm_41d7", "run": "/v1/runs/run_a92e" }
}
```

Conventions: `object` field on every resource; `Idempotency-Key` header on every POST; `X-Request-Id` returned on every response and written to logs and traces; unknown request fields are rejected rather than ignored; list responses use `{ "data": [...], "next_cursor": ... }` . 

## VII.4 Error handling
Errors use the RFC 9457 problem-details format with a stable machine-readable `code` . 

Controlling engineering reference · Conceptual design: nothing described is claimed to be built 


```
{
  "type": "https://docs.growthos.example/errors/approval_required",
  "title": "Approval required",
  "status": 409,
  "code": "approval_required",
  "detail": "This action is in an approval-required class (external communication).",
  "approval_id": "apv_77ab",
  "request_id": "req_5c1e"
}
```

|**Status**|**Use**|
|---|---|
|400|Malformed request or schema violation (with field-level details)|
|401|Missing or invalid credentials|
|403|Authenticated but not permitted (also audited)|
|404|Resource does not exist in the caller's organisation (never reveals cross-tenant existence)|
|409|Conflict, including idempotency conflicts and approval required|
|422|Semantically invalid, for example a rule violation|
|429|Rate limit or quota, with`Retry-After`and quota headers|
|5xx|Server or upstream failure; safe to retry only if the call is idempotent|


## VII.5 Authentication
API keys ( `Authorization: Bearer gos_live_...` ) for server-to-server use; OAuth 2.0 authorisation code with PKCE for user-delegated access by integrators; short-lived tokens for the embedded widget issued by the host's backend (the widget never holds a long-lived secret). Test keys ( `gos_test_...` ) hit the sandbox, which has isolated data and deterministic mock connectors. Scopes follow `<resource>.<read|write|execute>` , for example `assessments.write` , `approvals.decide` , `knowledge.read` . 

## VII.6 Illustrative core resources
|**Method and path (PROPOSED)**|**Purpose**|**Scope**|
|---|---|---|
|`POST /v1/knowledge-sources`|Register a source (upload or<br>connector)|`knowledge.write`|
|`POST /v1/answers`|Cited answer from the<br>organisation's knowledge|`knowledge.read`|
|`POST /v1/assessments`,`GET /v1/assessments/{id}`|Start and read a Growth-Gap<br>Diagnostic|`assessments.write`,`.read`|
|`GET /v1/findings?assessment_id=`|Evidence-linked findings|`assessments.read`|
|`POST /v1/runs`,`GET /v1/runs/{id}`,`POST`<br>`/v1/runs/{id}/cancel`|Start, inspect and stop an<br>Agent Run|`runs.execute`|
|`GET /v1/runs/{id}/trace`|Replayable trace<br>(permissioned)|`audit.read`|
|`GET /v1/approvals?status=pending`|Approval inbox|`approvals.read`|
|`POST /v1/approvals/{id}/decision`|Approve or reject with<br>comment|`approvals.decide`|
|`GET/PUT /v1/autonomy-policies/{agent_id}`|Read or set autonomy per duty<br>(within the platform floor)|`governance.write`|
|`POST /v1/agents/{id}/revoke`|Revoke an Agent's permissions|`governance.write`|
|`POST /v1/agents/{id}/stop`|Stop the Agent's execution<br>immediately|`governance.write`|

Controlling engineering reference · Conceptual design: nothing described is claimed to be built 


|**Method and path (PROPOSED)**|**Purpose**|**Scope**|
|---|---|---|
|`POST /v1/webhook-endpoints`|Register a webhook|`webhooks.write`|
|`GET /v1/usage`|Metered usage|`usage.read`|


Illustrative request (PROPOSED): `POST /v1/approvals/apv_77ab/decision` 

```
{ "decision": "approve", "comment": "Send after Friday.", "expires_in_hours": 24 }
```

## VII.7 Webhooks
- Events from the catalogue in II.9, delivered as `POST` with a signed body ( `GrowthOS-Signature: t=<timestamp>,v1=<hmac>` ), a unique event id, schema version and tenant id. 

- At-least-once delivery with exponential backoff for up to 72 hours; consumers deduplicate by event id; failed events are visible and replayable from the console and API. 

• Receivers must verify signature and reject timestamps older than five minutes. `{ "id": "evt_0b9d", "type": "action.proposed", "schema_version": "1", "created_at": "2026-12-01T09:31:12Z", "data": { "approval_id": "apv_77ab", "run_id": "run_a92e", "risk_class": "high" } }` 

## VII.8 SDK strategy
TypeScript and Python SDKs generated from the OpenAPI contract and wrapped by a thin hand-written layer for ergonomics (retries, pagination iterators, idempotency, webhook signature verification, streaming). Released in Phase 4, only when the API has stabilised and there are external consumers; internal apps use the same generated client from day one. SDKs are versioned independently with semantic versioning and tested against the sandbox in CI. 

## VII.9 API documentation and developer onboarding
A developer portal ( `docs-portal` ) generated from the contract: reference, task-based guides (quickstart in under 15 minutes, embed the assistant, receive webhooks, build a playbook client), error catalogue, changelog, status page and a sandbox with seed data. Onboarding path: create account, create organisation, get a test key, run the quickstart request, receive a test webhook, review the audit trace of that call, then request live access. Each guide has a tested code sample that runs in CI. 

## VII.10 Usage monitoring and metering
Every request, Run, model call, tool call, document page processed and stored gigabyte emits a usage event with organisation, credential, application, unit and cost estimate. Events are stored append-only and aggregated hourly. Organisations see usage, quota, spend and forecast in the console and through `/v1/usage` ; soft alerts at configured thresholds and hard caps stop AI spend (NFR-08). Billing (Phase 4) reads these events; the metering design is built early so that billing is a later reader of existing data rather than a retrofit. 

Controlling engineering reference · Conceptual design: nothing described is claimed to be built
