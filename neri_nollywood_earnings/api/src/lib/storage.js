'use strict';

const fs = require('node:fs');
const fsp = require('node:fs/promises');
const path = require('node:path');
const { env } = require('../config');

/**
 * Local filesystem storage. Keys are relative and never user supplied.
 * The S3 adapter is a later slice; the interface below is what it must match.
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
  await fsp.mkdir(path.dirname(full), { recursive: true });
  await fsp.writeFile(full, buffer);
  return key;
}

function createReadStream(key) {
  return fs.createReadStream(resolveKey(key));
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

module.exports = { put, createReadStream, remove, exists, documentKey, rootDir };
