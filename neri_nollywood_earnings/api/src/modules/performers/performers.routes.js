'use strict';

const express = require('express');
const { withTransaction } = require('../../db');
const { requireUser, requireMembership, requireRole } = require('../../auth/authorize');
const { asyncHandler } = require('../../http/middleware');
const { sendData, sendPage, readPaging } = require('../../http/respond');
const { notFound, unprocessable } = require('../../http/errors');
const { hmacHex, deriveKey } = require('../../lib/hash');
const { env } = require('../../config');
const { appendAudit, hashIp } = require('../audit/audit.repo');
const performers = require('./performers.repo');
const projects = require('../projects/projects.repo');

const router = express.Router({ mergeParams: true });

const ROLES_WRITE = ['owner', 'admin', 'member'];

function present(row) {
  return {
    id: row.id,
    display_name: row.display_name,
    role_note: row.role_note,
    role_name: row.role_name || null,
    status: row.status,
    added_at: row.added_at || row.created_at || null,
  };
}

function cleanName(value) {
  const name = typeof value === 'string' ? value.trim() : '';
  if (name.length < 1) throw unprocessable('display_name_required', { field: 'display_name' });
  if (name.length > 160) throw unprocessable('display_name_too_long', { field: 'display_name' });
  return name;
}

/**
 * Only the last four digits and a peppered hash are kept. The raw number never
 * reaches the database. Phase 3, N-DP-02.
 */
function phoneParts(raw) {
  if (raw === undefined || raw === null || raw === '') return { phoneHash: null, phoneLast4: null };
  const digits = String(raw).replace(/[^\d]/g, '');
  if (digits.length < 7 || digits.length > 20) throw unprocessable('phone_invalid', { field: 'phone' });
  return { phoneHash: hmacHex(deriveKey(env.phonePepper, 'phone'), digits), phoneLast4: digits.slice(-4) };
}

router.get(
  '/orgs/:orgId/projects/:projectId/performers',
  requireUser(),
  requireMembership(),
  asyncHandler(async (req, res) => {
    const project = await projects.getScoped(req.org.id, req.params.projectId);
    if (!project) throw notFound('project_not_found');

    const paging = readPaging(req.query);
    const [rows, total] = await Promise.all([
      performers.listByProject(req.org.id, project.id, paging),
      performers.countByProject(req.org.id, project.id),
    ]);
    sendPage(res, rows.map(present), { limit: paging.limit, offset: paging.offset, total });
  })
);

router.post(
  '/orgs/:orgId/performers',
  requireUser(),
  requireMembership(),
  requireRole(...ROLES_WRITE),
  asyncHandler(async (req, res) => {
    const body = req.body || {};
    const displayName = cleanName(body.display_name);
    const phone = phoneParts(body.phone);
    const roleNote = typeof body.role_note === 'string' ? body.role_note.slice(0, 80) : null;

    let projectId = null;
    if (body.project_id) {
      const project = await projects.getScoped(req.org.id, body.project_id);
      if (!project) throw unprocessable('project_not_found', { field: 'project_id' });
      projectId = project.id;
    }

    const created = await withTransaction(async (conn) => {
      const id = await performers.create(conn, req.org.id, {
        displayName,
        phoneHash: phone.phoneHash,
        phoneLast4: phone.phoneLast4,
        roleNote,
      });
      if (projectId) {
        await performers.attachToProject(
          conn,
          req.org.id,
          projectId,
          id,
          body.role_name || roleNote || null,
          req.user.id
        );
      }
      return id;
    });

    const row = await performers.getScoped(req.org.id, created);
    await appendAudit(null, {
      orgId: req.org.id,
      actorType: 'user',
      actorId: req.user.id,
      entityType: 'performer',
      entityId: created,
      action: 'performer.create',
      ipHash: hashIp(req.ip),
    });

    sendData(res, present(row), 201);
  })
);

router.patch(
  '/orgs/:orgId/performers/:performerId',
  requireUser(),
  requireMembership(),
  requireRole('owner', 'admin'),
  asyncHandler(async (req, res) => {
    const existing = await performers.getScoped(req.org.id, req.params.performerId);
    if (!existing) throw notFound('performer_not_found');

    const body = req.body || {};
    const patch = {};
    if (body.display_name !== undefined) patch.displayName = cleanName(body.display_name);
    if (body.role_note !== undefined) {
      patch.roleNote = typeof body.role_note === 'string' ? body.role_note.slice(0, 80) : null;
    }
    if (body.status !== undefined) {
      if (!['active', 'archived'].includes(body.status)) {
        throw unprocessable('status_invalid', { field: 'status' });
      }
      patch.status = body.status;
    }
    if (Object.keys(patch).length === 0) throw unprocessable('no_fields_to_update');

    await performers.update(req.org.id, existing.id, patch);
    const row = await performers.getScoped(req.org.id, existing.id);

    await appendAudit(null, {
      orgId: req.org.id,
      actorType: 'user',
      actorId: req.user.id,
      entityType: 'performer',
      entityId: existing.id,
      action: 'performer.update',
      ipHash: hashIp(req.ip),
    });

    sendData(res, present(row));
  })
);

module.exports = { router };
