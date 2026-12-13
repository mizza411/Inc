'use strict';

const { query } = require('../../db');
const { ulid } = require('../../lib/ulid');

/**
 * Every function here takes orgId as its first argument and every statement
 * carries it in the WHERE clause. That is the pattern that prevents a
 * cross-tenant read, not careful review. Phase 4, threat T-01.
 */
async function listByOrg(orgId, paging) {
  return query(
    `SELECT id, title, format, start_date, status, created_at
       FROM project
      WHERE org_id = ?
      ORDER BY created_at DESC
      LIMIT ? OFFSET ?`,
    [orgId, paging.limit, paging.offset]
  );
}

async function countByOrg(orgId) {
  const rows = await query('SELECT COUNT(*) AS n FROM project WHERE org_id = ?', [orgId]);
  return Number(rows[0].n);
}

async function create(orgId, input, actorId) {
  const id = ulid();
  await query(
    `INSERT INTO project (id, org_id, title, format, start_date, status, created_at)
     VALUES (?, ?, ?, ?, ?, 'active', ?)`,
    [id, orgId, input.title, input.format, input.startDate || null, new Date()]
  );
  return { id, actorId };
}

/**
 * Scoped read. Returns null when the project does not exist or belongs to
 * another organisation. The caller turns null into 404, never 403.
 */
async function getScoped(orgId, projectId) {
  const rows = await query(
    `SELECT id, title, format, start_date, status, created_at
       FROM project
      WHERE id = ? AND org_id = ?
      LIMIT 1`,
    [projectId, orgId]
  );
  return rows[0] || null;
}

module.exports = { listByOrg, countByOrg, create, getScoped };
