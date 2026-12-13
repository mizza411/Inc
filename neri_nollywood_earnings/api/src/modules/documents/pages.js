'use strict';

const { PDFDocument } = require('pdf-lib');

/**
 * Page count, which is what the cost model is metered on. Phase 4, section 2.4.
 *
 * A PDF that will not parse is not treated as good. It is returned as
 * unreadable with a reason, and the caller stores it in that state so the
 * producer can see it. Phase 3, R-CON-04.
 */
async function countPages(buffer, mime) {
  if (mime === 'application/pdf') {
    try {
      const doc = await PDFDocument.load(buffer, {
        ignoreEncryption: true,
        updateMetadata: false,
        throwOnInvalidObject: false,
      });
      const pages = doc.getPageCount();
      if (!Number.isFinite(pages) || pages < 1) {
        return { pages: null, readable: false, reason: 'pdf_has_no_pages' };
      }
      return { pages, readable: true };
    } catch (err) {
      return { pages: null, readable: false, reason: 'pdf_parse_failed' };
    }
  }

  // A single photograph is one page.
  return { pages: 1, readable: true };
}

module.exports = { countPages };
