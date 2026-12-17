# P7a - Risks and assumptions

Purpose: list everything this case rests on, and everything that could break it.

Two registers. First the assumptions, because a wrong assumption is the most common cause of failure. Then the risks, because they are what the assumptions turn into when they go wrong.

---

## 1. The assumption ledger

Every load-bearing assumption, with how confident the evidence makes it and how to test it.

| # | Assumption | Confidence | Why | Test |
|---|---|---|---|---|
| A1 | Venue operators will share attendance counts | Medium | They already quote footfall to sponsors, so there is a motive. They may not want a third party counting | Ask ten venues in the pilot |
| A2 | Venue operators will accept a 60/40 split in the platform's favour | Low | No evidence. It is a chosen number | Negotiate it in the first three contracts |
| A3 | Local businesses will pay ₦150,000 to ₦300,000 for a venue sponsorship slot | **Low** | One published competitor price. No evidence of volume | Quote it to three businesses |
| A4 | Attendees will scan a QR code at an event | Medium | Every ticketing platform does it at the door. Doing it for an offer is different | Put a code up and count |
| A5 | Attendees will redeem an offer at a useful rate, above 5 per cent | **Low** | No Nigerian event data. Retail voucher redemption rates vary widely | Measure the first ten campaigns |
| A6 | Sponsors will repeat after one campaign | Low | Depends entirely on A5 | Ask the first sponsor directly |
| A7 | The venue relationship produces many events, not one | High | A venue hosts events continuously by definition | Count events per venue in the pilot |
| A8 | One person can sell to and serve twelve venues | Medium | Depends on travel time in Lagos traffic | Track hours per venue |
| A9 | A sponsor fee survives VAT and the venue share | High | Arithmetic, once the fee is known | Already modelled |
| A10 | Payment cost is 1.5 per cent on an invoiced fee | High | Paystack published rate | Confirm at first transaction |
| A11 | Marketing consent can be obtained at the scan without killing conversion | Medium | A single optional question should be tolerable | Measure opt-in rate |
| A12 | ARCON clearance can be handled with a pre-cleared creative library | Medium | The panel meets monthly, so planning ahead is possible | Confirm with ARCON |
| A13 | The event market is not contracting faster than the model assumes | Medium | Tix's own report describes falling discretionary income | Watch the first two quarters |
| A14 | The advertiser gap is real, not just unfilled because it does not work | **Low** | Absence of competitors can mean opportunity or futility | The whole experiment |
| A15 | A one-person business is the right shape for this | Medium | Cost base demands it. Growth may demand otherwise | See whether month 6 is manageable |

**Four assumptions are marked low confidence: A2, A3, A5 and A14.**

A3 and A5 together decide the business. If sponsors will not pay, or attendees will not redeem, there is no revenue and no repeat sale. A14 decides whether it is worth trying at all.

The good news is that all four are testable inside 30 days, for almost no money, without software.

---

## 2. The risk register

Scored on likelihood and impact, each from 1 to 5. The product is the score, out of 25.

### Market risks

| # | Risk | L | I | Score | Mitigation |
|---|---|---|---|---|---|
| R1 | Advertisers have no budget line for event audiences, and the category never forms | 4 | 5 | **20** | Test with one paying sponsor before building. If three decline, stop |
| R2 | The event market contracts as disposable income falls | 3 | 4 | 12 | Run lean. Prefer venues with corporate and wedding business over consumer concerts |
| R3 | Ticketing competitors expand into venue sponsorship and close the gap | 3 | 3 | 9 | Move fast on venue relationships, which are slower to copy than features |
| R4 | A large platform bundles sponsorship for free to defend its ticketing base | 2 | 4 | 8 | Accept it. Compete on venue service, not on price |

### Execution risks

| # | Risk | L | I | Score | Mitigation |
|---|---|---|---|---|---|
| R5 | Venues refuse to let a third party count their audience | 3 | 5 | **15** | Offer the count as a service to them, with their branding, and never publish without consent |
| R6 | Redemption rates are too low for sponsors to repeat | 4 | 4 | **16** | Design offers with the venue, not for it. Measure early. Kill bad offers fast |
| R7 | One person cannot sell and serve enough venues | 4 | 3 | 12 | Cluster venues geographically. Lagos traffic is a real cost |
| R8 | ARCON clearance slows campaigns past the sponsor's patience | 3 | 3 | 9 | Pre-cleared creative library per category |
| R9 | Payment splitting and reconciliation becomes a manual mess | 3 | 3 | 9 | Only start splitting when there are three venues. Before that, invoice and pay manually |
| R10 | Cash runs out before breakeven | 3 | 5 | **15** | ₦9m of runway assumed. Do not start without it, or start smaller |

### Legal and reputational risks

| # | Risk | L | I | Score | Mitigation |
|---|---|---|---|---|---|
| R11 | Marketing sent without valid consent | 3 | 5 | **15** | Consent verified before every send. Human approval on every message |
| R12 | Cross-border transfer without a basis | 2 | 4 | 8 | Host in Nigeria, or file the instrument first |
| R13 | A sponsor report overstates reach and is challenged | 3 | 4 | 12 | Counted numbers only. Estimates labelled |
| R14 | Refund dispute on a ticket sale | 2 | 3 | 6 | Do not sell tickets in the first model |
| R15 | A data breach at a venue | 1 | 5 | 5 | Hold no personal data, so there is little to breach |

### Technical risks

| # | Risk | L | I | Score | Mitigation |
|---|---|---|---|---|---|
| R16 | Attendees do not scan at all | 4 | 5 | **20** | Test before building. If scan rate is under 5 per cent, the product does not exist |
| R17 | Venue connectivity breaks the scan flow | 4 | 3 | 12 | Cached page, offline fallback, printed backup |
| R18 | WhatsApp message cost exceeds the sponsorship fee | 3 | 3 | 9 | Meter per campaign. Price messaging into the fee |
| R19 | The product is built before the commercial case is proven | 4 | 4 | **16** | This whole pack exists to prevent it. Build only after a paid pilot |

### Strategic risks

| # | Risk | L | I | Score | Mitigation |
|---|---|---|---|---|---|
| R20 | The business drifts into ticketing because it is familiar | 4 | 4 | **16** | Hold the sponsorship model. Ticketing is a later add-on, never the wedge |
| R21 | The "AI" framing attracts the wrong expectation and the wrong buyers | 4 | 2 | 8 | Drop the AI framing in customer conversations. Sell measurement |
| R22 | Owner attention moves to another product before month 6 | 3 | 5 | **15** | Set a decision date and honour it |

---

## 3. The five risks that actually matter

Filtering the register to the ones with a score of 15 or above:

| Rank | Risk | Score | What it means |
|---|---|---|---|
| 1= | R1, advertisers do not have the budget line | 20 | The business does not exist |
| 1= | R16, attendees do not scan | 20 | The product does not work |
| 3 | R6, redemption too low to repeat | 16 | Revenue is one-off, so no business |
| 3 | R19, building before proving | 16 | Money spent learning nothing |
| 3 | R20, drifting into ticketing | 16 | Entering the worst-margin, most crowded part of the market |
| 6= | R5, venues refuse counting | 15 | No supply |
| 6= | R10, cash runs out | 15 | Ends everything |
| 6= | R11, marketing without consent | 15 | Legal exposure with no upside |
| 6= | R22, attention moves | 15 | The most common failure, and the least discussed |

**Eight risks at 15 or above. Six of the eight are eliminated or made visible by the 30-day experiment.**

That is the argument for the experiment: not that it reduces risk in general, but that it specifically resolves the two 20s and two of the 16s.

---

## 4. The three ways this most likely fails

Written as narratives, because a score table hides the shape of failure.

### Failure mode 1 - the polite no

The owner signs three venues, sells four sponsorships, and then cannot sell a fifth. Sponsors say the campaign was fine but they have no budget line for it next quarter. Redemption was 2 per cent, which is not enough to defend. Revenue stalls at about ₦800,000 a year against ₦8m of cost. The business quietly stops.

**Early warning:** the first sponsor does not ask "can I do this again next month".

**Prevention:** ask that question explicitly after the first campaign. If the answer is not an immediate yes, the model is wrong.

### Failure mode 2 - the counting problem

Venues agree in principle and stall in practice. They will not let a stranger stand at the door. The events manager changes. The owner is in Lagos traffic four hours a day chasing a count. Three venues take four months instead of four weeks. Cash runs out before twelve venues.

**Early warning:** the second venue takes longer to close than the first.

**Prevention:** make the count the venue's own service, run by their staff, with the platform supplying the method and the report. Do not stand at doors.

### Failure mode 3 - the drift

The product gets built because building is comfortable. A ticketing flow appears because an organiser asked. A dashboard appears because it is satisfying. Six months later the business is a small, worse version of Tix Africa, with no sponsorship revenue and no venue relationships.

**Early warning:** the first code commit before a sponsor has paid.

**Prevention:** a written gate. No code until one sponsor has paid real money for a measured campaign.

---

## 5. What would make this a clear no

Stated in advance so the decision is not made by drift.

- Three venue operators in a row decline to participate.
- Three local businesses in a row decline to pay ₦100,000 for a sponsorship slot.
- Fewer than 5 per cent of attendees scan a code placed at a door.
- Fewer than 5 per cent of scans redeem an offer.
- ARCON clearance cannot be obtained within a workable timeline for a sponsor offer.
- The ₦9m of runway is not available and no smaller version exists.

**Any one of the first two is close to decisive. Any two together is decisive.**

---

## 6. What this register does not cover

- **Personal risks.** Time, health, family, other work. These are real and are not modelled.
- **Macro risk.** Naira movement, inflation, policy change. These affect the model but cannot be mitigated by a small business.
- **Competitor response.** Modelled only as R3 and R4, and both are low-probability in the first year because the beachhead is small enough to be ignored.
- **Reputational risk from a bad sponsor.** A sponsor who mistreats attendees damages the venue and the platform. This belongs in the contract, not the risk table.

---

## 7. What P7a establishes

1. Fifteen load-bearing assumptions. Four are low confidence, and two of those decide the business.
2. Twenty-two risks. Eight score 15 or above.
3. The two highest risks are advertiser budget and attendee scanning. Both are behavioural, both are cheap to test, and neither needs software.
4. The most likely failure is not dramatic. It is a polite no after four campaigns.
5. The second most likely failure is operational, not commercial: counting is harder than it looks.
6. The third is drift into building a worse version of an existing product.
7. Six of the eight top risks are resolved or made visible by the 30-day experiment.
