# Established commercial vs proposed bespoke capabilities

**Track:** GOV-SENSDOC-PROTECT-1  
**Document:** COMMERCIAL_VS_BESPOKE (Phase 4)  
**Date:** 2026-11-22  
**Source note:** Absorbed from owner-placed FSDP-LPP discussion draft (Nov 2026).

---

| Capability | Status | Notes |
| --- | --- | --- |
| Identity, MFA, privileged access | **Established commercial** | Mature market. Integrate with existing directory |
| Endpoint and email DLP | **Established commercial** | Tuning effort is high. Start in monitor mode |
| DRM and secure viewers | **Established commercial** | Works well with managed devices. Interoperability with other formats needs testing |
| UEM / MDM | **Established commercial** | Camera control varies by device and OS |
| SIEM and log management | **Established commercial** | Possibly already present at the agency or via a managed provider |
| Access control, CCTV, alarms | **Established commercial** | Prefer open reader and video standards |
| Pull printing and print audit | **Established commercial** | Per-page identifiers may need configuration |
| Barcode/RFID custody tracking | **Established commercial, configured** | Widely used in records and evidence management. Workflow tailoring needed |
| Digital watermarking (visible and invisible) | **Established but variable** | Visible marks reliable. Invisible marks vary under screen-photo and compression conditions |
| Shredders, degaussers, destruction certification | **Established commercial** | Select by recognised security level |
| Unified classification registry and policy engine across physical and digital | **Proposed bespoke (thin layer)** | Likely built on an existing product plus integration scripts. Low-code acceptable |
| Custody-to-forensics correlation and investigation workbench | **Proposed bespoke** | The main novel element. Combines badge, custody, print and watermark data |
| Canary-trap text variation for physical copies | **Established technique, local procedure** | Operational process more than software |
| AI-based detection of phones or photography in CCTV | **Unproven / experimental** | Not relied on in the pilot. May be trialled in a sandbox and reported separately |
| Camera-lens detection devices | **Limited maturity** | Pilot may test one or two, with no reliance on them |
| Reliable prevention of photography by personal devices | **Not available** | Must not be claimed |

---

## Example commercial product categories (illustrative only — not mandated brands)

These show that the digital side already exists in the market. They are **examples**, not a preferred-vendor lock. Procurement must stay outcome-based and vendor-neutral.

| Example category | What it illustrates | Honest limit |
| --- | --- | --- |
| Enterprise information protection / sensitivity labels / DLP suites (e.g. Microsoft Purview-class tools) | Labels, DLP and protection on managed productivity stacks | Does not by itself solve phone photos of paper or screens |
| Rights management / IRM (e.g. Azure Information Protection-class tools) | Restrict usage on supported platforms | Vendors themselves warn photography with another device is out of full control |
| Endpoint DLP (e.g. FortiDLP-class tools) | Monitor and block risky transfers on managed endpoints | Physical photography path remains |

---

## Two delivery approaches (both keep vendor-neutral architecture)

| Option | Approach | When it fits |
| --- | --- | --- |
| **A — Procure and integrate** | Buy mature DLP, DRM, IAM, UEM and physical security products, integrate under FG policy | Faster path. Less build risk. Needs data residency, key control, offline use, restricted-network fit |
| **B — Nigerian government-specific platform (thin)** | Locally developed glue: classification registry, secure viewer orchestration, watermarking policy, MDA federation, audit/incident dashboard, physical custody and secure print hooks, authorized disclosure / declassification | Commercial offer differentiation. Still sits on proven underlying products. Not a greenfield rewrite of every control |

Locked commercial intent for this track: **sell / monetize** to FG or MDAs using Option B framing with Option A components under the hood.

---

## Implication for the commercial offer

Most of the stack is integrate-and-configure. The sell differentiation is the joined physical-plus-digital evidence chain (registry, custody, watermarks, investigation workbench), MDA federation (central platform without cross-MDA read), authorized disclosure / declassification hooks, honest residual-risk language, and a 90-day measurable pilot.
