"""Deterministic D-001 policy engine.

This module is pure code. No model output, prompt text or tenant-supplied string can
change a ceiling or an approval-required class. The Approval inbox and Run trace that
persist these decisions belong to Phase 2; the decision function is implemented and
tested now because D-001 is binding.
"""

from __future__ import annotations

from dataclasses import dataclass
from enum import IntEnum, StrEnum


class AutonomyLevel(IntEnum):
    A0 = 0  # Observe
    A1 = 1  # Recommend
    A2 = 2  # Prepare (human approves before send/change)
    A3 = 3  # Act within limits (reversible internal/low-risk)
    A4 = 4  # Autonomous work (read-only and internal follow-through)


class RiskClass(StrEnum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    CRITICAL = "critical"


class ActionClass(StrEnum):
    READ = "read"
    ANALYSE = "analyse"
    DRAFT_COMMUNICATION = "draft_communication"
    INTERNAL_TASK = "internal_task"
    INTERNAL_FOLLOW_THROUGH = "internal_follow_through"
    EXTERNAL_COMMUNICATION = "external_communication"
    THIRD_PARTY_CONTACT = "third_party_contact"
    CONSEQUENTIAL_RECORD = "consequential_record"
    PURCHASE = "purchase"
    PAYMENT = "payment"
    PERMISSION_CHANGE = "permission_change"
    CONTRACT = "contract"
    BULK_MESSAGING = "bulk_messaging"
    PUBLICATION = "publication"
    DELETION = "deletion"
    LEGAL = "legal"
    UNKNOWN = "unknown"


class PolicyOutcome(StrEnum):
    ALLOW = "allow"
    REQUIRE_APPROVAL = "require_approval"
    BLOCK = "block"


# Minimum autonomy at which an Action class may execute without a human decision.
# Approval-required classes are separate and always need a recorded human decision.
MINIMUM_LEVEL: dict[ActionClass, AutonomyLevel] = {
    ActionClass.READ: AutonomyLevel.A0,
    ActionClass.ANALYSE: AutonomyLevel.A0,
    ActionClass.DRAFT_COMMUNICATION: AutonomyLevel.A2,
    ActionClass.INTERNAL_TASK: AutonomyLevel.A3,
    ActionClass.INTERNAL_FOLLOW_THROUGH: AutonomyLevel.A3,
}

APPROVAL_REQUIRED_CLASSES: frozenset[ActionClass] = frozenset(
    {
        ActionClass.EXTERNAL_COMMUNICATION,
        ActionClass.THIRD_PARTY_CONTACT,
        ActionClass.CONSEQUENTIAL_RECORD,
        ActionClass.PURCHASE,
        ActionClass.PAYMENT,
        ActionClass.PERMISSION_CHANGE,
        ActionClass.CONTRACT,
        ActionClass.BULK_MESSAGING,
        ActionClass.PUBLICATION,
        ActionClass.DELETION,
        ActionClass.LEGAL,
        ActionClass.UNKNOWN,
    }
)

# Platform ceilings for the Handbook's duty catalogue (I.4.2). These are code-level
# ceilings: tenants may lower them, never raise them.
PLATFORM_CEILINGS: dict[str, AutonomyLevel] = {
    "inbox_triage": AutonomyLevel.A3,
    "draft_replies": AutonomyLevel.A2,
    "calendar_scheduling": AutonomyLevel.A3,
    "meeting_preparation": AutonomyLevel.A4,
    "prospect_research": AutonomyLevel.A4,
    "opportunity_qualification": AutonomyLevel.A4,
    "follow_up_reminders": AutonomyLevel.A3,
    "crm_hygiene": AutonomyLevel.A3,
    "document_extraction": AutonomyLevel.A3,
    "reporting_briefs": AutonomyLevel.A4,
    "growth_gap_diagnostic": AutonomyLevel.A2,
    "external_messaging": AutonomyLevel.A1,
    "spending": AutonomyLevel.A1,
    "access_change": AutonomyLevel.A1,
    "contracts": AutonomyLevel.A1,
}

RISK_CEILING: dict[RiskClass, AutonomyLevel] = {
    RiskClass.LOW: AutonomyLevel.A4,
    RiskClass.MEDIUM: AutonomyLevel.A3,
    RiskClass.HIGH: AutonomyLevel.A2,
    RiskClass.CRITICAL: AutonomyLevel.A1,
}


@dataclass(frozen=True)
class PolicyInput:
    duty: str
    action_class: ActionClass
    risk_class: RiskClass
    tenant_level: AutonomyLevel | None = None
    agent_level: AutonomyLevel | None = None
    known_tool: bool = True
    ambiguous: bool = False
    kill_switch: bool = False


@dataclass(frozen=True)
class PolicyDecision:
    outcome: PolicyOutcome
    effective_level: AutonomyLevel | None
    platform_ceiling: AutonomyLevel | None
    reason: str
    approval_required: bool

    @property
    def allowed(self) -> bool:
        return self.outcome is PolicyOutcome.ALLOW

    @property
    def blocked(self) -> bool:
        return self.outcome is PolicyOutcome.BLOCK


# Conservative defaults until a tenant has deliberately configured a duty and the
# Agent's measured performance justifies more. A2 permits preparation but never an
# external send or a consequential change.
DEFAULT_TENANT_LEVEL = AutonomyLevel.A2
# An Agent with no measured, configured level imposes no additional clamp; the tenant
# selection and the platform ceiling still apply.
DEFAULT_AGENT_LEVEL = AutonomyLevel.A4


def evaluate_action(policy: PolicyInput) -> PolicyDecision:
    if policy.kill_switch:
        return PolicyDecision(
            outcome=PolicyOutcome.BLOCK,
            effective_level=None,
            platform_ceiling=PLATFORM_CEILINGS.get(policy.duty),
            reason="The Agent or Organisation kill switch is active.",
            approval_required=False,
        )

    ceiling = PLATFORM_CEILINGS.get(policy.duty)
    if ceiling is None:
        return PolicyDecision(
            outcome=PolicyOutcome.REQUIRE_APPROVAL,
            effective_level=None,
            platform_ceiling=None,
            reason="The duty is not in the approved catalogue.",
            approval_required=True,
        )

    tenant = policy.tenant_level if policy.tenant_level is not None else DEFAULT_TENANT_LEVEL
    agent = policy.agent_level if policy.agent_level is not None else DEFAULT_AGENT_LEVEL
    risk_cap = RISK_CEILING[policy.risk_class]
    effective = min(ceiling, tenant, agent, risk_cap)

    if not policy.known_tool:
        return PolicyDecision(
            outcome=PolicyOutcome.REQUIRE_APPROVAL,
            effective_level=effective,
            platform_ceiling=ceiling,
            reason="The tool is not registered with a risk class and schema.",
            approval_required=True,
        )

    if policy.ambiguous:
        return PolicyDecision(
            outcome=PolicyOutcome.REQUIRE_APPROVAL,
            effective_level=effective,
            platform_ceiling=ceiling,
            reason="The risk or permission classification is ambiguous (fail to approval).",
            approval_required=True,
        )

    if policy.action_class in APPROVAL_REQUIRED_CLASSES:
        return PolicyDecision(
            outcome=PolicyOutcome.REQUIRE_APPROVAL,
            effective_level=effective,
            platform_ceiling=ceiling,
            reason=(
                f"{policy.action_class.value} is an approval-required class under D-001. "
                "No tenant, Agent or model output can lower it."
            ),
            approval_required=True,
        )

    required = MINIMUM_LEVEL.get(policy.action_class)
    if required is None:
        return PolicyDecision(
            outcome=PolicyOutcome.REQUIRE_APPROVAL,
            effective_level=effective,
            platform_ceiling=ceiling,
            reason="Unknown Action class; fail to approval.",
            approval_required=True,
        )

    if effective < required:
        return PolicyDecision(
            outcome=PolicyOutcome.REQUIRE_APPROVAL,
            effective_level=effective,
            platform_ceiling=ceiling,
            reason=(
                f"Effective autonomy A{int(effective)} is below the A{int(required)} "
                f"required for {policy.action_class.value}."
            ),
            approval_required=True,
        )

    return PolicyDecision(
        outcome=PolicyOutcome.ALLOW,
        effective_level=effective,
        platform_ceiling=ceiling,
        reason=(
            f"Within the platform ceiling and the effective autonomy A{int(effective)} "
            f"for {policy.duty}."
        ),
        approval_required=False,
    )
