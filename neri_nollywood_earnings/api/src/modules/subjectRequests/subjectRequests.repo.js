'use strict';

const { query } = require('../../db');
const { ulid } = require('../../lib/ulid');

const REQUEST_TYPES = ['access', 'correction', 'deletion', 'portability'];
const SUBJECT_KINDS = ['performer', 'user', 'other'];

/**
 * Record a data subject request. The platform is the controller for security
 * records, so org_id is optional and the request may be platform level.
 * Phase 7c finding D-10.
 */
async function logRequest(input) {
  const id = ulid();
  await query(
    `INSERT INTO subject_request_log
        (id, org_id, request_type, subject_kind, subject_ref, requested_by, status, note, created_at)
     VALUES (?, ?, ?, ?, ?, ?, 'received', ?, ?)`,
    [
      id,
      input.orgId || null,
      input.requestType,
      input.subjectKind || 'other',
      input.subjectRef || null,
      input.requestedBy || null,
      input.note || null,
      new Date(),
    ]
  );
  return id;
}

async function listRequests(limit) {
  return query(
    `SELECT id, org_id, request_type, subject_kind, subject_ref, status, note, created_at
       FROM subject_request_log
      ORDER BY created_at DESC
      LIMIT ?`,
    [limit || 200]
  );
}

module.exports = { REQUEST_TYPES, SUBJECT_KINDS, logRequest, listRequests };
