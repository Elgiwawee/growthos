# Stage 1 inspection and implementation plan

- **Status:** Complete (Stage 1), implemented incrementally in Stages 2–4.
- **Date:** 2026-12-01
- **Controlling source:** `GrowthOS AI Master Engineering Handbook` v1.0, 30 November 2026.
- **Scope:** Phase 1, milestones M1.1–M1.3 only.

## 1. Repository inspection

`C:\Users\USER\Desktop\growthos` was empty before this work. There was no prior
application code, documentation, Git history or design system to preserve.

Two Handbook PDFs exist in `C:\Users\USER\Downloads`:

| File                                          | State                                      | Use                  |
| --------------------------------------------- | ------------------------------------------ | -------------------- |
| `GrowthOS_AI_Master_Engineering_Handbook.pdf` | v1.0, 79 logical pages, D-001 **approved** | **Controlling**      |
| `GrowthOS AI Master Engineering Handbook.pdf` | older, D-001 still open                    | Superseded, not used |

The controlling PDF was converted with layout-aware extraction into
`docs/handbook/`, one file per Part and Appendix. Page furniture was removed; wording,
tables, diagrams and status labels were preserved. The repository index records the
source and change-control rule. Conversion is subject to review at the M1.1 gate.

## 2. Sketch inspection

`Growthos LandingPage Scketch.pdf` contains seven physical pages but only three unique
sketches (the others are duplicates):

1. Hero with headline, highlighted second line, subtitle, atmospheric Three.js rain/stars,
   a prompt input, primary CTA, a four-card capability fan and a moving strip
   (Opportunities · Growth · Resources · Jobs).
2. “How it works”: three vertically stacked cards, each with a number and a dedicated
   Three.js product demonstration; the note says the demonstrations should play
   comfortably and naturally like video.
3. Audience strip (Individuals · Businesses · Specialised), “The three questions everyone
   asks” FAQ, final CTA, footer.

Page 7 is a screenshot of `trybounty.ai`. It is a presentation reference only. GrowthOS
adopts its compositional confidence — generous whitespace, large type, a centred hero,
rounded cards, quiet motion — without copying its content, brand, green palette, card
layout or identity.

## 3. Findings and constraints

- **Phase discipline.** Only M1.1, M1.2 and M1.3 are implemented. Knowledge ingestion,
  hybrid retrieval, cited answers, the Growth-Gap playbook, approval inbox, connectors,
  billing and the public API pilot are Phase 2 or later.
- **D-001 is binding.** The policy engine is deterministic and independent of model text.
  Approval-required classes are a platform floor. Ceilings cannot be raised by tenants.
- **OPEN decisions.** D-002 (reuse), D-003 (cloud), D-004 (first use case), D-005
  (enterprise isolation), D-006 (legal/data), D-007 (channels), D-008 (models), D-009
  (billing), D-010 (brand/domain), D-011 (team), D-012 (platform outreach rules) remain
  open. No answer is invented.
- **D-005 temporary approach.** Shared schema with `organisation_id`, application
  scoping and PostgreSQL RLS is implemented because the Handbook recommends it and M1.2
  cannot be tested without an isolation model. It is labelled temporary and reversible
  in ADR-0004; a dedicated database per tenant can be introduced later without changing
  the application contract.
- **D-003 effect.** No cloud resources, Terraform apply, staging environment or
  production deploy is created. Docker Compose is local only. CI builds images without
  publishing them.
- **D-010 effect.** Brand assets are a clean re-creation of the supplied concept using the
  approved palette, delivered as provisional pending trademark/domain checks. No contact
  address, company number, social account or legal claim is invented.
- **Environment.** Node 20.20.2, npm 10.8.2, Python 3.12 available. Docker Desktop is
  installed but its daemon cannot start because the WSL2 kernel is absent. Local
  PostgreSQL integration tests therefore support an embedded server; CI uses the
  `pgvector/pgvector:pg16` service image.
- **No AI provider.** The AI directories contain extension points and documentation only.
  Landing demos are deterministic and labelled illustrative.

## 4. Architecture decisions taken

See `docs/adr/`. The main reversible choices:

- npm workspaces rather than a new package-manager dependency (ADR-0011).
- Django 5 / DRF as the Handbook recommends, contingent on discovery D-002 (ADR-0003).
- Shared schema + RLS as the temporary isolation model pending D-005 (ADR-0004).
- Session cookies for the product web app plus hashed, scoped API keys for programmatic
  access; no OAuth authorisation server in Phase 1 (ADR-0009).
- Canvas-textured 3D interface panels for the landing demonstrations so the scenes are
  real Three.js rendering, legible at any scale and independent of external font/CDN
  assets (ADR-0012).

## 5. Work plan and acceptance

| Stage    | Work                                                                                           | Acceptance                                                                                                          |
| -------- | ---------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| 2 — M1.1 | Monorepo, docs, config, Docker, CI, ADRs, templates                                            | Fresh clone bootstraps; CI defined; handbook split; boundaries enforced                                             |
| 3 — M1.2 | Auth, org/workspace/roles, tenant context, RLS, audit, policy engine, isolation tests, OpenAPI | Isolation and D-001 suites green on PostgreSQL; jobs fail closed without tenant                                     |
| 4 — M1.3 | Landing page, logo system, Three.js demos, accessibility and fallbacks                         | Sections A–I complete; demos autonomous and pause off-screen; responsive and keyboard accessible; no console errors |
| 5        | Validation and handover                                                                        | Tests, builds, screenshots, status, limitations and next milestone recorded                                         |

## 6. Conflicts and deviations

- **Docker daemon unavailable locally.** This is an environment limitation, not an
  architecture change. Compose remains the documented path; tests can use embedded
  PostgreSQL. CI is the authoritative isolation gate.
- **Staging deployment.** The Handbook expects a deployable staging foundation, but
  D-003 blocks cloud selection. The repository provides container builds and environment
  configuration; no staging URL is claimed.
- **Logo typography.** The concept image's wordmark is raster artwork. The delivered
  wordmark uses a clean geometric SVG treatment with a documented fallback, pending
  D-010 brand approval. This is a deliberate provisional interpretation, not a silent
  brand decision.
- **Contact and legal links.** Destinations are not defined. The footer therefore omits
  invented legal pages and contact details, and displays a prototype/illustrative notice.

## 7. Definition of done for this pass

- All available quality gates run and their results are recorded.
- Every simulated capability is labelled as such in the UI and documentation.
- The implementation status and known limitations are accurate.
- No secret, credential or real client data is committed.
