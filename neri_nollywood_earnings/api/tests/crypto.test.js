'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('../src/lib/crypto');

const KEY_HEX = 'ab'.repeat(32);
const KEY = Buffer.from(KEY_HEX, 'hex');
const KEY_B64 = KEY.toString('base64');

test('parseKey accepts 64 hex characters and base64 of 32 bytes', () => {
  assert.deepEqual(crypto.parseKey(KEY_HEX), KEY);
  assert.deepEqual(crypto.parseKey(KEY_HEX.toUpperCase()), KEY);
  assert.deepEqual(crypto.parseKey(KEY_B64), KEY);
  assert.deepEqual(crypto.parseKey(`  ${KEY_HEX}  `), KEY);
});

test('parseKey refuses missing, short, and non-string values', () => {
  assert.throws(() => crypto.parseKey(''), /missing/);
  assert.throws(() => crypto.parseKey('   '), /missing/);
  assert.throws(() => crypto.parseKey('too-short'), /must be 32 bytes/);
  assert.throws(() => crypto.parseKey(null), /missing/);
  assert.throws(() => crypto.parseKey(undefined), /missing/);
  assert.throws(() => crypto.parseKey(42), /missing/);
});

test('encryptBuffer and decryptBuffer round-trip with the key and AAD binding', () => {
  const plain = Buffer.from('contract bytes, never at rest in plain', 'utf8');
  const envelope = crypto.encryptBuffer(plain, KEY, 'org/a/doc/b/v.bin');
  assert.equal(crypto.isEnvelope(envelope), true);
  assert.equal(envelope.subarray(0, 8).toString('ascii'), 'NERIENC1');
  assert.equal(envelope.includes(plain), false);
  assert.deepEqual(crypto.decryptBuffer(envelope, KEY, 'org/a/doc/b/v.bin'), plain);
});

test('each encryption uses a fresh IV so the same bytes give different envelopes', () => {
  const plain = Buffer.from('same contract twice', 'utf8');
  const one = crypto.encryptBuffer(plain, KEY, 'k');
  const two = crypto.encryptBuffer(plain, KEY, 'k');
  assert.notDeepEqual(one, two);
  assert.deepEqual(crypto.decryptBuffer(one, KEY, 'k'), plain);
  assert.deepEqual(crypto.decryptBuffer(two, KEY, 'k'), plain);
});

test('a tampered envelope, wrong key, or moved envelope fails authentication', () => {
  const plain = Buffer.from('sealed contract', 'utf8');
  const envelope = crypto.encryptBuffer(plain, KEY, 'org/a/doc/b/v1.bin');

  const tampered = Buffer.from(envelope);
  tampered[tampered.length - 1] ^= 0xff;
  assert.throws(() => crypto.decryptBuffer(tampered, KEY, 'org/a/doc/b/v1.bin'), /failed authentication/);

  const wrongKey = Buffer.alloc(32, 0x11);
  assert.throws(() => crypto.decryptBuffer(envelope, wrongKey, 'org/a/doc/b/v1.bin'), /failed authentication/);

  assert.throws(
    () => crypto.decryptBuffer(envelope, KEY, 'org/a/doc/b/v2.bin'),
    /failed authentication/
  );

  assert.throws(() => crypto.decryptBuffer(plain, KEY, 'k'), /not encrypted/);
  assert.throws(() => crypto.decryptBuffer(Buffer.alloc(4), KEY, 'k'), /not encrypted/);
  assert.throws(() => crypto.encryptBuffer(plain, Buffer.alloc(31), 'k'), /key must be 32 bytes/);
});
