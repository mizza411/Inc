'use strict';

/**
 * Phase 7b finding F-03. Uploads are streamed to a private temp file instead of
 * being collected whole in memory, and concurrent parse and store work is
 * bounded by a small gate.
 */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { PassThrough } = require('node:stream');
const { readSingleUpload } = require('../src/modules/documents/upload');
const { createUploadGate } = require('../src/modules/documents/uploadGate');

const PNG_BYTES = Buffer.concat([
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  Buffer.from('neri upload temp file test'),
]);

function tempUploadFiles() {
  return fs.readdirSync(os.tmpdir()).filter((name) => name.startsWith('neri-upload-'));
}

function multipartBody({ fields, file }) {
  const boundary = `----neri-test-${Math.random().toString(16).slice(2)}`;
  const parts = [];
  for (const [name, value] of Object.entries(fields || {})) {
    parts.push(
      Buffer.from(
        `--${boundary}\r\nContent-Disposition: form-data; name="${name}"\r\n\r\n${value}\r\n`
      )
    );
  }
  parts.push(
    Buffer.from(
      `--${boundary}\r\nContent-Disposition: form-data; name="${file.field}"; filename="${file.name}"\r\nContent-Type: ${file.type}\r\n\r\n`
    )
  );
  parts.push(file.buffer);
  parts.push(Buffer.from(`\r\n--${boundary}--\r\n`));
  return { boundary, body: Buffer.concat(parts) };
}

function fakeRequest(body, boundary) {
  const req = new PassThrough();
  req.headers = {
    'content-type': `multipart/form-data; boundary=${boundary}`,
    'content-length': String(body.length),
  };
  return req;
}

async function parseUpload(file, maxBytes, fields) {
  const { boundary, body } = multipartBody({ fields: fields || { doc_type: 'contract' }, file });
  const req = fakeRequest(body, boundary);
  const pending = readSingleUpload(req, { maxBytes: maxBytes || 1024 * 1024 });
  req.end(body);
  return pending;
}

test('readSingleUpload streams a file to a private temp file and cleanup removes it', async () => {
  const { fields, file } = await parseUpload({
    field: 'file',
    name: 'contract.png',
    type: 'image/png',
    buffer: PNG_BYTES,
  });

  assert.equal(fields.doc_type, 'contract');
  assert.equal(file.filename, 'contract.png');
  assert.equal(file.declaredMime, 'image/png');
  assert.equal(file.byteSize, PNG_BYTES.length);
  assert.equal(file.sha256, createHash('sha256').update(PNG_BYTES).digest('hex'));
  assert.equal(path.dirname(file.tempPath), os.tmpdir());
  assert.match(path.basename(file.tempPath), /^neri-upload-[0-9a-f-]+\.part$/);

  assert.deepEqual(fs.readFileSync(file.tempPath), PNG_BYTES);

  await file.cleanup();
  assert.equal(fs.existsSync(file.tempPath), false);
});

test('readSingleUpload refuses an oversize file and leaves no temp file', async () => {
  const before = new Set(tempUploadFiles());
  const big = Buffer.alloc(4096, 0x89);

  await assert.rejects(
    parseUpload({ field: 'file', name: 'huge.png', type: 'image/png', buffer: big }, 1024),
    (err) => err.status === 413 && err.messageKey === 'file_too_large'
  );

  const leaked = tempUploadFiles().filter((name) => !before.has(name));
  assert.deepEqual(leaked, []);
});

test('readSingleUpload refuses an empty file and leaves no temp file', async () => {
  const before = new Set(tempUploadFiles());

  await assert.rejects(
    parseUpload({ field: 'file', name: 'empty.png', type: 'image/png', buffer: Buffer.alloc(0) }),
    (err) => err.status === 400 && err.messageKey === 'file_empty'
  );

  const leaked = tempUploadFiles().filter((name) => !before.has(name));
  assert.deepEqual(leaked, []);
});

test('createUploadGate bounds concurrent work and queues the rest in order', async () => {
  const gate = createUploadGate(2);
  let active = 0;
  let peak = 0;
  const releases = [];

  const jobs = [0, 1, 2].map((index) =>
    gate.run(() => {
      active += 1;
      peak = Math.max(peak, active);
      return new Promise((resolve) => {
        releases.push(() => {
          active -= 1;
          resolve(index);
        });
      });
    })
  );

  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(peak, 2);
  assert.equal(releases.length, 2);
  assert.deepEqual(gate.stats(), { active: 2, waiting: 1, limit: 2 });

  releases.shift()();
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(releases.length, 2, 'the queued upload starts after a slot frees');
  assert.deepEqual(gate.stats(), { active: 2, waiting: 0, limit: 2 });

  releases.shift()();
  await new Promise((resolve) => setImmediate(resolve));
  releases.shift()();

  assert.deepEqual(await Promise.all(jobs), [0, 1, 2]);
  assert.ok(peak <= 2);
  assert.deepEqual(gate.stats(), { active: 0, waiting: 0, limit: 2 });
});

test('createUploadGate releases the slot when work throws', async () => {
  const gate = createUploadGate(1);
  await assert.rejects(
    gate.run(async () => {
      throw new Error('parse failed');
    }),
    /parse failed/
  );

  assert.equal(await gate.run(async () => 'next'), 'next');
  assert.deepEqual(gate.stats(), { active: 0, waiting: 0, limit: 1 });
});
