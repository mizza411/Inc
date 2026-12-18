'use strict';

/**
 * Bound how many uploads parse and store at the same time. Each active upload
 * holds one file in memory for sniffing, page parsing and encryption, so the
 * cap keeps peak memory predictable. Waiting uploads sit on their temp files.
 * Phase 7b finding F-03.
 */
function createUploadGate(maxConcurrent) {
  const limit = Math.max(1, Number(maxConcurrent) || 1);
  let active = 0;
  const queue = [];

  function acquire() {
    if (active < limit) {
      active += 1;
      return Promise.resolve();
    }
    return new Promise((resolve) => queue.push(resolve));
  }

  function release() {
    const next = queue.shift();
    if (next) {
      next();
      return;
    }
    active -= 1;
  }

  async function run(fn) {
    await acquire();
    try {
      return await fn();
    } finally {
      release();
    }
  }

  function stats() {
    return { active, waiting: queue.length, limit };
  }

  return { run, stats };
}

module.exports = { createUploadGate };
