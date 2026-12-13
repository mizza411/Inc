'use strict';

const express = require('express');
const { requireUser, requireMembership, requireRole } = require('../../auth/authorize');
const { asyncHandler } = require('../../http/middleware');
const { sendData, sendPage, readPaging } = require('../../http/respond');
const { notFound, unprocessable } = require('../../http/errors');
const { appendAudit, hashIp } = require('../audit/audit.repo');
const repo = require('./projects.repo');

const router = express.Router({ mergeParams: true });

const ROLES_WRITE = ['owner', 'admin'];
const FORMATS = ['feature', 'series', 'short', 'other'];

function present(row) {
  return {
    id: row.id,
    title: row.title,
    format: row.format,
    start_date: row.start_date ? row.start_date.toISOString().slice(0, 10) : null,
    status: row.status,
    created_at: row.created_at,
  };
}

router.get(
  '/orgs/:orgId/projects',
  requireUser(),
  requireMembership(),
  asyncHandler(async (req, res) => {
    const paging = readPaging(req.query);
    const [rows, total] = await Promise.all([
      repo.listByOrg(req.org.id, paging),
      repo.countByOrg(req.org.id),
    ]);
    sendPage(res, rows.map(present), {
      limit: paging.limit,
      offset: paging.offset,
      total,
    });
  })
);

router.post(
  '/orgs/:orgId/projects',
  requireUser(),
  requireMembership(),
  requireRole(...ROLES_WRITE),
  asyncHandler(async (req, res) => {
    const body = req.body || {};
    const title = typeof body.title === 'string' ? body.title.trim() : '';
    const format = body.format || 'feature';

    if (title.length < 1 || title.length > 200) throw unprocessable('title_invalid', { field: 'title' });
    if (!FORMATS.includes(format)) throw unprocessable('format_invalid', { field: 'format' });

    let startDate = null;
    if (body.start_date) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(body.start_date)) {
        throw unprocessable('start_date_invalid', { field: 'start_date' });
      }
      startDate = body.start_date;
    }

    const created = await repo.create(req.org.id, { title, format, startDate }, req.user.id);
    const row = await repo.getScoped(req.org.id, created.id);

    await appendAudit(null, {
      orgId: req.org.id,
      actorType: 'user',
      actorId: req.user.id,
      entityType: 'project',
      entityId: created.id,
      action: 'project.create',
      ipHash: hashIp(req.ip),
    });

    sendData(res, present(row), 201);
  })
);

router.get(
  '/orgs/:orgId/projects/:projectId',
  requireUser(),
  requireMembership(),
  asyncHandler(async (req, res) => {
    const row = await repo.getScoped(req.org.id, req.params.projectId);
    if (!row) throw notFound('project_not_found');
    sendData(res, present(row));
  })
);

module.exports = { router };
