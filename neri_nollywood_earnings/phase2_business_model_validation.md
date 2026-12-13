# NERI Phase 2 - Business Model Validation

**Prepared:** 12 December 2026
**Status:** Phase 2 deliverable. Phase 1 approved by the owner on 12 December 2026. No code exists. No code will be written until Phase 3 is approved.
**Backlog:** `.cursor/rules/task_neri_nollywood_earnings.md`
**Reads with:** `neri_nollywood_earnings/phase1_market_research.md`

---

## What Phase 2 does

Phase 1 established that the money is with companies and the law blocks collection. Phase 2 turns that into a decision. Four things happen here.

1. A legal gate runs **before** any scoring, so a model cannot win on paper while being impossible in law.
2. Five options are scored on ten weighted axes, each score carrying a written reason.
3. Willingness to pay is designed as a test, never asserted.
4. Unit economics are built as a model with named blanks, and the break-even count is calculated for each price point.

---

## Section 1 - The legal gate, which scores first

The gate is pass, conditional, or fail. A fail is removed from the ranking regardless of its commercial score. This is deliberate. Phase 1 found that section 88 of the Copyright Act 2022 reserves collective licensing and collection to an approved collective management organisation, and section 69(2) deems performer rights transferred to the producer.

| Model | Gate | Reason |
|---|---|---|
| A. Actor platform | **Conditional pass** | Passes only while it stores and displays a performer's own contract. Fails the moment it collects, chases, or asserts an amount owed. The line is thin and a product decision could cross it by accident. |
| B. B2B production SaaS | **Pass** | Records terms between two parties who already have a contract. Never asserts an entitlement. Never touches collective licensing. |
| C. Negotiation and admin agency | **Conditional pass** | Passes as administration and negotiation on behalf of a named client. Fails if it slides into legal advice, which is reserved work. Needs a written scope that stops at the boundary. |
| D. Broad rights infrastructure | **Fail** | Requires collective licensing authority a private company cannot obtain. Also requires a data layer that does not exist yet. Removed from scoring as a starting model. |
| E. Hybrid, B core with C services | **Pass** | Inherits B's clean position. The C layer stays inside the same written scope as C above. |

**D is not deleted, it is deferred.** It is the correct destination and the wrong door. It re-enters the ranking only after the data layer exists.

---

## Section 2 - The weighted scorecard

Ten axes, weights summing to 100. Each model is scored 1 to 5. Weighted points are score multiplied by weight divided by 5.

Weights are set so that a legal stop outweighs everything, and so that willingness to pay outweighs raw market size. That ordering follows Phase 1, where the largest population, actors, had the weakest ability to pay.

| Axis | Weight | Why this weight |
|---|---:|---|
| Legal defensibility | 20 | A legal stop is fatal and unrecoverable. It scores first and it scores heavy. |
| Willingness to pay | 15 | Phase 1 showed demand and ability to pay point in opposite directions. |
| Commercial viability | 15 | The owner's stated priority is a viable business, not an elegant product. |
| Market demand | 10 | Necessary but not sufficient, so it carries less than the two above. |
| Revenue potential | 10 | Ceiling matters for the choice between a small business and a big one. |
| Data availability | 8 | Phase 1 found the data gap is the real industry problem. |
| Execution risk, 5 means low risk | 7 | Inverted so a higher score is always better. |
| Scalability | 6 | Services scale badly, software scales well. |
| Automation | 5 | The brief requires minimal manual operation. |
| Competition, 5 means weak field | 4 | Lowest weight because NKO is new and unknown in scope. |

### 2.1 Scores with reasons

| Axis | A Actor | B B2B SaaS | C Agency | D Infrastructure | E Hybrid |
|---|---:|---:|---:|---:|---:|
| Legal defensibility | 1 | 5 | 3 | 1 | 5 |
| Willingness to pay | 1 | 4 | 4 | 2 | 4 |
| Commercial viability | 2 | 4 | 3 | 1 | 4 |
| Market demand | 3 | 4 | 3 | 1 | 4 |
| Revenue potential | 1 | 3 | 3 | 2 | 4 |
| Data availability | 2 | 3 | 5 | 1 | 4 |
| Execution risk | 2 | 3 | 3 | 1 | 2 |
| Scalability | 4 | 3 | 1 | 2 | 3 |
| Automation | 4 | 4 | 1 | 2 | 3 |
| Competition | 2 | 2 | 5 | 5 | 3 |
| **Weighted total of 100** | **37.4** | **76.2** | **63.4** | **30.4** | **78.2** |

### 2.2 The reasons, axis by axis

**Legal defensibility.** A scores 1 because its natural marketing sentence, "find out what you are owed", is exactly the sentence section 88 forbids. B scores 5 because a record of an agreement is not a claim on money. C scores 3 because negotiation on behalf of a client is lawful but the line into advice is easy to cross and hard to police. D scores 1 on the collective authority point. E scores 5 by inheriting B.

**Willingness to pay.** A scores 1. There is no source in Phase 1 showing Nigerian actors pay for software, and the segmentation shows the largest group has the least money. B scores 4 because companies already spend on admin and already pay people to reduce risk. C scores 4 because clients pay for an outcome, which is easier to justify than a tool. D scores 2 because the buyers would be institutions with long procurement. E scores 4.

**Commercial viability.** A scores 2. Reach is cheap, revenue per head is not there. B scores 4 because the buyer is incorporated and can sign. C scores 3 because it is a people business with a capacity ceiling. D scores 1 because nothing can be sold before the data exists. E scores 4.

**Market demand.** A scores 3 because the pain is real even though the wallet is thin. B scores 4 because Phase 1 confirmed the pain by name, through Odugbemi's "there is no payment structure" and the NFVCB data-void statement. C scores 3 because demand is real but the market for a formal agency is thin today. D scores 1. E scores 4.

**Revenue potential.** A scores 1. B scores 3, capped by a customer base of hundreds, not millions. C scores 3, capped by headcount. D scores 2, high ceiling but unreachable now. E scores 4 because the services layer adds revenue per client on the same base.

**Data availability.** A scores 2 because the performer brings one contract and nothing else. B scores 3 because the customer supplies documents but the corpus builds slowly. C scores 5 because a client hands over the entire project file, which is the fastest route to a contract corpus. D scores 1. E scores 4 because the services layer is the data engine for the software layer.

**Execution risk.** A scores 2 because the build is easy and the monetisation is close to impossible. B scores 3, a normal software risk. C scores 3 because delivery quality depends on people. D scores 1, it is a multi-year infrastructure play. E scores 2 because it runs two businesses at once, and that is the honest weakness of the recommended option.

**Scalability.** A scores 4, consumer software scales. B scores 3 because each new company needs onboarding and document cleanup. C scores 1, it is hours for naira. D scores 2. E scores 3.

**Automation.** A scores 4. B scores 4 because extraction and reminder rules do the work. C scores 1 because the work is judgement. D scores 2. E scores 3, dragged down by the services layer.

**Competition, 5 means a weak field.** A scores 2 because free WhatsApp groups and guild advice occupy the space. B scores 2 because NKO launched in December 2026 and overlaps on production money tracking. C scores 5 because no formal negotiation and administration agency for Nollywood was found in any source opened. D scores 5 only because nobody can enter yet. E scores 3.

### 2.3 What the table says

E wins at 78.2 against B at 76.2. The gap is 2.0 points, which is inside the noise of a judgement-based scorecard. That matters and should be said plainly.

**E does not beat B on merit. E beats B because the services layer solves B's weakest axis, data availability, and pays for the build while the data accumulates.** Remove the data argument and B and E are the same business.

That is the real finding. The hybrid is not a bigger idea than B. It is B with a funding and data-acquisition mechanism bolted on.

---

## Section 3 - Willingness to pay, as a test

Nothing in this section is a claim about what anyone will pay. It is a set of instruments to find out.

### 3.1 The rule that governs every conversation

Ask about the **last time**, never about the **hypothetical time**. A question about what someone would pay produces a polite number. A question about what they did last month produces a fact.

Three things must never be said in an interview.

1. Do not say royalties. It is legally loaded and it invites a false expectation.
2. Do not say we will recover money for you. Phase 1 established most performers have no claim to recover.
3. Do not say AVRS. The interview is not about the collective and must not appear to compete with it.

### 3.2 Producer interview, 10 companies, 45 minutes each

| # | Question | What it tests |
|---|---|---|
| 1 | Walk me through the last film you produced. Who did you pay, and how did you keep track? | The current process, in their own words |
| 2 | Where does that record live today? Show me if you can. | Whether any record exists |
| 3 | Tell me about the last time a payment went wrong or a balance was disputed. What did it cost you in money and in time? | Whether the pain is priced |
| 4 | Who on your team spends the most time on cast paperwork? How many hours a week? | Labour cost that can be replaced |
| 5 | What do you do today when a distributor asks for proof of rights on a title? | The licence record gap |
| 6 | Have you ever lost a deal or a payment because a document was missing? | Willingness to pay, anchored in a real loss |
| 7 | What did you spend on the last problem like this, including your own time? | The reference price |
| 8 | If a system kept every cast contract and every balance in one place, what would have to be true for you to move to it? | Adoption conditions, not price |
| 9 | Here are four monthly prices. Which one is clearly too cheap to trust, and which is clearly too expensive? | The price ladder, without a yes or no |
| 10 | Who signs off on a new monthly cost, and what is the process? | Whether the buyer is in the room |

### 3.3 Agency interview, 5 firms, 40 minutes each

Same first seven questions, then these.

| # | Question | What it tests |
|---|---|---|
| 8 | How many clients do you manage, and how do you track what each one is owed? | Capacity and the real roster size |
| 9 | Do clients ask you to negotiate fees, or only to find work? | Whether the C model has a market |
| 10 | What would you charge for contract administration, and who pays, you or the client? | The services pricing model |

### 3.4 Actor interview, 15 actors across three tiers, 25 minutes each

Actors are interviewed to test the free view, not to test a subscription.

| # | Question | What it tests |
|---|---|---|
| 1 | Do you have a copy of the contract for the last film you acted in? Where is it now? | Whether a record exists |
| 2 | Do you know what that contract says about how long the producer can license the film? | The core visibility gap |
| 3 | How were you paid, in what parts, and how do you know you were paid in full? | The evidence trail |
| 4 | Have you ever asked a producer for a document and been refused? What happened? | Whether trust is the blocker |
| 5 | If your own contract was readable in one screen, would that change anything for you? | Value of the free view, with no price attached |

Question 5 is the only one that approaches value, and it deliberately carries no price. The purpose is to see whether the free view is worth building at all.

### 3.5 The price ladder

Four rungs, presented as a forced choice between too cheap and too expensive, never as a yes or no.

| Rung | Monthly | Reasoning |
|---|---:|---|
| 1 | ₦25,000 | Below the calculated floor. Included to see whether it reads as untrustworthy or as a bargain. |
| 2 | ₦60,000 | Just under the proposed base. The reference point for negotiation. |
| 3 | ₦120,000 | About the cost of one shooting day on a mid-tier production. The stretch rung. |
| 4 | ₦250,000 | Deliberately high. Included to find where the ladder breaks and to catch a buyer with a bigger problem than assumed. |

Plus one non-monthly option, **₦150,000 per film**, because a production company thinks in films, not months, and a per-film price matches how they already budget.

The reasoning behind the rungs comes from Section 4, not from a guess. Section 4 shows ₦25,000 to ₦30,000 fails on margin and ₦75,000 to ₦120,000 works. The ladder is built to straddle the floor that the arithmetic sets.

**These are test prices, not findings.** No figure in this table has been validated by a single conversation.

### 3.6 Payment mechanism, the assumption to confirm

Phase 1 did not establish how Nollywood companies prefer to be billed. This is an assumption and it must be confirmed in the interviews, question 10 above or a follow-up.

| Assumption | Confidence | How to confirm |
|---|---|---|
| Production companies pay suppliers by bank transfer, not card | Medium, inferred from how the industry settles fees, not sourced | Ask in question 7 and 10 |
| Part payments are normal and undocumented | High, consistent with the section 69 payment structure finding | Ask question 3 |
| A monthly recurring debit is unusual and a per-project invoice is normal | Medium | Ask question 10 |
| Invoicing requires a registered company and a proper receipt | High, since distributor and NFVCB licences already require a limited company | Ask question 10 |

**Design consequence, stated before the interviews happen.** If the monthly debit assumption is wrong, the product should bill per film, and the pricing model should move from subscription to per-production. That is a product decision, not a billing detail.

---

## Section 4 - Unit economics with the blanks named

### 4.1 The variables

| Variable | Value used | Status |
|---|---|---|
| Price per company per month | ₦30,000 / ₦75,000 / ₦120,000 | Test prices, not validated |
| Contracts per company per month | 25 | Assumption for a company running two to four films a year |
| Extraction cost per contract | ₦150 / ₦500 / ₦1,500 | **Blank.** No vendor quote has been obtained. Sensitivity shown instead. |
| Support hours per company per month | 1.5 | Assumption, to be measured in the pilot |
| Loaded support cost per hour | ₦5,000 | Assumption. A ₦600,000 monthly salary over 160 hours is about ₦3,750, loaded upward for overhead. Band ₦3,000 to ₦8,000. |
| Infrastructure and storage per company per month | ₦1,500 | Assumption. Small, and not the risk. |
| Customer acquisition cost | **Blank** | Cannot be known before the pilot |
| Fixed monthly cost of a three-person team | ₦2,500,000 | Assumption, used only for break-even |

### 4.2 Gross margin, three prices by three extraction costs

At 25 contracts, 1.5 support hours and ₦1,500 infrastructure.

| Price | Extraction ₦150 | Extraction ₦500 | Extraction ₦1,500 |
|---|---:|---:|---:|
| ₦30,000 | ₦17,250, 57% | ₦8,500, 28% | **-₦16,500, negative** |
| ₦75,000 | ₦62,250, 83% | ₦53,500, 71% | ₦28,500, 38% |
| ₦120,000 | ₦107,250, 89% | ₦98,500, 82% | ₦73,500, 61% |

### 4.3 Break-even accounts

Fixed cost of ₦2,500,000 a month divided by gross margin per account.

| Price and extraction cost | Margin per account | Accounts to break even |
|---|---:|---:|
| ₦30,000 at ₦500 | ₦8,500 | **294** |
| ₦75,000 at ₦500 | ₦53,500 | **47** |
| ₦75,000 at ₦1,500 | ₦28,500 | **88** |
| ₦120,000 at ₦500 | ₦98,500 | **26** |

**This is the single most important calculation in Phase 2.**

At ₦30,000 the business needs 294 paying companies to break even. Phase 1 could not find a source for how many production companies exist, only an assumption of 300 to 600. Needing 294 of a possible 300 to 600 is not a plan.

At ₦75,000 the business needs 47. That is achievable inside a market of hundreds.

So **the price floor is not a marketing choice. It is set by the arithmetic, and it is somewhere above ₦30,000.** Any go-to-market plan that opens with a cheap tier is a plan to work twice as hard for the same money.

### 4.4 The variable that can kill it

Extraction cost per contract is a blank, and it is the variable that decides the business. At ₦500 per contract the base case works comfortably. At ₦1,500 per contract with 25 contracts a month, a ₦75,000 account returns 38 percent, and a ₦30,000 account loses money.

Three things follow, and they are requirements, not options.

1. **Get one vendor quote before Phase 3.** This is the cheapest single action available and it removes the biggest unknown.
2. **Extraction runs once per document, not on every view.** The stored result is the asset. Re-running extraction on a document already processed is waste.
3. **Volume is metered or capped.** A company uploading 200 contracts a month cannot be served at the same price as one uploading 25. The cap is a commercial control, not a technical limit.

### 4.5 What stays blank on purpose

- Customer acquisition cost. Needs the pilot.
- Churn. Needs at least three months of live accounts.
- Extraction field accuracy. Needs the twenty real contracts.
- Support hours per company. Needs one pilot month of measurement.

Filling any of these from a guess would make the model look finished and be wrong. They stay blank until measured.

---

## Section 5 - Recommendation

### 5.1 The pick

**Model E, the hybrid, run in a deliberate order.**

- **Layer 1, the software.** Contract register, obligation tracker and licence record for production companies. This is the product, and it is what eventually scales.
- **Layer 2, a capped services desk.** Contract administration and negotiation for three clients at a time, priced per project. This pays for Layer 1 and, more importantly, it collects the contract corpus that Layer 1 cannot get any other way.
- **Layer 3, the performer view.** Free, inside a business account. Never sold to an actor, never framed as money owed.

The order matters. Layer 2 is not a fallback, it is the data acquisition engine. Phase 1 established that no dataset of Nollywood contract clauses exists. Twenty contracts collected through a services engagement are worth more to this business than two hundred free sign-ups.

### 5.2 Why not pure B

Pure B scored 76.2 and is the cleaner business. It loses because its customer supplies documents slowly, one project at a time, and the company has no revenue while that corpus is thin. The services layer fixes both problems at once.

If the owner wants the simpler company, pure B is a defensible choice and should not be argued out of. The cost is roughly six to nine months of runway before the data is useful.

### 5.3 Why not C alone

C scored 63.4 and is capped by headcount. It is also the option with the weakest competition, which is attractive, and the strongest on data, which is the industry's real scarcity. That combination makes it the best **first month** and the worst **third year**.

### 5.4 The first ninety days

| Weeks | Work | Done when |
|---|---|---|
| 1 to 2 | Interviews. 10 producers, 5 agencies, 15 actors. Use the scripts in Section 3. | Every script completed and written up, including the refusals |
| 2 to 3 | Collect 20 real contracts, under an NDA, from interview volunteers or the first services client. | 20 documents on disk, lawfully held |
| 3 to 4 | Get one extraction vendor quote at the real document volume. Replace the blank in Section 4.1. | A per-document cost figure, not an estimate |
| 4 to 5 | Test extraction on the 20 contracts by hand first, measuring field accuracy before writing any code. | An accuracy percentage per field |
| 5 to 8 | One screen, built narrowly. Contract register with obligations. Shown to five producers. | Five reactions, including the negative ones |
| 8 to 12 | One pilot company, one real film, one real payment run, measured against the week 1 baseline. | Support hours, extraction cost and accuracy all measured, not assumed |

Note what does not happen in ninety days. No login system, no tenancy model, no dashboard. One screen and one pilot. Phase 6 exists for the rest.

### 5.5 Kill criteria, with numbers attached

Stop, or change direction, when any of these is true.

| Signal | Threshold | What it means |
|---|---|---|
| Producer interest | Fewer than 3 of 10 say yes to a paid pilot at ₦75,000 | The willingness-to-pay assumption fails |
| Extraction accuracy | Below 80 percent usable fields on 20 real contracts | The core feature does not work on real documents |
| Extraction cost | Above ₦1,000 per contract with no cheaper path | The margin in Section 4.2 collapses |
| Support load | Above 3 hours per company per month | The business cannot scale past a handful of clients |
| Services demand | Fewer than 2 agencies or producers buy the services desk | The data engine does not start |
| Scope drift | Any pilot client asks for royalty collection or money recovery | The legal gate in Section 1 is being crossed |

### 5.6 Continue criteria

Proceed to Phase 3 when all four hold.

1. At least 3 of 10 producers accept a paid pilot at ₦75,000 or above.
2. Extraction reaches 80 percent usable accuracy, with human confirmation, on real documents.
3. Extraction cost lands at or below ₦1,000 per contract.
4. At least one services client signs, giving lawful access to a contract corpus.

### 5.7 The ninety-day cost

Agent time only, no owner money. Phase 2 was 270 minutes. The ninety-day plan above is roughly Phase 3 plus the first half of Phase 4, already estimated at 570 minutes across the existing plan.

---

## Section 6 - What Phase 2 changed from Phase 1

Three things moved.

1. **The hybrid replaced pure B as the recommendation.** Phase 1 ranked B first. Phase 2 found that B's weakest axis, data availability, is exactly what the services layer solves, and that the services desk also funds the build. The change is evidence-led, not a preference.

2. **The price floor became a calculated number instead of a marketing opinion.** ₦30,000 per month requires 294 accounts to break even. ₦75,000 requires 47. That calculation is new in Phase 2 and it constrains everything downstream.

3. **Extraction cost became the named existential variable.** Phase 1 treated extraction as a feature. Phase 2 shows it is the variable that decides whether a ₦75,000 account is a 71 percent margin or an 8 percent margin.

## Section 7 - What Phase 2 did not establish

Named as gaps, not filled.

| Wanted | Status |
|---|---|
| Actual willingness to pay | Not tested. No interview has been run. |
| Extraction cost per contract | Blank. One vendor quote would close it. |
| Extraction accuracy on real Nollywood documents | Unknown. Requires the twenty contracts. |
| Customer acquisition cost | Blank. Requires the pilot. |
| Number of production companies with real budgets | Still only the Phase 1 assumption of 300 to 600. |
| Preferred billing mechanism | Assumption only, listed in Section 3.6. |
| Whether a services desk can be staffed at the assumed cost | Assumption. Depends on who does the work. |

## Assumptions carried forward

1. 300 to 600 production companies have real budgets.
2. 25 contracts per company per month is a fair average.
3. 1.5 support hours per company per month is achievable.
4. A services desk can be run at three clients at a time without blocking the software.
5. Producers will accept a first meeting at 45 minutes and will show their current record.
6. Twenty real contracts can be obtained lawfully under an NDA inside two weeks.

---

## Decision requested

Phase 3, product requirements and user journeys, 225 minutes. It starts only on owner approval of this document.

If any part of the recommendation is rejected, Phase 2 does not need to be rewritten. The scorecard in Section 2 stands and the owner can pick a different row from it with the reasons already on record.
