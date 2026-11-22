# 90-day pilot design and implementation plan

**Track:** GOV-SENSDOC-PROTECT-1  
**Document:** PILOT_90_DAY_PLAN (Phase 6)  
**Date:** 2026-11-22  
**Source note:** Absorbed from owner-placed FSDP-LPP discussion draft (Nov 2026). Agency name remains blank until owner / Steering Committee fills it.

---

## Selection criteria

Handles Confidential and Secret documents regularly. Has executive sponsorship. Has a security officer. Has basic ICT (directory, email, network). Has space for two secure rooms. Has a defined group of 100 to 200 users. Is not primarily a national-security or defence body (those follow ONSA and DSS directives).

Illustrative candidate types: a department handling budget, debt or cabinet-bound memoranda. Final selection is a Steering Committee decision.

| Field | Value |
|-------|--------|
| Federal agency | (blank) |
| Department | (blank) |
| Pilot fee / commercial quote | (blank) — local quote only |

---

## Pilot population (planning sketch: about 150 users)

About 110 staff using digital controls. About 30 staff with access to secure rooms. About 10 security, ICT, registry and records personnel. Around 100 government-issued mobile devices assumed, a mix of new and existing.

**In scope for the pilot:** documents classified Restricted, Confidential and Secret. One department. Two secure document rooms. Managed desktops, laptops and government-issued mobile devices.

**Out of scope for the pilot:** Top Secret and special-category material (remain under existing ONSA and DSS directives). Personal devices beyond a limited container option. Public-facing systems. Any cross-agency data sharing.

---

## Governance

Steering Committee chaired by the host agency's Permanent Secretary or equivalent, with ONSA, DSS, OHCSF, NITDA or the Ministry of Communications, Galaxy Backbone, and NDPC as observer. A Pilot Management Office runs day-to-day. An independent Assurance Panel reviews controls and testing.

---

## Roles and responsibilities

R = responsible. A = accountable. C = consulted.

| Activity | Host agency | ONSA / DSS | OHCSF | Ministry of Comms / NITDA | Galaxy Backbone | NDPC | Vendors / integrator |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Policy and classification mapping | A | R | C | C |  |  | C |
| Secure room works | A | C (DSS standards) |  |  |  |  | R |
| Identity, UEM, DLP, DRM deployment | A | C |  | C | C |  | R |
| Hosting and key management | A | C |  | C | R |  | R |
| DPIA and privacy notices | A | C | C |  |  | C | R |
| Staff communications and training | A |  | R |  |  |  | R |
| Controlled security testing | A | R (authorisation) |  |  |  |  | R (independent tester) |
| Procurement | A | C |  |  |  |  |  |
| Incident response | R | A |  |  | C |  | C |
| Evaluation and reporting | R | C | C | C |  | C | C |

---

## 90-day implementation plan

The clock starts at contract award. Pre-award work (selection, legal review, procurement) typically takes 8 to 12 weeks (see `COSTS_RISKS_ROADMAP.md` procurement section).

| Days | Phase | Key activities | Deliverables |
| --- | --- | --- | --- |
| 1 to 15 | **Mobilise and baseline** | Establish PMO and Steering Committee. Confirm scope and classification mapping. Survey documents, rooms and ICT. Measure baseline (access, prints, incidents). Confirm legal basis. Start DPIA | Project charter. Baseline report. DPIA draft. Policy pack v1 |
| 16 to 40 | **Build and prepare** | Design architecture. Provision hosting and keys. Configure identity and MFA. Set up UEM, DLP (monitor mode), DRM and viewer. Fit out two secure rooms. Install custody and print systems. Build registry and workbench MVP | Environment ready. Rooms ready. Integration tested |
| 41 to 60 | **Enrol, train and dry-run** | Enrol users and devices. Train all participants (short role-based sessions). Register existing documents. Dry-run with synthetic documents. Refine policies and false positives | Training records. Dry-run report. Go-live readiness review |
| 61 to 80 | **Live operation** | Go live. Move DLP to warn and block per tier. Daily stand-up and weekly review. Helpdesk. Incident drills. Measure usability | Weekly metrics. Issue log. Incident records |
| 81 to 90 | **Test and evaluate** | Independent controlled security testing (include watermark survival under controlled photography/print of seeded docs). Privacy and legal review. User survey. Cost and performance analysis. Steering Committee decision paper | Test report. Evaluation report. Expansion recommendation |
| 91 to 180 (optional) | **Extended evaluation** | Run stable operation. Refine. Collect longer-term metrics | Final evaluation. Business case for scale |

**Critical path:** secure room works, hardware lead times and identity integration. Order long-lead items in the first week after award and use temporary measures (secure cabinets and a controlled reading area) if building works slip.
