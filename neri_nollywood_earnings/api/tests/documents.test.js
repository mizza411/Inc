'use strict';

const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const h = require('./helpers/testServer');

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

async function upload(file, fields, user) {
  return h.api('POST', `/v1/orgs/${f.orgA}/documents`, {
    user: user || f.uidA,
    form: h.multipart(fields || { doc_type: 'contract', project_id: f.projectA }, file),
  });
}

test('a photograph of a contract is stored and comes back once, then never again', async () => {
  const tempBefore = new Set(fs.readdirSync(os.tmpdir()));
  const res = await upload({ field: 'file', name: 'contract-1.png', type: 'image/png', buffer: PNG_1PX });
  assert.equal(res.status, 201, res.text);
  assert.equal(res.json.data.status, 'uploaded');
  assert.equal(res.json.data.page_count, 1);
  assert.equal(res.json.data.mime, 'image/png');

  const leaked = fs
    .readdirSync(os.tmpdir())
    .filter((name) => name.startsWith('neri-upload-') && !tempBefore.has(name));
  assert.deepEqual(leaked, [], 'a successful upload must remove its temp file');

  const docId = res.json.data.id;

  const issued = await h.api('POST', `/v1/orgs/${f.orgA}/documents/${docId}/download-token`, { user: f.uidA });
  assert.equal(issued.status, 200, issued.text);
  assert.equal(issued.json.data.ttl_seconds, 60);
  assert.match(issued.json.data.url, /^\/v1\/downloads\/[0-9a-f]{64}$/);

  const first = await h.api('GET', issued.json.data.url, { user: f.uidA });
  assert.equal(first.status, 200);
  assert.deepEqual(first.buf, PNG_1PX);

  const replay = await h.api('GET', issued.json.data.url, { user: f.uidA });
  assert.equal(replay.status, 404, 'a download token must work exactly once');
});

test('uploaded document bytes are encrypted on disk and still download intact', async () => {
  const tracer = Buffer.from('NERI-ON-DISK-TRACER-918273');
  const body = Buffer.concat([PNG_1PX, tracer]);
  const res = await upload({ field: 'file', name: 'encrypted.png', type: 'image/png', buffer: body });
  assert.equal(res.status, 201, res.text);
  const docId = res.json.data.id;

  const storageDir = path.resolve(process.cwd(), process.env.STORAGE_ROOT);
  const entries = fs.readdirSync(storageDir, { recursive: true });
  const files = entries
    .map((e) => String(e))
    .filter((e) => e.endsWith('.bin'))
    .map((e) => path.join(storageDir, e));
  assert.ok(files.length > 0, 'expected at least one stored .bin file');
  for (const file of files) {
    const raw = fs.readFileSync(file);
    assert.equal(raw.subarray(0, 8).toString('ascii'), 'NERIENC1', `${file} is not an envelope`);
    assert.equal(raw.includes(tracer), false, `${file} holds plaintext bytes`);
  }

  const issued = await h.api('POST', `/v1/orgs/${f.orgA}/documents/${docId}/download-token`, { user: f.uidA });
  assert.equal(issued.status, 200, issued.text);
  const downloaded = await h.api('GET', issued.json.data.url, { user: f.uidA });
  assert.equal(downloaded.status, 200);
  assert.equal(downloaded.headers['content-length'], String(body.length));
  assert.deepEqual(downloaded.buf, body);
});

test('a token cannot be redeemed by a different user', async () => {
  const res = await upload({ field: 'file', name: 'contract-2.png', type: 'image/png', buffer: PNG_1PX });
  const docId = res.json.data.id;

  const issued = await h.api('POST', `/v1/orgs/${f.orgA}/documents/${docId}/download-token`, { user: f.uidA });
  const stolen = await h.api('GET', issued.json.data.url, { user: f.uidD });
  assert.equal(stolen.status, 404);
});

test('a PDF reports its real page count', async () => {
  const pdf = await h.makePdf(2);
  const res = await upload({ field: 'file', name: 'contract.pdf', type: 'application/pdf', buffer: pdf });
  assert.equal(res.status, 201, res.text);
  assert.equal(res.json.data.page_count, 2);
  assert.equal(res.json.data.mime, 'application/pdf');
});

test('a file over the size cap is refused before it is stored', async () => {
  const big = Buffer.alloc(2 * 1024 * 1024, 0);
  big[0] = 0x89;
  const res = await upload({ field: 'file', name: 'huge.png', type: 'image/png', buffer: big });
  assert.equal(res.status, 413);
  assert.equal(res.json.error.code, 'payload_too_large');
});

test('a file type that is not a document or a photograph is refused', async () => {
  const text = Buffer.from('this is definitely not a contract, it is plain text', 'utf8');
  const res = await upload({ field: 'file', name: 'notes.txt', type: 'text/plain', buffer: text });
  assert.equal(res.status, 415);
  assert.equal(res.json.error.code, 'unsupported_media_type');
});

test('a file past the page cap is refused', async () => {
  const pdf = await h.makePdf(5);
  const res = await upload({ field: 'file', name: 'long.pdf', type: 'application/pdf', buffer: pdf });
  assert.equal(res.status, 422);
  assert.equal(res.json.error.message_key, 'page_cap_exceeded');
});

test('an unreadable PDF is stored as unreadable with a reason, never as if it were good', async () => {
  const broken = Buffer.concat([Buffer.from('%PDF-1.4\n', 'latin1'), Buffer.alloc(200, 0x20)]);
  const res = await upload({ field: 'file', name: 'broken.pdf', type: 'application/pdf', buffer: broken });
  assert.equal(res.status, 201, res.text);
  assert.equal(res.json.data.status, 'unreadable');
  assert.equal(res.json.data.unreadable_reason, 'pdf_parse_failed');
  assert.equal(res.json.data.page_count, null);
});

test('uploading identical bytes again reuses the version instead of storing a second copy', async () => {
  const created = await upload({ field: 'file', name: 'dup.png', type: 'image/png', buffer: PNG_1PX });
  const docId = created.json.data.id;
  assert.equal(created.json.data.version_no, 1);

  const again = await h.api('POST', `/v1/orgs/${f.orgA}/documents/${docId}/versions`, {
    user: f.uidA,
    form: h.multipart({}, { field: 'file', name: 'dup-again.png', type: 'image/png', buffer: PNG_1PX }),
  });
  assert.equal(again.status, 200, again.text);
  assert.equal(again.json.data.version_no, 1, 'identical bytes must not create a version 2');
});

test('a different version replaces the current one and keeps its own number', async () => {
  const doc = await upload({ field: 'file', name: 'v1.png', type: 'image/png', buffer: PNG_1PX });
  const docId = doc.json.data.id;

  const pdf = await h.makePdf(1);
  const v2 = await h.api('POST', `/v1/orgs/${f.orgA}/documents/${docId}/versions`, {
    user: f.uidA,
    form: h.multipart({}, { field: 'file', name: 'v2.pdf', type: 'application/pdf', buffer: pdf }),
  });
  assert.equal(v2.status, 201, v2.text);
  assert.equal(v2.json.data.version_no, 2);
  assert.equal(v2.json.data.mime, 'application/pdf');
});

test('every view and download is written to the access log', async () => {
  const doc = await upload({ field: 'file', name: 'logged.png', type: 'image/png', buffer: PNG_1PX });
  const docId = doc.json.data.id;

  const issued = await h.api('POST', `/v1/orgs/${f.orgA}/documents/${docId}/download-token`, { user: f.uidA });
  await h.api('GET', issued.json.data.url, { user: f.uidA });

  const { getPool } = require('../src/db');
  const [rows] = await getPool().query(
    'SELECT action FROM document_access_log WHERE document_id = ? ORDER BY id ASC',
    [docId]
  );
  const actions = rows.map((r) => r.action);
  assert.ok(actions.includes('download'), `expected a download row, saw ${actions.join(',')}`);
});

test('a document list can be filtered by project and by type', async () => {
  const byProject = await h.api('GET', `/v1/orgs/${f.orgA}/documents?project_id=${f.projectA}`, { user: f.uidA });
  assert.equal(byProject.status, 200);
  assert.ok(byProject.json.data.every((d) => d.project_id === f.projectA));

  const byType = await h.api('GET', `/v1/orgs/${f.orgA}/documents?doc_type=licence`, { user: f.uidA });
  assert.equal(byType.status, 200);
  assert.equal(byType.json.data.length, 0);
});

test('a malformed token is a 404, not a 500', async () => {
  const res = await h.api('GET', '/v1/downloads/not-a-token', { user: f.uidA });
  assert.equal(res.status, 404);
  assert.equal(res.json.error.code, 'not_found');
});

test('no endpoint ever returns a storage key or a bucket URL', async () => {
  const list = await h.api('GET', `/v1/orgs/${f.orgA}/documents`, { user: f.uidA });
  assert.equal(list.status, 200);
  for (const doc of list.json.data) {
    const serialised = JSON.stringify(doc);
    assert.ok(!serialised.includes('storage_key'), 'storage key leaked');
    assert.ok(!/https?:\/\//.test(serialised), 'an absolute URL leaked');
  }
});
