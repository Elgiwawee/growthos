<!--
Status: CONFIRMED source text (converted from the controlling PDF).
Owner: GrowthOS AI product owner / technical lead.
Source: GrowthOS AI Master Engineering Handbook v1.0, 30 November 2026.
Change control: do not edit content without product-owner approval (Part XI).
-->

# Appendix D — API specification template

File: `packages/api-contract/` (OpenAPI) with a human summary in `docs/api/<resource>.md` 

```
# API: <Resource or capability>
- Status: Proposed | Accepted | Released | Deprecated (sunset date)
- Owner: <name>   Version introduced: v1   Related spec: <link>
## Purpose and consumers
## Resource model (fields, types, constraints, example object)
## Endpoints
For each: method and path; description; required scopes; risk class and D-001
approval class (can this call trigger an approval-required Action?); idempotency;
rate-limit class; pagination, filtering, sorting.
# Request (schema and example)
# Responses (success schema and example; each error with code and status)
# Side effects and events emitted (webhook types)
# Permissions and tenant behaviour (what a caller from another organisation sees)
## Long-running behaviour (202 flow, run resource, progress events)
## Backward-compatibility notes and deprecation plan
## Test cases (contract, permission, isolation, idempotency, error, policy)
## Documentation and sample code to publish
```

Controlling engineering reference · Conceptual design: nothing described is claimed to be built
