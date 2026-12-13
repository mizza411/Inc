'use strict';

const express = require('express');
const { query } = require('../../db');
const { ulid } = require('../../lib/ulid');
const { requireIdentity, requireUser, requireMembership } = require('../../auth/authorize');
const { asyncHandler } = require('../../http/middleware');
const { sendData } = require('../../http/respond');

const router = express.Router();

/**
 * POST /session/bootstrap
 * Map a verified identity to a local user row. Creates a user on first sight.
 * Never creates an organisation. Phase 5, refusal 12.
 */
router.post(
  '/session/bootstrap',
  requireIdentity(),
  asyncHandler(async (req, res) => {
    const identity = req.identity;

    if (req.user) {
      await query('UPDATE app_user SET last_seen_at = ? WHERE id = ?', [new Date(), req.user.id]);
      return sendData(res, { user: { id: req.user.id, display_name: req.user.displayName }, created: false });
    }

    const displayName = (identity.displayName || identity.email || 'New user').slice(0, 160);
    const id = ulid();
    await query(
      `INSERT INTO app_user (id, firebase_uid, email, display_name, status, created_at, last_seen_at)
       VALUES (?, ?, ?, ?, 'active', ?, ?)`,
      [id, identity.uid, identity.email, displayName, new Date(), new Date()]
    );
    return sendData(res, { user: { id, display_name: displayName }, created: true }, 201);
  })
);

router.get(
  '/me',
  requireUser(),
  asyncHandler(async (req, res) => {
    sendData(res, { id: req.user.id, display_name: req.user.displayName, email: req.user.email });
  })
);

/**
 * The caller's organisations. This is the one place a list spans organisations,
 * and it is scoped by membership, so it cannot leak another tenant.
 */
router.get(
  '/me/organisations',
  requireUser(),
  asyncHandler(async (req, res) => {
    const rows = await query(
      `SELECT o.id, o.name, o.org_type, m.role
         FROM org_member m
         JOIN organisation o ON o.id = m.org_id
        WHERE m.user_id = ? AND m.status = 'active' AND o.status = 'active'
        ORDER BY o.created_at ASC`,
      [req.user.id]
    );
    sendData(res, rows.map((r) => ({ id: r.id, name: r.name, type: r.org_type, role: r.role })));
  })
);

/**
 * GET /orgs/{orgId}
 * Any member may read the organisation. The membership check is the guard.
 */
router.get(
  '/orgs/:orgId',
  requireUser(),
  requireMembership(),
  asyncHandler(async (req, res) => {
    sendData(res, { id: req.org.id, name: req.org.name, type: req.org.type, role: req.membership.role });
  })
);

module.exports = { router };
