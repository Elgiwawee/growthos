<!--
Status: CONFIRMED source text (converted from the controlling PDF).
Owner: GrowthOS AI product owner / technical lead.
Source: GrowthOS AI Master Engineering Handbook v1.0, 30 November 2026.
Change control: do not edit content without product-owner approval (Part XI).
-->

# Part VIII — Software Development Lifecycle

The lifecycle is incremental: each increment is small, tested, documented and validated with real users before the next (CONFIRMED in the proposal). Every stage has an exit gate. A stage is not complete until its gate is met. 

## VIII.1 Lifecycle stages, outputs and exit gates
|**#**|**Stage**|**Key activities**|**Outputs**|**Exit gate (acceptance criteria)**|
|---|---|---|---|---|
|1|Requirements gathering|Interviews with consultants,<br>owners, operators; review of<br>existing processes; write user<br>stories|Requirement list with IDs,<br>priorities, measurable<br>acceptance criteria|Each requirement is testable;<br>owner has prioritised; open<br>questions logged as decisions|
|2|Technical discovery|Inventory repositories, data,<br>APIs, AI services, cloud, auth,<br>workflows, unfinished features<br>(proposal Section 17)|System inventory, architecture<br>assessment, integration map,<br>capability matrix (reuse,<br>improve, integrate, develop)|Every reported initiative<br>marked verified or unverified;<br>reuse decisions recorded as<br>ADRs|
|3|Architecture design|Choose patterns and boundaries;<br>threat model; data model; ADRs|ADRs, diagrams, technical<br>specifications|Peer review done; security<br>review of design done; no<br>unresolved blocking OPEN<br>items|
|4|Project initialisation|Repository, CI, environments,<br>baseline modules, observability|Foundation checklist (Appendix<br>F) complete|Fresh clone builds, tests and<br>runs with one command; CI<br>green; staging deployable|
|5|Implementation planning|Slice work into vertical<br>increments of at most one to two<br>weeks; estimate; sequence by<br>risk|Backlog with acceptance<br>criteria and test notes|Each item meets the Definition<br>of Ready (below)|
|6|Development standards|Coding, testing and<br>documentation rules applied<br>while building|Code, tests, docs in the same<br>pull request|Meets the Definition of Done|
|7|Code review|Peer review against checklist|Approved pull request|At least one reviewer from<br>CODEOWNERS; no unresolved<br>comments; author did not self-<br>merge|
|8|Automated testing|Unit, integration, API, isolation,<br>policy, AI evaluation, end-to-end|Test reports|All required checks pass;<br>coverage and evaluation<br>thresholds met|
|9|Security review|Static analysis, dependency and<br>secret scanning, threat-model<br>update, manual review for<br>sensitive changes|Review record|No open critical or high<br>findings; exceptions approved<br>in writing with expiry|
|10|CI/CD|Build, test, scan, package, deploy<br>by pipeline only|Versioned, signed images;<br>deployment records|Pipeline is the only path to<br>staging and production|
|11|Deployment|Staged rollout with migration<br>gate and smoke tests|Release notes|Smoke tests pass; rollback<br>verified for the release|
|12|Monitoring|Dashboards, SLOs, alerts, AI<br>quality and cost telemetry|Live dashboards, on-call<br>routing|Every new feature has metrics,<br>logs and an alert or an explicit<br>decision not to|
|13|Maintenance|Dependency updates, security<br>patches, data hygiene, tech-debt<br>budget|Maintenance log|Critical patches within agreed<br>windows; debt budget<br>reserved each cycle|

Controlling engineering reference · Conceptual design: nothing described is claimed to be built 


|**#**|**Stage**|**Key activities**|**Outputs**|**Exit gate (acceptance criteria)**|
|---|---|---|---|---|
|14|Incident management|Detect, triage, mitigate,<br>communicate, learn|Incident record and<br>postmortem|Postmortem within five<br>working days; action items<br>tracked to closure|
|15|Continuous improvement|Review outcome metrics, human<br>correction rates, cost per task,<br>user feedback|Prioritised improvements;<br>roadmap updates|Roadmap changes are tied to<br>measured evidence|


### VIII.1.1 Definition of Ready
A work item is ready when it has a clear user outcome, acceptance criteria, impacted modules, API or data changes identified, security and privacy impact noted, test approach stated, evaluation cases identified if AI behaviour changes, the D-001 classification of any new Action or tool stated, and no unresolved dependency. 

### VIII.1.2 Definition of Done
Code merged through review; automated tests added and passing; isolation tests pass if data access changed; evaluation suite passes if prompts, models, tools or retrieval changed; every new tool has a declared risk class and approval class (D-001); OpenAPI contract and docs updated; ADR written if an architectural decision was made; migration is reversible or has a documented rollback; metrics and logs added; feature flag in place for risky changes; security checklist items reviewed; release note entry written. 

## VIII.2 Development workflow
- Trunk-based development: short-lived branches (target under two days) merged to `main` through pull requests; `main` is always releasable. 

- Branch protection: required status checks, required review, linear history, signed commits recommended. 

- Pull requests are small (guideline under 400 changed lines excluding generated code) and describe what changed, why, how it was tested, risk and rollback. 

- Conventional Commits drive the changelog and semantic versioning of packages. 

- Feature flags separate deployment from release; autonomy-affecting features ship dark and are enabled per Organisation. 

## VIII.3 Code review standards
Reviewers check: correctness against acceptance criteria; tenant scoping on every query; permission checks in services; no business logic in handlers; idempotency for side effects; error handling and logging without secrets or personal data; test quality (not only coverage); API contract compatibility; AI changes accompanied by evaluation results; any new tool classified under D-001 and defaulting to approval when unsure; naming and readability; documentation. Security-sensitive paths ( `identity` , `tenancy` , `governance` , `connectors` ) require a designated security reviewer through CODEOWNERS. 

Controlling engineering reference · Conceptual design: nothing described is claimed to be built 


## VIII.4 CI/CD pipeline
_Figure 6. CI/CD pipeline and quality gates (RECOMMENDED)_ 

## VIII.5 Quality gates (blocking)
|**Gate**|**Threshold (initial, ASSUMPTION)**|
|---|---|
|Lint, formatting, type checks|Zero errors|
|Module boundary check|Zero violations|
|Unit and integration tests|100% pass; line coverage at least 80% for`services`code, with higher expectations for<br>`governance`,`tenancy`,`identity`|
|Tenant isolation suite|100% pass; zero cross-tenant reads|
|D-001 policy suite|100% pass; zero approval-required Actions executed without a recorded approval;<br>unmapped tools and ambiguous cases routed to approval|
|API contract tests|No unreviewed breaking change|
|AI evaluation gate|No regression beyond agreed tolerance on groundedness, extraction accuracy, policy-<br>violation rate (which must remain zero for blocked actions)|
|Security scans|No critical or high unresolved|
|Migrations|Applied and reverted on a copy of staging data|
|Performance smoke|p95 latency within NFR-04 on baseline scenario|


## VIII.6 Incident management
|**Severity**|**Definition**|**Response target (proposed)**|
|---|---|---|
|SEV1|Cross-tenant data exposure, unauthorised autonomous action (any<br>approval-required Action without approval), platform down, data<br>loss|Immediate; kill switches considered<br>first; owner and privacy lead informed|
|SEV2|Major feature degraded, repeated failed actions, significant AI<br>quality or cost anomaly|Within one hour|
|SEV3|Minor degradation with workaround|Next working day|
|SEV4|Cosmetic or low impact|Scheduled|


AI-specific incident actions: pause the affected Agent or duty, revoke permissions if needed, revert the prompt or model pin, review the audit trace of affected Runs, notify affected Organisations as required by law and 

Controlling engineering reference · Conceptual design: nothing described is claimed to be built 


contract, add a regression case to the evaluation suite. Blameless postmortems follow the template in Appendix H and are stored in `docs/runbooks` . 

Controlling engineering reference · Conceptual design: nothing described is claimed to be built
