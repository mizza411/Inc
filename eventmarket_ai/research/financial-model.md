# P5 - Financial model, three scenarios

Purpose: put numbers on the recommended model so the decision is made against arithmetic rather than enthusiasm.

All figures are Nigerian naira. All are **estimates built from labelled assumptions**. None is a forecast, and none should be presented to anyone as one.

---

## 1. The model being financed

This is the venue-anchored sponsorship model from `revenue-model.md`, not a ticketing platform.

The business signs venue operators, counts the audience those venues already have, sells sponsorship slots to local businesses, measures redemptions, and shares the fee with the venue. Software comes later, if at all.

Three revenue lines:

1. **Sponsorship fees.** Sold per event or per quarter to a local business.
2. **Vendor subscriptions.** Attached to signed venues, sold to vendors who want enquiries.
3. **Ticketing add-on.** Optional, only where a venue wants it. Defensive, not primary.

---

## 2. Cost base

### 2.1 Fixed monthly costs, lean operation

| Line | Monthly | Basis | Grade |
|---|---|---|---|
| Cloud hosting | ₦30,000 | Hetzner CPX22 class at about €16.99 a month, converted at a chosen ₦1,650 to the euro | Estimate |
| Domain, email, business tools | ₦50,000 | Chosen | Assumption |
| WhatsApp Business messaging | ₦40,000 | Chosen. Meta charges per delivered message by category. The Nigeria rate was not extracted, so this is a placeholder | Assumption |
| Transport and venue visits | ₦150,000 | Chosen. Lagos and Abuja site visits are the core sales activity | Assumption |
| Accounting, legal, compliance | ₦50,000 | Chosen, amortised annual cost | Assumption |
| Contingency | ₦30,000 | Chosen | Assumption |
| **Total fixed, excluding people** | **₦350,000** | | |

### 2.2 People

| Role | Monthly | Note |
|---|---|---|
| Founder | ₦500,000 | Below market for the work. Included so the model is honest about survival |
| Operations support, part-time | ₦400,000 | Added from month 4 in the moderate case |
| Second salesperson | ₦600,000 | Added in the optimistic case |

### 2.3 Variable costs

| Line | Rate | Note |
|---|---|---|
| Payment processing on sponsorship fees | 1.5 per cent plus ₦100, capped ₦2,000 | Paystack local channel. Sponsorship fees are invoiced, not ticketed, so the low rate applies |
| VAT on platform fees | 7.5 per cent | Chosen rate. The ₦100m turnover small-business exemption may apply, and is unverified (gap G15) |
| Venue revenue share | 40 per cent of gross sponsorship fee | Chosen |
| Redemption cost, where a voucher is honoured | 5 to 10 per cent of fee | Chosen, where the sponsor's offer carries a real cost |

---

## 3. Unit economics of one venue

This is the building block. Everything else is a multiple of it.

### One venue, one quarter, moderate assumptions

| Line | Amount |
|---|---|
| Events hosted in the quarter | 4 |
| Average paid attendance per event | 250 |
| Quarter attendance | 1,000 |
| Sponsorship slots sold | 2 |
| Fee per slot | ₦200,000 |
| Gross sponsorship revenue | ₦400,000 |
| Venue share, 40 per cent | ₦160,000 |
| Payment cost, 2 × ₦100 | ₦200 |
| VAT at 7.5 per cent on the platform's fee | ₦18,000 |
| **Net platform revenue for the quarter** | **about ₦221,800** |
| Vendor subscriptions attached, 3 vendors at ₦10,000 a month for 3 months | ₦90,000 |
| **Net platform revenue per venue per quarter** | **about ₦311,800** |

### Per venue per year

**About ₦1.25m of net revenue per signed venue per year.**

### What that means

- To cover ₦350,000 a month of fixed cost, you need about 3.4 venues.
- To cover fixed cost plus the founder's ₦500,000, you need about 8.2 venues.
- To reach ₦15m of revenue, you need about 12 venues.
- To reach ₦60m of revenue, you need about 48 venues.

**This is the most useful number in the pack.** It converts the market size into an operational target: how many venues, not how many customers.

Compare with ticketing. At about ₦25,000 net per mid-size event, reaching ₦15m would need 590 events. Reaching it through venues needs 12 relationships.

---

## 4. Scenario 1 - Conservative

Assumes the sponsorship hypothesis is largely wrong, venues are slow to sign, and only a small number of local businesses will pay.

| Driver | Value |
|---|---|
| Venues signed by end of year 1 | 4 |
| Events per venue per year | 8 |
| Sponsorship slots sold per venue per year | 2 |
| Fee per slot | ₦150,000 |
| Vendor subscriptions | 10 vendors at ₦8,000 a month |
| Ticketing add-on | none |

### Revenue

| Line | Calculation | Amount |
|---|---|---|
| Sponsorship gross | 4 × 2 × ₦150,000 | ₦1,200,000 |
| Venue share at 40 per cent | 40 per cent of ₦1,200,000 | (₦480,000) |
| Payment cost | 8 × ₦100, plus cap | (₦800) |
| VAT at 7.5 per cent on the platform's ₦720,000 | | (₦54,000) |
| Vendor subscriptions | 10 × ₦8,000 × 12 | ₦960,000 |
| **Net revenue** | | **about ₦1,625,000** |

### Costs

| Line | Calculation | Amount |
|---|---|---|
| Fixed, excluding people | ₦350,000 × 12 | ₦4,200,000 |
| Founder | ₦500,000 × 12 | ₦6,000,000 |
| **Total** | | **₦10,200,000** |

### Result

**Loss of about ₦8,575,000 in year 1.**
Monthly burn about ₦715,000.
Cash needed to survive 12 months: **about ₦9m.**

**Reading:** in the conservative case this is a hobby that costs ₦9m a year. It never reaches break-even at this scale, because the fixed cost of one person exceeds the revenue from four venues.

---

## 5. Scenario 2 - Moderate

Assumes the sponsorship hypothesis is partly right, venues sign at a workable rate, and vendor subscriptions add a second line.

| Driver | Value |
|---|---|
| Venues signed by end of year 1 | 12 |
| Events per venue per year | 12 |
| Sponsorship slots sold per venue per year | 3 |
| Fee per slot | ₦200,000 |
| Vendor subscriptions | 40 vendors at ₦10,000 a month, from month 6 |
| Ticketing add-on | 3 venues, ₦1.2m of GMV, net 2 points |

### Revenue

| Line | Calculation | Amount |
|---|---|---|
| Sponsorship gross | 12 × 3 × ₦200,000 | ₦7,200,000 |
| Venue share at 40 per cent | 40 per cent | (₦2,880,000) |
| Payment cost | 36 × ₦100 | (₦3,600) |
| VAT at 7.5 per cent on ₦4,320,000 | | (₦324,000) |
| Vendor subscriptions | 40 × ₦10,000 × 6 average months | ₦2,400,000 |
| Ticketing add-on | ₦1.2m × 2 per cent | ₦24,000 |
| **Net revenue** | | **about ₦6,416,000** |

### Costs

| Line | Calculation | Amount |
|---|---|---|
| Fixed, excluding people | ₦350,000 × 12 | ₦4,200,000 |
| Founder | ₦500,000 × 12 | ₦6,000,000 |
| Part-time operations, 9 months | ₦400,000 × 9 | ₦3,600,000 |
| **Total** | | **₦13,800,000** |

### Result

**Loss of about ₦7,384,000 in year 1.**
Monthly burn at year end about ₦460,000.
Cash needed to survive 12 months: **about ₦8m.**
Year 2 at 30 venues and 100 vendors: net revenue about ₦19m against costs about ₦16m, so **roughly break-even to marginally profitable.**

**Reading:** the moderate case is a business that survives, but only just. It needs a second year to prove it, and it does not pay back the founder's time in year 1.

---

## 6. Scenario 3 - Optimistic

Assumes the sponsorship hypothesis is right, a repeatable venue playbook exists, and local businesses buy repeatedly.

| Driver | Value |
|---|---|
| Venues signed by end of year 1 | 30 |
| Events per venue per year | 16 |
| Sponsorship slots sold per venue per year | 5 |
| Fee per slot | ₦300,000 |
| Vendor subscriptions | 150 vendors at ₦10,000 a month, from month 5 |
| Ticketing add-on | 10 venues, ₦12m GMV, net 2.5 points |

### Revenue

| Line | Calculation | Amount |
|---|---|---|
| Sponsorship gross | 30 × 5 × ₦300,000 | ₦45,000,000 |
| Venue share at 40 per cent | 40 per cent | (₦18,000,000) |
| Payment cost | 150 × ₦100 | (₦15,000) |
| VAT at 7.5 per cent on ₦27,000,000 | | (₦2,025,000) |
| Vendor subscriptions | 150 × ₦10,000 × 7 average months | ₦10,500,000 |
| Ticketing add-on | ₦12m × 2.5 per cent | ₦300,000 |
| **Net revenue** | | **about ₦35,760,000** |

### Costs

| Line | Calculation | Amount |
|---|---|---|
| Fixed, excluding people | ₦420,000 × 12 (higher volume) | ₦5,040,000 |
| Founder | ₦500,000 × 12 | ₦6,000,000 |
| Part-time operations | ₦400,000 × 12 | ₦4,800,000 |
| Second salesperson, 7 months | ₦600,000 × 7 | ₦4,200,000 |
| Marketing and sponsor acquisition | ₦300,000 × 12 | ₦3,600,000 |
| Redemption and fulfilment cost | 8 per cent of ₦45m | ₦3,600,000 |
| **Total** | | **₦27,240,000** |

### Result

**Profit of about ₦8,520,000 in year 1.**
Year 2 at 80 venues and 400 vendors: net revenue about ₦95m against costs about ₦65m, so **profit around ₦30m.**

**Reading:** the optimistic case is a real Nigerian software-and-services business. It is not venture scale, and it is not designed to be.

---

## 7. The three scenarios side by side

| Measure | Conservative | Moderate | Optimistic |
|---|---|---|---|
| Venues at end of year 1 | 4 | 12 | 30 |
| Gross sponsorship sold, year 1 | ₦1.2m | ₦7.2m | ₦45m |
| Net revenue, year 1 | ₦1.6m | ₦6.4m | ₦35.8m |
| Total cost, year 1 | ₦10.2m | ₦13.8m | ₦27.2m |
| Year 1 result | (₦8.6m) | (₦7.4m) | ₦8.5m |
| Year 2 result | (₦9m) | about break-even | about ₦30m profit |
| Cash needed | ₦9m | ₦8m | ₦28m, but self-funding from month 9 |
| Break-even venues | never at this scale | about 18 | about 12 |

### The most important line in the table

**All three scenarios need roughly ₦8m to ₦9m of cash to survive year 1, and the conservative case never breaks even.**

That is the real finding. It is not that the market is too small. It is that this business costs about ₦700,000 a month to run at the smallest honest scale, and the smallest honest scale produces about ₦135,000 a month of revenue.

**The gap between modest revenue and modest cost is the whole risk.**

---

## 8. Break-even, stated three ways

**In venues:** about 12 signed venues covers fixed cost, founder and operations in the moderate cost structure. Below 8, it does not cover the founder.

**In sponsorship slots:** about 130 sold slots a year at ₦200,000 covers the moderate cost base. That is about 11 slots a month.

**In months:** the moderate case breaks even around month 19. The optimistic case around month 9. The conservative case never does.

---

## 9. The four numbers that would break this model

| Risk | Effect | How to see it early |
|---|---|---|
| Sponsors will not pay ₦150,000 | The whole revenue line collapses. Conservative case becomes zero revenue | The first three sponsor conversations. If nobody will sign at ₦100,000, the model is wrong |
| Venues will not share audience data or cooperate | No measurement, no proof, no sponsor | The first venue conversation. If two of five refuse, the sales cycle triples |
| Venue revenue share has to be above 60 per cent | Platform keeps too little to cover cost | The first signed contract |
| Redemption rates are near zero | Sponsors buy once and never again. Revenue becomes one-off, not recurring | The first ten campaigns. Below 5 per cent redemption, the offer is wrong |

**Every one of those is testable inside 30 days without software.** That is the argument for the experiment in `recommended-experiment.md`.

---

## 10. What this model deliberately excludes

- **No funding round assumed.** All three scenarios are run on owner cash or revenue.
- **No grant assumed.** Grants exist but are not a plan.
- **No debt.** No lending licence, no credit risk on ticket advances.
- **No advertiser CPM revenue.** The untested assumption stays out of the numbers rather than inflating them.
- **No valuation.** A business that loses ₦8m in year 1 has no meaningful valuation.
- **The brief's ₦1.5m a month illustration.** It was labelled an illustration, and it is not reused here. Notably, it is also roughly ten times the conservative case and twice the moderate case, which is a useful warning about how easily illustrative arithmetic becomes a plan.

---

## 11. What P5 establishes

1. Net revenue per signed venue is about ₦1.25m a year. That is the unit of the business.
2. Break-even needs about 12 venues, 11 sponsorship slots a month, or 19 months.
3. All three scenarios need ₦8m to ₦9m of cash to survive year 1.
4. The conservative case never breaks even, which means the business must not be run at that scale for long.
5. The optimistic case is a real business at about ₦30m profit in year 2. It is not venture scale.
6. The model is decided by four testable things: sponsor willingness to pay, venue cooperation, revenue share level, and redemption rate.
7. None of the four requires software to test.
