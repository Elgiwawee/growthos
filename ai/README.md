# AI extension points

- **Status:** Empty by design. No AI capability is implemented in Phase 1.

This directory exists to reserve the Handbook’s Phase 2 structure without pretending the
capability exists:

- `prompts/` — versioned prompt templates and system instructions
- `skills/` — reusable agent skills with inputs, outputs and safety boundaries
- `playbooks/` — the Growth-Gap playbook and workflow definitions
- `evals/` — golden sets, retrieval/groundedness tests and regression thresholds

Nothing here is loaded at runtime, and there is no model provider decision (D-008) or
first-use-case decision (D-004). Do not add provider keys, model names, embeddings or
client data until those decisions are resolved and an ADR is accepted.

Phase 2 work must keep the D-001 property: no prompt or model output may lower an
autonomy ceiling or approve a consequential action.
