'use strict';

/**
 * Phase 7b finding F-04. The rate limiter bucket map is swept so expired
 * windows do not accumulate, and its size is capped so distinct keys cannot
 * grow it without bound.
 */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createRateLimiter } = require('../src/http/middleware');

test('hit allows up to the limit then refuses with retry-after', () => {
  const limiter = createRateLimiter();
  assert.deepEqual(limiter.hit('k', 2, 60_000), { allowed: true, remaining: 1 });
  assert.deepEqual(limiter.hit('k', 2, 60_000), { allowed: true, remaining: 0 });
  const over = limiter.hit('k', 2, 60_000);
  assert.equal(over.allowed, false);
  assert.equal(over.remaining, 0);
  assert.ok(over.retryAfterMs > 0);
});

test('expired buckets are swept lazily on hit so they do not accumulate', (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: 1_000_000 });
  const limiter = createRateLimiter({ sweepIntervalMs: 60_000 });
  limiter.hit('one', 1, 60_000);
  limiter.hit('two', 1, 60_000);
  assert.equal(limiter.stats().size, 2);

  t.mock.timers.tick(61_000);
  limiter.hit('three', 1, 60_000);
  assert.equal(limiter.stats().size, 1, 'the expired keys were swept, only three remains');
});

test('the bucket map is capped and evicts the oldest distinct key', () => {
  const limiter = createRateLimiter({ maxBuckets: 3, sweepIntervalMs: 60_000 });
  limiter.hit('a', 1, 60_000);
  limiter.hit('b', 1, 60_000);
  limiter.hit('c', 1, 60_000);
  assert.equal(limiter.stats().size, 3);

  limiter.hit('d', 1, 60_000);
  assert.equal(limiter.stats().size, 3, 'the cap holds at three buckets');
  assert.equal(limiter.stats().size, 3);

  // a was the oldest and is gone, so hitting it again starts a fresh window.
  assert.deepEqual(limiter.hit('a', 1, 60_000), { allowed: true, remaining: 0 });
  assert.equal(limiter.stats().size, 3, 'a is re-added inside the cap after another eviction');
});

test('sweep removes only buckets whose resetAt has passed', () => {
  const limiter = createRateLimiter({ sweepIntervalMs: 60_000 });
  limiter.hit('fresh', 1, 60_000);
  const sizeBefore = limiter.stats().size;

  limiter.sweep(Date.now() + 10);
  assert.equal(limiter.stats().size, sizeBefore, 'a fresh window is not swept early');

  limiter.sweep(Date.now() + 60_001);
  assert.equal(limiter.stats().size, 0, 'a window past its resetAt is swept');
});

test('reset clears the map and the sweep clock', () => {
  const limiter = createRateLimiter();
  limiter.hit('k', 1, 60_000);
  assert.equal(limiter.stats().size, 1);
  limiter.reset();
  assert.equal(limiter.stats().size, 0);
  assert.equal(limiter.stats().lastSweepAt, 0);
});

test('middleware returns 429 with Retry-After once the limit is reached', () => {
  const limiter = createRateLimiter();
  const mw = limiter.middleware(2, 60_000);
  const res = { headers: {}, setHeader(name, value) { this.headers[name.toLowerCase()] = value; } };
  const next = (err) => {
    throw err;
  };
  const req = { method: 'POST', baseUrl: '', path: '/x', ip: '1.2.3.4', user: undefined };

  mw(req, res, () => {});
  mw(req, res, () => {});

  assert.throws(
    () => mw(req, res, next),
    (err) => {
      assert.equal(err.status, 429);
      assert.equal(err.messageKey, 'rate_limited');
      assert.ok(Number(res.headers['retry-after']) >= 0);
      return true;
    }
  );
});
