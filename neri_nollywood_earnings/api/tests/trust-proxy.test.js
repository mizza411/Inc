'use strict';

/**
 * Phase 7b finding F-05. TRUST_PROXY is a hop count, never true, and the app
 * must leave proxy trust disabled unless a positive integer is configured.
 */
process.env.NODE_ENV = 'development';
process.env.AUTH_MODE = 'dev';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const express = require('express');
const { applyTrustProxy } = require('../src/app');

const API_DIR = path.resolve(__dirname, '..');
const APP_PATH = path.join(API_DIR, 'src', 'app.js');

function configuredTrustProxy(trustProxy) {
  const script = `const { createApp } = require(${JSON.stringify(APP_PATH)});
const app = createApp();
process.stdout.write(JSON.stringify({ trust: app.get('trust proxy') }));`;
  const env = {
    ...process.env,
    NODE_ENV: 'development',
    AUTH_MODE: 'dev',
  };
  if (trustProxy === undefined) delete env.TRUST_PROXY;
  else env.TRUST_PROXY = trustProxy;
  return spawnSync(process.execPath, ['-e', script], {
    cwd: API_DIR,
    env,
    encoding: 'utf8',
    timeout: 30000,
  });
}

async function ipFor(hops, forwardedFor) {
  const app = express();
  applyTrustProxy(app, hops);
  app.get('/ip', (req, res) => res.json({ ip: req.ip }));
  const server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  try {
    const res = await fetch(`http://127.0.0.1:${server.address().port}/ip`, {
      headers: { 'X-Forwarded-For': forwardedFor },
    });
    return await res.json();
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

test('createApp leaves trust proxy disabled at 0 and stores a hop count, never true', () => {
  const off = configuredTrustProxy(undefined);
  assert.equal(off.status, 0, off.stderr);
  assert.equal(JSON.parse(off.stdout).trust, false);

  const one = configuredTrustProxy('1');
  assert.equal(one.status, 0, one.stderr);
  assert.equal(JSON.parse(one.stdout).trust, 1);

  const two = configuredTrustProxy('2');
  assert.equal(two.status, 0, two.stderr);
  assert.equal(JSON.parse(two.stdout).trust, 2);
});

test('with 0 hops a spoofed X-Forwarded-For does not change req.ip', async () => {
  const body = await ipFor(0, '198.51.100.7, 203.0.113.9');
  assert.equal(body.ip, '127.0.0.1');
});

test('with 1 hop req.ip uses the proxy-appended address, not the spoofed leftmost one', async () => {
  const body = await ipFor(1, '198.51.100.7, 203.0.113.9');
  assert.equal(body.ip, '203.0.113.9');
});
