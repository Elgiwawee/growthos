<!--
Status: CONFIRMED source text (converted from the controlling PDF).
Owner: GrowthOS AI product owner / technical lead.
Source: GrowthOS AI Master Engineering Handbook v1.0, 30 November 2026.
Change control: do not edit content without product-owner approval (Part XI).
-->

# Part IV — Repository and Project Structure

## IV.1 Repository strategy
One monorepo (RECOMMENDED). Reasons: one pull request can change an API contract, its server implementation and its client together; shared tooling; one place for ADRs and the handbook. Split only when a deliverable needs a separate release cadence or access control (for example a public SDK repository, later). 

## IV.2 Proposed repository tree
This is the complete top-level and second-level layout. Nothing below needs to exist on day one beyond the foundation checklist in Appendix F; empty modules are created when work begins on them. 

```
growthos/
├─ README.md                      Project overview, quickstart, links to docs
├─ CONTRIBUTING.md                Workflow, standards, review rules
├─ SECURITY.md                    Vulnerability reporting policy
├─ CHANGELOG.md                   Human-readable release history
├─ Makefile                       One-command tasks: setup, test, lint, run, migrate
├─ docker-compose.yml             Local stack: api, worker, db, redis, object store
├─ .env.example                   Every variable, documented, no secrets
├─ .editorconfig  .gitignore  .pre-commit-config.yaml
├─ .github/
│  ├─ workflows/                  ci.yml, security.yml, deploy-staging.yml, deploy-prod.yml
│  ├─ CODEOWNERS                  Required reviewers per path
│  ├─ PULL_REQUEST_TEMPLATE.md
│  └─ ISSUE_TEMPLATE/
├─ apps/
│  ├─ api/                        Django backend (modular monolith)
│  │  ├─ manage.py  pyproject.toml
│  │  ├─ config/                  Settings split by environment, urls, asgi, celery
│  │  │  └─ settings/             base.py  local.py  test.py  staging.py  production.py
│  │  ├─ modules/
│  │  │  ├─ identity/  tenancy/  governance/  knowledge/  intelligence/
│  │  │  ├─ agents/  workflows/  connectors/  diagnostics/  tasks/
│  │  │  └─ billing/  (later)
│  │  │     each module:  api/  services/  models/  events/  jobs/  tests/  README.md
│  │  ├─ shared/                  tenant context, errors, pagination, idempotency, logging
│  │  └─ tests/                   cross-module: isolation, contract, API end-to-end
│  ├─ web/                        React product application
│  │  └─ src/  features/  routes/  lib/api-client/
│  ├─ landing/                    Three.js marketing site (first milestone after foundation)
│  └─ docs-portal/                Developer portal (Phase 4)
├─ packages/
│  ├─ api-contract/               openapi.yaml (source of truth), generated clients
│  ├─ sdk-typescript/  sdk-python/  (Phase 4)
│  ├─ embed-widget/               Embeddable web component
│  └─ ui/                         Shared design system
├─ ai/
│  ├─ prompts/                    Versioned prompt templates
│  ├─ skills/                     Skill definitions (tools, rules, default autonomy)
│  ├─ playbooks/                  growth_gap_diagnostic.yaml and later playbooks
│  └─ evals/                      Datasets, graders, runners, thresholds
├─ infra/
```

- `│  ├─ terraform/ │  │  ├─ modules/                 network, database, cache, storage, runtime, secrets, observability │  │  └─ envs/                    staging/  production/ │  ├─ docker/                     Dockerfiles per deployable │  └─ scripts/                    Backup, restore, rotate-keys, seed ├─ docs/` 

```
│  ├─ handbook/                   This handbook, one file per Part
│  ├─ adr/                        0001-record-architecture-decisions.md ...
│  ├─ specs/                      Technical specifications
│  ├─ api/                        API guides and changelog
│  ├─ runbooks/                   Operational procedures and incident playbooks
│  ├─ security/                   Threat models, review records
│  └─ templates/                  ADR, spec, API spec, runbook, postmortem
├─ tools/                         Import-boundary linter, codegen, repo checks
└─ tests/
   ├─ e2e/                        Browser tests for critical journeys
```

- `├─ load/                       Performance scenarios` 

- `└─ security/                   Abuse and isolation scenarios` 

Controlling engineering reference · Conceptual design: nothing described is claimed to be built 


## IV.3 Responsibilities of major directories and files
|**Path**|**Responsibility**|**Rule**|
|---|---|---|
|`apps/api/modules/<m>/api`|HTTP handlers, serializers, URL<br>routes|No business logic|
|`apps/api/modules/<m>/services`|The module's public Python<br>interface and business rules|Only entry point for other<br>modules|
|`apps/api/modules/<m>/models`|Database models and migrations|Never imported by other<br>modules|
|`apps/api/modules/<m>/events`|Event definitions and subscribers|Schemas versioned|
|`apps/api/modules/<m>/jobs`|Background tasks|Idempotent; carry tenant<br>context|
|`apps/api/shared`|Cross-cutting utilities|Contains no domain<br>knowledge|
|`apps/api/config/settings`|Environment-specific settings|Secrets never in files|
|`packages/api-contract/openapi.yaml`|The API contract|Changed before the<br>implementation; breaking<br>changes need an ADR|
|`ai/prompts`,`ai/skills`,`ai/playbooks`|AI behaviour as reviewable data|Every change runs the<br>evaluation suite|
|`ai/skills/*.yaml`risk classes|Declared risk class and approval-<br>required flag per tool|Missing class means approval-<br>required (D-001)|
|`ai/evals`|Evaluation datasets and graders|Datasets contain no real<br>customer data unless<br>anonymised and approved|
|`infra/terraform`|All cloud resources|No manual console changes in<br>staging or production|
|`docs/adr`|Decision history|Immutable once accepted;<br>superseded by new ADRs|
|`tools`|Repository tooling|Includes the module-boundary<br>check that fails CI|
|`Makefile`|Single developer entry point|`make setup`,`make test`,<br>`make run`,`make lint`,`make`<br>`migrate`|


## IV.4 Module boundaries
See II.3. Enforcement: an import-boundary tool in `tools/` runs in CI and in pre-commit; it fails on (a) a module importing another module's `models` , `api` or `jobs` , (b) any module importing `diagnostics` -style business modules from shared modules, (c) `shared` importing any module. 

## IV.5 Naming conventions
|**Item**|**Convention**|**Example**|
|---|---|---|
|Python|PEP 8; modules and functions snake_case; classes<br>PascalCase|`approval_service.py`,`class`<br>`ApprovalService`|
|TypeScript|camelCase variables; PascalCase components; files kebab-<br>case|`approval-inbox.tsx`|

Controlling engineering reference · Conceptual design: nothing described is claimed to be built 


|**Item**|**Convention**|**Example**|
|---|---|---|
|Database|Tables`<module>_<entity>`plural; columns snake_case;<br>tenant column always`organisation_id`|`governance_approvals`|
|API paths|Plural nouns, kebab-case, versioned|`/v1/knowledge-sources`|
|Events|`<aggregate>.<past-tense-verb>`|`report.approved`|
|Environment|`GROWTHOS_<AREA>_<NAME>`|`GROWTHOS_DB_URL`|
|variables|||
|Branches|`type/short-description`|`feat/approval-inbox`,`fix/rls-leak`|
|Commits|Conventional Commits|`feat(governance): add approval`<br>`expiry`|
|ADRs|`NNNN-title-in-kebab-case.md`|`0004-use-pgvector.md`|


## IV.6 Configuration management and environment separation
- Twelve-factor configuration: all configuration from environment variables; a typed settings object validates them at startup and the process refuses to start on missing or malformed values. 

- Four environments: `local` , `test` (CI), `staging` , `production` . Each has its own cloud project or account, database, secrets, model-provider keys and budgets, and OAuth client registrations. No credentials are shared across environments. 

- • Feature flags (database-backed, per Organisation) control rollout, including autonomy features, so risky capabilities can be switched off without deployment. 

- Production data never flows into lower environments; staging uses synthetic or anonymised data. 

## IV.7 Documentation, testing and infrastructure structure
Documentation lives with code under `docs/` and in each module's `README.md` (Part XI). Tests are co-located per module ( `modules/<m>/tests` ) for unit and integration levels, with cross-cutting suites in `apps/api/tests` and toplevel `tests/` for end-to-end, load and security (Part IX). Infrastructure is entirely in `infra/terraform` with reusable modules and one folder per environment, applied only through CI with plan review. 

Controlling engineering reference · Conceptual design: nothing described is claimed to be built
