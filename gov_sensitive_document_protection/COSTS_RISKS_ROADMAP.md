# Costs, procurement, risks, scalability and roadmap

**Track:** GOV-SENSDOC-PROTECT-1  
**Document:** COSTS_RISKS_ROADMAP (Phase 7)  
**Date:** 2026-11-22  
**Source note:** Absorbed from owner-placed FSDP-LPP discussion draft (Nov 2026). Figures are planning estimates only. Must be validated through competitive tender. Owner commercial quote line stays blank in tracked sell blanks.

---

## Estimated implementation cost (planning)

Planning estimates for a pilot of about 150 users, two secure rooms and about 100 managed mobile devices. Naira equivalents will vary with exchange rates. Prefer naira quotes where suppliers allow, with a stated FX adjustment mechanism.

| Cost element | Low (US$) | High (US$) |
| --- | --- | --- |
| Secure document rooms: access control, CCTV, alarm, lockers, signage, minor works | 120,000 | 200,000 |
| Secure printing and watermarked output | 30,000 | 50,000 |
| Custody tracking: barcode/RFID, handhelds, software | 40,000 | 70,000 |
| Shredding and destruction equipment | 15,000 | 30,000 |
| DLP, DRM and secure viewer licences (12 months) | 60,000 | 110,000 |
| UEM licences and mobile devices (assuming a mix of new and existing) | 85,000 | 135,000 |
| Identity, MFA tokens, privileged access | 30,000 | 60,000 |
| SIEM, monitoring and SOC support (or managed service) | 50,000 | 90,000 |
| Hosting, network, key management | 40,000 | 70,000 |
| Integration, registry and investigation workbench (bespoke) | 120,000 | 200,000 |
| PMO, training and change management | 50,000 | 80,000 |
| Independent security testing, DPIA and audit | 40,000 | 70,000 |
| **Subtotal** | **680,000** | **1,165,000** |
| Contingency (15%) | 102,000 | 175,000 |
| **Total pilot estimate** | **about 780,000** | **about 1,340,000** |

**Recurring costs** after the pilot are typically 20 to 25 percent of capital cost per year (licences, support, staff, consumables). **Scale effects:** licence and device costs scale per user. Room and workbench costs are largely fixed, so per-user cost should fall with expansion. Costs shown exclude agency staff time, which should be recorded as part of the evaluation.

**Commercial quote for the owner’s offer letter:** (blank)

---

## Procurement considerations

- **Legal route:** follow the Public Procurement Act 2007 and BPP guidelines. Security-sensitive elements may need restricted or limited tendering with justification and approvals as the Act requires. Confirm thresholds and approvals with BPP.  
- **Lotting:** separate lots for (a) physical works and equipment, (b) digital protection stack, (c) integration and bespoke development, and (d) independent testing and assurance. Independent testing must not be performed by a vendor that supplies the system.  
- **Requirements first:** use outcome-based specifications (what must be detected, traced and prevented) rather than brand names, and require open APIs and standard formats.  
- **Vendor due diligence:** security and integrity checks, beneficial ownership, supply-chain and foreign-jurisdiction exposure, local support capacity, and references from comparable governments.  
- **Evaluation criteria:** technical fit, security certifications (such as Common Criteria or FIPS 140-3 where relevant), data residency, total cost of ownership, local content and capacity-building, and exit terms.  
- **Contract terms:** source-code or data escrow for bespoke work. Government ownership of configuration, rules and data. Service levels. Breach notification. Right to audit. Confidentiality and personnel vetting for contractor staff.  
- **Local content and capacity:** include training and knowledge transfer to agency and Galaxy Backbone staff, and apply applicable Nigerian local content policies for ICT.  
- **Proof-of-value:** shortlisted vendors may be asked to run a two-week proof-of-concept on synthetic documents before final award.

---

## Risk register (summary)

| Risk | Likelihood / impact | Mitigation |
| --- | --- | --- |
| Over-reliance on technology. False assurance | Medium / High | Communicate limits clearly. Keep deterrence, vetting and process controls |
| Staff resistance or workarounds | High / Medium | Co-design with users. Training. Usability metrics. Leadership endorsement |
| Insider abuse by privileged administrators | Medium / High | Separation of duties. Privileged access management. Dual approval. Log review |
| Privacy complaints or legal challenge | Medium / High | DPIA. NDPC engagement. Transparency. Human review |
| Vendor lock-in or foreign-jurisdiction exposure | Medium / High | Open standards. Data residency. Exit terms. Escrow |
| Procurement delays | High / Medium | Early BPP engagement. Lotting. Contingency schedule |
| Foreign exchange volatility and cost overruns | High / Medium | Naira quotes. FX clause. Contingency |
| Power or connectivity failure | High / Medium | Backup power. Offline modes. Manual registry fallback |
| DLP alert fatigue | High / Medium | Monitor-first rollout. Tuning. Tiered response |
| Over-classification | Medium / Medium | Classification training. Periodic review. Sunset dates |
| Invisible watermark loses reliability in photos | Medium / Medium | Rely on visible marks and custody evidence as well. Test in the pilot |
| Leak of platform logs or keys | Low / Very high | Hardware-backed keys. Segregated administration. In-country hosting |
| Weak legal admissibility of electronic evidence | Medium / High | Evidence-handling procedure. Hashing and time-stamping. Legal review against the Evidence Act |

---

## Scalability and expansion roadmap

**Principles:** modular components. Central policy and registry with agency-level administration. Hosting capacity planned in line with user growth. Standard secure-room design with variants by tier. Shared services (SOC, key management, training) at national level to avoid duplication.

| Stage | Timing | Scope | Decision gate |
| --- | --- | --- | --- |
| **Pilot** | Months 0 to 6 | One agency, one department, about 150 users | Steering Committee review against success indicators, privacy and cost |
| **Wave 1** | Months 7 to 18 | Whole host agency plus 2 to 3 additional MDAs with high-sensitivity holdings | Approval from ONSA, OHCSF and BPP. Budgeted national programme |
| **Wave 2** | Months 19 to 36 | Core Ministries and security-adjacent agencies. Shared national SOC and key management service. Interagency secure document exchange | Independent evaluation. Policy instrument (circular or regulation) issued |
| **Wave 3** | Year 4 onward | Broader MDAs. Selected state-level or parastatal participation. Continuous improvement | Periodic review |

**Enablers for expansion:** a national classification and handling standard issued through the proper policy channel. A framework agreement with pre-qualified vendors. Certified security officers and a training pipeline. A common evidence and investigation procedure agreed with the Ministry of Justice and law enforcement.
