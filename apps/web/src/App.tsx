import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { ApiError, api, type AuditEvent, type MeResponse, type Workspace } from './api';

type Phase = 'loading' | 'anonymous' | 'authenticated' | 'offline';

function Logo() {
  return (
    <span className="brand" aria-label="GrowthOS AI">
      <svg width="30" height="30" viewBox="0 0 64 64" aria-hidden="true">
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <circle
            cx="32"
            cy="32"
            r="21.5"
            stroke="#b4ede7"
            strokeWidth="5"
            strokeDasharray="99 36"
            transform="rotate(-55 32 32)"
          />
          <path d="M20.5 41.5 L32.5 29.5 L39 36 L47 26.5" stroke="#14b5a5" strokeWidth="5" />
        </g>
        <circle cx="47" cy="26.5" r="4.4" fill="#b4ede7" />
        <circle cx="20.5" cy="41.5" r="3" fill="#14b5a5" />
      </svg>
      Growth<span>OS</span>
      <span className="chip" style={{ marginLeft: 6 }}>
        AI
      </span>
    </span>
  );
}

function AuthPanel({ onAuthenticated }: { onAuthenticated: () => void }) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError(null);
    try {
      if (mode === 'login') {
        await api.login(String(form.get('email')), String(form.get('password')));
      } else {
        await api.register({
          email: String(form.get('email')),
          password: String(form.get('password')),
          full_name: String(form.get('full_name')),
          organisation_name: String(form.get('organisation_name')),
        });
      }
      onAuthenticated();
    } catch (caught) {
      if (caught instanceof ApiError) setError(caught.message);
      else setError('The API could not be reached. Is it running on port 8000?');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="card" style={{ maxWidth: 560 }}>
      <div className="tabs" role="tablist" aria-label="Account action">
        <button
          role="tab"
          aria-selected={mode === 'login'}
          className="tab"
          onClick={() => setMode('login')}
          type="button"
        >
          Sign in
        </button>
        <button
          role="tab"
          aria-selected={mode === 'register'}
          className="tab"
          onClick={() => setMode('register')}
          type="button"
        >
          Create organisation
        </button>
      </div>

      <form className="form" onSubmit={submit}>
        {mode === 'register' && (
          <>
            <div>
              <label htmlFor="full_name">Your name</label>
              <input id="full_name" name="full_name" autoComplete="name" required minLength={2} />
            </div>
            <div>
              <label htmlFor="organisation_name">Organisation name</label>
              <input
                id="organisation_name"
                name="organisation_name"
                required
                minLength={2}
                maxLength={200}
              />
            </div>
          </>
        )}
        <div>
          <label htmlFor="email">Email</label>
          <input id="email" name="email" type="email" autoComplete="email" required />
        </div>
        <div>
          <label htmlFor="password">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            required
            minLength={12}
          />
          {mode === 'register' && (
            <p className="muted" style={{ marginTop: 6 }}>
              At least 12 characters. Checked against common-password and similarity rules.
            </p>
          )}
        </div>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <button className="btn btn-primary" type="submit" disabled={busy}>
          {busy ? 'Working…' : mode === 'login' ? 'Sign in' : 'Create account and organisation'}
        </button>
      </form>
    </div>
  );
}

function Console({ me, onSignedOut }: { me: MeResponse; onSignedOut: () => void }) {
  const [workspaces, setWorkspaces] = useState<Workspace[] | null>(null);
  const [audit, setAudit] = useState<AuditEvent[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const active = me.memberships.find(
    (membership) => membership.organisation.id === me.active_organisation_id,
  );

  const load = useCallback(async () => {
    setError(null);
    try {
      const [workspaceResult, auditResult] = await Promise.all([api.workspaces(), api.audit()]);
      setWorkspaces(workspaceResult.data);
      setAudit(auditResult.data);
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'Could not load tenant data.');
    }
  }, []);

  useEffect(() => {
    void load();
  }, [me.active_organisation_id, load]);

  async function switchTo(organisationId: string) {
    setBusy(true);
    try {
      await api.switchOrganisation(organisationId);
      window.location.reload();
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'Could not switch organisation.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid" style={{ gap: 20 }}>
      <div className="row">
        <div>
          <h1>Foundation console</h1>
          <p style={{ marginTop: 6 }}>
            Signed in as <strong style={{ color: 'var(--gos-paper)' }}>{me.user.email}</strong>
            {active ? ` · ${active.organisation.name}` : ''}
          </p>
        </div>
        <button
          className="btn btn-ghost"
          type="button"
          onClick={async () => {
            try {
              await api.logout();
            } finally {
              onSignedOut();
            }
          }}
        >
          Sign out
        </button>
      </div>

      <div className="grid two">
        <section className="card">
          <h2>Active organisation</h2>
          {active ? (
            <div className="stack">
              <p style={{ color: 'var(--gos-paper)', fontSize: 20, fontWeight: 600 }}>
                {active.organisation.name}
              </p>
              <p className="mono">{active.organisation.id}</p>
              <p>
                <span className="chip confirmed">{active.role_label}</span>
              </p>
            </div>
          ) : (
            <p>No active organisation. Create or select one.</p>
          )}
        </section>

        <section className="card">
          <h2>Memberships</h2>
          <div className="stack">
            {me.memberships.map((membership) => (
              <div key={membership.id} className="row">
                <div>
                  <p style={{ color: 'var(--gos-paper)' }}>{membership.organisation.name}</p>
                  <p className="muted">{membership.role_label}</p>
                </div>
                <button
                  className="btn btn-ghost"
                  type="button"
                  disabled={busy || membership.organisation.id === me.active_organisation_id}
                  onClick={() => switchTo(membership.organisation.id)}
                >
                  {membership.organisation.id === me.active_organisation_id ? 'Active' : 'Switch'}
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}

      <section className="card">
        <div className="row">
          <h2>Workspaces</h2>
          <span className="chip">Tenant-scoped</span>
        </div>
        {workspaces === null ? (
          <p className="muted">Loading…</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th scope="col">Name</th>
                <th scope="col">Slug</th>
                <th scope="col">Created</th>
              </tr>
            </thead>
            <tbody>
              {workspaces.map((workspace) => (
                <tr key={workspace.id}>
                  <td>{workspace.name}</td>
                  <td className="mono">{workspace.slug}</td>
                  <td className="mono">{new Date(workspace.created_at).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <section className="card">
        <div className="row">
          <h2>Audit trail</h2>
          <span className="chip confirmed">Append-only · hash-chained</span>
        </div>
        {audit === null ? (
          <p className="muted">Loading…</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th scope="col">Seq</th>
                <th scope="col">Action</th>
                <th scope="col">Resource</th>
                <th scope="col">Hash</th>
                <th scope="col">When</th>
              </tr>
            </thead>
            <tbody>
              {audit.slice(0, 12).map((entry) => (
                <tr key={entry.id}>
                  <td className="mono">{entry.sequence}</td>
                  <td>{entry.action}</td>
                  <td className="mono">{entry.resource_type}</td>
                  <td className="mono">{entry.entry_hash.slice(0, 12)}…</td>
                  <td className="mono">{new Date(entry.created_at).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <p className="notice">
        Phase 1 foundation only. Knowledge ingestion, cited answers, the Growth-Gap playbook, the
        approval inbox and the public API pilot are Phase 2. Nothing on this screen acts on external
        systems.
      </p>
    </div>
  );
}

export default function App() {
  const [phase, setPhase] = useState<Phase>('loading');
  const [me, setMe] = useState<MeResponse | null>(null);

  const loadMe = useCallback(async () => {
    setPhase('loading');
    try {
      const result = await api.me();
      setMe(result);
      setPhase('authenticated');
    } catch (caught) {
      if (caught instanceof ApiError && (caught.status === 401 || caught.status === 403)) {
        setPhase('anonymous');
      } else {
        setPhase('offline');
      }
    }
  }, []);

  useEffect(() => {
    void loadMe();
  }, [loadMe]);

  return (
    <>
      <header className="topbar">
        <Logo />
        <span className="chip">Phase 1 · foundation</span>
      </header>

      <main className="shell">
        {phase === 'loading' && <p className="muted">Checking your session…</p>}

        {phase === 'offline' && (
          <div className="card" style={{ maxWidth: 620 }}>
            <h1>The API is not reachable</h1>
            <p style={{ marginTop: 10 }}>
              Start the local stack with <code>npm run dev:api</code> and reload. The console talks
              to <code>{api.base}</code>.
            </p>
          </div>
        )}

        {phase === 'anonymous' && (
          <div className="grid" style={{ gap: 24 }}>
            <div style={{ maxWidth: 620 }}>
              <span className="eyebrow">
                <span className="dot" aria-hidden="true" />
                Identity, tenancy and audit
              </span>
              <h1 style={{ marginTop: 18 }}>A governed foundation, before the intelligence.</h1>
              <p style={{ marginTop: 12 }}>
                Create an organisation to exercise the real Phase 1 API: Argon2id passwords,
                revocable sessions, organisation-scoped data, role checks and an append-only audit
                chain. No AI feature is connected.
              </p>
            </div>
            <AuthPanel onAuthenticated={() => void loadMe()} />
          </div>
        )}

        {phase === 'authenticated' && me && (
          <Console
            me={me}
            onSignedOut={() => {
              setMe(null);
              setPhase('anonymous');
            }}
          />
        )}
      </main>
    </>
  );
}
