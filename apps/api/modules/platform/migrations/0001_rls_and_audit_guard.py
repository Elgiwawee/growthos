"""Row-level security, runtime role and audit immutability.

This is the database half of the Phase 1 isolation model (ADR-0004). It is deliberately
temporary pending D-005: a dedicated-database-per-tenant model can be introduced later
without changing the application contract.

The migration is a no-op on non-PostgreSQL vendors so the fast unit suite can run on
SQLite; the isolation suite is skipped rather than faked there.
"""

from __future__ import annotations

from django.db import migrations

RUNTIME_ROLE = "growthos_runtime"

# Tables with a direct organisation_id column.
ORG_SCOPED_TABLES = (
    "tenancy_workspaces",
    "identity_api_keys",
    "governance_audit_entries",
    "governance_autonomy_policies",
)

CURRENT_ORG = "NULLIF(current_setting('growthos.organisation_id', true), '')::uuid"
CURRENT_USER = "NULLIF(current_setting('growthos.user_id', true), '')::uuid"


def _policy_statements() -> list[str]:
    statements: list[str] = []
    for table in ORG_SCOPED_TABLES:
        statements += [
            f"DROP POLICY IF EXISTS tenant_isolation ON {table}",
            f"""
            CREATE POLICY tenant_isolation ON {table}
                FOR ALL
                USING (organisation_id = {CURRENT_ORG})
                WITH CHECK (organisation_id = {CURRENT_ORG})
            """,
        ]

    statements += [
        "DROP POLICY IF EXISTS tenant_organisations_select ON tenancy_organisations",
        """
        CREATE POLICY tenant_organisations_select ON tenancy_organisations
            FOR SELECT
            USING (
                id = NULLIF(current_setting('growthos.organisation_id', true), '')::uuid
                OR EXISTS (
                    SELECT 1 FROM tenancy_memberships m
                    WHERE m.organisation_id = tenancy_organisations.id
                      AND m.user_id = NULLIF(current_setting('growthos.user_id', true), '')::uuid
                )
            )
        """,
        "DROP POLICY IF EXISTS tenant_organisations_write ON tenancy_organisations",
        """
        CREATE POLICY tenant_organisations_write ON tenancy_organisations
            FOR ALL
            USING (id = NULLIF(current_setting('growthos.organisation_id', true), '')::uuid)
            WITH CHECK (id = NULLIF(current_setting('growthos.organisation_id', true), '')::uuid)
        """,
        # A user may always see their own membership rows (needed for organisation
        # discovery and switching); writes stay constrained to the active Organisation.
        "DROP POLICY IF EXISTS tenant_memberships_self_select ON tenancy_memberships",
        """
        CREATE POLICY tenant_memberships_self_select ON tenancy_memberships
            FOR SELECT
            USING (user_id = NULLIF(current_setting('growthos.user_id', true), '')::uuid)
        """,
        "DROP POLICY IF EXISTS tenant_memberships_write ON tenancy_memberships",
        """
        CREATE POLICY tenant_memberships_write ON tenancy_memberships
            FOR ALL
            USING (organisation_id = NULLIF(current_setting('growthos.organisation_id', true), '')::uuid)
            WITH CHECK (organisation_id = NULLIF(current_setting('growthos.organisation_id', true), '')::uuid)
        """,
    ]
    return statements


def apply_rls(apps, schema_editor) -> None:
    if schema_editor.connection.vendor != "postgresql":
        return
    with schema_editor.connection.cursor() as cursor:
        cursor.execute(
            f"""
            DO $$
            BEGIN
                IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = '{RUNTIME_ROLE}') THEN
                    CREATE ROLE {RUNTIME_ROLE} NOLOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE;
                END IF;
            END
            $$;
            """
        )
        for table in (*ORG_SCOPED_TABLES, "tenancy_organisations", "tenancy_memberships"):
            cursor.execute(f"ALTER TABLE {table} ENABLE ROW LEVEL SECURITY")
            cursor.execute(f"ALTER TABLE {table} FORCE ROW LEVEL SECURITY")
        for statement in _policy_statements():
            cursor.execute(statement)

        # The runtime role may only read and write row data; it cannot alter schema.
        cursor.execute(f"GRANT USAGE ON SCHEMA public TO {RUNTIME_ROLE}")
        cursor.execute(
            f"GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO {RUNTIME_ROLE}"
        )
        cursor.execute(f"GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO {RUNTIME_ROLE}")
        cursor.execute(f"GRANT {RUNTIME_ROLE} TO CURRENT_USER")

        # Audit trail is append-only at the database layer, not only in application code.
        cursor.execute(
            """
            CREATE OR REPLACE FUNCTION governance_audit_immutable()
            RETURNS trigger LANGUAGE plpgsql AS $$
            BEGIN
                RAISE EXCEPTION 'governance_audit_entries is append-only';
            END
            $$;
            """
        )
        cursor.execute(
            "DROP TRIGGER IF EXISTS governance_audit_no_update ON governance_audit_entries"
        )
        cursor.execute(
            """
            CREATE TRIGGER governance_audit_no_update
            BEFORE UPDATE OR DELETE ON governance_audit_entries
            FOR EACH ROW EXECUTE FUNCTION governance_audit_immutable()
            """
        )
        cursor.execute(
            "DROP TRIGGER IF EXISTS governance_audit_no_truncate ON governance_audit_entries"
        )
        cursor.execute(
            """
            CREATE TRIGGER governance_audit_no_truncate
            BEFORE TRUNCATE ON governance_audit_entries
            FOR EACH STATEMENT EXECUTE FUNCTION governance_audit_immutable()
            """
        )


def remove_rls(apps, schema_editor) -> None:
    if schema_editor.connection.vendor != "postgresql":
        return
    with schema_editor.connection.cursor() as cursor:
        cursor.execute(
            "DROP TRIGGER IF EXISTS governance_audit_no_update ON governance_audit_entries"
        )
        cursor.execute(
            "DROP TRIGGER IF EXISTS governance_audit_no_truncate ON governance_audit_entries"
        )
        cursor.execute("DROP FUNCTION IF EXISTS governance_audit_immutable()")
        for table in (*ORG_SCOPED_TABLES, "tenancy_organisations", "tenancy_memberships"):
            cursor.execute(f"DROP POLICY IF EXISTS tenant_isolation ON {table}")
            cursor.execute(f"ALTER TABLE {table} NO FORCE ROW LEVEL SECURITY")
            cursor.execute(f"ALTER TABLE {table} DISABLE ROW LEVEL SECURITY")
        cursor.execute("DROP POLICY IF EXISTS tenant_organisations_select ON tenancy_organisations")
        cursor.execute("DROP POLICY IF EXISTS tenant_organisations_write ON tenancy_organisations")
        cursor.execute(
            "DROP POLICY IF EXISTS tenant_memberships_self_select ON tenancy_memberships"
        )
        cursor.execute("DROP POLICY IF EXISTS tenant_memberships_write ON tenancy_memberships")


class Migration(migrations.Migration):
    dependencies = [
        ("tenancy", "0001_initial"),
        ("identity", "0002_initial"),
        ("governance", "0002_initial"),
    ]

    operations = [
        migrations.RunPython(apply_rls, remove_rls),
    ]
