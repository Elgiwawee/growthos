<!--
Status: CONFIRMED source text (converted from the controlling PDF).
Owner: GrowthOS AI product owner / technical lead.
Source: GrowthOS AI Master Engineering Handbook v1.0, 30 November 2026.
Change control: do not edit content without product-owner approval (Part XI).
-->

# Part II — System Architecture

## II.1 Architectural principles and design philosophy
|**Principle**|**What it means in practice**|
|---|---|
|Centralise intelligence, not data access<br>(CONFIRMED)|Shared orchestration and evaluation; data stays in per-tenant boundaries;<br>indexes are not shared across tenants|
|Channel changes, intelligence does not<br>(CONFIRMED)|Web app, API, embeds and events all call the same application services,<br>permissions and audit|
|Deterministic guardrails over AI judgement<br>(CONFIRMED)|Permissions, approval rules and spending limits live in code the model cannot<br>override|
|Controlled autonomy by risk (D-001,<br>CONFIRMED)|The Agent acts alone on low-risk internal work and asks before anything<br>external, consequential or unclear|
|Use the right method (CONFIRMED)|Rules and statistics first; ML where data justifies it; LLM where language or<br>reasoning is needed|
|Modular monolith first (RECOMMENDED)|One deployable with enforced module boundaries; extract services only when<br>a measured need appears|
|Boring technology (RECOMMENDED)|Mature, widely understood tools to keep cost and maintenance low|
|Everything traceable|Every Run, retrieval, tool call and approval is recorded and replayable|
|Reuse before rebuild (CONFIRMED)|Discovery decides what existing components are wrapped, extended or<br>replaced (D-002)|
|Honest uncertainty (CONFIRMED)|Outputs label confirmed fact, user estimate and AI hypothesis|


## II.2 High-level system architecture
The five layers from the proposal are retained: access channels, intelligence core, execution and orchestration, business-specific context, infrastructure and governance. The Mermaid source for every figure is in Appendix I. 

Controlling engineering reference · Conceptual design: nothing described is claimed to be built 


_Figure 1. High-level system architecture (RECOMMENDED)_ 

## II.3 Modular architecture and domain boundaries
**RECOMMENDED: modular monolith** organised by business domain, with an explicit public interface per module and no cross-module database access. This gives one deployment and one transaction boundary during the early phases, while keeping every module extractable later. 

|**Module**|**Responsibility**|**Owns data**|**Depends on**|
|---|---|---|---|
|identity|Users, sessions, MFA, API keys|users, credentials, keys|none|
|tenancy|Organisations, workspaces, memberships,<br>roles|orgs, workspaces, roles|identity|
|governance|Policies, autonomy levels, approvals,<br>audit|policies, approvals, audit log|tenancy|
|knowledge|Sources, ingestion, chunking,<br>embeddings, retrieval|documents, chunks, vectors|tenancy|
|intelligence|Model router, prompts, context,<br>evaluation|prompts, eval sets, traces|knowledge, governance|
|agents|Agent definitions, skills, runs, memory|agents, runs, memories|intelligence, governance|
|workflows|Playbooks, state machines, scheduling|workflow defs, instances|agents, governance|
|connectors|OAuth vault, adapters, tool registry,<br>webhooks|connections, tokens|governance|
|diagnostics|Growth-Gap domain: intake, findings,<br>reports, plans|assessments, findings, plans|workflows, knowledge|
|tasks|Tasks, owners, progress|tasks, evidence|tenancy|
|billing (later)|Plans, metering, invoices|usage, plans|tenancy|
|platform|Config, health, feature flags|config|none|

Controlling engineering reference · Conceptual design: nothing described is claimed to be built 


**Boundary rules (enforced by lint in CI).** Modules call each other only through a module's `services` interface; no module imports another's models; domain events are the way modules react to each other; `diagnostics` and later business-specific modules may depend on shared modules, never the reverse. 

## II.4 Multi-tenant architecture
**Isolation model (RECOMMENDED, confirm in D-005).** Shared database and schema with a mandatory 

`organisation_id` on every tenant-owned row, enforced by three independent layers: 

1. Application layer: a request-scoped tenant context set from the authenticated credential; the ORM manager filters automatically and refuses unscoped queries. 

2. Database layer: PostgreSQL row-level security (RLS) policies keyed on a session variable set per request and per job. 

3. Retrieval layer: vector and keyword queries always carry a server-side tenant filter; separate namespaces per tenant; no shared index across tenants by default. 

Why not database-per-tenant now: higher operational cost and migration complexity with no demonstrated 

need. The design leaves an upgrade path: enterprise tenants can be moved to a dedicated database or dedicated deployment (the proposal's Option 3) because every query already carries tenant context. 

**Tenant context propagation.** Context travels from gateway to application service to background job payload to tool call. A job without tenant context fails closed. 

**Cross-application access (CONFIRMED).** Allowed only with explicit authorisation, a stated purpose and an audit record; consequential actions still need approval. Implemented as an explicit `data_sharing_grant` object, never as an implicit join. 

## II.5 API-first architecture
- Contract first: OpenAPI 3.1 is written and reviewed before implementation; the web app consumes the same public API as external developers. 

- Application services hold business logic; HTTP handlers are thin adapters. Background jobs, webhooks and the web app call the same services. 

- Public API is versioned ( `/v1` ); internal admin endpoints are separate and never exposed through the public gateway. 

- Details in Part VII. 

## II.6 AI intelligence and orchestration architecture
### II.6.1 Agent runtime
A Run is a bounded loop: receive goal, assemble context (permitted knowledge only), plan, call tools, observe, repeat until done or limits are hit. Each step is persisted, so Runs are resumable, replayable and auditable. 

Controlling engineering reference · Conceptual design: nothing described is claimed to be built 


_Figure 2. Agent Run sequence with the policy decision point (RECOMMENDED)_ 

### II.6.2 Hard limits on every Run (RECOMMENDED)
Maximum steps, maximum tool calls, token and cost budgets, wall-clock timeout, per-tool rate limits, and a kill switch per Agent and per Organisation. Exceeding a limit stops the Run and escalates to a human. Revoking an Agent's permissions or pressing the kill switch takes effect before the next Action is executed (D-001, point 4). 

### II.6.3 Autonomy Ladder and the D-001 policy (CONFIRMED policy, RECOMMENDED implementation)
D-001 divides all Actions into **autonomous classes** (research, analysis, organising tasks, preparing reports, generating recommendations, monitoring workflows, drafting communications) and **approval-required classes** (external communications, contacting third parties, modifying consequential business records, purchases, payments, permission changes, and other sensitive or irreversible actions). The Autonomy Ladder expresses how far each duty may go inside that split. 

|**Level**|**Name**|**Agent may**|**Human role**|**Proposal mode**|
|---|---|---|---|---|
|A0|Observe|Read and analyse only; propose nothing|Decides everything|Recommend (read-<br>only)|
|A1|Recommend|Propose actions with evidence|Acts personally|Recommend|
|A2|Prepare|Prepare drafts, plans and Action requests;<br>nothing leaves the Organisation or changes a<br>consequential record until explicitly approved|Named approver<br>confirms|Assist|
|A3|Act internally|Execute internal, reversible, non-consequential<br>Actions within stated limits (create and<br>organise tasks, internal notifications to<br>members, non-consequential record fields)|Sets limits, reviews<br>afterwards|Execute (internal scope<br>only)|
|A4|Work autonomously|Run read-only and internal work end to end<br>without prompting (research, analysis,<br>monitoring, report preparation, drafting)|Reviews summaries|Execute (read-only and<br>internal scope)|


**Platform floor (not overridable by tenants, users or model output).** Every Action in an approval-required class is capped at A2: it can be prepared, never executed without a recorded explicit approval. This applies to every tenant and every duty. The class list is code and configuration, changed only through the ADR process and owner approval. 

**Permission-based autonomy.** Within the floor, an Organisation (and, where allowed, a user) configures each Agent's permissions per duty: which tools it may use, which level it may reach (A0 to A4), which workspaces and 

Controlling engineering reference · Conceptual design: nothing described is claimed to be built 


data sources it may touch, and its limits. Settings can only lower autonomy or enable autonomy within the autonomous classes. Every change is audited and takes effect on the next Run. 

**Effective autonomy** for an Action is the minimum of: the platform floor for its class, the tenant policy for that duty, the Agent's configured level, and the risk classification of the specific Action. Examples: an email to a new external address is an external communication and therefore A2; an internal task reminder to a member is A3. 

**Default policy (D-001, point 5).** The policy engine fails to approval. If a tool has no declared risk class, the class of an Action is ambiguous, a permission is missing or unclear, or the engine cannot evaluate the policy, the Action is treated as approval-required. The Agent never resolves ambiguity in its own favour. 

**What an approval is.** An explicit, recorded human decision on a specific Action or a specific reviewed batch, with an approver identity, timestamp, the evidence shown and an expiry. There is no standing blanket approval for an approval-required class. An unanswered approval expires with no action taken. 


_Figure 3. Policy decision flow for every proposed Action (CONFIRMED policy, D-001)_ 

## II.7 Model-agnostic integration strategy
- A single internal `ModelProvider` interface (chat, structured output, embeddings, vision or document, streaming, token accounting). Adapters for Google, OpenAI and others are plugins. 

- A router chooses a model per task type using configuration: capability, cost, latency, data-residency and tenant constraints. Fallback chains handle outages and rate limits. 

- Provider credentials are platform-managed by default; bring-your-own-key is FUTURE. 

- Prompts and evaluation sets are provider-versioned, so a provider swap is a measured change, not a guess. 

- Existing Gemini and OpenAI integrations reported for the group are candidates to sit behind this interface (D-002). 

## II.8 Retrieval-Augmented Generation and knowledge management
_Figure 4. Retrieval-Augmented Generation pipeline (RECOMMENDED)_ 

Controlling engineering reference · Conceptual design: nothing described is claimed to be built 


- Storage: PostgreSQL with pgvector for the first release (one datastore, tenant filter and RLS apply to vectors too). A dedicated vector database is reconsidered only on measured scale limits. 

- Every chunk stores organisation, workspace, source, version, sensitivity and permission metadata. Retrieval honours the asking user's permissions, not just the tenant's. 

- Reuse of existing LlamaIndex pipelines is decided in discovery (D-002); either way they sit behind GrowthOS's `knowledge` interface. 

- Details in Part VI. 

## II.9 Event-driven communication and background processing
- Domain events are written to an **outbox table** in the same database transaction as the state change, then published by a relay. This avoids lost or phantom events. 

- Celery workers with Redis (as in the proposal) process jobs; all jobs are idempotent and carry tenant context and a correlation id. 

- Event catalogue (initial): `document.uploaded` , `document.indexed` , `assessment.submitted` , `finding.created` , `report.approved` , `task.overdue` , `action.proposed` , `action.approved` , `action.rejected` , `action.executed` , `agent.permission_revoked` , `run.failed` . 

- Retries use exponential backoff with a dead-letter queue and an operator replay tool. Retries never bypass approval: a retried Action re-checks policy and uses the original approval only if it has not expired. 

- Scheduling (daily briefs, reminders) uses a persisted scheduler, not in-memory timers. 

## II.10 Integration architecture for external products and services
_Figure 5. Integration architecture with anti-corruption layers (RECOMMENDED)_ 

- Each connector declares its tools (typed schemas), required scopes, rate limits, and a risk class for every tool. The policy engine reads the risk class; a tool without one is approval-required (D-001). 

- Any tool that sends a message to, or otherwise contacts, a third party is declared as an external communication and is approval-required. 

Controlling engineering reference · Conceptual design: nothing described is claimed to be built 


- Connectors translate external concepts into GrowthOS concepts through an anti-corruption layer, so GrowthOS never imports another product's data model. 

- Least privilege: connectors request the narrowest OAuth scopes, and tokens are stored encrypted per Organisation. 

- Third-party platform terms constrain what an autonomous Agent may do (for example automated messaging rules on social and messaging platforms). Tracked as D-012. 

## II.11 Data ownership and isolation
|**Data class**|**Owner**|**Stored in**|**Isolation**|**Retention (default,**<br>**OPEN)**|
|---|---|---|---|---|
|Business documents and<br>knowledge|Organisation|Object storage and<br>database|Tenant filter, RLS, per-<br>tenant namespace|Until deleted by the<br>Organisation|
|Derived data (chunks,<br>embeddings, findings)|Organisation|Database|Same|Follows its source|
|Agent memory|Organisation|Database|Same; scoped to<br>workspace or principal|Reviewable and<br>deletable|
|Audit log|Organisation, platform-<br>protected|Append-only store|Same; tamper-evident|Policy per Organisation,<br>minimum agreed period|
|Credentials and tokens|Organisation|Secrets store|Encrypted, per-tenant<br>keys (later)|Until revoked|
|Usage and billing<br>metadata|Platform and Organisation|Database|Aggregated platform-<br>wide only|Per commercial terms|
|Model-provider<br>processing|Organisation data sent per<br>request|Provider|Provider terms must<br>prohibit training on<br>customer data|Zero or minimal<br>provider retention (D-<br>008)|


The platform never uses one Organisation's data to serve another, and never trains models on tenant data without explicit contractual consent (RECOMMENDED). 

Controlling engineering reference · Conceptual design: nothing described is claimed to be built
