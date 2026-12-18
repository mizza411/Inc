'use strict';

/**
 * Phase 7b finding F-07. Bootstrap creates an app_user row only when the
 * verified identity's email matches a pending user_invite row, and it writes
 * an audit_event row on creation.
 */
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const h = require('./helpers/testServer');

const API_DIR = path.resolve(__dirname, '..');
const INVITE_SCRIPT = path.join(API_DIR, 'scripts', 'invite.js');

let f;
let query;

before(async () => {
  await h.start();
  f = h.fixtures;
  query = require('../src/db').query;
});

after(async () => {
  await h.stop();
});

test('bootstrap refuses an uninvited identity and creates no user or audit row', async () => {
  const res = await h.api('POST', '/v1/session/bootstrap', {
    user: 'uninvited-identity',
    headers: { 'X-Dev-Email': 'uninvited@example.test' },
  });
  assert.equal(res.status, 403, res.text);
  assert.equal(res.json.error.code, 'forbidden');
  assert.equal(res.json.error.message_key, 'invite_required');

  const users = await query('SELECT id FROM app_user WHERE firebase_uid = ?', ['uninvited-identity']);
  assert.equal(users.length, 0);
  const audit = await query(
    'SELECT id FROM audit_event WHERE entity_type = ? AND action = ?',
    ['app_user', 'user.bootstrap_created']
  );
  assert.equal(audit.length, 0);
});

test('bootstrap refuses an identity with no email even when an invite exists', async () => {
  await h.invite('needs-email@example.test');
  const res = await h.api('POST', '/v1/session/bootstrap', { user: 'no-email-identity' });
  assert.equal(res.status, 403, res.text);
  assert.equal(res.json.error.message_key, 'invite_required');
});

test('bootstrap consumes a matching invite case-insensitively, creates an active user, and audits it', async () => {
  await h.invite('Invited@Example.Test', 'first user');

  const res = await h.api('POST', '/v1/session/bootstrap', {
    user: 'invited-identity',
    headers: {
      'X-Dev-Email': 'INVITED@EXAMPLE.TEST',
      'X-Dev-Name': 'Invited Person',
    },
  });
  assert.equal(res.status, 201, res.text);
  assert.equal(res.json.data.created, true);
  const userId = res.json.data.user.id;
  assert.match(userId, /^[0-9A-HJKMNP-TV-Z]{26}$/);

  const users = await query(
    'SELECT id, firebase_uid, email, display_name, status FROM app_user WHERE id = ?',
    [userId]
  );
  assert.equal(users.length, 1);
  assert.equal(users[0].firebase_uid, 'invited-identity');
  assert.equal(users[0].email, 'invited@example.test');
  assert.equal(users[0].display_name, 'Invited Person');
  assert.equal(users[0].status, 'active');

  const invites = await query(
    'SELECT consumed_at, consumed_by FROM user_invite WHERE email = ?',
    ['invited@example.test']
  );
  assert.equal(invites.length, 1);
  assert.ok(invites[0].consumed_at);
  assert.equal(invites[0].consumed_by, userId);

  const audit = await query(
    `SELECT actor_type, actor_id, entity_type, entity_id, action, ip_hash
       FROM audit_event
      WHERE entity_type = 'app_user' AND entity_id = ?`,
    [userId]
  );
  assert.equal(audit.length, 1);
  assert.equal(audit[0].actor_type, 'user');
  assert.equal(audit[0].actor_id, userId);
  assert.equal(audit[0].action, 'user.bootstrap_created');
  assert.ok(audit[0].ip_hash);

  const again = await h.api('POST', '/v1/session/bootstrap', {
    user: 'invited-identity',
    headers: { 'X-Dev-Email': 'invited@example.test' },
  });
  assert.equal(again.status, 200, again.text);
  assert.equal(again.json.data.created, false);
  assert.equal(again.json.data.user.id, userId);

  const rows = await query('SELECT id FROM app_user WHERE firebase_uid = ?', ['invited-identity']);
  assert.equal(rows.length, 1);
});

test('a consumed invite cannot be reused by a different verified identity with the same email', async () => {
  await h.invite('shared@example.test');
  const first = await h.api('POST', '/v1/session/bootstrap', {
    user: 'shared-first',
    headers: { 'X-Dev-Email': 'shared@example.test' },
  });
  assert.equal(first.status, 201, first.text);

  const second = await h.api('POST', '/v1/session/bootstrap', {
    user: 'shared-second',
    headers: { 'X-Dev-Email': 'shared@example.test' },
  });
  assert.equal(second.status, 403, second.text);
  assert.equal(second.json.error.message_key, 'invite_required');

  const rows = await query('SELECT id FROM app_user WHERE email = ?', ['shared@example.test']);
  assert.equal(rows.length, 1);
});

test('bootstrap still accepts an existing active provisioned user with no invite row', async () => {
  const res = await h.api('POST', '/v1/session/bootstrap', { user: f.uidA });
  assert.equal(res.status, 200, res.text);
  assert.equal(res.json.data.created, false);
  assert.equal(res.json.data.user.id, f.userA);
});

test('the invite script adds, lists, and revokes a pending invite', () => {
  const env = { ...process.env };
  const email = 'cli-invite@example.test';

  const add = spawnSync(process.execPath, [INVITE_SCRIPT, 'add', email, 'cli note'], {
    cwd: API_DIR,
    env,
    encoding: 'utf8',
  });
  assert.equal(add.status, 0, add.stderr);
  assert.match(add.stdout, /invite added: cli-invite@example\.test/);

  const dup = spawnSync(process.execPath, [INVITE_SCRIPT, 'add', email], {
    cwd: API_DIR,
    env,
    encoding: 'utf8',
  });
  assert.notEqual(dup.status, 0);
  assert.match(dup.stderr, /pending invite already exists/);

  const list = spawnSync(process.execPath, [INVITE_SCRIPT, 'list'], {
    cwd: API_DIR,
    env,
    encoding: 'utf8',
  });
  assert.equal(list.status, 0, list.stderr);
  assert.match(list.stdout, /cli-invite@example\.test pending note=cli note/);

  const revoke = spawnSync(process.execPath, [INVITE_SCRIPT, 'revoke', email], {
    cwd: API_DIR,
    env,
    encoding: 'utf8',
  });
  assert.equal(revoke.status, 0, revoke.stderr);
  assert.match(revoke.stdout, /invite revoked: cli-invite@example\.test/);

  const afterRevoke = spawnSync(process.execPath, [INVITE_SCRIPT, 'list'], {
    cwd: API_DIR,
    env,
    encoding: 'utf8',
  });
  assert.equal(afterRevoke.status, 0, afterRevoke.stderr);
  assert.doesNotMatch(afterRevoke.stdout, /cli-invite@example\.test/);
});
