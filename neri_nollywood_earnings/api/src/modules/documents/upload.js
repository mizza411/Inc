'use strict';

const fs = require('node:fs');
const fsp = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { createHash, randomUUID } = require('node:crypto');
const Busboy = require('busboy');
const { payloadTooLarge, badRequest } = require('../../http/errors');

/**
 * Parse one multipart upload into a private temp file on disk.
 *
 * A single file only, a hard byte cap enforced while streaming, and a small
 * field set. The incoming bytes never pile up in process memory: the stream is
 * hashed and written to a temp file, and the caller removes that file in a
 * finally block. Phase 4 threat T-09 and Phase 7b finding F-03.
 */
function readSingleUpload(req, options) {
  const maxBytes = options.maxBytes;

  return new Promise((resolve, reject) => {
    let settled = false;
    let tempCleaned = false;
    let tempPath = null;
    let writeStream = null;
    let finishHooked = false;

    function cleanupTemp() {
      if (tempCleaned || !tempPath) return Promise.resolve();
      tempCleaned = true;
      const target = tempPath;
      return new Promise((done) => {
        const unlink = () => {
          fsp.unlink(target).catch(() => {}).finally(done);
        };
        if (writeStream && !writeStream.closed) {
          writeStream.once('close', unlink);
          if (!writeStream.destroyed) writeStream.destroy();
        } else {
          unlink();
        }
      });
    }

    function fail(err) {
      if (settled) return;
      settled = true;
      cleanupTemp().finally(() => reject(err));
    }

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
    let busboyClosed = false;
    let fileEnded = false;

    function maybeResolve() {
      if (settled) return;
      if (!busboyClosed || tooLarge) return;
      if (!file) return fail(badRequest('file_required'));
      if (!fileEnded) return;
      if (file.byteSize === 0) return fail(badRequest('file_empty'));

      if (writeStream && !writeStream.writableFinished) {
        if (!finishHooked) {
          finishHooked = true;
          writeStream.once('finish', maybeResolve);
          writeStream.once('error', fail);
        }
        return;
      }

      settled = true;
      resolve({ fields, file });
    }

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
      tempPath = path.join(os.tmpdir(), `neri-upload-${randomUUID()}.part`);
      writeStream = fs.createWriteStream(tempPath, { mode: 0o600 });
      writeStream.on('error', fail);

      const record = {
        fieldName: name,
        filename: String(info.filename || '').slice(0, 200),
        declaredMime: String(info.mimeType || '').slice(0, 120),
        byteSize: 0,
        sha256: null,
        tempPath,
        cleanup: cleanupTemp,
      };
      file = record;

      let size = 0;

      stream.on('limit', () => {
        tooLarge = true;
      });

      stream.on('data', (chunk) => {
        size += chunk.length;
        if (settled || tooLarge) return;
        hash.update(chunk);
        if (!writeStream.write(chunk)) {
          stream.pause();
          writeStream.once('drain', () => stream.resume());
        }
      });

      stream.on('error', fail);

      stream.on('end', () => {
        if (settled) return;
        record.byteSize = size;
        record.sha256 = hash.digest('hex');
        if (!writeStream.writableEnded) writeStream.end();
        fileEnded = true;
        maybeResolve();
      });
    });

    busboy.on('error', fail);

    busboy.on('close', () => {
      busboyClosed = true;
      if (tooLarge) return fail(payloadTooLarge('file_too_large'));
      maybeResolve();
    });

    req.on('aborted', () => fail(badRequest('upload_aborted')));
    req.on('error', fail);

    req.pipe(busboy);
  });
}

module.exports = { readSingleUpload };
