'use strict';

/**
 * Operator tool to record a data subject request (access, correction, deletion
 * or portability) and to list them. Until the performer portal exists, an
 * operator records requests received by email or phone. Phase 7c finding D-10.
 *
 * Usage:
 *   node scripts/request-log.js add <access|correction|deletion|portability> [subject_ref] [note]
 *   node scripts/request-log.js list [limit]
 *
 * Run migrate first so the subject_request_log table exists.
 */
const { getPool, closePool } = require('../src/db');
const { REQUEST_TYPES, logRequest, listRequests } = require('../src/modules/subjectRequests/subjectRequests.repo');

const USAGE =
  'Usage: node scripts/request-log.js add <access|correction|deletion|portability> [subject_ref] [note] | list [limit]';

async function main(argv) {
  const [command, ...rest] = argv;
  const pool = getPool();

  if (command === 'add') {
    if (!rest[0] || !REQUEST_TYPES.includes(rest[0])) throw new Error(USAGE);
    const subjectRef = rest[1] ? String(rest[1]).slice(0, 160) : null;
    const note = rest.slice(2).join(' ').trim().slice(0, 300) || null;
    const id = await logRequest({ requestType: rest[0], subjectRef, note });
    // eslint-disable-next-line no-console
    console.log(`request logged: ${rest[0]} ${id}`);
    return 0;
  }

  if (command === 'list') {
    const limit = Number.parseInt(rest[0], 10) || 200;
    const rows = await listRequests(limit);
    if (rows.length === 0) {
      // eslint-disable-next-line no-console
      console.log('no requests');
      return 0;
    }
    for (const row of rows) {
      const ref = row.subject_ref ? ` ref=${row.subject_ref}` : '';
      // eslint-disable-next-line no-console
      console.log(`${row.created_at} ${row.request_type} ${row.subject_kind} ${row.status}${ref}`);
    }
    return 0;
  }

  throw new Error(USAGE);
}

if (require.main === module) {
  main(process.argv.slice(2))
    .then((code) => {
      process.exitCode = code;
    })
    .catch((err) => {
      // eslint-disable-next-line no-console
      console.error(err.message);
      process.exitCode = 1;
    })
    .finally(() => closePool());
}

module.exports = { main };
