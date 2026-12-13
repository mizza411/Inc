# NERI Phase 3 - Product Requirements and User Journeys

**Prepared:** 12 December 2026
**Status:** Phase 3 deliverable. Phases 1 and 2 approved by the owner. No code exists. No code will be written until Phase 4 and Phase 5 are approved.
**Backlog:** `.cursor/rules/task_neri_nollywood_earnings.md`
**Reads with:** `phase1_market_research.md` and `phase2_business_model_validation.md`

---

## How to read this document

Three rules govern everything below.

1. **Every requirement traces to a Phase 1 or Phase 2 finding.** A requirement with no trace is deleted, not kept because it is nice.
2. **Every capability carries one commercial reason and one legal reason.** A capability that cannot produce both is cut.
3. **Nothing here is built.** This is the specification of what would be built, and the honest boundary of what must never be built.

### A note on the ten capabilities

Phase 3b asks for the ten proposed capabilities to be marked keep, later or cut. Those ten were listed in the original ask. They are restated in Section 3 as this agent recorded them. **If any one of them is mislabelled, say so and Section 3 changes. Nothing else in this document depends on the exact wording.**

---

## Section 1 - Personas

Four personas. Each carries what they actually do today, because the product competes with that, not with a competitor's product.

### P1 - Tunde, production company owner

| | |
|---|---|
| Runs | A company making two to four features a year, mid-tier budget |
| Team | Himself, a line producer, a production accountant, a fixer |
| Today | Cast contracts live in a Google Drive folder with inconsistent names. Payments are tracked in a spreadsheet that one person maintains. Half the contracts are scans photographed on a phone. |
| Pain that costs money | A distributor asks for proof of rights on a title and the answer takes four days. A cast balance dispute eats a week. He cannot tell, today, how much he still owes across three films. |
| Pain that costs time | About half a day a week reconciling payment messages against the spreadsheet. |
| What he will pay for | Not being embarrassed in front of a distributor, and knowing his outstanding balance without asking anyone. |
| What he will not pay for | Anything that looks like a dashboard he has to feed. |
| Legal position | He holds the contracts lawfully as a party to them. He is the data controller for his own cast records. |

### P2 - Ngozi, working actor

| | |
|---|---|
| Tier | Known, working regularly, not A-list. Books several films a year. |
| Today | Has no manager. Keeps contracts as photos in her phone gallery. Two of them she cannot find at all. Paid in two or three parts by bank transfer, with a WhatsApp message as the only confirmation. |
| Real question she cannot answer | Which films she is in, with which producer, on what terms. |
| The false hope to avoid | She believes a platform might recover money for her. Phase 1 established that section 69(2) usually means there is nothing to recover. The product must not feed that belief. |
| What she would use | A readable copy of her own contract, and a list of her films with the producer named. |
| What she will pay | Nothing. She is reached through the producer's account. |
| Legal position | She is a data subject. Her contract data arrives through the producer, so the producer's lawful basis governs, and her own consent is needed for anything beyond the producer's purpose. |

### P3 - Emeka, talent agency principal

| | |
|---|---|
| Runs | A small agency with a roster of perhaps fifteen to forty clients |
| Today | Tracks his roster in WhatsApp and a notebook. Negotiates fees on the phone. Has no record of what each client was booked for, at what fee, or whether they were paid. |
| Pain | When a client disputes a booking six months later he has nothing to show. When a producer underpays, he has no leverage document. |
| What he will pay for | A booking record per client, and something he can forward when a payment is late. |
| Legal position | He processes his clients' personal data. He needs a written mandate from each client to administer contracts on their behalf. |

### P4 - Adaeze, distributor or aggregator rights officer

| | |
|---|---|
| Runs | Rights clearance and catalogue at a distributor or aggregator |
| Today | Receives films with incomplete paperwork. Chases producers for chain-of-title. Cannot verify whether a cast member has a live claim. |
| Pain | Every incomplete file is a delay and a legal exposure on a licence she is about to sign. |
| What she would value | A producer who arrives with a clean, verifiable rights summary. |
| What she will pay | Probably nothing directly. She is the reason the producer pays. |
| Legal position | She is not a customer and holds no data in this system. She is the market pressure that makes the producer buy. |

### Persona conclusion

P1 and P3 pay. P2 benefits. P4 supplies the pressure. **Any requirement that only serves P2 is cut.** That single line removes most of the actor-platform feature set from Phase 1 and is the reason the model changed.

---

## Section 2 - User journeys

Each journey names the steps, what the system does, where it can fail, and what the system must refuse to do.

### J1 - Tunde runs a cast payroll for a new film

**Trigger.** Casting is complete and twenty-two performers are contracted.

| Step | Actor in the journey | System | Failure mode | Must refuse |
|---|---|---|---|---|
| 1 | Tunde creates a project | Project record with title, producer, start date | Duplicate project created | nothing |
| 2 | He adds a performer by name and phone | Performer record, linked to project | Same performer entered twice under different spellings | nothing |
| 3 | He uploads the contract, a phone photo or a PDF | Document stored, version 1, access limited to the project | Poor photograph, unreadable | Must not silently store an unreadable file as if it were good |
| 4 | Extraction proposes the fee, the term, the territory and the payment schedule | Each proposed field shows the source page, the exact text, and a confidence | Wrong figure read from a similar clause | Must not commit a field without human confirmation |
| 5 | Tunde confirms or corrects each field | Confirmed terms become the record. The correction is logged. | He confirms too fast | Must show which fields are still unconfirmed |
| 6 | The system builds the obligation schedule | Instalments with due dates and amounts | Contract says something vague like "on completion" | Must record it as vague rather than invent a date |
| 7 | He records a payment | Payment record, part payment supported, balance recalculated | Payment recorded against the wrong instalment | Must not allow a payment without a date and an amount |
| 8 | He exports a payment run | Per-performer summary for the film | Export contains data he should not share | Must not produce a shareable link, only a file |

**Done when.** Twenty-two performers each have a confirmed fee, a confirmed schedule, and a live balance, and Tunde can state the total outstanding on the film in one screen.

**Legal condition.** Steps 4 to 6 are record-keeping, not advice. The screen must say the terms are as extracted and confirmed, not as advised. No step may produce an opinion on whether a term is fair or enforceable.

### J2 - Ngozi looks for her contract and her film list

**Trigger.** She is told by her producer that the system holds her contract, or a friend shows her.

| Step | Actor in the journey | System | Failure mode | Must refuse |
|---|---|---|---|---|
| 1 | She receives a link or a code from the producer | A performer view scoped to her own records only | Link forwarded to someone else | Must not allow access by forwarded link alone. Requires her own verification. |
| 2 | She verifies with her phone number | Access granted to her own contracts and films | Number changed since the contract | Must offer a recovery path that does not expose other records |
| 3 | She reads her contract | The same confirmed fields Tunde sees, in plainer language | She reads a term as a promise of money | Must label each term plainly and must not translate a term into an entitlement |
| 4 | She sees her films, the producer, and her payment status | Film list with producer and status | A film she is in is missing | Must let her flag a missing credit for the producer to confirm |
| 5 | She asks a question | Message to the producer, logged | She expects legal help | Must state clearly that this is not legal advice and no money is being recovered |

**Done when.** Ngozi can answer "which films am I in, on what terms, and have I been paid" without phoning anyone.

**Legal condition.** This journey is the most dangerous in the product. The moment a screen says "you are owed ₦X" or "we will recover this", the product has crossed section 88 and made a claim it cannot support. **The performer view shows what the contract says. It never computes an entitlement.**

### J3 - Ngozi chases an unpaid balance

**Trigger.** A final instalment is three weeks late.

| Step | Actor in the journey | System | Failure mode | Must refuse |
|---|---|---|---|---|
| 1 | She opens her record | Shows the confirmed instalment, the amount, the due date, and the amount paid | Payment was made but not recorded | Must show "not recorded" rather than "not paid" |
| 2 | She requests a reminder to the producer | A logged reminder request, visible to both sides | She uses it to harass | Rate limiting, and every message visible to the producer |
| 3 | The producer records the payment or responds | Status change, logged | Producer ignores it | Must escalate only to a visible status, never to a demand |
| 4 | She exports an evidence pack | PDF of the confirmed terms, the payment record and the message history | Pack presented as a legal entitlement | Must watermark it as a record of the agreement, not a legal determination |

**Done when.** Both sides can see the same factual position, and neither can pretend the record does not exist.

**Legal condition.** Step 4 is evidence, not enforcement. The pack must carry a line stating it records what the parties agreed and what was recorded as paid, and that it is not legal advice and does not establish an amount legally owed.

### J4 - Emeka tracks his roster and a late booking payment

**Trigger.** A producer is two months late on a booking fee for two clients.

| Step | Actor in the journey | System | Failure mode | Must refuse |
|---|---|---|---|---|
| 1 | Emeka adds a client and records his mandate | Client record plus a mandate document | Mandate taken verbally and never signed | Must keep the client in a "no mandate" state that blocks contract administration |
| 2 | He records a booking | Booking with project, fee, dates, payment terms | Booking recorded without terms | Must allow it but flag it as "terms not confirmed" |
| 3 | He links the client's contract for that booking | Contract attached to the booking | Client's contract held without the client's consent | Must require the client's own consent before the client can see it |
| 4 | He sees the late balance across his roster | Roster view with per-client outstanding amounts | He sees a client's data he has no mandate for | Mandate check on every client record |
| 5 | He sends the evidence pack to the producer | Same pack as J3 step 4 | Pack sent without the client's knowledge | Must notify the client and log it |

**Done when.** Emeka can state, per client, what was booked, what was paid and what is late.

**Legal condition.** The mandate is the whole legal basis for P3. Without a signed mandate the agency may not administer that client's contracts, and the system must enforce that as a state, not a warning.

---

## Section 3 - The ten capabilities, keep, later or cut

Every line carries a commercial reason and a legal reason. Anything that could not produce both was cut outright.

| # | Capability | Verdict | Commercial reason | Legal reason |
|---|---|---|---|---|
| 1 | Performer profile and filmography | **Keep** | The film list is the smallest thing that makes the free view worth opening, and it is what the producer's cast record already contains. | Storing a credit list is low risk. It becomes personal data under NDPA, so it needs a stated purpose and retention. |
| 2 | Verified project and credit records | **Later** | Verification only has value once a distributor accepts the record, and no distributor has agreed to that yet. | A "verified" badge implies an assurance the company may not be able to stand behind. Needs a defined verification standard first. |
| 3 | Contract vault with versions | **Keep** | This is the core of the B2B sale. Without it there is no product. | Storing a contract a business already owns is lawful. Per-document access control and a download log are mandatory, not optional. |
| 4 | Contract term extraction with human confirm | **Keep, conditional** | Phase 2 showed this is the variable that decides margin, and it is also the feature that makes the vault useful rather than a folder. | Extraction produces a record of what a document says. It must never produce an interpretation. Human confirmation before a term becomes a record is the legal control. |
| 5 | Royalty and earnings dashboard | **Cut** | Phase 1 found the royalty pool is about ₦100 million a year across the whole collective. There is no revenue to display. | Section 88 reserves collective collection, and section 69(2) usually leaves the performer with no claim. A royalty dashboard would display a fiction. |
| 6 | Payment and obligation tracker | **Keep** | This is the second half of the B2B sale and the reason a producer opens the product on a Monday. | Recording what was agreed and what was paid is neutral bookkeeping between two parties. It must show "not recorded" and never "owed". |
| 7 | Streaming and broadcast usage visibility | **Cut** | Netflix, Prime and Showmax do not expose usage data. Phase 1 confirmed these are closed systems. Nothing to display. | Claiming usage visibility without a data source would mislead a performer into thinking a claim exists. |
| 8 | Licence and rights register | **Keep** | Phase 1 found a producer has no clean record of a licence to show the next distributor. That is a direct sale to P1 and the reason P4 creates pressure. | Recording a licence the producer signed is lawful. The product must not represent itself as a rights clearance or a chain-of-title opinion. |
| 9 | Analytics and market rate benchmarks | **Later** | Benchmarks need a corpus. Phase 2 found the corpus does not exist yet, and a benchmark built on a thin sample is worse than none. | Publishing rate benchmarks from a small sample risks being read as a market determination. Wait until the sample is defensible. |
| 10 | Casting and opportunity marketplace | **Cut** | It is a different business with different unit economics, and it would make the product compete with the agencies who are customers. | A marketplace holds personal data for a new purpose, which needs a fresh lawful basis and a fresh notice for every performer already on file. |

### 3.1 What the cut list means

Five kept, two later, three cut. The cut list is the more valuable document, because each cut removes a whole product surface.

The three cuts share one shape. **Each of them would require a claim the company cannot support**, either because the money is not there, the data is not available, or the law reserves it. That is a good test to keep applying.

### 3.2 The feature to law map

| Capability | Touches collection | Touches advice | Touches personal data | Legal condition attached |
|---|---|---|---|---|
| 1 Performer profile | No | No | Yes | Stated purpose, retention, performer access |
| 2 Verified records | No | No | Yes | A defined verification standard published before any badge exists |
| 3 Contract vault | No | No | Yes | Per-document access, download log, no public links, encryption at rest |
| 4 Extraction | No | No | Yes | Human confirmation before a term becomes a record, source page retained |
| 6 Obligation tracker | No | No | Yes | Neutral wording, "not recorded" not "owed" |
| 8 Licence register | No | No | Partly | No chain-of-title opinion, no clearance claim |

No kept capability touches collection or advice. That is not an accident, it is the legal gate from Phase 2 doing its job at requirement level.

---

## Section 4 - Requirements

Traced to Phase 1 or Phase 2. Identifiers are stable and are used by Phase 4 and Phase 5.

### 4.1 Contracts

| ID | Requirement | Trace | Legal condition |
|---|---|---|---|
| R-CON-01 | A project holds many documents, each with version history and an author | Phase 2, model B core | Access limited to the project's members |
| R-CON-02 | A document is stored encrypted at rest and served only through an authenticated, expiring URL | Phase 1, document leak risk | No permanent public link may ever exist |
| R-CON-03 | Every view and download is logged with user, time and document | Phase 1, risk table | Log is append only and readable by the owner |
| R-CON-04 | A document can be marked unreadable, with a reason | J1 step 3 | An unreadable file must not appear as a usable record |

### 4.2 Extraction

| ID | Requirement | Trace | Legal condition |
|---|---|---|---|
| R-EXT-01 | Extraction proposes fields with the source page and the exact text span | J1 step 4 | A field with no source span cannot be confirmed |
| R-EXT-02 | No field becomes a record without a named human confirming it | Phase 2, legal gate | The confirmation is the legal control |
| R-EXT-03 | A correction keeps the original proposal and stores who changed it and when | Phase 1, evidence quality | The correction trail is the evidence |
| R-EXT-04 | A field can be marked vague, with the contract's own words quoted | J1 step 6 | Must not invent a date or an amount from vague wording |
| R-EXT-05 | Extraction runs once per document version and the result is stored | Phase 2, section 4.4 | Re-extraction is a cost control, not a legal matter |
| R-EXT-06 | Per-company extraction volume is metered and capped | Phase 2, section 4.4 | Commercial control, stated in the contract of service |

### 4.3 Obligations and payments

| ID | Requirement | Trace | Legal condition |
|---|---|---|---|
| R-OBL-01 | An obligation carries an amount, a due date, a currency and a status | Phase 2, model B | Status vocabulary is neutral |
| R-OBL-02 | Part payments are supported and the balance is derived, never typed | J1 step 7 | The derived figure is arithmetic on recorded facts |
| R-OBL-03 | Each obligation shows what is recorded, never what is owed | J2 legal condition | The word "owed" must not appear in the interface |
| R-OBL-04 | Reminders are logged and visible to both parties | J3 step 2 | No hidden message, no anonymous demand |
| R-OBL-05 | A reminder is rate limited per obligation | J3 step 2 | Prevents the tool becoming a harassment channel |

### 4.4 Licences

| ID | Requirement | Trace | Legal condition |
|---|---|---|---|
| R-LIC-01 | A licence records licensee, territory, term, fee, and exclusivity | Phase 1, gap 4 | Records the signed terms only |
| R-LIC-02 | A licence shows an expiry state on the project | Phase 1, gap 4 | No renewal advice, only the recorded term |
| R-LIC-03 | A rights summary can be exported per film | J1 step 8, P4 | Must state it summarises recorded documents and is not a clearance opinion |

### 4.5 Performer view

| ID | Requirement | Trace | Legal condition |
|---|---|---|---|
| R-PER-01 | A performer sees only their own records | J2 | Access requires their own verification |
| R-PER-02 | A performer sees confirmed terms in plain language | J2 step 3 | Plain language must not add an entitlement |
| R-PER-03 | A performer can flag a missing credit | J2 step 4 | Goes to the producer for confirmation, never auto-added |
| R-PER-04 | The view states it is not legal advice on every relevant screen | J2 step 5 | Required, not optional copy |
| R-PER-05 | The view never displays a computed entitlement figure | J2 legal condition | **This is the hardest requirement in the document** |

### 4.6 Agency

| ID | Requirement | Trace | Legal condition |
|---|---|---|---|
| R-AGY-01 | A client record holds a mandate document and a mandate state | J4 step 1 | No mandate means no contract administration |
| R-AGY-02 | Bookings carry project, fee, dates and terms, with unconfirmed terms flagged | J4 step 2 | Flags rather than blocks |
| R-AGY-03 | Roster view shows per-client outstanding amounts for mandated clients only | J4 step 4 | Mandate enforced as a state |
| R-AGY-04 | Sending a client's evidence pack notifies the client and logs it | J4 step 5 | The client is never bypassed |

### 4.7 Evidence pack

| ID | Requirement | Trace | Legal condition |
|---|---|---|---|
| R-EVD-01 | The pack contains confirmed terms, payment records and message history | J3 step 4 | No interpretation, no conclusion |
| R-EVD-02 | The pack carries a fixed disclaimer on every page | J3 step 4 | It is a record, not a legal determination |
| R-EVD-03 | The pack is generated as a file, never a link | J1 step 8 | Prevents uncontrolled distribution |

### 4.8 Administration and audit

| ID | Requirement | Trace | Legal condition |
|---|---|---|---|
| R-AUD-01 | Every access to a document, term or payment is logged | Phase 1, leak risk | Append only |
| R-AUD-02 | An organisation owner can read the full audit log for their organisation | Phase 2, trust | Supports the NDPA access duty |
| R-NOT-01 | In-app notifications for due and late obligations | R-OBL-01 | No email body may contain contract terms |
| R-ORG-01 | Organisation isolation is enforced at the data layer, not only the interface | Phase 2, tenancy | A cross-tenant read is the worst failure in the product |

**Requirement count: 30.** Each traces to a numbered finding. None was added because it seemed useful.

---

## Section 5 - Non-functional requirements

### 5.1 Data protection, NDPA aligned

Phase 1 established the NDPA position. Controllers processing fewer than 200 data subjects at the ordinary high level are exempt from annual compliance audit returns, but they still renew registration with the Commission annually, and audit returns are filed through a licensed DPCO.
Source: https://ndpc.gov.ng/faqs

That sets a real threshold. A single production company with twenty-two cast members stays under 200. The platform, holding many companies' data, will not.

| ID | Requirement | Detail |
|---|---|---|
| N-DP-01 | A written lawful basis per data category | Performer identity and contract data rest on the producer's contract with the performer, not on consent. Consent is used only for the free performer view. **To be confirmed with a licensed DPCO before implementation.** |
| N-DP-02 | Data minimisation at intake | Phone number, name, role, fee, dates. No bank details, no BVN, no national ID, no home address, no next of kin. |
| N-DP-03 | A published privacy notice per role | Producer, agency, performer and viewer each get their own notice. |
| N-DP-04 | Subject access and correction | A performer can request their records and a correction. Response is logged. |
| N-DP-05 | Retention default of 7 years for contract and payment records | Proposed because contract and payment records outlive the production. **Retention length to be confirmed with a DPCO, not asserted here.** |
| N-DP-06 | Deletion path with a lawful exception | Records can be deleted on request except where a live obligation or a legal duty requires retention, and the exception is stated at the point of refusal. |
| N-DP-07 | Breach playbook | Named owner, 72-hour internal clock, notification route, and a written record of every decision. |
| N-DP-08 | DPCO engagement before launch | Audit return route and registration renewal confirmed before the first paying customer. |

### 5.2 Security

| ID | Requirement | Detail |
|---|---|---|
| N-SEC-01 | Encryption in transit and at rest | Documents, database, backups |
| N-SEC-02 | Authenticated, expiring document URLs | No permanent link, ever |
| N-SEC-03 | Role model of four roles | Owner, administrator, member, performer |
| N-SEC-04 | Organisation isolation proven by test, not by review | A cross-tenant read test ships with the first slice |
| N-SEC-05 | No secret in the repository | Environment only, checked in the build |
| N-SEC-06 | Rate limits on authentication and on reminder sending | Brute force and harassment |
| N-SEC-07 | Dependency review on every release | A leaked document ends the company |

### 5.3 Evidence quality, the requirement that makes the product trustworthy

A contract term is not a record until all six of these exist.

1. The document version it came from.
2. The page and the exact text span.
3. The extraction confidence.
4. The name of the human who confirmed it.
5. The timestamp of that confirmation.
6. A correction trail if it later changed.

**A field missing any one of the six is shown as unconfirmed and cannot be exported.** This single rule is the difference between a useful record and a liability.

### 5.4 Reliability and performance

| ID | Requirement | Target |
|---|---|---|
| N-PERF-01 | Contract list loads | Under 2 seconds at 500 documents per organisation |
| N-PERF-02 | Document open | Under 3 seconds at 20 MB |
| N-PERF-03 | Availability | 99.5 percent, with a stated maintenance window |
| N-PERF-04 | Backup | Nightly, encrypted, restore rehearsed before launch |
| N-PERF-05 | Audit log durability | Append only, survives a document deletion |

### 5.5 Cost controls, because Phase 2 said margin depends on them

| ID | Requirement | Detail |
|---|---|---|
| N-COST-01 | Extraction metered per organisation per month | The cap is visible in the product, not hidden in a policy |
| N-COST-02 | Extraction never re-runs on an unchanged version | Phase 2, section 4.4 |
| N-COST-03 | Storage capped per plan | Large scans are the hidden cost |
| N-COST-04 | Cost per account is measured in the pilot | Phase 2 left this blank on purpose |

---

## Section 6 - The must-not list

Written as flat refusals so no later phase can drift into them.

1. Must not compute or display an amount a performer is owed.
2. Must not collect, hold or distribute royalties on a collective basis.
3. Must not advise whether a contract term is enforceable, fair or lawful.
4. Must not claim a licence is cleared or a chain of title is complete.
5. Must not claim verification of a credit until a published standard exists.
6. Must not show streaming or broadcast usage data it does not have.
7. Must not send contract terms in an email body.
8. Must not allow a permanent public document link.
9. Must not store bank details, BVN, national ID, home address or next of kin.
10. Must not auto-add a credit a performer flags.
11. Must not operate on a client's contracts without a mandate on file.
12. Must not present an evidence pack as a legal determination.

**Rule for later phases.** Any request that requires one of these twelve to be relaxed is a different company, and it needs a new Phase 2.

---

## Section 7 - What this means for Phase 4

Four design problems are now visible and Phase 4 must answer them.

1. **Tenancy.** The organisation is the tenant, but the performer is a person who exists across organisations. A performer in three producers' films must be one person with three scoped views, or three records. This is the hardest schema question and it is not obvious.
2. **Versioning.** A contract corrected twice has three states. The obligation schedule must follow the confirmed version, and an obligation created from a superseded version must not silently persist.
3. **Mandate as a state machine.** The agency path only works if mandate is enforceable in data, not in policy.
4. **Extraction as a metered service.** The cost control has to be architectural, not a policy note on a pricing page.

## Section 8 - Open questions for the owner

Answering these changes requirements, so they are asked now and not later.

1. Does the performer view survive at all, given that it carries the highest legal risk and produces no revenue? The recommendation keeps it because it is the trust engine. Cutting it is a legitimate choice.
2. Is the agency path in scope for the first build, or does it wait? It is the data engine but it doubles the surface.
3. Does the free performer view require the performer's own consent, or does the producer's lawful basis cover it? This needs a DPCO answer before build.
4. Is the services desk staffed by the owner, an agent, or a hire? Phase 2 assumed it can be run at three clients but left the staffing blank.

## Section 9 - Decision requested

Phase 4, technical architecture and database design, 345 minutes. It starts only on owner approval of this document.

Phase 4 answers the four design problems above. Nothing gets built in Phase 4 either.
