'use strict';

const { createApp } = require('./app');
const { env } = require('./config');
const { getPool, closePool } = require('./db');

const app = createApp();
let server;

async function start() {
  // Prove the database is reachable before accepting traffic. A booted API with
  // a dead database is worse than a refused boot.
  const pool = getPool();
  const conn = await pool.getConnection();
  try {
    await conn.query('SELECT 1');
  } finally {
    conn.release();
  }

  server = app.listen(env.port, () => {
    // eslint-disable-next-line no-console
    console.log(`neri api listening on ${env.port} (${env.nodeEnv}, auth=${env.authMode})`);
  });
}

async function shutdown(signal) {
  // eslint-disable-next-line no-console
  console.log(`shutting down on ${signal}`);
  if (server) await new Promise((resolve) => server.close(resolve));
  await closePool();
  process.exit(0);
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

start().catch((err) => {
  // eslint-disable-next-line no-console
  console.error('failed to start', err);
  process.exit(1);
});
