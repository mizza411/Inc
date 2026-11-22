# Vendor-neutral reference architecture (FSDP-LPP)

**Track:** GOV-SENSDOC-PROTECT-1  
**Document:** ARCHITECTURE (Phase 3)  
**Date:** 2026-11-22  
**Source note:** Absorbed from owner-placed FSDP-LPP discussion draft (Nov 2026). Product categories only. No single-vendor lock-in.

---

## Design principles

Defence in depth. Least privilege and need-to-know. Accountability over absolute prevention. Vendor neutrality and exit rights. Data sovereignty. Privacy by design. Usability, because controls that staff bypass are worse than no controls.

**Federation, not a shared-read pool.** A central platform provides common security infrastructure, policy enforcement, audit capabilities and incident reporting. It must **not** mean every MDA can read every other MDA’s files. Each MDA retains control over its own documents, permissions and authorized disclosures.

---

## Physical document protection

- **Classification and registry.** Documents above Restricted are registered with a unique ID. Each physical copy gets a copy number, recipient and expiry.  
- **Secure document rooms.** Controlled-access rooms with no windows facing public areas, intrusion alarm, CCTV covering tables and doors (positioned so that it does not capture page content), anti-tailgating entry (badge plus PIN or biometric), and visitor escort rules.  
- **Recording-device restrictions.** Phone lockers outside the room, signage, search-on-exit procedures where legally authorised, optional metal-detector wands, and optional RF-detection to flag active transmitting devices. These controls deter and detect. They do not provide certainty.  
- **Physical access control.** Role-based access integrated with the identity system. Entry and exit events are logged and time-bound to the user's authorised sessions.  
- **Custody tracking.** Barcode or RFID-tagged folders. Check-out and check-in at a registry desk with handheld scanners. Chain-of-custody records. Overdue alerts. Periodic inventory. Discrepancy escalation.  
- **Secure printing.** Pull printing with badge release. Authorisation for Secret prints. Automatic copy numbers and recipient names printed on each page. No copy-capable devices in secure rooms except one controlled, logged device.  
- **Physical forensic marking.** Per-copy serial numbers and recipient identifiers on every page. Microprint or faint background patterns. For selected documents, controlled textual variations between copies (canary-trap technique) so that a leaked text identifies its source copy. Printer-generated tracking marks and device logs support attribution.  
- **Controlled disposal.** Approved shredding to a defined DIN 66399 security level, witnessed by two people, with destruction certificates tied to the registry. No document leaves the room in unmarked waste.

---

## Digital document protection

- **Data Loss Prevention (DLP).** Endpoint, email and web DLP policies keyed to classification labels. Actions by tier: monitor, warn, justify, block. Covers USB, cloud upload, personal email, messaging apps and print.  
- **Digital Rights Management (DRM) or Information Rights Management.** Files encrypted with per-document keys. Rights (view, edit, print, expire, revoke) enforced by policy. Remote revocation.  
- **Secure document viewing.** For Secret material, a browser-based or managed viewer that renders documents without local download, disables copy, save and print unless permitted, and overlays a dynamic visible watermark of the user's name, ID, time and device. Primary defence against casual screenshots and primary forensic aid against photographed screens.  
- **Identity and access management.** Single identity per user, linked to HR and payroll records. Multi-factor authentication with phishing-resistant hardware keys for Secret tier. Role and attribute-based access. Privileged access management with approval, session recording and just-in-time rights. Automated joiner-mover-leaver processing.  
- **Endpoint device control.** Managed endpoints with full-disk encryption, application allow-listing, USB blocking, disabled screen sharing for sensitive sessions, patching and endpoint detection and response.  
- **Digital forensic watermarking.** Visible overlays plus invisible per-user marks (text spacing variants, image-embedded marks) so that a leaked file or screenshot can be linked to a user and session. Invisible marks vary in robustness. Screen photos and heavy compression can degrade them, which is why visible watermarks remain essential. A watermark should identify an **authorized access session**, not automatically be treated as proof of wrongdoing. Shared accounts, compromised credentials and manipulated images can create misleading attribution.  
- **Audit logging.** Immutable logs of access, rights changes, prints, exports, administrator actions and physical entries, forwarded to a SIEM with write-once storage and time synchronisation.  
- **Security incident monitoring.** Use cases such as bulk access, after-hours access, repeated denied access, anomalous printing, DLP blocks, privileged changes and badge-versus-login mismatches. Defined triage, escalation and evidence-handling process connects to ONSA's CSIRT and the host agency's security officer.

---

## MDM / UEM (government-issued devices)

UEM applies to **government-issued** devices and enforces: camera disablement or restriction where the device model and operating system support it, application allow-listing, encryption, screen-lock and passcode standards, remote lock and wipe, blocked data transfer to unmanaged apps and external storage, managed email and document containers, geofencing and compliance checks, and OS update enforcement.

**What UEM cannot do:** prevent photography by unmanaged personal phones, cameras, smart glasses or other devices. Stop a user photographing a managed screen with a second device. Guarantee control of a jailbroken or rooted device unless attestation checks detect it.

Personal devices (BYOD) are not enrolled in the pilot beyond an optional work-container for low-tier material, with no access to personal content.

---

## Accountability chain

1. Document ID and copy number link to who was issued which copy and when (custody record).  
2. Room entry, device logins and print events place the person at the document at a given time.  
3. Forensic marks in a leaked image or text identify the copy or session.  
4. The investigation workbench assembles these into an evidence file with integrity hashes, supporting a fair and lawful disciplinary or criminal process.

---

## Six-layer reference architecture

| Layer | Components | Open interfaces and standards |
| --- | --- | --- |
| **1. Governance and policy** | Classification registry and policy engine. Handling rules. Exception workflow. Authorized disclosure and declassification hooks | REST APIs. JSON schemas. Standard label metadata (for example XMP or equivalent open fields) |
| **2. Identity and access** | Directory. Identity provider. MFA. Privileged access management. HR/IPPIS feed. Physical access control integration | SAML 2.0, OpenID Connect, SCIM, LDAP, FIDO2/WebAuthn |
| **3. Physical security domain** | Access control. CCTV. Alarm. Custody tracking (barcode/RFID). Secure print. Shredding and destruction records | OSDP for readers, ONVIF for video, syslog/CEF event export |
| **4. Digital protection domain** | DLP. DRM. Secure viewer. UEM. Endpoint protection. Email and web gateways | Vendor APIs. MDM standards. S/MIME. TLS 1.2+/1.3. FIPS 140-3 validated or nationally approved cryptography |
| **5. Monitoring and evidence** | SIEM. User and entity behaviour analytics. Case management. Investigation workbench. Immutable log store | Syslog, CEF, STIX/TAXII for threat exchange, REST. Time-stamping and hashing |
| **6. Infrastructure** | Hosting on agency premises or Galaxy Backbone. Network segmentation. Key management service. Backup and recovery | HSM-backed keys. ISO/IEC 27001 controls. In-country data residency |

**Integration with existing infrastructure.** Connect to the agency's existing directory, email, file shares and document management systems. Existing CCTV and access-control hardware where compatible. Existing government networks. Where the agency has no current capability, the pilot installs the minimum necessary and documents it for reuse.

---

## Key design decisions

- **Data sovereignty:** all keys, logs and sensitive documents stay in Nigeria, with keys under government control. Cryptography choices to be cleared with ONSA.  
- **No single point of trust:** administrators cannot read documents. Key custodians and log administrators are different roles.  
- **Exit rights:** contracts must require exportable data, open label formats and documented APIs.  
- **Degraded mode:** the physical process must continue if power or network fails (power backup, manual registry).
