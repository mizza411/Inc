'use strict';

const { query } = require('../../db');
const { ulid } = require('../../lib/ulid');

async function createDocument(conn, orgId, input) {
  const id = input.id || ulid();
  await conn.execute(
    `INSERT INTO document
        (id, org_id, project_id, doc_type, status, page_count, unreadable_reason, created_by, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      orgId,
      input.projectId || null,
      input.docType,
      input.status,
      input.pageCount === undefined ? null : input.pageCount,
      input.unreadableReason || null,
      input.createdBy,
      new Date(),
    ]
  );
  return id;
}

async function findVersionBySha(orgId, documentId, sha256) {
  const rows = await query(
    `SELECT v.id, v.version_no, v.storage_key, v.mime, v.byte_size, v.sha256, v.page_count, v.created_at
       FROM document_version v
       JOIN document d ON d.id = v.document_id
      WHERE d.org_id = ? AND v.document_id = ? AND v.sha256 = ?
      LIMIT 1`,
    [orgId, documentId, sha256]
  );
  return rows[0] || null;
}

async function nextVersionNo(conn, documentId) {
  const [rows] = await conn.execute(
    'SELECT COALESCE(MAX(version_no), 0) AS n FROM document_version WHERE document_id = ? FOR UPDATE',
    [documentId]
  );
  return Number(rows[0].n) + 1;
}

async function addVersion(conn, documentId, input) {
  const id = input.id || ulid();
  await conn.execute(
    `INSERT INTO document_version
        (id, document_id, version_no, storage_key, mime, byte_size, sha256, page_count, created_by, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      documentId,
      input.versionNo,
      input.storageKey,
      input.mime,
      input.byteSize,
      input.sha256,
      input.pageCount === undefined ? null : input.pageCount,
      input.createdBy,
      new Date(),
    ]
  );
  return id;
}

async function setCurrentVersion(conn, orgId, documentId, versionId, status, pageCount, reason) {
  await conn.execute(
    `UPDATE document
        SET current_version_id = ?, status = ?, page_count = ?, unreadable_reason = ?
      WHERE id = ? AND org_id = ?`,
    [versionId, status, pageCount === undefined ? null : pageCount, reason || null, documentId, orgId]
  );
}

async function getScoped(orgId, documentId) {
  const rows = await query(
    `SELECT d.id, d.org_id, d.project_id, d.doc_type, d.status, d.page_count, d.unreadable_reason,
            d.created_at, v.id AS version_id, v.version_no, v.mime, v.byte_size, v.sha256, v.page_count AS version_pages
       FROM document d
       LEFT JOIN document_version v ON v.id = d.current_version_id
      WHERE d.id = ? AND d.org_id = ? AND d.deleted_at IS NULL
      LIMIT 1`,
    [documentId, orgId]
  );
  return rows[0] || null;
}

/**
 * Soft delete. Sets deleted_at so the row leaves every list and read path
 * (they all filter `deleted_at IS NULL`) while the bytes and audit trail stay.
 * The hard delete job that actually removes bytes waits on the confirmed
 * retention length. Phase 7c finding D-03.
 */
async function softDelete(conn, orgId, documentId) {
  const [result] = await conn.execute(
    'UPDATE document SET deleted_at = ? WHERE id = ? AND org_id = ? AND deleted_at IS NULL',
    [new Date(), documentId, orgId]
  );
  return result.affectedRows === 1;
}

async function listByOrg(orgId, paging, filters) {
  const where = ['d.org_id = ?', 'd.deleted_at IS NULL'];
  const params = [orgId];

  if (filters.projectId) {
    where.push('d.project_id = ?');
    params.push(filters.projectId);
  }
  if (filters.docType) {
    where.push('d.doc_type = ?');
    params.push(filters.docType);
  }

  params.push(paging.limit, paging.offset);
  return query(
    `SELECT d.id, d.project_id, d.doc_type, d.status, d.page_count, d.created_at,
            v.version_no, v.byte_size, v.mime
       FROM document d
       LEFT JOIN document_version v ON v.id = d.current_version_id
      WHERE ${where.join(' AND ')}
      ORDER BY d.created_at DESC
      LIMIT ? OFFSET ?`,
    params
  );
}

async function countByOrg(orgId, filters) {
  const where = ['org_id = ?', 'deleted_at IS NULL'];
  const params = [orgId];
  if (filters.projectId) {
    where.push('project_id = ?');
    params.push(filters.projectId);
  }
  if (filters.docType) {
    where.push('doc_type = ?');
    params.push(filters.docType);
  }
  const rows = await query(`SELECT COUNT(*) AS n FROM document WHERE ${where.join(' AND ')}`, params);
  return Number(rows[0].n);
}

async function logAccess(entry) {
  await query(
    `INSERT INTO document_access_log
        (org_id, document_id, version_id, actor_type, actor_id, action, ip_hash, ua_hash, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      entry.orgId,
      entry.documentId,
      entry.versionId || null,
      entry.actorType,
      entry.actorId || null,
      entry.action,
      entry.ipHash || null,
      entry.uaHash || null,
      new Date(),
    ]
  );
}

async function createDownloadToken(input) {
  const id = ulid();
  await query(
    `INSERT INTO download_token
        (id, token_hash, org_id, document_id, version_id, user_id, expires_at, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [id, input.tokenHash, input.orgId, input.documentId, input.versionId, input.userId, input.expiresAt, new Date()]
  );
  return id;
}

/**
 * Single-use redemption. The row is locked and marked used inside the same
 * transaction, so a replayed token loses the race rather than the data.
 * Phase 4, threat T-02.
 */
async function consumeDownloadToken(conn, tokenHash, userId) {
  const [rows] = await conn.execute(
    `SELECT id, org_id, document_id, version_id, user_id, expires_at, used_at
       FROM download_token
      WHERE token_hash = ?
      LIMIT 1
      FOR UPDATE`,
    [tokenHash]
  );

  const row = rows[0];
  if (!row) return null;
  if (row.user_id !== userId) return null;
  if (row.used_at) return null;
  if (new Date(row.expires_at).getTime() <= Date.now()) return null;

  await conn.execute('UPDATE download_token SET used_at = ? WHERE id = ?', [new Date(), row.id]);

  const [versions] = await conn.execute(
    `SELECT v.id, v.storage_key, v.mime, v.byte_size, v.sha256, d.id AS document_id, d.org_id
       FROM document_version v
       JOIN document d ON d.id = v.document_id
      WHERE v.id = ? AND d.id = ? AND d.org_id = ?
      LIMIT 1`,
    [row.version_id, row.document_id, row.org_id]
  );
  return versions[0] || null;
}

module.exports = {
  createDocument,
  findVersionBySha,
  nextVersionNo,
  addVersion,
  setCurrentVersion,
  getScoped,
  listByOrg,
  countByOrg,
  softDelete,
  logAccess,
  createDownloadToken,
  consumeDownloadToken,
};
