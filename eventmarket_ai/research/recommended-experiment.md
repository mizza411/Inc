# P7b - Minimum viable commercial experiment

Purpose: define the smallest test that changes the decision. Not a product test. A commercial test.

---

## 1. What this experiment is for

The research says two things decide whether EventMarket AI is a business:

1. **Will a local business pay a fixed fee for a measured venue audience?**
2. **Will attendees scan a code and redeem an offer at a rate that makes the sponsor buy again?**

Neither question needs software. Neither question can be answered from a desk. Both can be answered in about three weeks for under ₦150,000.

**Everything else in this pack is context. This is the test.**

---

## 2. The hypotheses

| # | Hypothesis | Decision weight |
|---|---|---|
| **H1** | A venue operator will let a third party count its audience and share the count | Gate. No supply, no business |
| **H2** | A local business will pay at least ₦100,000 for a measured sponsorship of one venue across one quarter | **Decisive** |
| **H3** | At least 5 per cent of attendees will scan a QR code placed at the venue | **Decisive** |
| **H4** | At least 5 per cent of scanners will redeem the offer | **Decisive for repeat revenue** |
| **H5** | At least one sponsor will ask to run again before the campaign ends | Strongest single signal |

H2 and H3 are the two 20-score risks from `risks-and-assumptions.md`. H4 is the 16-score risk. H5 is the difference between a one-off sale and a business.

---

## 3. The design

### Shape

**One venue. One quarter. Three sponsors. Manual throughout. No software.**

### Why one venue

Because the unit of this business is a venue, not an event. One venue answers every question at the smallest possible cost. Two venues doubles the work without doubling the learning.

### Why Abuja first

- Lower traffic cost per visit than Lagos.
- Corporate and institutional events with higher-value sponsors.
- Smaller venue list, so the first conversation is easier to reach.
- If it works in Abuja, the Lagos version is a repeat with more volume.

Abuja first does not mean Lagos is excluded. It means Lagos is week 5 and beyond.

### What the venue gets, free

This is the offer that gets the meeting.

- A measured attendance count for the quarter, aggregated, with no personal data.
- A one-page audience report they can show a sponsor.
- Offer design help for their events.
- 40 per cent of every sponsorship fee sold.

**The venue pays nothing and gains a number they currently guess at.** That is a strong opening.

### What the sponsor gets

- Their offer shown to attendees at a named venue across a named quarter.
- A scan count and a redemption count.
- A one-page result report within seven days of the last event.

**Sold as a fixed fee, not a CPM.** A local business understands "₦100,000 to reach this venue's next three events and here is the count afterwards". It does not understand impressions.

### What the attendee gets

- A free offer with no account, no app and no form.
- One optional question afterwards about hearing more.

**Nothing else. No name, no phone, no email required to redeem.**

### The mechanics, concretely

| Step | Tool | Cost |
|---|---|---|
| QR code generation | Free online generator | ₦0 |
| Offer landing page | Free static hosting, one page per campaign | ₦0 |
| Short link | Free link shortener | ₦0 |
| Scan counting | The page host's own visit count | ₦0 |
| Redemption counting | Short code shown at the counter, tally sheet | ₦0 |
| Attendance counting | Venue staff tally, spot-checked | ₦0 |
| Sponsor contract | One-page letter of agreement | ₦0 |
| Reporting | A one-page document | ₦0 |

**Total cash cost of the mechanics: zero.**

### Where the ₦150,000 goes

| Item | Amount |
|---|---|
| Transport, Abuja venue visits and event attendance | ₦60,000 |
| Printed posters, laminated QR codes, tally sheets | ₦25,000 |
| Two venue staff thank-you payments | ₦40,000 |
| Contingency | ₦25,000 |
| **Total** | **₦150,000** |

---

## 4. Sample and duration

| Element | Target |
|---|---|
| Venues approached | 10 |
| Venues signed | 1 to 2 |
| Events covered | 3 to 4 |
| Attendees counted | 500 to 1,500 |
| Businesses approached for sponsorship | 6 |
| Sponsorships sold | 3 |
| Revenue target | ₦300,000 |
| Duration | 21 days of event activity, inside 30 calendar days |

**The sample is deliberately small.** It is not a survey. It is a set of real transactions. Three paid sponsorships is enough to distinguish "people will pay" from "people are being polite".

---

## 5. Success criteria, fixed in advance

Fixed now so the result cannot be reinterpreted later.

| Test | Fail | Weak | Pass | Strong |
|---|---|---|---|---|
| **H1** Venues signed | 0 | 1 | 2 | 3 or more, without a fee |
| **H2** Sponsorships sold | 0 | 1 | 2 to 3 | 4 or more, or one above ₦200,000 |
| **H3** Scan rate of attendees | under 2 per cent | 2 to 5 per cent | 5 to 10 per cent | above 10 per cent |
| **H4** Redemption of scanners | under 2 per cent | 2 to 5 per cent | 5 to 15 per cent | above 15 per cent |
| **H5** Repeat intent | none | one says maybe | one says yes | two say yes, or one pays upfront |

### The decision rule

| Result | Decision |
|---|---|
| H2 pass and H3 pass | **Proceed to a narrow build**, weeks 1 to 8 |
| H2 pass, H3 weak | **Investigate one more month.** The offer is wrong, not the market |
| H2 weak, H3 pass | **Investigate one more month.** The price or the buyer is wrong |
| H2 fail and H3 fail | **Abandon the advertising thesis.** Keep only the venue service if venues liked it |
| H1 fail | **Abandon.** There is no supply side |

**No result justifies a large build.** The best result justifies an eight-week build of four screens.

---

## 6. What is deliberately excluded

Stated so the experiment cannot quietly grow.

- No ticketing. Not one ticket sold.
- No vendor marketplace.
- No app.
- No database.
- No analytics dashboard.
- No cross-event audience.
- No marketing messages to attendees beyond the single optional consent question.
- No personal data beyond an optional consent record.
- No second city in the first 30 days.
- No paid advertising to acquire venues or sponsors.

**If the experiment needs any of those to work, the experiment is not being run.**

---

## 7. What the experiment cannot prove

Honest limits, written before the result is known.

- **It cannot prove scale.** Three sponsors is not a market. It is a signal.
- **It cannot prove repeat.** H5 is an intention, not a purchase. Intentions are cheap.
- **It cannot prove Lagos.** Abuja corporate events are not Lagos consumer events.
- **It cannot prove the software is worth building.** It can only prove someone pays for the manual version.
- **It cannot rule out seasonality.** One quarter in one city may be an unusually good or bad quarter.
- **It cannot prove the intelligence product.** Aggregating across venues needs many venues.

**What it can prove is the one thing that matters: whether the first naira arrives.**

---

## 8. The three artefacts to produce

The experiment produces three documents, and nothing else.

**1. The venue audience report.** One page. Total attendance, events hosted, day-of-week pattern, scan count, redemption count. Aggregated. No names.

**2. The sponsor result report.** One page. What was offered, where, to how many, how many scanned, how many redeemed. Counted numbers only, every estimate labelled.

**3. The experiment log.** One page. Every venue approached and what they said. Every sponsor approached and what they said. Every objection, in the buyer's words.

**The log is the most valuable of the three.** It is the only artefact that tells the next version what to fix.

### The objections to record verbatim

- "We already know our numbers."
- "Come back after December."
- "How do I know anyone will see it?"
- "That is too much."
- "Send me something."
- "We do not do sponsorship, we do it ourselves."

**Six objections, six product decisions.** Each one maps to a design change or a pricing change.

---

## 9. Why this is the right size

| Alternative | Cost | Time | What it proves |
|---|---|---|---|
| A landing page and ads | ₦500,000 | 4 weeks | Nothing about whether sponsors pay |
| A small ticketing MVP | ₦3m to ₦5m | 8 to 12 weeks | That the owner can build, which is already known |
| Interviews with 20 organisers | ₦50,000 | 3 weeks | Opinions. People are polite about opinions |
| **This experiment** | **₦150,000** | **4 weeks** | **Whether real money moves, in both directions** |

The comparison is not close. The only thing this business needs to know first is whether a sponsor pays and whether an attendee scans. Both are measured here, in cash, in a month.

---

## 10. What P7b establishes

1. Two questions decide the business, and both are answerable in 30 days for ₦150,000.
2. The experiment is one venue, one quarter, three sponsors, no software.
3. Success criteria are fixed in advance with four bands each, so the result cannot be reinterpreted.
4. The decision rule is written down: proceed, investigate again, abandon, or abandon the advertising thesis and keep the venue service.
5. Even the best result only justifies an eight-week build of four screens.
6. Six recorded objections are worth more than three months of desk research, and the log is the main artefact.
7. Every alternative way of learning this costs more and proves less.
