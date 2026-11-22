# Concept brief — Federal Sensitive Document Protection and Leakage Prevention Platform (FSDP-LPP)

**Track:** GOV-SENSDOC-PROTECT-1  
**Document:** CONCEPT_BRIEF (Phase 1, enriched 2026-11-22 from owner FSDP-LPP draft)  
**Date:** 2026-11-22  
**Product short name:** FSDP-LPP  
**Commercial intent:** Monetize / sell to Federal Government or MDAs (original offer, not a cloned foreign product brand)  
**Status:** Concept only. No live platform build in this track. Detail chapters now live in sibling files.

---

## 1. Problem

Federal Ministries, Departments and Agencies (MDAs) handle sensitive paper and electronic records. Leakage can happen through photography of paper, unauthorized copying, removal of files from secure areas, uncontrolled printing, insecure email or removable media, screen capture, cloud sync, and weak custody or access trails.

Many controls exist in the market (DLP, DRM, MDM/UEM, secure print, physical access, watermarking). They are often bought as separate products, applied unevenly across MDAs, and oversold as if technology alone can stop every leak. Personal phones and other unmanaged devices remain a hard residual risk.

The gap is not only “missing software.” It is the lack of a **joined physical-plus-digital operating model**, with clear classification, custody, accountability, and honest limits, that a single Federal agency can pilot and then scale.

---

## 2. Objective (honest)

The platform’s job is **not** to guarantee that sensitive information will never be photographed or leaked. It is also **not** a simple screenshot-blocker app.

Where technically feasible, the programme must make unauthorized disclosure **difficult**, **detectable**, **attributable**, and **subject to appropriate investigation**:

1. **Prevent** unauthorized disclosure and unauthorized movement of sensitive documents  
2. **Detect** policy and control violations  
3. **Trace** leaked or misused documents (forensic marks, custody, audit)  
4. **Establish accountability** (who accessed, printed, copied, removed, or failed a control)

MDM/UEM on government-issued devices can enforce camera, app, encryption, and transfer rules on **managed** devices. It **cannot reliably prevent** photography with unmanaged personal devices. A normal DLP product may never see a phone photo of a screen or of paper. That limit must stay visible in policy, training, and pilot success criteria. Someone can also memorize or hand-transcribe content.

---

## 3. Solution concept

**One sentence:** A **vendor-neutral** FSDP-LPP that integrates physical document controls and digital DLP/DRM/IAM/endpoint/SIEM capabilities with existing government infrastructure and commercial products, starting with a **90-day controlled pilot** in one Federal agency, one department, and a defined user group.

**Design principles:** defence in depth, least privilege and need-to-know, accountability over absolute prevention, vendor neutrality and exit rights, data sovereignty, privacy by design, and usability (controls that staff bypass are worse than no controls).

**Bespoke glue (thin):** classification and policy registry, custody-to-forensics correlation layer, investigation workbench, and authorized disclosure / declassification workflow hooks. Most other capabilities are established commercial products.

**Compelling combination (sell spine):** secure viewing + dynamic forensic watermarking + digital leakage prevention + physical document controls.

---

## 4. In scope (this proposal track and the proposed pilot design)

### 4.1 Physical document protection (design in proposal)

- Document classification and handling rules  
- Secure document rooms and zones  
- Restrictions on recording devices in designated areas (policy + detection where feasible)  
- Physical access control to sensitive areas  
- Document custody tracking (check-in / check-out, chain of custody)  
- Secure printing  
- Forensic watermarking on controlled paper output where applicable  
- Controlled document disposal (secure destroy / waste path)

### 4.2 Digital document protection (design in proposal)

- Data Loss Prevention (DLP)  
- Digital Rights Management (DRM) / information rights management patterns  
- Secure document viewing  
- Identity and access management (IAM)  
- Endpoint device control  
- Forensic watermarking on digital views / exports where applicable  
- Audit logging  
- Security incident monitoring (SIEM / SOC integration patterns)

### 4.3 Managed mobility

- MDM or UEM for **government-issued** devices: camera restrictions, application controls, encryption, data transfer policies  
- Explicit statement of residual risk for unmanaged personal devices

### 4.4 Programme and pilot design

- Vendor-neutral reference architecture (integrate, do not rebuild every component)  
- Controlled pilot: one Federal agency (placeholder), one department (placeholder), defined user group (placeholder count)  
- 90-day implementation plan, stakeholder responsibilities, policies, privacy safeguards, KPIs, controlled testing, risks, scalability, MDA expansion roadmap  
- Distinction between established commercial capabilities and proposed bespoke features  
- Nigerian institutional roles and international classified-information protection benchmarks (public sources, later phases)

---

## 5. Out of scope (this track and honest programme limits)

| Out of scope | Why |
|--------------|-----|
| Claiming absolute prevention of photography or leaks | Technically false and procurement-risky |
| Building/deploying the full live MDA stack in this Inc track | This track delivers concept + pilot **proposal docs** only |
| Bypass, exploit, or red-team how-tos | Wrong product and wrong ethics for this pack |
| Locking the buyer to a single vendor brand | Architecture must stay vendor-neutral |
| Unmanaged personal phones as “fully controllable” via MDM | Not reliable |
| Auto-submitting the proposal to any MDA | Owner decides send |
| Digi tray / Hub / Project Manager changes | Separate products |

---

## 6. Classification sketch (pilot — map to FG practice)

The pilot uses a four-tier scheme mapped to existing Federal Government practice. Tier names and definitions must be reconciled with current security instructions and ONSA and DSS guidance before launch. This brief does **not** invent a new Federal classification statute.

| Tier | Typical content | Physical handling | Digital handling |
| --- | --- | --- | --- |
| **Restricted** | Internal administrative material | Lockable storage. Clear-desk. Standard disposal | Label. DLP monitor. Managed devices. Encryption at rest |
| **Confidential** | Policy drafts, procurement-sensitive material | Registered copies. Custody log. Secure printing. Controlled shredding | DRM encryption. DLP block on external channels. Watermarked viewing |
| **Secret** | Cabinet-level, security, major financial or negotiating material | Secure document room only. Numbered copies. Named recipients. No phones in room. Two-person disposal | Secure viewer only. No download. No print without approval. Hardware-key MFA. Session recording on privileged access |
| **Top Secret** | Highest national-security material | Not in pilot | Not in pilot |

**Every document carries:** classification tier, originator, owner, need-to-know group, creation date, review or declassification date, and a unique document ID. Physical copies add a copy number and recipient name. Digital labels are embedded as machine-readable metadata so that DLP, DRM and the viewer all read the same label.

---

## 7. Leakage routes addressed

| Route | Physical | Digital |
| --- | --- | --- |
| Photography | Phone photos of paper in reading rooms and offices | Phone photos of screens. Screenshots |
| Copying | Photocopiers, scanners, handwritten transcription | Copy-paste, save-as, print-to-PDF, cloud sync |
| Removal | Carrying files out. Unrecorded transfers | USB, personal email, messaging apps, uncontrolled downloads |
| Disclosure | Verbal briefing, over-distribution | Over-shared folders, forwarded attachments |
| Disposal | Unsecured waste, recycling | Unwiped devices, retained copies |

---

## 8. Residual risks (must appear in every sell pack)

1. **Unmanaged personal cameras and phones** — MDM cannot reliably stop them.  
2. **Authorized insider with need-to-know** — controls reduce and deter, they do not remove motive or all means.  
3. **Paper outside the secure zone** — once removed without custody, prevention drops sharply.  
4. **Vendor or integrator misconfiguration** — controls fail open if poorly deployed.  
5. **Legal / privacy tension** — monitoring and watermarking must stay NDPA-aligned and role-limited (detail in later phase).  
6. **Overclaim in procurement** — any guarantee language is a programme failure mode.

---

## 9. Success for this concept

Stakeholders can answer:

- What problem are we solving?  
- What do we promise (prevent / detect / trace / account) and what do we refuse to promise?  
- What is in and out of the pilot design?  
- What residual risks stay on the table?

Pilot KPIs, RACI, costs, and architecture detail live in sibling files. Agency name stays **(blank)** until the owner fills it. Planning sketch for user count is about **150** (see `PILOT_90_DAY_PLAN.md`), not a committed MoU.

---

## 10. Pilot placeholders (owner fills — not committed)

| Field | Value |
|-------|--------|
| Federal agency | (blank) |
| Department / unit | (blank) |
| Defined user group size | about 150 (planning sketch — confirm) |
| Pilot start target | (blank) |
| Pilot fee / commercial quote | (blank) — local quote only |

Do not treat illustrative candidate types as a signed MoU.

---

## 11. Sibling documents in this folder

| File | Role |
|------|------|
| `NG_INSTITUTIONS_AND_ROLES.md` | Nigerian institutions and legal anchors |
| `INTL_BENCHMARKS.md` | International benchmarks |
| `ARCHITECTURE.md` | Physical, digital, UEM, six-layer architecture |
| `COMMERCIAL_VS_BESPOKE.md` | Commercial vs bespoke matrix |
| `SECURITY_POLICIES_PRIVACY_KPIS_TESTING.md` | Policies, privacy, KPIs, testing |
| `PILOT_90_DAY_PLAN.md` | Pilot design, RACI, 90-day plan |
| `COSTS_RISKS_ROADMAP.md` | Costs, procurement, risks, roadmap |
| `GOV_PILOT_PROPOSAL.md` | Assembled send pack |

---

## 12. Related tracks (do not merge)

- GOV-IRON-THEFT-1 (`gov_iron_theft_mitigation/`) — different B2G problem  
- Digi cybersecurity tray — separate product code  
