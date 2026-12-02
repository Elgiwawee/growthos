# Known limitations

This file records what an honest reviewer should not assume. It complements
`docs/implementation-status.md`; neither replaces the Handbook.

## Scope

- Only Phase 1 (M1.1–M1.3) is implemented. Knowledge ingestion, retrieval, cited answers,
  the Growth-Gap playbook, approval inbox, connectors, billing, agent runs and the public
  API pilot do not exist.
- The landing demonstrations are simulated canvas interfaces. They are not screenshots of
  a working product and they connect to nothing.
- The foundation web app is a session console for identity, tenancy and audit. It is not
  a product dashboard.

## Environment and deployment

- **Docker was not run locally.** Docker Desktop is installed but its daemon cannot start
  because the WSL2 kernel is absent. Compose files, Dockerfiles and Nginx configuration
  are provided and built in CI, but local Compose execution is unverified.
- **No cloud environment.** D-003 remains open. No Terraform apply, staging URL,
  production URL, DNS record or paid service is created. `infra/terraform/` is a
  placeholder only.
- **No email delivery.** Password reset, invitations and notifications are not
  implemented. The development email backend is local memory.
- **No background worker execution.** Celery configuration and fail-closed tenant task
  base exist, but Phase 1 exposes no asynchronous job that a user can trigger.

## Security and compliance

- Shared schema plus PostgreSQL RLS is a **temporary** isolation model pending D-005. It
  is tested, but a dedicated database per tenant may replace it without changing the
  application contract.
- MFA is represented by a user flag only; enrolment, recovery and enforcement are not
  implemented.
- SSO/OIDC, SCIM and enterprise directory sync are not implemented.
- No security audit, penetration test or threat-model sign-off has been performed by a
  third party.
- D-006 (legal entity, data locations, retention) and D-008 (model providers and data
  terms) remain open. Do not use real client data.
- API keys exist at the model/service layer with hashed storage, scopes, expiry and
  revocation, but there is no key-management UI.
- The audit trail is append-only and hash-chained with an HMAC key. Key rotation and
  external anchoring are not implemented.

## Product and AI

- No AI provider is configured. No prompt, model call, embedding, vector index or agent
  runtime is present.
- The D-001 policy engine is deterministic and tested, but it is not connected to a tool
  registry or execution runtime. Enforcing approval at the point of action is Phase 2.
- There is no approval inbox, run trace, kill-switch API or revocation UI.
- The “knowledge” and “intelligence” directories are empty extension points.

## Brand and content

- The name, logo, domain and visual identity are **provisional** pending D-010. No
  trademark or domain clearance is claimed.
- The wordmark is a clean SVG interpretation, not a recovered original vector file.
- No legal entity, company number, registered address, contact email, phone number or
  social account is asserted. The footer deliberately omits them.
- The `trybounty.ai` screenshot in the sketch pack was used as composition reference only;
  no content, palette or identity was copied.

## Frontend

- The landing page is verified in Chromium at desktop (1280px) and mobile (390px) widths,
  including the mobile menu. Safari, Firefox and small-device visual regression are not
  automated.
- The foundation web app is type-checked, linted, built and covered by API tests, but it
  has not been driven end-to-end against a running API in a browser in this pass.
- Three.js is a large lazy-loaded chunk. It is not downloaded until a demonstration is
  near the viewport, and static posters are used when WebGL or motion is unavailable.
- The foundation web app has no routing library or query cache; it is a deliberately
  small Phase 1 console.
- Playwright is referenced by `tools/screenshots.mjs` but not installed by default;
  installing browsers is left to the developer.
