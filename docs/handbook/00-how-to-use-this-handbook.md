<!--
Status: CONFIRMED source text (converted from the controlling PDF).
Owner: GrowthOS AI product owner / technical lead.
Source: GrowthOS AI Master Engineering Handbook v1.0, 30 November 2026.
Change control: do not edit content without product-owner approval (Part XI).
-->

# 0. How to use this handbook

This handbook turns the GrowthOS AI proposal into an implementation-ready reference. It is documentation only: no application code is written at this stage. It is the controlling engineering reference for the project and a living document; every change goes through the change process in Part XI. 

## 0.1 Status labels
Every statement in this handbook carries one of these statuses, so that what is known is never confused with what is proposed. 

|**Label**|**Meaning**|
|---|---|
|CONFIRMED|Stated in the proposal or by the product owner. Changing it needs owner approval.|
|RECOMMENDED|An architectural recommendation made by this handbook. Reversible through an Architecture<br>Decision Record (ADR).|
|ASSUMPTION|A working assumption that must be validated in discovery.|
|OPEN|A decision that is needed and has not been made. Tracked as D-nnn in Appendix A.|
|REPORTED|A technical initiative attributed to a public profile, not independently verified.|
|FUTURE|A long-term possibility, outside the first release.|


## 0.2 Approved decision D-001: agent autonomy and human approval policy
**Status: APPROVED by the product owner on 30 November 2026 (CONFIRMED).** The full decision record is in Appendix J. Where any other statement in this handbook conflicts with D-001, D-001 prevails. 

GrowthOS AI operates with controlled autonomy using a risk-based permission model. 

1. **Autonomous execution.** The Agent may independently research, analyse information, organise tasks, prepare reports, generate recommendations, monitor workflows and draft communications. 

2. **Approval required.** The Agent must obtain explicit human approval before sending external communications, contacting third parties, modifying consequential business records, making purchases, initiating payments, changing permissions, or executing other sensitive or irreversible actions. 

3. **Permission-based autonomy.** Users and organisations can configure the Agent's permissions within the platform's security and governance policies. 

4. **Accountability.** All significant Agent activities are auditable, with execution logs, approval records and action history, and with the ability to revoke permissions or stop execution. 

5. **Default policy.** When the risk or permission level is unclear, the Agent requests human approval rather than proceeding independently. 

How the rest of this handbook applies D-001: 

- The product is **agent-first** : a persistent digital PA/VA with goals, memory, tools, schedules and proactive behaviour, not a chat window and not a dashboard. It handles the duties in the catalogue in section I.4.2 on its own up to the limits of D- 001. 

- Point 1 defines the **autonomous classes** (read, analyse, organise, prepare, recommend, monitor, draft). Point 2 defines the **approval-required classes** . The approval-required classes are a platform-wide floor: no tenant, user or model output can lower them. 

- Point 3 means organisations can lower autonomy, or enable autonomy within the autonomous classes, per duty and per Agent. They cannot remove approval from an approval-required class. 

- Point 4 is implemented by the audit log (V.7), the Run trace (II.6), the approval records (V.11), permission revocation and the per-Agent and per-Organisation kill switch (II.6.2). 

- Point 5 is implemented as a fail-to-approval rule in the policy engine (II.6.3): an Action with an unknown risk class, an unmapped tool, a missing permission, or an ambiguous classification is treated as approval-required. 

Controlling engineering reference · Conceptual design: nothing described is claimed to be built 


- This resolves the earlier tension between the proposal's controlled autonomy (Recommend, Assist, Execute) and the owner directive that the AI works autonomously and handles anything related to business growth like a PA/VA: the AI works autonomously inside the autonomous classes, and people approve everything outside them. 

## 0.3 Terminology (used consistently throughout)
|**Term**|**Definition**|
|---|---|
|Organisation (Tenant)|The customer entity. The unit of data isolation, billing and policy.|
|Workspace|A working area inside an Organisation (for example one client engagement).|
|Principal|The person (or role) on whose behalf the Agent works.|
|Agent|A configured AI worker (for example Growth Agent) with a role, skills, memory and<br>an autonomy policy.|
|Skill|A reusable capability package (prompts, tools, rules, evaluation set), for example<br>lead qualification.|
|Tool|A single callable operation with a typed schema, for example send_email or<br>create_task.|
|Connector|An authenticated adapter to an external system, exposing tools and events.|
|Playbook|A defined multi-step workflow an Agent can run, such as the Growth-Gap<br>Diagnostic.|
|Run|One execution of an Agent or Playbook, fully traced.|
|Action|A proposed or executed side effect of a Run.|
|Approval|A recorded explicit human decision on an Action.|
|Approval-required class|A category of Action that always needs explicit human approval under D-001.|
|Autonomy Level|A0 to A4, defined in section II.6.3.|
|Knowledge Source|Documents or data an Organisation has approved for retrieval.|

Controlling engineering reference · Conceptual design: nothing described is claimed to be built
