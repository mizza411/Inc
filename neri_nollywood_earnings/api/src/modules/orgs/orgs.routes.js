'use strict';

const express = require('express');
const { query, withTransaction } = require('../../db');
const { ulid } = require('../../lib/ulid');
const { requireIdentity, requireUser, requireMembership } = require('../../auth/authorize');
const { asyncHandler } = require('../../http/middleware');
const { sendData } = require('../../http/respond');
const { forbidden, unauthenticated } = require('../../http/errors');
const { appendAudit, hashIp } = require('../audit/audit.repo');

const router = express.Router();

/**
 * POST /session/bootstrap
 * Map a verified identity to a local user row. An existing active user is
 * returned and their last_seen_at is updated. A new user is created only when
 * their email matches a pending user_invite row, and the user creation is
 * audited. Never creates an organisation. Phase 5, refusal 12, and Phase 7b
 * finding F-07.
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

    const email = String(identity.email || '').trim().toLowerCase();
    if (!email) throw forbidden('invite_required');

    const displayName = (identity.displayName || identity.email || 'New user').slice(0, 160);

    const result = await withTransaction(async (conn) => {
      const [existing] = await conn.execute(
        'SELECT id, status, display_name FROM app_user WHERE firebase_uid = ? LIMIT 1 FOR UPDATE',
        [identity.uid]
      );
      if (existing.length > 0) {
        if (existing[0].status !== 'active') throw unauthenticated('account_not_active');
        await conn.execute('UPDATE app_user SET last_seen_at = ? WHERE id = ?', [new Date(), existing[0].id]);
        return { id: existing[0].id, displayName: existing[0].display_name, created: false };
      }

      const [invites] = await conn.execute(
        `SELECT id FROM user_invite
          WHERE email = ? AND consumed_at IS NULL
          ORDER BY created_at ASC
          LIMIT 1 FOR UPDATE`,
        [email]
      );
      if (invites.length === 0) throw forbidden('invite_required');

      const id = ulid();
      const now = new Date();
      await conn.execute(
        `INSERT INTO app_user (id, firebase_uid, email, display_name, status, created_at, last_seen_at)
         VALUES (?, ?, ?, ?, 'active', ?, ?)`,
        [id, identity.uid, email, displayName, now, now]
      );
      await conn.execute(
        'UPDATE user_invite SET consumed_at = ?, consumed_by = ? WHERE id = ? AND consumed_at IS NULL',
        [now, id, invites[0].id]
      );
      await appendAudit(conn, {
        actorType: 'user',
        actorId: id,
        entityType: 'app_user',
        entityId: id,
        action: 'user.bootstrap_created',
        ipHash: hashIp(req.ip),
      });
      return { id, displayName, created: true };
    });

    if (result.created) {
      return sendData(
        res,
        { user: { id: result.id, display_name: result.displayName }, created: true },
        201
      );
    }
    return sendData(res, { user: { id: result.id, display_name: result.displayName }, created: false });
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
