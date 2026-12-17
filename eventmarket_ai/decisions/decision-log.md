# Decision log - EventMarket AI

One entry per real decision. Newest at the bottom.

---

## D1 - 12 December 2026 - Where the work lives

**Decision:** The work sits in `Inc\eventmarket_ai\`, not in the repo root and not in `Prospect-Businesses`.

**Why:**

- The brief was a 22 KB standalone document sitting loose in `Downloads`. Left there it would be lost.
- The repo already uses named product folders. A research pack with 14 deliverables plus a source register needs its own tree.
- `Prospect-Businesses` holds short idea cards with a funding sibling. This is a research pack, not an idea card. Putting it there would break that folder's shape.

**Layout chosen:**

```
eventmarket_ai/
  context/     the brief, unchanged
  research/    the 14 deliverables and SOURCES.md
  decisions/   this log
```

**Integrity check:** The brief was moved, not copied. SHA256 before and after the move was `B7CF75F8C85FB358BCEA6FB6AEF6D4404450075429E37FA347C0962B80C9CF8F`. Match confirmed.

---

## D2 - 12 December 2026 - Research before build

**Decision:** No code, no scaffold, no dependencies until the commercial case is written and reviewed.

**Why:**

- The brief requires it.
- More practically: the competitor scan turned up 20+ live Nigerian platforms, several free or near-free. Building before understanding that field would produce a product nobody needs.

**What this rules out for now:** any MVP, any landing page, any database, any QR generator, any pilot software. A manual pilot using off-the-shelf tools is still allowed, because it tests the commercial question without a build.

---

## D3 - 12 December 2026 - Where this track belongs in the task system

**Decision:** This is a phased research track, and it belongs in Task Reminder, not on the Pending list.

**Why:**

- The Pending list is for results that can be delivered in one pass while the app stays unfinished.
- This track has phases, produces files, and gates on owner review. That is Task Reminder shape.
- Advised, not actioned. No task row was written without an explicit pick.

---

## D4 - 12 December 2026 - Treat vendor traction numbers as claims

**Decision:** Self-reported platform metrics are recorded but never used to carry an argument.

**Why:**

- EventoraX reports 32+ events, 46+ organisers, 10K+ events created, 50K+ attendees, ₦2B+ in tickets.
- Venpro reports 10K+ events, 500+ vendors, 4.9 rating.
- Both sites carry leftover placeholder copy from a different product name ("Invitely"), which shows the copy was not carefully reviewed.
- Two of the numbers also contradict each other in shape: 32 events hosted against 10,000 events created cannot both describe the same thing.

**Rule applied:** a claim is only upgraded when a second, independent source confirms it. Nothing in this pack relies on these figures.

---

## D5 - 12 December 2026 - Advertising money is not platform money

**Decision:** Nigerian ad spend and digital ad spend appear in the market analysis as context only. They are never used as a revenue ceiling or a serviceable market.

**Why:**

- Total 2025 ad spend is about $996m, digital about $340m. Those are spends across television, radio, outdoor, search, social and everything else.
- Treating a slice of that as reachable would inflate the case by orders of magnitude and the brief forbids it.

**Consequence:** the addressable market is built bottom-up from events, venues and tickets, which is a much smaller and much more honest number.

---

## D6 - 12 December 2026 - Crowd discovery is assessed separately

**Decision:** Scheduled, registered events and unregistered gatherings are two separate questions in this pack, with separate evidence and separate risk.

**Why:**

- The brief separates them and so does the law. Reading individual phone location histories is not available to this business, and unsolicited messaging at gatherings breaks NDPA and ARCON rules.
- Merging them would let a strong claim about ticketed events silently inflate a weak claim about general footfall.

**Consequence:** `market-analysis.md` and `recommended-experiment.md` treat them apart, and the final recommendation only carries the scheduled-event case.

---

## D7 - 13 December 2026 - The first commercial model is brokerage, not a platform

**Decision:** The pilot in `pilot/` is a sponsorship brokerage. The operator sells sponsorship on behalf of Abuja venues and keeps 20 per cent commission. The venue keeps 80 per cent. No software, no listing fee, no retainer.

**Why:**

- It produces revenue in weeks, not quarters.
- It carries no payment processing cost, which is what kills the ticketing model.
- It sells to one venue and produces many events, so the sales effort amortises.
- It needs no licence, no staff and no capital.
- Every conversation produces the price, objection and buyer data the desk research could not reach.

**Deal mechanics chosen:**

- On deal one, the sponsor pays the venue directly and the broker invoices the commission. This removes the "why would I let you hold my money" objection at the cost of nothing.
- From deal three, the broker collects and remits within seven days, which gives control of timing.

**What this is not:** not a platform, not a ticketing product, not an audience data business. The measurement report is a proof asset that makes the sponsorship sale credible, not a product in its own right.

**Rejected alternative:** building the venue audience dashboard first. Rejected because it is the same mistake as building the platform first, one layer down.

---

## D8 - 13 December 2026 - The customer is the organiser, not the venue

**Decision:** The brokerage sells to event organisers, not to venues. D7 named the venue as the customer and that was wrong.

**Why the decision changed:** Public evidence beat desk reasoning. A scan of 21 Abuja events produced nine sponsor rosters. Every sponsor traced back to an organiser, a club or a ministry. Not one traced back to a venue selling access to its own calendar. The venue sells the hall. The organiser sells the audience. The sponsor budget sits with the audience.

This is recorded as a correction rather than quietly rewritten, because the reasoning that produced D7 looked sound and still failed. It failed by assuming the party holding the calendar also held the buyer. Those are two different things.

**The targeting that came out of it:**

- Type A, association or professional body running an annual conference with no sponsorship function. Power Correspondents Association, Nigerian Optometric Association, Association of Movie Producers FCT, Intersect Consortium, Ringo Sports Club. This is the list.
- Type B, commercial conference organiser that sells sponsorship professionally. EnergyNet, NESG, AIHS, Real Sector SME Summit. Not customers. They own the machine, or they are later employers.
- Type C, entertainment and social organisers. Big sponsor money, alcohol-heavy, one-off. Later, if at all.

**Also decided in the same pass:** brokerage is the single revenue line. Measurement is a free proof asset, not a product. Concierge is a dry-month filler, not a foundation.

**Deliverable:** `pilot/sponsorship_brokerage_organiser_v2.md` supersedes the venue framing in `pilot/sponsorship_brokerage_onepager.md` for the first ten calls.

**What would overturn this:** three Type A organisers saying they already have a volunteer who sells sponsorship well. That would mean the gap is smaller than the scan suggests.

**Rejected alternative:** correcting the venue one-pager in place. Rejected because the venue case may still hold for clubs and hotels that run their own event programme, and deleting it would throw away evidence rather than supersede it.

---

## D9 - 13 December 2026 - A call for sponsors is a buying signal, and the prices were findable

**Decision:** The pilot targets professional bodies that publish a public "call for sponsors". It does not target bodies that publish a full tiered prospectus with a sales team.

**Why:** The two look similar and mean opposite things.

- A public call for sponsors is a body saying nobody on staff owns the sponsor conversation and asking for help in public.
- A full tiered prospectus with a named sales contact and a mobile number is a body running its own machine.

The first is a customer. The second is a competitor, or a later employer.

**Second decision in the same pass:** gap G20 in `research/SOURCES.md` is corrected. It said average sponsorship value per event was not findable. A pass over association conference pages found five published price ladders, from a ₦200,000 half-page advert to a ₦150,000,000 headline sponsorship. The full ladder is now recorded in `SOURCES.md` as D3a.

**Why this correction matters more than the list:** the financial model assumed about ₦1,250,000 net per customer per year. A single bronze package at ₦2,000,000 pays ₦400,000 at 20 per cent. The ceiling I gave the owner was set by an assumption I had labelled unfindable, and it was findable in an afternoon.

**What would overturn this:** the published prices turning out to be aspirational, with real deals closing at a fraction. The calls test that. The rate cards cannot.

**Deliverable:** `pilot/type_a_organiser_targets.md`.

**Rejected alternative:** updating the financial model with the new price ladder immediately. Rejected because a rate card is not a realised price, and rewriting a scenario table on unpublished discounting would trade one guess for another. The model gets updated after the first real deal closes.

---

## D10 - 13 December 2026 - The 30-day calendar is a qualification sprint, not a close

**Decision:** The dated schedule starts the live calls on Monday 5 January 2027, not now. Today is 13 December 2026, and the fortnight to 3 January is a dead window for business-to-business decisions in Nigeria. The thirty days now mean a signed organiser and a warm sponsor pipeline, not a paid sponsorship.

**Why the change from the venue calendar:**

- The venue experiment could close a ₦100,000 local-business offer in a week because the buyer was a shop owner with cash in hand.
- A ₦2m to ₦15m sponsorship closes in a six-to-ten-week window, because the buyer is a sales director approving a budget for a dated event.
- The first commission therefore lands in the month the event runs, not on day thirty.

**What this supersedes:** `research/30-day-plan.md` remains on disk as the venue-experiment record. It is superseded by `pilot/dated_schedule_iam_pilot.md` for the brokerage pilot. The four constants, no code, log verbatim, count everything, ₦150,000, are kept. The two variables, customer and sale size, are corrected.

**What would overturn this:** a target conference dated within the next thirty days, which would compress the whole calendar and make the December prep week a live week. The first action of Phase 0 is to confirm the IAM date, precisely because that answer changes the schedule.

**Deliverable:** `pilot/dated_schedule_iam_pilot.md`.

---

## D11 - 14 December 2026 - Phase 1 broke three assumptions and moved the close to May

**Decision:** The pilot call order is re-ranked, and the January calls are now intelligence, not selling.

**What the verification found:**

- Two of twelve bodies have a confirmed 2027 date, ISACA ANNCON 15 to 17 Sep 2027 and TCC 6.0 October 2027.
- One is biennial, the AAFP Family Planning Conference, and has no 2027 edition. Dropped.
- Two are Lagos-anchored, not Abuja. IAM held its inaugural meeting at the Lagos Oriental Hotel, and ACEN runs from Ikeja.
- Every other body is annual with its 2027 date not yet announced, which is normal for mid-December.

**The timing finding:** the earliest sponsorship sell window is about May 2027, for the Nigerian Optometric Association 50th Golden Jubilee in late July. The dated schedule optimistically had the close in February to March. That was wrong, and the schedule now treats January through April as date-locking and gatekeeper-finding, with closes from May through November.

**What this means for the owner:** January is not a selling month. It is a positioning month. The real work is locking each body's 2027 date as it is announced and being the person they call the day the date is set.

**Re-ranked call order:** Nigerian Optometric Association 50th, CIHRM 3rd, ISACA ANNCON 19th, TCC 6.0, CIArb, PCAN 7th, AMP FCT, Nigerian Orthopaedic 50th, ACEN. IAM lowered, AAFP dropped.

**What would overturn this:** a body announcing its 2027 date in January with a decision window that opens earlier than May. The order updates when that happens.

**Deliverable:** `pilot/phase1_date_verification.md`.
