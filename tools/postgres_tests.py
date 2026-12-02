"""Run the PostgreSQL-only suites against an embedded server.

Local Docker is unavailable on the development machine used for this prototype, so this
script provides a real PostgreSQL 16 instance (bundled by the `pgserver` package) rather
than substituting SQLite. CI uses the pgvector/pgvector:pg16 service image instead.

Usage:
    npm run test:postgres

Requires: pip install -r apps/api/requirements-local-pg.txt
"""

from __future__ import annotations

import os
import subprocess
import sys
import tempfile
from pathlib import Path
from urllib.parse import urlsplit, urlunsplit

ROOT = Path(__file__).resolve().parents[1]
API = ROOT / "apps" / "api"


def main() -> int:
    try:
        import pgserver
    except ImportError:
        print(
            "pgserver is not installed. Run:\n"
            "  .venv/Scripts/python -m pip install -r apps/api/requirements-local-pg.txt",
            file=sys.stderr,
        )
        return 2

    data_dir = Path(os.environ.get("GROWTHOS_PGDATA", Path(tempfile.gettempdir()) / "growthos_pg"))
    data_dir.mkdir(parents=True, exist_ok=True)
    server = pgserver.get_server(data_dir, cleanup_mode="stop")
    try:
        server.psql("DROP DATABASE IF EXISTS growthos_test")
        server.psql("CREATE DATABASE growthos_test")
        parts = urlsplit(server.get_uri())
        db_url = urlunsplit(parts._replace(path="/growthos_test"))
        env = {
            **os.environ,
            "GROWTHOS_DB_URL": db_url,
            "GROWTHOS_DB_TIME_ZONE": os.environ.get("GROWTHOS_DB_TIME_ZONE", "GMT"),
            "GROWTHOS_ENV": "test",
        }
        args = [sys.executable, "-m", "pytest", "-q", *sys.argv[1:]]
        return subprocess.run(args, cwd=API, env=env, check=False).returncode
    finally:
        server.cleanup()


if __name__ == "__main__":
    raise SystemExit(main())
