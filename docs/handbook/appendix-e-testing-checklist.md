<!--
Status: CONFIRMED source text (converted from the controlling PDF).
Owner: GrowthOS AI product owner / technical lead.
Source: GrowthOS AI Master Engineering Handbook v1.0, 30 November 2026.
Change control: do not edit content without product-owner approval (Part XI).
-->

# Appendix E — Testing and quality checklist

Use in every pull request and every release. 

- ☐ Acceptance criteria written first and each has an automated test or a recorded manual test 

- ☐ Unit tests for new logic, including edge cases and failure paths 

- ☐ Integration tests with real database, cache and storage 

   - API tests cover success, validation, permission, tenant, idempotency, rate limit 

- ☐ 

   - Tenant isolation tests updated for any new data path (read, search, export, job, webhook) 

- ☐ 

   - Authorisation matrix regenerated from the RBAC table 

- ☐ 

- ☐ D-001 policy tests: approval-required Actions create approvals and never execute without one; floor holds against 

   - tenant policy and model output 

- ☐ Default-to-approval tests: unmapped tools, ambiguous risk and missing permissions route to approval 

- ☐ Revocation and stop tests: revoked permissions and stop commands take effect before the next Action 

- ☐ Prompt-injection and data-exfiltration cases added for any new tool or external input 

- ☐ AI evaluation suite run; no regression; new cases added for the change 

- ☐ Migrations tested forward and backward on realistic data 

   - End-to-end test updated for affected critical journeys 

- ☐ 

- ☐ Performance check on affected hot paths; cost per task measured for AI changes 

- ☐ Accessibility checks on changed screens 

- ☐ Logs, metrics, traces and alerts added; no secrets or personal data in logs 

- ☐ Documentation, OpenAPI contract and changelog updated 

- ☐ Rollback or feature-flag plan recorded 

Controlling engineering reference · Conceptual design: nothing described is claimed to be built
