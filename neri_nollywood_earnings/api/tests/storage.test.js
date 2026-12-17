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

test('storage refuses an absolute key outside the root', async () => {
  const absolute = path.join(os.tmpdir(), `neri-storage-abs-${process.pid}.bin`);
  await assert.rejects(storage.put(absolute, Buffer.from('nope')), /escapes the storage root/);
  await assert.rejects(storage.remove(absolute), /escapes the storage root/);
  assert.throws(() => storage.createReadStream(absolute), /escapes the storage root/);
  assert.equal(fs.existsSync(absolute), false);
});
