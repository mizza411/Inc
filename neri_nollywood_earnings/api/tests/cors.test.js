'use strict';

/**
 * Phase 7b finding F-06. The dev web origin is the CORS default, the
 * X-Dev-* headers are advertised only in dev auth mode, and the response
 * never uses a wildcard or credentials.
 */
process.env.NODE_ENV = 'development';
process.env.AUTH_MODE = 'dev';
delete process.env.CORS_ORIGIN;

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const { createApp, corsAllowHeaders } = require('../src/app');

test('corsAllowHeaders includes the X-Dev headers only in dev auth mode', () => {
  assert.deepEqual(corsAllowHeaders('dev').split(', '), [
    'Content-Type',
    'Authorization',
    'X-Client-Version',
    'X-Dev-User',
    'X-Dev-Email',
    'X-Dev-Name',
  ]);

  const firebase = corsAllowHeaders('firebase');
  assert.match(firebase, /Content-Type/);
  assert.match(firebase, /Authorization/);
  assert.match(firebase, /X-Client-Version/);
  assert.doesNotMatch(firebase, /X-Dev-/);

  assert.doesNotMatch(corsAllowHeaders('other'), /X-Dev-/);
});

test('app allows the default local web origin and never uses a wildcard or credentials', async () => {
  const app = createApp();
  const server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  try {
    const base = `http://127.0.0.1:${server.address().port}`;
    const res = await fetch(`${base}/healthz`, { headers: { Origin: 'https://evil.example' } });
    assert.equal(res.status, 200);
    assert.equal(res.headers.get('access-control-allow-origin'), 'http://localhost:5173');
    assert.notEqual(res.headers.get('access-control-allow-origin'), '*');
    assert.equal(res.headers.get('access-control-allow-credentials'), null);
    assert.match(res.headers.get('access-control-allow-headers'), /X-Dev-User/);

    const preflight = await fetch(`${base}/v1/me`, {
      method: 'OPTIONS',
      headers: {
        Origin: 'http://localhost:5173',
        'Access-Control-Request-Method': 'GET',
        'Access-Control-Request-Headers': 'Authorization, X-Dev-User',
      },
    });
    assert.equal(preflight.status, 204);
    assert.equal(preflight.headers.get('access-control-allow-origin'), 'http://localhost:5173');
    assert.doesNotMatch(preflight.headers.get('access-control-allow-headers'), /\*/);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
