# Incident response (Phase 1 draft)

- **Status:** Draft. There is no production environment and no on-call rotation.
- **Scope:** Local development and any future staging deployment of the foundation.

## 1. Declare and contain

1. Record the time, reporter and observed behaviour.
2. If tenant isolation, credentials or audit integrity may be involved, stop the affected
   process. For the local API, stop the runserver or Compose service.
3. Preserve evidence before changing state: copy logs, the database volume and the
   relevant audit rows. Do not edit or delete audit entries; the database rejects it.

## 2. Triage

| Signal                                          | First check                                                                     |
| ----------------------------------------------- | ------------------------------------------------------------------------------- |
| A response contains another Organisation's data | Request id, `organisation_id`, membership, RLS session variables                |
| Audit entry missing or hash mismatch            | `previous_hash`/`entry_hash`, sequence gap, database triggers present           |
| Unexpected API key use                          | Key prefix, scope, `last_used_at`, owner                                        |
| Login or CSRF failure                           | Cookie flags, trusted origins, allowed hosts, clock skew                        |
| Secret suspected leaked                         | Rotate `GROWTHOS_SECRET_KEY` and `GROWTHOS_AUDIT_HASH_KEY`; invalidate sessions |

## 3. Eradicate and recover

- Revoke the affected sessions or API keys through the service layer.
- Fix the defect, add a regression test in the isolation, audit or D-001 suite, and run
  the PostgreSQL path (`npm run test:postgres`).
- If the audit HMAC key was exposed, treat existing hashes as untrusted. Rotation and
  re-anchoring are not implemented; escalate as an architecture change.
- Rebuild and re-run the full quality gate before restoring service.

## 4. Communicate

No external communication channel or legal contact is defined (D-006 and D-010 are
**OPEN**). Do not invent a breach notification or public statement. Escalate to the
product owner and technical lead named in `CODEOWNERS`.

## 5. Post-incident

Complete `docs/templates/postmortem.md`. Add an ADR if the fix changes isolation,
authentication, audit or deployment. Update the threat model and tests.

## Known gaps

- No monitoring, alerting, paging or centralised logs.
- No backup/restore that has been drilled.
- No forensic tooling beyond the database and application logs.
- No defined retention or legal notification process (D-006).
