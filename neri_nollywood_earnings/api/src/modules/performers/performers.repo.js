'use strict';

const { query } = require('../../db');
const { ulid } = require('../../lib/ulid');

async function listByProject(orgId, projectId, paging) {
  return query(
    `SELECT p.id, p.display_name, p.role_note, p.status, pp.role_name, pp.added_at
       FROM project_performer pp
       JOIN performer p ON p.id = pp.performer_id
      WHERE pp.project_id = ? AND pp.org_id = ? AND p.status = 'active'
      ORDER BY pp.added_at ASC
      LIMIT ? OFFSET ?`,
    [projectId, orgId, paging.limit, paging.offset]
  );
}

async function countByProject(orgId, projectId) {
  const rows = await query(
    'SELECT COUNT(*) AS n FROM project_performer WHERE project_id = ? AND org_id = ?',
    [projectId, orgId]
  );
  return Number(rows[0].n);
}

async function create(conn, orgId, input) {
  const id = ulid();
  await conn.execute(
    `INSERT INTO performer (id, org_id, display_name, phone_hash, phone_last4, role_note, status, created_at)
     VALUES (?, ?, ?, ?, ?, ?, 'active', ?)`,
    [id, orgId, input.displayName, input.phoneHash || null, input.phoneLast4 || null, input.roleNote || null, new Date()]
  );
  return id;
}

async function attachToProject(conn, orgId, projectId, performerId, roleName, actorId) {
  await conn.execute(
    `INSERT INTO project_performer (project_id, performer_id, org_id, role_name, added_by, added_at)
     VALUES (?, ?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE role_name = VALUES(role_name)`,
    [projectId, performerId, orgId, roleName || null, actorId, new Date()]
  );
}

async function getScoped(orgId, performerId) {
  const rows = await query(
    `SELECT id, display_name, role_note, status, created_at
       FROM performer
      WHERE id = ? AND org_id = ?
      LIMIT 1`,
    [performerId, orgId]
  );
  return rows[0] || null;
}

async function update(orgId, performerId, patch) {
  const sets = [];
  const params = [];
  if (patch.displayName !== undefined) {
    sets.push('display_name = ?');
    params.push(patch.displayName);
  }
  if (patch.roleNote !== undefined) {
    sets.push('role_note = ?');
    params.push(patch.roleNote);
  }
  if (patch.status !== undefined) {
    sets.push('status = ?');
    params.push(patch.status);
  }
  if (sets.length === 0) return 0;

  params.push(performerId, orgId);
  const result = await query(`UPDATE performer SET ${sets.join(', ')} WHERE id = ? AND org_id = ?`, params);
  return result.affectedRows === undefined ? 0 : result.affectedRows;
}

module.exports = { listByProject, countByProject, create, attachToProject, getScoped, update };
