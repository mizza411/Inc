'use strict';

const { createPublicKey, verify } = require('node:crypto');
const { env } = require('../config');
const { unauthenticated } = require('../http/errors');

const FIREBASE_JWK_URL =
  'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';

let jwksCache = { fetchedAt: 0, keys: new Map() };
const JWKS_TTL_MS = 60 * 60 * 1000;

function base64UrlDecode(segment) {
  return Buffer.from(segment.replace(/-/g, '+').replace(/_/g, '/'), 'base64');
}

function parseJwt(token) {
  const parts = String(token).split('.');
  if (parts.length !== 3) return null;
  try {
    const header = JSON.parse(base64UrlDecode(parts[0]).toString('utf8'));
    const payload = JSON.parse(base64UrlDecode(parts[1]).toString('utf8'));
    return { header, payload, signingInput: `${parts[0]}.${parts[1]}`, signature: base64UrlDecode(parts[2]) };
  } catch (_) {
    return null;
  }
}

async function getSigningKey(kid) {
  const now = Date.now();
  if (jwksCache.keys.has(kid) && now - jwksCache.fetchedAt < JWKS_TTL_MS) {
    return jwksCache.keys.get(kid);
  }

  const res = await fetch(FIREBASE_JWK_URL, { method: 'GET' });
  if (!res.ok) throw unauthenticated('auth_key_fetch_failed');
  const body = await res.json();
  const keys = new Map();
  for (const jwk of body.keys || []) keys.set(jwk.kid, createPublicKey({ key: jwk, format: 'jwk' }));
  jwksCache = { fetchedAt: now, keys };

  const key = jwksCache.keys.get(kid);
  if (!key) throw unauthenticated('auth_key_unknown');
  return key;
}

/**
 * Verify a Firebase ID token. Identity only. No role is ever read from a token.
 * Phase 4, rule A1.
 */
async function verifyFirebaseToken(token) {
  const parsed = parseJwt(token);
  if (!parsed) throw unauthenticated('auth_token_malformed');

  const { header, payload, signingInput, signature } = parsed;
  if (header.alg !== 'RS256' || !header.kid) throw unauthenticated('auth_token_malformed');

  const key = await getSigningKey(header.kid);
  const valid = verify('RSA-SHA256', Buffer.from(signingInput), key, signature);
  if (!valid) throw unauthenticated('auth_signature_invalid');

  const now = Math.floor(Date.now() / 1000);
  const project = env.firebaseProjectId;
  if (payload.iss !== `https://securetoken.google.com/${project}`) {
    throw unauthenticated('auth_issuer_invalid');
  }
  if (payload.aud !== project) throw unauthenticated('auth_audience_invalid');
  if (!payload.sub || typeof payload.sub !== 'string') throw unauthenticated('auth_subject_missing');
  if (!payload.exp || payload.exp <= now) throw unauthenticated('auth_token_expired');

  return {
    uid: payload.sub,
    email: payload.email || null,
    displayName: payload.name || null,
  };
}

/**
 * Development identity. The caller names a firebase_uid in a header. This mode
 * cannot boot in production, because config.js refuses to start.
 */
function verifyDevIdentity(req) {
  const uid = req.get('X-Dev-User');
  if (!uid) throw unauthenticated('dev_user_header_missing');
  return { uid, email: req.get('X-Dev-Email') || null, displayName: req.get('X-Dev-Name') || null };
}

async function identify(req) {
  if (env.authMode === 'dev') return verifyDevIdentity(req);
  const header = req.get('Authorization') || '';
  const [scheme, token] = header.split(' ');
  if (!token || scheme.toLowerCase() !== 'bearer') throw unauthenticated('auth_bearer_missing');
  return verifyFirebaseToken(token);
}

module.exports = { identify, verifyFirebaseToken, parseJwt, __resetJwksCache: () => { jwksCache = { fetchedAt: 0, keys: new Map() }; } };
