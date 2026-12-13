'use strict';

/**
 * Demo seed. Two organisations, so the 404 rule can be shown by hand in one
 * minute, and one project in each so the demo has something to open.
 *
 * Idempotent: running it twice changes nothing.
 */
const { getPool, closePool } = require('../src/db');
const { ulid } = require('../src/lib/ulid');

const PEOPLE = [
  { uid: 'demo-owner-a', name: 'Tunde Adeyemi', email: 'tunde@example.test', org: 'Sunrise Pictures', type: 'production' },
  { uid: 'demo-owner-b', name: 'Bola Okonkwo', email: 'bola@example.test', org: 'Lagos Frame Works', type: 'production' },
];

async function upsertUser(conn, person) {
  const [rows] = await conn.execute('SELECT id FROM app_user WHERE firebase_uid = ?', [person.uid]);
  if (rows.length > 0) return rows[0].id;

  const id = ulid();
  await conn.execute(
    `INSERT INTO app_user (id, firebase_uid, email, display_name, status, created_at)
     VALUES (?, ?, ?, ?, 'active', ?)`,
    [id, person.uid, person.email, person.name, new Date()]
  );
  return id;
}

async function upsertOrg(conn, person, ownerId) {
  const [rows] = await conn.execute('SELECT id FROM organisation WHERE name = ? LIMIT 1', [person.org]);
  let orgId;

  if (rows.length > 0) {
    orgId = rows[0].id;
  } else {
    orgId = ulid();
    await conn.execute(
      `INSERT INTO organisation (id, name, org_type, status, created_at)
       VALUES (?, ?, ?, 'active', ?)`,
      [orgId, person.org, person.type, new Date()]
    );
  }

  const [members] = await conn.execute(
    'SELECT 1 FROM org_member WHERE org_id = ? AND user_id = ?',
    [orgId, ownerId]
  );
  if (members.length === 0) {
    await conn.execute(
      `INSERT INTO org_member (org_id, user_id, role, status, joined_at)
       VALUES (?, ?, 'owner', 'active', ?)`,
      [orgId, ownerId, new Date()]
    );
  }
  return orgId;
}

async function upsertProject(conn, orgId, title) {
  const [rows] = await conn.execute('SELECT id FROM project WHERE org_id = ? AND title = ? LIMIT 1', [orgId, title]);
  if (rows.length > 0) return rows[0].id;

  const id = ulid();
  await conn.execute(
    `INSERT INTO project (id, org_id, title, format, status, created_at)
     VALUES (?, ?, ?, 'feature', 'active', ?)`,
    [id, orgId, title, new Date()]
  );
  return id;
}

async function seed() {
  const pool = getPool();
  const conn = await pool.getConnection();
  try {
    for (const person of PEOPLE) {
      const ownerId = await upsertUser(conn, person);
      const orgId = await upsertOrg(conn, person, ownerId);
      await upsertProject(conn, orgId, `${person.org} - Demo Feature`);
    }
    // eslint-disable-next-line no-console
    console.log('seed: two organisations and one project each are present');
  } finally {
    conn.release();
  }
}

module.exports = { seed, PEOPLE };

if (require.main === module) {
  seed()
    .then(() => closePool())
    .then(() => process.exit(0))
    .catch((err) => {
      // eslint-disable-next-line no-console
      console.error('seed failed', err);
      process.exit(1);
    });
}
