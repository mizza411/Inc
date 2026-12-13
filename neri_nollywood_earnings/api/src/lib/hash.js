'use strict';

const { createHash, createHmac, randomBytes, timingSafeEqual } = require('node:crypto');

function sha256Hex(buffer) {
  return createHash('sha256').update(buffer).digest('hex');
}

/**
 * Hash a value that is sensitive at rest (a phone number, an IP, a bank
 * reference). A plain sha256 of a phone number is reversible by brute force, so
 * a server-side pepper is required.
 */
function hmacHex(pepper, value) {
  return createHmac('sha256', pepper).update(String(value)).digest('hex');
}

function randomTokenHex(bytes) {
  return randomBytes(bytes || 32).toString('hex');
}

function safeEqualHex(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  return timingSafeEqual(Buffer.from(a, 'hex'), Buffer.from(b, 'hex'));
}

module.exports = { sha256Hex, hmacHex, randomTokenHex, safeEqualHex };
