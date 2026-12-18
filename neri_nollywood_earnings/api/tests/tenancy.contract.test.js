'use strict';

/**
 * The contract test for tenant isolation.
 *
 * Authenticates as organisation A and requests organisation B's identifiers on
 * every shipped endpoint. The only acceptable answer is 404. A 403 confirms the
 * id exists and is an enumeration oracle, so 403 is a failure here.
 *
 * Phase 4, threat T-01 and T-03.
 */
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const h = require('./helpers/testServer');

const PNG_1PX = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFAAH/q842iQAAAABJRU5ErkJggg==',
  'base64'
);

let f;
let docB;
let performerB;
let tokenForB;

before(async () => {
  await h.start();
  f = h.fixtures;

  // A performer and a document that belong to organisation B, created through
  // the real API so the rows are exactly what the product would make.
  const perf = await h.api('POST', `/v1/orgs/${f.orgB}/performers`, {
    user: f.uidB,
    json: { display_name: 'Beta Actor', project_id: f.projectB },
  });
  assert.equal(perf.status, 201, `setup performer failed: ${perf.text}`);
  performerB = perf.json.data.id;

  const upload = await h.api('POST', `/v1/orgs/${f.orgB}/documents`, {
    user: f.uidB,
    form: h.multipart({ doc_type: 'contract', project_id: f.projectB }, {
      field: 'file',
      name: 'beta.png',
      type: 'image/png',
      buffer: PNG_1PX,
    }),
  });
  assert.equal(upload.status, 201, `setup upload failed: ${upload.text}`);
  docB = upload.json.data.id;

  const issued = await h.api('POST', `/v1/orgs/${f.orgB}/documents/${docB}/download-token`, { user: f.uidB });
  assert.equal(issued.status, 200, `setup token failed: ${issued.text}`);
  tokenForB = issued.json.data.token;
});

after(async () => {
  await h.stop();
});

test('organisation A gets 404, never 403, for every organisation B path', async () => {
  const probes = [
    ['GET', `/v1/orgs/${f.orgB}`],
    ['GET', `/v1/orgs/${f.orgB}/projects`],
    ['POST', `/v1/orgs/${f.orgB}/projects`, { json: { title: 'Intrusion' } }],
    ['GET', `/v1/orgs/${f.orgB}/projects/${f.projectB}`],
    ['GET', `/v1/orgs/${f.orgB}/documents`],
    ['POST', `/v1/orgs/${f.orgB}/documents`, { form: h.multipart({ doc_type: 'contract' }, {
      field: 'file', name: 'x.png', type: 'image/png', buffer: PNG_1PX,
    }) }],
    ['GET', `/v1/orgs/${f.orgB}/documents/${docB}`],
    ['POST', `/v1/orgs/${f.orgB}/documents/${docB}/download-token`],
    ['DELETE', `/v1/orgs/${f.orgB}/documents/${docB}`],
    ['GET', `/v1/orgs/${f.orgB}/projects/${f.projectB}/performers`],
    ['POST', `/v1/orgs/${f.orgB}/performers`, { json: { display_name: 'Intruder' } }],
    ['PATCH', `/v1/orgs/${f.orgB}/performers/${performerB}`, { json: { display_name: 'Hijacked' } }],
    ['POST', `/v1/orgs/${f.orgB}/documents/${docB}/versions`, { form: h.multipart({}, {
      field: 'file', name: 'x.png', type: 'image/png', buffer: PNG_1PX,
    }) }],
  ];

  const failures = [];
  for (const [method, path, opts] of probes) {
    const res = await h.api(method, path, { user: f.uidA, ...(opts || {}) });
    if (res.status !== 404) failures.push(`${method} ${path} -> ${res.status} (expected 404)`);
    if (res.status === 403) failures.push(`${method} ${path} -> 403 leaks that the id exists`);
    if (res.json && res.json.error && res.json.error.code !== 'not_found') {
      failures.push(`${method} ${path} -> error code ${res.json.error.code}`);
    }
  }

  assert.deepEqual(failures, [], `tenant isolation failures:\n${failures.join('\n')}`);
});

test('a nested identifier from another organisation is rejected even inside your own org', async () => {
  const projectOfB = await h.api('GET', `/v1/orgs/${f.orgA}/projects/${f.projectB}`, { user: f.uidA });
  assert.equal(projectOfB.status, 404);

  const castOfB = await h.api('GET', `/v1/orgs/${f.orgA}/projects/${f.projectB}/performers`, { user: f.uidA });
  assert.equal(castOfB.status, 404);

  const documentOfB = await h.api('GET', `/v1/orgs/${f.orgA}/documents/${docB}`, { user: f.uidA });
  assert.equal(documentOfB.status, 404);

  const tokenOfB = await h.api('POST', `/v1/orgs/${f.orgA}/documents/${docB}/download-token`, { user: f.uidA });
  assert.equal(tokenOfB.status, 404);

  const performerOfB = await h.api('PATCH', `/v1/orgs/${f.orgA}/performers/${performerB}`, {
    user: f.uidA,
    json: { display_name: 'Hijacked' },
  });
  assert.equal(performerOfB.status, 404);
});

test('a list filter cannot be used to read another organisation', async () => {
  const filtered = await h.api('GET', `/v1/orgs/${f.orgA}/documents?project_id=${f.projectB}`, { user: f.uidA });
  assert.equal(filtered.status, 200);
  assert.equal(filtered.json.data.length, 0);
  assert.equal(filtered.json.pagination.total, 0);
});

test('a download token issued to one user is refused for another user', async () => {
  const asA = await h.api('GET', `/v1/downloads/${tokenForB}`, { user: f.uidA });
  assert.equal(asA.status, 404, 'organisation A must not redeem organisation B token');

  const asB = await h.api('GET', `/v1/downloads/${tokenForB}`, { user: f.uidB });
  assert.equal(asB.status, 200, 'the rightful owner must still be able to redeem');
  assert.ok(asB.buf.length > 0);
});

test('the owner can read their own organisation, so the 404s above are isolation and not a broken app', async () => {
  const own = await h.api('GET', `/v1/orgs/${f.orgA}`, { user: f.uidA });
  assert.equal(own.status, 200);
  assert.equal(own.json.data.id, f.orgA);

  const ownProjects = await h.api('GET', `/v1/orgs/${f.orgA}/projects`, { user: f.uidA });
  assert.equal(ownProjects.status, 200);
  assert.ok(ownProjects.json.data.some((p) => p.id === f.projectA));
});

test('an authenticated user with no organisation gets 404, and an unknown route gets 404', async () => {
  await h.invite('stranger-with-no-org@example.test');
  const orphan = await h.api('POST', '/v1/session/bootstrap', {
    user: 'stranger-with-no-org',
    headers: { 'X-Dev-Email': 'stranger-with-no-org@example.test' },
  });
  assert.equal(orphan.status, 201);
  assert.equal(orphan.json.data.created, true);

  const nothing = await h.api('GET', `/v1/orgs/${f.orgA}/projects`, { user: 'stranger-with-no-org' });
  assert.equal(nothing.status, 404);

  const unknown = await h.api('GET', '/v1/nope', { user: f.uidA });
  assert.equal(unknown.status, 404);
  assert.equal(unknown.json.error.code, 'not_found');
});

test('no request without a credential is served', async () => {
  const res = await h.api('GET', `/v1/orgs/${f.orgA}/projects`);
  assert.equal(res.status, 401);
  assert.equal(res.json.error.code, 'unauthenticated');
});
