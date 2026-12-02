## What changed

<!-- One paragraph. Link the issue or milestone. -->

## Why

<!-- User outcome and requirement IDs (FR/NFR). -->

## How it was tested

- [ ] Unit / integration
- [ ] Tenant isolation (if a data path changed)
- [ ] D-001 policy (if autonomy, tools or approvals changed)
- [ ] Accessibility / responsive (if UI changed)

Commands run:

```text

```

## Risk and rollback

<!-- Data, security, AI behaviour, cost or operational risk. Rollback or feature flag. -->

## Checklist

- [ ] I read the controlling Handbook section and did not change CONFIRMED meaning.
- [ ] No OPEN decision (D-002 to D-012) was silently resolved.
- [ ] No secret, credential, personal data or real customer content is included.
- [ ] Tenant scoping and service-layer permission checks are present.
- [ ] OpenAPI contract and documentation are updated.
- [ ] An ADR is added/superseded if an architectural decision was made.
- [ ] Simulated capabilities are labelled as illustrative.
- [ ] Rollback or forward-fix plan is recorded.
