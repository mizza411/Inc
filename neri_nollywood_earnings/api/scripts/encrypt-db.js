'use strict';

/**
 * Enable InnoDB tablespace encryption on every table in the current schema
 * (Phase 7c-i finding D-01). The MySQL server must have the keyring_file
 * plugin loaded and active. The script refuses to do anything when the
 * keyring is absent, so it cannot report success on a plain server.
 *
 * Forward-only and idempotent: a table already showing ENCRYPTION='Y' is left
 * alone. Run it after migrations on a keyring-enabled server.
 */
function quoteTable(name) {
  return `\`${String(name).replace(/`/g, '``')}\``;
}

async function encryptDatabase(pool) {
  const [plugins] = await pool.query(
    "SELECT PLUGIN_NAME AS name, PLUGIN_STATUS AS status FROM information_schema.PLUGINS WHERE PLUGIN_NAME = 'keyring_file'"
  );
  const active = plugins.some((p) => String(p.status).toUpperCase() === 'ACTIVE');
  if (!active) {
    throw new Error(
      'MySQL keyring_file plugin is not active. Load it with --early-plugin-load=keyring_file before running this step.'
    );
  }

  const [tables] = await pool.query(
    "SELECT TABLE_NAME AS name FROM information_schema.TABLES WHERE TABLE_SCHEMA = DATABASE() AND TABLE_TYPE = 'BASE TABLE' ORDER BY TABLE_NAME"
  );

  let encrypted = 0;
  let already = 0;

  for (const row of tables) {
    const name = row.name;
    const [createRows] = await pool.query(`SHOW CREATE TABLE ${quoteTable(name)}`);
    const ddl = createRows[0]['Create Table'] || '';
    if (/ENCRYPTION='Y'/.test(ddl)) {
      already += 1;
      continue;
    }
    await pool.query(`ALTER TABLE ${quoteTable(name)} ENCRYPTION='Y'`);
    encrypted += 1;
  }

  // Verify from the server's own DDL output. INFORMATION_SCHEMA.INNODB_TABLESPACES
  // needs the PROCESS privilege, which the application user should not hold.
  const [verifyRows] = await pool.query(
    "SELECT TABLE_NAME AS name FROM information_schema.TABLES WHERE TABLE_SCHEMA = DATABASE() AND TABLE_TYPE = 'BASE TABLE' ORDER BY TABLE_NAME"
  );
  const plain = [];
  for (const row of verifyRows) {
    const [createRows] = await pool.query(`SHOW CREATE TABLE ${quoteTable(row.name)}`);
    const ddl = createRows[0]['Create Table'] || '';
    if (!/ENCRYPTION='Y'/.test(ddl)) plain.push(row.name);
  }
  if (plain.length > 0) {
    throw new Error(`tables still unencrypted: ${plain.join(', ')}`);
  }

  return { encrypted, already, verified: verifyRows.length };
}

module.exports = { encryptDatabase };

if (require.main === module) {
  const { getPool, closePool } = require('../src/db');
  const pool = getPool();
  encryptDatabase(pool)
    .then(({ encrypted, already, verified }) => {
      // eslint-disable-next-line no-console
      console.log(
        `db encryption: ${encrypted} altered, ${already} already encrypted, ${verified} tables verified`
      );
    })
    .catch((err) => {
      // eslint-disable-next-line no-console
      console.error('db encryption failed:', err.message);
      process.exitCode = 1;
    })
    .finally(() => closePool());
}
