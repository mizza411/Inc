'use strict';

const { test, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

// config.js is read when storage.js loads, so set a clean dev env and a
// disposable storage root before the require.
const ROOT = fs.mkdtempSync(path.join(os.tmpdir(), 'neri-storage-test-'));
process.env.NODE_ENV = 'development';
process.env.AUTH_MODE = 'dev';
process.env.STORAGE_ROOT = ROOT;
process.env.STORAGE_ENCRYPTION_KEY = '22'.repeat(32);

const crypto = require('../src/lib/crypto');
const { migrateTree } = require('../scripts/encrypt-storage');
const storage = require('../src/lib/storage');

after(() => {
  fs.rmSync(ROOT, { recursive: true, force: true });
});

function readStream(stream) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    stream.on('data', (chunk) => chunks.push(chunk));
    stream.on('end', () => resolve(Buffer.concat(chunks)));
    stream.on('error', reject);
  });
}

test('documentKey builds the server path from ids and never from a filename', () => {
  assert.equal(
    storage.documentKey('01ORG00000000000000000000A', '01DOC00000000000000000000B', '01VER00000000000000000000C'),
    'org/01ORG00000000000000000000A/doc/01DOC00000000000000000000B/01VER00000000000000000000C.bin'
  );
  assert.equal(storage.documentKey('..', '..', '..').includes('..'), true, 'the helper does not sanitise, callers pass ULIDs');
  assert.equal(storage.rootDir(), path.resolve(ROOT));
});

test('put, exists, createReadStream, and remove round-trip a valid key', async () => {
  const key = storage.documentKey('org-a', 'doc-b', 'ver-c');
  const body = Buffer.from('contract bytes for the round trip');

  assert.equal(await storage.put(key, body), key);
  assert.equal(await storage.exists(key), true);

  const streamed = await readStream(storage.createReadStream(key));
  assert.deepEqual(streamed, body);

  await storage.remove(key);
  assert.equal(await storage.exists(key), false);
  await storage.remove(key);
});

test('every storage operation refuses a key that escapes the storage root', async () => {
  const escapePath = path.join(ROOT, '..', 'escape.bin');
  const keys = [
    '../escape.bin',
    'org/../../escape.bin',
    path.join('..', `${path.basename(ROOT)}-evil`, 'escape.bin'),
  ];

  for (const key of keys) {
    await assert.rejects(storage.put(key, Buffer.from('nope')), /escapes the storage root/);
    await assert.rejects(storage.remove(key), /escapes the storage root/);
    assert.throws(() => storage.createReadStream(key), /escapes the storage root/);
    assert.equal(await storage.exists(key), false);
  }

  assert.equal(fs.existsSync(escapePath), false);
  assert.equal(fs.existsSync(path.join(ROOT, '..', `${path.basename(ROOT)}-evil`)), false);
});

test('storage writes an authenticated envelope, never the plaintext bytes', async () => {
  const key = storage.documentKey('org-a', 'doc-enc', 'ver-1');
  const body = Buffer.from('contract plaintext marker: ZEBRA-4417 must never be on disk', 'utf8');

  await storage.put(key, body);
  const onDisk = fs.readFileSync(path.resolve(ROOT, key));
  assert.equal(onDisk.subarray(0, 8).toString('ascii'), 'NERIENC1');
  assert.equal(onDisk.includes(Buffer.from('ZEBRA-4417')), false);
  assert.ok(onDisk.length > body.length);

  const secondKey = storage.documentKey('org-a', 'doc-enc', 'ver-2');
  await storage.put(secondKey, body);
  const second = fs.readFileSync(path.resolve(ROOT, secondKey));
  assert.notDeepEqual(onDisk, second, 'a fresh IV must change the ciphertext');

  assert.deepEqual(await storage.read(key), body);
  assert.deepEqual(await readStream(storage.createReadStream(secondKey)), body);
});

test('storage refuses a tampered envelope or one moved to another storage key', async () => {
  const key = storage.documentKey('org-a', 'doc-tamper', 'ver-1');
  const body = Buffer.from('tamper-evident contract bytes', 'utf8');
  await storage.put(key, body);

  const full = path.resolve(ROOT, key);
  const envelope = fs.readFileSync(full);
  const tampered = Buffer.from(envelope);
  tampered[tampered.length - 1] ^= 0xff;
  fs.writeFileSync(full, tampered);
  await assert.rejects(storage.read(key), /failed authentication/);
  await assert.rejects(readStream(storage.createReadStream(key)), /failed authentication/);

  const movedKey = storage.documentKey('org-a', 'doc-tamper', 'ver-2');
  fs.mkdirSync(path.dirname(path.resolve(ROOT, movedKey)), { recursive: true });
  fs.writeFileSync(path.resolve(ROOT, movedKey), envelope);
  await assert.rejects(storage.read(movedKey), /failed authentication/);
});

test('migrateTree encrypts legacy plaintext files in place and leaves valid envelopes alone', async () => {
  // Earlier tests left tampered and moved envelopes on purpose. Start clean so
  // the fixture holds only the two valid cases this test describes.
  fs.rmSync(ROOT, { recursive: true, force: true });
  fs.mkdirSync(ROOT, { recursive: true });

  const plainKey = 'org/legacy/doc/plain/ver.bin';
  const encryptedKey = storage.documentKey('org-a', 'doc-old', 'ver-1');
  const plainBody = Buffer.from('legacy plaintext contract bytes', 'utf8');
  const encryptedBody = Buffer.from('already encrypted contract bytes', 'utf8');

  fs.mkdirSync(path.dirname(path.resolve(ROOT, plainKey)), { recursive: true });
  fs.writeFileSync(path.resolve(ROOT, plainKey), plainBody);
  await storage.put(encryptedKey, encryptedBody);
  const before = fs.readFileSync(path.resolve(ROOT, encryptedKey));

  const result = await migrateTree(ROOT, crypto.parseKey('22'.repeat(32)));
  assert.deepEqual(result, { encrypted: 1, already: 1 });
  assert.equal(fs.readFileSync(path.resolve(ROOT, plainKey)).subarray(0, 8).toString('ascii'), 'NERIENC1');
  assert.deepEqual(await storage.read(plainKey), plainBody);
  assert.deepEqual(fs.readFileSync(path.resolve(ROOT, encryptedKey)), before);
  assert.deepEqual(await storage.read(encryptedKey), encryptedBody);

  const again = await migrateTree(ROOT, crypto.parseKey('22'.repeat(32)));
  assert.equal(again.encrypted, 0);
  assert.equal(again.already, 2);
});

test('storage refuses an absolute key outside the root', async () => {
  const absolute = path.join(os.tmpdir(), `neri-storage-abs-${process.pid}.bin`);
  await assert.rejects(storage.put(absolute, Buffer.from('nope')), /escapes the storage root/);
  await assert.rejects(storage.remove(absolute), /escapes the storage root/);
  assert.throws(() => storage.createReadStream(absolute), /escapes the storage root/);
  assert.equal(fs.existsSync(absolute), false);
});
