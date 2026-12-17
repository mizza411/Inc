'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { PDFDocument } = require('pdf-lib');
const { countPages } = require('../src/modules/documents/pages');

async function makePdf(pageCount) {
  const doc = await PDFDocument.create();
  for (let i = 0; i < pageCount; i += 1) doc.addPage([300, 400]);
  return Buffer.from(await doc.save());
}

test('countPages reads the page count of a valid PDF', async () => {
  assert.deepEqual(await countPages(await makePdf(1), 'application/pdf'), { pages: 1, readable: true });
  assert.deepEqual(await countPages(await makePdf(3), 'application/pdf'), { pages: 3, readable: true });
  assert.deepEqual(await countPages(await makePdf(12), 'application/pdf'), { pages: 12, readable: true });
});

test('countPages marks an unparseable or empty PDF as unreadable with a reason', async () => {
  assert.deepEqual(await countPages(Buffer.from('%PDF-1.4 garbage'), 'application/pdf'), {
    pages: null,
    readable: false,
    reason: 'pdf_parse_failed',
  });
  assert.deepEqual(await countPages(Buffer.alloc(0), 'application/pdf'), {
    pages: null,
    readable: false,
    reason: 'pdf_parse_failed',
  });
  assert.deepEqual(await countPages(Buffer.from('not a pdf at all'), 'application/pdf'), {
    pages: null,
    readable: false,
    reason: 'pdf_parse_failed',
  });
});

test('countPages treats a photograph as one page', async () => {
  assert.deepEqual(await countPages(Buffer.from([0x89, 0x50, 0x4e, 0x47]), 'image/png'), {
    pages: 1,
    readable: true,
  });
  assert.deepEqual(await countPages(Buffer.from([0xff, 0xd8, 0xff]), 'image/jpeg'), {
    pages: 1,
    readable: true,
  });
  assert.deepEqual(await countPages(Buffer.from('heic bytes'), 'image/heic'), {
    pages: 1,
    readable: true,
  });
});
