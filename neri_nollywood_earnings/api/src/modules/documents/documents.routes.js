'use strict';

const fsp = require('node:fs/promises');
const express = require('express');
const { withTransaction } = require('../../db');
const { requireUser, requireMembership, requireRole } = require('../../auth/authorize');
const { asyncHandler, createRateLimiter } = require('../../http/middleware');
const { sendData, sendPage, readPaging } = require('../../http/respond');
const { notFound, unprocessable, unsupportedMedia } = require('../../http/errors');
const { env } = require('../../config');
const { ulid } = require('../../lib/ulid');
const { sha256Hex, randomTokenHex } = require('../../lib/hash');
const storage = require('../../lib/storage');
const { appendAudit, hashIp } = require('../audit/audit.repo');
const { readSingleUpload } = require('./upload');
const { createUploadGate } = require('./uploadGate');
const { sniffMime, isAllowed } = require('./sniff');
const { countPages } = require('./pages');
const documents = require('./documents.repo');
const projects = require('../projects/projects.repo');

const router = express.Router({ mergeParams: true });
const limiter = createRateLimiter();
const uploadGate = createUploadGate(env.uploads.concurrency);

const DOC_TYPES = ['contract', 'licence', 'mandate', 'evidence', 'other'];
const ROLES_WRITE = ['owner', 'admin', 'member'];

const EXT_BY_MIME = {
  'application/pdf': 'pdf',
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/heic': 'heic',
};

function presentDocument(row) {
  return {
    id: row.id,
    project_id: row.project_id,
    doc_type: row.doc_type,
    status: row.status,
    page_count: row.page_count === null || row.page_count === undefined ? null : Number(row.page_count),
    unreadable_reason: row.unreadable_reason || null,
    version_no: row.version_no === undefined ? null : row.version_no,
    byte_size: row.byte_size === undefined ? null : String(row.byte_size),
    mime: row.mime || null,
    created_at: row.created_at,
  };
}

function readDocType(value) {
  if (value === undefined || value === null || value === '') return 'contract';
  if (!DOC_TYPES.includes(value)) throw unprocessable('doc_type_invalid', { field: 'doc_type' });
  return value;
}

/**
 * A hashed user agent distinguishes devices in the access log without storing
 * the raw string. Phase 7c finding D-09.
 */
function hashUa(req) {
  const ua = req.headers && req.headers['user-agent'];
  if (!ua) return null;
  return sha256Hex(Buffer.from(String(ua)));
}

/**
 * Shared body of the first upload and of a later version. Bytes land in storage
 * before the transaction opens, so a committed row always has real bytes behind
 * it. A failed transaction removes what was written. The temp file was streamed
 * during the upload, and only this bounded section holds the bytes in memory.
 */
async function storeUpload(req, file, meta) {
  return uploadGate.run(async () => {
    const buffer = await fsp.readFile(file.tempPath);
    if (buffer.length !== file.byteSize) {
      throw new Error('upload temp file does not match streamed size');
    }

    const mime = sniffMime(buffer);
    if (!mime || !isAllowed(mime)) throw unsupportedMedia('unsupported_file_type');

    const pageInfo = await countPages(buffer, mime);
    if (pageInfo.pages !== null && pageInfo.pages > env.uploads.maxPages) {
      throw unprocessable('page_cap_exceeded', { field: 'file' });
    }

    const status = pageInfo.readable ? 'uploaded' : 'unreadable';
    const versionId = ulid();
    const storageKey = storage.documentKey(req.org.id, meta.documentId, versionId);

    await storage.put(storageKey, buffer);

    try {
      return await withTransaction(async (conn) => {
        if (meta.createDocument) {
          await documents.createDocument(conn, req.org.id, {
            id: meta.documentId,
            projectId: meta.projectId,
            docType: meta.docType,
            status,
            pageCount: pageInfo.pages,
            unreadableReason: pageInfo.reason,
            createdBy: req.user.id,
          });
        }

        const versionNo = await documents.nextVersionNo(conn, meta.documentId);
        await documents.addVersion(conn, meta.documentId, {
          id: versionId,
          versionNo,
          storageKey,
          mime,
          byteSize: file.byteSize,
          sha256: file.sha256,
          pageCount: pageInfo.pages,
          createdBy: req.user.id,
        });

        await documents.setCurrentVersion(
          conn,
          req.org.id,
          meta.documentId,
          versionId,
          status,
          pageInfo.pages,
          pageInfo.reason
        );

        return { versionId, versionNo, status, pageInfo, mime };
      });
    } catch (err) {
      await storage.remove(storageKey);
      throw err;
    }
  });
}

router.post(
  '/orgs/:orgId/documents',
  requireUser(),
  requireMembership(),
  requireRole(...ROLES_WRITE),
  limiter.middleware(20, 60_000),
  asyncHandler(async (req, res) => {
    const { fields, file } = await readSingleUpload(req, { maxBytes: env.uploads.maxBytes });
    let row;
    try {
      const docType = readDocType(fields.doc_type);

      let projectId = null;
      if (fields.project_id) {
        const project = await projects.getScoped(req.org.id, fields.project_id);
        if (!project) throw unprocessable('project_not_found', { field: 'project_id' });
        projectId = project.id;
      }

      const documentId = ulid();
      const stored = await storeUpload(req, file, { createDocument: true, documentId, projectId, docType });
      row = await documents.getScoped(req.org.id, documentId);

      await appendAudit(null, {
        orgId: req.org.id,
        actorType: 'user',
        actorId: req.user.id,
        entityType: 'document',
        entityId: documentId,
        action: 'document.upload',
        afterHash: file.sha256,
        ipHash: hashIp(req.ip),
      });
      await documents.logAccess({
        orgId: req.org.id,
        documentId,
        versionId: stored.versionId,
        actorType: 'user',
        actorId: req.user.id,
        action: 'grant',
        ipHash: hashIp(req.ip),
        uaHash: hashUa(req),
      });
    } finally {
      await file.cleanup();
    }

    sendData(res, presentDocument(row), 201);
  })
);

router.post(
  '/orgs/:orgId/documents/:docId/versions',
  requireUser(),
  requireMembership(),
  requireRole(...ROLES_WRITE),
  limiter.middleware(20, 60_000),
  asyncHandler(async (req, res) => {
    const existing = await documents.getScoped(req.org.id, req.params.docId);
    if (!existing) throw notFound('document_not_found');

    const { file } = await readSingleUpload(req, { maxBytes: env.uploads.maxBytes });
    let row;
    let status = 201;
    try {
      // Identical bytes inside the same document reuse the existing version. The
      // unique key makes this the database's job, not the caller's.
      const duplicate = await documents.findVersionBySha(req.org.id, existing.id, file.sha256);
      if (duplicate) {
        row = await documents.getScoped(req.org.id, existing.id);
        status = 200;
      } else {
        await storeUpload(req, file, {
          createDocument: false,
          documentId: existing.id,
          projectId: existing.project_id,
          docType: existing.doc_type,
        });

        row = await documents.getScoped(req.org.id, existing.id);
        await appendAudit(null, {
          orgId: req.org.id,
          actorType: 'user',
          actorId: req.user.id,
          entityType: 'document',
          entityId: existing.id,
          action: 'document.version_add',
          afterHash: file.sha256,
          ipHash: hashIp(req.ip),
        });
      }
    } finally {
      await file.cleanup();
    }

    sendData(res, presentDocument(row), status);
  })
);

router.get(
  '/orgs/:orgId/documents',
  requireUser(),
  requireMembership(),
  asyncHandler(async (req, res) => {
    const paging = readPaging(req.query);
    const filters = {
      projectId: req.query.project_id || null,
      docType: req.query.doc_type && DOC_TYPES.includes(req.query.doc_type) ? req.query.doc_type : null,
    };

    const [rows, total] = await Promise.all([
      documents.listByOrg(req.org.id, paging, filters),
      documents.countByOrg(req.org.id, filters),
    ]);
    sendPage(res, rows.map(presentDocument), { limit: paging.limit, offset: paging.offset, total });
  })
);

router.get(
  '/orgs/:orgId/documents/:docId',
  requireUser(),
  requireMembership(),
  asyncHandler(async (req, res) => {
    const row = await documents.getScoped(req.org.id, req.params.docId);
    if (!row) throw notFound('document_not_found');
    sendData(res, presentDocument(row));
  })
);

/**
 * Soft delete. Owner or admin only. Sets deleted_at so the document leaves
 * every list and read path, and records an audit event plus a delete access
 * row. The bytes and audit trail stay until the confirmed retention period, at
 * which point a hard delete job removes them. Phase 7c finding D-03.
 */
router.delete(
  '/orgs/:orgId/documents/:docId',
  requireUser(),
  requireMembership(),
  requireRole('owner', 'admin'),
  asyncHandler(async (req, res) => {
    const existing = await documents.getScoped(req.org.id, req.params.docId);
    if (!existing) throw notFound('document_not_found');

    await withTransaction((conn) => documents.softDelete(conn, req.org.id, existing.id));

    await appendAudit(null, {
      orgId: req.org.id,
      actorType: 'user',
      actorId: req.user.id,
      entityType: 'document',
      entityId: existing.id,
      action: 'document.delete',
      ipHash: hashIp(req.ip),
    });
    await documents.logAccess({
      orgId: req.org.id,
      documentId: existing.id,
      versionId: existing.version_id,
      actorType: 'user',
      actorId: req.user.id,
      action: 'delete',
      ipHash: hashIp(req.ip),
      uaHash: hashUa(req),
    });

    sendData(res, { id: existing.id, deleted: true });
  })
);

/**
 * Issue a single-use, short-lived download token bound to this user, document
 * and organisation. No permanent URL exists anywhere in the product.
 * Phase 3, R-CON-02 and Phase 4, threat T-02.
 */
router.post(
  '/orgs/:orgId/documents/:docId/download-token',
  requireUser(),
  requireMembership(),
  limiter.middleware(30, 60_000),
  asyncHandler(async (req, res) => {
    const row = await documents.getScoped(req.org.id, req.params.docId);
    if (!row) throw notFound('document_not_found');
    if (!row.version_id) throw unprocessable('document_has_no_version');

    const token = randomTokenHex(32);
    const tokenHash = sha256Hex(Buffer.from(token, 'hex'));
    const expiresAt = new Date(Date.now() + env.downloadTokenTtlSeconds * 1000);

    await documents.createDownloadToken({
      tokenHash,
      orgId: req.org.id,
      documentId: row.id,
      versionId: row.version_id,
      userId: req.user.id,
      expiresAt,
    });

    sendData(res, {
      token,
      expires_at: expiresAt.toISOString(),
      ttl_seconds: env.downloadTokenTtlSeconds,
      url: `/v1/downloads/${token}`,
    });
  })
);

router.get(
  '/downloads/:token',
  requireUser(),
  limiter.middleware(30, 60_000),
  asyncHandler(async (req, res) => {
    const token = String(req.params.token || '');
    if (!/^[0-9a-f]{64}$/i.test(token)) throw notFound('download_token_invalid');

    const tokenHash = sha256Hex(Buffer.from(token, 'hex'));
    const found = await withTransaction(async (conn) =>
      documents.consumeDownloadToken(conn, tokenHash, req.user.id)
    );
    if (!found) throw notFound('download_token_invalid');

    const ext = EXT_BY_MIME[found.mime] || 'bin';
    // Decrypt into memory before any header is sent, so a missing or tampered
    // envelope is a clean 500 instead of a partial download. The upload path
    // already caps a file at UPLOAD_MAX_BYTES, which bounds this read.
    const bytes = await storage.read(found.storage_key);
    if (bytes.length !== Number(found.byte_size)) {
      throw new Error('stored document size does not match its version row');
    }

    await documents.logAccess({
      orgId: found.org_id,
      documentId: found.document_id,
      versionId: found.id,
      actorType: 'user',
      actorId: req.user.id,
      action: 'download',
      ipHash: hashIp(req.ip),
      uaHash: hashUa(req),
    });

    res.setHeader('Content-Type', found.mime);
    res.setHeader('Content-Length', String(bytes.length));
    res.setHeader('Content-Disposition', `attachment; filename="document-${found.document_id}.${ext}"`);
    res.setHeader('Cache-Control', 'no-store, private');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.status(200).end(bytes);
  })
);

module.exports = { router };
