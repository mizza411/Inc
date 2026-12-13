'use strict';

const { ulid } = require('../lib/ulid');

/**
 * Every request carries a request_id, in a header and in every error body.
 * Every collection response is paginated, with a hard maximum page size.
 * Phase 4, section 5.3 rule 3.
 */
function requestContext() {
  return (req, res, next) => {
    req.requestId = ulid();
    req.startedAt = Date.now();
    res.setHeader('X-Request-Id', req.requestId);
    next();
  };
}

function sendData(res, data, status) {
  res.status(status || 200).json({
    data,
    request_id: res.req.requestId,
  });
}

function sendPage(res, items, pagination) {
  res.status(200).json({
    data: items,
    pagination,
    request_id: res.req.requestId,
  });
}

/**
 * Reads limit and cursor-free offset. Unknown query keys are ignored so the
 * contract does not break when a client sends a stale parameter.
 */
function readPaging(query, defaults) {
  const def = defaults || {};
  const max = 100;
  const fallback = def.limit || 25;

  let limit = Number.parseInt(query.limit, 10);
  if (!Number.isFinite(limit) || limit <= 0) limit = fallback;
  if (limit > max) limit = max;

  let offset = Number.parseInt(query.offset, 10);
  if (!Number.isFinite(offset) || offset < 0) offset = 0;

  return { limit, offset };
}

module.exports = { requestContext, sendData, sendPage, readPaging };
