"""D-001 policy engine tests. Deterministic: no database, no model, no network."""

from __future__ import annotations

import pytest

from modules.governance.policy import (
    PLATFORM_CEILINGS,
    ActionClass,
    AutonomyLevel,
    PolicyInput,
    PolicyOutcome,
    RiskClass,
    evaluate_action,
)

pytestmark = pytest.mark.policy


def policy(**overrides: object) -> PolicyInput:
    base: dict[str, object] = {
        "duty": "prospect_research",
        "action_class": ActionClass.READ,
        "risk_class": RiskClass.LOW,
    }
    base.update(overrides)
    return PolicyInput(**base)  # type: ignore[arg-type]


def test_read_only_research_is_allowed_within_ceiling():
    decision = evaluate_action(policy())
    assert decision.outcome is PolicyOutcome.ALLOW
    # The tenant default is deliberately conservative: reading is allowed, but the
    # effective dial does not jump to the platform ceiling until the tenant raises it.
    assert decision.effective_level == AutonomyLevel.A2


def test_tenant_cannot_exceed_platform_ceiling():
    decision = evaluate_action(
        policy(
            duty="draft_replies",
            action_class=ActionClass.DRAFT_COMMUNICATION,
            tenant_level=AutonomyLevel.A4,
        )
    )
    assert decision.platform_ceiling == AutonomyLevel.A2
    assert decision.effective_level == AutonomyLevel.A2


def test_risk_class_lowers_effective_autonomy():
    decision = evaluate_action(policy(risk_class=RiskClass.CRITICAL))
    assert decision.effective_level == AutonomyLevel.A1


def test_external_communication_always_requires_approval():
    decision = evaluate_action(
        policy(
            duty="external_messaging",
            action_class=ActionClass.EXTERNAL_COMMUNICATION,
            tenant_level=AutonomyLevel.A4,
            agent_level=AutonomyLevel.A4,
        )
    )
    assert decision.outcome is PolicyOutcome.REQUIRE_APPROVAL
    assert decision.approval_required is True


@pytest.mark.parametrize(
    "action_class",
    [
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
    ],
)
def test_approval_required_classes_cannot_be_lowered(action_class):
    decision = evaluate_action(
        policy(
            duty="growth_gap_diagnostic",
            action_class=action_class,
            tenant_level=AutonomyLevel.A4,
            agent_level=AutonomyLevel.A4,
        )
    )
    assert decision.outcome is PolicyOutcome.REQUIRE_APPROVAL


def test_unknown_duty_fails_to_approval():
    decision = evaluate_action(policy(duty="not_a_real_duty"))
    assert decision.outcome is PolicyOutcome.REQUIRE_APPROVAL
    assert decision.platform_ceiling is None


def test_unknown_tool_fails_to_approval():
    decision = evaluate_action(policy(known_tool=False))
    assert decision.outcome is PolicyOutcome.REQUIRE_APPROVAL


def test_ambiguity_fails_to_approval():
    decision = evaluate_action(policy(ambiguous=True))
    assert decision.outcome is PolicyOutcome.REQUIRE_APPROVAL


def test_kill_switch_blocks_rather_than_approves():
    decision = evaluate_action(policy(kill_switch=True))
    assert decision.outcome is PolicyOutcome.BLOCK
    assert decision.blocked is True
    assert decision.approval_required is False


def test_internal_task_needs_a3_and_defaults_stop_at_a2():
    decision = evaluate_action(
        policy(duty="calendar_scheduling", action_class=ActionClass.INTERNAL_TASK)
    )
    assert decision.outcome is PolicyOutcome.REQUIRE_APPROVAL
    assert decision.effective_level == AutonomyLevel.A2


def test_internal_task_allowed_when_tenant_selects_a3():
    decision = evaluate_action(
        policy(
            duty="calendar_scheduling",
            action_class=ActionClass.INTERNAL_TASK,
            tenant_level=AutonomyLevel.A3,
        )
    )
    assert decision.outcome is PolicyOutcome.ALLOW


def test_drafting_is_prepared_but_never_sent():
    decision = evaluate_action(
        policy(
            duty="draft_replies",
            action_class=ActionClass.DRAFT_COMMUNICATION,
            tenant_level=AutonomyLevel.A2,
        )
    )
    assert decision.outcome is PolicyOutcome.ALLOW
    send = evaluate_action(
        policy(
            duty="draft_replies",
            action_class=ActionClass.EXTERNAL_COMMUNICATION,
            tenant_level=AutonomyLevel.A4,
        )
    )
    assert send.outcome is PolicyOutcome.REQUIRE_APPROVAL


def test_every_catalogue_duty_has_a_ceiling_at_or_below_a_4():
    assert PLATFORM_CEILINGS
    assert all(0 <= int(level) <= 4 for level in PLATFORM_CEILINGS.values())
