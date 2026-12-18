# Phase 7d-i - Deploy runbook (slices 1 to 3)

**Pass date:** 18 December 2026
**Scope:** how to stand up what is built, how the migrate and seed steps behave, and what a restore requires. Written against the actual files in `neri_nollywood_earnings/api` and `neri_nollywood_earnings/web`, not against a design.
**Out of scope:** a hosted cloud provider, a real domain, TLS termination, the backup drill (7d-ii, parked because Docker Desktop's Linux engine returns HTTP 500), and slices 4 to 6 which are not built.
**Nature of this document:** an operational runbook for a local or single-host deploy. It is not a production readiness certificate. Section 10 lists what still blocks a real host.

---

## 1. Environments

Only two environments exist today: local dev and the test schema. There is no demo host and no production host. The table says what each one is and what a production one would need.

| Setting | Local dev | Test | Production (not built) |
|---|---|---|---|
| `NODE_ENV` | `development` | `development` (the harness sets it) | `production` |
| `AUTH_MODE` | `dev` | `dev` | `firebase` |
| `FIREBASE_PROJECT_ID` | empty | empty | required, real project |
| `PHONE_HASH_PEPPER` | any local string | dev fallback | required, from a secret store |
| `STORAGE_ENCRYPTION_KEY` | blank, fixed non-secret fallback | same fallback | required, from a secret store |
| Database | `neri` on `127.0.0.1:3307` | `neri_test` on the same server | managed MySQL 8 with TLS |
| Storage root | `api/storage`, files are AES-256-GCM envelopes | `storage-test`, envelopes | encrypted volume, or an S3 adapter |
| `CORS_ORIGIN` | `http://localhost:5173` (default) | `http://localhost:5173` | the exact web origin, required |
| `TRUST_PROXY` | `0` | `0` | integer hop count 0 to 10, `1` only behind one known proxy |
| Web | Vite dev server on 5173 with a proxy | not used | static build behind the same origin or a proxy |
| TLS | none | none | required at the proxy |
| Backup | none | none | daily dump plus storage, restore tested |
| Real sign-in | no, dev identity placeholder | no | Firebase sign-in in the web shell, not built |
| Public sign-up and invites | seed users work without invites, other identities need a pending invite row | tests add invites through the harness or the invite script | Firebase public sign-up off or admin-only, and each new user added with `npm run invite -- add` |

The fail-closed rules in `api/src/config.js` are part of the environment contract:

- `AUTH_MODE=dev` refuses to boot unless `NODE_ENV` is exactly `development` (`config.js:55-59`).
- `AUTH_MODE=firebase` refuses to boot with no `FIREBASE_PROJECT_ID` (`config.js:61-65`).
- `NODE_ENV=production` refuses to boot with no `PHONE_HASH_PEPPER` (`config.js:69-73`).
- `NODE_ENV=production` refuses to boot with no `STORAGE_ENCRYPTION_KEY` or a malformed one (not 64 hex characters or base64 of 32 bytes).
- `CORS_ORIGIN` must be one exact `http(s)` origin, never `*`, and production refuses to boot without it. Outside production it defaults to `http://localhost:5173`.
- `TRUST_PROXY` is an integer hop count from 0 to 10, default `0`. Boolean or malformed values refuse to boot.

A deploy that skips one of these does not start. That is deliberate, and it is the one thing the runbook must not work around.

Bootstrap is also fail-closed in the data layer. `POST /v1/session/bootstrap` creates an `app_user` row only when the verified identity's email matches a pending `user_invite` row. An uninvited identity gets `403 invite_required` (F-07 fixed 18 December 2026).

**The compose file is a development stack.** `api/docker-compose.yml` sets `NODE_ENV=development`, `AUTH_MODE=dev`, and literal passwords (`change-me`, `root-only-local`). The API image itself sets `NODE_ENV=production`, and compose overrides it. Do not deploy the compose file as production.

---

## 2. Prerequisites

- Node 20 or newer. The API `package.json` requires `>=20`.
- npm.
- MySQL 8, reachable on port 3307 for the local stack. The code defaults to 3307 (`config.js:24`), not 3306, so it does not clash with an existing MySQL on this PC.
- Docker Desktop only if you use the compose MySQL. The drill for backups is parked because its Linux engine returned HTTP 500, so do not assume it is up.
- A free port 4000 for the API and 5173 for the Vite dev server.

The lockfile deliberately resolves from `registry.npmmirror.com`, and every one
of its 86 entries carries a sha512 `integrity` hash, so content is pinned. This
is an accepted choice, not a vulnerability (F-14). To switch to the official
registry, delete `package-lock.json` and run `npm install` with
`--registry=https://registry.npmjs.org`, then re-verify the test suite.

---

## 3. First deploy, step by step

These steps are for the local stack. Section 10 says why they are not a production recipe.

**Step 1. Get the code and install the API.**

```
cd neri_nollywood_earnings\api
npm install
```

**Step 2. Create the databases.**

Either start the compose MySQL:

```
docker compose up -d mysql
```

Or, on an existing MySQL 8, run `api/docker/init/01-databases.sql` once as root. It creates `neri` and `neri_test` with `utf8mb4` and grants the `neri` user on both.

**Step 3. Write the environment.**

Copy `api/.env.example` to `api/.env` and set the values. `.env` is gitignored and must never be committed.

```
NODE_ENV=development
PORT=4000
AUTH_MODE=dev
FIREBASE_PROJECT_ID=
DB_HOST=127.0.0.1
DB_PORT=3307
DB_USER=neri
DB_PASSWORD=change-me
DB_NAME=neri
DB_POOL=10
STORAGE_DRIVER=local
STORAGE_ROOT=storage
STORAGE_ENCRYPTION_KEY=
UPLOAD_MAX_BYTES=10485760
UPLOAD_MAX_PAGES=120
UPLOAD_CONCURRENCY=2
DOWNLOAD_TOKEN_TTL=60
TRUST_PROXY=0
```

For a local demo, also set `PHONE_HASH_PEPPER` to a long random string. Without it the code falls back to `dev-only-pepper-not-for-production` (`config.js:75`), which is fine only for test data. `STORAGE_ENCRYPTION_KEY` takes 64 hex characters or base64 of 32 bytes. Left blank it falls back to a fixed non-secret dev key, so real contracts must not be stored with the dev fallback. Generate one with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"` and keep it in a secret store, never in git, and never only on the same disk as the data.

The dev and test databases must not hold real cast phone numbers or real contracts. The dev phone pepper is public and the dev storage key is fixed in source.

**Step 4. Migrate.**

```
npm run migrate
```

First run prints `migrations applied: 001_init.sql, 002_user_invite.sql, 003_subject_request_log.sql`. On a database that already has `001_init.sql`, the upgrade prints `migrations applied: 002_user_invite.sql, 003_subject_request_log.sql`. Later runs print `migrations: nothing to apply`. Section 4 explains what this step does and where it can hurt.

**Step 4b. Encrypt old data (only when upgrading an existing store).**

New uploads are encrypted on write by the storage adapter. Each upload is streamed to a private temp file in the OS temp directory first and removed before the response, so the host needs enough temp space for one in-flight upload per request, and the upload gate (`UPLOAD_CONCURRENCY`, default 2) caps how many are parsed and stored at once. For files written before encryption landed, and for existing MySQL tables created before the keyring was enabled, run:

```
npm run encrypt-storage
npm run encrypt-db
```

`encrypt-storage` encrypts legacy `.bin` files in place through a temporary file and an atomic rename. It verifies files that are already envelopes with the current key and leaves them alone. Use the same `STORAGE_ENCRYPTION_KEY` the API runs with. `encrypt-db` checks that `keyring_file` is `ACTIVE` on the MySQL server and refuses with exit 1 otherwise. It alters each table lacking `ENCRYPTION='Y'`, then verifies every table through `SHOW CREATE TABLE`. Both are idempotent.

The compose MySQL loads `keyring_file` and sets `--default_table_encryption=ON`, so new tables are encrypted. The compose file does not pass `STORAGE_ENCRYPTION_KEY` to the API container, so that local stack runs on the fixed dev key. Do not put real contracts there.

**Step 5. Seed, demo only.**

```
npm run seed
```

Expected output: `seed: two organisations and one project each are present`. Section 5 explains why this must not run on a host that holds real data.

**Step 5b. Invite a real user before first sign-in.**

`POST /v1/session/bootstrap` creates a new `app_user` row only when the verified identity's email matches a pending row in `user_invite` (migration `002_user_invite.sql`). An uninvited identity gets `403 invite_required`. Manage invites with the operator script:

```
npm run invite -- add person@example.com "first owner"
npm run invite -- list
npm run invite -- revoke person@example.com
```

A consumed invite is kept with `consumed_at` and `consumed_by` and cannot be reused. Creating a user writes one `audit_event` with action `user.bootstrap_created`. Existing active users do not need an invite row. The `npm run seed` demo users are inserted directly, so they work without invites.

In the Firebase console, also turn off public sign-up for the project (disable the Email/Password provider's public sign-up or create accounts only through the admin console or Admin SDK). That setting is outside this repo and cannot be tested from here. The API invite gate is the code-side half of the control. Check the console setting on the real project before opening a host.

**Step 6. Start the API.**

```
npm start
```

Expected output: `neri api listening on 4000 (development, auth=dev)`. The server checks the database before it listens (`server.js:13-19`), so a refused boot means the database is unreachable, not that the port is busy.

**Step 7. Build or run the web.**

For development:

```
cd ..\web
npm install
npm run dev
```

Open `http://localhost:5173` and sign in with `demo-owner-a` or `demo-owner-b`.

For a static build:

```
npm run build
```

That writes `web/dist`. Section 6 says what the static host must also do, because the client uses relative URLs.

---

## 4. The migrate step

`api/scripts/migrate.js` is a minimal forward-only migrator.

- It creates `schema_migration (name, applied_at)` if it is missing.
- It reads every `.sql` file in `api/migrations`, sorts by filename, and skips a file already recorded.
- It splits a file into statements on `;` after dropping lines that start with `--`.
- It runs the statements one at a time, then records the filename.

Rules that follow from that design:

1. **Name new files in order.** `002_...sql`, `003_...sql`. Sorting is lexical, so `10_...` would come before `2_...`. Use zero-padded numbers.
2. **No down migration exists, on purpose.** A contract vault should not carry a command that drops a table. Rollback is a restore or a new forward migration (section 10).
3. **There is no transaction around the DDL.** MySQL auto-commits DDL, so a failure halfway through a file can leave some objects created and the filename unrecorded. The fix is not to rerun blindly, because `CREATE TABLE` will fail with "already exists". Restore from the pre-migrate dump, correct the file, and run again.
4. **Take a dump before every migrate on a host with real data.** Section 9 gives the command. This is the single most important operational rule in this document.
5. **Avoid semicolons inside strings and avoid triggers or procedures in a migration** unless the splitter is upgraded. The splitter does not understand quoting or `DELIMITER`.
6. **Do not reorder statements in `001_init.sql`.** It creates the circular `document.current_version_id` reference with an `ALTER` after both tables exist. Reordering breaks it.

`001_init.sql` creates 12 tables: `app_user`, `organisation`, `org_member`, `performer`, `project`, `project_performer`, `document`, `document_version`, `document_access_log`, `audit_event`, `download_token`, and `schema_migration` is added by the migrator itself. `002_user_invite.sql` adds `user_invite`, the invite allowlist for bootstrap (F-07), and `003_subject_request_log.sql` adds `subject_request_log` for recording data subject requests (D-10), making 14 domain tables plus `schema_migration`.

---

## 5. The seed step

`api/scripts/seed.js` creates:

- Two users, `demo-owner-a` (Tunde Adeyemi) and `demo-owner-b` (Bola Okonkwo), both with `@example.test` emails.
- Two organisations, Sunrise Pictures and Lagos Frame Works, both `production`.
- One owner membership each.
- One project each, named `<org> - Demo Feature`.

It is idempotent. Running it twice changes nothing, because it looks up the user by `firebase_uid`, the organisation by name, and the project by org and title.

It does **not** create performers or documents. The demo adds those by hand through the web shell.

**Do not run the seed on a host that holds real data.** It creates active users with known uids. In dev auth mode, anyone who knows `demo-owner-a` can act as that user. In firebase mode the uid will not match a real Firebase subject, but the rows still exist and pollute counts. The seed belongs to the local demo only.

---

## 6. Serving the web

The client calls relative paths such as `/v1/me` (`web/src/api.js:86`). That means the web and the API must be same origin, or the static host must proxy `/v1` and `/healthz` to the API.

- In development, Vite does that proxy (`web/vite.config.js:10-13`).
- In a static build, the repo has no server config. The deploy must add a rewrite or proxy rule. If it does not, every API call lands on the static host and returns 404, and the app looks broken while the API is healthy.
- The alternative is to set `CORS_ORIGIN` to the web origin and change the client base URL. That is a code change, not a deploy step, and it is not built.

Do not serve `web/dist` alone and call it deployed.

---

## 7. Health and smoke after deploy

Run these in order. Each one catches a different failure.

| Check | Command | Expected |
|---|---|---|
| API alive | `Invoke-RestMethod http://127.0.0.1:4000/healthz` | `status: ok` |
| Auth closed | `Invoke-WebRequest http://127.0.0.1:4000/v1/me` | 401 |
| Tests green | `cd api; npm test` | 125 pass, 0 fail |
| Sign in | open 5173, enter `demo-owner-a` | project list opens |
| Create project | use the form | 201, project appears |
| Add performer | add a cast row | 201, row appears |
| Upload | upload a small PDF | 201, status `uploaded` |
| Download once | click download | file saves |
| Download again | reuse the same link | 404 `download_token_invalid` |
| Other tenant | open the other org's URL with this identity | 404, never 403 |

The last two are the product promise. If either one returns 200, stop and fix it before showing the demo.

---

## 8. What a restore requires

A restore is two artifacts from the same point in time, not one.

1. **A MySQL dump** of `neri`.
2. **The storage archive** of `api/storage`, or the same tree from the storage volume.

If the dump is newer than the storage archive, rows point at files that do not exist. If the storage is newer than the dump, there are files no row points at. Either mismatch is a failed restore, even when both commands exit 0.

**Backup commands (proposal, no job exists in the repo):**

```
mysqldump -h 127.0.0.1 -P 3307 -u neri -p --single-transaction --routines --triggers neri > neri_20261218.sql
Compress-Archive -Path api\storage -DestinationPath neri_storage_20261218.zip
```

Use the same timestamp in both names. Keep 7 daily and 4 weekly, stored off the machine and encrypted. That count is a proposal, not a legal requirement.

**Restore commands:**

```
mysql -h 127.0.0.1 -P 3307 -u neri -p -e "DROP DATABASE IF EXISTS neri; CREATE DATABASE neri CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;"
mysql -h 127.0.0.1 -P 3307 -u neri -p neri < neri_20261218.sql
Expand-Archive -Path neri_storage_20261218.zip -DestinationPath api -Force
cd api
npm run migrate
npm run encrypt-storage
npm run encrypt-db
npm start
```

`npm run encrypt-db` needs a MySQL server with `keyring_file` active, because restored tables on a plain server are not encrypted. `npm run encrypt-storage` verifies that every archived file is an envelope with the current `STORAGE_ENCRYPTION_KEY` and encrypts any legacy plaintext file.

**Backup encryption and keys.** `mysqldump` writes plain SQL, so the dump must be encrypted before it leaves the machine or sits in storage. The storage archive holds `NERIENC1` envelopes, which are useless without `STORAGE_ENCRYPTION_KEY`. Keep the storage key and the MySQL keyring file in a separate secret store, not in the same folder as the backups. Losing either key makes the data unrecoverable. The encrypted backup wrapper and the restore drill (7d-ii) are not built.

The dump includes `schema_migration`, so `npm run migrate` only applies files newer than the dump. That is the catch-up step, and it is safe to run.

**Verify the restore before calling it done:**

```
mysql -N -B -h 127.0.0.1 -P 3307 -u neri -p neri -e "SELECT COUNT(*) FROM app_user; SELECT COUNT(*) FROM organisation; SELECT COUNT(*) FROM document; SELECT COUNT(*) FROM document_version;"
```

Then check that every version row has a file:

```
$keys = mysql -N -B -h 127.0.0.1 -P 3307 -u neri -p neri -e "SELECT storage_key FROM document_version;"
$missing = $keys | Where-Object { -not (Test-Path (Join-Path "api" $_)) }
$missing
```

An empty `$missing` is the pass. Then run one download end to end.

**Download tokens after a restore.** `download_token` rows in the dump are already used or expired in normal operation. They are harmless. A token issued just before the backup can still be redeemed after the restore until its 60-second TTL passes. If that matters, truncate the table after the restore. It is not a data loss, because tokens are single use and short lived.

**Failure mode to know.** The download route marks the token used before it opens the file stream (`documents.repo.js:183`). If the file is missing, the user gets a broken response and the token is spent, so they must request a new one. That is why the file check above comes before the smoke download.

---

## 9. Rollback

- **Schema:** there is no down migration. Rollback is the pre-migrate dump (section 8), or a new forward migration that reverses the change.
- **App:** redeploy the previous commit or image. Keep the schema backward compatible for one release, because the old app may run against the new schema during a restart. Expand first, contract later.
- **Data:** a restore loses everything written after the dump. Say the dump timestamp out loud before restoring, and get the owner's yes. A restore is destructive and is not a routine step.

---

## 10. Production gaps

These are the reasons this runbook is not a production recipe. Each one is already tracked, and none was fixed in this pass.

| Item | State | Consequence |
|---|---|---|
| Real Firebase sign-in in the web shell | Not built. `web/src/pages/SignIn.jsx` is a dev placeholder | A real user cannot sign in |
| Public sign-up in Firebase | Console setting is outside the repo. API bootstrap requires a pending invite (`002_user_invite.sql`, F-07 fixed 18 Dec 2026) | Disable public sign-up or create accounts administratively, and add each person with `npm run invite -- add` |
| Encryption at rest | D-01 fixed 18 Dec 2026 for app storage and MySQL tablespaces | No external key manager, the keyring file sits on the dev data volume, and the plain mysqldump is not encrypted by a job |
| Retention and deletion | D-02 and D-03 | A published retention notice would be false |
| TLS | Not in the repo | Traffic is plain without a proxy |
| Process manager and restart policy | Not in the repo. Compose has no `restart:` | The API stays down after a crash |
| Log rotation | None. Console only | Disk fills, and there is no retained log |
| CORS | F-06 fixed 18 Dec 2026: origin defaults to `http://localhost:5173` outside production and production requires an explicit origin, never `*` | Set the exact web origin on deploy, and keep `X-Dev-*` headers off outside dev |
| `trust proxy` | F-05 fixed 18 Dec 2026: integer hop count 0 to 10 only, never `true` | Still set the true hop count behind a proxy or client IP is wrong |
| Rate limiter | F-04 fixed 18 Dec 2026: bucket map swept of expired windows and capped at 10 000 keys | Still in memory and per process, so one API process only, or move to a shared store |
| Backups | No job. 7d-ii is parked | No restore has been drilled |
| NDPA registration and DPCO | 7c-ii is parked | Not ready for a paying customer |

**Deployment security notes (F-09 and F-13).**

- F-09: a download token travels in the URL path by design. It is 32 random bytes, single use, bound to user and document, with a 60-second TTL. Configure the reverse proxy access log to exclude `/v1/downloads/`, so a token is never written to a log file.
- F-13: a Firebase ID token lasts one hour, and the API checks `iss`, `aud`, `sub`, and `exp`, not `nbf` or `iat`. A user disabled in the Firebase console stays valid until their token expires. Disabling the `app_user` row in MySQL takes effect on the next request because `resolveUser` reads it every time. No code change is needed for the demo.

**Do not describe this as production ready until the rows for real Firebase sign-in, public sign-up, encryption at rest, retention, TLS, process manager, and log rotation are closed.**

---

## 11. Done when

The runbook names the environment separation, the migrate step with its failure behaviour, the seed step with its demo-only limit, and what a restore requires, including the storage and database pair and the file check. It also records the bootstrap invite gate and the Firebase public sign-up setting. This document does all of those. 7d-ii remains parked until Docker Desktop's Linux engine works and a real drill can run.
