'use strict';

/**
 * Content sniffing. The filename extension and the client-supplied content type
 * are both untrusted, so the decision is made from the bytes. Phase 4, threat T-09.
 */
const ALLOWED = {
  'application/pdf': 'pdf',
  'image/jpeg': 'jpeg',
  'image/png': 'png',
  'image/heic': 'heic',
};

function startsWith(buffer, bytes) {
  if (buffer.length < bytes.length) return false;
  for (let i = 0; i < bytes.length; i += 1) {
    if (buffer[i] !== bytes[i]) return false;
  }
  return true;
}

function sniffMime(buffer) {
  if (buffer.length < 12) return null;

  if (startsWith(buffer, [0x25, 0x50, 0x44, 0x46, 0x2d])) return 'application/pdf';
  if (startsWith(buffer, [0xff, 0xd8, 0xff])) return 'image/jpeg';
  if (startsWith(buffer, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return 'image/png';

  const boxType = buffer.subarray(4, 8).toString('latin1');
  if (boxType === 'ftyp') {
    const brand = buffer.subarray(8, 12).toString('latin1').toLowerCase();
    if (['heic', 'heix', 'hevc', 'hevx', 'mif1', 'msf1'].includes(brand)) return 'image/heic';
  }

  return null;
}

function isAllowed(mime) {
  return Object.prototype.hasOwnProperty.call(ALLOWED, mime);
}

module.exports = { sniffMime, isAllowed, ALLOWED };
