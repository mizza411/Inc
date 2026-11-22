# GOV-SENSDOC-PROTECT-1 — Federal Sensitive Document Protection & Leakage Prevention (FSDP-LPP)

**Status:** 🟢 **Phases 0–9 ✅** (2026-11-22) — proposal pack + one-pager complete. Agency blanks and send still owner-owned.  
**Product short name:** FSDP-LPP  
**Attempt (Phase 9):** 1  
**Attempt (task-file sync to FSDP+Nu):** 1  
**Attempt (Nu.md absorb / merge-delete):** 1  
**Attempt (FSDP absorb / merge-delete):** 1  
**Attempt (Phase 1):** 1  
**Attempt (Phase 0):** 1  
**Attempt (backlog write):** 1  
**Authoritative backlog:** **this satellite only**  
**Main `task.md`:** **not referenced** (overloaded). Do **not** add a pointer there.  
**Repo:** `C:\dev\Inc`  
**Folder (locked Phase 0):** `gov_sensitive_document_protection/` at Inc root  
**Delete when:** Phases 0–8 done (Phase 9 optional) + owner has used the proposal pack — then **delete this satellite**. Fold nothing into main `task.md`.

**Owner ask (2026-11-22):** Comprehensive **concept and pilot proposal** for a Federal Government Sensitive Document Protection and Leakage Prevention Platform (physical + digital across MDAs). Vendor-neutral. 90-day controlled pilot in one agency / one department / defined users. Honest framing: prevent where feasible, detect, trace, accountability — **not** a claim that photography or leaks can be made impossible. Not a simple screenshot-blocker app.

**Sibling / do not merge**

| Track | Why separate |
|-------|----------------|
| **GOV-IRON-THEFT-1** | Different B2G offer (iron asset theft), different folder |
| **NU-WORKSHOP-PILOT-1** | SME loss-prevention workshop pack, not FG classified docs |
| **DC-SEC-NG-*** | Data-centre teaching packs, not MDA document leakage |
| Digi cyber tray / DLP product code | This track is **proposal docs** in Inc, not Digi tray code |

---

## Commercial intent (locked 2026-11-22)

- [x] Owner locked: **monetize / sell to FG or MDAs** (menu **6**)  
  - Original offer pack — do **not** clone a foreign product brand or reuse a competitor’s product name/logo.  
  - Commercial-friendly libraries and commercial product **categories** OK as cited building blocks (illustrative examples only, not mandated brands).  
  - Delivery framing: **Option B** thin Nigerian government-specific platform (glue) on **Option A** procured commercial components.  
  - Prospect note under `Prospect-Businesses/` only after a later explicit pick (not auto).  
  - Real ₦ pilot fees stay blank in tracked docs; local quote letter only. Planning USD bands may live in `COSTS_RISKS_ROADMAP.md`.

## Owner locks (locked Phase 0 — 2026-11-22, menu **4**)

| Lock | Value |
|------|--------|
| Deliverable | Concept + pilot **proposal documents** (markdown + Word via existing pandoc path if wanted). **Not** building the live platform in v1 of this track |
| Honesty frame | Prevent / detect / trace / account. Make disclosure difficult, detectable, attributable, investigable. Explicit residual risk: unmanaged personal cameras, memorize/transcribe, DLP blind to phone photos of screens/paper |
| Scope v1 | One Federal agency, one department, defined user group (~150 planning sketch), 90-day plan |
| Architecture | Vendor-neutral six-layer reference architecture. MDA federation (central platform ≠ cross-MDA read). Integrate commercial DLP/DRM/MDM/UEM, IAM, SIEM, physical security |
| Watermark due process | Watermark identifies session/copy candidate. Not automatic proof of guilt |
| Sell spine | Secure viewing + dynamic forensic watermarking + digital leakage prevention + physical document controls |
| Code / tray / Hub | **Out of scope** until a later parent after proposal acceptance |
| Auto-launch | No |
| Secrets / money | No owner ₦ figures in tracked files. Cost bands illustrative or blanks for local quote |
| Folder | `gov_sensitive_document_protection/` |
| Main `task.md` | No pointer |

---

## Recommendations (agent — keep modular so one phase does not break another)

### A — Requirements

**Product (this track):** A government-facing **concept + pilot proposal pack** (FSDP-LPP), not a deployed MDA platform.

**Must-have proposal sections (owner ask + FSDP/Nu absorb)**

1. Physical controls: classification, secure rooms, recording-device restrictions, physical access, custody tracking, secure print, forensic watermarking, controlled disposal  
2. Digital controls: DLP, DRM, secure viewing, IAM, endpoint control, forensic watermarking, audit logging, security incident monitoring  
3. MDM/UEM for **government-issued** devices (camera restrict, app control, encryption, transfer policy) + explicit limit vs personal unmanaged devices  
4. Vendor-neutral architecture integrating existing FG infrastructure + commercial products, with MDA federation  
5. Controlled pilot: one agency, one dept, defined users, 90-day plan, stakeholders, policies, costs, procurement, privacy, KPIs, controlled testing (incl. watermark survival), risks, scale, MDA roadmap  
6. Commercial vs bespoke capability matrix + Option A procure/integrate vs Option B thin local platform  
7. Nigerian institutions and roles (ONSA, DSS, OHCSF, NITDA / Ministry of Communications, NDPC, NIMC, Galaxy Backbone, BPP, MoJ, Police/ICPC/EFCC as relevant, National Archives, SON, **ngCERT** — verify names/roles)  
8. International classified-information protection benchmarks (high level, public sources only)  
9. Honest objective statement (prevent / detect / trace / account — no absolute guarantee). Watermark ≠ automatic guilt  
10. Authorized disclosure / declassification hooks in the governance layer  

**Nice-to-have (separate picks)**

- One-page leave-behind (Phase 9)  
- Prospect note under `Prospect-Businesses/`  
- Word rebuild of `GOV_PILOT_PROPOSAL.md`  
- Later software MVP parent (**new satellite**) — **not** fused into this proposal track  

**Out of scope (this track)**

- Building/deploying DLP, DRM, MDM, or physical room systems  
- Exploit / bypass how-tos for cameras, DLP, or watermarks  
- Digi tray changes, Project Manager, Hub cards  
- Claiming technology stops all photography or leaks  
- Auto-submit to any MDA or ministry  
- Keeping absorbed megadocs (`FSDP-LPP.md`, `Nu.md`) as second masters in the folder  

### B — Engineering & delivery

| Item | Choice |
|------|--------|
| Layout | Dedicated `gov_sensitive_document_protection/` (docs only first) |
| Files (live) | `README.md`, `CONCEPT_BRIEF.md`, `NG_INSTITUTIONS_AND_ROLES.md`, `INTL_BENCHMARKS.md`, `ARCHITECTURE.md`, `COMMERCIAL_VS_BESPOKE.md`, `SECURITY_POLICIES_PRIVACY_KPIS_TESTING.md`, `PILOT_90_DAY_PLAN.md`, `COSTS_RISKS_ROADMAP.md`, `GOV_PILOT_PROPOSAL.md`, optional `ONE_PAGER_LEAVE_BEHIND.md` |
| Isolation | Do not edit `gov_iron_theft_mitigation/`, FIR, Tegrid, Digi |
| Testing | Checklist that every owner-required section exists; no live MDA systems |
| Cost lines | Planning USD bands in `COSTS_RISKS_ROADMAP.md`; owner commercial quote `(blank)` |

### C — Next step

Prospect-Businesses note or Word rebuild if wanted. Fill agency blanks before any send. Software build waits for a later parent satellite after proposal acceptance.

---

## Phases (do not start until picked — each piece stays separate)

- [x] **Phase 0 — Locks + layout (~20 min)** — **done 2026-11-22**  
  Commercial intent already locked. Honesty frame, folder name, docs-only deliverable locked. Created `gov_sensitive_document_protection/README.md` with residual photography risk. No full draft.

- [x] **Phase 1 — Requirements + threat/objectives model (~45 min)** — **done 2026-11-22** (enriched from FSDP + Nu)  
  `CONCEPT_BRIEF.md`: problem, prevent/detect/trace/account, FG tier sketch, leakage routes, residual risks, sell spine, blanks.

- [x] **Phase 2 — Nigerian roles + international benchmarks (~60 min)** — **done 2026-11-22** (FSDP + Nu ngCERT)  
  `NG_INSTITUTIONS_AND_ROLES.md` + `INTL_BENCHMARKS.md`. Legal anchors marked for MoJ verification.

- [x] **Phase 3 — Vendor-neutral architecture (~90 min)** — **done 2026-11-22** (FSDP + Nu federation / watermark due process)  
  `ARCHITECTURE.md`: physical, digital, UEM boundary, six-layer architecture, accountability chain, MDA federation.

- [x] **Phase 4 — Commercial vs bespoke matrix (~45 min)** — **done 2026-11-22** (FSDP + Nu Option A/B + illustrative products)  
  `COMMERCIAL_VS_BESPOKE.md`.

- [x] **Phase 5 — Policies, privacy, KPIs, controlled testing (~75 min)** — **done 2026-11-22** (FSDP + Nu watermark survival KPI)  
  `SECURITY_POLICIES_PRIVACY_KPIS_TESTING.md`.

- [x] **Phase 6 — 90-day pilot plan + stakeholders (~75 min)** — **done 2026-11-22**  
  `PILOT_90_DAY_PLAN.md`. Agency blanks kept. ~150 user planning sketch.

- [x] **Phase 7 — Costs, risks, scale, MDA roadmap (~40 min)** — **done 2026-11-22**  
  `COSTS_RISKS_ROADMAP.md`. Planning USD bands. Owner quote blank.

- [x] **Phase 8 — Assemble gov-facing pilot proposal (~90 min)** — **done 2026-11-22**  
  `GOV_PILOT_PROPOSAL.md` + pack map to siblings. Owner megadocs deleted after absorb.

- [x] **Phase 9 — Optional one-pager (~30 min)** — **done 2026-11-22**  
  `ONE_PAGER_LEAVE_BEHIND.md`: problem, honest objectives, 90-day deliverables, KPIs, ask. Fee line blank. Agency blanks.

### Checkpoints (owner)

- [x] Approve this satellite entry (backlog OK; implementation gated by phase picks)  
- [x] Approve Phase 0 — folder + locks (2026-11-22 menu **4**)  
- [x] Phases 1–8 filled via Phase 1 pick + FSDP-LPP absorb + Nu enrichments (2026-11-22)  
- [x] Confirm commercial intent — **monetize / sell to FG or MDAs** (2026-11-22)  
- [x] Assess / merge / delete FSDP megadoc — absorbed, deleted  
- [x] Assess / merge / delete `Nu.md` — absorbed enrichments, deleted  
- [x] Light task-file sync to FSDP + Nu (2026-11-22 menu **4**)  
- [x] Optional: Phase 9 one-pager — **done 2026-11-22**  
- [x] Optional: Prospect-Businesses note — `Prospect-Businesses/fsdp-lpp.md` + `fsdp-lpp-funding.md` (2026-11-22)  
- [x] Optional: Word rebuild of send pack — `GOV_PILOT_PROPOSAL.docx` + `ONE_PAGER_LEAVE_BEHIND.docx` (pandoc + table borders, 2026-11-22)  
- [ ] Fill agency blanks before send  

---

## Done-when (parent)

**Met for Phases 0–9:** owner has a complete concept + 90-day pilot proposal pack covering every section in the original ask, plus a one-pager leave-behind, with honesty frame intact, commercial vs bespoke (incl. Option A/B) clear, Nigerian roles (incl. ngCERT) and international benchmarks present, FSDP/Nu content absorbed into modular files (megadocs deleted), and no live platform build claimed as done.

**Still open before “send / use”:** agency blanks filled by owner, optional Prospect note / Word rebuild if wanted.

## Explicitly out of scope

- Live MDA deployment  
- Bypass or red-team exploit procedures  
- Digi cybersecurity tray / Manage Resources changes  
- Guaranteeing that sensitive documents cannot be photographed or leaked  
- Building the software MVP inside this satellite (new parent later if picked)  
