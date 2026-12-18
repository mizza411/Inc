'use strict';

const { ApiError } = require('./errors');

function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}

/**
 * Fixed-window counter kept in memory. Adequate for a single API process and
 * for the demo. The bucket map is swept lazily on each hit so expired windows
 * do not accumulate, and its size is capped so a flood of distinct keys cannot
 * grow it without bound. A second API replica still needs a shared store, which
 * is a tracked build item, not a demo blocker. Phase 7b finding F-04.
 *
 * Options:
 * - maxBuckets: hard ceiling on distinct keys. Oldest-inserted entries are
 *   evicted first, so a spoofed-IP flood cannot leak memory without bound.
 * - sweepIntervalMs: how often a hit triggers a sweep of expired windows.
 */
function createRateLimiter(options) {
  const opts = options || {};
  const maxBuckets = Math.max(1, Number(opts.maxBuckets) || 10000);
  const sweepIntervalMs = Math.max(1, Number(opts.sweepIntervalMs) || 60000);
  const buckets = new Map();
  let lastSweepAt = 0;

  function sweep(now) {
    for (const [key, bucket] of buckets) {
      if (bucket.resetAt <= now) buckets.delete(key);
    }
    lastSweepAt = now;
  }

  function enforceCap() {
    while (buckets.size > maxBuckets) {
      const oldestKey = buckets.keys().next().value;
      buckets.delete(oldestKey);
    }
  }

  function hit(key, limit, windowMs) {
    const now = Date.now();
    if (now - lastSweepAt >= sweepIntervalMs) {
      sweep(now);
    }

    const bucket = buckets.get(key);

    if (!bucket || bucket.resetAt <= now) {
      buckets.set(key, { count: 1, resetAt: now + windowMs });
      enforceCap();
      return { allowed: true, remaining: limit - 1 };
    }

    bucket.count += 1;
    if (bucket.count > limit) {
      return { allowed: false, remaining: 0, retryAfterMs: bucket.resetAt - now };
    }
    return { allowed: true, remaining: limit - bucket.count };
  }

  function middleware(limit, windowMs) {
    return (req, res, next) => {
      const who = (req.user && req.user.id) || req.ip || 'anonymous';
      const key = `${req.method} ${req.baseUrl}${req.path} ${who}`;
      const result = hit(key, limit, windowMs);
      if (!result.allowed) {
        res.setHeader('Retry-After', String(Math.ceil((result.retryAfterMs || 0) / 1000)));
        return next(
          new ApiError(429, 'rate_limited', 'rate_limited', {
            details: { retry_after_ms: result.retryAfterMs },
          })
        );
      }
      return next();
    };
  }

  function reset() {
    buckets.clear();
    lastSweepAt = 0;
  }

  function stats() {
    return { size: buckets.size, maxBuckets, sweepIntervalMs, lastSweepAt };
  }

  return { hit, middleware, reset, sweep, stats };
}

module.exports = { asyncHandler, createRateLimiter };
