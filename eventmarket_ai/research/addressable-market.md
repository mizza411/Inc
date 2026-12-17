# P2 - Addressable market estimate

Purpose: put a defensible size on the market, show the method, and be explicit about which numbers are measured and which are chosen.

---

## 1. Read this before the numbers

There is no published figure for Nigerian ticketed event GMV. None. Not from NBS, not from NIBSS, not from any ticketing platform. Gap G18 in `SOURCES.md` records this.

That means any market size for this business is **an estimate built on assumptions**. The value of this chapter is not the final number. It is the chain, because the chain shows which single assumption moves the answer most, and that assumption is what the 30-day plan tests.

Two independent routes are built and then compared:

- **Route A, venue-up.** Starts from venue counts.
- **Route B, audience-up.** Starts from people in the beachhead.

If two routes built on different inputs land in the same order of magnitude, the estimate is worth something. If they diverge wildly, the divergence tells you where the ignorance is.

---

## 2. Definitions

| Layer | Definition used here |
|---|---|
| **TAM** | All event-linked commerce and event-linked advertising in Nigeria that could in principle run through a digital platform |
| **SAM** | The same, restricted to Lagos and the FCT, restricted to events that already use some digital tool, restricted to what a platform can actually intermediate |
| **SOM** | What this business could realistically hold at 24 months, given 20+ existing competitors and a one-person start |

A take rate is applied to GMV to get platform revenue. GMV is money that flows to organisers and vendors. Platform revenue is the platform's own cut. These are never mixed.

---

## 3. Route A - building up from venues

### Step A1 - venues in the beachhead

| Input | Value | Grade | Source |
|---|---|---|---|
| Event venues, Nigeria | 2,619 | Industry figure | poidata.io, 14 Aug 2025 |
| Lagos | 915 | Industry figure | same |
| FCT | 189 | Industry figure | same |
| Lagos plus FCT | 1,104 | Estimate | arithmetic |
| Share of national dataset | 42.1 per cent | Estimate | arithmetic |

### Step A2 - venues that actually run paid events

A venue in a scraped dataset may be a hotel lawn that hosts four events a year, or a hall that sits empty. Not every entry is commercially active.

| Assumption | Band | Why |
|---|---|---|
| Share of listed venues running at least one paid event a month | 25 to 50 per cent | Chosen. No public occupancy data exists for Nigerian venues. The band reflects the difference between a venue that markets itself and one that is simply a building |

Active venues in the beachhead: **276 to 552**.

### Step A3 - events per active venue

| Assumption | Band | Why |
|---|---|---|
| Event-days per active venue per month | 1.5 to 3 | Chosen. A single-hall venue with weekend peaks sits near the low end, a multi-hall or hotel complex near the high end. Partially supported by venue marketing language about weekend availability |

Event instances per month in the beachhead: **414 to 1,656**.
Annualised: **4,968 to 19,872 events**.

### Step A4 - events that use digital tools at all

| Assumption | Band | Why |
|---|---|---|
| Share using any digital tool (RSVP app, ticket link, WhatsApp broadcast, digital invite) | 35 to 60 per cent | Chosen but anchored. 25.6 per cent of business owners nationally use at least one digital business channel (NITDA 2026). Event organisers skew younger and more urban than the national business average, so the band sits above that floor |

Digitally run events in the beachhead, per year: **1,739 to 11,923**.
Midpoint: **about 5,700 events a year**.

### Step A5 - attendees and ticket value

| Assumption | Band | Why |
|---|---|---|
| Average paid attendance per event | 120 to 400 | Chosen. Anchored on venue capacities: Transcorp Hilton Congress Hall up to 2,500 and Landmark up to 4,000 at the top, with most events far below capacity. The band is deliberately below venue capacity |
| Average ticket price | ₦5,000 to ₦15,000 | Chosen. Ariiya lists a major Lagos concert at ₦10,000 to ₦40,000. A family party or a small conference sits much lower. The band is an all-event average, not a premium average |

Annual ticketed GMV in the beachhead, Route A:

- Low: 1,739 events × 120 attendees × ₦5,000 = **₦1.04bn**
- Mid: 5,700 events × 250 attendees × ₦9,000 = **₦12.8bn**
- High: 11,923 events × 400 attendees × ₦15,000 = **₦71.5bn**

### Step A6 - the share a platform can actually take a fee on

Cash at the door, direct bank transfers to the organiser, and phone reservations do not pass through a platform.

| Assumption | Band | Why |
|---|---|---|
| Share of ticketed GMV that transacts through a platform | 15 to 40 per cent | Chosen. Supported directionally by the Ariiya phone reservation line, which shows premium inventory bypassing checkout, and by the report that informal peer-to-peer resale dominates the secondary market |

Platform-intermediated GMV in the beachhead: **₦156m to ₦28.6bn**. Mid: **₦3.2bn**.

That is a very wide band. Route A is weak at the last two steps, which is exactly why Route B exists.

---

## 4. Route B - building up from people

### Step B1 - the adult population in the beachhead

| Input | Value | Grade | Note |
|---|---|---|---|
| Lagos population | contested: 9.1m at the 2006 census, state authorities claim about 20m | Estimate | No reliable current census. Nigeria's last census was 2006 |
| FCT population | about 3.5m | Estimate | No reliable current census |
| Combined planning figure | 15m to 20m | Assumption | A deliberate band rather than a point, because the underlying data is disputed |
| Adults, age 18 and over | about 55 per cent | Assumption | Chosen from a young national age structure |
| Adults in the beachhead | 8.25m to 11m | Estimate | arithmetic |

### Step B2 - who attends paid events

| Assumption | Band | Why |
|---|---|---|
| Share of adults attending at least one paid event a year | 10 to 25 per cent | Chosen. A wedding, a concert, a conference, a church programme or a birthday party. Nigeria's event culture is strong, but 6.6 per cent of adults bought anything online in three months, so the paid-attendance habit cannot be assumed to be universal |

Adults attending a paid event at least once a year: **0.83m to 2.75m**.

### Step B3 - how often, and at what price

| Assumption | Band | Why |
|---|---|---|
| Paid events attended per person per year | 1.5 to 3 | Chosen |
| Average ticket price | ₦5,000 to ₦15,000 | As A5 |

Annual ticketed GMV, Route B:

- Low: 0.83m × 1.5 × ₦5,000 = **₦6.2bn**
- Mid: 1.8m × 2.2 × ₦9,000 = **₦35.6bn**
- High: 2.75m × 3 × ₦15,000 = **₦123.8bn**

### Step B4 - compare the two routes

| | Low | Mid | High |
|---|---|---|---|
| Route A, ticketed GMV | ₦1.0bn | ₦12.8bn | ₦71.5bn |
| Route B, ticketed GMV | ₦6.2bn | ₦35.6bn | ₦123.8bn |

**The two routes overlap in the middle and disagree at the edges.** The central band, roughly **₦13bn to ₦36bn of ticketed GMV a year in Lagos and Abuja**, is the most defensible number in this pack.

Note what that is: a central estimate of ₦13bn to ₦36bn. Not hundreds of billions. Anyone quoting a larger ticketed market for two states should be asked for their source, and there is no source.

---

## 5. Converting GMV into platform revenue

GMV is not revenue. The platform's revenue is a take rate, and the take rate has to survive payment costs.

| Input | Value | Grade | Source |
|---|---|---|---|
| Market take rate, ticketing | 3 to 8 per cent gross | Fact | Published competitor rates: Eventbox 3 per cent plus ₦100, My Access Plug 5 per cent plus ₦50, SecVite 5 per cent, TixNig 6.5 per cent, Tix Africa 8 per cent plus ₦100 |
| Payment cost, local channel | 1.5 per cent plus ₦100 | Fact | Paystack |
| Payment cost, card | 3.9 per cent plus ₦100 | Fact | Paystack |
| Blended payment cost | 2.5 to 4.9 per cent | Estimate | Weighted by a chosen 60/40 transfer-to-card mix |
| **Net take after payment cost** | **roughly 0.5 to 5.5 points** | Estimate | Gross take minus payment cost |

At the low end of gross take with a card-heavy mix, the platform keeps almost nothing. That is the structural finding from P1 restated as arithmetic.

### Ticketing revenue pool in the beachhead, annual

Using central GMV of ₦24bn and a net take of 3 points:

**₦720m a year of net ticketing platform revenue, split across every competitor in Lagos and Abuja.**

That is the entire pool. Twenty-plus platforms. It is not a market that supports many funded companies, and it is not a market where a new entrant should expect to grow a large business on ticketing alone.

---

## 6. The other two revenue pools

Ticketing is not the only money, and the largest single number in the event economy is not tickets.

### 6.1 Vendor and venue booking

| Input | Value | Grade | Note |
|---|---|---|---|
| Wedding spend nationally | about ₦1.2tn a year | Industry figure | TheStar citing NBS |
| Lagos and FCT share of national wedding spend | 30 to 40 per cent | Assumption | Chosen from venue concentration and income concentration |
| Beachhead wedding spend | ₦360bn to ₦480bn | Estimate | arithmetic |
| Share intermediated by a platform | 2 to 5 per cent | Assumption | Most vendor bookings happen by referral, WhatsApp and bank transfer. Low by design |
| Platform-intermediated GMV | ₦7.2bn to ₦24bn | Estimate | arithmetic |
| Net take | 3 to 5 points after payment cost | Estimate | Vendor marketplace take, comparable to ticket take |

**Vendor booking revenue pool: about ₦216m to ₦1.2bn a year. Central about ₦500m.**

### 6.2 Sponsorship and event advertising

| Input | Value | Grade | Note |
|---|---|---|---|
| Published sponsor package price | ₦1,100,000 per event for a "Sponsor Pro" package | Fact | GidiStay published pricing. A single data point, from a competitor, not a market survey |
| Per-guest pricing | ₦1,000 to ₦1,500 per guest | Fact | same |
| Number of beachhead events that could carry a sponsor package | 500 to 2,000 a year | Assumption | Chosen from the events that have any corporate or brand relevance |
| Realistic package price | ₦100,000 to ₦1,100,000 | Assumption | Chosen between a small local brand activation and the published premium package |
| Sell-through | 10 to 40 per cent | Assumption | Chosen. No evidence of Nigerian advertiser appetite for event audiences exists |

**Sponsorship pool: about ₦50m to ₦880m a year. Central about ₦300m.**

This is the least certain pool in the pack, and it is also the one the brief is most excited about. That gap between excitement and evidence is the central risk of the whole business.

---

## 7. The SAM and SOM

### Serviceable addressable market, annual, Lagos and FCT

| Pool | Low | Central | High |
|---|---|---|---|
| Ticketing net revenue | ₦156m | ₦720m | ₦1.6bn |
| Vendor booking net revenue | ₦216m | ₦500m | ₦1.2bn |
| Sponsorship net revenue | ₦50m | ₦300m | ₦880m |
| **Total SAM** | **about ₦420m** | **about ₦1.5bn** | **about ₦3.7bn** |

Read that as: the total annual revenue available to every platform competing in Lagos and Abuja for event software and event sponsorship is plausibly **between about ₦400m and ₦3.7bn, with a central figure around ₦1.5bn**.

That is a real market. It is not a large one. At central case it is roughly 300 to 400 times smaller than the ₦5 trillion event sector, which is the point made in P1 about how little of the sector is software-addressable.

### SOM at 24 months

| Scenario | Share of SAM | Annual revenue | What it requires |
|---|---|---|---|
| Conservative | 1 per cent | about ₦15m | A working niche in one city, mostly vendor booking |
| Moderate | 4 per cent | about ₦60m | Two cities, a repeatable organiser product, some sponsor revenue |
| Optimistic | 10 per cent | about ₦150m | Clear category leadership in the beachhead, sponsor demand proven |

For context, ₦60m a year at 24 months is a viable small business and an unexciting venture-scale outcome. ₦150m a year is a good Nigerian software company. Neither justifies a large build team before the commercial question is answered.

---

## 8. Sensitivity: what actually moves the answer

The chain has many steps. Only a few matter.

| Assumption | Range used | Effect on central SOM revenue |
|---|---|---|
| Share of ticketed GMV that goes through a platform | 15 to 40 per cent | **3x swing.** The single largest lever |
| Net take rate after payment cost | 0.5 to 5.5 points | **5x swing.** Second largest |
| Average ticket price | ₦5,000 to ₦15,000 | 3x swing |
| Sponsor sell-through | 10 to 40 per cent | 4x on the sponsorship pool only |
| Venue activation rate | 25 to 50 per cent | 2x |

**Two levers dominate: how much money goes through a checkout rather than a bank transfer, and how much of that survives payment costs.**

Both are testable without building anything. Both should be measured in the experiment described in `recommended-experiment.md`.

Note what is *not* on the list of dominant levers: the number of venues, the size of the population, and internet penetration. Those matter for context but they are not what decides whether this business works. The checkout share and the take rate decide it.

---

## 9. Per-event unit economics

One mid-size event, central assumptions. This is the number an organiser will judge you on.

| Line | Amount |
|---|---|
| Tickets sold | 250 |
| Average ticket price | ₦9,000 |
| Gross ticket GMV | ₦2,250,000 |
| Payment cost, blended 3.5 per cent | about ₦78,750 |
| Platform gross take, 5 per cent | ₦112,500 |
| Net platform revenue after payment cost | about ₦33,750 |
| VAT on the platform fee, 7.5 per cent | about ₦8,400 |
| Net after VAT | about ₦25,350 |

**About ₦25,000 of net revenue per mid-size event, after payment costs and VAT.**

To reach ₦15m a year you need roughly 590 events a year, or about 50 a month. To reach ₦60m you need about 2,370 events a year, or 200 a month.

That is the operational reality hidden behind the market size tables. The business is not hard because the market is small. It is hard because **each event yields little, so the business needs hundreds of them, and each one is a relationship.**

This is why the vendor and sponsor pools matter more than they look. A single vendor booking on a ₦2m wedding at a 5 per cent take is worth more than ten small ticket events.

---

## 10. What would change this estimate

These are the specific pieces of evidence that would move the numbers materially, in either direction.

**Upward:**

- A credible figure for Nigerian ticketed GMV. Even one platform's annual GMV would anchor the model.
- Evidence that organisers are moving off cash and phone reservations toward checkout.
- A published sponsorship rate card from any Nigerian event, beyond the single GidiStay data point.
- Evidence that sponsor budgets exist for event audiences specifically, rather than for influencer and social campaigns.

**Downward:**

- Evidence that the ticket fee ceiling is lower than 8 per cent because organisers refuse to pay it.
- Evidence that payment cost is higher in practice because of failed transactions and chargebacks.
- Evidence that sponsor budgets for events are being cut, which the Tix report's cost-of-living framing hints at.

---

## 11. What P2 establishes

1. There is no published Nigerian ticketed GMV. Every market size in this pack is an estimate.
2. Two independent routes converge on roughly ₦13bn to ₦36bn of annual ticketed GMV in Lagos and Abuja.
3. Total platform revenue available to all competitors in the beachhead is plausibly ₦400m to ₦3.7bn a year, central about ₦1.5bn.
4. Net revenue per mid-size event is about ₦25,000 after payment cost and VAT.
5. The business therefore needs hundreds of events, which makes it an operations and relationships business, not a software business with a viral loop.
6. Two assumptions dominate the outcome: checkout share and net take rate. Both are testable cheaply.
