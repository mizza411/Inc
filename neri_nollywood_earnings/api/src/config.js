'use strict';

require('dotenv').config();

const { parseKey } = require('./lib/crypto');

const MAX_TRUST_PROXY_HOPS = 10;
const MAX_UPLOAD_CONCURRENCY = 8;
const DEFAULT_CORS_ORIGIN = 'http://localhost:5173';

/**
 * CORS_ORIGIN must name one exact web origin. A wildcard lets any page call
 * the API from the browser, and production refuses to boot without an
 * explicit origin. Phase 7b finding F-06.
 */
function parseCorsOrigin(value, nodeEnv) {
  const text = value === undefined || value === '' ? '' : String(value).trim();
  if (nodeEnv === 'production' && !text) {
    throw new Error('Refusing to start: CORS_ORIGIN is required when NODE_ENV=production.');
  }
  const origin = text || DEFAULT_CORS_ORIGIN;
  if (origin === '*') {
    throw new Error('Refusing to start: CORS_ORIGIN must be an exact http(s) origin, not *.');
  }
  let parsed;
  try {
    parsed = new URL(origin);
  } catch (err) {
    throw new Error('Refusing to start: CORS_ORIGIN must be an exact http(s) origin.');
  }
  if ((parsed.protocol !== 'http:' && parsed.protocol !== 'https:') || parsed.origin !== origin) {
    throw new Error(
      'Refusing to start: CORS_ORIGIN must be an exact http(s) origin, without a path or trailing slash.'
    );
  }
  return parsed.origin;
}

/**
 * TRUST_PROXY is a hop count, never a boolean. Express with `trust proxy` true
 * takes req.ip from the leftmost X-Forwarded-For value, which the caller can
 * set. 0 disables proxy trust. Phase 7b finding F-05.
 */
function parseTrustProxy(value) {
  if (value === undefined || value === '') return 0;
  const text = String(value).trim();
  if (!/^\d+$/.test(text)) {
    throw new Error(
      `Refusing to start: TRUST_PROXY must be an integer hop count from 0 to ${MAX_TRUST_PROXY_HOPS}.`
    );
  }
  const hops = Number(text);
  if (!Number.isSafeInteger(hops) || hops > MAX_TRUST_PROXY_HOPS) {
    throw new Error(
      `Refusing to start: TRUST_PROXY must be an integer hop count from 0 to ${MAX_TRUST_PROXY_HOPS}.`
    );
  }
  return hops;
}

/**
 * Bound how many uploads can be parsed and stored at once. A small queue of
 * temp files is cheap on disk, while each active parse and encryption holds a
 * full contract in memory. Phase 7b finding F-03.
 */
function parseUploadConcurrency(value) {
  if (value === undefined || value === '') return 2;
  const text = String(value).trim();
  if (!/^\d+$/.test(text)) {
    throw new Error(
      `Refusing to start: UPLOAD_CONCURRENCY must be an integer from 1 to ${MAX_UPLOAD_CONCURRENCY}.`
    );
  }
  const concurrency = Number(text);
  if (!Number.isSafeInteger(concurrency) || concurrency < 1 || concurrency > MAX_UPLOAD_CONCURRENCY) {
    throw new Error(
      `Refusing to start: UPLOAD_CONCURRENCY must be an integer from 1 to ${MAX_UPLOAD_CONCURRENCY}.`
    );
  }
  return concurrency;
}

const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT || 4000),
  appName: 'neri',

  authMode: (process.env.AUTH_MODE || 'firebase').toLowerCase(),
  firebaseProjectId: process.env.FIREBASE_PROJECT_ID || '',

  // Server-side pepper for hashing phone numbers. Never a plain hash, because
  // a phone number space is small enough to brute force.
  phonePepper: process.env.PHONE_HASH_PEPPER || '',

  db: {
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3307),
    user: process.env.DB_USER || 'neri',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'neri',
    connectionLimit: Number(process.env.DB_POOL || 10),
  },

  storage: {
    driver: (process.env.STORAGE_DRIVER || 'local').toLowerCase(),
    root: process.env.STORAGE_ROOT || 'storage',
    encryptionKey: null,
  },

  uploads: {
    maxBytes: Number(process.env.UPLOAD_MAX_BYTES || 10 * 1024 * 1024),
    maxPages: Number(process.env.UPLOAD_MAX_PAGES || 120),
    concurrency: parseUploadConcurrency(process.env.UPLOAD_CONCURRENCY),
  },

  downloadTokenTtlSeconds: Number(process.env.DOWNLOAD_TOKEN_TTL || 60),

  pageSizeMax: 100,
  pageSizeDefault: 25,

  corsOrigin: null,

  trustProxy: parseTrustProxy(process.env.TRUST_PROXY),
};

// A development auth bypass must never reach production, and it must not be
// the default. Fail closed: dev mode is allowed only when NODE_ENV is set to
// development explicitly, so a missing or misspelled env file cannot open the
// vault through X-Dev-User.
if (env.authMode === 'dev' && process.env.NODE_ENV !== 'development') {
  throw new Error(
    'Refusing to start: AUTH_MODE=dev requires NODE_ENV=development.'
  );
}

if (env.authMode === 'firebase' && !env.firebaseProjectId) {
  throw new Error(
    'Refusing to start: AUTH_MODE=firebase requires FIREBASE_PROJECT_ID.'
  );
}

// Hashing a phone number with no pepper is reversible by brute force over a
// small number space. Refuse production rather than store a weak hash.
if (env.nodeEnv === 'production' && !env.phonePepper) {
  throw new Error(
    'Refusing to start: PHONE_HASH_PEPPER is required when NODE_ENV=production.'
  );
}

if (!env.phonePepper) env.phonePepper = 'dev-only-pepper-not-for-production';

// Contract bytes are encrypted before they reach disk. Production refuses to
// boot without a key, the same way it refuses to boot without a phone pepper.
const storageKeyText = process.env.STORAGE_ENCRYPTION_KEY || '';
if (env.nodeEnv === 'production' && !storageKeyText) {
  throw new Error(
    'Refusing to start: STORAGE_ENCRYPTION_KEY is required when NODE_ENV=production.'
  );
}
if (storageKeyText) {
  try {
    env.storage.encryptionKey = parseKey(storageKeyText);
  } catch (err) {
    throw new Error(`Refusing to start: ${err.message}.`);
  }
} else {
  // Deterministic dev-only key. Never reaches production because the check
  // above refuses to boot without STORAGE_ENCRYPTION_KEY.
  env.storage.encryptionKey = Buffer.alloc(32, 0x2a);
}

env.corsOrigin = parseCorsOrigin(process.env.CORS_ORIGIN, env.nodeEnv);

module.exports = { env, MAX_TRUST_PROXY_HOPS, MAX_UPLOAD_CONCURRENCY };
