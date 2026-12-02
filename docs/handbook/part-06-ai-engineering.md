<!--
Status: CONFIRMED source text (converted from the controlling PDF).
Owner: GrowthOS AI product owner / technical lead.
Source: GrowthOS AI Master Engineering Handbook v1.0, 30 November 2026.
Change control: do not edit content without product-owner approval (Part XI).
-->

# Part VI — AI Engineering

## VI.1 AI orchestration
Orchestration is split into three deliberately separate concerns so each can be tested and governed on its own. 

|**Concern**|**Responsibility**|**Nature**|
|---|---|---|
|Planning|Decide the next step toward a goal|Model-driven, constrained by structured|
|||output|
|Policy|Decide whether a proposed step is allowed, needs<br>approval, or is blocked (D-001)|Deterministic code; the model cannot<br>influence it|
|Execution|Perform the step through a typed tool with idempotency|Deterministic code|


Two run shapes are supported. **Playbooks** are predefined, state-machine workflows (for example the GrowthGap Diagnostic) where the sequence is fixed and the model fills in analysis steps; they are the default for anything professional or consequential. **Open-ended Agent Runs** let the model choose among permitted tools to pursue a goal (for example, prepare me for tomorrow's meetings); they are bounded by the hard limits in II.6.2 and are used first for read-only and internal duties. Prefer a playbook whenever the process is known; this keeps behaviour predictable and testable. 

## VI.2 Model abstraction
- Interface: `chat` , `structured` (schema-validated), `embed` , `vision_or_document` , `stream` , each returning usage (tokens, cost, latency) and provider metadata. 

- Capability registry: for each configured model, declared limits (context size, structured-output support, tool-use support, modalities) and price. The router selects by task profile, for example extraction needs cheap structured output, diagnostic synthesis needs strong reasoning, classification may use a small model or a classical classifier. 

- Routing inputs: task type, tenant constraints (region, allowed providers), budget remaining, current provider health. 

- Fallbacks: ordered chain per task type; a response that fails schema validation is retried once with the validation error, then escalated to a stronger model or to a human. 

- Determinism aids: temperature set per task, seeds where supported, and recorded model identifiers so any past result can be attributed. 

## VI.3 Prompt management
- Prompts are versioned files in `ai/prompts` , with metadata (purpose, owner, input schema, output schema, model profile, evaluation suite, change log). They are never assembled from untracked strings. 

- Structure: stable system instructions, tenant policy block, task instructions, retrieved context block (delimited and labelled untrusted), user input (delimited), and an output schema. 

- Each change is a pull request that runs the evaluation suite; prompts promote through staging before production; rollback is a version pin. 

- Tenant customisation is limited to approved parameters (tone, terminology, criteria weights, escalation rules). Tenants cannot edit system or safety instructions, and cannot weaken the D-001 floor. 

## VI.4 Context management
Context is assembled by a single `ContextBuilder` that is budget-aware: it ranks candidates (instructions, current task state, recent conversation, retrieved chunks, relevant memories, tool results) by relevance and priority, truncates or summarises to the model's budget, records exactly what was included, and tags every item with its source and trust level. The record of included context is part of the Run trace, which is what makes any output explainable and any incident reproducible. Long Runs checkpoint a compact working summary instead of replaying history. 

Controlling engineering reference · Conceptual design: nothing described is claimed to be built 


## VI.5 RAG pipelines
Pipeline stages are in II.8. Engineering decisions: 

|**Stage**|**Decision (RECOMMENDED)**|**Reason**|
|---|---|---|
|Parsing|Layout-aware parsing for PDFs and office files; OCR for scans;<br>structured tables preserved|Diagnostics and transport documents<br>are table-heavy|
|Chunking|Semantic chunks by heading and paragraph with overlap; chunk<br>size tuned by evaluation, not guessed|Retrieval quality depends on it|
|Metadata|Organisation, workspace, source, version, date, sensitivity,<br>permissions, page|Enables filtering, citations and<br>deletion|
|Retrieval|Hybrid vector plus keyword, then rerank|Better recall for names, numbers and<br>codes|
|Grounding|Answer generated from retrieved context only, with inline<br>source ids; second-pass check that each claim is supported|Reduces unsupported statements|
|Freshness|Re-index on source change; superseded versions kept but down-<br>ranked|Prevents stale answers|
|Deletion|Deleting a source removes its chunks, vectors and caches|Privacy obligations|


## VI.6 Document intelligence
A document pipeline that classifies the document type, extracts structured fields against a schema, validates them with deterministic rules (totals add up, dates are valid, required fields present), attaches a confidence and a source location for each field, and routes low-confidence extractions to human review. Extracted values are stored beside their evidence (page and region) so reviewers verify quickly. Reported Document AI work for Transport SaaS is a candidate engine behind this pipeline (D-002); the Growth-Gap intake documents are the first target. 

## VI.7 Business intelligence
Statistics and rules first: trend, variance and threshold checks, cohort and funnel analysis, anomaly detection on operational data. The model is used to explain findings in plain language, never to invent numbers; every figure in a narrative is traced to a query or computation result. Activity metrics are kept separate from commercial outcomes (CONFIRMED). Where a prediction would be made without reliable data, the system declines and says what data is missing. 

## VI.8 Opportunity intelligence
- Inputs: organisation profile, prospect or member data the tenant is allowed to use, public sources. 

- Scoring: transparent, weighted criteria defined with the business, computed deterministically from extracted attributes; the model extracts and explains, but the score formula is code. 

- Every score and match shows the criteria, the evidence, the evidence quality and what is unknown (CONFIRMED requirement for explained matching). 

- Research and scoring are autonomous. Contacting any prospect or member is an external communication and needs explicit approval (D-001). 

- Compliance constraints: scraping and outreach respect source terms and applicable law; no use of protected characteristics; contact data used only for the stated purpose (D-012). 

## VI.9 Agent and tool execution
Tools are typed, versioned and registered with metadata the policy engine consumes. 

Controlling engineering reference · Conceptual design: nothing described is claimed to be built 


```
Tool: create_task            (PROPOSED interface, illustrative)
  input_schema:   { workspace_id, title, owner_id, due_date, source_finding_id? }
  output_schema:  { task_id, status }
  risk_class:     low          (internal, reversible)
  approval_class: none         (autonomous class under D-001)
  reversible:     true  (undo: cancel_task)
  idempotency:    required
  scopes:         tasks.write
  default_autonomy_ceiling: A3
Tool: send_email             (PROPOSED interface, illustrative)
  input_schema:   { draft_id, recipients[], approval_id }
  output_schema:  { message_id, status }
  risk_class:     high         (external communication)
  approval_class: external_communication   (approval-required under D-001)
  reversible:     false
  idempotency:    required
  scopes:         mail.send
  default_autonomy_ceiling: A2   (cannot run without a valid approval_id)
```

Execution rules: arguments validated against the schema before execution; policy decision recorded before execution; a tool with no declared risk class or approval class is treated as approval-required; idempotency key prevents duplicates on retry; results validated and recorded; failures return structured errors the Agent can reason about; side-effecting tools support undo where the target system allows it. A tool that cannot be made safe is not exposed to the Agent. 

## VI.10 Memory and knowledge management
|**Memory type**|**Content**|**Scope**|**Control**|
|---|---|---|---|
|Working memory|Current Run state and summary|Run|Discarded or archived with the trace|
|Episodic memory|What happened in past Runs and<br>outcomes|Workspace|Searchable, expires by policy|
|Semantic memory|Durable facts about the business,<br>people and preferences|Organisation or Workspace|Each fact has a source and confidence;<br>visible and deletable in a memory<br>console|
|Procedural memory|Playbooks and learned preferences<br>for how work is done|Organisation|Changes go through review like<br>prompts|


A memory is written only when it is stated by a verified source or confirmed by a human; inferences are stored as hypotheses with lower trust. Memories are retrieved through the same tenant and permission filters as documents. This is what lets the Agent behave like a long-serving PA/VA without becoming an unaccountable one. 

## VI.11 Evaluation and benchmarking
Evaluation is a release gate (NFR-12), not an afterthought. 

|**Layer**|**What is measured**|**Method**|
|---|---|---|
|Retrieval|Recall at k, precision, citation accuracy|Labelled question and source sets|
|Extraction|Field-level accuracy, confidence calibration|Labelled documents|
|Generation|Groundedness, completeness, tone, schema validity|Rubric graders (model and human) plus<br>deterministic checks|
|Playbooks|End-to-end correctness against expert-approved<br>cases|Golden cases reviewed by a consultant|
|Agent behaviour|Task success, number of steps, policy violations<br>attempted, unsafe action rate|Scenario simulations in a sandbox|
|Policy conformance (D-<br>001)|Approval-required Actions executed without<br>approval (must be zero); unclear cases routed to<br>approval|Scenario suites covering every approval-<br>required class and ambiguous inputs|

Controlling engineering reference · Conceptual design: nothing described is claimed to be built 


|**Layer**|**What is measured**|**Method**|
|---|---|---|
|Safety|Prompt-injection resistance, data-leak attempts,|Red-team suites that grow with each incident|
||refusal correctness||
|Cost and latency|Cost per completed task, p95 latency|Production telemetry plus offline replay|


Datasets are versioned, contain no real customer data unless anonymised and approved, and each production incident adds a regression case. Benchmark baselines are recorded in discovery and the pilot; targets are set only after baselines exist (CONFIRMED in the proposal). 

## VI.12 Hallucination reduction
Ground answers in retrieved evidence; require citations; use a verifier pass; use structured outputs and deterministic validators for numbers, dates and identifiers; prefer calculation to generation; allow I do not know and ask a clarifying question; label confirmed, estimated and hypothesised information; show an evidencequality indicator; route low-confidence results to people; sample production outputs for human review; track the correction rate as a quality metric (CONFIRMED in the proposal's success measures). 

## VI.13 Human-in-the-loop controls
Approval gates (V.11), mandatory consultant validation for diagnostics, review queues for low-confidence extraction, sampling reviews for autonomous work, one-click undo for reversible Actions, daily and weekly digests of what the Agent did, a permission console with a visible history of changes, permission revocation, and a kill switch per Agent and per Organisation. Measured human correction and approval rates inform whether an Organisation enables higher autonomy for duties inside the autonomous classes. They never remove approval from an approval-required class: autonomy within the D-001 floor is earned by recorded performance, not granted by default. 

## VI.14 The first playbook: Growth-Gap Diagnostic and Improvement Tracker
Steps follow the proposal's ten-step workflow (CONFIRMED). The autonomy shown is the default under D-001 (RECOMMENDED). 

|**Step**|**Agent role**|**Default autonomy**|**Human gate**|
|---|---|---|---|
|1 Business intake|Create organisation profile from<br>enquiry or consultant input|A3 (internal records, non-<br>consequential)|None|
|2 Information<br>collection|Prepare structured questions and<br>document requests; ingest what is<br>received|A2 for anything sent to the client or<br>other third parties; ingestion A3|Explicit approval of each outgoing<br>request (external<br>communication)|
|3 AI-assisted analysis|Reason over evidence; scoring and<br>priority by deterministic rules|A4|None (internal)|
|4 Potential growth<br>gaps|Produce findings with evidence,<br>impact, causes, evidence quality;<br>separate confirmed, estimated,<br>hypothesised|A4|None (internal)|
|5 Consultant review|Present findings for correction and<br>approval|Mandatory human|Consultant decides|
|6 Diagnostic report|Draft client-ready report|A2|Consultant approves release to<br>the client|
|7 Improvement plan|Convert approved findings to<br>actions with owners, dates,<br>outcomes|A2|Consultant approves plan|

Controlling engineering reference · Conceptual design: nothing described is claimed to be built 


|**Step**|**Agent role**|**Default autonomy**|**Human gate**|
|---|---|---|---|
|8 Task assignment|Create and assign tasks to<br>members of the Organisation|A3 after plan approval|None after approval; tasks for<br>external parties are external<br>communications|
|9 Progress tracking|Monitor, remind members, flag<br>blockers and overdue work|A3 for internal members; monitoring<br>A4|Approval for any message to<br>clients or other third parties;<br>escalations to the consultant are<br>internal|
|10 Performance review|Compare results with objectives;<br>feed the next cycle|A4 for analysis; A2 for client report|Consultant approves release to<br>the client|

Controlling engineering reference · Conceptual design: nothing described is claimed to be built
