# Post-Wedding Comms Pack — Manual test (run once at v1 sign-off)

**Do not run during incremental development.** The agent runs automated tests first (`python test_p0_flow.py`, etc.); only steps that **cannot** be automated live here.

**Automate-first policy:** [.cursor/rules/deferred-manual-testing.mdc](../../.cursor/rules/deferred-manual-testing.mdc) — manual items require a genuine automation attempt first.

**Run this file once when:** `task.md` §7 **v1 sign-off** milestone is reached:

| Milestone | Run these sections |
|-----------|-------------------|
| **v1.0 — soft launch** | §P0 only (after Phase 0b go) |
| **v1 — launch-ready** | §P0 + §P1 (after P1 Paystack shipped) |

See **v1 definition of done** in `.cursor/rules/task.md` §7.

**Policy:** [.cursor/rules/deferred-manual-testing.mdc](../../.cursor/rules/deferred-manual-testing.mdc)

---

## Before you start

### Agent/automated pre-check (should already be green)

```bash
cd Strategy-2-Problem-Solving/post-wedding-comms-pack
python test_p0_flow.py
```

Expected: `OK: guest + vendor CSV flow passed`

### Your prerequisites

- [ ] Python 3.11+ with deps: `pip install -r requirements.txt`
- [ ] Optional `.env` in this folder:
  - `OPENAI_API_KEY` — guest AI generate
  - `SENDGRID_API_KEY` + `SENDER_EMAIL` — diaspora email send
  - `OPENAI_MODEL` — optional (default `gpt-4o-mini`)
- [ ] P1 only (when built): Paystack test keys documented in README

### Start the app

```bash
cd Strategy-2-Problem-Solving/post-wedding-comms-pack
python -m streamlit run app.py
```

Open the Local URL shown (usually http://localhost:8501).

---

## P0 — Core UI (current build)

### A. Guests tab — sample upload

- [ ] Open **Guests** tab
- [ ] Upload `samples/guests_sample.csv`
- [ ] Confirm success toast and **3 guests** loaded
- [ ] Metrics show Total / Pending / Sent / Skipped

### B. Guests — AI generate (skip if no API key)

- [ ] Set **Sign-off names** in sidebar (e.g. `Ada & Emeka`)
- [ ] Click **Generate guest messages (AI)**
- [ ] Messages appear in expanders; gift/relationship context feels reasonable
- [ ] Edit one message; confirm it sticks after interacting with another expander

### C. Guests — checklist & export

- [ ] Change one guest **Status** to Sent, one to Skipped
- [ ] Filter by **Pending** — only pending rows show
- [ ] Download **export CSV** — open file; columns include `WhatsAppLink`
- [ ] First guest link starts with `https://wa.me/234` (not missing country code)
- [ ] Download **copy-paste text** — readable blocks per guest

### D. Guests — WhatsApp on phone (optional but recommended)

- [x] Open one `wa.me` link on your phone — **passed 2026-12-11** via a temporary link test page (your own number typed on the phone, nothing stored)
- [x] WhatsApp opens with pre-filled message text — message rendered intact, including the emoji and the dash

### E. Guests — legacy CSV (Name + Email only)

- [ ] Upload a tiny CSV: `Name,Email` / `Test User,test@example.com`
- [ ] App accepts it (Phone column empty)
- [ ] **Send email** button: only runs if SendGrid configured; otherwise clear error

### F. Vendors tab

- [ ] Upload `samples/vendors_sample.csv` — **2 vendors** load
- [ ] Click **Apply thank-you template to all** — messages populated
- [ ] Click **Apply review-request template to all** — review wording + link where present
- [ ] Download vendor export CSV and copy-paste text

---

## P1 — Paystack unlock (run at **v1** sign-off)

_Automated: `python -m unittest test_paystack.py` (mocked API + webhook, 20 tests including the 2026-12-11 amount/product guard)._

**Passed 2026-12-13 on the live app, test mode only.** Keys went in via **Streamlit Secrets**, not `.env`: `PAYSTACK_SECRET_KEY` (test), `PAYMENTS_DISABLED="0"`, `PAYSTACK_AMOUNT_KOBO="1000000"`, `PAYSTACK_CURRENCY="NGN"`, `PAYSTACK_CALLBACK_URL` = app URL. Turned back to `PAYMENTS_DISABLED="1"` after the pass.

- [x] Set `PAYMENTS_DISABLED=0` and `PAYSTACK_SECRET_KEY` — **passed 2026-12-13.** The sidebar switched from "Payments disabled (dev mode)" to **Unlock** with the ₦10,000 caption, which also proves `PAYSTACK_AMOUNT_KOBO` reached the code, because that caption is computed from it.
- [x] Sidebar **Get Paystack payment link** opens checkout — **passed 2026-12-13.** Paystack showed the **TEST** banner, never Live.
- [x] After test payment, **Verify payment** with reference unlocks exports/AI — **passed twice the same day**: the redirect path (`?reference=` on the way back) and the manual **Already paid? Paste reference** box, which produced "Verified - you can use all features."
- [x] Gated actions blocked before unlock, open after — **passed 2026-12-13.** **Download export CSV** produced `guest_comms_export.csv` with columns `Name, Phone, Status, Message, WhatsAppLink` and correct phone normalisation (`08031234567` → `2348031234567`, `2347012345678` unchanged).
- [ ] Optional: `python webhook_server.py` receives `charge.success` — **not tested.** Needs a public URL and Paystack dashboard config. The webhook path is unit-tested only.

**Two caveats, both still open:**

1. **Simulator only.** Paystack's test page offered **Success / Bank Authentication / Declined** instead of a card form, so the real hosted card page has never been seen. The first real card entry happens with the first real customer.
2. **Sleep costs the session.** The free tier slept mid-flow and the unlock reset with it. The paste-reference box recovers it, but only if the couple still has that reference. Unlock is per browser session and `data/verified_payments.json` lives on an ephemeral container, so a reboot can drop a paid couple. Decide whether to accept that or build a durable unlock before charging real money.

**What this pass does not cover:** a real card, 3DS, refunds, or one-payment-per-couple enforcement.

**Webhook (production):** `POST /paystack/webhook` on port `WEBHOOK_PORT` (default 5001).

---

## P2 — Integration (add sections when built)

- [ ] _Guest-link import — skip until P2_
- [ ] _PDF export — skip until P2_
- [ ] _Local language templates — skip until P2_

---

## Public contact link (owner, once)

**Why not automated:** you create the public form or page, and you sign in as the product.

**Tracker:** `task.md` section 7, and the 2026-11-19 archived row "Pending tasks and priorities". The step-by-step is `landing/SET_CONTACT_URL.md`.

- [x] Set `CONTACT_URL` — done 2026-12-09 as the live app URL for early access, so the page has no dead end and no phone in the repo. A brand Google Form can replace it later in one line. Personal name is not shown to visitors.

---

## Sign-off

| Area | Pass | Fail | Notes |
|------|------|------|-------|
| Guest upload & metrics | ☐ | ☐ | |
| AI messages (if tested) | ☐ | ☐ | |
| Status checklist & filter | ☐ | ☐ | |
| Export CSV / txt | ☐ | ☐ | |
| WhatsApp links (`234…`) | ☐ | ☐ | |
| Vendor templates & export | ☐ | ☐ | |
| P1 payment gate (if applicable) | ☐ | ☐ | |
| Overall v1 ready | ☐ | ☐ | |

**Tester:** _______________ **Date:** _______________

**Fail log (if any):**

```
```

---

## After pass

- Tick manual sign-off in `task.md` §7 if v1 criteria met
- Stage, commit, and push
- Phase 0b (real couples / WTP) is **business validation**, not this UI checklist
