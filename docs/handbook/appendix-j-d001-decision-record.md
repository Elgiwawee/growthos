<!--
Status: CONFIRMED source text (converted from the controlling PDF).
Owner: GrowthOS AI product owner / technical lead.
Source: GrowthOS AI Master Engineering Handbook v1.0, 30 November 2026.
Change control: do not edit content without product-owner approval (Part XI).
-->

# Appendix J — Decision record: D-001 Agent autonomy and human approval policy

This is the decision record in the format of Appendix B. It is the text to be filed as `docs/adr/0006-agent-autonomyand-human-approval-policy.md` during project initialisation. 

- **Status:** Accepted (approved by the product owner, 30 November 2026) 

- **Decision owner:** Product owner 

- **Related:** open decision D-001; ADR-0006; FR-11, FR-21, FR-22; NFR-15; sections 0.2, II.6.3, V.11, VI.9 

## J.1 Context
The proposal describes GrowthOS AI as a platform that acts, with autonomy bounded by permissions, approval rules and an audit trail, and offers three operating modes (Recommend, Assist, Execute). The owner later directed that the AI should work autonomously, handle anything related to business growth, and act completely like a PA/VA. The two statements needed one precise policy, because an agent that can read mail, draft messages and organise work is a privileged actor whose mistakes can be external, financial or irreversible. 

## J.2 Options considered
|**Option**|**Description**|**Assessment**|
|---|---|---|
|1. Full autonomy|The Agent executes everything it judges<br>appropriate|Rejected: unacceptable risk for external,<br>financial and irreversible actions; conflicts<br>with the proposal|
|2. Approval for everything|Every Action needs a human decision|Rejected: removes most of the value of a<br>PA/VA and creates approval fatigue|
|3. Risk-based permission<br>model|Autonomy for low-risk internal work; explicit<br>approval for external, consequential and unclear<br>work; configurable within a platform floor|Chosen|


## J.3 Decision (approved text)
GrowthOS AI should operate with controlled autonomy using a risk-based permission model. 

1. **Autonomous execution.** The Agent may independently research, analyse information, organise tasks, prepare reports, generate recommendations, monitor workflows and draft communications. 

2. **Approval required.** The Agent must obtain explicit human approval before sending external communications, contacting third parties, modifying consequential business records, making purchases, initiating payments, changing permissions or executing other sensitive or irreversible actions. 

3. **Permission-based autonomy.** Users and organisations should be able to configure the Agent's permissions within the platform's security and governance policies. 

4. **Accountability.** All significant Agent activities must be auditable, with execution logs, approval records, action history and the ability to revoke permissions or stop execution. 

5. **Default policy.** When the risk or permission level is unclear, the Agent must request human approval rather than proceed independently. 

## J.4 Consequences
- Positive: the Agent can do the research, analysis, preparation and monitoring that make up most PA/VA work without interruption; nothing leaves the Organisation, spends money, changes access or alters a consequential record without a recorded human decision; trust and liability are clear. 

Controlling engineering reference · Conceptual design: nothing described is claimed to be built 


- Accepted trade-offs: outward-facing work always waits for an approver; approval queues need good design (batching of specific reviewed items, evidence shown, ordering by risk) to avoid approval fatigue. 

- Becomes easier: audit, customer assurance, security review, regulatory conversations. 

- Becomes harder: fully hands-off outreach and transactions are not offered; this is intentional. 

## J.5 Traceability: where each point is implemented
|**D-001 point**|**Implemented in**|**Verified by**|
|---|---|---|
|1 Autonomous execution|Autonomous classes and duty catalogue (I.4.2);<br>levels A3 and A4 (II.6.3); playbook steps (VI.14)|Duty-level evaluation suites (VI.11)|
|2 Approval required|Platform floor capped at A2 (II.6.3); tool<br>approval classes (VI.9); approval workflow<br>(V.11); FR-10, NFR-15|D-001 policy test family (IX.2 item 3); CI<br>quality gate (VIII.5); production alert (X.7)|
|3 Permission-based autonomy|Per-Agent and per-duty permissions within the<br>floor (II.6.3); permission console; RBAC (V.2);<br>FR-11|Authorisation and policy tests; settings audit|
|4 Accountability|Audit log (V.7); Run trace (II.6.1); approval<br>records; revocation and stop (II.6.2, VII.6); FR-<br>12, FR-21|Replay tests; revocation and stop tests<br>(Appendix E)|
|5 Default policy|Fail-to-approval rule in the policy engine (II.6.3);<br>undeclared tools approval-required (II.10, VI.9);<br>FR-22|Default-to-approval tests (IX.2 item 4)|


## J.6 Validation
Measured by: zero approval-required Actions executed without a recorded approval (alerting threshold zero); approval rejection and correction rates; time-to-decision on approvals; share of Agent work completed autonomously within the autonomous classes; incident count. Reviewed at each phase gate and after any SEV1 or SEV2 incident. 

## J.7 Reversal plan
Any change to the approval-required classes or to the platform floor needs a new ADR that supersedes ADR0006, product-owner approval, a security review, an updated test suite, and notice to Organisations. Loosening the floor is a CONFIRMED-statement change under the handbook change process (XI.4). Tightening it may be done by the product owner at any time. 

Controlling engineering reference · Conceptual design: nothing described is claimed to be built
