'use strict';

const { createPublicKey } = require('node:crypto');
const { serviceUnavailable, unauthenticated } = require('../http/errors');

const DEFAULT_TTL_MS = 60 * 60 * 1000;
const DEFAULT_COOLDOWN_MS = 60 * 1000;
const DEFAULT_TIMEOUT_MS = 5000;

/**
 * Firebase JWKS key cache with a fetch cooldown and a hard timeout (Phase 7b
 * finding F-02). An unauthenticated caller must not be able to force one
 * outbound request per inbound request by sending random kid values.
 *
 * Rules:
 * - A key already cached inside the TTL is returned without a fetch.
 * - At most one refresh runs at a time, and concurrent misses share it.
 * - After a refresh attempt, no new refresh starts for the cooldown window.
 * - A refresh failure is a 503, never a 401 that hides an outage.
 * - A kid that is still missing after a successful refresh is a 401.
 */
function createJwksKeyStore(options) {
  const opts = options || {};
  const url = opts.url;
  const fetchImpl = opts.fetchImpl || fetch;
  const ttlMs = opts.ttlMs === undefined ? DEFAULT_TTL_MS : opts.ttlMs;
  const cooldownMs = opts.cooldownMs === undefined ? DEFAULT_COOLDOWN_MS : opts.cooldownMs;
  const timeoutMs = opts.timeoutMs === undefined ? DEFAULT_TIMEOUT_MS : opts.timeoutMs;
  const now = opts.now || Date.now;

  let cache = { fetchedAt: 0, keys: new Map() };
  let lastAttemptAt = 0;
  let lastFailed = false;
  let inFlight = null;

  function refresh() {
    if (inFlight) return inFlight;

    lastAttemptAt = now();
    inFlight = (async () => {
      try {
        // Yield once so the shared promise is assigned to inFlight before a
        // synchronous fetch error can hit the catch and clear it.
        const res = await Promise.resolve().then(() => fetchImpl(url, {
          method: 'GET',
          signal: AbortSignal.timeout(timeoutMs),
        }));
        if (!res.ok) throw new Error(`jwks_http_${res.status}`);

        const body = await res.json();
        const keys = new Map();
        for (const jwk of body.keys || []) {
          if (!jwk || !jwk.kid) continue;
          keys.set(jwk.kid, createPublicKey({ key: jwk, format: 'jwk' }));
        }
        if (keys.size === 0) throw new Error('jwks_empty');

        cache = { fetchedAt: now(), keys };
        lastFailed = false;
        return keys;
      } catch (_) {
        lastFailed = true;
        throw serviceUnavailable('auth_keys_unavailable');
      } finally {
        inFlight = null;
      }
    })();

    return inFlight;
  }

  async function get(kid) {
    const cached = cache.keys.get(kid);
    if (cached && now() - cache.fetchedAt < ttlMs) return cached;

    if (inFlight) {
      const keys = await inFlight;
      const shared = keys.get(kid);
      if (!shared) throw unauthenticated('auth_key_unknown');
      return shared;
    }

    if (now() - lastAttemptAt < cooldownMs) {
      if (lastFailed) throw serviceUnavailable('auth_keys_unavailable');
      if (cached) return cached;
      throw unauthenticated('auth_key_unknown');
    }

    const keys = await refresh();
    const key = keys.get(kid);
    if (!key) throw unauthenticated('auth_key_unknown');
    return key;
  }

  function reset() {
    cache = { fetchedAt: 0, keys: new Map() };
    lastAttemptAt = 0;
    lastFailed = false;
    inFlight = null;
  }

  return { get, __reset: reset };
}

module.exports = {
  createJwksKeyStore,
  DEFAULT_TTL_MS,
  DEFAULT_COOLDOWN_MS,
  DEFAULT_TIMEOUT_MS,
};
