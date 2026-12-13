'use strict';

const { ApiError } = require('./errors');

function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}

/**
 * Fixed-window counter kept in memory. Adequate for a single API process and
 * for the demo. A second API replica makes this per-process, which is why the
 * counter is behind one function and not copied into each route.
 */
function createRateLimiter() {
  const buckets = new Map();

  function hit(key, limit, windowMs) {
    const now = Date.now();
    const bucket = buckets.get(key);

    if (!bucket || bucket.resetAt <= now) {
      buckets.set(key, { count: 1, resetAt: now + windowMs });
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
  }

  return { hit, middleware, reset };
}

module.exports = { asyncHandler, createRateLimiter };
