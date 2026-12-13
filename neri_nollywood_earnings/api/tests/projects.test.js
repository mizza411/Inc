'use strict';

const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const h = require('./helpers/testServer');

let f;

before(async () => {
  await h.start();
  f = h.fixtures;
});

after(async () => {
  await h.stop();
});

test('create a project, list it, read it back', async () => {
  const created = await h.api('POST', `/v1/orgs/${f.orgA}/projects`, {
    user: f.uidA,
    json: { title: 'The Surulere Job', format: 'feature', start_date: '2026-11-02' },
  });
  assert.equal(created.status, 201, created.text);
  assert.equal(created.json.data.title, 'The Surulere Job');
  assert.equal(created.json.data.start_date, '2026-11-02');

  const id = created.json.data.id;

  const got = await h.api('GET', `/v1/orgs/${f.orgA}/projects/${id}`, { user: f.uidA });
  assert.equal(got.status, 200);
  assert.equal(got.json.data.id, id);

  const listed = await h.api('GET', `/v1/orgs/${f.orgA}/projects`, { user: f.uidA });
  assert.equal(listed.status, 200);
  assert.ok(listed.json.data.some((p) => p.id === id));
  assert.ok(listed.json.pagination.total >= 2);
});

test('a project with no title is refused with a field key, not a sentence', async () => {
  const res = await h.api('POST', `/v1/orgs/${f.orgA}/projects`, {
    user: f.uidA,
    json: { title: '   ' },
  });
  assert.equal(res.status, 422);
  assert.equal(res.json.error.code, 'validation_failed');
  assert.equal(res.json.error.message_key, 'title_invalid');
  assert.equal(res.json.error.field, 'title');
});

test('an unknown format is refused', async () => {
  const res = await h.api('POST', `/v1/orgs/${f.orgA}/projects`, {
    user: f.uidA,
    json: { title: 'Bad Format', format: 'documentary' },
  });
  assert.equal(res.status, 422);
  assert.equal(res.json.error.message_key, 'format_invalid');
});

test('a member may read projects but may not create one', async () => {
  const read = await h.api('GET', `/v1/orgs/${f.orgA}/projects`, { user: f.uidD });
  assert.equal(read.status, 200);

  const write = await h.api('POST', `/v1/orgs/${f.orgA}/projects`, {
    user: f.uidD,
    json: { title: 'Member Attempt' },
  });
  assert.equal(write.status, 403);
  assert.equal(write.json.error.code, 'forbidden');
});

test('pagination is capped, so an unbounded list cannot be requested', async () => {
  const res = await h.api('GET', `/v1/orgs/${f.orgA}/projects?limit=10000`, { user: f.uidA });
  assert.equal(res.status, 200);
  assert.equal(res.json.pagination.limit, 100);

  const page = await h.api('GET', `/v1/orgs/${f.orgA}/projects?limit=1&offset=0`, { user: f.uidA });
  assert.equal(page.status, 200);
  assert.equal(page.json.data.length, 1);
});

test('a performer is added to a project and appears in the cast', async () => {
  const created = await h.api('POST', `/v1/orgs/${f.orgA}/performers`, {
    user: f.uidA,
    json: { display_name: 'Ngozi Eze', role_note: 'lead', project_id: f.projectA, role_name: 'Adaeze' },
  });
  assert.equal(created.status, 201, created.text);
  assert.equal(created.json.data.display_name, 'Ngozi Eze');

  const cast = await h.api('GET', `/v1/orgs/${f.orgA}/projects/${f.projectA}/performers`, { user: f.uidA });
  assert.equal(cast.status, 200);
  assert.ok(cast.json.data.some((p) => p.id === created.json.data.id));
  assert.equal(cast.json.data.find((p) => p.id === created.json.data.id).role_name, 'Adaeze');
});

test('the raw phone number is never stored, only a hash and the last four digits', async () => {
  const created = await h.api('POST', `/v1/orgs/${f.orgA}/performers`, {
    user: f.uidA,
    json: { display_name: 'Chidi Nwosu', phone: '+234 803 123 4567' },
  });
  assert.equal(created.status, 201, created.text);
  assert.equal(created.json.data.display_name, 'Chidi Nwosu');

  const { getPool } = require('../src/db');
  const [rows] = await getPool().query(
    'SELECT phone_hash, phone_last4 FROM performer WHERE id = ?',
    [created.json.data.id]
  );
  assert.equal(rows.length, 1);
  assert.equal(rows[0].phone_last4, '4567');
  assert.notEqual(rows[0].phone_hash, null);
  assert.equal(rows[0].phone_hash.length, 64);
  assert.ok(!rows[0].phone_hash.includes('4567'), 'hash must not contain the number');
});

test('a performer can be renamed and archived', async () => {
  const created = await h.api('POST', `/v1/orgs/${f.orgA}/performers`, {
    user: f.uidA,
    json: { display_name: 'Rename Me' },
  });
  const id = created.json.data.id;

  const patched = await h.api('PATCH', `/v1/orgs/${f.orgA}/performers/${id}`, {
    user: f.uidA,
    json: { display_name: 'Renamed', status: 'archived' },
  });
  assert.equal(patched.status, 200);
  assert.equal(patched.json.data.display_name, 'Renamed');
  assert.equal(patched.json.data.status, 'archived');
});

test('a performer cannot be added to a project in another organisation', async () => {
  const res = await h.api('POST', `/v1/orgs/${f.orgA}/performers`, {
    user: f.uidA,
    json: { display_name: 'Cross Org', project_id: f.projectB },
  });
  assert.equal(res.status, 422);
  assert.equal(res.json.error.message_key, 'project_not_found');
});
