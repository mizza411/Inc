# NERI - Nollywood Earnings and Rights Infrastructure

Slices 1 to 3 of the MVP. Contract and cast records, held per organisation, with
a single-use download so no permanent public link ever exists.

This is the code behind `phase4_architecture_and_schema.md` and
`phase5_mvp_scope.md`. Those documents are the authority. This README only says
how to run what has been built.

## What exists

- `api/` - Node 20+ and Express (CommonJS), MySQL 8, no MongoDB, no `jose`.
  Firebase ID tokens verify with `node:crypto` over Google's JWKS, and download
  tokens are random hex hashed into MySQL so single use survives a restart.
- `web/` - React 18, Bootstrap 5, Vite. Development sign in is a placeholder
  that sends the test identity the API already trusts. Real Firebase sign in
  replaces that one header and nothing else.
- `api/migrations/001_init.sql` - 12 tables. Two go beyond the Phase 4 design
  and are noted in the task file: `project_performer` (the cast link) and
  `download_token` (single use).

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
npm run migrate
npm run seed
npm start
```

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

64 tests. The tenancy contract test walks every shipped endpoint as organisation
A against organisation B ids and asserts `404`, never `403`, never `200`.

## Honest status

- Tests ran against a throwaway MySQL 8 on 3307, not Docker, because Docker
  Desktop's Linux engine returned a 500 and did not start.
- Firebase sign in is a development placeholder. `AUTH_MODE` defaults to
  `firebase`, `dev` is allowed only with `NODE_ENV=development` explicitly, and
  `PHONE_HASH_PEPPER` is required in production.
- Slice 4 (extraction) is not built. It is gated on twenty real contracts.
- The data protection review (18 December 2026) is at
  `phase7_data_protection_review.md`. It records 11 findings, and its two launch
  blockers are D-01 (contract bytes and the database are not encrypted at rest)
  and D-02 (retention is a proposal that no job enforces).
- The deploy runbook (18 December 2026) is at `phase7_deploy_runbook.md`. It
  covers the local stack only. Production is blocked on the gaps it lists, and
  the backup and restore drill (7d-ii) is parked because Docker Desktop's Linux
  engine returns HTTP 500.
