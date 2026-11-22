# Federal Sensitive Document Protection and Leakage Prevention Platform (FSDP-LPP)

**Concept and pilot proposal for a single-agency controlled pilot**  
**Track:** GOV-SENSDOC-PROTECT-1  
**Date:** 2026-11-22  
**Status:** Assembled send pack (Phase 8). Discussion draft. Cost figures are planning estimates. Legal and institutional references must be verified by the Federal Ministry of Justice and the relevant agencies before adoption.  
**Commercial intent:** Monetize / sell to FG or MDAs. Original offer. Do not clone a foreign product brand.  
**Owner fills before send:** agency, department, commercial quote (blank below).

| Field | Value |
|-------|--------|
| Host Federal agency | (blank) |
| Department | (blank) |
| Pilot commercial quote | (blank) — local quote letter only |

---

## 1. Executive summary

Sensitive government documents are exposed to leakage through photographs of paper and screens, unauthorised copying, removal from premises, forwarding by email or messaging apps, careless printing and improper disposal. No single product addresses all of these routes, and no technology can guarantee that information will never be photographed or leaked. A person with legitimate access can always, in the last resort, memorise, transcribe or photograph content with a personal device.

This proposal therefore adopts four realistic objectives, in this order:

1. **Prevent** unauthorised disclosure wherever it is technically and operationally feasible.  
2. **Detect** violations quickly through logging, monitoring and physical controls.  
3. **Trace** any leaked document to a specific copy, recipient and time through forensic marking and custody records.  
4. **Establish accountability** through reliable evidence and a fair, lawful disciplinary and investigative process.

FSDP-LPP is a vendor-neutral, layered platform that joins physical and digital controls under one classification scheme, one identity model and one evidence trail. It is assembled mainly from mature commercial products and open standards. Bespoke development is limited to the glue: a classification and policy registry, a custody-to-forensics correlation layer and an investigation workbench.

We propose a **90-day implementation** in one federal agency, one department and roughly **150 users**, followed by an optional 90-day evaluation period. Estimated pilot cost is **US$0.8M to US$1.3M** including contingency (planning band only). Expansion to other MDAs would be decided on measured results, not assumption.

**Design principles:** defence in depth, least privilege and need-to-know, accountability over absolute prevention, vendor neutrality and exit rights, data sovereignty, privacy by design, and usability.

---

## 2. Pack map (detail lives in sibling files)

| Topic | File |
|-------|------|
| Problem, objectives, residual risks | `CONCEPT_BRIEF.md` |
| Nigerian institutions and legal anchors | `NG_INSTITUTIONS_AND_ROLES.md` |
| International benchmarks | `INTL_BENCHMARKS.md` |
| Physical/digital/UEM architecture | `ARCHITECTURE.md` |
| Commercial vs bespoke matrix | `COMMERCIAL_VS_BESPOKE.md` |
| Policies, privacy, KPIs, testing | `SECURITY_POLICIES_PRIVACY_KPIS_TESTING.md` |
| Pilot population, RACI, 90-day plan | `PILOT_90_DAY_PLAN.md` |
| Costs, procurement, risks, roadmap | `COSTS_RISKS_ROADMAP.md` |
| Folder locks | `README.md` |

---

## 3. Value proposition (not an anti-photography app)

Position as **Federal Government Sensitive Document Protection and Leakage Prevention Platform (FSDP-LPP)**. Help institutions:

- Reduce unauthorized disclosure of sensitive documents  
- Establish accountability for document access  
- Trace leaked documents to a specific access session or copy  
- Enforce document handling policies  
- Detect unauthorized digital transfers  
- Improve incident investigation and response  

**Sell spine:** secure viewing + dynamic forensic watermarking + digital leakage prevention + physical document controls.

**It will:** make unauthorised access, copying, printing, removal and transmission harder. Flag and record violations. Link leaked material to a document copy, user, device, time and place. Support fair investigation.

**It will not:** guarantee that nobody photographs paper or screens. Stop a determined authorised insider who is willing to accept the risk of being identified. Replace vetting, supervision, training, ethical leadership and legal deterrence. Remove the need to keep the volume of classified material under control. Treat a watermark alone as proof of guilt.

MDM/UEM cannot reliably prevent photography with unmanaged personal devices. Ordinary DLP may never see a phone photo of a screen or of paper.

---

## 4. Decisions requested

1. Endorse the pilot concept and set up the Steering Committee.  
2. Select the pilot agency and department against the criteria in `PILOT_90_DAY_PLAN.md`.  
3. Authorise ONSA and DSS to confirm classification mapping, cryptography approach and the testing authorisation.  
4. Approve a pilot budget envelope and begin procurement under BPP guidance.  
5. Commission the DPIA and engage NDPC.  
6. Agree the success indicators and evaluation criteria in `SECURITY_POLICIES_PRIVACY_KPIS_TESTING.md`.

**Immediate next steps (first 30 days before contract award):** confirm legal basis. Draft requirements and tender documents. Survey the candidate department. Identify secure room locations. Agree the independent assurance arrangements.

---

## 5. Classification sketch (pilot)

Restricted, Confidential and Secret in scope. Top Secret out of pilot. Full handling table is in `CONCEPT_BRIEF.md` and `ARCHITECTURE.md`. Tier names must be reconciled with ONSA and DSS guidance before launch.
