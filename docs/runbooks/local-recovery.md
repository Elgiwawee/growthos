# Local recovery

- **Status:** Phase 1 local procedure only.

## Rebuild the Python environment

```bash
rm -rf .venv
npm run setup
```

## Reset the local database

Only for a disposable local database. This destroys all local data, including audit
entries, and is never a production procedure.

```bash
docker compose down -v
docker compose up -d db redis
npm run migrate
```

Without Docker, drop and recreate the database configured by `GROWTHOS_DB_URL`, then run
`npm run migrate`.

## Embedded PostgreSQL test cluster

The runner creates and removes its own cluster. If a previous run left a stale data
directory, stop the process and delete the directory named by `GROWTHOS_PGDATA` (default
`growthos_pg` under the system temporary directory), then re-run:

```bash
npm run test:postgres
```

## Regenerate the OpenAPI contract

```bash
npm run openapi
```

If generation fails, fix the serializer or `extend_schema` annotation. Do not hand-edit
`packages/api-contract/openapi.yaml`.
