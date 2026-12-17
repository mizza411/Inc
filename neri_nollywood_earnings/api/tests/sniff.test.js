'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { sniffMime, isAllowed } = require('../src/modules/documents/sniff');

function padded(prefix, length) {
  const head = Buffer.from(prefix);
  return Buffer.concat([head, Buffer.alloc(Math.max(0, (length || 16) - head.length))]);
}

function heic(brand) {
  const buf = Buffer.alloc(16);
  buf.writeUInt32BE(24, 0);
  buf.write('ftyp', 4, 'latin1');
  buf.write(brand, 8, 'latin1');
  return buf;
}

test('sniffMime reads magic bytes for PDF, JPEG, and PNG', () => {
  assert.equal(sniffMime(padded('%PDF-1.7\n')), 'application/pdf');
  assert.equal(sniffMime(Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0])), 'image/jpeg');
  assert.equal(
    sniffMime(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0])),
    'image/png'
  );
});

test('sniffMime accepts HEIC brands in the ftyp box, case-insensitively', () => {
  for (const brand of ['heic', 'heix', 'hevc', 'hevx', 'mif1', 'msf1', 'HEIC']) {
    assert.equal(sniffMime(heic(brand)), 'image/heic', `brand ${brand}`);
  }
  assert.equal(sniffMime(heic('mp42')), null);
  assert.equal(sniffMime(heic('avif')), null);
});

test('sniffMime refuses short buffers and unknown content', () => {
  assert.equal(sniffMime(Buffer.from('%PDF-')), null, '5-byte PDF prefix is below the 12-byte floor');
  assert.equal(sniffMime(Buffer.alloc(11, 0x25)), null);
  assert.equal(sniffMime(Buffer.alloc(0)), null);
  assert.equal(sniffMime(Buffer.from('hello world, plain text')), null);
  assert.equal(sniffMime(Buffer.from('<html><body>not a contract</body></html>')), null);
  assert.equal(sniffMime(Buffer.from('GIF89a......')), null);
});

test('isAllowed allows only the four supported mimes and ignores inherited keys', () => {
  assert.equal(isAllowed('application/pdf'), true);
  assert.equal(isAllowed('image/jpeg'), true);
  assert.equal(isAllowed('image/png'), true);
  assert.equal(isAllowed('image/heic'), true);

  assert.equal(isAllowed('application/zip'), false);
  assert.equal(isAllowed('text/html'), false);
  assert.equal(isAllowed('image/gif'), false);
  assert.equal(isAllowed(''), false);
  assert.equal(isAllowed(null), false);
  assert.equal(isAllowed(undefined), false);
  assert.equal(isAllowed('toString'), false);
  assert.equal(isAllowed('__proto__'), false);
});
