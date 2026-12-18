# Phase 7c-i - Data protection review (slices 1 to 3)

**Pass date:** 18 December 2026
**Scope:** the shipped surface of Phase 6 slices 1 to 3. The MySQL schema in `api/migrations/001_init.sql`, every route and repository in `api/src`, the local storage adapter, the audit writer, the config, and the web API client. Read against Phase 3 section 5.1 (NDPA aligned) and Phase 4 section 3.11 (sensitive fields and retention).
**Out of scope:** extraction, obligations and reporting (slices 4 to 6 not built), the performer portal (not built), deployment and backups (7d), a DPIA, and any legal opinion.
**Method:** read all files in `api/src`, the migration, `.env.example`, the web `api.js`, and the Phase 3 and Phase 4 data protection sections. Ran `npm test` once to confirm the code under review is the tested code (64 pass, 0 fail). No product code was changed in this pass.
**Fix note (18 December 2026):** D-01 was fixed in a follow-up slice after this review, and D-03 (document soft-delete), D-08, D-09, and D-10 were addressed in a second follow-up on 18 December 2026. See the D-01 heading, the individual findings, and section 12. The other findings remain open and are blocked on or deferred to 7c-ii.
**Nature of this document:** a written review by the agent. It is not legal advice, not a DPIA, and not a DPCO opinion. Every retention length below is a proposal, not a legal requirement.

---

## 1. Position in one page

- The **organisation** is the controller for its cast, project and contract records. The **platform** is the processor for those records.
- The **platform** is the controller for account identity (Firebase uid, email, display name), session metadata, download tokens, the document access log and the audit log.
- A **performer** is a data subject, not a user. The performer portal is not built, so no performer can log in and no performer has a route.
- Nine tables are stored. At the time of this review the contract, licence, mandate and evidence bytes were stored as plain files under `storage/org/<orgId>/doc/<docId>/<versionId>.bin`. D-01 was fixed on 18 December 2026, so those files are now AES-256-GCM envelopes and MySQL tablespaces are encrypted with `keyring_file` when the keyring is active.
- The never-collected list holds. No bank detail, BVN, national ID, home address, next of kin, raw phone number, password, card number, or public document link is stored anywhere in slices 1 to 3.
- Retention is a **proposal with no enforcement**. There is no pruning job, no TTL, and no deletion route. `document.deleted_at` exists and is never written. Today the effective retention is indefinite.
- This split is a working position carried from Phase 3, not a legal determination. 7c-ii is where a licensed DPCO confirms it.

---

## 2. Who is the controller

| Data | Controller | Processor | Basis for this position |
|---|---|---|---|
| Cast identity, role notes, cast links, project records, contract and licence bytes | The organisation | The platform | Phase 3 section 5.1 and Phase 4 section 3.11. The producer already holds the contracts as a party to them. |
| Account identity (Firebase uid, email, display name) | The platform | Google Firebase Auth for sign-in | The platform decides why an account exists and what it holds. |
| Session metadata (`last_seen_at`) | The platform | n/a | Operational security. |
| Download tokens, document access log, audit log, `ip_hash` | The platform | n/a | Security evidence for the platform and for the organisation. |
| Agency work on a client's contracts | The client organisation | The agency, then the platform | Phase 3 says the agency needs a written mandate from each client. No mandate table exists in slices 1 to 3. |

Two limits on this table. First, an agency that uploads a client's contracts without a written mandate is processing without a lawful basis. Phase 3 already names this, and the shipped code cannot detect it because there is no mandate record. Second, a sole trader's organisation name can be personal data. That is not a reason to treat the whole organisation row as personal data, but the privacy notice should say it.

---

## 3. Data inventory

Every stored field, who controls it, who can read it through the shipped API, and the retention proposal. The retention column is a design proposal, not a legal requirement, and none of it is enforced by code today (see section 6).

| Field or store | What it holds | Class | Controller | Who can read it through the API | Retention (proposal, not law) |
|---|---|---|---|---|---|
| `app_user.firebase_uid` | Firebase sign-in subject | Identity | Platform | Server only, never returned | Life of account, then 30 days |
| `app_user.email` | Sign-in email | Contact | Platform | The signed-in user only, on `GET /v1/me` | Life of account, then 30 days |
| `app_user.display_name` | Account name | Identity | Platform | The signed-in user, and the bootstrap response | Life of account, then 30 days |
| `app_user.phone_hash`, `phone_last4` | Columns exist, no route writes them | Contact | Platform | Never returned | Not set. Remove or define before use |
| `app_user.status`, `last_seen_at` | Account state, last bootstrap | Account metadata | Platform | Status gates access and is not returned | Life of account |
| `organisation.name`, `org_type`, `status` | Tenant identity | Organisation, personal only if a sole trader name | Organisation | Any active member | Life of organisation, then 30 days |
| `org_member.role`, `status`, `invited_by`, `joined_at` | Membership and access | Identity and access | Organisation | The member sees their own role, the organisation sees membership | Life of membership plus the audit window |
| `performer.display_name` | Cast name | Personal data | Organisation | Any member of that organisation | 7 years with the contract record |
| `performer.phone_hash`, `phone_last4` | Peppered hash and last four digits | Contact | Organisation | Stored, never returned by any endpoint | Life of the performer row |
| `performer.role_note` | Free text role note | Personal data | Organisation | Any member | 7 years |
| `performer.status` | Active or archived | Record state | Organisation | Any member | 7 years |
| `project.title`, `format`, `start_date`, `status` | Production metadata | Commercial, can identify a person indirectly | Organisation | Any member | 7 years |
| `project_performer.role_name`, `added_by`, `added_at` | Cast link | Personal data | Organisation | Any member | 7 years |
| `document` metadata | Doc type, status, page count, unreadable reason, creator, timestamps | Commercial and record metadata | Organisation | Any member | 7 years, then 30 days after a deletion request |
| `document_version` metadata | Mime, byte size, sha256, page count, storage key | File metadata | Organisation | Any member, except sha256 and storage key, which no endpoint returns | 7 years |
| Contract bytes under `storage/` | The contract, licence, mandate or evidence file | Contract content, may include third-party and special category data | Organisation | Only the requesting user, through a single-use token | 7 years, then 30 days after a deletion request |
| `document_access_log` | Who viewed or downloaded, `ip_hash`, `ua_hash` | Security evidence | Platform | No endpoint exposes it | 24 months |
| `audit_event` | Actor, action, entity, before and after hashes, `ip_hash` | Security evidence | Platform | No endpoint exposes it | 24 months |
| `download_token` | Token hash, user, document, version, expiry, used time | Security evidence | Platform | Server only | Purge 24 hours after use or expiry |

Field notes that matter for a privacy notice:

- The raw phone number never reaches MySQL. `performers.routes.js:41-46` keeps `hmacHex(pepper, digits)` and the last four digits. The hash and the last four are not returned by `present()`.
- `document_version.sha256` is selected by `documents.repo.js:getScoped` but is not copied into `presentDocument()`. The hash is not exposed.
- `app_user.email` is returned only to the signed-in user. No organisation route returns another user's email.
- `audit_event` and `document_access_log` have no read route in slices 1 to 3. Phase 6 slice 9 plans an audit viewer.
- The dev identity header (`X-Dev-User`) means any local page can act as any uid while `AUTH_MODE=dev`. Local dev data must be treated as test data, never real cast data. F-01 is fixed, so dev mode cannot boot outside `NODE_ENV=development`.

---

## 4. Who sees what

| Role | Reads | Writes |
|---|---|---|
| Platform operator with database access | Everything | Everything, by hand. Not a product role and not audited |
| Organisation owner | All data in that organisation | Projects, performers, documents |
| Organisation admin | All data in that organisation | Projects, performers, documents |
| Organisation member | All data in that organisation | Performers, documents, own download tokens. Cannot create a project or rename a performer |
| Performer | Nothing. No login, no route | Nothing |
| Another organisation | 404 on every org-scoped route, proven by the tenancy contract test | 404 |
| Anonymous | `/healthz` only | None |

The 404-not-403 rule is a data protection control, not only a security one. A 403 on a foreign organisation id would confirm that the organisation exists. The contract test proves 404 on all 12 org-scoped routes.

---

## 5. What is never collected

Each line is checked against the migration and the routes, not assumed.

| Not collected | Proof |
|---|---|
| Bank account, BVN, national ID, home address, next of kin | No such column in `001_init.sql` and no route accepts them. Phase 3 N-DP-02 and Phase 5 refusal list. |
| Raw phone number | `performers.routes.js:41-46` hashes and keeps the last four digits only. |
| Password | Firebase holds the credential. The API never sees one. |
| Card or payment detail | No payment provider is wired in slices 1 to 3. |
| Contract terms in an email body | No email sending exists in slices 1 to 3. |
| Public or permanent document link | Only `POST .../download-token` and `GET /v1/downloads/:token`, 60 seconds, single use, bound to one user, one document and one version. |
| Performer login or performer account | No performer table link to `app_user`. The portal is not built. |
| Analytics or tracking identifiers | No analytics package, no cookie, no fingerprint. The only client storage is `neri.devIdentity` in `localStorage`, which is the dev uid, not a tracker. |

---

## 6. Retention, stated as a proposal

The per-field proposals sit in section 3. This section is about enforcement, because a proposal that nothing enforces is not a retention policy.

- There is no scheduled job, no TTL, no partition drop, and no pruning query anywhere in `api/src`.
- `document.deleted_at` exists and is read by `getScoped`, `listByOrg` and `countByOrg`, but no route ever sets it. There is no delete route for a document, a performer, a user or an organisation.
- `download_token` rows are marked used but never purged. Expired rows stay.
- `document_access_log` and `audit_event` grow without limit.
- The local storage adapter never removes a version file except when a transaction fails during upload (`documents.routes.js:112-115`).

So the honest position today is: **personal data is kept indefinitely, and the numbers in section 3 are design intent.** That must be said in the demo script and in any privacy notice, or the notice would be false.

For the local demo the proposal is to keep the data and say plainly that retention is not enforced yet. For a hosted pilot the proposal is to build the pruning job and the deletion route first, then publish the notice with the DPCO-confirmed lengths.

---

## 7. Duties that are not built yet

| Duty | State in slices 1 to 3 | Gap |
|---|---|---|
| Written lawful basis per data category | Phase 3 N-DP-01 is written. No code records a basis or a consent | No consent or basis record |
| Privacy notice per role | None | No notice page or text in the web shell |
| Subject access | The organisation can read performer data. The performer cannot | No performer route and no request log |
| Correction | An owner or admin can patch display name and role note | No correction trail beyond `audit_event` |
| Deletion | No route. `deleted_at` is unused | No deletion path |
| Portability or export | None | Phase 6 slice 8 plans CSV and PDF |
| Consent withdrawal | None | No consent record to withdraw |
| Breach playbook | None | No file, no named owner, no 72-hour clock owner |
| DPIA | None | Not written |
| Registration and annual return | Not started | 7c-ii |
| Cross-border transfer | Firebase Auth is a Google service, so account identity leaves Nigeria | No transfer basis recorded |
| Encryption at rest | Local file bytes are AES-256-GCM envelopes and MySQL tablespaces encrypt with `keyring_file` (D-01 fixed 18 Dec 2026) | N-SEC-01 still has no TLS in transit and no backup job, so the full requirement is not met |

---

## 8. Findings

**1 High, 5 Medium, 4 Low, 1 Informational when the review was written.** None was fixed in the review pass itself, because 7c-i is review and write-up only. D-01 was fixed in a follow-up on 18 December 2026, and a second follow-up on 18 December 2026 fixed D-09 and D-10, documented D-08, and added the document soft-delete for D-03. 7 findings remain open (D-02, the user and organisation soft-delete part of D-03, D-04, D-05, D-06, D-07, and D-11), all blocked on or deferred to 7c-ii.

### D-01 (High) - Contract bytes and the database are stored unencrypted at rest (fixed 18 Dec 2026)

- **Evidence:** `api/src/lib/storage.js:26-31` writes the uploaded buffer with `fsp.writeFile` to a plain file under `storage/`. MySQL runs with its default storage, no tablespace encryption is configured, and `.env.example` sets no encryption option.
- **Risk:** Phase 3 N-SEC-01 requires encryption at rest for documents, database and backups. Anyone with read access to the disk or a stolen laptop gets the contracts in clear. That is the leak the product exists to prevent.
- **Recommendation:** before any hosted deployment, encrypt the storage adapter (or use a disk with encryption at rest), enable MySQL encryption, and record the choice in 7d-i. For the local demo, accept the risk and say so. Do not describe the vault as encrypted at rest until this is fixed.
- **Fix (18 Dec 2026):** `api/src/lib/storage.js` encrypts every uploaded buffer with AES-256-GCM (`NERIENC1` envelope: magic, 12-byte IV, 16-byte tag, ciphertext) and binds the storage key as additional authenticated data, so a moved or tampered file fails to decrypt. `STORAGE_ENCRYPTION_KEY` is required when `NODE_ENV=production` (fail-closed in `api/src/config.js`), a dev-only fixed key is used otherwise, and `api/src/modules/documents/documents.routes.js` decrypts before sending headers so a bad envelope is a clean 500. `api/scripts/encrypt-storage.js` migrates legacy plaintext files in place. MySQL tablespace encryption is enabled by `keyring_file` in `api/docker-compose.yml` with `--default_table_encryption=ON`, and `api/scripts/encrypt-db.js` refuses to run without an active keyring, alters remaining tables, and verifies them. Verified on a throwaway MySQL 8.0.39 on port 3308 with keyring_file active: migrations under `default_table_encryption=ON` left 12 of 12 tables encrypted, and on a second schema with the default OFF `encrypt-db.js` altered 12 tables and verified 12, then reran as 0 altered and 12 already encrypted. Against the plain port 3307 server it refused with exit 1. `npm test` passes 79 of 79. Limits still open: the local keyring file sits beside the dev data volume, production needs an external key manager or host disk encryption, TLS in transit is not built, and backups have no job or encryption yet. So D-01 is fixed for local file bytes and MySQL tablespaces, while N-SEC-01 as a whole is not yet met.

### D-02 (Medium) - Retention is a proposal with no enforcement

- **Evidence:** no pruning job, no TTL, no scheduled delete. `document.deleted_at` is never written. `download_token` rows are never purged.
- **Risk:** a published retention length would be false. Personal data outlives every stated period.
- **Recommendation:** build the pruning job and the deletion route before publishing a notice. Until then, the demo script and the notice say retention is not enforced.

### D-03 (Medium) - No deletion route for a performer, document, user or organisation

- **Evidence:** no `DELETE` route in any module. `document.deleted_at` exists but nothing sets it.
- **Risk:** a data subject cannot exercise deletion, and the platform cannot honour an organisation closure.
- **Recommendation:** add a soft-delete route with an audit event, then a hard-delete job after the confirmed retention period. Keep the lawful-exception sentence from N-DP-06 at the point of refusal.
- **Partial fix (18 Dec 2026):** `api/src/modules/documents/documents.repo.js` adds `softDelete`, and `api/src/modules/documents/documents.routes.js` adds `DELETE /v1/orgs/:orgId/documents/:docId` guarded by `owner` or `admin`. It sets `deleted_at`, writes a `document.delete` audit event, and writes a `delete` access log row with `ip_hash` and `ua_hash`. A deleted document leaves every read path because `getScoped`, `listByOrg`, and `countByOrg` already filter `deleted_at IS NULL`. A performer already has soft delete through the existing `archived` status. Still open: a soft-delete route for a user (`app_user.status = 'deleted'`) and for an organisation (`organisation.status = 'closed'`), which need a membership and closure design. Covered by `api/tests/dataProtection.test.js` (owner delete, member 403, cross-org 404) and the tenancy and no-credential route lists.

### D-04 (Medium) - No privacy notice in the web shell

- **Evidence:** no notice page, no consent text, and no privacy link in `web/src`.
- **Risk:** account holders and performers are not told what is collected, why, for how long, or who to contact.
- **Recommendation:** one notice per role (producer, agency, performer, viewer), with the retention numbers only after 7c-ii.

### D-05 (Medium) - A performer has no way to see or correct their own record

- **Evidence:** every route requires `app_user`, and no performer is an `app_user`. The cast list is readable only by organisation members.
- **Risk:** subject access and correction depend on the organisation doing it by hand. There is no request log, so the platform cannot prove it responded.
- **Recommendation:** a request log first (who asked, when, what was done), then the performer portal after the DPCO answer.

### D-06 (Medium) - Cross-border transfer to Firebase Auth is not assessed

- **Evidence:** `api/src/auth/identify.js:7-8` verifies tokens against Google's JWKS endpoint. Account identity is held by Google Firebase. The web sign-in is not wired yet, so the demo runs on dev identity, but the firebase path is the production path.
- **Risk:** account identity leaves Nigeria with no recorded transfer basis.
- **Recommendation:** put the transfer basis and the Google data location in the 7c-ii question list and in the notice.

### D-07 (Low) - No consent record table

- **Evidence:** no `consent_record` table in the migration. Phase 4 section 3.11 lists one, and slices 1 to 3 do not include it.
- **Risk:** the free performer view cannot prove consent when it is built.
- **Recommendation:** add the table with the portal, not before. Do not claim consent today.

### D-08 (Low) - The dev fallback pepper makes dev and test phone hashes weak

- **Evidence:** `api/src/config.js:75` sets `dev-only-pepper-not-for-production` when no pepper is set. Production refuses to boot without a pepper (`config.js:69-73`).
- **Risk:** a phone hash made in dev is reversible by brute force. That is acceptable only if dev holds no real cast data.
- **Recommendation:** keep the production guard, and state in the README that dev and test databases must not hold real cast phone numbers.
- **Closed (18 Dec 2026):** the README now states plainly that dev and test databases must not hold real cast phone numbers, because the dev fallback pepper and key are fixed in source.

### D-09 (Low) - `ua_hash` is never populated

- **Evidence:** `documents.repo.js:132-149` accepts `uaHash`, and no caller passes it. Every `document_access_log` row has `ua_hash = NULL`.
- **Risk:** the access log cannot distinguish devices, so the security evidence is weaker than the schema suggests.
- **Recommendation:** pass a hashed user agent from the route, or remove the column. Do not leave a column that implies evidence it does not hold.
- **Fixed (18 Dec 2026):** `documents.routes.js` adds `hashUa(req)` (a sha256 of the `User-Agent` header) and passes it to `logAccess` on upload (`grant`), download, and delete. The raw user agent is never stored. Covered by `api/tests/dataProtection.test.js`.

### D-10 (Low) - No subject request log and no breach log

- **Evidence:** no table or file records an access, correction or deletion request, and no breach record exists.
- **Risk:** the platform cannot show that it answered a request, or that it handled a breach inside the 72-hour clock.
- **Recommendation:** one small request log table and one breach log file, with a named owner. The owner is a person, not a role name in a document.
- **Fixed (18 Dec 2026):** `api/migrations/003_subject_request_log.sql` adds the `subject_request_log` table, `api/src/modules/subjectRequests/subjectRequests.repo.js` adds `logRequest` and `listRequests`, and `api/scripts/request-log.js` (`npm run request-log -- add ... | list`) records a request received by an operator. `neri_nollywood_earnings/ops/breach_log.md` is the committed template with the record format, and `ops/.gitignore` keeps the real local breach log out of git. The breach log owner name is a placeholder the owner must fill with a person's name, not a role. Covered by `api/tests/dataProtection.test.js`.

### D-11 (Informational) - No DPIA, no NDPA registration and no annual return

- **Evidence:** none of the three exists in the repo.
- **Risk:** Phase 3 N-DP-08 and Phase 1 both put registration and the annual return before the first paying customer.
- **Recommendation:** 7c-ii. Do not launch to a paying customer before the DPCO answers.

---

## 9. What 7c-ii must ask a licensed DPCO

1. Retention lengths for contract bytes, payment records, audit events, access logs and download tokens.
2. Whether the controller and processor split in section 2 is right, and whether the platform is a controller for account and security data.
3. The lawful basis for performer identity and contract data, and for the free performer view.
4. Whether the platform must register as a data controller of major importance, and the annual return route.
5. The cross-border transfer basis for Firebase Auth.
6. Whether a DPIA is required before launch.
7. The breach notification route and who owns the 72-hour clock.
8. Whether performer consent is needed for the free view, and how withdrawal works.
9. Whether the 24-month audit and access log window is acceptable.
10. Whether contract bytes may stay unencrypted on a local disk during a pilot. (Moot for this build: D-01 was answered by encrypting storage and MySQL on 18 Dec 2026, not by a DPCO.)

---

## 10. What this review did not do

- It did not write a DPIA.
- It did not review Google Firebase as a vendor.
- It did not check the host operating system, the disk, or MySQL encryption settings beyond reading the config.
- It did not re-open `https://ndpc.gov.ng/faqs` this pass. The NDPA position in section 1 comes from the Phase 1 and Phase 3 records, which cite that page.
- It did not test deletion, because no deletion exists.
- It did not review slices 4 to 6, which are not built.
- It did not change any code, test, or schema.

---

## 11. Done when

The review names the controller, every stored field and who can read it, the never-collected list with proof, and retention marked as a proposal rather than a legal requirement. This document does all four. 7c-ii remains parked until a licensed DPCO answers section 9.

---

## 12. Follow-up fix record

**D-01 fixed on 18 December 2026.** Contract bytes are encrypted at rest as AES-256-GCM envelopes in the local storage adapter, with the storage key bound as authenticated data. `STORAGE_ENCRYPTION_KEY` is required in production. Legacy plaintext files are migrated with `npm run encrypt-storage`. MySQL tablespace encryption is enabled via `keyring_file` in compose and `npm run encrypt-db`, verified live on a keyring-enabled MySQL 8.0.39 instance. `npm test` passes 79 of 79. This does not change the retention position in section 6, does not add a deletion route, and does not yet cover TLS in transit or encrypted backups.
