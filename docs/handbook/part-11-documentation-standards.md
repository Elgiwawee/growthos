<!--
Status: CONFIRMED source text (converted from the controlling PDF).
Owner: GrowthOS AI product owner / technical lead.
Source: GrowthOS AI Master Engineering Handbook v1.0, 30 November 2026.
Change control: do not edit content without product-owner approval (Part XI).
-->

# Part XI — Documentation Standards

## XI.1 Principles
Documentation is a deliverable, reviewed and versioned like code. It lives in the repository ( `docs/` , module READMEs, OpenAPI contract), changes in the same pull request as the behaviour it describes, and has an owner. If code and documentation disagree, the pull request is incomplete. 

## XI.2 Document types and where they live
|**Type**|**Purpose**|**Location**|**Owner**|**Review cadence**|
|---|---|---|---|---|
|Handbook|Authoritative product<br>and engineering<br>reference (this<br>document)|`docs/handbook/`|Product<br>owner and<br>tech lead|Each phase gate|
|ADR|One architectural<br>decision, its context<br>and consequences|`docs/adr/`|Decision<br>author|Immutable once<br>accepted;<br>superseded, never<br>edited|
|Technical<br>specification|Design of one feature<br>or module before<br>building|`docs/specs/`|Feature lead|Until feature ships,<br>then archived or<br>folded into module<br>README|
|API contract and<br>guides|OpenAPI file, task<br>guides, changelog|`packages/api-contract/`,`docs/api/`|API owner|Every API change|
|Module README|What the module<br>owns, public interface,<br>events, data, how to<br>test|`apps/api/modules/<m>/README.md`|Module<br>owner|Every significant<br>change|
|Runbook|Step-by-step<br>operational procedure|`docs/runbooks/`|On-call<br>owner|After each use and<br>quarterly|
|Threat model and<br>security review|Risks, controls,<br>residual risk|`docs/security/`|Security<br>reviewer|Each major change|
|Postmortem|Learning from<br>incidents|`docs/runbooks/postmortems/`|Incident lead|Written once,<br>action items<br>tracked|
|Changelog and<br>release notes|What changed for<br>users and developers|`CHANGELOG.md`, portal|Release<br>manager|Every release|


## XI.3 Writing standards
- Lead with the purpose and the decision or action the reader must take. Use plain, precise language and the terminology defined in section 0.3; never introduce a second word for the same concept. 

- Mark status explicitly with the labels CONFIRMED, RECOMMENDED, ASSUMPTION, OPEN, REPORTED, FUTURE. Unverified claims about existing systems are labelled REPORTED until discovery verifies them. 

- Replace vague statements (make it scalable) with mechanisms and numbers (autoscale workers on queue depth; target p95 latency). 

- Prefer diagrams as code (Mermaid) stored in the repository so they diff and review; every diagram has a one-sentence caption stating what it shows and its status. The Mermaid sources of this handbook's figures are in Appendix I. 

- Every example is runnable or marked illustrative. API examples are validated against the contract in CI. 

- Each document has a header with owner, status, last reviewed date and related ADRs. 

Controlling engineering reference · Conceptual design: nothing described is claimed to be built 


## XI.4 Keeping documentation current
1. Pull request template includes a documentation checklist; CI fails if an OpenAPI change lacks a changelog entry. 

2. CODEOWNERS routes documentation changes to the owning reviewers. 

3. Link and diagram checks run in CI; a stale-document report lists files not reviewed within their cadence. 

4. Handbook change process: proposed edits are pull requests; a change that alters a CONFIRMED statement (including D- 001) needs product-owner approval; the version number and change log at the top of each Part are updated; superseded content is deleted from the handbook and preserved in an ADR or the changelog. 

5. Phase gates include a documentation audit: each Part is checked against the system as built, and drift is corrected before the next phase starts. 

## XI.5 Handbook structure in the repository
This single document is split into one Markdown file per Part under `docs/handbook/` (for example `part-02system-architecture.md` ) with an index file, so diffs and ownership are manageable. The first foundation task is to convert this handbook into that layout without changing its content. 

Controlling engineering reference · Conceptual design: nothing described is claimed to be built
