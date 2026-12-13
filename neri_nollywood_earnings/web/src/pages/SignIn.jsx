import React, { useState } from 'react';
import { setIdentity } from '../api.js';

/**
 * Sign in placeholder.
 *
 * Real authentication is Firebase, and it is not wired in this slice. What is
 * wired is the identity the API already trusts, so the rest of the shell can be
 * built and tested without a login screen that does not exist yet.
 *
 * This page says that plainly rather than pretending to be a login.
 */
export default function SignIn({ onSignedIn }) {
  const [value, setValue] = useState('');

  function submit(event) {
    event.preventDefault();
    const trimmed = value.trim();
    if (!trimmed) return;
    setIdentity(trimmed);
    onSignedIn(trimmed);
  }

  return (
    <div className="container py-5" style={{ maxWidth: 520 }}>
      <div className="neri-card p-4">
        <h1 className="h4 mb-1">NERI</h1>
        <p className="text-secondary small mb-4">
          Nollywood rights and contract records, held per organisation.
        </p>

        <div className="alert alert-warning small" role="note">
          <div className="fw-semibold mb-1">Sign in is a development placeholder.</div>
          Firebase sign in is not connected in this build. Enter the test identity
          your API was seeded with. Real sign in replaces this page and nothing else.
        </div>

        <form onSubmit={submit}>
          <label htmlFor="identity" className="form-label">
            Test identity
          </label>
          <input
            id="identity"
            className="form-control"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="demo-owner-a"
            autoComplete="off"
            spellCheck="false"
          />
          <div className="form-text">The seed script creates demo-owner-a and demo-owner-b.</div>

          <button
            type="submit"
            className="btn btn-dark w-100 mt-3"
            disabled={!value.trim()}
            title="Continue with this test identity"
          >
            Continue
          </button>
        </form>
      </div>

      <p className="neri-footer-note mt-3 mb-0">
        Accounts are created by hand for the first twenty organisations. There is no
        open sign up.
      </p>
    </div>
  );
}
