<!--
Status: CONFIRMED source text (converted from the controlling PDF).
Owner: GrowthOS AI product owner / technical lead.
Source: GrowthOS AI Master Engineering Handbook v1.0, 30 November 2026.
Change control: do not edit content without product-owner approval (Part XI).
-->

# Part III — Technology and Infrastructure

The proposal gives a candidate stack (React and Tailwind, Python with Django and DRF, PostgreSQL, Celery and Redis, Docker, model-agnostic AI). This handbook keeps that stack unless a reason is given, and adds only what the autonomous-agent directive requires. Reported existing technology is reviewed first and preferred where suitable (D-002). 

## III.1 Stack summary and rationale
|**Area**|**Recommendation**|**Why**|**Considered and deferred**|
|---|---|---|---|
|Frontend (product app)|React 18, TypeScript, Vite, Tailwind CSS,<br>TanStack Query, generated API client|Matches proposal; typed client<br>generated from OpenAPI<br>removes drift; Vite keeps builds<br>fast|Next.js (server rendering not<br>needed behind login)|
|Landing site|Separate static app: React, TypeScript,<br>Three.js via react-three-fiber|First post-handbook milestone;<br>isolated so heavy 3D assets<br>never affect product bundle size|Embedding it in the product<br>app|
|Embeddable UI|Framework-agnostic web component<br>built from a small shared package|Lets host products embed<br>capabilities without adopting<br>React|iframes only (poor<br>integration)|
|Backend|Python 3.12, Django 5, Django REST<br>Framework, drf-spectacular for OpenAPI|Matches proposal and author<br>experience; mature ORM,<br>admin, auth, migrations; strong<br>AI ecosystem|FastAPI (faster to start, but<br>we would rebuild admin,<br>auth and migrations); final<br>choice depends on existing<br>framework found in<br>discovery|
|Typing and validation|Pydantic v2 for AI structured outputs and<br>tool schemas; mypy in CI|Tool and model contracts must<br>be machine-checked|n/a|
|Primary database|PostgreSQL 16 with row-level security|Relational integrity for approvals<br>and audit; RLS gives database-<br>level tenant enforcement|Separate database per<br>tenant (see II.4)|
|Vector search|pgvector with HNSW indexes plus<br>PostgreSQL full-text for hybrid search|One datastore, one backup,<br>tenant filter and RLS apply to<br>vectors|Dedicated vector database<br>only on measured scale<br>limits|
|Object storage|S3-compatible bucket, prefix per<br>Organisation, server-side encryption|Cheap, durable, portable across<br>clouds|n/a|
|Queue and scheduler|Celery with Redis broker; persisted<br>scheduler (django-celery-beat or<br>equivalent)|Matches proposal; adequate for<br>expected load|Kafka (operational weight<br>unjustified); Temporal<br>(revisit if workflows need<br>durable multi-day state, see<br>ADR-0007)|
|Cache and rate-limit store|Redis|Same dependency as the queue|n/a|
|LLM integration|In-house`ModelProvider`interface with<br>adapters for Google and OpenAI first|Provider independence is a<br>confirmed requirement|LiteLLM could be used inside<br>an adapter; decide by ADR|
|Document AI|Provider document-parsing services<br>behind the`knowledge`interface, with<br>open-source parsers as fallback|Avoids lock-in; reuse reported<br>Document AI work if suitable|n/a|

Controlling engineering reference · Conceptual design: nothing described is claimed to be built 


|**Area**|**Recommendation**|**Why**|**Considered and deferred**|
|---|---|---|---|
|API gateway and<br>authentication|Phase 1: managed load balancer or<br>reverse proxy plus application<br>middleware (keys, scopes, rate limits,<br>metering); Phase 4: dedicated gateway if<br>external traffic justifies it|Avoids running a gateway before<br>there are external consumers|Kong, Envoy, cloud API<br>gateways (later)|
|Containers|Docker images, one per deployable (api,<br>worker, scheduler, web, landing)|Matches proposal; same image<br>across environments|Kubernetes (deferred;<br>managed container runtime<br>first)|
|Cloud|One primary cloud, decided in D-003;<br>managed container runtime, managed<br>PostgreSQL, managed Redis, object<br>storage, secret manager|Fewer moving parts and lower<br>operations cost|Multi-cloud (adds cost;<br>revisit for enterprise<br>demands)|
|Infrastructure as code|Terraform with environment folders|Reproducible environments;<br>reviewable infrastructure<br>changes|Pulumi (equal; Terraform<br>has the larger talent pool)|
|CI/CD|GitHub Actions (or the group's existing CI),<br>container registry, automated migrations<br>with approval gate for production|Common, cheap, scriptable|n/a|
|Observability|OpenTelemetry traces, structured JSON<br>logs, metrics dashboards, Sentry for<br>errors, LLM-specific tracing (prompt,<br>tokens, cost, latency per Run)|One trace from request to tool<br>call (NFR-13)|Vendor lock-in observability<br>suites|


## III.2 Frontend architecture
- Feature folders per module ( `diagnostics` , `approvals` , `knowledge` , `agents` ), each with routes, components and hooks. A shared `ui` package holds the design system. 

- All server state through a generated, typed API client; no hand-written fetch calls. 

- Real-time progress for Runs uses server-sent events (simpler than WebSockets, enough for one-way progress); upgrade only if two-way traffic appears. 

- Approval inbox, Run console, permission settings and a visible kill switch are first-class screens because D-001 depends on them. 

- Accessibility, internationalisation-ready strings and light and dark themes from day one. 

## III.3 Backend architecture
- Layering inside each module: `api` (HTTP adapters) calls `services` (business logic) which use `models` and `events` . Handlers contain no business logic. 

- Synchronous requests for fast operations; anything over about two seconds, any AI Run and any external call goes to a worker and reports through events. 

- Idempotency keys on every mutating endpoint and every tool call. 

- ASGI deployment for streaming endpoints; workers are separate processes with their own scaling. 

## III.4 Data storage
- Single PostgreSQL cluster, migrations through Django, zero-downtime migration rules in Part X. 

- Append-only audit table with hash chaining for tamper evidence; written in the same transaction as the action it records. 

- Large payloads (documents, Run traces beyond a size threshold) in object storage with database references. 

- Backups and recovery objectives in Part X. 

## III.5 AI and LLM integration
- Every model call goes through the router (II.7) so cost, latency, retries, redaction and logging are uniform. 

Controlling engineering reference · Conceptual design: nothing described is claimed to be built 


- Structured output (JSON schema) is mandatory for any model output that drives an Action. 

- Prompts are versioned files (Part VI), not strings in code. 

- Cost guardrails: per-Run and per-Organisation budgets enforced before the call, not after. 

## III.6 Caching
Cache only what is safe and measurable: permission lookups (short TTL, invalidated immediately on role change or permission revocation), embeddings of unchanged text, deterministic tool results with explicit TTL. Never cache across tenants; cache keys always include the organisation id. Never cache model answers that depend on live data. 

## III.7 Deployment, cloud and observability decisions
Two viable shapes, to be decided in D-003 after discovery: (a) GCP, which aligns with reported Google services and Document AI use; (b) DigitalOcean managed services, which is simpler and cheaper at small scale. Both fit the architecture because only Terraform modules and a few adapters differ. Until the decision, local development uses Docker Compose and no cloud-specific service appears in domain code. 

Controlling engineering reference · Conceptual design: nothing described is claimed to be built
