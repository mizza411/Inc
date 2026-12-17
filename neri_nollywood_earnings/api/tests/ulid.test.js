'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { ulid, isUlid } = require('../src/lib/ulid');

const CROCKFORD = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';

test('ulid returns a 26-char Crockford base32 id with a 10-char time prefix', () => {
  const id = ulid(0);
  assert.equal(id.length, 26);
  assert.equal(id.slice(0, 10), '0000000000');
  for (const ch of id) assert.ok(CROCKFORD.includes(ch), `unexpected char ${ch}`);
  assert.equal(isUlid(id), true);
});

test('ulid time prefix follows the millisecond argument and random part differs', () => {
  const a = ulid(1469918176385);
  const b = ulid(1469918176385);
  const c = ulid(1469918176386);

  assert.equal(a.slice(0, 10), b.slice(0, 10));
  assert.notEqual(a.slice(0, 10), c.slice(0, 10));
  assert.notEqual(a, b);
  assert.ok(a.slice(0, 10) < c.slice(0, 10), 'later time must sort after earlier time');
});

test('ulid ids are unique across many calls in the same millisecond', () => {
  const seen = new Set();
  for (let i = 0; i < 200; i += 1) seen.add(ulid(1700000000000));
  assert.equal(seen.size, 200);
});

test('isUlid accepts a standard id and rejects malformed values', () => {
  assert.equal(isUlid('01ARZ3NDEKTSV4RRFFQ69G5FAV'), true);
  assert.equal(isUlid('01arz3ndektsv4rrffq69g5fav'), false, 'lowercase is not valid');
  assert.equal(isUlid('01ARZ3NDEKTSV4RRFFQ69G5FA'), false, '25 chars is too short');
  assert.equal(isUlid('01ARZ3NDEKTSV4RRFFQ69G5FAVV'), false, '27 chars is too long');
  assert.equal(isUlid('01ARZ3NDEKTSV4RRFFQ69G5FAI'), false, 'I is not in the alphabet');
  assert.equal(isUlid('01ARZ3NDEKTSV4RRFFQ69G5FAL'), false, 'L is not in the alphabet');
  assert.equal(isUlid('01ARZ3NDEKTSV4RRFFQ69G5FAO'), false, 'O is not in the alphabet');
  assert.equal(isUlid('01ARZ3NDEKTSV4RRFFQ69G5FAU'), false, 'U is not in the alphabet');
  assert.equal(isUlid(''), false);
  assert.equal(isUlid(null), false);
  assert.equal(isUlid(undefined), false);
  assert.equal(isUlid(12345678901234567890123456), false);
});
