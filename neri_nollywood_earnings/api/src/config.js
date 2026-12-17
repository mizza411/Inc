'use strict';

require('dotenv').config();

function bool(value, fallback) {
  if (value === undefined || value === '') return fallback;
  return value === '1' || value.toLowerCase() === 'true';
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
  },

  uploads: {
    maxBytes: Number(process.env.UPLOAD_MAX_BYTES || 25 * 1024 * 1024),
    maxPages: Number(process.env.UPLOAD_MAX_PAGES || 120),
  },

  downloadTokenTtlSeconds: Number(process.env.DOWNLOAD_TOKEN_TTL || 60),

  pageSizeMax: 100,
  pageSizeDefault: 25,

  corsOrigin: process.env.CORS_ORIGIN || '*',

  trustProxy: bool(process.env.TRUST_PROXY, false),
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

module.exports = { env };
