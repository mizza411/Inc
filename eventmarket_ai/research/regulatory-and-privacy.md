# P6b - Regulatory and privacy risk

Purpose: set out the legal obligations that attach to this business, and show which design choices reduce them.

This is not legal advice. It is a reading of the public rules, with the specific gaps named. Counsel should confirm anything the business intends to rely on.

---

## 1. The five regimes that apply

| Regime | What it governs | Who enforces |
|---|---|---|
| **Nigeria Data Protection Act 2023** | Any processing of personal data | Nigeria Data Protection Commission |
| **General Application and Implementation Directive 2025** | How the Act is applied, in force 19 September 2025 | NDPC |
| **ARCON advertising rules** | Advertising content, clearance before exposure | Advertising Regulatory Council of Nigeria |
| **FCCPA** | Consumer rights, refunds, misleading conduct | Federal Competition and Consumer Protection Commission |
| **Tax** | VAT on platform fees, and the small-business exemption | Federal Inland Revenue Service |

Each is treated below with what it requires and what it costs to comply.

---

## 2. Data protection

### 2.1 What the Act requires

**Lawful basis.** Every processing activity needs one. For this business there are only three that matter:

- **Consent**, for marketing and for any optional data.
- **Legitimate interest**, for security and fraud prevention, with a documented balancing test.
- **Contract**, for fulfilling a ticket or a voucher.

There is no basis for "we collected it at an event so we can use it for anything".

**Data minimisation.** Collect what is necessary for the stated purpose and no more. A scan count does not require a name.

**Purpose limitation.** Data collected to give someone a voucher cannot be reused to send them a different sponsor's offer without a fresh basis.

**Storage limitation.** Keep it only as long as the purpose needs. A scan token that is no longer needed can be deleted.

**Cross-border transfer.** Sections 41 to 43 (Part VIII) of the Act govern transfer abroad. An adequacy decision is one route, and submitting a Cross Border Data Transfer Instrument to the Commission for approval is another. The transfer must not proceed before the basis exists.

**Registration and audit.** Annual Compliance Audit Returns are due before 31 March each year under GAID 2025 Article 10.7 and 10.8. A controller processing under 200 data subjects at Ordinary High Level need not file a return but must renew registration annually.

### 2.2 The consent problem at the centre of the product

GAID 2025 Article 18(1)(a) requires consent for **any** direct marketing, in force since 19 September 2025. That has been analysed in commentary on Onimisi v GTCO (FHC/ABJ/CS/1181/2025), which is the case most often cited for the proposition that the requirement has real consequences.

Applied to this business, that produces three hard rules:

**Rule 1. An attendee who scans a code to get a voucher has not consented to marketing.** The purposes are different, and bundling them is not valid consent.

**Rule 2. An attendee list from event A cannot be used to market event B or a sponsor's product.** That is a new purpose and needs a new basis.

**Rule 3. A venue cannot consent on behalf of its attendees.** The venue has no authority to give away other people's marketing permission.

**The commercial consequence is significant and should be faced now.** The brief's "cross-event audience intelligence" depends on being able to reach the same people across events. Under Article 18(1)(a), that only works for people who actively opted in to being contacted. Everyone else can be counted but not contacted.

That is a real limit on the product. It is also a limit every competitor faces, which is why JUVE's attendee matching is a consent-based feature rather than a data sale.

### 2.3 What compliance actually costs

| Obligation | Cost | Frequency |
|---|---|---|
| Registration and annual renewal | Modest filing cost | Annual |
| Compliance Audit Return, if applicable | Filing preparation, possibly external | Annual, before 31 March |
| Consent capture and records | Engineering, 3 to 5 days | One-off build |
| Export and deletion handling | Engineering, 2 to 3 days | One-off build |
| Privacy notice | Drafting time | One-off, reviewed annually |
| Data Protection Impact Assessment, if the processing is high risk | Analysis time | One-off, and on material change |
| Cross-border transfer instrument, if hosting or processing abroad | Filing and approval time | One-off, and on change |
| Breach response process | Documentation | One-off |

**The single biggest cost saving available is to not hold personal data.** A scan that records only a random token and a timestamp, with no name, no phone and no email, sits at the low end of the regulatory burden. That is not a compromise on the product. It is the better product.

### 2.4 Data Protection Impact Assessment

A DPIA is likely required if the business:

- Builds profiles of individuals across events.
- Processes data at scale.
- Uses new technology in a way that creates risk.

**Recommendation:** run a short DPIA before the first cross-event feature, not before the pilot. The pilot, with a token-based count and no identity, does not need one.

---

## 3. Advertising regulation

### 3.1 ARCON

All advertisements in Nigeria must be cleared before exposure. The Advertising Standards Panel meets monthly, and an accelerated vetting route exists.

**What this means practically:**

- A sponsor's offer shown to attendees is an advertisement.
- It must be cleared before it is shown, or the business is exposing uncleared advertising.
- Monthly panel timing means a campaign must be planned weeks ahead, not days.

**This is a genuine operational constraint that most platform founders ignore.** A self-serve system where a sponsor uploads an offer and it goes live instantly is not compliant. Either the platform pre-clears a library of approved creative, or every campaign waits for vetting.

**Design consequence:** build a small library of pre-cleared offers per venue type, rather than a self-serve upload. That is slower to scale and faster to launch, and it is lawful.

**Gap:** the current ARCON vetting page and fee schedule were not captured in this pass (gap G2). They must be read before the first campaign.

### 3.2 The content rules that matter here

- No misleading claims about what a discount is worth.
- No fake scarcity.
- No advertising to children without care.
- Alcohol and gambling carry their own restrictions and should be excluded from a first pilot.

**Recommendation:** the first pilot runs with non-regulated categories only. Food, beverage without alcohol, retail, services, fitness. That removes a whole class of risk for a small amount of revenue.

---

## 4. Consumer protection

### 4.1 The refund right

FCCPA part 15 section 120 gives consumers a right to reasonably cancel advance bookings and reservations, with full refunds subject to reasonable cancellation charges. Where a price or promotion restricts the right to a refund, the consumer must be informed in writing.

**What this means for this business:**

- Any ticket sold through a platform carries a refund obligation.
- Any voucher sold as a paid product also carries one.
- A free voucher carries far less risk.
- A platform that holds funds and refuses refunds is exposed.

**Design consequence:** the venue sponsorship model in `revenue-model.md` is structurally safer than ticketing here, because the attendee is not buying anything from the platform. The sponsor pays the platform, and the attendee receives a free offer. There is no consumer contract to unwind.

That is a second reason, after margin, to prefer sponsorship over ticketing for the first model.

### 4.2 Misleading conduct

The FCCPA general standards for marketing apply. A sponsor report that overstates reach, or an offer that is not actually available, is a breach.

**Design consequence:** every number in a sponsor report must be a counted number, or it must be labelled an estimate. This aligns with the honesty requirement in the brief and with the law.

---

## 5. Tax

| Item | Position | Confidence |
|---|---|---|
| VAT rate | 7.5 per cent | High |
| Small-business exemption | ₦100m turnover threshold reported | Low, secondary source only (gap G15) |
| VAT on platform fees | Applies to the service fee | High |
| VAT on the pass-through of a venue share | Depends on whether the platform is agent or principal | Low, needs advice |

**The agent-or-principal question matters more than it looks.** If the platform collects a sponsor fee and passes 40 per cent to the venue, the VAT treatment differs depending on whether the platform is acting as the venue's agent or selling in its own name. Getting that wrong creates a liability that grows quietly.

**Recommendation:** get a written position on this before the first invoice, not after the first year.

---

## 6. The privacy design that makes the business defensible

This is the section that turns compliance from a cost into a product decision.

### Principle 1 - Count, do not identify

The audience product is a **count**, not a list.

- A venue wants to say "40,000 people came through last quarter". That is a count.
- A sponsor wants to know "how many of the 2,000 we reached redeemed". That is a count.
- Nobody in the chain needs a name to get value.

**A count has almost no regulatory burden. A list has a large one. Choose the count.**

### Principle 2 - Consent is asked once, at the moment of value

The attendee scans, sees the offer, and then sees a separate, single question: "Would you like to hear about offers like this again?" Yes or no. That is valid consent if it is freely given, specific and informed.

- Not bundled with the voucher.
- Not pre-ticked.
- Not required to enter.

### Principle 3 - No location history, ever

The brief already excludes this. The law reinforces it. Individual location histories are not needed for a count and are not lawfully available to this business.

### Principle 4 - Aggregate before anyone outside sees it

Reports shown to a venue or a sponsor must be aggregated. Minimum cell sizes should be enforced so that a report cannot be reverse-engineered to identify one person. A reasonable rule is no cell below 10 individuals.

### Principle 5 - Retention with a date on it

Scan tokens: 90 days, then deleted. Consent records: as long as consent is live plus a defined period. Campaign records: as long as tax law requires. Every category gets a date at creation, not at the point someone remembers.

### Principle 6 - No sale of personal data, in any framing

Not "anonymised", not "aggregated at the individual level", not "as part of a partnership". Aggregated counts only.

---

## 7. The regulatory risk table

| Risk | Likelihood | Effect | Mitigation |
|---|---|---|---|
| Marketing without consent | **High** if the product is built the obvious way | Enforcement, reputational damage, possible fine | Consent captured separately, verified before every send |
| Cross-border transfer without a basis | Medium | Compliance action, transfer halted | Host in Nigeria, or file the instrument first |
| Uncleared advertising shown | Medium | ARCON action, campaign pulled | Pre-cleared creative library, no self-serve launch |
| Refund dispute on a ticket sale | Medium | FCCPC complaint, chargeback | Prefer sponsorship over ticketing for the first model |
| VAT treatment of venue share wrong | Medium | Back-tax liability | Written advice before the first invoice |
| Report overstates reach | Medium | Consumer protection exposure | Only counted numbers. Label every estimate |
| Failing to file the annual return | Medium | Penalty | Calendar entry, 31 March |
| Data breach at a venue | Low | Notification duty, damage | No personal data held, so almost nothing to breach |

**Note the pattern.** Six of the eight risks are reduced to near zero by one design decision: do not hold personal data. That is not a coincidence. It is the cheapest compliance strategy available, and it happens to produce a better product.

---

## 8. What must be settled before the first naira is earned

In order:

1. **Written VAT position** on the venue revenue share, agent versus principal.
2. **Privacy notice** drafted and published.
3. **Consent wording** for the one question at the scan, reviewed.
4. **ARCON position** on whether a sponsor's offer needs clearance, and if so, the process and timeline.
5. **Hosting location decision**, and the transfer instrument if outside Nigeria.
6. **Retention schedule** written down with dates.
7. **Registration** with the NDPC if not already done.

None of these blocks the manual pilot, because the manual pilot collects no personal data. All of them block the software product.

---

## 9. What P6b establishes

1. Five regimes apply: NDPA 2023, GAID 2025, ARCON, FCCPA and tax.
2. GAID 2025 Article 18(1)(a) requires consent for any direct marketing, which caps the cross-event intelligence idea at people who opted in.
3. ARCON clearance before exposure makes self-serve advertising non-compliant. A pre-cleared creative library is the lawful design.
4. FCCPA refund rights make ticketing riskier than sponsorship for a first model.
5. Cross-border hosting requires an adequacy decision or an approved transfer instrument.
6. Not holding personal data removes most of the burden, and it is a better product rather than a compromise.
7. Seven specific items must be settled before the first naira of software revenue. None blocks a manual pilot.
