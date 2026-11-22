# Security policies, privacy, KPIs and controlled testing

**Track:** GOV-SENSDOC-PROTECT-1  
**Document:** SECURITY_POLICIES_PRIVACY_KPIS_TESTING (Phase 5)  
**Date:** 2026-11-22  
**Source note:** Absorbed from owner-placed FSDP-LPP discussion draft (Nov 2026).

---

## Security policies for the pilot

1. **Classification policy:** originators assign tiers. Downgrade and declassification need owner approval. Default for unlabelled sensitive material is Confidential pending review.  
2. **Access policy:** need-to-know. Named access lists. Quarterly recertification. Immediate revocation on role change. Hardware-key MFA for Secret.  
3. **Physical zone policy:** no personal phones, cameras, smart watches or recording devices in secure rooms. Lockers provided. Random, lawful and respectful searches under written procedure. Visitors escorted and logged.  
4. **Printing and copying policy:** Secret prints need supervisor approval and are serialised. Copies are registered. No unregistered copying.  
5. **Removal policy:** Secret documents do not leave secure rooms. Confidential documents leave only with a signed custody record and a secure carrier.  
6. **Device policy:** only managed devices access Confidential and Secret digital content. USB mass storage blocked. Camera restrictions on managed mobiles where supported. Jailbroken devices blocked.  
7. **Data transfer policy:** external email, personal cloud and messaging apps blocked for Confidential and Secret. Exceptions by documented approval and logged.  
8. **Logging policy:** all access to Confidential and Secret items is logged. Logs retained at least 12 months in the pilot (final period set by NDPC and records guidance). Log administrators separate from system administrators.  
9. **Incident policy:** suspected leaks reported immediately. Evidence preserved. Independent investigation. Due process. No retaliation for good-faith reporting.  
10. **Disposal policy:** two-person witnessed destruction. Certificates kept. Digital media sanitised per recognised standard (for example NIST SP 800-88).  
11. **Exception policy:** time-limited, recorded, reviewed monthly.

---

## Privacy and fairness safeguards

- **Lawful basis and DPIA** under the Nigeria Data Protection Act 2023 completed before go-live and shared with NDPC.  
- **Transparency:** written notice to all participants on what is monitored, why, who sees it, how long records are kept and how to complain. Staff representatives consulted.  
- **Data minimisation:** monitoring is limited to government systems, government devices and secure rooms. No scanning of personal devices or personal content. No continuous keystroke or screen recording for ordinary users. Session recording only for privileged accounts and Secret-tier viewer sessions.  
- **Purpose limitation:** monitoring data used for security and investigation, not for general performance management.  
- **Access control over evidence:** investigators access identified logs only on a documented, approved case request (dual approval). Routine dashboards use pseudonymised data.  
- **Retention and deletion:** defined periods. Deletion at end of period unless held for an active case.  
- **Human review:** no disciplinary action based solely on an automated alert or watermark match. A watermark identifies a session or copy candidate. It is not automatic proof of guilt. Shared accounts, compromised credentials and manipulated images can mislead. Corroboration and a right to respond are required.  
- **Whistleblowing and FOI:** the policy explicitly protects lawful disclosures and the public-interest channels provided by law. The system must not be used to identify protected disclosures.  
- **Security of the platform itself:** audit of administrator activity. Separation of duties. Regular access reviews.

---

## Measurable success indicators

Baselines are measured in days 1 to 15. Targets below are proposals for Steering Committee approval.

| Indicator | Target by day 90 |
| --- | --- |
| Registered Confidential and Secret documents with valid label and owner | At least 95% |
| Physical copies with complete custody records | At least 98% |
| Unreconciled physical copies at inventory | 0 unresolved after investigation |
| Managed endpoints and mobiles compliant with baseline | At least 95% |
| Users on MFA (hardware-key for Secret) | 100% |
| DLP blocks and warnings reviewed within 1 working day | At least 90% |
| DLP false-positive rate after tuning | Below 15% of alerts |
| Mean time to detect a seeded policy violation | Under 1 hour for digital. Under 1 working day for physical |
| Time to attribute a seeded leaked document to a copy or session | Under 4 hours |
| Attribution accuracy in test exercises | At least 90% for digital. At least 95% for marked physical copies |
| Watermark survival under controlled photography / print of seeded docs | Measured and reported honestly (visible mark recovery rate). Invisible-mark survival reported separately |
| Red-team exfiltration attempts blocked or detected | At least 80% blocked or detected. All findings remediated or risk-accepted |
| User satisfaction (survey) | At least 70% positive. Productivity impact judged acceptable |
| Helpdesk tickets per user per month | Declining trend after week 3 |
| Privacy incidents or valid privacy complaints | 0 unresolved |
| Audit findings rated critical | 0 outstanding |
| Spend against budget | Within 10% of approved budget |

Indicators are reported honestly, including failures. Success means the platform measurably raises the likelihood of prevention, detection and attribution compared with baseline, not that leakage is impossible.

---

## Controlled security testing

Testing is authorised in writing by the host agency, ONSA and DSS, conducted by an independent tester, and uses **synthetic documents only**, never real classified content. Rules of engagement define scope, hours, stop conditions, a safe-word and data handling.

| Test area | Examples |
| --- | --- |
| Digital exfiltration | USB copy, personal email, cloud upload, messaging apps, print-to-PDF, screenshot, screen-recording attempts, clipboard and drag-and-drop |
| Physical removal and copying | Attempted removal of seeded documents. Covert copying. Tailgating. Custody tampering. Mis-shredding |
| Photography | Phone photography of paper and screens in a controlled exercise to measure detection (search, CCTV review, behavioural checks) and attribution through marks, with the expectation that some attempts will not be prevented |
| Attribution exercises | Leak seeded marked documents into a controlled sandbox. Investigators attribute them using only platform evidence. Measure time and accuracy |
| Identity and privileged abuse | Credential stuffing, MFA fatigue, privilege escalation, administrator misuse |
| Device attacks | Jailbreak or rooting attempts, device loss, unmanaged device access |
| Resilience | Power and network failure. Backup and restore. Log integrity |
| Usability and bypass | Observe workarounds such as staff avoiding secure rooms or using personal devices |

**Outputs:** findings ranked by severity. Unprevented-but-detected cases reported separately from undetected cases. Remediation plan. Retest.

**Hard rule for this pack:** no exploit recipes or bypass how-tos beyond the high-level test areas above.
