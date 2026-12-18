'use strict';

const { createCipheriv, createDecipheriv, randomBytes } = require('node:crypto');

/**
 * Authenticated encryption for document bytes at rest (Phase 7c-i finding
 * D-01). AES-256-GCM with a fresh 12-byte IV per file. The storage key is
 * passed as additional authenticated data, so a valid envelope moved to a
 * different path fails to decrypt.
 *
 * Envelope layout: 8-byte magic, 12-byte IV, 16-byte auth tag, ciphertext.
 */
const MAGIC = Buffer.from('NERIENC1', 'ascii');
const ALGORITHM = 'aes-256-gcm';
const IV_BYTES = 12;
const TAG_BYTES = 16;
const KEY_BYTES = 32;
const HEADER_BYTES = MAGIC.length + IV_BYTES + TAG_BYTES;

function parseKey(value) {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new Error('storage encryption key is missing');
  }
  const trimmed = value.trim();
  const key = /^[0-9a-f]{64}$/i.test(trimmed)
    ? Buffer.from(trimmed, 'hex')
    : Buffer.from(trimmed, 'base64');

  if (key.length !== KEY_BYTES) {
    throw new Error('storage encryption key must be 32 bytes, as 64 hex characters or base64');
  }
  return key;
}

function encryptBuffer(plaintext, key, aad) {
  if (!Buffer.isBuffer(key) || key.length !== KEY_BYTES) {
    throw new Error('encryption key must be 32 bytes');
  }
  const iv = randomBytes(IV_BYTES);
  const cipher = createCipheriv(ALGORITHM, key, iv);
  cipher.setAAD(Buffer.from(String(aad), 'utf8'));
  const ciphertext = Buffer.concat([cipher.update(plaintext), cipher.final()]);
  const tag = cipher.getAuthTag();
  return Buffer.concat([MAGIC, iv, tag, ciphertext]);
}

function isEnvelope(buffer) {
  return (
    Buffer.isBuffer(buffer) &&
    buffer.length >= HEADER_BYTES &&
    buffer.subarray(0, MAGIC.length).equals(MAGIC)
  );
}

function decryptBuffer(envelope, key, aad) {
  if (!isEnvelope(envelope)) {
    throw new Error('storage envelope is not encrypted');
  }
  const iv = envelope.subarray(MAGIC.length, MAGIC.length + IV_BYTES);
  const tag = envelope.subarray(MAGIC.length + IV_BYTES, HEADER_BYTES);
  const ciphertext = envelope.subarray(HEADER_BYTES);

  try {
    const decipher = createDecipheriv(ALGORITHM, key, iv);
    decipher.setAAD(Buffer.from(String(aad), 'utf8'));
    decipher.setAuthTag(tag);
    return Buffer.concat([decipher.update(ciphertext), decipher.final()]);
  } catch (_) {
    throw new Error('storage envelope failed authentication');
  }
}

module.exports = {
  MAGIC,
  KEY_BYTES,
  HEADER_BYTES,
  parseKey,
  encryptBuffer,
  decryptBuffer,
  isEnvelope,
};
