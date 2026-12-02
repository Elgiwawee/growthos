<!--
Status: CONFIRMED source text (converted from the controlling PDF).
Owner: GrowthOS AI product owner / technical lead.
Source: GrowthOS AI Master Engineering Handbook v1.0, 30 November 2026.
Change control: do not edit content without product-owner approval (Part XI).
-->

# Part V — Security and Governance

Principle (CONFIRMED): security is part of the foundation. Autonomy raises the stakes: an agent that can read mail, draft messages and organise work is an attractive target, so the controls below are designed around the Agent as a privileged actor that must be constrained by code. The approved decision D-001 (section 0.2) is the governing policy for everything in this Part. 

## V.1 Authentication and authorisation
- Passwords hashed with Argon2id; MFA (TOTP, with passkeys later) available at launch and mandatory for Administrators. 

- • Web sessions: short-lived access tokens with rotating refresh tokens in secure, HttpOnly, SameSite cookies; CSRF protection on cookie-authenticated endpoints. 

- Single sign-on (OIDC, SAML for enterprise) is FUTURE. 

- Authorisation is checked in the service layer on every operation: (1) is the caller authenticated, (2) does the caller belong to the Organisation, (3) does the role permit the action, (4) does the resource belong to the Organisation and Workspace, (5) does policy permit it. Denials are logged. 

- The Agent is a principal with its own identity and scopes. It never inherits more rights than the Principal who delegated, and never more than the Organisation's policy allows. Agent permissions are explicit grants, listed in the console, and revocable at any time (D-001, points 3 and 4). 

## V.2 Role-based access control
|**Capability**|**Platform**<br>**Admin**|**Org Admin**|**Consultant**|**Client**|**Team**<br>**Member**|**Agent**|
|---|---|---|---|---|---|---|
|Manage organisations|Yes|Own org|No|No|No|No|
|Manage users and roles|Yes|Own org|No|No|No|No|
|Configure Agent<br>permissions and autonomy|Yes|Within platform<br>floor|No|No|No|No|
|Revoke Agent permissions,<br>stop a Run|Yes|Yes|Own scope|No|No|Never|
|Upload and manage<br>knowledge|Yes|Yes|Yes|Limited|No|Read per policy|
|Run diagnostics|Yes|Yes|Yes|Provide input|No|Prepare|
|Approve findings and<br>reports|No|Optional|Yes (mandatory step)|Review|No|Never|
|Assign and update tasks|Yes|Yes|Yes|View|Own tasks|Create or update<br>internal tasks<br>within limits|
|View audit log|Yes|Own org|Own engagements|No|No|No|
|Approve Actions|No|Yes|Yes (own scope)|Where designated|No|Never|
|Create API keys|Yes|Yes|No|No|No|No|


Platform administrators do not have routine access to tenant content; support access requires a time-boxed, tenant-approved grant and is audited (RECOMMENDED). 

## V.3 Organisation-level data isolation
Three enforcement layers (application, row-level security, retrieval filter) as in II.4, plus automated isolation tests that run in CI on every change and attempt cross-tenant reads through every API, job, retrieval and export path. Failure blocks release (NFR-01). 

Controlling engineering reference · Conceptual design: nothing described is claimed to be built 


## V.4 API keys and OAuth management
- API keys are random, shown once, stored only as salted hashes, prefixed for leak detection, scoped to Organisation, application and capability set, with expiry and rotation support, and revocable instantly. 

- Keys never appear in logs; secret scanning runs in CI and on the repository. 

- Outbound OAuth tokens (mail, calendar, CRM) are encrypted at rest with envelope encryption, requested with minimum scopes, refreshed server-side and revocable by the Organisation. Disconnecting a connector deletes its tokens. 

- Inbound webhooks are verified by signature and timestamp; outbound webhooks are signed with per-endpoint secrets. 

## V.5 Secrets management
Secrets live only in the cloud secret manager and are injected at runtime; never in the repository, images or build logs. Separate secrets per environment, rotation schedule documented in a runbook, and break-glass access is audited. 

## V.6 Encryption
TLS 1.2 or higher for all traffic including internal service calls; encryption at rest for database, backups, object storage and queues; application-level envelope encryption for tokens and designated sensitive fields; per-tenant keys are FUTURE for enterprise tenants. 

## V.7 Audit logs
Recorded: authentication events, permission denials, permission grants and revocations, data access to sensitive resources, configuration and policy changes, every Run step, every retrieval (which chunks, for whom), every tool call with inputs and outputs (sensitive values redacted), every approval request and decision, every killswitch use, and every Action outcome. Properties: append-only, hash-chained, time-synchronised, exportable by the Organisation, retained per policy. The audit record for an Action answers: what did the AI do, why, what information did it use, and who approved it (CONFIRMED requirement, D-001 point 4). 

## V.8 Rate limiting and abuse controls
Limits per credential, per Organisation, per plan, per endpoint class and per tool (for example, emails drafted per hour, approval requests per hour). Separate, lower limits for expensive AI endpoints. Anomaly alerts for sudden volume, new geographies, and repeated denials. Spend caps stop Runs when an Organisation budget is exhausted. 

## V.9 Data privacy
- Designed with UK GDPR and the Data Protection Act and Nigeria's data-protection framework in mind (CONFIRMED in the proposal); exact obligations to be confirmed with qualified advisers (D-006). This handbook is not legal advice. 

- Data minimisation: connectors fetch only what a duty needs; sensitive categories are tagged at ingestion. 

- Rights handling: export, correction and deletion workflows covering database, object storage, vector indexes, caches and backups on a defined schedule. 

- Model providers: contracts or settings must prevent training on customer data and limit retention (D-008). Cross-border transfer implications are reviewed before choosing regions. 

- Records of processing, data protection impact assessment before pilot with real client data, and a named privacy owner. 

Controlling engineering reference · Conceptual design: nothing described is claimed to be built 


## V.10 AI safety and guardrails
|**Threat**|**Control**|
|---|---|
|Prompt injection from emails, documents, web<br>pages or webhooks|All external content is treated as untrusted data, delimited and never allowed<br>to change instructions, tools or permissions; the policy engine decides what is<br>allowed from structured Action data, not from model text; tool arguments are<br>validated against schemas|
|Data exfiltration through outbound tools<br>(private data, untrusted input and an outbound<br>channel together is the dangerous<br>combination)|Every outbound communication is approval-required under D-001; egress<br>allow-lists; recipient verification; the approver sees the exact content and<br>recipients|
|Excessive agency|D-001 platform floor, per-duty autonomy, run limits, permission revocation, kill<br>switches|
|Ambiguity resolved in the Agent's favour|Default policy: unclear risk or permission means approval is requested (D-001<br>point 5)|
|Hallucination presented as fact|Grounded answers with citations; grounding check; confirmed, estimated and<br>hypothesised labels; I do not know is a valid answer|
|Runaway cost or loops|Step, tool, token, time and cost budgets per Run|
|Unsafe or biased scoring|Transparent criteria; no protected-characteristic features in scoring; periodic<br>bias review|
|Model or provider failure|Fallback chain; fail closed for Actions, fail open for read-only help|
|Impersonation and social engineering of the<br>Agent|Identity verification for instructions; instructions accepted only from<br>authenticated Principals through approved channels|
|Third-party platform rule violations (automated<br>outreach limits)|Connector-level policy and rate limits; D-012|


## V.11 Human approval for consequential actions
Approval is required for every Action in an approval-required class (D-001 point 2): external communications, contacting third parties, modifying consequential business records, purchases, payments, permission changes, and other sensitive or irreversible actions. It is also required whenever risk or permission is unclear (D-001 point 5). 

- The risk classification of each tool and each Action type is declared in code and reviewed. Undeclared means approvalrequired. 

- Approval requests show the proposed Action, the exact content and recipients where relevant, the evidence, the expected effect, the risk class and what happens on rejection or expiry. 

- Approvals are explicit and specific: one Action or one reviewed batch. There is no standing blanket approval for an approval-required class. 

- Approvals have an owner, an expiry, and optional delegation; self-approval by the requester is blocked for high-risk classes. Unanswered approvals expire safely (no action taken). 

- Every approval and rejection is an audit record linked to the Run, the evidence and the resulting Action. 

## V.12 Tenant-specific knowledge boundaries
Retrieval always receives the tenant filter from the authenticated context, never from the prompt or model output. Knowledge Sources may be restricted to Workspaces or roles. Agent memory is scoped (workspace or principal) and listed in a memory console where entries can be inspected and deleted. Cross-Organisation use requires an explicit `data_sharing_grant` with purpose and audit (II.4). Evaluation datasets and promptimprovement pipelines never ingest tenant content without explicit consent. 

Controlling engineering reference · Conceptual design: nothing described is claimed to be built
