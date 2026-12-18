'use strict';

/**
 * Test harness.
 *
 * Environment must be set before any src module is required, because config.js
 * reads process.env at load time.
 */
// Dev auth mode is allowed only with an explicit NODE_ENV=development
// (config.js refuses it otherwise), so the harness sets that explicitly.
process.env.NODE_ENV = 'development';
process.env.AUTH_MODE = 'dev';
process.env.DB_HOST = process.env.DB_HOST || '127.0.0.1';
process.env.DB_PORT = process.env.DB_PORT || '3307';
process.env.DB_USER = process.env.DB_USER || 'neri';
process.env.DB_PASSWORD = process.env.DB_PASSWORD === undefined ? 'change-me' : process.env.DB_PASSWORD;
process.env.DB_NAME = process.env.TEST_DB_NAME || 'neri_test';
process.env.STORAGE_ROOT = 'storage-test';
process.env.UPLOAD_MAX_BYTES = String(1024 * 1024);
process.env.UPLOAD_MAX_PAGES = '3';
process.env.DOWNLOAD_TOKEN_TTL = '60';
process.env.STORAGE_ENCRYPTION_KEY = process.env.STORAGE_ENCRYPTION_KEY || '22'.repeat(32);

const { once } = require('node:events');
const fs = require('node:fs');
const path = require('node:path');
const mysql = require('mysql2/promise');
const { PDFDocument } = require('pdf-lib');

const { runMigrations } = require('../../scripts/migrate');
const { ulid } = require('../../src/lib/ulid');

let server = null;
let baseUrl = null;
let closePoolFn = null;
let fixtures = null;

const STORAGE_DIR = path.resolve(process.cwd(), process.env.STORAGE_ROOT);

async function dropAllTables(conn, schema) {
  const [rows] = await conn.query(
    'SELECT table_name AS t FROM information_schema.tables WHERE table_schema = ?',
    [schema]
  );
  await conn.query('SET FOREIGN_KEY_CHECKS = 0');
  for (const row of rows) {
    await conn.query(`DROP TABLE IF EXISTS \`${row.t}\``);
  }
  await conn.query('SET FOREIGN_KEY_CHECKS = 1');
}

async function insertFixtures(conn) {
  const now = new Date();
  const ids = {
    userA: ulid(),
    userB: ulid(),
    userD: ulid(),
    orgA: ulid(),
    orgB: ulid(),
    projectA: ulid(),
    projectB: ulid(),
  };

  const users = [
    [ids.userA, 'test-owner-a', 'owner-a@example.test', 'Owner A'],
    [ids.userB, 'test-owner-b', 'owner-b@example.test', 'Owner B'],
    [ids.userD, 'test-member-a', 'member-a@example.test', 'Member A'],
  ];
  for (const u of users) {
    await conn.execute(
      `INSERT INTO app_user (id, firebase_uid, email, display_name, status, created_at)
       VALUES (?, ?, ?, ?, 'active', ?)`,
      [u[0], u[1], u[2], u[3], now]
    );
  }

  await conn.execute(
    `INSERT INTO organisation (id, name, org_type, status, created_at)
     VALUES (?, 'Alpha Pictures', 'production', 'active', ?), (?, 'Beta Films', 'production', 'active', ?)`,
    [ids.orgA, now, ids.orgB, now]
  );

  await conn.execute(
    `INSERT INTO org_member (org_id, user_id, role, status, joined_at)
     VALUES (?, ?, 'owner', 'active', ?), (?, ?, 'owner', 'active', ?), (?, ?, 'member', 'active', ?)`,
    [ids.orgA, ids.userA, now, ids.orgB, ids.userB, now, ids.orgA, ids.userD, now]
  );

  await conn.execute(
    `INSERT INTO project (id, org_id, title, format, status, created_at)
     VALUES (?, ?, 'Alpha Feature', 'feature', 'active', ?), (?, ?, 'Beta Feature', 'feature', 'active', ?)`,
    [ids.projectA, ids.orgA, now, ids.projectB, ids.orgB, now]
  );

  return { ...ids, uidA: 'test-owner-a', uidB: 'test-owner-b', uidD: 'test-member-a' };
}

async function start() {
  const admin = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
  });
  try {
    await admin.query(`CREATE DATABASE IF NOT EXISTS \`${process.env.DB_NAME}\` CHARACTER SET utf8mb4`);
  } catch (_) {
    // The compose init script already creates it. A missing privilege here is fine.
  }
  await admin.end();

  const conn = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
  });

  await dropAllTables(conn, process.env.DB_NAME);
  await runMigrations(conn);
  fixtures = await insertFixtures(conn);
  await conn.end();

  fs.rmSync(STORAGE_DIR, { recursive: true, force: true });
  fs.mkdirSync(STORAGE_DIR, { recursive: true });

  const { createApp } = require('../../src/app');
  const { closePool } = require('../../src/db');
  closePoolFn = closePool;

  const app = createApp();
  server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  baseUrl = `http://127.0.0.1:${server.address().port}`;

  return { baseUrl, fixtures };
}

async function stop() {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
    server = null;
  }
  if (closePoolFn) {
    await closePoolFn();
    closePoolFn = null;
  }
  fs.rmSync(STORAGE_DIR, { recursive: true, force: true });
}

/**
 * One request. Reads the body once, as bytes, and derives text and JSON from it,
 * so a binary download and a JSON error use the same path.
 */
async function api(method, requestPath, options) {
  const opts = options || {};
  const headers = {};
  if (opts.user) headers['X-Dev-User'] = opts.user;
  Object.assign(headers, opts.headers || {});

  let body;
  if (opts.json !== undefined) {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(opts.json);
  } else if (opts.form !== undefined) {
    body = opts.form;
  }

  const res = await fetch(baseUrl + requestPath, { method, headers, body });
  const buf = Buffer.from(await res.arrayBuffer());
  const text = buf.toString('utf8');

  let json = null;
  if (text) {
    try {
      json = JSON.parse(text);
    } catch (_) {
      json = null;
    }
  }

  return {
    status: res.status,
    headers: Object.fromEntries(res.headers.entries()),
    text,
    json,
    buf,
  };
}

function multipart(fields, file) {
  const form = new FormData();
  for (const [key, value] of Object.entries(fields || {})) {
    if (value !== undefined && value !== null) form.append(key, String(value));
  }
  form.append(file.field, new Blob([file.buffer], { type: file.type }), file.name);
  return form;
}

async function makePdf(pageCount) {
  const doc = await PDFDocument.create();
  for (let i = 0; i < pageCount; i += 1) doc.addPage([300, 400]);
  return Buffer.from(await doc.save());
}

function invite(email, note) {
  const { query } = require('../../src/db');
  const normalized = String(email || '').trim().toLowerCase();
  const id = ulid();
  return query(
    'INSERT INTO user_invite (id, email, note, created_at) VALUES (?, ?, ?, ?)',
    [id, normalized, note || null, new Date()]
  ).then(() => ({ id, email: normalized }));
}

module.exports = { start, stop, api, invite, multipart, makePdf, get fixtures() { return fixtures; } };
