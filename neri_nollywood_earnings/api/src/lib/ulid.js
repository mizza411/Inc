'use strict';

const { randomBytes } = require('node:crypto');

const CROCKFORD = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';

function encodeTime(ms, length) {
  let value = Math.floor(ms);
  let out = '';
  for (let i = length - 1; i >= 0; i -= 1) {
    out = CROCKFORD[value % 32] + out;
    value = Math.floor(value / 32);
  }
  return out;
}

function encodeRandom(length) {
  // 256 is an exact multiple of 32, so the modulo introduces no bias.
  const bytes = randomBytes(length);
  let out = '';
  for (let i = 0; i < length; i += 1) out += CROCKFORD[bytes[i] % 32];
  return out;
}

function ulid(nowMs) {
  const ms = nowMs === undefined ? Date.now() : nowMs;
  return encodeTime(ms, 10) + encodeRandom(16);
}

const ULID_PATTERN = /^[0-9A-HJKMNP-TV-Z]{26}$/;

function isUlid(value) {
  return typeof value === 'string' && ULID_PATTERN.test(value);
}

module.exports = { ulid, isUlid };
