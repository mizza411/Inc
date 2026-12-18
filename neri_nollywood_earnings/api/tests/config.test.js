'use strict';

/**
 * Config fail-closed checks. Phase 7b finding F-01.
 *
 * config.js reads process.env at load time, so each case runs in a short-lived
 * child process with a clean environment and a working directory that holds no
 * .env file.
 */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const CONFIG_PATH = path.resolve(__dirname, '..', 'src', 'config.js');
const CLEARED_KEYS = [
  'NODE_ENV',
  'AUTH_MODE',
  'FIREBASE_PROJECT_ID',
  'PHONE_HASH_PEPPER',
  'STORAGE_ENCRYPTION_KEY',
  'TRUST_PROXY',
  'CORS_ORIGIN',
  'UPLOAD_MAX_BYTES',
  'UPLOAD_CONCURRENCY',
];

function runConfig(overrides) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'neri-config-test-'));
  try {
    const env = { ...process.env };
    for (const key of CLEARED_KEYS) delete env[key];
    Object.assign(env, overrides || {});

    const script = `const { env } = require(${JSON.stringify(CONFIG_PATH)});
process.stdout.write(JSON.stringify({ authMode: env.authMode, nodeEnv: env.nodeEnv, trustProxy: env.trustProxy, corsOrigin: env.corsOrigin, uploadBytes: env.uploads.maxBytes, uploadPages: env.uploads.maxPages, uploadConcurrency: env.uploads.concurrency }));`;

    return spawnSync(process.execPath, ['-e', script], { cwd: dir, env, encoding: 'utf8' });
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

test('config refuses to boot with no AUTH_MODE and no Firebase project id', () => {
  const result = runConfig({});
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /AUTH_MODE=firebase requires FIREBASE_PROJECT_ID/);
});

test('config defaults AUTH_MODE to firebase', () => {
  const result = runConfig({ FIREBASE_PROJECT_ID: 'demo-neri' });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(JSON.parse(result.stdout).authMode, 'firebase');
});

test('config refuses AUTH_MODE=dev unless NODE_ENV is explicitly development', () => {
  for (const nodeEnv of [undefined, 'production', 'staging', 'test']) {
    const overrides = { AUTH_MODE: 'dev' };
    if (nodeEnv !== undefined) overrides.NODE_ENV = nodeEnv;
    const result = runConfig(overrides);
    assert.notEqual(result.status, 0, `expected refusal for NODE_ENV=${nodeEnv}`);
    assert.match(result.stderr, /AUTH_MODE=dev requires NODE_ENV=development/);
  }
});

test('config allows AUTH_MODE=dev only with NODE_ENV=development', () => {
  const result = runConfig({ AUTH_MODE: 'dev', NODE_ENV: 'development' });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(JSON.parse(result.stdout).authMode, 'dev');
});

test('config still requires PHONE_HASH_PEPPER in production', () => {
  const result = runConfig({
    NODE_ENV: 'production',
    AUTH_MODE: 'firebase',
    FIREBASE_PROJECT_ID: 'demo-neri',
  });
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /PHONE_HASH_PEPPER is required/);
});

test('config requires STORAGE_ENCRYPTION_KEY in production', () => {
  const result = runConfig({
    NODE_ENV: 'production',
    AUTH_MODE: 'firebase',
    FIREBASE_PROJECT_ID: 'demo-neri',
    PHONE_HASH_PEPPER: 'a-long-test-pepper',
  });
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /STORAGE_ENCRYPTION_KEY is required/);
});

test('config accepts a valid STORAGE_ENCRYPTION_KEY in production', () => {
  const result = runConfig({
    NODE_ENV: 'production',
    AUTH_MODE: 'firebase',
    FIREBASE_PROJECT_ID: 'demo-neri',
    PHONE_HASH_PEPPER: 'a-long-test-pepper',
    STORAGE_ENCRYPTION_KEY: '11'.repeat(32),
    CORS_ORIGIN: 'https://app.example.com',
  });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(JSON.parse(result.stdout).nodeEnv, 'production');
  assert.equal(JSON.parse(result.stdout).corsOrigin, 'https://app.example.com');
});

test('config refuses a malformed STORAGE_ENCRYPTION_KEY even in development', () => {
  const result = runConfig({
    NODE_ENV: 'development',
    AUTH_MODE: 'dev',
    STORAGE_ENCRYPTION_KEY: 'too-short',
  });
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /storage encryption key must be 32 bytes/);
});

test('config defaults TRUST_PROXY to 0 hops', () => {
  const result = runConfig({ FIREBASE_PROJECT_ID: 'demo-neri' });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(JSON.parse(result.stdout).trustProxy, 0);
});

test('config accepts an integer TRUST_PROXY hop count', () => {
  for (const [raw, expected] of [['0', 0], ['1', 1], ['2', 2]]) {
    const result = runConfig({ FIREBASE_PROJECT_ID: 'demo-neri', TRUST_PROXY: raw });
    assert.equal(result.status, 0, result.stderr);
    assert.equal(JSON.parse(result.stdout).trustProxy, expected);
  }
});

test('config refuses boolean, negative, fractional, or oversized TRUST_PROXY', () => {
  for (const raw of ['true', 'false', '-1', '1.5', 'one', '11']) {
    const result = runConfig({ FIREBASE_PROJECT_ID: 'demo-neri', TRUST_PROXY: raw });
    assert.notEqual(result.status, 0, `expected refusal for TRUST_PROXY=${raw}`);
    assert.match(result.stderr, /TRUST_PROXY must be an integer hop count from 0 to 10/);
  }
});

test('config defaults CORS_ORIGIN to the local web origin outside production', () => {
  const result = runConfig({ FIREBASE_PROJECT_ID: 'demo-neri' });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(JSON.parse(result.stdout).corsOrigin, 'http://localhost:5173');
});

test('config refuses production without an explicit CORS_ORIGIN', () => {
  const result = runConfig({
    NODE_ENV: 'production',
    AUTH_MODE: 'firebase',
    FIREBASE_PROJECT_ID: 'demo-neri',
    PHONE_HASH_PEPPER: 'a-long-test-pepper',
    STORAGE_ENCRYPTION_KEY: '11'.repeat(32),
  });
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /CORS_ORIGIN is required when NODE_ENV=production/);
});

test('config refuses wildcard or malformed CORS_ORIGIN', () => {
  for (const raw of ['*', 'https://app.example.com/', 'https://app.example.com/path', 'not-a-url', 'javascript:alert(1)']) {
    const result = runConfig({ FIREBASE_PROJECT_ID: 'demo-neri', CORS_ORIGIN: raw });
    assert.notEqual(result.status, 0, `expected refusal for CORS_ORIGIN=${raw}`);
    assert.match(result.stderr, /CORS_ORIGIN must be an exact http\(s\) origin/);
  }
});

test('config accepts an explicit CORS_ORIGIN outside production', () => {
  const result = runConfig({ FIREBASE_PROJECT_ID: 'demo-neri', CORS_ORIGIN: 'http://localhost:3000' });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(JSON.parse(result.stdout).corsOrigin, 'http://localhost:3000');
});

test('config defaults uploads to 10 MiB and 2 concurrent processing slots', () => {
  const result = runConfig({ FIREBASE_PROJECT_ID: 'demo-neri' });
  assert.equal(result.status, 0, result.stderr);
  const out = JSON.parse(result.stdout);
  assert.equal(out.uploadBytes, 10 * 1024 * 1024);
  assert.equal(out.uploadPages, 120);
  assert.equal(out.uploadConcurrency, 2);
});

test('config accepts an integer UPLOAD_CONCURRENCY from 1 to 8', () => {
  for (const raw of ['1', '4', '8']) {
    const result = runConfig({ FIREBASE_PROJECT_ID: 'demo-neri', UPLOAD_CONCURRENCY: raw });
    assert.equal(result.status, 0, result.stderr);
    assert.equal(JSON.parse(result.stdout).uploadConcurrency, Number(raw));
  }
});

test('config refuses boolean, zero, negative, fractional, or oversized UPLOAD_CONCURRENCY', () => {
  for (const raw of ['true', 'false', '0', '-1', '1.5', '9', 'two']) {
    const result = runConfig({ FIREBASE_PROJECT_ID: 'demo-neri', UPLOAD_CONCURRENCY: raw });
    assert.notEqual(result.status, 0, `expected refusal for UPLOAD_CONCURRENCY=${raw}`);
    assert.match(result.stderr, /UPLOAD_CONCURRENCY must be an integer from 1 to 8/);
  }
});
