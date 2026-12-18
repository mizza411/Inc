'use strict';

const { hmacHex, deriveKey } = require('../../lib/hash');
const { env } = require('../../config');
const { ulid } = require('../../lib/ulid');
const { query } = require('../../db');

/**
 * Append-only audit. There is no update and no delete path in this module, and
 * that is the point. Phase 4, threat T-12.
 */
async function appendAudit(conn, event) {
  const sql = `INSERT INTO audit_event
      (org_id, actor_type, actor_id, entity_type, entity_id, action, before_hash, after_hash, ip_hash, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
  const params = [
    event.orgId || null,
    event.actorType,
    event.actorId || null,
    event.entityType,
    event.entityId || null,
    event.action,
    event.beforeHash || null,
    event.afterHash || null,
    event.ipHash || null,
    new Date(),
  ];
  if (conn) {
    await conn.execute(sql, params);
  } else {
    await query(sql, params);
  }
  return ulid();
}

function hashIp(ip) {
  if (!ip) return null;
  return hmacHex(deriveKey(env.phonePepper, 'ip'), ip);
}

module.exports = { appendAudit, hashIp };
