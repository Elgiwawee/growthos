# Runbooks

- **Status:** Phase 1 draft. No production environment, on-call rota or incident tooling
  exists (D-003 deferred).
- **Audience:** The engineer operating the local prototype or a future staging
  environment.

| Runbook                | Use                                                                |
| ---------------------- | ------------------------------------------------------------------ |
| `incident-response.md` | Suspected tenant isolation, credential or audit-integrity incident |
| `local-recovery.md`    | Recovering the local database and test environment                 |

These runbooks describe the implemented foundation only. They do not imply monitoring,
paging, backups or disaster recovery that are not present.
