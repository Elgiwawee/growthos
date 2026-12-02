<!--
Status: CONFIRMED source text (converted from the controlling PDF).
Owner: GrowthOS AI product owner / technical lead.
Source: GrowthOS AI Master Engineering Handbook v1.0, 30 November 2026.
Change control: do not edit content without product-owner approval (Part XI).
-->

# Appendix G — Security checklist

#### Identity and access
   - ☐ Authentication enforced on every endpoint except explicitly public ones; public list reviewed 

   - ☐ Role and scope checks in services, not only handlers 

   - ☐ MFA available; mandatory for Administrators 

   - ☐ API keys hashed, scoped, expiring, revocable, prefixed; never logged 

- ☐ Agent identity has least privilege and cannot exceed the delegating Principal; permissions revocable at any time 

- **Tenant isolation and data** 

   - ☐ Every tenant-owned table has `organisation_id` , RLS policy and tests 

   - ☐ Retrieval filters derived from authenticated context only 

   - ☐ Jobs and webhooks carry tenant context and fail closed without it 

   - ☐ Object storage prefixes and encryption per Organisation; signed, short-lived download links 

   - ☐ Export and deletion workflows cover database, storage, indexes, caches, backups 

#### Application security
- ☐ Input validation by schema; unknown fields rejected; output encoding; safe file handling and malware scan for uploads 

- ☐ SSRF protections for any fetch of user-supplied URLs; egress allow-lists 

- ☐ CSRF, CORS and security headers configured; cookies Secure, HttpOnly, SameSite 

- ☐ Dependency, container and secret scanning in CI; no unresolved critical or high findings 

- ☐ Rate limits and spend caps on all endpoints and tools 

#### AI-specific (D-001)
- ☐ External content treated as untrusted data and delimited in prompts 

- ☐ Policy decisions made by code from structured Action data, never by model text 

- ☐ Every tool has a declared risk class, approval class, schema, idempotency and undo behaviour 

- ☐ Every approval-required class (external communication, third-party contact, consequential record change, purchase, payment, permission change, sensitive or irreversible) is enforced in code; no tenant setting lowers the floor 

- ☐ Default-to-approval verified for unmapped tools, ambiguous risk and missing permissions 

- ☐ Approvals are explicit, specific, expiring and auditable; no standing blanket approvals 

- ☐ Run limits (steps, tools, tokens, time, cost), permission revocation and kill switches tested 

- ☐ Prompt-injection and exfiltration suites pass 

- ☐ Provider contracts or settings prohibit training on customer data; retention limited 

#### Operations and governance
- ☐ Secrets only in secret manager; rotation schedule documented 

- ☐ Audit log complete, append-only, exportable; access to it controlled 

- ☐ Incident response runbook and SEV definitions published; on-call defined 

- ☐ Backups encrypted; restore drill recorded 

- ☐ Data protection impact assessment completed before real client data (D-006) 

- ☐ Support access to tenant data is time-boxed, tenant-approved and audited 

Controlling engineering reference · Conceptual design: nothing described is claimed to be built
