# Phase 7b - Security review (slices 1 to 3)

**Pass date:** 17 December 2026
**Scope:** the shipped surface of Phase 6 slices 1 to 3 only. 16 API routes under `/v1` plus the unauthenticated `/healthz` probe, the MySQL schema in `api/migrations/001_init.sql`, the config, and the web shell.
**Out of scope:** extraction, obligations, reporting (slices 4 to 6 not built), deployment and backup drill (7d-ii, parked), penetration testing against a deployed host.
**Method:** read all 23 files in `api/src`, the migration, the test files and their helper, `.env.example`, `package.json` and the lockfile, the web `api.js`, and the four NERI git commits. Ran `npm audit` twice. Ran `npm test` (29 pass, 0 fail).
**Nature of this document:** a written code review by the agent. It is not a penetration test and not legal advice.

---

## 1. Findings summary

16 findings. One High, six Medium, six Low, three Informational. All were open when this review was written. F-01 was fixed in a follow-up fix slice on 17 December 2026, F-02, F-03, F-04, F-05, F-06, F-07, F-08, and F-10 were fixed in follow-ups on 18 December 2026, F-09, F-13, F-14, and F-15 were closed by documentation on 18 December 2026, F-11 was closed by the 7a-ii integration tests on 17 December 2026, and F-16 is deferred to the slice 6i audit viewer, so 2 remain open (1 Low, 1 Informational). Nothing was fixed during the review pass itself, because that slice was review and write-up only.

| ID | Severity | Title | Area |
|---|---|---|---|
| F-01 | High | Dev auth mode is the default when `NODE_ENV` is not exactly `production` (fixed 17 Dec 2026) | Auth and config |
| F-02 | Medium | Unknown-kid JWKS fetch has no cooldown and no timeout (fixed 18 Dec 2026) | Auth |
| F-03 | Medium | Uploads are buffered whole in memory and parsed before the cap helps (fixed 18 Dec 2026) | Upload |
| F-04 | Medium | Rate limiter is in-memory, per process, and never evicts (fixed 18 Dec 2026) | Rate limiting |
| F-05 | Medium | `trust proxy` true trusts every hop when enabled (fixed 18 Dec 2026) | Config and rate limiting |
| F-06 | Medium | CORS origin defaults to `*` and allows `X-Dev-User` (fixed 18 Dec 2026) | Config |
| F-07 | Medium | Any verified identity can create an active `app_user` row on bootstrap (fixed 18 Dec 2026) | Auth and tenancy |
| F-08 | Low | Unhandled-error logging writes the whole error object (fixed 18 Dec 2026) | Logging |
| F-09 | Low | Download token travels in the URL path (documented 18 Dec 2026) | Download |
| F-10 | Low | The phone pepper is reused for IP hashing (fixed 18 Dec 2026) | Crypto |
| F-11 | Low | 2 of 12 org-scoped endpoints are not in the tenancy contract test (fixed 17 Dec 2026) | Tests |
| F-12 | Low | No security headers beyond CORS and nosniff on downloads | HTTP |
| F-13 | Low | JWT checks: no `nbf`, no `iat` sanity, no revocation (documented 18 Dec 2026) | Auth |
| F-14 | Info | Lockfile resolves from `registry.npmmirror.com`, 86 of 86 entries carry sha512 integrity (documented 18 Dec 2026) | Supply chain |
| F-15 | Info | Default `npm audit` fails on the mirror, official registry returns 0 vulnerabilities (documented 18 Dec 2026) | Supply chain |
| F-16 | Info | Document view is not logged and `ua_hash` is never populated (deferred to slice 6i) | Audit trail |

### F-01 (High) - Dev auth mode is the default when `NODE_ENV` is not exactly `production` (fixed 17 Dec 2026)

- **Evidence:** `api/src/config.js:11` sets `nodeEnv: process.env.NODE_ENV || 'development'`. Line 15 sets `authMode: (process.env.AUTH_MODE || 'dev')`. The guard at line 53 throws only when `authMode === 'dev'` **and** `nodeEnv === 'production'`. In dev mode, `api/src/auth/identify.js:82-86` accepts the caller-supplied `X-Dev-User` header as the identity.
- **Risk:** a deployment where `NODE_ENV` is unset, misspelled (`prod`, `staging`), or set to anything other than the exact string `production`, and where `AUTH_MODE` is unset, boots in dev mode. In that state any caller becomes any user by sending `X-Dev-User: <firebase_uid>`. The guard is correct for the one combination it checks and fail-open for the realistic mistake of a missing or misspelled env file.
- **What is already good:** with `NODE_ENV=production` and `AUTH_MODE` unset the app refuses to boot. With `AUTH_MODE=firebase` and no project id it refuses to boot. So the documented production setting is safe.
- **Recommendation:** make the default fail closed. Default `authMode` to `firebase`, and allow `dev` only when `NODE_ENV === 'development'` explicitly (refuse dev mode for any other value, including unset). Two lines in `config.js`, one new config test.
- **Fixed (17 Dec 2026):** `authMode` now defaults to `firebase`, and `dev` is refused unless `NODE_ENV` is explicitly `development`. The test harness sets `NODE_ENV=development` because it uses dev auth. Covered by `api/tests/config.test.js` (5 tests). `npm test` passes 34 of 34. `.env.example` and the README quickstart updated.

### F-02 (Medium) - Unknown-kid JWKS fetch has no cooldown and no timeout (fixed 18 Dec 2026)

- **Evidence:** `api/src/auth/identify.js:29-45`. When a token carries a `kid` not in the cache, the code fetches `FIREBASE_JWK_URL` with no minimum interval and no `AbortSignal` timeout. The cache is refreshed wholesale on every miss.
- **Risk:** an unauthenticated caller can send tokens with random `kid` values and force one outbound HTTPS request to Google per inbound request (amplification). A slow or hung Google response holds the request open. A failed fetch returns `401 auth_key_fetch_failed`, which hides an outage as an auth failure.
- **Recommendation:** allow at most one JWKS refresh per 60 seconds, add a timeout (for example `AbortSignal.timeout(5000)`), and return `503` when the key set cannot be fetched.
- **Fixed (18 Dec 2026):** `api/src/auth/jwks.js` adds `createJwksKeyStore` with a 60-minute key cache, a 60-second refresh cooldown, and a 5-second `AbortSignal.timeout`. Concurrent misses share one in-flight fetch, an unknown `kid` after a successful refresh is a 401 `auth_key_unknown`, and a failed, timed-out, or empty key fetch returns 503 `auth_keys_unavailable` through `api/src/http/errors.js`. `api/src/auth/identify.js` now uses that store. Covered by `api/tests/jwks.test.js` (6 tests: cache reuse, cooldown, failed fetch, timeout abort, shared in-flight fetch, empty and malformed key sets) and one end-to-end 503 test in `api/tests/integration.gaps.test.js`. `npm test` passes 86 of 86.

### F-03 (Medium) - Uploads are buffered whole in memory and parsed before the cap helps (fixed 18 Dec 2026)

- **Evidence:** `api/src/modules/documents/upload.js:50-72` collects the whole file into `chunks` in memory. The default cap is 25 MiB (`config.js:37`). `api/src/modules/documents/pages.js:15` then runs `PDFDocument.load(buffer)` on the full buffer. The route allows 20 uploads per minute per user (`documents.routes.js:123` and `:168`).
- **Risk:** each concurrent upload can hold up to about 25 MB plus the parser's working set. Several users, or several tabs, uploading at once can exhaust the process memory. A crafted PDF adds CPU cost inside `pdf-lib`. The cap limits bytes per request, not memory across requests.
- **Recommendation:** lower the default cap to a realistic contract size (10 MB is generous for a phone photo or a scanned contract), stream to a temp file instead of memory, and bound concurrent uploads with a small semaphore. Keep the streaming byte cap.
- **Fixed (18 Dec 2026):** `api/src/modules/documents/upload.js` now streams each file to a private `neri-upload-<uuid>.part` file in the OS temp directory, hashing and counting bytes as they arrive, with the busboy `fileSize` cap still enforced during the stream. The temp file is removed in a `finally` on every path, including oversize, empty, aborted, parse failure and transaction failure. `api/src/modules/documents/uploadGate.js` adds `createUploadGate`, which hands slots to at most `UPLOAD_CONCURRENCY` uploads at once and queues the rest on their temp files. `api/src/modules/documents/documents.routes.js` reads the temp file only inside that gate, then sniffs, parses pages, encrypts and stores, so peak memory is bounded by the gate rather than by the number of open requests. The default `UPLOAD_MAX_BYTES` drops from 25 MiB to 10 MiB, and `UPLOAD_CONCURRENCY` defaults to 2, accepted only as an integer from 1 to 8. Covered by new `api/tests/upload.test.js` (5 tests: temp-file streaming and cleanup, oversize with no leftover temp file, empty with no leftover temp file, gate concurrency and order, and slot release after an error), 3 new config tests, and a temp-file cleanup assertion in `api/tests/documents.test.js`. `npm test` passes 112 of 112. The PDF parse still runs `pdf-lib` on the bytes, so CPU cost remains for a crafted PDF, but it is now bounded by the gate and the page cap instead of by request count.

### F-04 (Medium) - Rate limiter is in-memory, per process, and never evicts

- **Evidence:** `api/src/http/middleware.js:14-55`. The `buckets` Map is never swept, so an entry stays forever after its window passes. The limiter is created once per router module (`documents.routes.js:21`). The comment at line 10 already admits the per-process limit.
- **Risk:** with more than one API process the limit is per process. With `TRUST_PROXY=1` and F-05, spoofed IPs create unbounded distinct keys, which is also a slow memory leak. Keys are only `method + path + user-or-ip`, so normal traffic stays small.
- **Recommendation:** sweep expired buckets on a timer or cap the Map size. Move to a shared store (MySQL or Redis) when the API gets a second replica. Track as a build item, not a demo blocker.
- **Fixed (18 Dec 2026):** `api/src/http/middleware.js` now sweeps expired buckets lazily on each `hit` (every `sweepIntervalMs`, default 60 000) and caps the map at `maxBuckets` distinct keys (default 10 000), evicting the oldest-inserted entry first so a spoofed-IP flood cannot grow it without bound. `createRateLimiter` accepts `{ maxBuckets, sweepIntervalMs }`, exposes `sweep(now)` and `stats()`, and `reset()` now clears the sweep clock too. The `middleware` return shape and the `429` with `Retry-After` are unchanged. Covered by new `api/tests/rateLimit.test.js` (6 tests: limit and retry-after, lazy sweep of expired windows, cap with oldest-first eviction, explicit sweep, reset, and the 429 middleware path). `npm test` passes 118 of 118. The shared store (MySQL or Redis) for a second API replica remains a tracked build item, not a demo blocker, as the comment and runbook record.

### F-05 (Medium) - `trust proxy` true trusts every hop when enabled (fixed 18 Dec 2026)

- **Evidence:** `api/src/app.js:17` runs `app.set('trust proxy', true)` whenever `TRUST_PROXY=1`. With `true`, Express takes `req.ip` from the left-most `X-Forwarded-For` value, which the client controls.
- **Risk:** `req.ip` feeds the rate-limit key for unauthenticated callers and the audit `ip_hash`. A spoofed header defeats anonymous rate limiting and poisons the audit trail.
- **Recommendation:** set a hop count (usually `1`) or the proxy's subnet, never `true`. Keep `TRUST_PROXY=0` until a real proxy exists.
- **Fixed (18 Dec 2026):** `api/src/config.js` parses `TRUST_PROXY` as an integer hop count from 0 to 10, defaults to 0, and refuses to boot on `true`, `false`, negative, fractional, or oversized values. `api/src/app.js` sets Express `trust proxy` to that hop count only when it is positive, never to `true`. Covered by `api/tests/config.test.js` (3 new tests) and `api/tests/trust-proxy.test.js` (3 tests: app setting is false at 0 and the hop count otherwise, 0 hops ignores a spoofed `X-Forwarded-For`, and 1 hop uses the proxy-appended address). `npm test` passes 92 of 92. `.env.example` documents the hop count.

### F-06 (Medium) - CORS origin defaults to `*` and allows `X-Dev-User` (fixed 18 Dec 2026)

- **Evidence:** `api/src/config.js:46` defaults `corsOrigin` to `*`. `api/src/app.js:23-24` sets `Access-Control-Allow-Origin` to that value and allows `X-Dev-User`, `X-Dev-Email` and `X-Dev-Name` in `Access-Control-Allow-Headers`. No `Access-Control-Allow-Credentials` is set, which is correct because auth is a header, not a cookie.
- **Risk:** in Firebase mode the token lives in the `Authorization` header and another origin cannot read it, so the wildcard is low there. In dev mode, any web page open in the browser can call `http://localhost:4000` with `X-Dev-User: demo-owner-a` and read the vault. That is a real risk while dev servers run on the owner's machine, and it compounds F-01.
- **Recommendation:** default `CORS_ORIGIN` to the web origin (`http://localhost:5173` in dev), require an explicit value in production, and allow the `X-Dev-*` headers only in dev mode.
- **Fixed (18 Dec 2026):** `api/src/config.js` defaults `CORS_ORIGIN` to `http://localhost:5173` outside production, requires an explicit exact `http(s)` origin in production, and refuses `*`, paths, trailing slashes, and non-origin values. `api/src/app.js` advertises `X-Dev-User`, `X-Dev-Email`, and `X-Dev-Name` only when `AUTH_MODE=dev`, keeps `Access-Control-Allow-Origin` a single configured origin, and still never sets `Access-Control-Allow-Credentials`. Covered by `api/tests/config.test.js` (4 new tests) and new `api/tests/cors.test.js` (2 tests). `npm test` passes 98 of 98. `.env.example` documents `CORS_ORIGIN`.

### F-07 (Medium) - Any verified identity can create an active `app_user` row on bootstrap (fixed 18 Dec 2026)

- **Evidence:** `api/src/modules/orgs/orgs.routes.js:17-37`. `POST /session/bootstrap` creates a row with `status = 'active'` on first sight of any verified identity. It never creates an organisation, which honours Phase 5 refusal 12. There is no invitation check, no rate limit, and no audit row for the creation.
- **Risk:** if the Firebase project allows public sign-up (email and password is on by default), anyone who registers obtains a token and a row. They see nothing because they have no membership, and every org path returns 404. The table still grows without bound, and "the first twenty organisations provisioned by hand" depends on a Firebase console setting that is not in this repo and not asserted anywhere.
- **Recommendation:** disable public sign-up in Firebase (allowlist or admin-only creation), or gate bootstrap on a pre-provisioned invite list. Record the Firebase setting in the deploy runbook (7d-i). Add an audit event on user creation.
- **Fixed (18 Dec 2026):** `api/migrations/002_user_invite.sql` adds `user_invite` (normalised email, optional note, created_at, consumed_at, consumed_by, with an email-and-consumed_at index). `POST /v1/session/bootstrap` now keeps the existing active-user path, and creates a new `app_user` row only when the verified identity's lowercased email matches an unconsumed invite. The transaction locks the user row and one pending invite with `SELECT ... FOR UPDATE`, consumes that invite (`consumed_at`, `consumed_by`), and writes one `audit_event` with `entity_type = 'app_user'`, `action = 'user.bootstrap_created'`, and the hashed IP (`hashIp`). A verified identity with no pending invite, or with no email, gets `403 forbidden` with `message_key = 'invite_required'`; a consumed invite stays in the table for audit and cannot be reused. A new operator script `api/scripts/invite.js` (`npm run invite -- add <email> [note]`, `list`, `revoke <email>`) provisions and lists pending invites. The web shell renders `invite_required` in `web/src/api.js` and its sign-in copy says an account may not be provisioned yet. Covered by new `api/tests/bootstrap.test.js` (6 tests: uninvited refusal with no user or audit row, no-email refusal, case-insensitive invite consumption with audit and repeat bootstrap `created: false`, consumed invite not reusable by a second identity, existing provisioned user still works, and CLI add/list/revoke) plus updated bootstrap fixtures in `api/tests/integration.gaps.test.js` and `api/tests/tenancy.contract.test.js`. `npm test` passes 104 of 104. The deploy runbook records the Firebase console requirement to disable public sign-up or create accounts administratively, because that setting lives outside the repo.

### F-08 (Low) - Unhandled-error logging writes the whole error object

- **Evidence:** `api/src/app.js:79` runs `console.error('[reqId] unhandled', err)`. The response body is safe (a stable code and key only, line 80-83).
- **Risk:** a MySQL error message can contain the offending value. For example a duplicate-key error on `app_user.firebase_uid` or `app_user.email` includes the duplicated value in `sqlMessage`. The whole object, including `sql`, stack and any attached parameters, lands in the process log.
- **Recommendation:** log a fixed shape: `requestId`, `err.name`, `err.code`, `err.sqlState`, and the SQL text with placeholders only. Never log bound values. Keep the response body as it is.
- **Fixed (18 Dec 2026):** `api/src/app.js` adds `safeErrorShape(err)`, which logs only `name`, `code`, `errno`, `sqlState`, and the parameterised `sql` text, and drops `message` and `sqlMessage` for MySQL errors (where the bound value lives). For a non-MySQL internal error, whose message is a static string we wrote, `message` is kept. The handler now calls `console.error` with that shape, and the 500 response body is unchanged. Covered by new `api/tests/errorLogging.test.js` (2 tests: a duplicate-key error drops the email from the log shape, and a static internal message is kept). `npm test` passes 120 of 120.

### F-09 (Low) - Download token travels in the URL path

- **Evidence:** `api/src/modules/documents/documents.routes.js:267` returns `url: /v1/downloads/${token}`. The token is 32 random bytes (256 bits), stored only as a sha256 hash, single use, bound to user and document, 60-second TTL. The app itself does not log URLs.
- **Risk:** a reverse proxy or access log that records paths can capture the token. Within 60 seconds, and only for the same authenticated user, so the practical impact is small.
- **Recommendation:** keep the design. Note in the deploy runbook (7d-i) that proxy access logs must exclude `/v1/downloads/`, or move the token to a POST body later.
- **Closed (18 Dec 2026):** the deploy runbook now records that a reverse proxy access log must exclude `/v1/downloads/`. No code change.

### F-10 (Low) - The phone pepper is reused for IP hashing

- **Evidence:** `api/src/modules/audit/audit.repo.js:38` hashes the IP with `env.phonePepper` and a domain prefix `ip:`. `performers.routes.js:45` hashes phones with the same pepper. The dev fallback pepper is a hardcoded string (`config.js:73`), guarded in production.
- **Risk:** one key covers two kinds of value. The `ip:` prefix separates the inputs, but a leaked pepper exposes both. IP space is small enough to brute force with a known pepper.
- **Recommendation:** derive per-purpose keys (for example HMAC the pepper with a label, or use two env values). Not urgent before the demo.
- **Fixed (18 Dec 2026):** `api/src/lib/hash.js` adds `deriveKey(pepper, label)`, an HMAC of the pepper with a `neri:<label>` tag. `api/src/modules/audit/audit.repo.js` `hashIp` now hashes under `deriveKey(env.phonePepper, 'ip')`, and `api/src/modules/performers/performers.routes.js` `phoneParts` hashes under `deriveKey(env.phonePepper, 'phone')`, so a leaked IP key cannot brute force a phone hash and vice versa. No new env value and no data migration are needed because no real contract data exists yet. Covered by a new test in `api/tests/hash.test.js` (deterministic, per-label, distinct from the pepper, and a value hashes differently under each key). `npm test` passes 121 of 121.

### F-11 (Low) - 2 of 12 org-scoped endpoints are not in the tenancy contract test (fixed 17 Dec 2026)

- **Evidence:** `api/tests/tenancy.contract.test.js:61-74` probes 10 org paths plus the cross-user token case. The org-scoped routes are 12. Not probed: `POST /v1/orgs/:orgId/performers` (creating a performer inside another organisation) and `POST /v1/orgs/:orgId/documents/:docId/versions` (uploading a version to another organisation's document).
- **Risk:** code review shows both sit behind `requireMembership` and both handlers scope by `req.org.id`, so there is no live hole. The risk is regression: a future refactor could break them without a red test.
- **Recommendation:** add both probes. This is exactly row 7a-ii in the satellite, so it is already tracked.
- **Fixed (17 Dec 2026):** both probes added to `api/tests/tenancy.contract.test.js` in 7a-ii. The contract test now probes all 12 org-scoped routes and expects 404 with the `not_found` code on each.

### F-12 (Low) - No security headers beyond CORS and nosniff on downloads

- **Evidence:** `api/src/app.js:16` disables `x-powered-by`. No HSTS, `X-Frame-Options`, `Referrer-Policy`, or CSP header is set. The download route sets `X-Content-Type-Options: nosniff`, `Content-Disposition: attachment` and `Cache-Control: no-store, private`, which is the part that matters most.
- **Risk:** small for a JSON API. The web shell is served by Vite in dev and has no production host yet.
- **Recommendation:** add `helmet` or set the headers at the reverse proxy when 7d-i is written. Do not add a dependency for this before the deploy slice.

### F-13 (Low) - JWT checks: no `nbf`, no `iat` sanity, no revocation

- **Evidence:** `api/src/auth/identify.js:62-69` checks `iss`, `aud`, `sub` and `exp`, and verifies RS256 against Google's JWKS. It does not check `nbf`, does not reject an `iat` in the future, and does not call a revocation endpoint.
- **Risk:** Firebase ID tokens last one hour. A user disabled in the Firebase console keeps a valid token until it expires. Disabling the `app_user` row in MySQL takes effect on the next request, because `resolveUser` reads the row every time (`authorize.js:25-38`). `nbf` is rarely used by Firebase tokens.
- **Recommendation:** document the one-hour window in the runbook. Optionally check `auth_time` later if a sensitive action needs a fresh login. No change needed now.
- **Closed (18 Dec 2026):** the deploy runbook now records the one-hour token window and that disabling the `app_user` row takes effect on the next request. No code change.

### F-14 (Info) - Lockfile resolves from `registry.npmmirror.com`

- **Evidence:** all 86 `resolved` URLs in `package-lock.json` point at `registry.npmmirror.com`. All 86 entries carry an `integrity` hash (sha512).
- **Risk:** low. Integrity hashes pin content, so a mirror cannot silently swap bytes. The mirror is still a third party for availability and metadata.
- **Recommendation:** be deliberate. Either accept the mirror or regenerate the lockfile against `registry.npmjs.org`. Not a vulnerability.
- **Closed (18 Dec 2026):** the deploy runbook records the deliberate mirror choice and the command to regenerate against `registry.npmjs.org`. No code change.

### F-15 (Info) - `npm audit` default registry fails, official registry returns 0 vulnerabilities

- **Evidence:** `npm audit --omit=dev` against the configured mirror returned `[NOT_IMPLEMENTED] /-/npm/v1/security/* not implemented yet` (HTTP 404 from `registry.npmmirror.com`), exit code 1. Re-run with `--registry=https://registry.npmjs.org` returned `found 0 vulnerabilities`, exit code 0.
- **Risk:** none from the packages. The mirror cannot answer audit queries, so a plain `npm audit` on this machine is not a working check.
- **Recommendation:** record the official-registry command in the README or runbook so the check is repeatable. Five direct dependencies: `busboy`, `dotenv`, `express`, `mysql2`, `pdf-lib`.
- **Closed (18 Dec 2026):** the README now records the `npm audit --omit=dev --registry=https://registry.npmjs.org` command and the five direct dependencies. No code change.

### F-16 (Info) - Document view is not logged and `ua_hash` is never populated

- **Evidence:** `documents.routes.js` calls `logAccess` on upload (`grant`, line 149) and on download (line 293). `GET /v1/orgs/:orgId/documents/:docId` does not write a `view` row, although the enum allows it. `ua_hash` is never passed, so it is always null.
- **Risk:** none today. The audit viewer (later slice 6i) will show gaps if it expects view events.
- **Recommendation:** decide when the audit viewer is built whether a metadata read counts as a view.
- **Deferred (18 Dec 2026):** to slice 6i, the audit viewer. The decision on whether a metadata read counts as a view belongs there, not now. The `ua_hash` part was fixed the same day under data protection finding D-09: `logAccess` now stores a hashed user agent on upload, download, and delete, so only the view-logging decision remains open.

---

## 2. Access control matrix (7b-i)

Guard shorthand: `I` = `requireIdentity`, `U` = `requireUser`, `M` = `requireMembership`, `R(..)` = `requireRole`, `L(n)` = rate limiter n per minute. "Stranger" means authenticated with no membership in the organisation.

| # | Endpoint | Guards | Allowed | Stranger | No credential | Notes |
|---|---|---|---|---|---|---|
| 1 | `POST /v1/session/bootstrap` | I | existing active user, or verified identity with a pending invite | 403 `invite_required` | 401 | Creates an active user only from a pending invite and audits it (F-07 fixed 18 Dec 2026) |
| 2 | `GET /v1/me` | U | any provisioned user | n/a | 401 | Returns own id, name, email |
| 3 | `GET /v1/me/organisations` | U | any user | n/a | 401 | Filtered by active membership and active org |
| 4 | `GET /v1/orgs/:orgId` | U, M | owner, admin, member | 404 | 401 | 404 comes from `requireMembership` |
| 5 | `GET /v1/orgs/:orgId/projects` | U, M | any member | 404 | 401 | Scoped by `org_id` |
| 6 | `POST /v1/orgs/:orgId/projects` | U, M, R(owner,admin) | owner, admin | 404 | 401 | Member gets 403 by design, the org is known to them |
| 7 | `GET /v1/orgs/:orgId/projects/:projectId` | U, M | any member | 404 | 401 | Foreign project id returns 404 |
| 8 | `GET /v1/orgs/:orgId/projects/:projectId/performers` | U, M | any member | 404 | 401 | Project scoped first, then cast scoped by `org_id` |
| 9 | `POST /v1/orgs/:orgId/performers` | U, M, R(owner,admin,member) | any member | 404 | 401 | In the contract test since 17 Dec 2026 (F-11 fixed) |
| 10 | `PATCH /v1/orgs/:orgId/performers/:performerId` | U, M, R(owner,admin) | owner, admin | 404 | 401 | Member gets 403 |
| 11 | `POST /v1/orgs/:orgId/documents` | U, M, R(owner,admin,member), L(20) | any member | 404 | 401 | Upload |
| 12 | `POST /v1/orgs/:orgId/documents/:docId/versions` | U, M, R(owner,admin,member), L(20) | any member | 404 | 401 | In the contract test since 17 Dec 2026 (F-11 fixed) |
| 13 | `GET /v1/orgs/:orgId/documents` | U, M | any member | 404 | 401 | Filters validated against `DOC_TYPES` |
| 14 | `GET /v1/orgs/:orgId/documents/:docId` | U, M | any member | 404 | 401 | Metadata only, no bytes |
| 15 | `POST /v1/orgs/:orgId/documents/:docId/download-token` | U, M, L(30) | any member | 404 | 401 | Issues a single-use token |
| 16 | `DELETE /v1/orgs/:orgId/documents/:docId` | U, M, R(owner,admin) | owner, admin | 404 | 401 | Soft delete, audits and logs a delete row (D-03, added 18 Dec 2026) |
| 17 | `GET /v1/downloads/:token` | U, L(30) | the user the token was issued to | n/a | 401 | 404 for wrong user, used, expired, or malformed |

Plus `GET /healthz`, unauthenticated by design, returns status, service name and request id only.

**Why 403 on rows 6 and 10 is correct and not a leak:** the caller is already a confirmed member of that organisation, so telling them their role is too low reveals nothing they cannot already read from `GET /v1/me/organisations`. A non-member never reaches `requireRole`, because `requireMembership` answers 404 first.

**Verified by test, not only by reading:** the contract test authenticates as organisation A and probes all 13 org-scoped paths with organisation B's identifiers, expecting 404 and the `not_found` code. It also covers a foreign project id inside the caller's own org, a list filter pointing at another org, a token issued to another user, an orphan user with no organisation, an unknown route, and a request with no credential. Result: 29 pass, 0 fail at review time, 64 pass, 0 fail after 7a-i and 7a-ii on 17 Dec 2026, 112 pass, 0 fail after the F-03 fix on 18 Dec 2026, 118 pass, 0 fail after the F-04 fix on 18 Dec 2026, 120 pass, 0 fail after the F-08 fix on 18 Dec 2026, 121 pass, 0 fail after the F-10 fix on 18 Dec 2026, 125 pass, 0 fail after the D-03, D-09, and D-10 fix on 18 Dec 2026.

---

## 3. Upload and storage review (7b-ii)

| Check | Result | Evidence |
|---|---|---|
| Filename is untrusted | Pass | Stored filename is `document-<ULID>.<ext from server-sniffed mime>`, never the client name (`documents.routes.js:286-289`) |
| Declared content type is untrusted | Pass | `sniffMime` reads magic bytes only: PDF, JPEG, PNG, HEIC (`sniff.js:22-36`) |
| Only allowed types stored | Pass | `isAllowed` checked after sniff, else 415 (`documents.routes.js:60-61`) |
| Size cap enforced while streaming | Pass | busboy `fileSize` limit, `tooLarge` flag, 413 on exceed (`upload.js:56, 118-121, 147`) |
| Part and field caps | Pass | `files: 1, fields: 10, parts: 12`, field name 64 chars, value 300 (`upload.js:56, 82-85`) |
| Empty file refused | Pass | `file_empty` 400 (`upload.js:73`) |
| Page cap enforced | Pass | `countPages` then 422 over 120 pages (`documents.routes.js:74-77`) |
| Unreadable PDF handled honestly | Pass | Stored as `unreadable` with a reason, not as good (`pages.js:25-27`) |
| Storage key not user controlled | Pass | Built from server ULIDs: `org/<orgId>/doc/<docId>/<versionId>.bin` (`storage.js:54-56`) |
| Path traversal blocked | Pass | `resolveKey` refuses any key outside the storage root (`storage.js:16-24`) |
| Failed transaction cleans the file | Pass | `storage.remove` in the catch (`documents.routes.js:122-125`) |
| Duplicate bytes reuse a version | Pass | Unique key `u_dv_doc_sha`, lookup before insert (`documents.repo.js:27-37`) |
| Whole file in memory | Pass, fixed under F-03 | Streamed to a private temp file, read inside the upload gate (`upload.js:101-151`, `uploadGate.js:9-49`) |
| PDF parse cost on untrusted input | Reduced under F-03 | `pdf-lib` still parses, now inside a 2-slot gate with the 120-page cap (`documents.routes.js:64-78`, `pages.js:15`) |

---

## 4. Secrets and config review (7b-iii)

| Check | Result | Evidence |
|---|---|---|
| `.env` is ignored | Pass | `git check-ignore` resolves it to `api/.gitignore:2` |
| `.env` is absent from disk | Pass | No file present in `api/` |
| `.env.example` holds placeholders only | Pass | `DB_PASSWORD=change-me`, `FIREBASE_PROJECT_ID=` empty, no tokens |
| Dev compose credentials are obvious placeholders | Pass | `change-me` and `root-only-local` in `docker-compose.yml` |
| No tracked `.env`, `storage/`, `node_modules/`, or logs | Pass | `git ls-files neri_nollywood_earnings` shows none |
| No secret in the four NERI commits | Pass | Scanned history for Google API keys, private key blocks, `sk-`, `ghp_`, `AKIA`, JWTs, and quoted secret assignments. 0 hits |
| Dev auth refused in production | Pass, fixed under F-01 | `config.js:55-59` |
| Firebase mode needs a project id | Pass | `config.js:61-65` |
| Production needs a phone pepper | Pass | `config.js:69-73` |
| Fail-closed default | Pass, fixed under F-01 | `config.js:15, 55-59` |

---

## 5. Dependency risk (7b-iv)

- **Default command failed:** `npm audit --omit=dev` against the configured registry (`registry.npmmirror.com`) returned `[NOT_IMPLEMENTED] /-/npm/v1/security/* not implemented yet`, HTTP 404, exit 1. Named here, not called clean.
- **Official registry:** `npm audit --omit=dev --registry=https://registry.npmjs.org` returned `found 0 vulnerabilities`, exit 0. That is the result being recorded.
- **Direct dependencies (5):** `busboy ^1.6.0`, `dotenv ^16.4.5`, `express ^4.19.2`, `mysql2 ^3.11.3`, `pdf-lib ^1.17.1`. No dev dependencies.
- **Lockfile:** 86 packages, all with integrity hashes, all resolved from the mirror (F-14).

---

## 6. Logging review (7b-v)

| Check | Result | Evidence |
|---|---|---|
| No request bodies logged | Pass | Only four `console.*` calls exist in `api/src` |
| No filenames or document names logged | Pass | Audit rows store ids and sha256 hashes, never names |
| Error responses carry no internal values | Pass | `{ error: { code, message_key, field? }, request_id }` only (`app.js:55-84`) |
| IP stored only as HMAC | Pass | `hashIp` (`audit.repo.js:36-39`) |
| Phone stored only as HMAC plus last four | Pass | `phoneParts` (`performers.routes.js:41-46`) |
| Whole error object logged on unhandled errors | **Finding F-08** | `app.js:79` |
| Audit append-only | Pass | `audit.repo.js` has insert only, no update or delete |
| Download and upload access logged | Pass | `logAccess` at `documents.routes.js:149` and `:293` |
| Metadata view logged | **Finding F-16** | `GET` document route does not log |

---

## 7. Controls that passed, in one place

- Tenancy: every org-scoped repository query carries `org_id` in the WHERE clause, and every org route runs `requireMembership` before the handler. Missing membership is 404, never 403.
- Roles: writes are split. Project create is owner and admin. Performer patch is owner and admin. Performer create and document upload are open to member as well.
- Download: 256-bit random token, hash-only at rest, single use enforced by `SELECT ... FOR UPDATE` inside a transaction, bound to user, organisation, document and version, 60-second TTL, format-checked before any query. Response sets `Content-Disposition: attachment` with a server-generated filename, `Cache-Control: no-store, private`, and `X-Content-Type-Options: nosniff`.
- SQL injection: every statement uses bound parameters through `mysql2.execute`. The dynamic clauses (`performers.repo.js:57-74` and `documents.repo.js:91-130`) build only from fixed column names and validated enum values.
- CSRF: no cookies are used, auth is a bearer header, so there is no cookie CSRF surface.
- Rate limits exist on the four riskiest routes: upload and version upload 20 per minute, download-token and download 30 per minute.
- The 404-not-403 rule holds in code and in the contract test.

---

## 8. Limits of this review

- It is a reading of the code, config and git history, plus the existing test suite and `npm audit`. It is not a penetration test and no live host was attacked.
- It covers slices 1 to 3 only. Slice 4 (extraction) and everything after it will need their own review pass, which is why Phase 7 is split.
- It is not legal advice. The data protection draft (7c-i) is separate.
- `npm audit` could not run against the configured mirror. The official registry result is the one recorded.

---

## 9. What the findings map to next

| Next row | Covers |
|---|---|
| 7a-ii (done 17 Dec 2026) | F-11 closed (both tenancy probes added) plus the auth and upload negative cases listed in the satellite |
| 7c-i | Data protection draft, separate document |
| 7d-i (done 18 Dec 2026) | F-09 proxy log note, F-12 headers at the proxy, F-13 one-hour token window, and the F-07 Firebase sign-up setting recorded; the API-side F-07 invite gate was fixed separately on 18 Dec 2026 |
| A small fix slice (F-01 done 17 Dec 2026, F-02, F-03, F-04, F-05, F-06, and F-07 done 18 Dec 2026) | All seven config, auth, upload, and rate-limit follow-ups fixed |

F-01 was the one to fix before any non-local deployment, and it is fixed. F-02, F-03, F-04, F-05, F-06, F-07, F-08, and F-10 are fixed too, and F-09, F-13, F-14, and F-15 are closed by documentation. No Medium findings remain open. The one remaining Low is F-12 (no security headers), which stays deferred until a real deploy, and the one remaining Informational finding is F-16 (deferred to the slice 6i audit viewer).
