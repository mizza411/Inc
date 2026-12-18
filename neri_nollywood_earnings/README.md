# NERI - Nollywood Earnings and Rights Infrastructure

Slices 1 to 3 of the MVP. Contract and cast records, held per organisation, with
a single-use download so no permanent public link ever exists.

This is the code behind `phase4_architecture_and_schema.md` and
`phase5_mvp_scope.md`. Those documents are the authority. This README only says
how to run what has been built.

## What exists

- `api/` - Node 20+ and Express (CommonJS), MySQL 8, no MongoDB, no `jose`.
  Firebase ID tokens verify with `node:crypto` over Google's JWKS, with a
  60-second fetch cooldown and a 5-second timeout, and download tokens are random
  hex hashed into MySQL so single use survives a restart.
  Document bytes are stored as AES-256-GCM envelopes with the storage key bound
  as additional authenticated data.
- `web/` - React 18, Bootstrap 5, Vite. Development sign in is a placeholder
  that sends the test identity the API already trusts. Real Firebase sign in
  replaces that one header and nothing else.
- `api/migrations/001_init.sql` - 12 tables. Two go beyond the Phase 4 design
  and are noted in the task file: `project_performer` (the cast link) and
  `download_token` (single use). `api/migrations/002_user_invite.sql` adds
  `user_invite`, the invite allowlist for `POST /v1/session/bootstrap` (F-07).

## Run it

Docker Desktop's Linux engine was down on the build day, so the steps below use
a local MySQL 8. The compose file in `api/docker-compose.yml` still works when
Docker comes back.

1. A MySQL 8 server, reachable on host port 3307, with a user `neri` that owns
   `neri` and `neri_test`. The compose init script
   `api/docker/init/01-databases.sql` creates exactly this.

2. API.

```
cd api
npm install
$env:DB_PORT = "3307"
$env:DB_NAME = "neri"
$env:DB_USER = "neri"
$env:DB_PASSWORD = "change-me"
$env:NODE_ENV = "development"
$env:AUTH_MODE = "dev"
$env:PHONE_HASH_PEPPER = "some-long-random-pepper"
$env:STORAGE_ENCRYPTION_KEY = "64-hex-characters-or-base64-of-32-bytes"
npm run migrate
npm run seed
npm start
```

`STORAGE_ENCRYPTION_KEY` is required in production. Left blank, local dev uses
a fixed non-secret key, so keep real contracts and real cast phone numbers out
of dev and test databases. For an existing store with legacy plaintext files or
unencrypted MySQL tables, run `npm run encrypt-storage` and `npm run encrypt-db`
first. `encrypt-db` requires a MySQL server with `keyring_file` active and
refuses otherwise. `api/docker-compose.yml` loads `keyring_file` and sets
`default_table_encryption=ON` for new tables.

For an account that is not created by `npm run seed`, add a pending invite first
with `npm run invite -- add person@example.com` (also `npm run invite -- list`
and `npm run invite -- revoke person@example.com`). Bootstrap creates a user only
when the verified email matches a pending invite and refuses uninvited identities
with `403 invite_required`. A consumed invite is kept for audit and cannot be
reused. Creating a user writes one `audit_event` with action
`user.bootstrap_created`.

3. Web.

```
cd web
npm install
npm run dev
```

Open http://localhost:5173 and sign in with `demo-owner-a` or `demo-owner-b`.

## Test

```
cd api
$env:DB_PORT = "3307"
$env:DB_USER = "neri"
$env:DB_PASSWORD = "change-me"
npm test
```

125 tests. The tenancy contract test walks every shipped endpoint as organisation
A against organisation B ids and asserts `404`, never `403`, never `200`.

## Dependency check

The configured npm mirror (`registry.npmmirror.com`) cannot answer audit
queries, so a plain `npm audit` fails there. Run the check against the official
registry instead:

```
cd api
npm audit --omit=dev --registry=https://registry.npmjs.org
```

Last run (18 December 2026): `found 0 vulnerabilities`, exit code 0. Five direct
dependencies: `busboy`, `dotenv`, `express`, `mysql2`, `pdf-lib`.

## Honest status

- Tests ran against a throwaway MySQL 8 on 3307, not Docker, because Docker
  Desktop's Linux engine returned a 500 and did not start.
- Firebase sign in is a development placeholder. `AUTH_MODE` defaults to
  `firebase`, `dev` is allowed only with `NODE_ENV=development` explicitly, and
  `PHONE_HASH_PEPPER` is required in production.
- Slice 4 (extraction) is not built. It is gated on twenty real contracts.
- The data protection review (18 December 2026) is at
  `phase7_data_protection_review.md`. It records 11 findings. D-01 (encryption
  at rest) was fixed on 18 December 2026 for contract bytes (AES-256-GCM
  envelopes) and MySQL tablespaces (`keyring_file`). D-03 gained a document
  soft-delete route, D-09 now stores a hashed user agent, D-10 gained the
  `subject_request_log` table plus an operator CLI and a breach log template,
  and D-08 is documented. The remaining findings (D-02, the user and
  organisation soft-delete part of D-03, D-04, D-05, D-06, D-07, and D-11) are
  all blocked on or deferred to 7c-ii. N-SEC-01 as a whole is not met yet
  because TLS in transit and encrypted backups are not built, and the dev
  keyring file sits on the data volume. Dev and test keys and the dev pepper are
  fixed in source, so keep real contract bytes and real cast phone numbers out
  of dev and test.
- The security review (17 December 2026) is at `phase7_security_review.md`.
  F-01, F-02, F-03, F-04, F-05, F-06, F-07, F-08, and F-10 were fixed on 17 and
  18 December 2026, F-09, F-13, F-14, and F-15 were closed by documentation, and
  F-11 was closed by the integration tests. 2 findings remain open (1 Low, 1
  Informational), both deferred: F-12 (no security headers, until a real deploy)
  and F-16 (document view logging, until the slice 6i audit viewer). `TRUST_PROXY`
  is an integer hop count from 0 to 10, default
  `0`, and refuses boolean or malformed values. `CORS_ORIGIN` defaults to
  `http://localhost:5173` outside production, is required in production, and
  never accepts `*`. The `X-Dev-*` headers are advertised only in dev mode.
  Bootstrap creates an `app_user` row only from a pending `user_invite` row and
  audits the creation. Uploads stream to a private temp file and are parsed
  inside a small gate: `UPLOAD_MAX_BYTES` defaults to 10 MiB and
  `UPLOAD_CONCURRENCY` to 2. The rate limiter bucket map is swept of expired
  windows and capped at 10 000 distinct keys. The unhandled-error handler logs a
  fixed safe shape, never a MySQL error's bound values. Phone and IP hashing use
  separate per-purpose keys derived from one pepper. The deploy runbook records
  that the Firebase project must also disable public sign-up or create accounts
  administratively, that a proxy access log must exclude `/v1/downloads/`, and
  the one-hour Firebase token window.
- The deploy runbook (18 December 2026) is at `phase7_deploy_runbook.md`. It
  covers the local stack only. Production is blocked on the gaps it lists, and
  the backup and restore drill (7d-ii) is parked because Docker Desktop's Linux
  engine returns HTTP 500.
