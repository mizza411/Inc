import React, { useCallback, useEffect, useState } from 'react';
import { api, ApiError, getIdentity, setIdentity } from './api.js';
import SignIn from './pages/SignIn.jsx';
import Projects from './pages/Projects.jsx';
import ProjectDetail from './pages/ProjectDetail.jsx';
import Notice from './components/Notice.jsx';

/**
 * The shell.
 *
 * Session flow on load: bootstrap (creates a user row only from a pending
 * invite, never an organisation), then the caller's organisations. An identity
 * with no organisation sees a plain message, because that is the real state for
 * anyone not provisioned by hand.
 */
export default function App() {
  const [identity, setLocalIdentity] = useState(getIdentity());
  const [session, setSession] = useState({ status: 'idle', user: null, orgs: [] });
  const [orgId, setOrgId] = useState(null);
  const [route, setRoute] = useState({ view: 'projects', projectId: null });
  const [error, setError] = useState(null);

  const loadSession = useCallback(async () => {
    setSession((prev) => ({ ...prev, status: 'loading' }));
    setError(null);
    try {
      await api.bootstrap();
      const [me, orgs] = await Promise.all([api.me(), api.myOrganisations()]);
      const list = orgs.data;
      setSession({ status: 'ready', user: me.data, orgs: list });
      setOrgId((current) => current || (list.length > 0 ? list[0].id : null));
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        // The stored identity is no longer trusted. Clear it and sign in again.
        setIdentity('');
        setLocalIdentity('');
        setSession({ status: 'idle', user: null, orgs: [] });
        return;
      }
      setSession({ status: 'error', user: null, orgs: [] });
      setError(err instanceof ApiError ? err : { message: 'Your session could not be loaded.' });
    }
  }, []);

  useEffect(() => {
    if (identity) loadSession();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [identity, loadSession]);

  function signOut() {
    setIdentity('');
    setLocalIdentity('');
    setSession({ status: 'idle', user: null, orgs: [] });
    setOrgId(null);
    setRoute({ view: 'projects', projectId: null });
  }

  if (!identity) {
    return (
      <SignIn
        onSignedIn={(value) => {
          setLocalIdentity(value);
        }}
      />
    );
  }

  const activeOrg = session.orgs.find((o) => o.id === orgId) || null;

  return (
    <div className="neri-shell">
      <header className="neri-topbar py-3 mb-2">
        <div className="container d-flex flex-wrap gap-3 justify-content-between align-items-center">
          <div className="neri-brand">
            NERI <small className="ms-1">rights and contract records</small>
          </div>

          <div className="d-flex align-items-center gap-3">
            {session.orgs.length > 1 ? (
              <select
                className="form-select form-select-sm"
                value={orgId || ''}
                onChange={(e) => {
                  setOrgId(e.target.value);
                  setRoute({ view: 'projects', projectId: null });
                }}
                title="Switch organisation"
                aria-label="Switch organisation"
              >
                {session.orgs.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.name}
                  </option>
                ))}
              </select>
            ) : activeOrg ? (
              <span className="small text-secondary">{activeOrg.name}</span>
            ) : null}

            <span className="small text-secondary">
              {session.user ? session.user.display_name : identity}
            </span>

            <button
              type="button"
              className="btn btn-sm btn-outline-secondary"
              onClick={signOut}
              title="Sign out of this session"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main>
        <div className="container">
          <Notice error={error} onDismiss={() => setError(null)} />
        </div>

        {session.status === 'loading' ? (
          <div className="container py-4">
            <div className="text-secondary small">Loading your organisations.</div>
          </div>
        ) : session.status === 'error' ? (
          <div className="container py-4">
            <div className="neri-card p-4">
              <div className="fw-semibold mb-1">Your session could not be loaded.</div>
              <div className="text-secondary small mb-3">
                This can be a network or database problem, or an account that has not been provisioned yet.
              </div>
              <button type="button" className="btn btn-dark btn-sm" onClick={loadSession} title="Try loading the session again">
                Try again
              </button>
            </div>
          </div>
        ) : session.orgs.length === 0 ? (
          <div className="container py-4">
            <div className="neri-card p-4">
              <div className="fw-semibold mb-1">No organisation is attached to this account yet.</div>
              <div className="text-secondary small">
                Accounts are provisioned by hand for the first twenty organisations. There is
                no open sign up, so an account with no organisation is expected until someone
                adds you.
              </div>
            </div>
          </div>
        ) : activeOrg ? (
          route.view === 'project' && route.projectId ? (
            <ProjectDetail
              org={activeOrg}
              projectId={route.projectId}
              onBack={() => setRoute({ view: 'projects', projectId: null })}
            />
          ) : (
            <Projects
              org={activeOrg}
              onOpenProject={(projectId) => setRoute({ view: 'project', projectId })}
            />
          )
        ) : null}
      </main>

      <footer className="container py-4">
        <p className="neri-footer-note mb-0">
          NERI holds contract records. It does not compute amounts owed and it does not
          collect royalties.
        </p>
      </footer>
    </div>
  );
}
