'use strict';

const fs = require('node:fs/promises');
const path = require('node:path');
const { env } = require('../src/config');
const { encryptBuffer, decryptBuffer, isEnvelope } = require('../src/lib/crypto');

/**
 * One-off migration for bytes stored before encryption at rest landed. Every
 * .bin file under the storage root is read. An envelope is verified with the
 * current key and left alone. A legacy plaintext file is encrypted in place
 * through a temporary file and an atomic rename.
 *
 * Run it with the same env as the API before starting the API on old data.
 */
async function migrateTree(root, key) {
  const files = [];

  async function walk(dir) {
    let entries;
    try {
      entries = await fs.readdir(dir, { withFileTypes: true });
    } catch (err) {
      if (err.code === 'ENOENT') return;
      throw err;
    }
    for (const entry of entries) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) await walk(full);
      else if (entry.isFile() && entry.name.endsWith('.bin')) files.push(full);
    }
  }

  await walk(root);
  files.sort();

  let encrypted = 0;
  let already = 0;

  for (const full of files) {
    const storageKey = path.relative(root, full).split(path.sep).join('/');
    const current = await fs.readFile(full);

    if (isEnvelope(current)) {
      decryptBuffer(current, key, storageKey);
      already += 1;
      continue;
    }

    const envelope = encryptBuffer(current, key, storageKey);
    const temp = `${full}.${process.pid}.tmp`;
    await fs.writeFile(temp, envelope, { mode: 0o600 });
    await fs.rename(temp, full);
    encrypted += 1;
  }

  return { encrypted, already };
}

module.exports = { migrateTree };

if (require.main === module) {
  const root = path.resolve(process.cwd(), env.storage.root);
  migrateTree(root, env.storage.encryptionKey)
    .then(({ encrypted, already }) => {
      // eslint-disable-next-line no-console
      console.log(`storage encryption: ${encrypted} encrypted, ${already} already encrypted`);
    })
    .catch((err) => {
      // eslint-disable-next-line no-console
      console.error('storage encryption failed:', err.message);
      process.exit(1);
    });
}
