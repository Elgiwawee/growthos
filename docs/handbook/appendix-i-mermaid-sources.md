<!--
Status: CONFIRMED source text (converted from the controlling PDF).
Owner: GrowthOS AI product owner / technical lead.
Source: GrowthOS AI Master Engineering Handbook v1.0, 30 November 2026.
Change control: do not edit content without product-owner approval (Part XI).
-->

# Appendix I — Mermaid diagram sources

The figures in this handbook are rendered from the Mermaid sources below. Store them in `docs/handbook/diagrams/` and edit the source, not the image. Any Mermaid-compatible renderer (for example the Mermaid command line tool, or the diagram support in GitHub and many documentation tools) will reproduce the figures. 

## I.1 Figure 1. High-level system architecture (II.2)
```
flowchart TB
```

```
  L1["<b>Layer 1: Access channels</b><br/>Standalone web app · Public REST API and SDKs · Embedded
components<br/>Inbound events and webhooks · Email, calendar and chat channels"]
  GW["<b>API gateway</b><br/>Authentication · scopes · rate limits · metering"]
  L2["<b>Layer 2: Intelligence core</b><br/>Agent runtime and model router · Context and memory ·
Knowledge and retrieval<br/>Business and opportunity intelligence · Document intelligence"]
  L3["<b>Layer 3: Execution and orchestration</b><br/>Policy and autonomy engine · Workflow and
playbook engine<br/>Tool and connector runtime · Approvals"]
  EXT["External systems and existing products"]
  L4["<b>Layer 4: Tenant context</b><br/>One isolated boundary per organisation: knowledge scope,
rules, permissions, audit"]
  L5["<b>Layer 5: Infrastructure and governance</b><br/>Identity and RBAC · PostgreSQL + pgvector ·
Object storage<br/>Queue and cache · Observability and audit"]
  L1 --> GW --> L2 --> L3
  L3 --> EXT
  L3 --> L4 --> L5
```

## I.2 Figure 2. Agent Run sequence with the policy decision point (II.6.1)
```
sequenceDiagram
  participant U as Principal or event
  participant A as Agent runtime
  participant K as Knowledge
  participant M as Model router
  participant P as Policy engine
  participant T as Tool or connector
  participant H as Human approver
  U->>A: goal or trigger (tenant context attached)
  A->>K: retrieve with tenant filter
  A->>M: plan with context, structured output
  M-->>A: proposed Action
  A->>P: evaluate Action (risk, autonomy, limits)
  alt within autonomy and not approval-required
    P-->>A: allow
    A->>T: execute with idempotency key
    T-->>A: result
  else approval required or risk unclear
    P-->>H: approval request with evidence
    H-->>P: approve or reject
    P-->>A: decision
  end
  A->>A: write trace and audit record
```

## I.3 Figure 3. Policy decision flow for every proposed Action, D-001 (II.6.3)
```
flowchart LR
```

```
  A["Agent proposes<br/>an Action"] --> R{"Risk class known,<br/>permission clear?"}
  R -->|Yes| C{"Approval-required<br/>class?"}
  R -->|"No or unclear"| AP["Request explicit<br/>human approval"]
  C -->|Yes| AP
  C -->|No| E{"Within tenant<br/>policy and limits?"}
  E -->|No| AP
  E -->|Yes| X["Execute autonomously<br/>with idempotency key"]
  AP --> D{"Approved?"}
  D -->|Yes| X
  D -->|"No or expired"| N["Do nothing,<br/>record outcome"]
  X --> L["Audit record:<br/>what, why, evidence,<br/>who approved"]
  N --> L
  NOTE["Approval-required classes: external communication · third-party contact · consequential record
change · purchase · payment · permission change · other sensitive or irreversible actions"]
  NOTE -.-> C
```

Controlling engineering reference · Conceptual design: nothing described is claimed to be built 


## I.4 Figure 4. Retrieval-Augmented Generation pipeline (II.8)
```
flowchart TB
  subgraph IN["Ingestion"]
    direction LR
    SRC["Approved<br/>sources"] --> ING["Ingest<br/>and parse"] --> CLS["Classify,
tag<br/>sensitivity"] --> CHK["Chunk with<br/>metadata"] --> EMB["Embed"] -->
IDX[("Tenant-scoped<br/>index")]
  end
  subgraph Q1["Query: retrieve"]
    direction LR
    Q["Question<br/>or task"] --> TF["Tenant and<br/>permission filter"] --> HYB["Hybrid
search:<br/>vector + keyword"] --> RR["Rerank"]
  end
  subgraph Q2["Query: answer"]
    direction LR
    CIT["Context with<br/>citations"] --> LLM["Model"] --> VER["Grounding<br/>check"] --> OUT["Answer
with sources,<br/>or I do not know"]
  end
  IN -->|index| Q1
  Q1 --> Q2
```

## I.5 Figure 5. Integration architecture with anti-corruption layers (II.10)
```
flowchart TB
  CORE["GrowthOS core"] --> TR["Tool registry"]
  TR --> CONN["Connector runtime"]
  VAULT[("Secrets and OAuth<br/>token vault")] --> CONN
  CONN --> ACL1["Anti-corruption layer:<br/>Transport SaaS"]
  CONN --> ACL2["Anti-corruption layer:<br/>Email and calendar"]
  CONN --> ACL3["Anti-corruption layer:<br/>CRM"]
  ACL1 --> X1["Transport SaaS API"]
  ACL2 --> X2["Mail and calendar providers"]
  ACL3 --> X3["CRM API"]
  WH["Inbound webhook receiver"] --> CORE
  CORE --> OUTWH["Outbound signed webhooks"]
```

## I.6 Figure 6. CI/CD pipeline and quality gates (VIII.4)
```
flowchart TB
  subgraph R1["Verify"]
    direction LR
    PR["Pull request"] --> L["Lint, types,<br/>boundary check"]
    L --> UT["Unit and<br/>integration tests"]
    UT --> ISO["Tenant isolation<br/>suite"]
    ISO --> EV["AI evaluation<br/>gate"]
    EV --> SEC["SAST, dependency<br/>and secret scan"]
  end
  subgraph R2["Release"]
    direction LR
    BLD["Build and<br/>sign images"] --> MRG{"Merge<br/>to main"}
    MRG --> STG["Deploy to<br/>staging"]
    STG --> SMK["Smoke and<br/>contract tests"]
    SMK --> APR{"Release<br/>approval"}
    APR --> PRD["Deploy to<br/>production"]
  end
  subgraph R3["Operate"]
    direction LR
    OBS["Post-deploy checks<br/>and watch window"] -->|regression| RB["Automatic or<br/>manual
rollback"]
  end
  R1 --> R2
  R2 --> R3
```

Controlling engineering reference · Conceptual design: nothing described is claimed to be built
