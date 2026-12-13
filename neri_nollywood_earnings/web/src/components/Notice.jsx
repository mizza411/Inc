import React from 'react';

/**
 * One error shape for the whole shell.
 *
 * It shows the plain message, the field when there is one, and the request id.
 * The request id is the only thing that lets a support answer find the log line,
 * so it is always visible and never invented.
 */
export default function Notice({ error, onDismiss }) {
  if (!error) return null;

  return (
    <div className="alert neri-notice d-flex justify-content-between align-items-start" role="alert">
      <div>
        <div className="fw-semibold">{error.message}</div>
        {error.field ? (
          <div className="small text-secondary mt-1">
            Field: <span className="neri-mono">{error.field}</span>
          </div>
        ) : null}
        {error.requestId ? (
          <div className="small text-secondary mt-1">
            Request id: <span className="neri-mono">{error.requestId}</span>
          </div>
        ) : null}
      </div>
      {onDismiss ? (
        <button type="button" className="btn-close" aria-label="Dismiss this message" title="Dismiss this message" onClick={onDismiss} />
      ) : null}
    </div>
  );
}
