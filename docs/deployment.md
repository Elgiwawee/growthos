# Deployment

- **Status:** Local/container assets only. No cloud deployment is performed.
- **Blocking decision:** D-003 (primary cloud and runtime) is **OPEN**.
- **Related ADRs:** 0008 (cloud deferred), 0004 (RLS temporary), 0009 (sessions/keys)

## What exists

| Asset                             | Purpose                                                     |
| --------------------------------- | ----------------------------------------------------------- |
| `infra/docker/api.Dockerfile`     | Multi-stage Python 3.12 image running the Django API        |
| `infra/docker/landing.Dockerfile` | Static landing build served by Nginx                        |
| `infra/docker/web.Dockerfile`     | Foundation web build served by Nginx                        |
| `infra/docker/nginx.conf`         | Static serving, SPA fallback and security headers           |
| `docker-compose.yml`              | Local PostgreSQL 16 + pgvector, Redis, API, web and landing |
| `.github/workflows/images.yml`    | Builds images without pushing to a registry                 |

## What does not exist

- No Terraform apply, cloud account, state backend, DNS record, TLS certificate or
  staging/production URL.
- No container registry publication, signing or SBOM attestation.
- No managed database, secret manager, object storage, queue or observability backend.
- No backup, restore or disaster-recovery runbook validated against a real environment.

D-003 must be resolved and an ADR accepted before any of the above is added. The
`infra/terraform/` directory is intentionally empty apart from a README.

## Local container path

```bash
cp .env.example .env
# fill in the two secrets and database password
docker compose up --build
```

Expected local endpoints (when the daemon works):

| Service        | URL                   |
| -------------- | --------------------- |
| Landing        | http://localhost:8080 |
| Foundation web | http://localhost:8081 |
| API            | http://localhost:8000 |
| PostgreSQL     | localhost:5432        |
| Redis          | localhost:6379        |

This path is documented but was **not executed** on the development machine because the
Docker daemon could not start (missing WSL2 kernel). Treat it as unverified until CI image
builds and a machine with a working daemon confirm it.

## Production prerequisites (not satisfied)

Before a real deployment, at minimum:

1. Resolve D-003, D-005, D-006, D-008 and D-010; accept ADRs for cloud, isolation,
   data protection, model providers and brand.
2. Replace the shared-schema decision if D-005 requires dedicated databases.
3. Add managed PostgreSQL with pgvector, Redis, object storage and a secret manager.
4. Configure TLS, HSTS, secure cookies, trusted origins and a real host allowlist.
5. Add structured logs, metrics, traces, alerting, backups and a tested restore drill.
6. Complete a DPIA, retention policy and data-processing agreements.
7. Commission an independent security review and penetration test.
