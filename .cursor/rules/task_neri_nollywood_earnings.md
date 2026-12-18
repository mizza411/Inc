# NERI-1 — Nollywood Earnings and Rights Infrastructure (research first, no code yet)

**Status:** 🟡 Phases 1 to 5 written and approved. Phase 6 slices 1 to 3 (6a scaffold and tenancy, 6b auth and roles, 6c project and cast, 6d upload and single-use download) built and tested green. Code in `neri_nollywood_earnings/api/` (Node API, MySQL, tests) and `neri_nollywood_earnings/web/` (React, Bootstrap, Vite). Slice 4 is gated on 20 real contracts and is not started. Phase 7 is split (2026-12-17): 345 min can run now against slices 1 to 3, and 135 min is parked and named (7a-iii, 7c-ii, 7d-ii). 7b security review done on 17 Dec 2026, F-01 fixed on 17 Dec 2026, 7a-i and 7a-ii tests done on 17 Dec 2026 (F-11 closed), and 7c-i data protection review done on 18 Dec 2026 (11 findings: 1 High, 5 Medium, 4 Low, 1 Informational). 7d-i deploy runbook done on 18 Dec 2026, so all unblocked Phase 7 partial rows are complete. D-01 encryption at rest fixed on 18 Dec 2026: contract bytes are AES-256-GCM envelopes and MySQL tablespaces encrypt with keyring_file, with tests at 79 of 79. F-02 JWKS fetch cooldown and timeout fixed on 18 Dec 2026, with tests at 86 of 86. F-05 `trust proxy` hop count fixed on 18 Dec 2026, with tests at 92 of 92. F-06 CORS origin and dev headers fixed on 18 Dec 2026, with tests at 98 of 98. F-07 bootstrap invite gate fixed on 18 Dec 2026, with tests at 104 of 104. F-03 upload streaming, 10 MiB cap, and bounded concurrency fixed on 18 Dec 2026, with tests at 112 of 112. F-04 rate limiter sweep and cap fixed on 18 Dec 2026, with tests at 118 of 118, closing the last Medium security finding. F-08 unhandled-error log shape fixed on 18 Dec 2026, with tests at 120 of 120. F-10 per-purpose hashing keys fixed and F-09 plus F-13 closed by runbook notes on 18 Dec 2026, with tests at 121 of 121. F-14 and F-15 closed by documentation and F-16 deferred to slice 6i on 18 Dec 2026, leaving the security review with only F-12 (deferred) and F-16 (deferred) open. Still parked and named (135 min): 7a-iii, 7c-ii, 7d-ii. Research deliverables in `neri_nollywood_earnings/`: `phase1_market_research.md`, `phase2_business_model_validation.md`, `phase3_requirements_and_journeys.md`, `phase4_architecture_and_schema.md`, `phase5_mvp_scope.md` (2026-12-12).
**Attempt:** 1
**Authoritative backlog:** this satellite only
**Main `task.md`:** not referenced (overloaded: about 2,900 lines, 251 open boxes). Do not add a pointer there.
**Source of the ask:** owner prompt in chat, 2026-12-12. Scope taken from that prompt only.
**Delete when:** this track is finished and tested, or the owner closes it. Leave `task.md` in place.

---

## Owner lock (do not break, in any phase)

- **No application code** until the owner approves the Phase 1 research and a business direction, in writing, on a later message. Planning, research, sources and diagrams are not code.
- **No invented statistics.** Every number carries a source name, a date, and a URL, or it is labelled an assumption with the gap named.
- **No assumption that actors will pay a subscription.** Willingness to pay is tested, never asserted.
- **No royalty collection.** No private collection body, no substitute for a collective management organisation. AVRS and the Copyright Act 2022 are studied, not copied.
- **No promise to recover money** an actor is not contractually owed.
- **No claim that a streaming licence creates a performer royalty.** That is a question for the research, not a premise.
- **No streaming-platform API assumed.** Netflix, Prime Video, Showmax and private production finances are treated as closed systems.
- **No feature built because it is interesting.** Each feature carries one commercial reason and one legal reason, or it is cut.
- **One phase per approval.** Findings are presented and the owner approves before the next major phase starts.

---

## Phase 1 — Market and industry research (approved to start)

**Goal:** an evidence-led report that either supports or kills the opportunity, with the money flow and the law made plain.
**Deliverable:** one report, sources table, assumptions register, and a gaps list.
**Acceptance criteria:** every claim is sourced or labelled an assumption, all ten report sections are present, and the report ends with a ranked business model recommendation plus a clear invest or do not invest line.
**Dependency:** none. **Risk:** paywalled or missing Nigerian industry data, mitigated by naming the gap instead of filling it.

- [x] **1a — Law first (90 min).** Nigerian Copyright Act 2022 on performers' rights, audiovisual works, assignment and licence, and collective management. AVRS mandate, membership, licensing and money flow. What a private company may and may not do beside a CMO.
- [x] **1b — Industry size and structure (75 min).** Nollywood output, formal and informal segments, associations (AGN, TAMPAN and similar), guild structures, and how a film actually reaches a screen in Nigeria. Verified figures only.
- [x] **1c — Target customers and purchasing power (60 min).** Actors by tier, voice artists, screenwriters, directors, plus production houses, agencies, distributors and rights administrators. Rough count and rough capacity to pay, with ranges and sources.
- [x] **1d — Competitors and alternatives (75 min).** AVRS and other collective bodies, entertainment and talent management software, royalty and rights platforms, studio and production tools, and the honest answer that today the main alternative is paperwork, WhatsApp and trust.
- [x] **1e — How the money actually moves (60 min).** Producer to distributor to aggregator to platform. Fixed fee, buyout, revenue share, licence term, and what performers usually get. Why a licence does not automatically create a royalty.
- [x] **1f — Report assembly (90 min).** Ten sections, sources table with URLs, assumptions register, unavailable-information list, ranked recommendation, and the invest or do not invest line.

**Phase 1 total: 450 min. Do not start Phase 2 without owner approval of this report.**

**Phase 1 result (12 Dec 2026):** report written to `neri_nollywood_earnings/phase1_market_research.md`. 44 sources with URLs, 9 named information gaps, 7 assumptions to validate, four models scored, ranked recommendation, and a conditional invest verdict. Two figures carry the decision. AVRS distributes about ₦100 million a year across the whole audiovisual collective, which rules out a private royalty business. Section 69(2) of the Copyright Act 2022 deems performer rights transferred to the producer, which rules out a performer-owned royalty claim. Recommendation: B2B contract and obligation workspace for production companies, with the performer view as a feature and not a subscription.

---

## Phase 2 — Business model validation

**Goal:** pick one model on evidence, with kill criteria.
**Deliverable:** a scored comparison of the four models plus a hybrid option, and a validation plan with the specific questions to ask real people.
**Acceptance criteria:** every model scored on all ten axes in the owner's request, and each score carries a reason. Pricing shown as ranges with the reasoning, never as invented willingness to pay.
**Dependency:** Phase 1 approved. **Risk:** model D looks attractive on paper and is legally impossible, so the legal gate scores first.

- [x] **2a — Score the four models (90 min).** Actor platform, B2B production SaaS, negotiation and administration agency, broad rights infrastructure. Ten axes each.
- [x] **2b — Willingness to pay without assuming it (60 min).** Interview scripts for actors, producers and agencies, pricing ladder, and the payment mechanism each side already trusts.
- [x] **2c — Unit economics on variables (75 min).** Cost per account, support load, extraction cost per contract, reminder and storage cost, with blanks where data does not exist yet.
- [x] **2d — Hybrid recommendation and kill criteria (45 min).** The pick, the reason, the first ninety days, and the signals that mean stop.

**Phase 2 result (12 Dec 2026):** report written to `neri_nollywood_earnings/phase2_business_model_validation.md`. Legal gate run before scoring, so broad rights infrastructure was failed and removed as a starting model. Weighted totals of 100: hybrid 78.2, B2B SaaS 76.2, agency 63.4, actor platform 37.4. Recommendation is the hybrid, run as software plus a capped services desk that collects the contract corpus. Two calculations carry the decision. Break-even is 294 accounts at ₦30,000 a month against 47 at ₦75,000, so the price floor is arithmetic and not marketing. Extraction cost per contract is the blank that decides the business, at 71 percent margin at ₦500 per contract against 38 percent at ₦1,500. Kill criteria and continue criteria both carry numbers.

---

## Phase 3 — Product requirements and user journeys

**Goal:** the smallest set of features that earns money, with the legal gate attached to each one.
**Deliverable:** requirement list, journeys for actor and for production house, and a feature to law map.
**Acceptance criteria:** every requirement traces to a Phase 2 finding, and any feature that touches collection, advice or personal data is flagged with its legal condition.
**Dependency:** Phase 2 approved. **Risk:** scope creep into a full ATS and ERP, cut by the must-not list.

- [x] **3a — Personas and journeys (75 min).** Actor on a new film, actor chasing an unpaid balance, producer running a cast payroll, agency tracking its roster.
- [x] **3b — Capabilities to requirements, with the law attached (90 min).** Each of the ten proposed capabilities marked keep, later, or cut, with the reason.
- [x] **3c — Non-functional requirements (60 min).** NDPA-aligned data handling, retention, consent, access logging, evidence quality for a contract field.

**Phase 3 result (12 Dec 2026):** report written to `neri_nollywood_earnings/phase3_requirements_and_journeys.md`. Four personas, four journeys, ten capabilities marked (5 keep, 2 later, 3 cut), 30 numbered requirements each traced to a Phase 1 or Phase 2 finding, 32 non-functional requirements, and a 12 line must-not list. The three cuts (royalty dashboard, streaming usage visibility, casting marketplace) each needed a claim the company cannot support. Hardest requirement is R-PER-05, the performer view must never display a computed entitlement figure. Phase 4 must answer four design problems: cross-organisation performer identity, contract versioning against obligation schedules, mandate as an enforceable data state, and extraction cost control as architecture rather than policy.

---

## Phase 4 — Technical architecture and database design

**Goal:** a design that is cheap to run, private by default, and honest about what it cannot know.
**Deliverable:** architecture document, MySQL schema with ERD, extraction pipeline design, REST contract, and threat model.
**Acceptance criteria:** tenancy and role model proven on paper, every sensitive field has an owner and a retention rule, and no design assumes platform API access.
**Dependency:** Phase 3 approved. **Risk:** extraction over-promises, so confidence, human confirmation and source page are designed in from the start.

- [x] **4a — System architecture (90 min).** React and Bootstrap front end, Node REST API, MySQL, Firebase Auth, Docker, modular services, audit log, notifications.
- [x] **4b — Schema and ERD (105 min).** Organisations, users, roles, performers, projects, contracts, contract versions, extracted terms, obligations, payments, licences, documents, audit events.
- [x] **4c — Contract extraction pipeline (75 min).** Upload, page split, field extraction, confidence, human confirm, correction trail. No auto legal advice, no silent guesses.
- [x] **4d — REST contract and threat model (75 min).** Endpoint list, auth rules per endpoint, document access rules, brute force and document leak paths named.

**Phase 4 result (12 Dec 2026):** report written to `neri_nollywood_earnings/phase4_architecture_and_schema.md`. Modular monolith plus one extraction worker, 19 tables with full DDL, 44 endpoints with a role and rate limit each, and an 18 entry threat model with a proof per entry. The four Phase 3 design problems are answered in section 2. Cross-organisation identity is solved by org-scoped performer rows plus a performer-initiated claim, so no global person directory exists. Contract versioning is enforced by a composite foreign key from obligation to (term, document_version). Mandate is a state machine with an event log, checked inside the module and not the router. Extraction cost is capped by an `extraction_quota` row incremented in the same transaction that enqueues. Phase 5 will cut this to one demo.

---

## Phase 5 — MVP scope and prioritisation

**Goal:** a demo that proves value to a paying business in one sitting.
**Deliverable:** must, should, later, never lists, and a slice plan with acceptance tests.
**Acceptance criteria:** the demo script runs on paper end to end, and nothing in the MVP needs a platform API or a CMO licence.
**Dependency:** Phase 4 approved. **Risk:** the MVP is too wide to ship, cut by the demo script.

- [x] **5a — Cut list (45 min).** What ships, what waits, what is refused outright.
- [x] **5b — Slice plan and demo script (60 min).** One producer, one actor, one contract, one unpaid balance, one reminder, one report.

**Phase 5 result (12 Dec 2026):** report written to `neri_nollywood_earnings/phase5_mvp_scope.md`. Cut from 24 tables to 17 shipping and 7 waiting. Cut from 44 endpoints to 19. Six slices with a test and a minute estimate each. A 25-minute demo script written to be read aloud, ending on the producer's real question about handing the report to FilmOne. Phase 6 recalculated from 1,410 minutes to 960 for the MVP, with 450 parked and not cancelled. Gate before Phase 6: slice 4 needs 20 real contracts, and without them the build stops after slice 3.

---

## Phase 6 — Implementation

**Goal:** build only the approved MVP slices.
**Deliverable:** working app, modular code, migrations, seeds, and a smoke per slice.
**Acceptance criteria:** each slice passes its own test and the previous slices still pass.
**Dependency:** Phase 5 approved. **Risk:** the build runs ahead of the evidence, so each slice points at its Phase 5 line.

- [x] **6a — Scaffold, Docker, env, CI, smoke (120 min).** React and Bootstrap shell, Node API shell, MySQL service, Firebase Auth wiring, one passing smoke.
- [x] **6b — Auth, tenancy, roles (150 min).** Organisation isolation, role checks, invitation path, audit of access.
- [x] **6c — Performer portfolio and filmography (150 min).** Profile, credits, verified project records, visibility controls.
- [x] **6d — Contract vault (180 min).** Upload, versions, per-document access, download log, no public links.
- [ ] **6e — Contract extraction with human confirm (210 min).** Fields, confidence, source page, correction trail, approval before a term becomes a record.
- [ ] **6f — Obligation and payment tracker (180 min).** Payment terms, due dates, part payments, outstanding balance, reminder rules.
- [ ] **6g — Production workspace (210 min).** Cast list per project, contract status per performer, payment run, licence record.
- [ ] **6h — Reporting and exports (120 min).** Outstanding balances, contract coverage, licence history, CSV and PDF.
- [ ] **6i — Audit viewer and notification centre (90 min).** Who saw what, and when, plus in-app alerts.

**Phase 6 result, slices 1 to 3 (12 Dec 2026):** built and tested green. Slices 1 to 3 cover 6a, 6b, 6c and 6d per the Phase 5 slice plan. The API is a CommonJS Node/Express app in `api/src` with MySQL 8, no MongoDB, and no `jose` (Firebase ID tokens verify with `node:crypto` over JWKS, and download tokens are random hex hashed into MySQL). The web shell is React + Bootstrap + Vite in `web/src`. 29 automated tests pass (`node --test`), split into a tenancy contract test, a project and cast test, and a document test, plus an 11-check live walk of the seeded database. Test status is honest: Docker Desktop's Linux engine did not come up, so tests ran against a throwaway MySQL 8 on host port 3307 instead of the compose MySQL. Two tables were added beyond the Phase 4 design and are noted honestly: `project_performer` (the cast link, a genuine gap in the design) and `download_token` (so single use survives a restart). Slice 4 is not started, because the Phase 5 gate requires twenty real contracts first.

---

## Phase 7 - Testing, security review and deployment

**Goal:** something a business can trust with contracts.
**Deliverable:** test suite, security review, data protection review, deploy runbook.
**Acceptance criteria:** automated tests green, no secret in the repo, document access proven per role, backup and restore rehearsed.
**Dependency:** Phase 6 slices done. **Risk:** a document leak ends the company, so the security review is not skippable.

**Partial Phase 7 (17 Dec 2026):** scoped against slices 1 to 3 only, because 7b can finish completely on what is built and 7a, 7c and 7d can each finish a real part. **Now: 345 min. Parked and named, not cancelled: 135 min.** A parked line is not done, and it is not deleted.

- [ ] **7a - Automated tests (180 min).**
  - [x] **7a-i - Unit tests for the five lib helpers (45 min).** `lib/hash.js`, `lib/ulid.js`, `modules/documents/sniff.js`, `modules/documents/pages.js`, and `lib/storage.js` including the refusal of a key that escapes the storage root.
  - [x] **7a-ii - Integration gaps on the sixteen shipped endpoints (75 min).** Missing or malformed bearer token, valid token with no membership, wrong role, wrong mime, empty file, a file over the byte cap, an identical file hitting the sha256 dedupe, an expired download token, a token used by a different user, and a version that does not exist. Count corrected on 17 Dec 2026: there are 16 routes under `/v1` (15 was the earlier count).
  - [ ] **7a-iii - End to end on the 25-minute demo script (60 min). PARKED** until slices 4 to 6 exist. It needs terms, obligations, a derived balance and a report, so it cannot pass now.
- [x] **7b - Security review (120 min).** Nothing parked. This row can finish completely against slices 1 to 3.
  - [x] **7b-i - Access control matrix, one row per shipped endpoint (30 min).** The role allowed, the expected status for a stranger, and the 404-not-403 rule.
  - [x] **7b-ii - Upload and storage review (25 min).** The streaming byte cap, the whole-file memory ceiling it also sets, the mime sniff, and the storage key guard.
  - [x] **7b-iii - Secrets and config review (20 min).** `.env` ignored, `.env.example` placeholders only, and no secret in this track's git history.
  - [x] **7b-iv - Dependency risk (15 min).** `npm audit`. If the network refuses it, name the failure and do not call it clean.
  - [x] **7b-v - Logging review (15 min).** No filename, document name, or personal value in a log line or an error response.
  - [x] **7b-vi - Findings write-up with severity (15 min).** Includes the in-memory rate limiter and the `trust proxy` decision it depends on.
- [ ] **7c - Data protection review (90 min).**
  - [x] **7c-i - Written review of what is stored and who sees it (60 min).** Controller, data classes, visibility, the never-collected list, and retention marked as a proposal rather than a legal requirement.
  - [ ] **7c-ii - DPCO sign-off (30 min). PARKED** until a licensed DPCO answers on retention lengths.
- [ ] **7d - Deploy runbook and backups (90 min).**
  - [x] **7d-i - Deploy runbook (45 min).** Environment separation, the migrate step, the seed step, and what a restore requires.
  - [ ] **7d-ii - Backup and restore drill (45 min). PARKED.** Docker Desktop's Linux engine returns HTTP 500, so there is no compose stack to drill against.

**Partial Phase 7 done when:** the security review exists with the per-endpoint matrix and a severity list, the new tests pass beside the existing 29, the data protection draft is written, and the runbook is written. Explicitly not done at that point: 7a-iii, 7c-ii, 7d-ii.

**F-02 JWKS fetch cooldown and timeout (18 Dec 2026):** fixed the Medium auth finding from `phase7_security_review.md`. New `api/src/auth/jwks.js` exports `createJwksKeyStore` with a 60-minute key cache, a 60-second refresh cooldown, and a 5-second `AbortSignal.timeout`. Concurrent misses share one in-flight fetch, an unknown `kid` after a successful refresh is 401 `auth_key_unknown`, and a failed, timed-out, empty, or malformed key fetch returns 503 `auth_keys_unavailable` through `api/src/http/errors.js` instead of a 401. `api/src/auth/identify.js` now uses the store. New `api/tests/jwks.test.js` has 6 tests (cache reuse, cooldown, failed fetch, timeout abort, shared in-flight fetch, empty and malformed key sets), and `api/tests/integration.gaps.test.js` adds one end-to-end 503 test. `npm test` passes 86 of 86. `phase7_security_review.md`, `phase7_deploy_runbook.md`, and `README.md` updated. Open security findings are now 5 Medium, 5 Low, and 3 Informational, and data protection findings remain D-02 to D-11. N-SEC-01 as a whole is still not met until TLS in transit and encrypted backups exist.

**F-05 `trust proxy` hop count (18 Dec 2026):** fixed the Medium config finding from `phase7_security_review.md`. `api/src/config.js` parses `TRUST_PROXY` as an integer hop count from 0 to 10, defaults to 0, and refuses to boot on `true`, `false`, negative, fractional, or oversized values. `api/src/app.js` sets Express `trust proxy` to that hop count only when positive, never to `true`. `api/tests/config.test.js` adds 3 tests (default 0, accepted integer hop counts, refusal of boolean or malformed values), and new `api/tests/trust-proxy.test.js` has 3 tests (app setting is false at 0 and a hop count otherwise, 0 hops ignores a spoofed `X-Forwarded-For`, and 1 hop takes the proxy-appended address). `.env.example` documents the hop count. `npm test` passes 92 of 92. `phase7_security_review.md`, `phase7_deploy_runbook.md`, and `README.md` updated. Open security findings are now 4 Medium, 5 Low, and 3 Informational, and data protection findings remain D-02 to D-11. N-SEC-01 as a whole is still not met until TLS in transit and encrypted backups exist.

**F-06 CORS origin and dev headers (18 Dec 2026):** fixed the Medium config finding from `phase7_security_review.md`. `api/src/config.js` defaults `CORS_ORIGIN` to `http://localhost:5173` outside production, requires an explicit exact `http(s)` origin in production, and refuses `*`, paths, trailing slashes, and non-origin values. `api/src/app.js` advertises `X-Dev-User`, `X-Dev-Email`, and `X-Dev-Name` only when `AUTH_MODE=dev`, keeps a single configured origin in `Access-Control-Allow-Origin`, and still sets no `Access-Control-Allow-Credentials`. `api/tests/config.test.js` adds 4 tests (default local origin, production refusal without one, refusal of wildcard or malformed values, explicit origin outside production), and new `api/tests/cors.test.js` has 2 tests (dev-only `X-Dev-*` headers and a live app check for the default origin, no wildcard, no credentials, and a 204 preflight). `.env.example` documents `CORS_ORIGIN`. `npm test` passes 98 of 98. `phase7_security_review.md`, `phase7_deploy_runbook.md`, and `README.md` updated. Open security findings are now 3 Medium, 5 Low, and 3 Informational, and data protection findings remain D-02 to D-11. N-SEC-01 as a whole is still not met until TLS in transit and encrypted backups exist.

**F-07 bootstrap invite gate (18 Dec 2026):** fixed the Medium auth and tenancy finding from `phase7_security_review.md`. New migration `api/migrations/002_user_invite.sql` adds `user_invite` (id, normalised email, optional note, created_at, consumed_at, consumed_by) with keys on email plus consumed_at and on created_at. `api/src/modules/orgs/orgs.routes.js` keeps the existing active-user path and otherwise runs one transaction that locks the user row and one pending invite with `SELECT ... FOR UPDATE`, creates the active `app_user` only when the lowercased verified email matches, consumes the invite (`consumed_at`, `consumed_by`), and writes one `audit_event` with `entity_type = 'app_user'`, `action = 'user.bootstrap_created'`, and the hashed IP. A verified identity with no pending invite or no email gets 403 `invite_required`, and a consumed invite cannot be reused. New operator script `api/scripts/invite.js` (`npm run invite -- add <email> [note]`, `list`, `revoke <email>`) provisions and lists invites. `web/src/api.js` maps `invite_required` to a plain message, and `web/src/App.jsx` notes an account may not be provisioned yet. New `api/tests/bootstrap.test.js` has 6 tests (uninvited refusal with no user or audit row, no-email refusal, case-insensitive invite consumption with audit and repeat bootstrap returning `created: false`, consumed invite refused for a second identity with the same email, existing active user accepted without an invite, and CLI add/list/revoke). `api/tests/integration.gaps.test.js` and `api/tests/tenancy.contract.test.js` now seed an invite for their bootstrap stranger. `npm test` passes 104 of 104, and `npm run build` in `web` passes. `phase7_security_review.md`, `phase7_deploy_runbook.md`, and `README.md` updated, including the runbook record that the Firebase console must disable public sign-up or create accounts administratively. Open security findings are now 2 Medium, 5 Low, and 3 Informational, and data protection findings remain D-02 to D-11. N-SEC-01 as a whole is still not met until TLS in transit and encrypted backups exist.

**F-03 upload streaming and bounded concurrency (18 Dec 2026):** fixed the Medium upload finding from `phase7_security_review.md`. `api/src/modules/documents/upload.js` now streams each file to a private `neri-upload-<uuid>.part` file in the OS temp directory instead of collecting the whole body in memory, hashing and counting bytes as they arrive, with the busboy `fileSize` cap still enforced during the stream and the temp file removed in a `finally` on every path (oversize, empty, aborted, parse failure, transaction failure). New `api/src/modules/documents/uploadGate.js` adds `createUploadGate`, which hands a slot to at most `UPLOAD_CONCURRENCY` uploads at once and queues the rest on their temp files, so peak memory is bounded by the gate rather than by the number of open requests. `api/src/modules/documents/documents.routes.js` reads the temp file only inside that gate, then sniffs, parses pages, encrypts and stores, and the new-version route also gained a `finally` so its temp file is removed on the dedupe path. `api/src/config.js` lowers the default `UPLOAD_MAX_BYTES` from 25 MiB to 10 MiB and adds `UPLOAD_CONCURRENCY` (default 2, accepted only as an integer from 1 to 8). New `api/tests/upload.test.js` has 5 tests (temp-file streaming and cleanup, oversize with no leftover temp file, empty with no leftover temp file, gate concurrency and order, slot release after an error), `api/tests/config.test.js` adds 3 tests, and `api/tests/documents.test.js` adds a temp-file cleanup assertion. `npm test` passes 112 of 112. `phase7_security_review.md`, `phase7_deploy_runbook.md`, `.env.example`, and `README.md` updated. Open security findings are now 1 Medium, 5 Low, and 3 Informational (the remaining Medium is F-04, the in-memory rate limiter), and data protection findings remain D-02 to D-11. N-SEC-01 as a whole is still not met until TLS in transit and encrypted backups exist.

**F-04 rate limiter sweep and cap (18 Dec 2026):** fixed the Medium rate-limiting finding from `phase7_security_review.md`. `api/src/http/middleware.js` now sweeps expired buckets lazily on each `hit` (every `sweepIntervalMs`, default 60 000) and caps the bucket map at `maxBuckets` distinct keys (default 10 000), evicting the oldest-inserted entry first so a spoofed-IP flood cannot grow it without bound. `createRateLimiter` accepts `{ maxBuckets, sweepIntervalMs }`, exposes `sweep(now)` and `stats()`, and `reset()` clears the sweep clock too. The `middleware` return shape and the `429` with `Retry-After` are unchanged. New `api/tests/rateLimit.test.js` has 6 tests (limit and retry-after, lazy sweep of expired windows, cap with oldest-first eviction, explicit sweep, reset, and the 429 middleware path). `npm test` passes 118 of 118. `phase7_security_review.md`, `phase7_deploy_runbook.md`, and `README.md` updated. Open security findings are now 5 Low and 3 Informational, with no Medium findings left, and data protection findings remain D-02 to D-11. The shared store (MySQL or Redis) for a second API replica remains a tracked build item, not a demo blocker. N-SEC-01 as a whole is still not met until TLS in transit and encrypted backups exist.

**F-08 unhandled-error log shape (18 Dec 2026):** fixed the Low logging finding from `phase7_security_review.md`. `api/src/app.js` adds `safeErrorShape(err)`, which logs only `name`, `code`, `errno`, `sqlState`, and the parameterised `sql` text, and drops `message` and `sqlMessage` for MySQL errors, where a duplicate-key value (an email, phone, or document value) lives. For a non-MySQL internal error, whose message is a static string we wrote, `message` is kept. The unhandled-error handler now logs that shape and the 500 response body is unchanged. New `api/tests/errorLogging.test.js` has 2 tests (a duplicate-key error drops the email from the log shape, and a static internal message is kept). `npm test` passes 120 of 120. `phase7_security_review.md`, `phase7_deploy_runbook.md`, and `README.md` updated. Open security findings are now 4 Low and 3 Informational, and data protection findings remain D-02 to D-11. N-SEC-01 as a whole is still not met until TLS in transit and encrypted backups exist.

**F-10 per-purpose hashing keys and F-09 plus F-13 runbook notes (18 Dec 2026):** closed the three remaining non-deferred Low findings from `phase7_security_review.md`. `api/src/lib/hash.js` adds `deriveKey(pepper, label)`, an HMAC of the pepper with a `neri:<label>` tag. `api/src/modules/audit/audit.repo.js` `hashIp` now hashes under `deriveKey(env.phonePepper, 'ip')`, and `api/src/modules/performers/performers.routes.js` `phoneParts` hashes under `deriveKey(env.phonePepper, 'phone')`, so a leaked IP key cannot brute force a phone hash and vice versa. No new env value and no data migration are needed because no real contract data exists yet. A new test in `api/tests/hash.test.js` covers the derivation. F-09 and F-13 were closed by runbook notes only, with no code change: the deploy runbook now records that a proxy access log must exclude `/v1/downloads/`, and that a disabled user stays valid until the one-hour Firebase token expires while a disabled `app_user` row takes effect on the next request. `npm test` passes 121 of 121. `phase7_security_review.md`, `phase7_deploy_runbook.md`, and `README.md` updated. Open security findings are now 1 Low (F-12, no security headers, deferred until a real deploy) and 3 Informational (F-14, F-15, F-16), and data protection findings remain D-02 to D-11. N-SEC-01 as a whole is still not met until TLS in transit and encrypted backups exist.

**F-14 and F-15 documentation, F-16 deferred (18 Dec 2026):** closed the two Informational supply-chain findings and deferred the last one. F-14 (lockfile resolves from `registry.npmmirror.com`, all 86 entries pinned by sha512 integrity) is accepted and recorded in `phase7_deploy_runbook.md` with the command to regenerate against `registry.npmjs.org`. F-15 (the mirror cannot answer `npm audit`) is closed by recording the working command, `npm audit --omit=dev --registry=https://registry.npmjs.org`, and the five direct dependencies in `README.md`. F-16 (document view not logged, `ua_hash` never populated) is deferred to slice 6i, the audit viewer, where the decision on whether a metadata read counts as a view belongs. No code change. `npm test` still passes 121 of 121. `phase7_security_review.md`, `phase7_deploy_runbook.md`, and `README.md` updated. The security review now has 2 open findings, both deferred: F-12 (no security headers, until a real deploy) and F-16 (until slice 6i). Data protection findings remain D-02 to D-11. N-SEC-01 as a whole is still not met until TLS in transit and encrypted backups exist.

**D-01 encryption at rest (18 Dec 2026):** fixed the High finding from `phase7_data_protection_review.md`. New `api/src/lib/crypto.js` uses AES-256-GCM with a fresh 12-byte IV per file and the storage key as additional authenticated data (`NERIENC1` envelope: magic, IV, tag, ciphertext). `api/src/lib/storage.js` encrypts on write and decrypts in `read` and `createReadStream`. `api/src/config.js` requires `STORAGE_ENCRYPTION_KEY` (64 hex or base64 of 32 bytes) when `NODE_ENV=production`, with a fixed non-secret dev fallback elsewhere. `api/src/modules/documents/documents.routes.js` decrypts before sending headers so a bad envelope is a clean 500. `api/scripts/encrypt-storage.js` migrates legacy plaintext `.bin` files in place through temp file and atomic rename and verifies existing envelopes. `api/docker-compose.yml` loads `keyring_file` with `--default_table_encryption=ON`, and `api/scripts/encrypt-db.js` refuses unless `keyring_file` is `ACTIVE`, alters tables lacking `ENCRYPTION='Y'`, and verifies every table through `SHOW CREATE TABLE`. Verified live on a throwaway MySQL 8.0.39 on port 3308 with keyring active: new migrations under `default_table_encryption=ON` left 12 of 12 tables encrypted, and on a second schema with the default OFF `encrypt-db.js` altered 12 tables and verified 12, then reran as 0 altered and 12 already encrypted. Against the plain local server on 3307 with no keyring the script refused with exit 1. New tests in `crypto.test.js` (5), `storage.test.js` (3 more), `encrypt-db.test.js` (3), `config.test.js` (3), and `documents.test.js` (1 on-disk ciphertext check). `npm test` passes 79 of 79. Limits still open: TLS in transit is not built, backups have no job and no encryption, the dev keyring file sits on the data volume, production needs an external key manager or host disk encryption, and the dev fallback key and pepper mean dev and test must not hold real contracts or cast phone numbers. D-01 is fixed for local file bytes and MySQL tablespaces, while N-SEC-01 as a whole is not met until TLS and encrypted backups exist. Unrelated open findings: 6 Medium, 5 Low, and 3 Informational security findings, and D-02 to D-11.

**7d-i deploy runbook (18 Dec 2026):** written runbook at `neri_nollywood_earnings/phase7_deploy_runbook.md` (301 lines). It names the environment split (local dev with `AUTH_MODE=dev` and `NODE_ENV=development`, test schema `neri_test`, and a production environment that is not built), the three fail-closed config rules, the first-deploy steps for the local stack, how `migrate.js` behaves (forward-only, lexical file order, no down migration, no transaction around DDL, dump before every migrate on a host with real data), why `seed.js` is demo-only (it creates known active uids `demo-owner-a` and `demo-owner-b`), the same-origin requirement for serving the web build, post-deploy smoke checks, and why a restore needs both the MySQL dump and the storage archive with a row-to-file check. It also lists the production gaps from the reviews (unencrypted storage D-01, retention D-02 and D-03, no real Firebase sign-in, F-02, F-04, F-05, F-06, no TLS, no process manager, no backup job). No code, test, schema or compose file changed. All unblocked Phase 7 partial rows are now done. Parked and named: 7a-iii, 7c-ii, 7d-ii (135 min).

**7c-i data protection review (18 Dec 2026):** written review at `neri_nollywood_earnings/phase7_data_protection_review.md`. It names the controller split (organisation is controller for cast, project and contract records, platform is processor for those and controller for account and security records), every stored field with its class, controller, API visibility and a retention proposal, the never-collected list with proof from the schema and routes, a role visibility table, the duties not built yet, and 11 findings (1 High, 5 Medium, 4 Low, 1 Informational). Every retention length is marked as a proposal, not a legal requirement. The High finding D-01 is that contract bytes and the database are stored unencrypted at rest, so N-SEC-01 is not met. The Medium findings are no retention enforcement, no deletion route, no privacy notice, no performer self-access, and an unassessed cross-border transfer to Firebase Auth. No code, test or schema changed. `npm test` passes 64 of 64. Still open in Phase 7 partial: 7d-i. Parked: 7a-iii, 7c-ii, 7d-ii.

**F-01 fix (17 Dec 2026):** owner picked the small fix from the review. `api/src/config.js` now defaults `AUTH_MODE` to `firebase` and refuses `AUTH_MODE=dev` unless `NODE_ENV` is explicitly `development`. `api/tests/helpers/testServer.js` sets `NODE_ENV=development` because the harness uses dev auth. New `api/tests/config.test.js` has 5 tests. `npm test` passes 34 of 34. `README.md` quickstart and `.env.example` comment updated. 15 of the 16 review findings remain open.

**7a-ii integration gaps (17 Dec 2026):** new `api/tests/integration.gaps.test.js` with 11 tests: all 16 routes refuse a missing credential with 401, malformed and missing bearer tokens are refused under firebase auth mode in a short-lived child process, a verified identity with no membership gets 404 on all 12 org-scoped routes, a member gets 403 on owner-only routes but may upload, wrong or spoofed mime is 415, an empty file is 400 `file_empty`, over the byte cap is 413 on upload and on a new version, identical bytes on a new version are deduped with one version row, an expired download token is 404 and never marked used, a token presented by another user is refused and stays usable for its owner, and a missing version is refused (unknown document 404, document with no current version 422 `document_has_no_version`). Also added the two missing cross-tenant probes (`POST /performers` and `POST /versions` on organisation B) to `api/tests/tenancy.contract.test.js`, closing finding F-11 in `phase7_security_review.md`. `npm test` passes 64 of 64. Still open in Phase 7 partial: 7c-i, 7d-i. Parked: 7a-iii, 7c-ii, 7d-ii.

**7a-i unit tests (17 Dec 2026):** five new test files beside the existing suite. `api/tests/hash.test.js` (4 tests: sha256, keyed hmac, random token, safe equal), `api/tests/ulid.test.js` (4 tests: format, time prefix ordering, uniqueness, validator), `api/tests/sniff.test.js` (4 tests: magic bytes, HEIC brands, short and unknown buffers, allow-list), `api/tests/pages.test.js` (3 tests: page count, unreadable reasons, photos as one page), `api/tests/storage.test.js` (4 tests: key shape, round-trip, root-escape refusal, absolute path refusal). One test assumption was corrected: `safeEqualHex` decodes hex before comparing, so uppercase hex of the same bytes matches. `npm test` passes 53 of 53. `README.md` test count updated. Still open in Phase 7 partial: 7a-ii, 7c-i, 7d-i. Parked: 7a-iii, 7c-ii, 7d-ii.

**Phase 7 partial result, 7b security review (17 Dec 2026):** 7b done against slices 1 to 3 only. Written review at `neri_nollywood_earnings/phase7_security_review.md`: 16-row access matrix (the 12 org-scoped routes plus 4 others, and `/healthz`), upload and storage checklist, secrets and config checklist, dependency check, logging checklist, and 16 findings with severity (1 High, 6 Medium, 6 Low, 3 Informational). No finding was fixed in this pass, because the slice is review and write-up only. `npm audit --omit=dev` against the configured mirror (`registry.npmmirror.com`) failed with HTTP 404 `[NOT_IMPLEMENTED]`, exit 1, so that command is recorded as a failure, not clean. The same command with `--registry=https://registry.npmjs.org` returned 0 vulnerabilities, exit 0. `npm test` passed 29 of 29. Still open in Phase 7 partial: 7a-i, 7a-ii, 7c-i, 7d-i. Parked: 7a-iii, 7c-ii, 7d-ii. The High finding F-01 is the one to fix before any non-local deployment: dev auth mode is the default when `NODE_ENV` is not exactly `production`.

---

## Security and data protection follow-ups (from 7b and 7c-i)

**Scope:** remediation of named review findings, one picked finding per row. These rows do not change the parked Phase 7 rows.

- [x] **D-01 - Encryption at rest for contract bytes and MySQL (90 min).** AES-256-GCM envelope in `api/src/lib/storage.js` with the key from `STORAGE_ENCRYPTION_KEY` (required in production), a legacy plaintext migration script, MySQL InnoDB tablespace encryption with `keyring_file` in compose and `api/scripts/encrypt-db.js`, verification on a keyring-enabled MySQL instance, and tests. Fixed 18 Dec 2026, recorded above and in `phase7_data_protection_review.md`.
- [x] **F-02 - JWKS fetch cooldown and timeout (30 min).** `api/src/auth/jwks.js` key store with a 60-second refresh cooldown, a 5-second timeout, shared in-flight fetch, and 503 `auth_keys_unavailable` on fetch failure, plus unit and integration tests. Fixed 18 Dec 2026, recorded above and in `phase7_security_review.md`.
- [x] **F-05 - `trust proxy` hop count (20 min).** `TRUST_PROXY` is an integer hop count from 0 to 10, default 0, refused when boolean or malformed. `app.js` sets Express `trust proxy` to the hop count only when positive, never `true`. Config and proxy-IP tests added. Fixed 18 Dec 2026, recorded above and in `phase7_security_review.md`.
- [x] **F-06 - CORS default origin and dev headers (20 min).** `CORS_ORIGIN` defaults to `http://localhost:5173` outside production, requires an exact `http(s)` origin in production, and refuses `*`. `app.js` allows `X-Dev-*` headers only in dev auth mode. Config and CORS tests added. Fixed 18 Dec 2026, recorded above and in `phase7_security_review.md`.
- [x] **F-07 - Bootstrap invite gate and creation audit (30 min).** New `002_user_invite.sql` table, bootstrap requires a pending invite and consumes it once, writes a `user.bootstrap_created` audit event, and refuses uninvited identities with 403 `invite_required`. `api/scripts/invite.js` adds, lists, and revokes invites with `npm run invite`. Bootstrap tests added. Fixed 18 Dec 2026, recorded above and in `phase7_security_review.md`.
- [x] **F-03 - Upload streaming, 10 MiB cap, and bounded concurrency (45 min).** `upload.js` streams each file to a private temp file with hashing and the byte cap still enforced, and removes it on every path. New `uploadGate.js` bounds concurrent parse and store work to `UPLOAD_CONCURRENCY` (default 2). `config.js` lowers the default `UPLOAD_MAX_BYTES` to 10 MiB. Upload and config tests added. Fixed 18 Dec 2026, recorded above and in `phase7_security_review.md`.
- [x] **F-04 - Rate limiter sweep and cap (20 min).** `middleware.js` sweeps expired buckets on each `hit` and caps the map at 10 000 distinct keys, evicting the oldest first. New `rateLimit.test.js` has 6 tests. The shared store for a second replica stays a tracked build item. Fixed 18 Dec 2026, recorded above and in `phase7_security_review.md`.
- [x] **F-08 - Unhandled-error log shape (15 min).** `app.js` logs a fixed safe shape via `safeErrorShape`, dropping `message` and `sqlMessage` for MySQL errors so a bound value never reaches the log. New `errorLogging.test.js` has 2 tests. Fixed 18 Dec 2026, recorded above and in `phase7_security_review.md`.
- [x] **F-10 - Per-purpose hashing keys, plus F-09 and F-13 runbook notes (25 min).** `lib/hash.js` adds `deriveKey`, and phone and IP hashing use separate derived keys so one leaked key cannot brute force the other. F-09 (proxy access log excludes `/v1/downloads/`) and F-13 (one-hour token window) are recorded in the runbook. New `deriveKey` test. Fixed and documented 18 Dec 2026, recorded above and in `phase7_security_review.md`.
- [x] **F-14 and F-15 documentation, F-16 deferred (10 min).** The mirror choice and the official-registry audit command are recorded in the runbook and README. F-16 (document view logging) is deferred to slice 6i. No code change. Documented 18 Dec 2026, recorded above and in `phase7_security_review.md`.

---

## Estimate (agent time, not owner time)

| Phase | Minutes |
|---|---:|
| 1 Market and industry research | 450 |
| 2 Business model validation | 270 |
| 3 Requirements and journeys | 225 |
| 4 Architecture and database | 345 |
| 5 MVP scope | 105 |
| 6 Implementation | 1,410 |
| 7 Testing, security, deployment | 480 |
| **Total for this track** | **3,285** |

Phase 1 alone, the only phase approved now: **450 min**.

Phase 7 split on 17 Dec 2026: **345 min can run now** against slices 1 to 3, and **135 min is parked and named** (7a-iii, 7c-ii, 7d-ii). The 480 min total in the table above is unchanged.

## Risks carried from the start

| Risk | Early signal | Guard |
|---|---|---|
| Drifting into collection work a CMO owns | any design that holds or chases a royalty | legal gate in Phase 3b, refuse in Phase 5a |
| Selling to actors who cannot pay | free trials with no conversion | B2B revenue first, actors supported by the business side |
| Extraction errors read as legal facts | a term stored with no source page | human confirm in 4c and 6e |
| Document leak | any public file link | per-document access and logs in 6d, review in 7b |
| Industry data turns out thin | few credible Nigerian sources | name the gap, do not fill it with guesses |

## Next action after this entry

Start Phase 1a to 1f, then present the report and stop for approval. Nothing else.
