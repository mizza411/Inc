'use strict';

/**
 * Phase 7b finding F-08. The unhandled-error handler logs a fixed safe shape,
 * never the bound values a MySQL error tucks into `message` and `sqlMessage`.
 */
process.env.NODE_ENV = 'development';
process.env.AUTH_MODE = 'dev';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { safeErrorShape } = require('../src/app');

test('safeErrorShape drops the MySQL message and sqlMessage that hold bound values', () => {
  const dupErr = Object.assign(
    new Error("Duplicate entry 'alice@example.test' for key 'app_user.email'"),
    {
      name: 'Error',
      code: 'ER_DUP_ENTRY',
      errno: 1062,
      sqlState: '23000',
      sqlMessage: "Duplicate entry 'alice@example.test' for key 'app_user.email'",
      sql: 'INSERT INTO app_user (email) VALUES (?)',
      parameters: ['alice@example.test'],
    }
  );

  const shape = safeErrorShape(dupErr);

  assert.equal(shape.code, 'ER_DUP_ENTRY');
  assert.equal(shape.errno, 1062);
  assert.equal(shape.sqlState, '23000');
  assert.equal(shape.sql, 'INSERT INTO app_user (email) VALUES (?)');
  assert.equal(shape.message, undefined, 'the interpolated message is dropped');
  assert.equal(shape.sqlMessage, undefined);
  assert.equal(shape.parameters, undefined);
  assert.equal(shape.stack, undefined);

  const text = JSON.stringify(shape);
  assert.equal(text.includes('alice@example.test'), false, 'the bound value never reaches the log');
});

test('safeErrorShape keeps the static message of a non-MySQL internal error', () => {
  const err = new Error('upload temp file does not match streamed size');
  const shape = safeErrorShape(err);
  assert.equal(shape.name, 'Error');
  assert.equal(shape.message, 'upload temp file does not match streamed size');
  assert.equal(shape.sqlState, undefined);
  assert.equal(shape.sql, undefined);
});
