'use strict';

/**
 * Data protection follow-ups from the 7c-i review.
 *
 * D-03: a document soft-delete route with an audit event and a delete access
 * row. D-09: the access log stores a hashed user agent. D-10: the subject
 * request log table and its repo helpers.
 */
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const h = require('./helpers/testServer');
const { sha256Hex } = require('../src/lib/hash');
const { getPool } = require('../src/db');
const { logRequest, listRequests } = require('../src/modules/subjectRequests/subjectRequests.repo');

const PNG_1PX = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFAAH/q842iQAAAABJRU5ErkJggg==',
  'base64'
);

let f;

before(async () => {
  await h.start();
  f = h.fixtures;
});

after(async () => {
  await h.stop();
});

async function upload(user, headers) {
  return h.api('POST', `/v1/orgs/${f.orgA}/documents`, {
    user: user || f.uidA,
    headers,
    form: h.multipart(
      { doc_type: 'contract' },
      { field: 'file', name: 'contract.png', type: 'image/png', buffer: PNG_1PX }
    ),
  });
}

test('D-09: the access log stores a hashed user agent, never the raw string', async () => {
  const ua = 'neri-ua-test/1.0';
  const res = await upload(f.uidA, { 'User-Agent': ua });
  assert.equal(res.status, 201, res.text);
  const docId = res.json.data.id;

  const [rows] = await getPool().query(
    'SELECT ua_hash FROM document_access_log WHERE document_id = ? AND action = ?',
    [docId, 'grant']
  );
  assert.equal(rows.length, 1);
  assert.equal(rows[0].ua_hash, sha256Hex(Buffer.from(ua)));
  assert.ok(!rows[0].ua_hash.includes(ua), 'the raw user agent is not stored');
});

test('D-03: an owner soft-deletes a document, it leaves every read path, and both logs record it', async () => {
  const res = await upload(f.uidA, { 'User-Agent': 'neri-ua-test/1.0' });
  const docId = res.json.data.id;

  const removed = await h.api('DELETE', `/v1/orgs/${f.orgA}/documents/${docId}`, {
    user: f.uidA,
    headers: { 'User-Agent': 'neri-ua-test/1.0' },
  });
  assert.equal(removed.status, 200, removed.text);
  assert.deepEqual(removed.json.data, { id: docId, deleted: true });

  const after = await h.api('GET', `/v1/orgs/${f.orgA}/documents/${docId}`, { user: f.uidA });
  assert.equal(after.status, 404, after.text);

  const [audit] = await getPool().query(
    'SELECT action FROM audit_event WHERE entity_id = ? AND action = ?',
    [docId, 'document.delete']
  );
  assert.equal(audit.length, 1);

  const [access] = await getPool().query(
    'SELECT action, ua_hash FROM document_access_log WHERE document_id = ? AND action = ?',
    [docId, 'delete']
  );
  assert.equal(access.length, 1);
  assert.equal(access[0].ua_hash, sha256Hex(Buffer.from('neri-ua-test/1.0')));
});

test('D-03: a member cannot soft-delete, and a cross-organisation delete is a 404', async () => {
  const res = await upload(f.uidA);
  const docId = res.json.data.id;

  const member = await h.api('DELETE', `/v1/orgs/${f.orgA}/documents/${docId}`, { user: f.uidD });
  assert.equal(member.status, 403, member.text);

  const cross = await h.api('DELETE', `/v1/orgs/${f.orgB}/documents/${docId}`, { user: f.uidB });
  assert.equal(cross.status, 404, cross.text);

  const still = await h.api('GET', `/v1/orgs/${f.orgA}/documents/${docId}`, { user: f.uidA });
  assert.equal(still.status, 200, 'a refused or cross-org delete leaves the document intact');
});

test('D-10: the subject request log records and lists a request', async () => {
  const id = await logRequest({
    requestType: 'deletion',
    subjectKind: 'performer',
    subjectRef: 'performer-1',
    note: 'asked to remove phone number',
  });
  assert.match(id, /^[0-9A-Z]{26}$/);

  const rows = await listRequests(50);
  const mine = rows.find((row) => row.id === id);
  assert.ok(mine);
  assert.equal(mine.request_type, 'deletion');
  assert.equal(mine.subject_kind, 'performer');
  assert.equal(mine.status, 'received');
});
