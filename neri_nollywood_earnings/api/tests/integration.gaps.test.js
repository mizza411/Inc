'use strict';

/**
 * Phase 7a-ii integration gaps on the sixteen shipped routes under /v1.
 *
 * Each test covers one gap named in the task file: missing or malformed
 * credential, identity with no membership, wrong role, wrong mime, empty file,
 * over the byte cap, sha256 dedupe, expired download token, token used by a
 * different user, and a version that does not exist.
 */
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const h = require('./helpers/testServer');
const { sha256Hex } = require('../src/lib/hash');
const { ulid } = require('../src/lib/ulid');

const PNG_1PX = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFAAH/q842iQAAAABJRU5ErkJggg==',
  'base64'
);

let f;
let performerA;
let docA;

function uploadPng(fields, user, name) {
  return h.api('POST', `/v1/orgs/${f.orgA}/documents`, {
    user: user || f.uidA,
    form: h.multipart(fields || { doc_type: 'contract', project_id: f.projectA }, {
      field: 'file',
      name: name || 'contract.png',
      type: 'image/png',
      buffer: PNG_1PX,
    }),
  });
}

before(async () => {
  await h.start();
  f = h.fixtures;

  const perf = await h.api('POST', `/v1/orgs/${f.orgA}/performers`, {
    user: f.uidA,
    json: { display_name: 'Gap Actor', project_id: f.projectA },
  });
  assert.equal(perf.status, 201, `setup performer failed: ${perf.text}`);
  performerA = perf.json.data.id;

  const doc = await uploadPng({ doc_type: 'contract', project_id: f.projectA }, f.uidA, 'gap-base.png');
  assert.equal(doc.status, 201, `setup document failed: ${doc.text}`);
  docA = doc.json.data.id;
});

after(async () => {
  await h.stop();
});

test('all seventeen shipped routes refuse a request with no credential', async () => {
  const routes = [
    ['POST', '/v1/session/bootstrap'],
    ['GET', '/v1/me'],
    ['GET', '/v1/me/organisations'],
    ['GET', `/v1/orgs/${f.orgA}`],
    ['GET', `/v1/orgs/${f.orgA}/projects`],
    ['POST', `/v1/orgs/${f.orgA}/projects`],
    ['GET', `/v1/orgs/${f.orgA}/projects/${f.projectA}`],
    ['GET', `/v1/orgs/${f.orgA}/projects/${f.projectA}/performers`],
    ['POST', `/v1/orgs/${f.orgA}/performers`],
    ['PATCH', `/v1/orgs/${f.orgA}/performers/${performerA}`],
    ['POST', `/v1/orgs/${f.orgA}/documents`],
    ['POST', `/v1/orgs/${f.orgA}/documents/${docA}/versions`],
    ['GET', `/v1/orgs/${f.orgA}/documents`],
    ['GET', `/v1/orgs/${f.orgA}/documents/${docA}`],
    ['POST', `/v1/orgs/${f.orgA}/documents/${docA}/download-token`],
    ['DELETE', `/v1/orgs/${f.orgA}/documents/${docA}`],
    ['GET', `/v1/downloads/${'0'.repeat(64)}`],
  ];

  const failures = [];
  for (const [method, routePath] of routes) {
    const res = await h.api(method, routePath);
    if (res.status !== 401) failures.push(`${method} ${routePath} -> ${res.status} (expected 401)`);
    if (!res.json || !res.json.error || res.json.error.code !== 'unauthenticated') {
      failures.push(`${method} ${routePath} -> code ${res.json && res.json.error && res.json.error.code}`);
    }
  }
  assert.deepEqual(failures, [], `missing credential failures:\n${failures.join('\n')}`);

  const health = await h.api('GET', '/healthz');
  assert.equal(health.status, 200, 'health stays open for a container probe');
});

test('a malformed or missing bearer token is refused under firebase auth mode', () => {
  const apiDir = path.resolve(__dirname, '..');
  const appPath = path.join(apiDir, 'src', 'app.js');
  const script = `
const { createApp } = require(${JSON.stringify(appPath)});
const app = createApp();
const server = app.listen(0, '127.0.0.1', async () => {
  const base = 'http://127.0.0.1:' + server.address().port;
  const b64 = (value) => Buffer.from(JSON.stringify(value)).toString('base64url');
  const cases = [
    { name: 'no header', headers: {} },
    { name: 'basic scheme', headers: { Authorization: 'Basic abc' } },
    { name: 'bearer with no token', headers: { Authorization: 'Bearer' } },
    { name: 'bearer not a jwt', headers: { Authorization: 'Bearer not-a-jwt' } },
    {
      name: 'jwt with alg none',
      headers: {
        Authorization:
          'Bearer ' + b64({ alg: 'none', kid: 'k1' }) + '.' + b64({ sub: 'user-1', exp: 9999999999 }) + '.sig',
      },
    },
  ];
  const out = [];
  try {
    for (const c of cases) {
      const res = await fetch(base + '/v1/me', { headers: { ...c.headers, Connection: 'close' } });
      const body = await res.json();
      out.push({
        name: c.name,
        status: res.status,
        code: body.error && body.error.code,
        key: body.error && body.error.message_key,
      });
    }
  } catch (err) {
    out.push({ error: String(err) });
  }
  server.close(() => {
    process.stdout.write(JSON.stringify(out));
  });
});
`;

  const env = {
    ...process.env,
    NODE_ENV: 'development',
    AUTH_MODE: 'firebase',
    FIREBASE_PROJECT_ID: 'demo-neri',
  };
  const run = spawnSync(process.execPath, ['-e', script], {
    cwd: apiDir,
    env,
    encoding: 'utf8',
    timeout: 30000,
  });
  assert.equal(run.status, 0, `child failed: ${run.stderr}`);
  const results = JSON.parse(run.stdout);
  const byName = Object.fromEntries(results.map((r) => [r.name, r]));

  for (const name of ['no header', 'basic scheme', 'bearer with no token']) {
    assert.equal(byName[name].status, 401, name);
    assert.equal(byName[name].key, 'auth_bearer_missing', name);
  }
  for (const name of ['bearer not a jwt', 'jwt with alg none']) {
    assert.equal(byName[name].status, 401, name);
    assert.equal(byName[name].key, 'auth_token_malformed', name);
  }
});

test('a JWKS fetch outage returns 503 instead of 401', () => {
  const apiDir = path.resolve(__dirname, '..');
  const appPath = path.join(apiDir, 'src', 'app.js');
  const script = `
const realFetch = global.fetch;
global.fetch = async () => { throw new Error('offline'); };
const { createApp } = require(${JSON.stringify(appPath)});
const app = createApp();
const server = app.listen(0, '127.0.0.1', async () => {
  const base = 'http://127.0.0.1:' + server.address().port;
  const b64 = (value) => Buffer.from(JSON.stringify(value)).toString('base64url');
  const token = b64({ alg: 'RS256', kid: 'unknown-kid' }) + '.' + b64({ sub: 'user-1', exp: Math.floor(Date.now() / 1000) + 3600 }) + '.c2ln';
  try {
    const res = await realFetch(base + '/v1/me', { headers: { Authorization: 'Bearer ' + token, Connection: 'close' } });
    const body = await res.json();
    const out = JSON.stringify({ status: res.status, code: body.error && body.error.code, key: body.error && body.error.message_key });
    process.stdout.write(out, () => server.close(() => process.exit(0)));
  } catch (err) {
    process.stderr.write(String(err));
    server.close(() => process.exit(1));
  }
});
`;
  const env = {
    ...process.env,
    NODE_ENV: 'development',
    AUTH_MODE: 'firebase',
    FIREBASE_PROJECT_ID: 'demo-neri',
  };
  const run = spawnSync(process.execPath, ['-e', script], {
    cwd: apiDir,
    env,
    encoding: 'utf8',
    timeout: 30000,
  });
  assert.equal(run.status, 0, `child failed: ${run.stderr}`);
  const result = JSON.parse(run.stdout);
  assert.equal(result.status, 503);
  assert.equal(result.code, 'service_unavailable');
  assert.equal(result.key, 'auth_keys_unavailable');
});

test('a verified identity with no organisation membership gets 404 on all thirteen org-scoped routes', async () => {
  const stranger = 'stranger-no-membership-7aii';
  await h.invite('stranger-no-membership-7aii@example.test');
  const boot = await h.api('POST', '/v1/session/bootstrap', {
    user: stranger,
    headers: { 'X-Dev-Email': 'stranger-no-membership-7aii@example.test' },
  });
  assert.equal(boot.status, 201, boot.text);
  assert.equal(boot.json.data.created, true);

  const routes = [
    ['GET', `/v1/orgs/${f.orgA}`],
    ['GET', `/v1/orgs/${f.orgA}/projects`],
    ['POST', `/v1/orgs/${f.orgA}/projects`],
    ['GET', `/v1/orgs/${f.orgA}/projects/${f.projectA}`],
    ['GET', `/v1/orgs/${f.orgA}/projects/${f.projectA}/performers`],
    ['POST', `/v1/orgs/${f.orgA}/performers`],
    ['PATCH', `/v1/orgs/${f.orgA}/performers/${performerA}`],
    ['POST', `/v1/orgs/${f.orgA}/documents`],
    ['POST', `/v1/orgs/${f.orgA}/documents/${docA}/versions`],
    ['GET', `/v1/orgs/${f.orgA}/documents`],
    ['GET', `/v1/orgs/${f.orgA}/documents/${docA}`],
    ['POST', `/v1/orgs/${f.orgA}/documents/${docA}/download-token`],
    ['DELETE', `/v1/orgs/${f.orgA}/documents/${docA}`],
  ];

  const failures = [];
  for (const [method, routePath] of routes) {
    const res = await h.api(method, routePath, { user: stranger });
    if (res.status !== 404) failures.push(`${method} ${routePath} -> ${res.status} (expected 404)`);
    if (!res.json || !res.json.error || res.json.error.code !== 'not_found') {
      failures.push(`${method} ${routePath} -> code ${res.json && res.json.error && res.json.error.code}`);
    }
  }
  assert.deepEqual(failures, [], `no-membership failures:\n${failures.join('\n')}`);
});

test('a member is refused owner-only routes and may still upload a document', async () => {
  const projectWrite = await h.api('POST', `/v1/orgs/${f.orgA}/projects`, {
    user: f.uidD,
    json: { title: 'Member Attempt' },
  });
  assert.equal(projectWrite.status, 403);
  assert.equal(projectWrite.json.error.code, 'forbidden');
  assert.equal(projectWrite.json.error.message_key, 'role_not_permitted');

  const performerWrite = await h.api('PATCH', `/v1/orgs/${f.orgA}/performers/${performerA}`, {
    user: f.uidD,
    json: { display_name: 'Member Rename' },
  });
  assert.equal(performerWrite.status, 403);
  assert.equal(performerWrite.json.error.code, 'forbidden');
  assert.equal(performerWrite.json.error.message_key, 'role_not_permitted');

  const upload = await uploadPng({ doc_type: 'evidence', project_id: f.projectA }, f.uidD, 'member-upload.png');
  assert.equal(upload.status, 201, upload.text);
  assert.equal(upload.json.data.status, 'uploaded');
});

test('a wrong or spoofed mime type is refused with 415', async () => {
  const textBytes = Buffer.from('this is plain text pretending to be a png', 'utf8');
  const spoofed = await h.api('POST', `/v1/orgs/${f.orgA}/documents`, {
    user: f.uidA,
    form: h.multipart({ doc_type: 'contract' }, {
      field: 'file',
      name: 'spoof.png',
      type: 'image/png',
      buffer: textBytes,
    }),
  });
  assert.equal(spoofed.status, 415);
  assert.equal(spoofed.json.error.code, 'unsupported_media_type');
  assert.equal(spoofed.json.error.message_key, 'unsupported_file_type');

  const gifBytes = Buffer.concat([Buffer.from('GIF89a', 'latin1'), Buffer.alloc(32, 0)]);
  const gif = await h.api('POST', `/v1/orgs/${f.orgA}/documents`, {
    user: f.uidA,
    form: h.multipart({ doc_type: 'contract' }, {
      field: 'file',
      name: 'anim.gif',
      type: 'image/gif',
      buffer: gifBytes,
    }),
  });
  assert.equal(gif.status, 415);
  assert.equal(gif.json.error.message_key, 'unsupported_file_type');
});

test('an empty file is refused with 400 file_empty', async () => {
  const res = await h.api('POST', `/v1/orgs/${f.orgA}/documents`, {
    user: f.uidA,
    form: h.multipart({ doc_type: 'contract' }, {
      field: 'file',
      name: 'empty.png',
      type: 'image/png',
      buffer: Buffer.alloc(0),
    }),
  });
  assert.equal(res.status, 400, res.text);
  assert.equal(res.json.error.code, 'bad_request');
  assert.equal(res.json.error.message_key, 'file_empty');
});

test('a file over the byte cap is refused on upload and on a new version', async () => {
  const big = Buffer.alloc(1024 * 1024 + 1, 0);
  big[0] = 0x89;

  const upload = await h.api('POST', `/v1/orgs/${f.orgA}/documents`, {
    user: f.uidA,
    form: h.multipart({ doc_type: 'contract' }, {
      field: 'file',
      name: 'huge.png',
      type: 'image/png',
      buffer: big,
    }),
  });
  assert.equal(upload.status, 413);
  assert.equal(upload.json.error.code, 'payload_too_large');
  assert.equal(upload.json.error.message_key, 'file_too_large');

  const version = await h.api('POST', `/v1/orgs/${f.orgA}/documents/${docA}/versions`, {
    user: f.uidA,
    form: h.multipart({}, {
      field: 'file',
      name: 'huge-v2.png',
      type: 'image/png',
      buffer: big,
    }),
  });
  assert.equal(version.status, 413);
  assert.equal(version.json.error.code, 'payload_too_large');
});

test('identical bytes on a new version are deduped by sha256 and leave one version row', async () => {
  const created = await uploadPng({ doc_type: 'contract', project_id: f.projectA }, f.uidA, 'dedupe.png');
  assert.equal(created.status, 201, created.text);
  const docId = created.json.data.id;
  assert.equal(created.json.data.version_no, 1);

  const again = await h.api('POST', `/v1/orgs/${f.orgA}/documents/${docId}/versions`, {
    user: f.uidA,
    form: h.multipart({}, {
      field: 'file',
      name: 'dedupe-again.png',
      type: 'image/png',
      buffer: PNG_1PX,
    }),
  });
  assert.equal(again.status, 200, again.text);
  assert.equal(again.json.data.version_no, 1);

  const { getPool } = require('../src/db');
  const [rows] = await getPool().query(
    'SELECT COUNT(*) AS n FROM document_version WHERE document_id = ?',
    [docId]
  );
  assert.equal(Number(rows[0].n), 1, 'dedupe must not insert a second version row');
});

test('an expired download token is refused and never marked used', async () => {
  const doc = await uploadPng({ doc_type: 'contract' }, f.uidA, 'expired.png');
  assert.equal(doc.status, 201, doc.text);
  const docId = doc.json.data.id;

  const issued = await h.api('POST', `/v1/orgs/${f.orgA}/documents/${docId}/download-token`, { user: f.uidA });
  assert.equal(issued.status, 200, issued.text);
  const token = issued.json.data.token;
  const tokenHash = sha256Hex(Buffer.from(token, 'hex'));

  const { getPool } = require('../src/db');
  await getPool().execute(
    'UPDATE download_token SET expires_at = ? WHERE token_hash = ?',
    [new Date(Date.now() - 60_000), tokenHash]
  );

  const res = await h.api('GET', `/v1/downloads/${token}`, { user: f.uidA });
  assert.equal(res.status, 404);
  assert.equal(res.json.error.code, 'not_found');
  assert.equal(res.json.error.message_key, 'download_token_invalid');

  const [rows] = await getPool().query(
    'SELECT used_at FROM download_token WHERE token_hash = ?',
    [tokenHash]
  );
  assert.equal(rows[0].used_at, null, 'an expired token must not be consumed');
});

test('a download token presented by another user is refused and stays usable for its owner', async () => {
  const doc = await uploadPng({ doc_type: 'contract' }, f.uidA, 'stolen.png');
  assert.equal(doc.status, 201, doc.text);
  const docId = doc.json.data.id;

  const issued = await h.api('POST', `/v1/orgs/${f.orgA}/documents/${docId}/download-token`, { user: f.uidA });
  assert.equal(issued.status, 200, issued.text);
  const url = issued.json.data.url;

  const stolen = await h.api('GET', url, { user: f.uidD });
  assert.equal(stolen.status, 404);
  assert.equal(stolen.json.error.message_key, 'download_token_invalid');

  const owner = await h.api('GET', url, { user: f.uidA });
  assert.equal(owner.status, 200, 'a failed attempt by another user must not burn the token');
  assert.deepEqual(owner.buf, PNG_1PX);
});

test('a version that does not exist is refused', async () => {
  const missingDocId = ulid();
  const versionPost = await h.api('POST', `/v1/orgs/${f.orgA}/documents/${missingDocId}/versions`, {
    user: f.uidA,
  });
  assert.equal(versionPost.status, 404);
  assert.equal(versionPost.json.error.message_key, 'document_not_found');

  // A document row that exists but has no current version, which the upload
  // route never creates, so the row is inserted directly to test the guard.
  const orphanDocId = ulid();
  const { getPool } = require('../src/db');
  await getPool().execute(
    `INSERT INTO document
        (id, org_id, project_id, doc_type, current_version_id, status, page_count, unreadable_reason, created_by, created_at)
     VALUES (?, ?, NULL, 'contract', NULL, 'uploaded', NULL, NULL, ?, ?)`,
    [orphanDocId, f.orgA, f.userA, new Date()]
  );

  const got = await h.api('GET', `/v1/orgs/${f.orgA}/documents/${orphanDocId}`, { user: f.uidA });
  assert.equal(got.status, 200);
  assert.equal(got.json.data.version_no, null);

  const token = await h.api('POST', `/v1/orgs/${f.orgA}/documents/${orphanDocId}/download-token`, {
    user: f.uidA,
  });
  assert.equal(token.status, 422);
  assert.equal(token.json.error.message_key, 'document_has_no_version');
});
