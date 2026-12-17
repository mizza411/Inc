'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createHmac } = require('node:crypto');
const { sha256Hex, hmacHex, randomTokenHex, safeEqualHex } = require('../src/lib/hash');

test('sha256Hex returns the standard sha256 digest as 64 lowercase hex chars', () => {
  assert.equal(
    sha256Hex(Buffer.from('abc')),
    'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad'
  );
  assert.match(sha256Hex(Buffer.alloc(0)), /^[0-9a-f]{64}$/);
});

test('hmacHex is keyed, deterministic, and stringifies its value', () => {
  const a = hmacHex('pepper-one', '08012345678');
  const b = hmacHex('pepper-one', '08012345678');
  const c = hmacHex('pepper-two', '08012345678');

  assert.equal(a, b);
  assert.notEqual(a, c);
  assert.equal(a, createHmac('sha256', 'pepper-one').update('08012345678').digest('hex'));
  assert.equal(hmacHex('pepper-one', 12345), hmacHex('pepper-one', '12345'));
  assert.match(a, /^[0-9a-f]{64}$/);
});

test('randomTokenHex uses 32 bytes by default and returns fresh lowercase hex', () => {
  const a = randomTokenHex();
  const b = randomTokenHex();
  assert.match(a, /^[0-9a-f]{64}$/);
  assert.match(b, /^[0-9a-f]{64}$/);
  assert.notEqual(a, b);
  assert.equal(randomTokenHex(16).length, 32);
});

test('safeEqualHex compares equal values and rejects mismatch, length change, and non-strings', () => {
  const hash = sha256Hex(Buffer.from('contract'));
  const lastFlipped = hash.slice(0, 63) + (hash[63] === '0' ? '1' : '0');

  assert.equal(safeEqualHex(hash, hash), true);
  assert.equal(safeEqualHex(hash, lastFlipped), false, 'same length, one hex digit differs');
  assert.equal(safeEqualHex(hash, sha256Hex(Buffer.from('contracts'))), false);
  assert.equal(safeEqualHex(hash, hash.slice(0, 62)), false);
  // Buffer.from(hex) is case-insensitive, so uppercase hex of the same bytes matches.
  assert.equal(safeEqualHex(hash, hash.toUpperCase()), true);
  assert.equal(safeEqualHex(null, hash), false);
  assert.equal(safeEqualHex(undefined, undefined), false);
  assert.equal(safeEqualHex(123, 123), false);
});
