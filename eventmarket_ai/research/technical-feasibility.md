# P6a - Technical feasibility and cost

Purpose: establish what would have to be built, what it would cost, and what can be avoided entirely.

The order matters. The commercial case comes first, and it says the first version should have almost no software in it. This chapter therefore spends most of its length on what **not** to build.

---

## 1. The core finding

**Nothing in the recommended model requires custom software to start.**

The model is: sign a venue, count the audience, sell a sponsor slot, measure redemptions, split the fee. That is a spreadsheet, a QR code from a free generator, a WhatsApp number and a printed sheet at a door.

The software becomes necessary at roughly the twentieth event, when manual counting breaks. Building it before then spends money to remove a bottleneck that does not exist yet.

This is not a cost-saving argument. It is a sequencing argument. Every requirement below is real, and every one of them gets cheaper to design once ten events have shown what actually matters.

---

## 2. What the product would eventually be

If the experiment succeeds, the product has four parts.

| Part | What it does | Build effort |
|---|---|---|
| **Scan endpoint** | A QR code that opens a page in the phone browser, records a consented scan, and shows an offer | Small |
| **Campaign console** | Create an offer, choose a venue and date, see scans and redemptions | Small to medium |
| **Venue account** | A venue sees its own audience counts and its share of fees | Small |
| **Reporting** | Aggregated audience and redemption reports, exportable as a PDF | Small |

That is a deliberately small product. It is four screens and a database. It does not need machine learning, despite the name.

### What it does not need

- No mobile app. Attendees use a browser. A native app at 45.5 per cent internet penetration would be a self-inflicted wound.
- No machine learning. "AI" in the name is marketing. Matching a local restaurant to a venue in the same district is a lookup table, not a model.
- No real-time bidding. There is no advertiser demand to bid against.
- No microservices. A single server runs this.
- No Kubernetes, no message queue, no event streaming.

**Every one of those would be a way to spend money without learning anything.**

---

## 3. Architecture, if it is built

### 3.1 Stack

| Layer | Choice | Why |
|---|---|---|
| Server | One small VPS, Hetzner CPX22 class | About €16.99 a month, 4 GB RAM, 80 GB NVMe, 20 TB traffic included |
| Language and framework | Python with FastAPI, or Django | Fastest path to a small CRUD app. Django gives admin, auth and migrations for free, which matters for a one-person team |
| Database | PostgreSQL | Boring, reliable, already on the server |
| Front end | Server-rendered HTML with a little JavaScript | No build step, no framework upgrade treadmill, works on weak phones |
| QR generation | A library, or a free static generator in the pilot | QR is a solved problem |
| Payments | Paystack | Published Nigeria pricing, local channels at 1.5 per cent plus ₦100, capped |
| Messaging | WhatsApp Business Platform | Per-message cost, so it must be metered and capped |
| Hosting region | EU | Cheaper and simpler. Cross-border transfer rules apply (see `regulatory-and-privacy.md`) |

### 3.2 Why Django over FastAPI here

The team is one person. Django provides an admin interface, authentication, migrations and a permission system out of the box. That removes perhaps three weeks of work and, more importantly, removes the temptation to write a custom admin that then becomes a security liability.

### 3.3 The scan flow

```
Attendee                Platform                 Venue            Sponsor
   |                       |                       |                 |
   |-- scan QR ----------->|                       |                 |
   |                       |-- record scan ------->|                 |
   |<-- offer page --------|                       |                 |
   |-- optional consent -->|                       |                 |
   |                       |-- voucher code ------>|                 |
   |                       |                       |-- redeem ------>|
   |                       |<-- redemption count --|                 |
```

Three design rules in that flow:

1. **No account creation.** The attendee sees the offer immediately. Consent is asked for afterwards, separately, and only if they want to hear more.
2. **No personal data needed to count a scan.** A random token is enough. The count is the product, not the identity.
3. **The voucher code is the attribution.** A short code redeemed at a counter is a working measurement system and costs nothing.

### 3.4 Offline behaviour

Venues have unreliable power and unreliable connectivity. Two requirements follow:

- The offer page must be cached and must render without a network call after first load.
- The redemption record must survive a network failure. A printed code and a manual tally is acceptable for the pilot. A queued local write with sync is the eventual answer.

SecVite already claims offline-capable check-in, which confirms the requirement is real rather than imagined.

---

## 4. Build cost, if it is built

### 4.1 Development

| Slice | Estimate | Note |
|---|---|---|
| Scan endpoint and offer page | 3 to 5 days | Simple |
| Campaign console | 5 to 8 days | CRUD plus reporting |
| Venue account and revenue share view | 4 to 6 days | CRUD |
| Reporting and PDF export | 3 to 4 days | Templating |
| Payment and payout handling | 4 to 6 days | Paystack split settlement needs care |
| Consent capture and audit trail | 3 to 5 days | Required, not optional |
| Deployment, backups, monitoring | 2 to 3 days | Must not be skipped |
| **Total** | **24 to 37 working days** | About 5 to 8 weeks for one person |

At a chosen ₦80,000 a day of opportunity cost, that is **₦1.9m to ₦3.0m** of value spent. In cash terms, if contracted out at Nigerian freelance rates, similar or higher.

### 4.2 Running cost

| Line | Monthly |
|---|---|
| VPS | ₦30,000 |
| Domain, TLS, email | ₦10,000 |
| Backups | ₦5,000 |
| Monitoring | ₦5,000 |
| **Total** | **about ₦50,000** |

Hosting is not the constraint. One venue's sponsorship fee covers three years of it.

### 4.3 The cost that is easy to miss

**Compliance and consent engineering is a permanent operating cost, not a one-off build.** Consent records must be retained, exports must be honoured, and the audit return is filed annually. That is a small amount of work every month forever, and it is the price of holding attendee data at all.

Which raises the obvious design choice: **collect as little as possible.** A scan count with no identity has almost no compliance burden. A named attendee list with contact details has a large one. The commercial value of the second over the first is smaller than the compliance cost of it.

---

## 5. What to build, in order, and what to never build

### Build order, if the experiment succeeds

1. **A static offer page and a free QR code.** Day 1. No server.
2. **A spreadsheet.** Count scans by hand, count redemptions by hand.
3. **A simple scan counter.** The first real code. Records a token and a timestamp.
4. **A campaign record.** Which offer, which venue, which dates.
5. **A venue report.** One page, generated from the above.
6. **Payment splitting.** Only when the venue share becomes a monthly argument.
7. **Consent capture and export.** Before the first marketing message, not after.
8. **Vendor subscriptions.** Only when a vendor asks to pay.

### Never build

- A native mobile app for attendees.
- A machine learning model of any kind.
- A bidding system.
- A recommendation engine.
- A chat interface.
- An analytics dashboard nobody opens.
- A multi-tenant admin panel before there are tenants.

### Human approval points

Automation is allowed where a mistake is cheap and reversible. Human approval is required where a mistake reaches an advertiser or an attendee.

| Action | Automation | Approval |
|---|---|---|
| Counting a scan | Automatic | None |
| Generating a voucher code | Automatic | None |
| Sending an offer to an attendee | Automatic only after consent is verified | First send reviewed by a human |
| Sending a marketing message | Never automatic | Human approval every time until the pattern is proven |
| Publishing a sponsor report | Draft automatic | Human review before it leaves |
| Paying a venue share | Calculation automatic | Human approval on every payment |
| Deleting attendee data | Automatic on request | Logged |

**The rule: anything that reaches a third party gets a human in front of it until it has been right twenty times in a row.**

---

## 6. Open-source components worth using

All of these are mature and have permissive licences. Each replaces something that would otherwise be written from scratch.

| Need | Component | Licence note |
|---|---|---|
| Web framework and admin | Django | BSD. Permissive, commercial use fine |
| API layer | Django REST Framework, or FastAPI | BSD and MIT |
| Database | PostgreSQL | PostgreSQL licence, permissive |
| QR generation | qrcode (Python) | BSD |
| PDF reports | WeasyPrint, or ReportLab | BSD |
| Task scheduling | cron, or Celery with Redis only if needed | Avoid Celery until there is a reason |
| Monitoring | Uptime Kuma | MIT |
| Backups | pg_dump plus restic | BSD and BSD |

**No copyleft risk in this list.** Nothing here forces the product to be open sourced. If a GPL component were added later, that constraint would need to be noted, because sharing the result would then force the same licence.

---

## 7. Technical risks

| Risk | Likelihood | Effect | Mitigation |
|---|---|---|---|
| Poor venue connectivity breaks the scan flow | High | Attendees see a blank page | Cached offer page, offline fallback, printed backup |
| QR codes get damaged or defaced | High | Lost scans | Multiple codes per venue, laminated, replaced at each event |
| Attendees do not scan at all | **High** | No data, no proof | This is the biggest technical risk and it is behavioural, not technical. Test it with a free prize before building anything |
| WhatsApp message costs exceed the fee | Medium | Campaign loses money | Meter and cap per campaign. Price messaging into the sponsor fee |
| Paystack split settlement is more complex than expected | Medium | Manual reconciliation | Read the merchant rules first. Do not design around an assumption |
| Cross-border hosting triggers a transfer requirement | Medium | Compliance delay | Host in Nigeria, or file a transfer instrument. See `regulatory-and-privacy.md` |
| One-person bus factor | High | Everything stops | Documentation and boring technology, not a second engineer |

**The scan-rate risk is the one that decides whether this product exists.** If 2,000 people walk past a code and twelve scan it, there is no audience product. That number must be measured before a single line of code is written, and it takes one afternoon.

---

## 8. What the technical assessment concludes

1. The recommended model needs no software to start.
2. The eventual product is small: four screens and a database, 5 to 8 weeks for one person.
3. Running cost is about ₦50,000 a month, which is not a constraint.
4. Django with PostgreSQL on one small server is the correct stack for a one-person team.
5. Hosting and infrastructure are solved problems. The unsolved problem is whether people will scan.
6. Collecting no personal data removes most of the compliance burden and most of the liability. That is a technical decision with a commercial payoff.
7. The most important technical test costs nothing: put a QR code at a door and count.
