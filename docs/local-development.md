# Local development

This is the supported Phase 1 local setup. Nothing here creates cloud resources or a
public deployment (D-003).

## Prerequisites

- Node.js 20.11+ and npm 10+ (verified with Node 20.20.2 / npm 10.8.2)
- Python 3.12
- PostgreSQL 16 with `pgvector` for the full API path
- Redis 7 for Celery (optional for the foundation endpoints)
- Docker Desktop is optional; see “Without Docker” below

## First run

```bash
cp .env.example .env
npm run setup
```

`npm run setup` installs the npm workspaces, creates `.venv`, installs
`apps/api/requirements-dev.txt`, and creates the local `.env` if it is missing. Replace
every placeholder in `.env`; the API refuses to start with a missing or short secret.

Generate two independent secrets, for example:

```bash
python -c "import secrets; print(secrets.token_urlsafe(48))"
```

Use one value for `GROWTHOS_SECRET_KEY` and a different value for
`GROWTHOS_AUDIT_HASH_KEY`.

## Database and services

With Docker available:

```bash
docker compose up -d db redis
npm run migrate
```

Without Docker: install PostgreSQL 16 and the `vector` extension, create a database, then
set `GROWTHOS_DB_URL`. The API does not run migrations automatically.

```bash
npm run migrate
```

## Run the applications

```bash
npm run dev
```

| Process        | URL                   | Notes                                       |
| -------------- | --------------------- | ------------------------------------------- |
| API            | http://localhost:8000 | Django development server                   |
| Foundation web | http://localhost:5173 | Session console for the real foundation API |
| Landing        | http://localhost:5174 | Static marketing prototype; no API calls    |

Individual processes: `npm run dev:api`, `npm run dev:web`, `npm run dev:landing`.

## Embedded PostgreSQL tests (no Docker)

The development machine used for this prototype could not start the Docker daemon
(missing WSL2 kernel). A real PostgreSQL 16 instance is available for local integration
tests through the optional `pgserver` package:

```bash
.venv/Scripts/python -m pip install -r apps/api/requirements-local-pg.txt
npm run test:postgres
```

The runner creates a temporary cluster, creates `growthos_test`, runs migrations and the
full pytest suite, then stops the server. It is a local testing aid only; CI uses the
`pgvector/pgvector:pg16` service image.

Notes:

- The bundled PostgreSQL build has no timezone database. The runner sets
  `GROWTHOS_DB_TIME_ZONE=GMT`; keep that value for the embedded path.
- Data directory defaults to the system temporary directory (`growthos_pg`). Override
  with `GROWTHOS_PGDATA` if needed.
- SQLite is the default for unit tests. RLS, audit-trigger and isolation tests are
  skipped, never faked, when the vendor is not PostgreSQL.

## Environment variables

All variables are validated at process start. See `.env.example` for the full list.

| Variable                        | Purpose                                                                 |
| ------------------------------- | ----------------------------------------------------------------------- |
| `GROWTHOS_ENV`                  | `local`, `test`, `staging` or `production`                              |
| `GROWTHOS_SECRET_KEY`           | Django secret, 32+ characters                                           |
| `GROWTHOS_AUDIT_HASH_KEY`       | HMAC key for the audit chain, 32+ characters, different from the secret |
| `GROWTHOS_DB_URL`               | PostgreSQL URL; `sqlite://:memory:` only for the test settings          |
| `GROWTHOS_REDIS_URL`            | Celery broker/result backend                                            |
| `GROWTHOS_ALLOWED_HOSTS`        | Comma-separated host allowlist                                          |
| `GROWTHOS_CORS_ALLOWED_ORIGINS` | Local frontend origins                                                  |
| `GROWTHOS_CSRF_TRUSTED_ORIGINS` | Trusted origins for unsafe requests                                     |
| `VITE_API_BASE_URL`             | API base used by `apps/web`                                             |

Never commit `.env`. `.env.example` contains placeholders only.

## Common commands

```bash
npm run quality          # boundaries, lint, types, tests, builds
npm run test:postgres    # full suite on embedded PostgreSQL
npm run test:isolation   # cross-tenant and RLS suite
npm run test:policy      # D-001 ceiling and fail-to-approval tests
npm run openapi          # regenerate + validate packages/api-contract/openapi.yaml
npm run brand            # regenerate PNGs from the SVG brand sources
npm run screenshots      # requires Playwright (not installed by default)
```

## Troubleshooting

- **API exits at startup with a validation error** — a required secret is missing or
  shorter than 32 characters. Check `.env`, then restart.
- **“could not connect to server”** — the database is not running, or `GROWTHOS_DB_URL`
  points at the wrong port.
- **RLS tests skipped** — the test database is SQLite. Set `GROWTHOS_DB_URL` to
  PostgreSQL or run `npm run test:postgres`.
- **Docker daemon will not start on Windows** — enable WSL2 or use a native PostgreSQL
  install and the embedded test path above. This is an environment issue, not an
  application workaround.
- **Landing demos do not animate** — check `prefers-reduced-motion`, WebGL support and
  the browser console. A static poster is the intended fallback, not an error.
