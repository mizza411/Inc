'use strict';

/**
 * Invite allowlist for POST /v1/session/bootstrap (Phase 7b finding F-07).
 *
 * Usage:
 *   node scripts/invite.js add <email> [note]
 *   node scripts/invite.js list
 *   node scripts/invite.js revoke <email>
 *
 * Only a pending invite lets a verified identity create a local app_user row.
 * Run migrate first so the user_invite table exists.
 */
const { getPool, closePool } = require('../src/db');
const { ulid } = require('../src/lib/ulid');

const USAGE = 'Usage: node scripts/invite.js add <email> [note] | list | revoke <email>';

function normalizeEmail(raw) {
  const email = String(raw || '').trim().toLowerCase();
  if (email.length > 320 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('Give one valid email address.');
  }
  return email;
}

async function addInvite(pool, rawEmail, note) {
  const email = normalizeEmail(rawEmail);
  const noteText = note === undefined ? null : String(note).trim().slice(0, 200) || null;
  const [pending] = await pool.execute(
    'SELECT id FROM user_invite WHERE email = ? AND consumed_at IS NULL LIMIT 1',
    [email]
  );
  if (pending.length > 0) throw new Error(`A pending invite already exists for ${email}.`);
  const id = ulid();
  await pool.execute(
    'INSERT INTO user_invite (id, email, note, created_at) VALUES (?, ?, ?, ?)',
    [id, email, noteText, new Date()]
  );
  return { id, email };
}

async function listInvites(pool) {
  const [rows] = await pool.execute(
    `SELECT email, note, consumed_at, created_at
       FROM user_invite
      ORDER BY created_at ASC`
  );
  return rows.map((row) => ({
    email: row.email,
    note: row.note,
    consumed: row.consumed_at !== null,
    createdAt: row.created_at,
  }));
}

async function revokeInvite(pool, rawEmail) {
  const email = normalizeEmail(rawEmail);
  const [result] = await pool.execute(
    'DELETE FROM user_invite WHERE email = ? AND consumed_at IS NULL',
    [email]
  );
  return result.affectedRows;
}

async function main(argv) {
  const [command, ...rest] = argv;
  const pool = getPool();

  if (command === 'add') {
    if (!rest[0]) throw new Error(USAGE);
    const invite = await addInvite(pool, rest[0], rest.slice(1).join(' '));
    // eslint-disable-next-line no-console
    console.log(`invite added: ${invite.email}`);
    return 0;
  }

  if (command === 'list') {
    const rows = await listInvites(pool);
    if (rows.length === 0) {
      // eslint-disable-next-line no-console
      console.log('no invites');
      return 0;
    }
    for (const row of rows) {
      const status = row.consumed ? 'consumed' : 'pending';
      const note = row.note ? ` note=${row.note}` : '';
      // eslint-disable-next-line no-console
      console.log(`${row.email} ${status}${note}`);
    }
    return 0;
  }

  if (command === 'revoke') {
    if (!rest[0]) throw new Error(USAGE);
    const email = normalizeEmail(rest[0]);
    const count = await revokeInvite(pool, email);
    // eslint-disable-next-line no-console
    console.log(count > 0 ? `invite revoked: ${email}` : `no pending invite for ${email}`);
    return 0;
  }

  throw new Error(USAGE);
}

if (require.main === module) {
  main(process.argv.slice(2))
    .then((code) => {
      process.exitCode = code;
    })
    .catch((err) => {
      // eslint-disable-next-line no-console
      console.error(err.message);
      process.exitCode = 1;
    })
    .finally(() => closePool());
}

module.exports = { normalizeEmail, addInvite, listInvites, revokeInvite };
