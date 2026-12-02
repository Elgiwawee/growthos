# API contract

`openapi.yaml` is generated from the Django/DRF implementation with drf-spectacular and
validated during generation and in CI. It is the source of truth for the Phase 1 HTTP
surface.

Regenerate:

```bash
npm run openapi
```

The command runs with `--validate` and must finish with zero warnings and zero errors.
Do not hand-edit the YAML; change the serializer or `extend_schema` annotation instead.

## Surface

| Method   | Path                           | Auth        | Purpose                                |
| -------- | ------------------------------ | ----------- | -------------------------------------- |
| GET      | `/v1/auth/csrf`                | none        | Fetch CSRF token and cookie            |
| POST     | `/v1/auth/register`            | none        | Create user + first Organisation       |
| POST     | `/v1/auth/login`               | none        | Start a session                        |
| POST     | `/v1/auth/logout`              | session     | Revoke session                         |
| GET      | `/v1/auth/me`                  | session/key | Current user and memberships           |
| POST     | `/v1/auth/active-organisation` | session/key | Select a verified Organisation         |
| GET/POST | `/v1/organisations`            | session/key | List memberships / create Organisation |
| GET/POST | `/v1/workspaces`               | session/key | Tenant-scoped workspaces               |
| GET      | `/v1/audit-events`             | org admin   | Append-only audit trail                |

Health probes (`/healthz`, `/readyz`) are intentionally outside `/v1` and are not part of
the public API contract.

Authentication is either a session cookie with CSRF on unsafe methods, or a scoped
`Authorization: Bearer gos_...` API key. The active Organisation is resolved server-side
and verified against membership; a forged or stale value returns 403.
