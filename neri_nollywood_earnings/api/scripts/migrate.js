'use strict';

const fs = require('node:fs');
const path = require('node:path');

/**
 * Minimal forward-only migrator. Every applied file is recorded so a restart is
 * safe. There is no down migration, on purpose: a contract vault should not
 * carry a command that drops a table.
 */
function splitStatements(sql) {
  const withoutLineComments = sql
    .split(/\r?\n/)
    .filter((line) => !line.trim().startsWith('--'))
    .join('\n');

  return withoutLineComments
    .split(';')
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

async function ensureMigrationTable(pool) {
  await pool.query(
    `CREATE TABLE IF NOT EXISTS schema_migration (
       name       VARCHAR(200) PRIMARY KEY,
       applied_at DATETIME(6) NOT NULL
     ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`
  );
}

async function runMigrations(pool, migrationsDir) {
  await ensureMigrationTable(pool);
  const dir = migrationsDir || path.resolve(__dirname, '..', 'migrations');
  const files = fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.sql'))
    .sort();

  const applied = [];
  for (const file of files) {
    const [rows] = await pool.query('SELECT name FROM schema_migration WHERE name = ?', [file]);
    if (rows.length > 0) continue;

    const sql = fs.readFileSync(path.join(dir, file), 'utf8');
    for (const statement of splitStatements(sql)) {
      await pool.query(statement);
    }
    await pool.query('INSERT INTO schema_migration (name, applied_at) VALUES (?, ?)', [file, new Date()]);
    applied.push(file);
  }
  return applied;
}

module.exports = { runMigrations };

if (require.main === module) {
  const mysql = require('mysql2/promise');
  const { env } = require('../src/config');

  (async () => {
    const conn = await mysql.createConnection({
      host: env.db.host,
      port: env.db.port,
      user: env.db.user,
      password: env.db.password,
      database: env.db.database,
      multipleStatements: false,
    });
    const applied = await runMigrations(conn);
    // eslint-disable-next-line no-console
    console.log(applied.length === 0 ? 'migrations: nothing to apply' : `migrations applied: ${applied.join(', ')}`);
    await conn.end();
  })().catch((err) => {
    // eslint-disable-next-line no-console
    console.error('migration failed', err);
    process.exit(1);
  });
}
