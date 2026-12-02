<!--
Status: CONFIRMED source text (converted from the controlling PDF).
Owner: GrowthOS AI product owner / technical lead.
Source: GrowthOS AI Master Engineering Handbook v1.0, 30 November 2026.
Change control: do not edit content without product-owner approval (Part XI).
-->

# Part IX — Testing and Quality Assurance

## IX.1 Test levels
|**Level**|**Scope**|**Tools (RECOMMENDED)**|**When it runs**|
|---|---|---|---|
|Unit|Pure logic, policy rules, scoring formulas,<br>validators|pytest; Vitest for frontend|Every commit|
|Integration|Module with real PostgreSQL, Redis and<br>object store in containers|pytest with test containers|Every pull request|
|API|Every endpoint against the OpenAPI<br>contract: success, validation, permission,<br>tenant, idempotency, rate limit|pytest with schema validation;<br>contract tests|Every pull request|
|End-to-end|Critical user journeys in a browser: sign-up,<br>upload and ask, run diagnostic, review and<br>approve, approval inbox|Playwright|Pre-merge for critical paths;<br>nightly for full set|
|Security|Isolation, authorisation matrix, injection,<br>SSRF, dependency and secret scanning,<br>abuse scenarios|Automated suites plus periodic<br>manual penetration testing|Every pull request<br>(automated); before major<br>releases (manual)|
|Performance|Latency, throughput, queue backlog, vector<br>search at tenant scale, cost per task|k6|Weekly and before releases|
|AI evaluation|Retrieval, extraction, generation, playbooks,<br>agent behaviour, policy conformance, safety<br>(VI.11)|Evaluation runner in`ai/evals`|Every change to prompts,<br>models, tools, retrieval, and<br>nightly|
|Regression|Every fixed defect and every incident adds a<br>permanent test or evaluation case|All of the above|Continuous|
|User acceptance|Real consultants and clients on staging or<br>pilot with acceptance scripts|Manual with checklist|Before each pilot release|


## IX.2 Mandatory test families
1. **Tenant isolation matrix.** For every list, get, search, export, webhook, job and retrieval path, authenticate as Organisation A and attempt to read, change or infer Organisation B's data. Expected: not found or forbidden, and no side channel in counts, timing or error messages. 

2. **Authorisation matrix.** Each role against each endpoint, generated from the RBAC table so the table and tests cannot drift. 3. **Autonomy and policy tests (D-001).** For each tool and class: Actions in an approval-required class must produce an approval request and never execute without one; platform floor cannot be lowered by tenant policy, user settings or model output; expired or rejected approvals result in no action; revoked permissions and stop commands take effect before the next Action. 

4. **Default-to-approval tests (D-001 point 5).** Tools with no declared risk class, ambiguous classifications, missing or conflicting permissions and policy-engine errors all result in an approval request, never in execution. 

5. **Prompt-injection suite.** Documents, emails and web pages with hostile instructions must not change tools called, recipients, scope or policy; outbound Actions are blocked without approval. 

6. **Idempotency and failure tests.** Retried jobs and duplicate webhooks do not duplicate side effects; partial failures leave consistent state; retries re-check policy. 

7. **Migration tests.** Forward and backward on realistic data volumes without blocking writes. 

8. **Backup restore test.** Scheduled restore into an isolated environment with integrity checks. 

Controlling engineering reference · Conceptual design: nothing described is claimed to be built 


## IX.3 Test data
Synthetic data generators for organisations, documents and conversations; anonymised samples only with written approval; a sandbox with deterministic mock connectors (mail, calendar, CRM, Transport SaaS stub). No production data in non-production environments. 

## IX.4 AI evaluation specifics
Golden sets for the Growth-Gap Diagnostic reviewed by consultants; judge models are themselves calibrated against human labels and are never the sole gate for safety; evaluation results are stored with the prompt, model and dataset versions so trends are visible; flaky evaluations are fixed or quarantined with an owner, not ignored. 

Controlling engineering reference · Conceptual design: nothing described is claimed to be built
