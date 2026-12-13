# Slice 4 gate tools

The three tools that turn the twenty-contract collection into a repeatable
checklist. These are working papers, not legal advice. The NDA itself must be
reviewed by a lawyer before the first document is shared.

The gate: twenty distinct real contracts, held lawfully under an NDA, tested by
hand for extraction accuracy before slice 4 writes any code. The bar is 80
percent usable fields.

---

## Tool 1 - NDA checklist

A one-page NDA must be signed by each source before anything is shared. Tick
each line when it is present in the NDA.

- [ ] Names both parties, and who signs on behalf of each.
- [ ] States the one permitted purpose: measuring whether contract text can be
      extracted into fields. Nothing else.
- [ ] States the documents stay the property of the source. No ownership moves.
- [ ] States the platform will not publish, sell, or sublicence the documents.
- [ ] States the platform may store the documents only as long as the accuracy
      test needs them, and must delete them on the source's written request.
- [ ] States redacted copies are acceptable, and the source may redact before
      sharing.
- [ ] States the platform will not identify the source in any report without
      written permission.
- [ ] States how long the NDA lasts, and how the documents are returned or
      destroyed at the end.
- [ ] Names the governing law and the country whose courts would hear a dispute.
- [ ] States a breach lets the source demand deletion and stop further use.

A missing line is not a blocker if the source and the lawyer agree the same
protection exists another way. But the first five lines above are the floor.
Without them, do not collect that document.

---

## Tool 2 - Redaction checklist

Run this on every document before it is received, and again before anything is
stored. Redact means black out or remove, not just hide in a viewer.

- [ ] Bank account numbers.
- [ ] BVN.
- [ ] National ID, passport, driver licence, and voter card numbers.
- [ ] Home addresses.
- [ ] Next of kin names and contact details.
- [ ] Phone numbers, except the last four digits when a contact is needed.
- [ ] Email addresses, unless one is needed to reach the signatory.
- [ ] Photographs of any identity document.
- [ ] Any third party's personal data that is not part of the contract itself.

Keep in the document, because the accuracy test needs them:

- [ ] The performer name, producer name, project title and role name.
- [ ] The fee, currency, payment schedule and payment terms.
- [ ] The shoot dates.
- [ ] The rights term, territory and exclusivity wording.
- [ ] The credit obligation wording.
- [ ] The governing law line.
- [ ] The signatures and dates. These prove the document is real, so they stay.

---

## Tool 3 - Accuracy-tracking sheet

The sheet is `slice4_accuracy_sheet.csv`, one row per contract. Each of the
fifteen field columns takes one letter:

| Mark | Meaning | Counts as usable |
|---|---|---|
| C | correct as extracted | yes |
| R | corrected by hand, source span kept | yes |
| V | vague, no reliable value | no |
| - | not present in this contract | no |

The fifteen fields come from Phase 4, section 4.2, unchanged:

`performer_name`, `producer_name`, `project_title`, `role_name`, `fee_total`,
`currency`, `payment_schedule`, `payment_terms_days`, `shoot_start`,
`shoot_end`, `rights_term_years`, `territory`, `exclusivity`,
`credit_obligation`, `governing_law`.

Usable percent is `(C + R) / 15`. The gate passes when the average across the
twenty contracts is at or above 80 percent. A field the contract does not
contain is marked `-` and still counts against the denominator, because the
extraction has to be right about the absence too.

The first row in the CSV is an example, filled with the Phase 5 demo line:
twelve correct, two corrected, one vague.
