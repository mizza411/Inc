'use strict';

/**
 * One error type for the whole API. The message is a stable machine key, never
 * a sentence with data in it. Phase 4, section 5.3 rule 5.
 */
class ApiError extends Error {
  constructor(status, code, messageKey, options) {
    super(messageKey);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.messageKey = messageKey;
    this.field = (options && options.field) || undefined;
    this.details = (options && options.details) || undefined;
    this.expose = true;
  }
}

const badRequest = (key, options) => new ApiError(400, 'bad_request', key, options);
const unauthenticated = (key) => new ApiError(401, 'unauthenticated', key || 'auth_required');
const forbidden = (key) => new ApiError(403, 'forbidden', key || 'forbidden');

/**
 * A missing resource and a resource that belongs to another organisation are
 * indistinguishable by design. A 403 would confirm that the id exists.
 * Phase 4, rule A3 and threat T-01.
 */
const notFound = (key) => new ApiError(404, 'not_found', key || 'not_found');

const conflict = (key, options) => new ApiError(409, 'conflict', key, options);
const unprocessable = (key, options) => new ApiError(422, 'validation_failed', key, options);
const payloadTooLarge = (key) => new ApiError(413, 'payload_too_large', key || 'file_too_large');
const unsupportedMedia = (key) => new ApiError(415, 'unsupported_media_type', key || 'unsupported_file_type');
const tooManyRequests = (key) => new ApiError(429, 'rate_limited', key || 'rate_limited');
const serviceUnavailable = (key) => new ApiError(503, 'service_unavailable', key || 'service_unavailable');

module.exports = {
  ApiError,
  badRequest,
  unauthenticated,
  forbidden,
  notFound,
  conflict,
  unprocessable,
  payloadTooLarge,
  unsupportedMedia,
  tooManyRequests,
  serviceUnavailable,
};
