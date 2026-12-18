'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { encryptDatabase } = require('../scripts/encrypt-db');

/**
 * Small fake pool that tracks table DDL as the server would. Every query the
 * script issues is recorded so a refusal test can prove nothing was altered.
 */
function makePool({ pluginStatus, tables, encrypted = [] }) {
  const ddl = {};
  for (const name of tables) {
    ddl[name] = encrypted.includes(name)
      ? `CREATE TABLE \`${name}\` (...) ENCRYPTION='Y'`
      : `CREATE TABLE \`${name}\` (...)`;
  }
  const queries = [];

  async function query(sql) {
    queries.push(sql);
    if (sql.includes('information_schema.PLUGINS')) {
      return [[{ name: 'keyring_file', status: pluginStatus }]];
    }
    if (sql.includes('information_schema.TABLES')) {
      return [tables.map((name) => ({ name }))];
    }
    const showMatch = sql.match(/^SHOW CREATE TABLE `([^`]+)`$/);
    if (showMatch) {
      return [[{ 'Create Table': ddl[showMatch[1]] }]];
    }
    const alterMatch = sql.match(/^ALTER TABLE `([^`]+)` ENCRYPTION='Y'$/);
    if (alterMatch) {
      const name = alterMatch[1];
      if (!ddl[name].includes("ENCRYPTION='Y'")) ddl[name] += " ENCRYPTION='Y'";
      return [{ affectedRows: 0 }];
    }
    throw new Error(`unexpected query: ${sql}`);
  }

  return { query, queries, ddl };
}

test('encrypt-db refuses and alters nothing when keyring_file is not active', async () => {
  for (const status of [undefined, 'INACTIVE', 'DISABLED']) {
    const pool = makePool({
      pluginStatus: status,
      tables: ['schema_migration', 'document_version'],
      encrypted: status === undefined ? [] : ['schema_migration'],
    });
    if (status === undefined) {
      // Simulate a server where the plugin is not installed at all.
      pool.query = async (sql) => {
        pool.queries.push(sql);
        if (sql.includes('information_schema.PLUGINS')) return [[]];
        throw new Error('should not reach tables query');
      };
    }
    await assert.rejects(
      encryptDatabase(pool),
      /keyring_file plugin is not active/
    );
    assert.equal(pool.queries.some((q) => q.startsWith('ALTER TABLE')), false);
  }
});

test('encrypt-db alters unencrypted tables, skips encrypted ones, and verifies all', async () => {
  const pool = makePool({
    pluginStatus: 'ACTIVE',
    tables: ['schema_migration', 'app_user', 'document_version'],
    encrypted: ['schema_migration'],
  });

  const result = await encryptDatabase(pool);
  assert.deepEqual(result, { encrypted: 2, already: 1, verified: 3 });
  assert.ok(pool.queries.includes('ALTER TABLE `app_user` ENCRYPTION=\'Y\''));
  assert.ok(pool.queries.includes('ALTER TABLE `document_version` ENCRYPTION=\'Y\''));
  assert.equal(pool.queries.includes('ALTER TABLE `schema_migration` ENCRYPTION=\'Y\''), false);
  assert.equal(pool.ddl.document_version.includes("ENCRYPTION='Y'"), true);
});

test('encrypt-db fails instead of reporting success if a table stays unencrypted', async () => {
  const pool = makePool({
    pluginStatus: 'ACTIVE',
    tables: ['app_user'],
    encrypted: [],
  });
  // Simulate a server that accepts the ALTER but does not record encryption.
  const original = pool.query;
  pool.query = async (sql) => {
    if (sql.startsWith('ALTER TABLE')) {
      pool.queries.push(sql);
      return [{ affectedRows: 0 }];
    }
    return original(sql);
  };
  await assert.rejects(encryptDatabase(pool), /tables still unencrypted: app_user/);
});
