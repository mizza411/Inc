'use strict';

const Busboy = require('busboy');
const { createHash } = require('node:crypto');
const { payloadTooLarge, badRequest } = require('../../http/errors');

/**
 * Parse one multipart upload into memory.
 *
 * A single file only, a hard byte cap enforced while streaming so an oversized
 * upload never fully lands on disk, and a small field set. Phase 4, threat T-09.
 */
function readSingleUpload(req, options) {
  const maxBytes = options.maxBytes;

  return new Promise((resolve, reject) => {
    let settled = false;
    const fail = (err) => {
      if (settled) return;
      settled = true;
      reject(err);
    };

    let busboy;
    try {
      busboy = Busboy({
        headers: req.headers,
        limits: { fileSize: maxBytes, files: 1, fields: 10, parts: 12 },
      });
    } catch (_) {
      return fail(badRequest('multipart_expected'));
    }

    const fields = {};
    let file = null;
    let tooLarge = false;

    busboy.on('field', (name, value) => {
      if (name.length > 64) return;
      fields[name] = String(value).slice(0, 300);
    });

    busboy.on('file', (name, stream, info) => {
      if (file) {
        stream.resume();
        return;
      }

      const hash = createHash('sha256');
      const chunks = [];
      let size = 0;

      stream.on('limit', () => {
        tooLarge = true;
      });

      stream.on('data', (chunk) => {
        size += chunk.length;
        hash.update(chunk);
        if (!tooLarge) chunks.push(chunk);
      });

      stream.on('error', fail);

      stream.on('end', () => {
        if (tooLarge) return;
        file = {
          fieldName: name,
          filename: String(info.filename || '').slice(0, 200),
          declaredMime: String(info.mimeType || '').slice(0, 120),
          buffer: Buffer.concat(chunks),
          byteSize: size,
          sha256: hash.digest('hex'),
        };
      });
    });

    busboy.on('error', fail);

    busboy.on('close', () => {
      if (settled) return;
      if (tooLarge) return fail(payloadTooLarge('file_too_large'));
      if (!file) return fail(badRequest('file_required'));
      if (file.byteSize === 0) return fail(badRequest('file_empty'));
      settled = true;
      return resolve({ fields, file });
    });

    req.pipe(busboy);
  });
}

module.exports = { readSingleUpload };
