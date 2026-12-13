'use strict';

const { query } = require('../db');
const { identify } = require('./identify');
const { unauthenticated, notFound, forbidden } = require('../http/errors');

/**
 * Turns a verified identity into a local app_user row.
 *
 * The identity proves who the caller is. The row proves they have been
 * provisioned. A verified identity with no row is told to bootstrap, and
 * bootstrapping creates a user only. It never creates an organisation.
 * Phase 5, refusal 12.
 *
 * A bad or missing credential is stored on the request rather than thrown, so
 * that an unknown path still answers 404 instead of 401 and routing is not
 * affected by authentication.
 */
function resolveUser() {
  return async (req, res, next) => {
    try {
      const identity = await identify(req);
      req.identity = identity;

      const rows = await query(
        'SELECT id, status, display_name, email FROM app_user WHERE firebase_uid = ? LIMIT 1',
        [identity.uid]
      );

      if (rows.length === 0) {
        req.user = null;
        return next();
      }
      if (rows[0].status !== 'active') {
        req.user = null;
        req.authError = unauthenticated('account_not_active');
        return next();
      }

      req.user = { id: rows[0].id, displayName: rows[0].display_name, email: rows[0].email };
      return next();
    } catch (err) {
      req.user = null;
      req.authError = err;
      return next();
    }
  };
}

function requireIdentity() {
  return (req, res, next) => {
    if (req.authError) return next(req.authError);
    if (!req.identity) return next(unauthenticated('auth_required'));
    return next();
  };
}

function requireUser() {
  return (req, res, next) => {
    if (req.authError) return next(req.authError);
    if (!req.user) return next(unauthenticated('bootstrap_required'));
    return next();
  };
}

/**
 * Resolve the caller's membership on every single request from MySQL.
 * Never from a token claim. Phase 4, rule A2.
 *
 * A missing membership returns 404, not 403. Phase 4, rule A3.
 */
function requireMembership() {
  return async (req, res, next) => {
    try {
      const orgId = req.params.orgId;
      const rows = await query(
        `SELECT m.role, o.id AS org_id, o.name, o.org_type, o.status AS org_status
           FROM org_member m
           JOIN organisation o ON o.id = m.org_id
          WHERE m.org_id = ? AND m.user_id = ? AND m.status = 'active'
          LIMIT 1`,
        [orgId, req.user.id]
      );

      if (rows.length === 0) throw notFound('organisation_not_found');
      if (rows[0].org_status !== 'active') throw forbidden('organisation_not_active');

      req.org = { id: rows[0].org_id, name: rows[0].name, type: rows[0].org_type };
      req.membership = { role: rows[0].role };
      return next();
    } catch (err) {
      return next(err);
    }
  };
}

function requireRole(...allowed) {
  return (req, res, next) => {
    if (!req.membership) return next(forbidden('membership_missing'));
    if (!allowed.includes(req.membership.role)) return next(forbidden('role_not_permitted'));
    return next();
  };
}

module.exports = { resolveUser, requireIdentity, requireUser, requireMembership, requireRole };
