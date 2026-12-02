<!--
Status: CONFIRMED source text (converted from the controlling PDF).
Owner: GrowthOS AI product owner / technical lead.
Source: GrowthOS AI Master Engineering Handbook v1.0, 30 November 2026.
Change control: do not edit content without product-owner approval (Part XI).
-->

# Part XII — Implementation Roadmap

No delivery dates are given (consistent with the proposal). Phases are gated by evidence, not by calendar. Estimates are produced in implementation planning once the team and discovery results are known (D-011). 

## XII.1 Smallest meaningful implementation versus the long-term vision
||**Release 1: smallest meaningful implementation**|**Long-term platform vision**|
|---|---|---|
|Purpose|Prove the whole loop on one use case with real<br>consultants and clients|One intelligence foundation across<br>channels, businesses and industries|
|Tenancy|Organisations and workspaces with enforced isolation|Many external tenants, enterprise<br>dedicated deployments|
|Agent|Growth-Gap playbook plus a read-only Q and A over<br>approved knowledge|Autonomous PA/VA across inbox,<br>calendar, CRM, research, reporting|
|Autonomy (D-001)|Policy engine and approvals live; analysis and drafting<br>autonomous; anything outward-facing or consequential<br>approval-required|Per-duty autonomy inside the D-001 floor,<br>enabled by measured performance|
|Channels|Web app and small public API|Web, API, SDKs, embeds, events, email,<br>calendar, messaging|
|Integrations|None required beyond file upload and email notification|Transport SaaS, BGA, Global VA Tech<br>systems, CRM, mail, calendar|
|Commercial|None|Plans, usage billing, enterprise, white-label|
|Why this boundary|Smallest set that exercises tenancy, retrieval,<br>orchestration, approvals, audit and tasks, which are the<br>components every later use case reuses|Dependent on validation of demand and<br>resources|


**XII.2 Phases, milestones and deliverables** 

|**Phase**|**Milestone**|**Deliverables**|**Exit criteria**|
|---|---|---|---|
|0 Handbook and discovery|M0.1 Handbook<br>approved|This handbook reviewed by the<br>product owner and CTO; D-001<br>approved; remaining open decisions<br>resolved or scheduled|Owner sign-off|
||M0.2 Discovery report|System inventory, integration map,<br>capability matrix, competitor<br>assessment, pilot candidate|Reuse decisions recorded as ADRs|
|1 Foundation|M1.1 Repository and<br>CI/CD|Monorepo, CI, Docker Compose,<br>staging environment, secrets and<br>config baseline|Foundation checklist (Appendix F)<br>100%|
||M1.2 Identity, tenancy,<br>audit skeleton|Sign-in, organisations, roles, RLS,<br>append-only audit, isolation test suite|Isolation suite green in CI|
||M1.3 Three.js landing<br>page|Separate static app demonstrating<br>the GrowthOS AI vision (see XII.3)|Meets landing-page acceptance<br>criteria|
|2 Core platform and|M2.1 Knowledge and|Upload, parse, index, hybrid retrieval,<br>i|Retrieval and groundedness thresholds|
|Release 1|cited answers|cited answers, evaluation set v1|met|

Controlling engineering reference · Conceptual design: nothing described is claimed to be built 


|**Phase**|**Milestone**|**Deliverables**|**Exit criteria**|
|---|---|---|---|
||M2.2 Policy and<br>approvals|Tool registry with risk and approval<br>classes, D-001 policy engine, approval<br>inbox, permission revocation, kill<br>switch|D-001 policy suite and default-to-<br>approval tests pass|
||M2.3 Growth-Gap<br>playbook|Intake to approved report to plan to<br>tasks to tracking|Consultant approves golden cases; UAT<br>passed|
||M2.4 API v1 and pilot|Public API, scoped keys, sandbox,<br>pilot with one real consultancy<br>workflow|Pilot success measures agreed in<br>advance|
|3 PA/VA Agent|M3.1 Mail and calendar<br>connectors|Read-only first, then drafts, then<br>proposed schedules; sending and<br>external invitations always through<br>approval|Sandbox and then pilot mailbox|
||M3.2 Proactive operation|Daily and weekly briefs, reminders to<br>members, triggers, follow-up tracking|Human correction rate below agreed<br>threshold|
||M3.3 Opportunity<br>intelligence|Prospect research, transparent<br>scoring, explained matching; contact<br>only via approval|Evaluation of scoring against expert<br>judgement|
||M3.4 Permission console<br>in production|Per-duty permissions within the D-<br>001 floor, memory console, digests|Settings audited; revocation and stop<br>proven|
|4 Standalone product and<br>developer ecosystem|M4.1 Product dashboard|Operational counts, runs, approvals,<br>usage|Users complete core journeys unaided|
||M4.2 Developer portal<br>and SDKs|Docs, sandbox, TypeScript and Python<br>SDKs|Quickstart under 15 minutes|
||M4.3 Metering and billing|Plans, quotas, usage billing|Billing reconciles with usage events|
|5 Cross-business and<br>external expansion|M5.1 Business<br>integrations|Transport SaaS, BGA, Global VA Tech<br>connectors as validated|Each business keeps its own boundary|
||M5.2 External tenants|Self-service onboarding, enterprise<br>options, white-label|Security review and legal review<br>complete|


Each phase begins only when its entry gate is met (I.7) and the previous phase's measured results justify the next. 

## XII.3 Landing page milestone (M1.3) outline
Purpose: demonstrate the GrowthOS AI vision (one intelligence core, many channels, controlled autonomy) in an engaging way and give the product a public identity independent of Gabriel's businesses. 

- Scope: a single static site ( `apps/landing` ), React, TypeScript, Three.js through react-three-fiber. A hero scene showing one core connected to channels and business applications, and a scroll narrative of the Discover, Diagnose, Recommend, Execute, Measure, Improve cycle with the D-001 approval model. Illustrative content only: no claim that any capability exists, consistent with the proposal's labelling rules. 

- Acceptance: loads under a stated budget on mid-range mobile (initial interactive under 3 seconds on a typical broadband connection; 3D assets loaded progressively); a static fallback for devices without WebGL and for users who prefer reduced motion; keyboard and screen-reader accessible; no personal data collected beyond a contact form with consent; Lighthouse performance and accessibility scores agreed in the spec; domain and brand are placeholders until D-010. 

## XII.4 Initial architecture decision records expected
|**ADR**|**Decision**|**Depends on**|
|---|---|---|
|0001|Record architecture decisions|n/a|

Controlling engineering reference · Conceptual design: nothing described is claimed to be built 


|**ADR**|**Decision**|**Depends on**|
|---|---|---|
|0002|Modular monolith in a monorepo|n/a|
|0003|Backend framework (Django unless discovery shows an existing suitable<br>framework)|D-002|
|0004|PostgreSQL with RLS and pgvector|D-005|
|0005|Model abstraction and router design|D-008|
|0006|Agent autonomy and human approval policy (formalises D-001, Appendix J)|D-001 (approved)|
|0007|Workflow engine: Celery state machines versus a durable-execution engine|Phase 2 spike|
|0008|Primary cloud and runtime|D-003|
|0009|Authentication approach and session model|n/a|
|0010|API versioning and deprecation policy|n/a|


## XII.5 Principal risks
|**Risk**|**Likelihood and impact**|**Mitigation**|
|---|---|---|
|Scope creep from handle anything<br>related to business growth|High, high|Duty catalogue (I.4.2), outside-catalogue requests declined or<br>escalated, release gates|
|Unsafe autonomous action|Medium, severe|D-001 floor in code, default-to-approval, deterministic policy<br>engine, approvals, kill switch, red-team suite|
|Cross-tenant leak|Low, severe|Three-layer isolation, isolation suite as release gate|
|Duplicating or conflicting with<br>existing systems|Medium, high|Discovery first, anti-corruption layers, reuse ADRs|
|Model cost overruns|Medium, medium|Budgets enforced before calls, routing by task, caching, small<br>models|
|Provider or platform terms<br>(automated messaging, scraping)|Medium, high|Connector-level policy, approval for all outreach, legal review,<br>D-012|
|Approval fatigue (approvers click<br>through)|Medium, high|Batch review of specific items, clear evidence, risk ordering,<br>sampling audits, rejection and correction metrics|
|Quality drift as models change|Medium, medium|Pinned versions, evaluation gate, sampled human review|
|Small team capacity|High, medium|Modular monolith, boring technology, narrow Release 1|
|Unvalidated commercial demand|Medium, high|Pilot with real users, commercial validation checklist from the<br>proposal|


## XII.6 Where each required deliverable is found
|**Required deliverable**|**Location in this document**|
|---|---|
|Master Engineering Handbook|Parts I to XII|
|Complete proposed repository tree|IV.2|
|System architecture diagrams|Figures 1 to 6 (II.2, II.6, II.8, II.10, VIII.4); sources in<br>Appendix I|
|ADR template|Appendix B|
|Technical specification template|Appendix C|
|API specification template|Appendix D|

Controlling engineering reference · Conceptual design: nothing described is claimed to be built 


|**Required deliverable**|**Location in this document**|
|---|---|
|Development workflow|VIII.1 to VIII.5|
|Testing and quality checklist|Appendix E|
|Security checklist|Appendix G|
|Phased implementation roadmap|XII.2|
|Initial project foundation checklist|Appendix F|
|Approved D-001 decision record|Section 0.2 and Appendix J|

Controlling engineering reference · Conceptual design: nothing described is claimed to be built
