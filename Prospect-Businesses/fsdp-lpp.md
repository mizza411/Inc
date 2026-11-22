# FSDP-LPP (Federal Sensitive Document Protection and Leakage Prevention Platform)

**Status:** prospect  
**Added:** 2026-11-22  
**Source run:** not from a daily formulation dump — owner track **GOV-SENSDOC-PROTECT-1** under `../gov_sensitive_document_protection/`  
**Related research (optional pointer only — do not move files):** `../gov_sensitive_document_protection/` (`GOV_PILOT_PROPOSAL.md`, `ONE_PAGER_LEAVE_BEHIND.md`, `CONCEPT_BRIEF.md`, `ARCHITECTURE.md`, `COMMERCIAL_VS_BESPOKE.md`, `PILOT_90_DAY_PLAN.md`, `COSTS_RISKS_ROADMAP.md`, Word siblings)

> Graduation into `Started-Businesses/` requires **explicit user approval**. Agents must not auto-graduate this file.

## Problem

Federal MDAs lose control of sensitive paper and digital documents through phone photos of screens and paper, uncontrolled copy or print, USB and personal email, walk-outs, and weak custody. Tools are often bought in silos and oversold as if leaks can be made impossible. Government needs a joined physical-plus-digital operating model with prevention where feasible, detection, forensic tracing, and accountability.

## Why this is a prospect

- **Urgent / expensive / frequent:** classified and sensitive document leakage damages national interest, procurement integrity, and trust
- Fits Nigeria now: MDAs already buy pieces (IAM, CCTV, print, endpoint) but lack a vendor-neutral joined programme and honest residual-risk language
- Fits B2G operator path: sell a **90-day one-agency / one-department pilot** (~150 users planning sketch), then expand on measured results
- Commercial intent locked: **monetize, sell to FG / MDAs**. Original offer. Option B thin local platform on Option A commercial components. Not a cloned foreign product brand
- Working pack already exists: concept brief, architecture, commercial vs bespoke, NG roles, intl benchmarks, policies/KPIs/testing, 90-day plan, costs/risks/roadmap, gov proposal, one-pager, Word rebuilds
- **Hard rule:** no absolute leak/photography guarantee. No exploit or bypass how-tos. Watermark ≠ automatic guilt. MDM cannot reliably stop personal phones

## MVP sketch

- **Scope:** Proposal and pilot design only in this track (docs). Live stack later as a separate parent if accepted. Pilot design: one Federal agency (blank), one department (blank), about 150 users, two secure rooms, Restricted/Confidential/Secret in scope, Top Secret out
- **Est. cost (USD):** planning pilot band lives in `../gov_sensitive_document_protection/COSTS_RISKS_ROADMAP.md` (must be validated by tender). Owner pilot fee stays `(blank)` in tracked sell blanks and local quote letter only
- **Platforms:** vendor-neutral integrate DLP/DRM/secure viewer/UEM/IAM/SIEM + physical custody/print/rooms. Bespoke glue: classification registry, custody-to-forensics workbench, disclosure/declassification hooks. No Hub / tray / auto-launch unless owner opts in later
- **Target:** one non-defence Federal department with Confidential/Secret holdings and executive sponsorship first, then Wave 1 MDAs after day-90 scorecard
- **Regulatory / role notes:** Host agency owns pilot. ONSA/DSS/OHCSF/NITDA/NDPC/ngCERT and others as in `NG_INSTITUTIONS_AND_ROLES.md`. MoJ verifies statutes. BPP oversees procurement

## Next validation

| Date | Action | Done? |
|------|--------|-------|
| 2026-11-29 | Fill leave-behind / proposal blanks (agency, department, vendor contact, pilot fee in local quote) | [ ] |
| 2026-12-13 | Book 45-minute sponsor + ICT + security meeting for one named department (rooms + user group) | [ ] |
| 2026-12-27 | Steering path / MoU or written pilot approval path clear, or park / pivot decision | [ ] |

## Notes

- Sell pack: `../gov_sensitive_document_protection/GOV_PILOT_PROPOSAL.md`, `ONE_PAGER_LEAVE_BEHIND.md` (+ `.docx`)
- Task satellite: `../.cursor/rules/task_gov_sensdoc_protect.md`
- Funding sibling: `fsdp-lpp-funding.md` (blanks only in tracked file)
- Do not graduate to `Started-Businesses/` until the owner explicitly approves
- Do not merge with GOV-IRON-THEFT-1, Digi cyber tray, or SME workshop loss-prevention
