# NERI Phase 5 - MVP Scope and Prioritisation

**Prepared:** 12 December 2026
**Status:** Phase 5 deliverable. Phases 1 to 4 approved. No code exists. Phase 6 is not approved.
**Backlog:** `.cursor/rules/task_neri_nollywood_earnings.md`
**Reads with:** `phase1_market_research.md`, `phase2_business_model_validation.md`, `phase3_requirements_and_journeys.md`, `phase4_architecture_and_schema.md`

---

## A correction carried into this phase

In the Phase 4 handover I said the design had 19 tables. The schema file defines **24**. The count was wrong in chat and the file is right. Phase 5 cuts from 24 and the numbers below are counted against the file, not the message.

---

## The acceptance test for this document

Phase 5 succeeds when the demo script in Section 4 can be read aloud, start to finish, with no hand-waving, and every step has a screen, a test and a refusal.

Two constraints are absolute.

1. Nothing in the MVP reads a streaming, broadcast or subscriber data source.
2. Nothing in the MVP collects, holds or distributes a royalty.

---

## Section 1 - The cut list

### 1.1 What ships

The MVP proves one sentence to one producer.

> "You can see, on one screen, what every performer on this film is owed under their signed contract, what you have actually paid, and what is left, and you can hand that to a distributor."

Everything below exists to make that sentence true in one sitting.

| Area | Ships | Why it must ship |
|---|---|---|
| Sign in | Firebase, one seeded organisation | Nothing is visible without it |
| Projects | create, list, open | The film is the container |
| Performers | create, list per project | The cast is the cast |
| Contract upload | PDF or phone photo, one version | The source of truth |
| Extraction | 15 fields, confidence, source span | The reason this is not a folder |
| Human confirmation | confirm, correct, mark vague | The legal control |
| Obligations | generated from confirmed terms | The balance needs terms |
| Part payments | record, void, recompute | The balance needs payments |
| One reminder | in-app, rate limited, visible to both | The nudge that makes it a habit |
| One report | cast payment status, exported as a file | The thing he shows a distributor |
| Audit trail | written, not viewable in the MVP | Cheap now, expensive to add later |

### 1.2 What waits

Deferred, with the reason and the trigger that brings it back.

| Area | Reason for waiting | Returns when |
|---|---|---|
| Performer portal | Highest legal risk, zero revenue, needs a DPCO consent answer | After the DPCO answer and after the first paying client |
| Agency and mandate module | Doubles the surface, and a mandate state machine is only needed by a second customer type | First agency conversation that converts |
| Licence register | Valuable but not needed to prove the sentence above | Second slice, once one producer says the report helped |
| Document grants per user | One member in the demo makes grants pointless | Second paying organisation |
| Version handling beyond v1 | The composite foreign key ships, the correction flow does not | First real contract correction |
| Notification centre | The reminder covers the demo | First client who asks for an inbox |
| Consent records | Needed for the performer portal, not for the producer flow | Same trigger as the performer portal |
| Audit viewer | The rows are written. The screen waits. | First client who asks who saw what |
| Bulk upload and bulk payment run | A demo has one film and six performers | Fifth paying client |
| Billing and plans | Phase 2 still has billing as an untested assumption | After interviews answer Section 3.6 of Phase 2 |

### 1.3 What is refused outright

Not deferred. Refused. Carried from the Phase 3 must-not list and restated here so Phase 6 cannot negotiate with it.

1. Any figure a performer is "owed" in law.
2. Any royalty computation, collection, or distribution.
3. Any advice on whether a term is enforceable, fair or lawful.
4. Any claim of rights clearance or complete chain of title.
5. Any streaming or broadcast usage display.
6. Any permanent public document link.
7. Any storage of bank details, BVN, national ID, home address or next of kin.
8. Any email whose body contains a contract term.
9. Any automatic credit or performer merge.
10. Any operation on a client's contracts without a mandate.
11. Any evidence pack presented as a legal determination.
12. Any sign-up flow that creates an organisation without a human on our side.

Item 12 is new in Phase 5 and it is deliberate. An open sign-up on a contract vault is a data-protection incident waiting for a day when nobody is watching. The first twenty organisations are provisioned by hand.

### 1.4 The table cut

24 tables in the design. 17 ship. 7 wait.

```sql
-- Ships
app_user, organisation, org_member, performer, project,
document, document_version, document_access_log,
extraction_run, extracted_field, extraction_quota, term,
obligation, payment, reminder, audit_event, export_job

-- Waits
performer_claim, document_grant, licence,
mandate, mandate_event, consent_record, notification
```

**Two notes on what was kept even though it looks optional.**

`extraction_quota` ships because Phase 2 showed extraction cost is the variable that decides the business. A demo that ignores it builds the wrong habit into the code.

`audit_event` ships because retrofitting an audit trail into a system that already has documents means re-reading every write path. It is cheap now and expensive later.

**One note on what was merged.** `notification` is dropped and `reminder` carries the in-app notice. One table, one purpose, no duplicate write.

### 1.5 The endpoint cut

44 endpoints in the design. 19 ship.

| Method | Path | Slice |
|---|---|---|
| POST | `/session/bootstrap` | 1 |
| GET | `/orgs/{orgId}` | 1 |
| GET | `/orgs/{orgId}/projects` | 2 |
| POST | `/orgs/{orgId}/projects` | 2 |
| GET | `/orgs/{orgId}/projects/{projectId}` | 2 |
| POST | `/orgs/{orgId}/performers` | 2 |
| PATCH | `/orgs/{orgId}/performers/{performerId}` | 2 |
| POST | `/orgs/{orgId}/documents` | 3 |
| POST | `/orgs/{orgId}/documents/{docId}/download-token` | 3 |
| GET | `/downloads/{token}` | 3 |
| POST | `/orgs/{orgId}/documents/{docId}/extraction` | 4 |
| GET | `/orgs/{orgId}/documents/{docId}/extraction` | 4 |
| GET | `/orgs/{orgId}/documents/{docId}/terms` | 4 |
| POST | `/orgs/{orgId}/terms/{termId}/confirm` | 4 |
| POST | `/orgs/{orgId}/terms/{termId}/correct` | 4 |
| GET | `/orgs/{orgId}/projects/{projectId}/obligations` | 5 |
| POST | `/orgs/{orgId}/obligations/{obligationId}/payments` | 5 |
| POST | `/orgs/{orgId}/obligations/{obligationId}/reminders` | 6 |
| POST | `/orgs/{orgId}/projects/{projectId}/payment-status-report` | 6 |

That is 19, which is a floor rather than a target. Three of them are one-line reads that came free with their group (`GET /orgs/{orgId}`, `PATCH performer`, `GET /terms`). Deleting them would cost more than keeping them.

---

## Section 2 - Slice plan

Six slices. Each one is demonstrable on its own. Each one carries a test that runs in CI. No slice starts before the previous one passes.

### Slice 1 - Skeleton, tenancy and the 404 rule

| | |
|---|---|
| Build | Docker Compose, MySQL, API shell, React shell, Firebase bootstrap, seeded organisation and one owner |
| Done when | Two seeded organisations exist and an authenticated user from A receives `404` for every B path |
| Test | A contract test that walks all shipped endpoints as organisation A against organisation B ids and asserts `404`, never `403`, never `200` |
| Why first | The 404 rule is the cheapest thing to get right at the start and the most expensive to retrofit |
| Est. | 120 min |

### Slice 2 - Project and cast

| | |
|---|---|
| Build | Create a project, add performers to it, list the cast |
| Done when | A film exists with six performers and the list renders |
| Test | A performer created in A is invisible from B, and a project id from B in an A route is `404` |
| Est. | 90 min |

### Slice 3 - Upload and controlled download

| | |
|---|---|
| Build | Multipart upload, mime sniff, size and page cap, sha256, storage, 60-second single-use download token |
| Done when | A phone photograph of a contract is stored and can be opened once, and the second attempt fails |
| Test | Token replay fails. Token for user A used by user B fails. Oversized file rejected with a reason. |
| Est. | 150 min |

### Slice 4 - Extraction and human confirmation

This is the slice that decides the company. Everything else is scaffolding.

| | |
|---|---|
| Build | Quota check and increment in the enqueue transaction, queue row, worker, 15-field extraction with page, span and confidence, confirmation screen, correction trail, vague state |
| Done when | A real contract produces 15 proposed fields with spans, and the user confirms 12, corrects 2 and marks 1 vague |
| Test | A field with no span cannot be confirmed. A confirmation writes the six evidence elements. A correction keeps the original. Quota over cap is `429`. Re-enqueue on the same version returns the existing run. |
| Proof against the kill criterion | Accuracy measured on the 20 collected contracts, target 80 percent usable fields |
| Est. | 210 min |

### Slice 5 - Obligations and the balance

| | |
|---|---|
| Build | Schedule generation from confirmed fee and terms, part payment, void, derived balance, the composite foreign key that binds an obligation to a contract version |
| Done when | The screen states the total recorded paid and the total outstanding for the film without anyone adding it up |
| Test | A payment against a superseded obligation is flagged, not silently reallocated. A voided payment disappears from the balance. The balance is a sum of non-voided rows, never a stored figure. |
| Est. | 180 min |

### Slice 6 - The reminder and the report

| | |
|---|---|
| Build | One in-app reminder request, rate limited, visible to both parties. Cast payment status report, generated as a file, never a link. |
| Done when | The producer shows one PDF that lists every performer, fee, recorded paid, balance and status, and it carries the disclaimer line |
| Test | A second reminder inside 72 hours is refused. The report excludes unconfirmed and vague terms. The report is a download, not a URL. |
| Est. | 120 min |

### 2.1 Revised Phase 6 estimate

Phase 6 in the task file is 1,410 minutes across nine slices. The MVP covers six of those nine and reduces two more.

| Phase 6 slice | Was | MVP |
|---|---:|---:|
| 6a Scaffold, Docker, CI, smoke | 120 | 120 |
| 6b Auth, tenancy, roles | 150 | 90 |
| 6c Performer portfolio | 150 | 90 |
| 6d Contract vault | 180 | 150 |
| 6e Extraction with confirm | 210 | 210 |
| 6f Obligation tracker | 180 | 180 |
| 6g Production workspace | 210 | 0, waits |
| 6h Reporting and exports | 120 | 120 |
| 6i Audit viewer | 90 | 0, rows only |
| **Total** | **1,410** | **960** |

**960 minutes for the MVP, leaving 450 parked.** The parked work is real work and it comes back. It is not cancelled.

---

## Section 3 - The demo script, on paper

Read this aloud. If any line needs a screen that does not exist, the MVP is wrong.

**Setting.** Tunde's office in Surulere. One laptop. His own phone. Six contracts from a film that wrapped three months ago. Twenty-five minutes on the clock.

---

**Minute 0.** He opens the browser and signs in.

> "This is your organisation. Only your people can see it. If I typed another company's address in, I would get a page not found, not their data."

**Minute 2.** He creates the film. Title, format, start date. Nine seconds.

**Minute 4.** He adds the six performers by name. He can add the phone number or skip it.

**Minute 6.** He drags one contract in. It is a photograph taken on a phone at an angle.

> "That is the worst case and it is what you actually have. Watch."

**Minute 8.** The extraction returns. Fifteen fields, each with a page number and the exact line it came from. Confidence is shown but nothing is confirmed.

> "Nothing here is a record yet. The system is proposing. You decide."

**Minute 10.** He confirms eleven, corrects two, marks one vague because the contract says "on completion" and completion is not defined.

> "That one stays vague. The software will not invent a date, because a made-up date is how you pay twice."

**Minute 12.** The schedule appears. Three instalments with dates and amounts.

**Minute 14.** He records the first instalment as paid, part of the second as paid, and nothing else.

**Minute 16.** The film screen shows the number he has never had.

> "N2,150,000 recorded paid. N850,000 outstanding. Across six performers. It adds that up, you do not."

**Minute 18.** He sends one reminder to the performer with the largest balance. It appears in the record, visible to both.

> "He will see the same line you see. Nothing hidden."

**Minute 20.** He clicks the report.

> "One page. Every performer, the fee, what is recorded paid, what is left, and the status. Plus a line saying this records your agreements and is not legal advice."

**Minute 22.** He tries to send a second reminder inside 72 hours. It is refused with a plain reason.

> "It will not let you nag. That protects you as much as him."

**Minute 24.** Tunde asks the only question that matters.

> "Can I do this for the film I am shooting now, and can I give this page to FilmOne?"

---

### 3.1 The answer to that last question

Yes to the first half. **Not yet to the second, and the demo must say so.**

The report is a record of what Tunde's own contracts say and what he recorded paying. A distributor will accept it as evidence of diligence long before anyone formally recognises it. But the product must never claim a distributor has agreed to it, because no distributor has been asked.

The honest sentence is: "This is a clean summary of your own records. Whether FilmOne accepts it is a conversation you have with FilmOne."

### 3.2 What the demo must never do, live

- Never say "owed". Say "outstanding" or "recorded".
- Never say royalty.
- Never say the platform will recover anything.
- Never say the report is a clearance.
- Never show a second organisation's data as a shortcut to impress him.

---

## Section 4 - Acceptance criteria for the MVP

| # | Criterion | Proof |
|---|---|---|
| 1 | The demo script runs in 25 minutes without a developer present | One recorded run, timed |
| 2 | Every endpoint returns `404` across tenants | CI contract test, all 19 endpoints |
| 3 | No field becomes a record without a human confirmation | Attempt to confirm a spanless field is rejected in test |
| 4 | The balance is derived, never stored | Schema review plus a test that voids a payment and asserts the change |
| 5 | No public document link exists anywhere | Token replay and cross-user token tests |
| 6 | Over-quota extraction is refused | `429` test |
| 7 | The report excludes unconfirmed and vague terms | Fixture with all five term states |
| 8 | No performer-facing path computes an entitlement | Schema check plus a response schema test |
| 9 | Nothing in the build reads a streaming, broadcast or subscriber source | Dependency and config review, recorded |
| 10 | Nothing in the build collects or distributes a royalty | Requirement trace review against the Phase 3 must-not list |

Criterion 9 and 10 are not code tests. They are written reviews with a named reviewer, because they are scope guarantees, not behaviour.

---

## Section 5 - What could make the demo fail, and the answer

| Failure | Chance | Answer |
|---|---|---|
| The photograph extracts badly | High | The 20-contract accuracy test happens in slice 4, before the demo, not during it |
| A contract has no fee at all | Medium | The screen shows "fee not stated" and the obligation is not created. That is a correct answer, not a bug. |
| Tunde brings seven performers, not six | Certain, eventually | Pagination and a page size of 100 ship in slice 2 |
| He asks about the actor's side | High | Answer honestly: the performer view is designed and deliberately not in this build, because it carries legal risk that is not yet answered |
| He asks for the film he has not shot yet | Medium | Works. Empty project, no cast, no obligations. Nothing breaks. |
| He asks to import his Excel | Low in the demo | Deferred. Note it as the first thing he will request. |

---

## Section 6 - Decision requested

Phase 6, implementation, 960 minutes for the MVP as scoped above. It starts only on owner approval.

**One gate before Phase 6, and it is not optional.** Slice 4's accuracy test needs twenty real contracts. Without them the demo is built on faith. The twenty contracts are collected in the Phase 2 ninety-day plan, week 2 and 3.

If the contracts are not available, Phase 6 can still build slices 1 to 3 and stop before slice 4. That is a legitimate sequence and it should be a deliberate choice rather than a surprise in week three.
