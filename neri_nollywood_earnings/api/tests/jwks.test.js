'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { generateKeyPairSync } = require('node:crypto');
const { createJwksKeyStore } = require('../src/auth/jwks');

const { publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
const JWK_1 = { ...publicKey.export({ format: 'jwk' }), kid: 'kid-1', alg: 'RS256', use: 'sig' };
const JWK_2 = { ...publicKey.export({ format: 'jwk' }), kid: 'kid-2', alg: 'RS256', use: 'sig' };

function okResponse(keys) {
  return { ok: true, status: 200, json: async () => ({ keys }) };
}

function isServiceUnavailable(err) {
  return (
    err &&
    err.status === 503 &&
    err.code === 'service_unavailable' &&
    err.messageKey === 'auth_keys_unavailable'
  );
}

test('a known kid is cached and served inside the TTL without another fetch', async () => {
  let clock = 1_000_000;
  let calls = 0;
  const store = createJwksKeyStore({
    url: 'https://example.test/jwks',
    fetchImpl: async () => {
      calls += 1;
      return okResponse([JWK_1]);
    },
    now: () => clock,
  });

  const first = await store.get('kid-1');
  const second = await store.get('kid-1');
  assert.equal(first, second);
  assert.equal(first.type, 'public');
  assert.equal(calls, 1);

  clock += 60 * 60 * 1000;
  await store.get('kid-1');
  assert.equal(calls, 2, 'an expired cache refreshes once');
  clock += 1000;
  await store.get('kid-1');
  assert.equal(calls, 2, 'the refreshed cache is reused');
});

test('unknown kids refresh at most once per cooldown and return 401 while blocked', async () => {
  let clock = 1_000_000;
  let calls = 0;
  const store = createJwksKeyStore({
    url: 'https://example.test/jwks',
    fetchImpl: async () => {
      calls += 1;
      return calls === 1 ? okResponse([JWK_1]) : okResponse([JWK_1, JWK_2]);
    },
    now: () => clock,
  });

  await assert.rejects(store.get('missing-a'), (err) => {
    assert.equal(err.status, 401);
    assert.equal(err.messageKey, 'auth_key_unknown');
    return true;
  });
  assert.equal(calls, 1);

  clock += 1000;
  await assert.rejects(store.get('missing-b'), /auth_key_unknown/);
  assert.equal(calls, 1, 'a second miss inside the cooldown must not fetch');

  clock += 59_000;
  const key = await store.get('kid-2');
  assert.equal(key.type, 'public');
  assert.equal(calls, 2, 'after the cooldown one refresh is allowed');

  await store.get('kid-2');
  assert.equal(calls, 2, 'the key found by that refresh is cached');
});

test('a failed fetch returns 503 and holds the cooldown', async () => {
  let clock = 1_000_000;
  let calls = 0;
  let fail = true;
  const store = createJwksKeyStore({
    url: 'https://example.test/jwks',
    fetchImpl: async () => {
      calls += 1;
      return fail ? { ok: false, status: 500 } : okResponse([JWK_1]);
    },
    now: () => clock,
  });

  await assert.rejects(store.get('kid-1'), isServiceUnavailable);
  assert.equal(calls, 1);

  clock += 1000;
  await assert.rejects(store.get('kid-1'), isServiceUnavailable);
  assert.equal(calls, 1, 'a failure inside the cooldown must not refetch');

  clock += 59_000;
  fail = false;
  const key = await store.get('kid-1');
  assert.equal(key.type, 'public');
  assert.equal(calls, 2, 'fetch resumes after the cooldown');
});

test('a hung fetch is aborted after the timeout and returns 503', async () => {
  let aborted = false;
  const store = createJwksKeyStore({
    url: 'https://example.test/jwks',
    timeoutMs: 25,
    fetchImpl: (_url, init) =>
      new Promise((_, reject) => {
        init.signal.addEventListener('abort', () => {
          aborted = true;
          reject(new Error('aborted'));
        });
      }),
  });

  await assert.rejects(store.get('kid-1'), isServiceUnavailable);
  assert.equal(aborted, true, 'the fetch must have been aborted by its signal');
});

test('concurrent misses share one in-flight fetch', async () => {
  let calls = 0;
  let release;
  let markStarted;
  const gate = new Promise((resolve) => {
    release = resolve;
  });
  const started = new Promise((resolve) => {
    markStarted = resolve;
  });
  const store = createJwksKeyStore({
    url: 'https://example.test/jwks',
    fetchImpl: async () => {
      calls += 1;
      markStarted();
      await gate;
      return okResponse([JWK_1]);
    },
  });

  const first = store.get('kid-1');
  const second = store.get('kid-1');
  const other = store.get('kid-2');
  const otherCheck = assert.rejects(other, /auth_key_unknown/);
  await started;
  assert.equal(calls, 1, 'only one fetch starts');

  release();
  const [one, two] = await Promise.all([first, second]);
  assert.equal(one, two);
  assert.equal(one.type, 'public');

  await otherCheck;
  assert.equal(calls, 1, 'the shared result covers concurrent callers');
});

test('an empty or malformed key set is a 503 and is not cached', async () => {
  let clock = 2_000_000;
  let calls = 0;
  const store = createJwksKeyStore({
    url: 'https://example.test/jwks',
    fetchImpl: async () => {
      calls += 1;
      if (calls === 1) return okResponse([]);
      if (calls === 2) return { ok: true, status: 200, json: async () => { throw new Error('bad json'); } };
      return okResponse([JWK_1]);
    },
    now: () => clock,
  });

  await assert.rejects(store.get('kid-1'), isServiceUnavailable);
  clock += 61_000;
  await assert.rejects(store.get('kid-1'), isServiceUnavailable);
  clock += 61_000;
  const key = await store.get('kid-1');
  assert.equal(key.type, 'public');
  assert.equal(calls, 3);
});
