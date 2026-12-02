<!--
Status: CONFIRMED source text (converted from the controlling PDF).
Owner: GrowthOS AI product owner / technical lead.
Source: GrowthOS AI Master Engineering Handbook v1.0, 30 November 2026.
Change control: do not edit content without product-owner approval (Part XI).
-->

# Part I — Product Definition

## I.1 Product vision and mission
**Vision (CONFIRMED).** One extensible AI intelligence and execution platform. Multiple interfaces, multiple business applications, multiple industries, one underlying intelligence and execution foundation. 

**Positioning (CONFIRMED).** The Autonomous Intelligence and Execution Platform for Business Growth. 

**Mission.** Give every business a tireless, accountable digital PA/VA that understands the business, finds growth opportunities, prepares and performs the work, and reports honestly on results, while people keep control of every consequential decision (D-001). 

**What it is not (CONFIRMED).** Not primarily a dashboard, a chatbot, a collection of four separate AI apps, or a replacement for existing products. 

## I.2 Problem statement and market positioning
#### Problem (ASSUMPTION, validate in discovery).
1. Growth work in small and mid-sized businesses is fragmented across inboxes, calendars, spreadsheets, CRMs and people. Follow-ups, qualification and reporting are done inconsistently. 

2. Human VAs and PAs are capacity-limited, and their value depends on context that lives in individual heads. 

3. Consultancies diagnose growth gaps manually, and improvement actions are tracked loosely, so gains are not sustained. 

4. Generic chatbots answer questions but do not own outcomes, and generic automation tools execute rules but do not reason. 

**Positioning.** GrowthOS AI sits between AI assistants and workflow automation platforms: it reasons like an assistant, executes like automation, and is governed like enterprise software. 

|**Adjacent category (from proposal)**|**What GrowthOS borrows**|**Where GrowthOS differs**|
|---|---|---|
|Business diagnostic and performance<br>software|Structured diagnostics|Executes the follow-through, not only the report|
|CRM and opportunity management|Pipeline and qualification|Does the research and preparation work itself|
|Networking and collaboration platforms|Matching|Explains every match with evidence|
|VA productivity systems|Task coordination|Acts as the VA, with a full audit trail|
|AI workflow and agent platforms|Orchestration|Business-specific intelligence and governance built<br>in|


A competitor assessment is required in discovery (OPEN, within D-004). The proposal does not claim that no competitor offers any of these capabilities. 

## I.3 Target users and personas
|**Persona**|**Goals**|**Key interactions**|**Source**|
|---|---|---|---|
|Platform Administrator|Configure organisations, users, security,<br>limits|Admin console, audit review|CONFIRMED|
|Consultant|Diagnose, review, approve, assign, track|Review queue, report editor,<br>plan builder|CONFIRMED|
|Business Owner / Client|Provide information, see agreed plans<br>and progress|Client portal, reports|CONFIRMED|
|Team Member|Complete assigned actions, record<br>blockers|Task list, evidence upload|CONFIRMED|

Controlling engineering reference · Conceptual design: nothing described is claimed to be built 


|**Persona**|**Goals**|**Key interactions**|**Source**|
|---|---|---|---|
|Principal (the person the Agent|Delegate work to the Agent and stay in|Chat, email, approvals inbox,|RECOMMENDED|
|assists)|control|daily brief||
|Operator / Supervisor|Oversee one or more Agents, tune<br>autonomy, handle exceptions|Run console, autonomy settings|RECOMMENDED|
|Developer / Integrator|Embed capabilities via API|Docs, keys, sandbox|CONFIRMED|
|Transport Operator, BGA|Domain-specific insight and matching|Embedded experiences inside<br>i|CONFIRMED|
|Member||existing products||


## I.4 Core capabilities and use cases
### I.4.1 Capability groups (CONFIRMED, from proposal)
Understand information, identify opportunities, decide with evidence, execute approved workflows. Underneath: model orchestration, context management, RAG, business intelligence, opportunity intelligence, document intelligence, recommendation engine, tool execution, workflow engine, approvals, audit and evaluation. 

### I.4.2 PA/VA duty catalogue (RECOMMENDED, governed by D-001)
"Handle anything related to business growth" is made tractable by an explicit catalogue of duties. Each duty is a Skill with its own tools, rules, evaluation set and default Autonomy Level. Anything outside the catalogue is declined or escalated, never improvised. Under D-001, drafting and preparing are autonomous; sending, contacting, committing and changing consequential records are not. 

|**Duty (Skill)**|**Typical tools**|**Autonomous part**|**Approval-required part (D-001)**|
|---|---|---|---|
|Inbox and enquiry triage|read_email, classify, label|Reading, classifying, summarising,<br>organising|Any reply or forward to a third party|
|Draft replies and outreach|draft_email|Drafting|Sending (explicit approval of the<br>specific message or reviewed batch)|
|Calendar scheduling|read_calendar,<br>propose_slots,<br>create_event|Reading availability, proposing<br>slots, holding internal-only events|Invitations to, or changes affecting,<br>external parties|
|Meeting preparation and<br>briefs|search, summarise,<br>retrieve|Fully autonomous (read-only,<br>internal)|None|
|Prospect and market research|web_search, enrich|Fully autonomous (read-only)|Contacting any prospect|
|Opportunity qualification and<br>scoring|score, explain|Fully autonomous (internal,<br>transparent criteria)|Acting on a score toward a third<br>party|
|Follow-up and reminders|create_task, notify|Creating tasks and reminders for<br>members of the Organisation|Reminders or follow-ups to clients<br>or other third parties|
|CRM hygiene and updates|crm_update|Notes, tags, activity logs, non-<br>consequential fields|Consequential records (deal stage or<br>value, ownership, deletion, merge)|
|Document extraction and<br>classification|extract, classify|Extraction and classification within<br>limits|Release of extracted data to third<br>parties|
|Reporting and daily or weekly<br>briefs|aggregate, summarise|Preparing and monitoring|Distributing reports to third parties|
|Growth-Gap diagnostic|playbook|Analysis, findings, draft report,<br>draft plan|Consultant approval is mandatory<br>before any finding, report or plan is<br>released|

Controlling engineering reference · Conceptual design: nothing described is claimed to be built 


|**Duty (Skill)**|**Typical tools**|**Autonomous part**|**Approval-required part (D-001)**|
|---|---|---|---|
|Purchases, payments,|none by default|Preparation only|Always explicit approval; never|
|permission changes,<br>contracts, deletions, other<br>sensitive or irreversible<br>actions|||autonomous|


### I.4.3 Use cases by business (CONFIRMED as proposals, none assumed to exist)
|**Business**|**Representative use cases**|
|---|---|
|Forward Outlook|Enquiry understanding, structured customer briefs, Growth-Gap Diagnostic and Improvement<br>Tracker, client reporting|
|Global VA Tech|Prospect research, opportunity scoring, client-specific context, task coordination, performance<br>reporting|
|Business Growth Action|Member intelligence, explained matching, meeting preparation, follow-up coordination|
|Transport SaaS|Document processing, booking decision support, exception detection, repeat-customer<br>intelligence, customer communication assistance|


## I.5 Business ecosystem and integration opportunities
Principle (CONFIRMED): extend, do not duplicate, and do not rebuild what already works. GrowthOS supplies intelligence and execution behind existing products, which keep their own identity, interface and rules. 

|**System**|**Integration shape (RECOMMENDED)**|**Rule**|
|---|---|---|
|Forward Outlook website and public<br>assistant|Embedded widget or API calls from the existing<br>assistant|Build on the existing assistant, do<br>not replace it|
|Global VA Tech tooling|Connector plus API|Review existing processes first|
|BGA membership processes|API plus events|Complement, do not duplicate|
|Transport SaaS|Anti-corruption-layer connector over its API and<br>events|Never re-implement booking,<br>pricing, payment or customer<br>management|
|Reported CTO initiatives (LlamaIndex<br>RAG, Gemini and OpenAI, Document AI,<br>GCP and DigitalOcean, sentiment<br>analysis, financial APIs)|Candidates to wrap behind GrowthOS interfaces<br>after review|REPORTED, not verified. Reuse<br>decision is D-002|


Integration patterns, in order of preference: (1) public REST API of the host product, (2) webhooks or events from the host, (3) embedded component, (4) database read replica only with explicit approval, (5) never direct writes to another product's database. 

## I.6 Functional and non-functional requirements
### I.6.1 Functional requirements (FR)
Priority: M = must (first release), S = should (second release), C = could (later). Release 1 is defined in I.7. 

|**ID**|**Requirement**|**Acceptance criterion**|**Pri**|
|---|---|---|---|
|FR-01|Register, sign in, sign out; email verification; MFA-|A new user completes sign-up and sign-in; sessions expire|M|
||ready|as configured||
|FR-02|Create and manage Organisations and Workspaces|Data created in one Organisation is never returned to<br>another (isolation test passes)|M|

Controlling engineering reference · Conceptual design: nothing described is claimed to be built 


|**ID**|**Requirement**|**Acceptance criterion**|**Pri**|
|---|---|---|---|
|FR-03|Roles and permissions (Admin, Consultant, Client,<br>Team Member)|Every endpoint enforces a role check; denied calls return<br>403 and are audited|M|
|FR-04|Upload documents; extract, classify and index<br>them|A PDF becomes retrievable with citations within the<br>target latency|M|
|FR-05|Ask questions answered only from the<br>Organisation's approved knowledge, with citations|Answer cites sources; answer with no source says it does<br>not know|M|
|FR-06|Run the Growth-Gap Diagnostic playbook end to<br>end|Intake to approved report works with consultant<br>approval gate enforced|M|
|FR-07|Evidence-linked findings that separate confirmed<br>facts, user estimates and AI hypotheses|Each finding shows evidence and an evidence-quality<br>indicator|M|
|FR-08|Consultant review: edit, request information,<br>approve|Report cannot be released without approval|M|
|FR-09|Improvement plan, task assignment, progress<br>tracking|Approved findings become tasks with owner, date,<br>outcome|M|
|FR-10|Approval inbox for proposed Actions|Approver sees action, evidence and risk; decision is<br>stored|M|
|FR-11|Autonomy policy per Agent and per duty, within<br>platform ceilings (D-001)|Policy changes take effect on next Run and are audited;<br>approval-required classes cannot be disabled|M|
|FR-12|Full audit trail of Runs, retrievals, tool calls,<br>approvals|A reviewer can replay why any Action happened|M|
|FR-13|API keys with scopes; public REST API for all UI<br>capabilities|Every UI function has a documented API equivalent|M|
|FR-14|Operational dashboard of real counts|Counts reconcile with underlying records|S|
|FR-15|Email and calendar connectors for the PA/VA<br>duties|Agent triages a mailbox and drafts replies in a sandbox<br>account; sending requires approval|S|
|FR-16|Proactive behaviour: scheduled briefs, reminders,<br>triggers|Daily brief generated on schedule without user prompt|S|
|FR-17|Webhooks outbound and inbound events|Signed delivery with retry and replay|S|
|FR-18|Opportunity discovery, scoring and explained<br>matching|Score shows criteria and evidence|S|
|FR-19|Usage metering, plans, billing|Usage per request, task and Organisation is recorded|C|
|FR-20|Workflow builder for customers; white-label|Customer-defined workflow runs under policy|C|
|FR-21|Revoke an Agent's permissions and stop a Run or<br>all execution at any time (D-001)|Revocation or stop takes effect before the next Action;<br>recorded in the audit log|M|
|FR-22|Unknown or ambiguous risk defaults to approval<br>(D-001)|Test suite proves unmapped tools and unclear<br>classifications create approval requests|M|


### I.6.2 Non-functional requirements (NFR)
Numeric targets are initial proposals (ASSUMPTION) to be baselined in discovery; the proposal states that no baseline is assumed. 

|**ID**|**Category**|**Requirement**|**Proposed measure**|
|---|---|---|---|
|NFR-01|Security|Tenant isolation enforced server-side|Zero cross-tenant reads in automated isolation<br>suite, gating every release|
|NFR-02|Security|Encryption in transit and at rest|TLS 1.2+ everywhere; encrypted volumes and<br>field-level encryption for secrets|

Controlling engineering reference · Conceptual design: nothing described is claimed to be built 


|**ID**|**Category**|**Requirement**|**Proposed measure**|
|---|---|---|---|
|NFR-03|Availability|Core API availability|99.5% monthly at launch, revisit with SLA<br>decisions|
|NFR-04|Latency|Non-AI API calls|p95 under 300 ms|
|NFR-05|Latency|Streaming AI first token|p95 under 3 s; long Runs are asynchronous with<br>progress events|
|NFR-06|Reliability|Idempotent actions|Retried Actions never duplicate side effects|
|NFR-07|Auditability|Every Action traceable|100% of Actions have Run id, inputs, evidence,<br>approver|
|NFR-08|Cost control|Per-tenant AI budget|Hard cap and alert thresholds per Organisation<br>per month|
|NFR-09|Maintainability|Module boundaries enforced|Import-boundary lint fails the build on violations|
|NFR-10|Portability|Model and cloud independence|Swap a model provider by configuration, no<br>domain-code change|
|NFR-11|Privacy|Retention and deletion per<br>Organisation|Deletion request completes across DB, storage<br>and indexes within the agreed window|
|NFR-12|Quality|AI evaluation gate|Release blocked if the evaluation suite regresses<br>beyond thresholds|
|NFR-13|Observability|Trace every Run|Distributed trace from request to tool call|
|NFR-14|Accessibility|Web app|WCAG 2.2 AA for core flows|
|NFR-15|Governance|Approval-required classes enforced in<br>code|100% of approval-required Actions blocked<br>without a recorded approval, verified by<br>automated tests|


## I.7 Product scope, exclusions and phased roadmap
**Smallest meaningful implementation (RECOMMENDED), called Release 1.** One Organisation model with isolation, authentication and roles, document knowledge base with cited answers, the Growth-Gap Diagnostic playbook with mandatory consultant approval, an approvals inbox, an audit trail, the autonomy policy engine, and a small public API. It proves the whole loop (Discover, Diagnose, Recommend, Execute, Measure, Improve) on one use case, and the same components are what the PA/VA Agent later reuses. 

**Release 1 exclusions (CONFIRMED in spirit by the proposal).** No billing, no customer workflow builder, no white-label, no marketplace of Skills, no cross-business data sharing, no automatic execution of consequential decisions, no replacement of any existing product, no financial outcome predictions without reliable data. 

|**Phase**|**Theme**|**Headline deliverables**|**Gate to enter**|
|---|---|---|---|
|0|Handbook and discovery|This handbook; system inventory; decisions D-002<br>to D-004 (D-001 approved)|Owner approval|
|1|Foundation|Repo, CI/CD, tenancy, auth, audit, landing page<br>(Three.js)|Phase 0 done|
|2|Core platform and Release 1|Knowledge, diagnostic playbook, approvals, API v1|Foundation checklist passed|
|3|PA/VA Agent|Email and calendar connectors, proactive briefs,<br>autonomy settings live|Release 1 in pilot|
|4|Standalone product and developer<br>ecosystem|Dashboard, docs portal, SDKs, billing|Pilot outcomes measured|
|5|Cross-business and external<br>expansion|Four-business rollout, external tenants, enterprise<br>options|Phase 4 validated|


#### Detailed milestones are in Part XII.
Controlling engineering reference · Conceptual design: nothing described is claimed to be built
