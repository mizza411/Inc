'use strict';

const fsp = require('node:fs/promises');
const path = require('node:path');
const { PassThrough } = require('node:stream');
const { env } = require('../config');
const { encryptBuffer, decryptBuffer } = require('./crypto');

/**
 * Local filesystem storage. Keys are relative and never user supplied.
 * The S3 adapter is a later slice; the interface below is what it must match.
 *
 * Bytes are written as an authenticated AES-256-GCM envelope, with the storage
 * key bound as additional authenticated data. Phase 7c-i finding D-01.
 */
function rootDir() {
  return path.resolve(process.cwd(), env.storage.root);
}

function resolveKey(key) {
  const root = rootDir();
  const full = path.resolve(root, key);
  // Defence in depth: a key that escapes the root is a bug or an attack.
  if (full !== root && !full.startsWith(root + path.sep)) {
    throw new Error('storage key escapes the storage root');
  }
  return full;
}

async function put(key, buffer) {
  const full = resolveKey(key);
  const envelope = encryptBuffer(buffer, env.storage.encryptionKey, key);
  await fsp.mkdir(path.dirname(full), { recursive: true });
  await fsp.writeFile(full, envelope, { mode: 0o600 });
  return key;
}

async function read(key) {
  const full = resolveKey(key);
  const envelope = await fsp.readFile(full);
  return decryptBuffer(envelope, env.storage.encryptionKey, key);
}

function createReadStream(key) {
  const full = resolveKey(key);
  const out = new PassThrough();
  fsp
    .readFile(full)
    .then((envelope) => {
      out.end(decryptBuffer(envelope, env.storage.encryptionKey, key));
    })
    .catch((err) => out.destroy(err));
  return out;
}

async function remove(key) {
  try {
    await fsp.unlink(resolveKey(key));
  } catch (err) {
    if (err.code !== 'ENOENT') throw err;
  }
}

async function exists(key) {
  try {
    await fsp.access(resolveKey(key));
    return true;
  } catch (_) {
    return false;
  }
}

function documentKey(orgId, documentId, versionId) {
  return path.posix.join('org', orgId, 'doc', documentId, `${versionId}.bin`);
}

module.exports = { put, read, createReadStream, remove, exists, documentKey, rootDir };
