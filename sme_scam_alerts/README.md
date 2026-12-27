# Safe Trader Alerts Subscription

**Status:** Phase 0 docs only. No app, no code, no paid launch yet.

## In one line

A trader or small business owner pays a small amount from airtime (test price idea: N110 for 7 days, or about N300 a month) and gets 2 to 3 short SMS or WhatsApp alerts a week about safety risks circulating now, so they do not lose money to fake transfers, phishing links or OTP tricks.

## Who pays

- Market traders and shop owners who receive transfers daily.
- POS operators and mobile money agents.
- Online sellers on Instagram, WhatsApp and Facebook.
- Cyber cafe operators, transport operators and small business owners.
- Later: market associations and co-operatives that buy for all members at once.

## Why it is light to run

- Sources are public and free: bank security pages, ngCERT and NITDA advisories, NCC alerts, EFCC and NPF notices, news reports.
- No field data collection and no official deadline blame.
- Messages are pattern warnings, not tax, legal or financial advice.

## Channels and price (verified 26 December 2026, partly open)

- Delivery: SMS by a Nigerian gateway, or WhatsApp broadcast as the cheaper channel.
- Sender ID: Africa's Talking says free to raise. Termii accepts requests through its API or dashboard. BulkSMSNigeria and SmartSMSSolutions register sender IDs in the account, up to 11 characters. A certificate of incorporation or CAC registration is likely needed. Alphanumeric sender IDs are usually one-way, so STOP or START by reply needs a shortcode, inbound number or USSD opt-out.
- Public SMS rates: Africa's Talking shows about N4.60 to N6.00 per SMS for Nigeria depending on network, type and tier. Termii does not publish a Nigeria SMS rate card. BulkSMSNigeria shows N6.49 per SMS excluding 7.5% VAT, about N6.98 with VAT, flat across major networks, with a premium DND route priced by sales. SmartSMSSolutions shows conflicting figures of N6.43, N6.18, N2.50 and N0.00 on different pages, so ask sales for a written quote.
- Payment: recurring airtime deduction for a N110 weekly subscription is not confirmed on any page opened. Shared USSD shows N53,750 monthly plus a N100,000 deposit, which is session access, not a subscription collection product. Bank transfer or a virtual account is the clear fallback until a telco or gateway confirms airtime subscription billing.
- Pilot week is free. Paid plan starts only after the pilot shows demand.
- Full notes and contact channels: `gateway_route.md`.

## Folder map

- `README.md` - this one-pager.
- `gateway_route.md` - direct SMS gateway route, verified official pages and fees.
- `gateway_sales_message.md` - ready-to-copy sales question for the four gateways.
- `pilot/pilot_plan.md` - 30-day plan, week by week.
- `pilot/daily_checklist.md` - 15-minute morning source check.
- `pilot/templates_sms.md` - welcome, STOP, 5 alert templates, roundup shape.
- `pilot/source_watchlist.md` - 15 public sources to watch.
- `pilot/log_sheet_columns.md` - columns for the three logs.
- `pilot/report_intake_form.md` - privacy-safe subscriber report form.
- `pilot/invite_messages.md` - invite scripts for admin, trader, association.
- `pilot/pilot_tracker.md` - 7-day send schedule and pass marks.
- `pilot/pilot_start_checklist.md` - one-page checklist from Day 0 to Day 7.

## Not yet done

- Free pilot with a real trader group.
- Paid plan and gateway setup.
- Any app, tray, launcher or auto-launch.

## Related

- `C:\dev\Inc\nigeria_sme_loss_prevention` - different idea, possible cross-link only.
- `C:\dev\Inc\.cursor\rules\task.md` - SME-SCAM-ALERT-1 task row added on 26 December 2026. Phase 0 docs only, Phase 1 pilot still open.
