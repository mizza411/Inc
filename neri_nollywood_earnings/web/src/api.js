// One place that talks to the API.
//
// Two rules it keeps:
// 1. The server never sends a sentence, only a message_key. The plain English
//    lives here, so wording can change without a deploy.
// 2. The server's 404 means "not yours", never "does not exist". The shell shows
//    that as a plain "not found in your organisation", which is true either way.

const IDENTITY_KEY = 'neri.devIdentity';

const MESSAGES = {
  // Session and identity
  auth_required: 'Sign in to continue.',
  bootstrap_required: 'Your account is not set up yet. Finish signing in.',
  invite_required: 'This sign-in has not been invited yet. Ask your NERI contact to provision your account.',
  account_not_active: 'This account is not active. Contact your organisation.',
  unauthenticated: 'Sign in to continue.',
  forbidden: 'Your role does not allow that action.',
  role_not_permitted: 'Your role does not allow that action.',
  membership_missing: 'Your role does not allow that action.',
  organisation_not_found: 'That organisation was not found in your account.',
  organisation_not_active: 'That organisation is not active.',
  not_found: 'That item was not found in your organisation.',

  // Validation
  validation_failed: 'Check the highlighted field.',
  title_invalid: 'Give the project a title.',
  format_invalid: 'Choose a format from the list.',
  project_not_found: 'That project was not found in your organisation.',
  performer_not_found: 'That performer was not found in your organisation.',
  doc_type_invalid: 'Choose a document type from the list.',
  document_not_found: 'That document was not found in your organisation.',
  document_has_no_version: 'That document has no file yet.',
  page_cap_exceeded: 'That file has too many pages.',
  unsupported_file_type: 'Upload a PDF, JPEG, PNG or HEIC file.',
  unsupported_media_type: 'Upload a PDF, JPEG, PNG or HEIC file.',
  payload_too_large: 'That file is larger than the upload limit.',
  body_too_large: 'That request was too large.',
  json_malformed: 'That request could not be read.',

  // Downloads
  download_token_invalid: 'That download link is used, expired, or not yours. Request a new one.',

  // Fallback
  route_not_found: 'That address does not exist in this app.',
  internal_error: 'Something went wrong on our side. The request id is shown below.',
};

export class ApiError extends Error {
  constructor(payload, status) {
    const error = (payload && payload.error) || {};
    super(MESSAGES[error.message_key] || MESSAGES[error.code] || MESSAGES.internal_error);
    this.status = status;
    this.code = error.code || 'error';
    this.messageKey = error.message_key || null;
    this.field = error.field || null;
    this.requestId = (payload && payload.request_id) || null;
  }
}

export function getIdentity() {
  return window.localStorage.getItem(IDENTITY_KEY) || '';
}

export function setIdentity(value) {
  if (value) window.localStorage.setItem(IDENTITY_KEY, value);
  else window.localStorage.removeItem(IDENTITY_KEY);
}

async function request(method, path, options) {
  const opts = options || {};
  const headers = { 'X-Client-Version': 'shell-0.1.0' };

  const identity = getIdentity();
  // Development identity. Real Firebase sign-in replaces this one header and
  // nothing else, because every server route already trusts a verified identity.
  if (identity) headers['X-Dev-User'] = identity;

  let body;
  if (opts.form) {
    body = opts.form;
  } else if (opts.json !== undefined) {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(opts.json);
  }

  const res = await fetch(path, { method, headers, body });

  if (opts.raw) {
    if (!res.ok) throw new ApiError(await safeJson(res), res.status);
    return res;
  }

  const payload = await safeJson(res);
  if (!res.ok) throw new ApiError(payload, res.status);
  return payload;
}

async function safeJson(res) {
  const text = await res.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch (_) {
    return null;
  }
}

export const api = {
  bootstrap: () => request('POST', '/v1/session/bootstrap'),
  me: () => request('GET', '/v1/me'),
  myOrganisations: () => request('GET', '/v1/me/organisations'),
  organisation: (orgId) => request('GET', `/v1/orgs/${orgId}`),

  listProjects: (orgId) => request('GET', `/v1/orgs/${orgId}/projects`),
  createProject: (orgId, input) => request('POST', `/v1/orgs/${orgId}/projects`, { json: input }),
  getProject: (orgId, projectId) => request('GET', `/v1/orgs/${orgId}/projects/${projectId}`),

  listCast: (orgId, projectId) =>
    request('GET', `/v1/orgs/${orgId}/projects/${projectId}/performers`),
  addPerformer: (orgId, input) => request('POST', `/v1/orgs/${orgId}/performers`, { json: input }),
  renamePerformer: (orgId, performerId, input) =>
    request('PATCH', `/v1/orgs/${orgId}/performers/${performerId}`, { json: input }),

  listDocuments: (orgId, projectId) =>
    request(
      'GET',
      `/v1/orgs/${orgId}/documents${projectId ? `?project_id=${encodeURIComponent(projectId)}` : ''}`
    ),
  uploadDocument: (orgId, form) => request('POST', `/v1/orgs/${orgId}/documents`, { form }),
  addVersion: (orgId, docId, form) =>
    request('POST', `/v1/orgs/${orgId}/documents/${docId}/versions`, { form }),

  // The single-use download. We fetch the bytes with the auth header, then hand
  // the browser a blob. A plain link cannot carry the header, and a permanent
  // URL is refused by design.
  //
  // The save is an anchor click, not window.open. A popup opened after an await
  // has lost the click gesture, so the browser blocks it. A download is not a
  // popup, and it puts the contract file where the owner expects it.
  async openDocumentOnce(orgId, docId) {
    const issued = await request('POST', `/v1/orgs/${orgId}/documents/${docId}/download-token`);
    const res = await request('GET', issued.data.url, { raw: true });
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);

    const disposition = res.headers.get('content-disposition') || '';
    const named = /filename="([^"]+)"/.exec(disposition);

    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = named ? named[1] : `document-${docId}`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();

    // Give the save time to take the blob before it is freed.
    window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
    return issued.data;
  },
};
