'use strict';

const express = require('express');
const { env } = require('./config');
const { requestContext } = require('./http/respond');
const { ApiError } = require('./http/errors');
const { resolveUser } = require('./auth/authorize');

const orgs = require('./modules/orgs/orgs.routes');
const projects = require('./modules/projects/projects.routes');
const performers = require('./modules/performers/performers.routes');
const documents = require('./modules/documents/documents.routes');

const BASE_CORS_HEADERS = ['Content-Type', 'Authorization', 'X-Client-Version'];
const DEV_CORS_HEADERS = ['X-Dev-User', 'X-Dev-Email', 'X-Dev-Name'];

/**
 * The X-Dev-* identity headers are advertised only in dev auth mode. Phase 7b
 * finding F-06.
 */
function corsAllowHeaders(authMode) {
  const list = authMode === 'dev' ? BASE_CORS_HEADERS.concat(DEV_CORS_HEADERS) : BASE_CORS_HEADERS;
  return list.join(', ');
}

/**
 * Express trust proxy takes a hop count, never true. A boolean true reads
 * req.ip from the leftmost X-Forwarded-For value, which the caller controls
 * (Phase 7b finding F-05). Zero leaves proxy trust disabled.
 */
function applyTrustProxy(app, hops) {
  if (hops > 0) app.set('trust proxy', hops);
}

/**
 * Reduce an error to a fixed, safe shape for the process log. MySQL errors put
 * the offending value inside `message` and `sqlMessage` (for example a
 * duplicate-key email), so those are dropped and only the stable fields plus
 * the parameterised SQL text are kept. Every other error we throw uses a static
 * message with no personal data, so its `message` is kept. Phase 7b F-08.
 */
function safeErrorShape(err) {
  const shape = {
    name: err && err.name,
    code: err && err.code,
    errno: err && err.errno,
    sqlState: err && err.sqlState,
    sql: err && err.sql,
  };
  if (!(err && err.sqlState)) {
    shape.message = err && err.message;
  }
  return shape;
}

function createApp() {
  const app = express();
  app.disable('x-powered-by');
  applyTrustProxy(app, env.trustProxy);

  app.use(requestContext());
  app.use(express.json({ limit: '1mb' }));

  const allowHeaders = corsAllowHeaders(env.authMode);

  app.use((req, res, next) => {
    res.setHeader('Access-Control-Allow-Origin', env.corsOrigin);
    res.setHeader('Access-Control-Allow-Headers', allowHeaders);
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE, OPTIONS');
    res.setHeader('Access-Control-Expose-Headers', 'X-Request-Id, Retry-After');
    if (req.method === 'OPTIONS') return res.status(204).end();
    return next();
  });

  // Health is outside authentication so a container probe never needs a token.
  app.get('/healthz', (req, res) => {
    res.json({ status: 'ok', service: env.appName, request_id: req.requestId });
  });

  app.use(resolveUser());

  const api = express.Router();
  api.use(orgs.router);
  api.use(projects.router);
  api.use(performers.router);
  api.use(documents.router);

  // A stale client that speaks an older prefix is told, not left guessing.
  api.use((req, res) => {
    res.status(404).json({
      error: { code: 'not_found', message_key: 'route_not_found' },
      request_id: req.requestId,
    });
  });

  app.use('/v1', api);

  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    if (err instanceof ApiError) {
      const body = { error: { code: err.code, message_key: err.messageKey }, request_id: req.requestId };
      if (err.field) body.error.field = err.field;
      if (err.details) body.error.details = err.details;
      return res.status(err.status).json(body);
    }

    if (err && err.type === 'entity.parse.failed') {
      return res.status(400).json({
        error: { code: 'bad_request', message_key: 'json_malformed' },
        request_id: req.requestId,
      });
    }

    if (err && err.type === 'entity.too.large') {
      return res.status(413).json({
        error: { code: 'payload_too_large', message_key: 'body_too_large' },
        request_id: req.requestId,
      });
    }

    // Never echo an internal message or a value. Log a fixed safe shape, return
    // a key. Phase 7b F-08.
    // eslint-disable-next-line no-console
    console.error(`[${req.requestId}] unhandled`, safeErrorShape(err));
    return res.status(500).json({
      error: { code: 'internal_error', message_key: 'internal_error' },
      request_id: req.requestId,
    });
  });

  return app;
}

module.exports = { createApp, applyTrustProxy, corsAllowHeaders, safeErrorShape };
