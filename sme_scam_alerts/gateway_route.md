# Direct SMS Gateway Route (verified notes)

**Pass date:** 26 December 2026

**Status:** Research notes only. Phase 0 docs. No app, no code, no gateway account opened, no paid service.

Use this with `../README.md`, `pilot/pilot_plan.md` and `pilot/source_watchlist.md`.

## 1. The route in plain words

```
Subscriber numbers
       |
       v
Nigerian SMS gateway or aggregator
       |
       v
MTN, Airtel, Glo and 9mobile
       |
       v
Subscriber phone, showing your registered sender ID
```

You deal with the gateway. The gateway already has network connections and submits the sender ID for approval.

## 2. Verified findings from opened pages

### NCC: DND and unsolicited messages

Opened pages:

- https://consumer.ncc.gov.ng/articles/111-do-not-disturb-dnd-service-in-nigeria
- https://consumer.ncc.gov.ng/articles/33-rules-on-unsolicited-calls-and-sms

What the pages say:

- DND short code is 2442 across all networks.
- NCC describes the service as free, with no additional cost.
- Full DND: text STOP to 2442.
- Partial DND: text HELP to 2442, then text a category number.
- Relevant categories include 1 for Banking, Insurance and Financial Products, and 11 for News Alerts.
- Check status: text STATUS to 2442.
- Re-allow messages: text ALLOW to 2442.
- VAS check: dial *305# to view active VAS subscriptions and cancel unwanted ones.
- NCC presents DND as blocking unsolicited or promotional messages.

Not shown on these pages:

- Sender ID registration documents.
- Double opt-in wording.
- How an opted-in alert SMS is treated for DND.

Ask the chosen gateway to confirm the DND treatment before launch.

### NDPC: subscriber phone numbers

Opened document:

- https://ndpc.gov.ng/wp-content/uploads/2025/07/Updated-Guidance-Notice-on-Registtration-2024.pdf

What the guidance notice says:

| Classification | Trigger shown in the notice | Registration fee shown |
|----------------|-----------------------------|------------------------|
| Not of major importance | Includes traders with fewer than 15 employees or artisans keeping only routine phone contacts, receipts and addresses, subject to the wording in the notice | Not listed |
| Ordinary High Level | Processing personal data of over 200 but under 1,000 data subjects within 6 months | N10,000 |
| Extra High Level | Over 1,000 but under 5,000 data subjects within 6 months | N100,000 |
| Ultra High Level | Over 5,000 data subjects within 6 months, or listed sectors such as fintech and payment gateways | N250,000 |

What this means for the alert service:

- Phone numbers are personal data.
- If the list passes 200 subscribers in six months, the notice points toward Ordinary High Level registration at N10,000, unless an exception applies.
- Under 200, privacy duties still apply.
- The small-trader exception wording is narrow. Confirm before relying on it. Not legal advice.

### CAC: registration steps and official fees

Opened pages:

- https://www.cac.gov.ng/services/business-name
- https://www.cac.gov.ng/services/company-registration
- https://www.cac.gov.ng/api/download-fees

| Route | Steps on CAC pages | Fees in the official schedule |
|-------|--------------------|-------------------------------|
| Business name | Check name availability, complete pre-registration form, upload documents, pay fee, get electronic certificate and certified extract | N1,000 name reservation plus N20,000 registration and certified true copy = N21,000 |
| Company limited by shares | Check name, reserve name, complete digital pre-registration, upload documents, pay filing and stamp duty fees, download certificate and extract | N1,000 name reservation plus N10,000 per N1m or part thereof of share capital for a small or private company. At N1m share capital that is N11,000 before stamp duty and professional fees |

Important point: Africa's Talking asks for a certificate of incorporation for a Nigerian sender ID. That points to the company route, not only a business name certificate.

### Africa's Talking: sender ID and public fees

Opened pages:

- https://help.africastalking.com/en/articles/2257657-how-do-i-get-a-sender-id-in-nigeria
- https://africastalking.com/pricing

Sender ID steps shown:

- Sender IDs are free to raise on Africa's Talking. Normal SMS charges still apply.
- Sender ID must be within 11 characters.
- Required documents for Nigeria:
  - Contact persons form.
  - ID: driver's licence, national ID or passport.
  - Certificate of incorporation.
  - Promotional SMS: Airtel letter of request on company letterhead.
  - Transactional SMS: Africa's Talking letter draft addressed to the four telcos separately, plus a financial or gaming licence if the business is in those sectors.
- The page says to send the documents to their support email. Approval time is not shown.

Public Nigeria SMS rates shown, in NGN per SMS:

| Type | MTN | Airtel | Glo | T2 |
|------|-----|--------|-----|----|
| Transactional, visible tiers | 5.80 / 5.70 / 5.40 | 6.00 / 5.90 / 5.60 | 5.50 / 5.40 / 5.00 | 5.64 / 5.62 / 5.59 / 5.54 |
| Promotional, visible tiers | 5.40 / 5.30 / 5.00 | 5.50 / 5.40 / 5.20 | 5.00 / 4.90 / 4.60 | 5.56 / 5.54 / 5.48 / 5.43 |

Notes:

- Top volume tier says Contact Sales.
- One SMS is up to 160 characters, or 70 characters with special characters.

USSD fees shown for Nigeria:

- Shared USSD code: setup free, monthly maintenance N53,750, compulsory deposit N100,000 for session costs and infrastructure fees.
- Dedicated USSD code: NCC application N11,500, code acquisition N100,000 plus VAT, integration N100,000 plus VAT, MTN connection N500,000 plus VAT, monthly maintenance N70,000 plus VAT, compulsory deposit N100,000 plus VAT.
- Prepaid USSD lets the end user's airtime pay the session charge. That is payment for USSD session access, not proof that a gateway will collect a N110 subscription fee into a seller's account.

### Termii: sender ID and public pricing

Opened pages:

- https://developers.termii.com/sender-id
- https://termii.com/pricing

What the pages show:

- Sender ID request is a POST with api_key, sender_id, use_case and company.
- Alphanumeric sender ID length is 3 to 11 characters.
- Sender ID statuses include active, pending and blocked.
- Response says the request goes to Termii admin for review and the account manager contacts the customer.
- No approval time is shown.
- Termii's public pricing page does not publish a Nigerian per-SMS rate card. It says SMS, WhatsApp and email are billed per transaction and rates vary by destination and channel, so you must talk to sales. Termii's exact SMS price could not be compared from public pages.

### BulkSMSNigeria: sender ID, public pricing and DND caveat

Opened pages:

- https://www.bulksmsnigeria.com/pricing
- https://www.bulksmsnigeria.com/features/custom-sender-id
- https://www.bulksmsnigeria.com/resources/sender-id-guide
- https://www.bulksmsnigeria.com/features/dnd-delivery
- https://www.bulksmsnigeria.com/resources/dnd-delivery-guide

Public SMS pricing shown:

- N6.49 per SMS excluding 7.5% VAT.
- Same rate on MTN, Airtel, Glo, 9mobile and other listed networks.
- About N6.98 per SMS once VAT is added.
- One SMS is 160 GSM characters or 70 Unicode characters.
- No monthly fee and no minimum commitment shown on the pricing page.
- Signup credit: N50 free SMS credit.
- Wallet funding: instant virtual account or card. Manual bank transfer has a N5,000 minimum and up to 6 hours verification in business hours.
- Pricing table lists DND delivery as available at N6.49, but the DND feature page and guide say something different:
  - Standard route at N6.49 cannot reach DND numbers.
  - Corporate or premium DND route costs more than standard, needs a registered business sender ID, and price is contact sales.
  - DND promotional messages are discussed only for customers who explicitly opted in.

Sender ID details shown:

- Alphanumeric sender ID up to 11 characters, letters and numbers only, no spaces or special characters.
- Up to 5 sender IDs per account.
- Alphanumeric sender IDs are one-way, so recipients cannot reply. Two-way SMS needs a dedicated shortcode.
- Approval time conflicts on its own pages: the feature page says most IDs are approved within 24 hours, while the guide says 3 to 7 business days across the four networks.
- Guide steps: choose sender ID, submit request with business documents, provider verifies, provider submits to MTN, Glo, Airtel and 9mobile, networks approve, then activation and testing.
- Typical documents listed in the guide: CAC certificate or business registration, company letter on letterhead, government ID of director or owner, official business email and phone number, purpose statement, and website or other evidence of legitimate business.
- No sender ID fee is shown on these pages.

Important for the alert service: because the sender ID cannot receive replies, a STOP or START instruction that expects a reply to the sender ID will not work. Direct SMS would need a two-way shortcode, another inbound number or USSD opt-out. The free WhatsApp pilot is not affected because replies go through WhatsApp.

### SmartSMSSolutions: conflicting public rates and sender ID steps

Opened pages:

- https://smartsmssolutions.com/pricing
- https://smartsmssolutions.com/products/bulk-sms
- https://smartsmssolutions.com/products/api
- https://developer.smartsmssolutions.com/ and its public collection data at https://developer.smartsmssolutions.com/api/collections/15261322/2sBY4Mv1zY?segregateAuth=true&versionTag=latest

Public SMS rates conflict:

| Page | What it shows |
|------|---------------|
| Pricing page, marked last updated 27 August 2025 | Nigerian SMS rows show N0.00, so the page is unusable as a rate card. Voice OTP shows N0.40 per second and N0.30 per second on different rows |
| Bulk SMS product page | Starter starting at N6.43 per SMS under 10,000 per month. Growth starting at N6.18 for 10,000 to 100,000 per month. Enterprise custom |
| Same Bulk SMS page live preview | N2.50 x 2,450 = N6,125 |
| API page | Starting at N2.50 per SMS, no setup fee, no monthly fee |

Sender ID steps shown:

- Free account, no card required.
- Register sender ID in the dashboard, up to 11 characters.
- Provider says it handles the approval workflow with the Nigerian regulator.
- Product page says most IDs are approved within 24 to 48 working hours.
- Developer docs show a POST to /io/api/client/v1/senderid/create/ with fields token, senderid, message sample, organisation, regno (government registration number), and address.
- Current pages do not list the full document checklist. An older 2018 blog post on sender IDs without a registered business did not open.

## 3. What this means for the airtime-paid model

Gateway comparison from public pages checked on 26 December 2026:

| Gateway | Public Nigeria SMS rate seen | Sender ID route | Replies |
|---------|------------------------------|-----------------|---------|
| Africa's Talking | About N4.60 to N6.00 per SMS across visible tiers | Free to raise, 11 characters max, certificate of incorporation and telco letters | Not stated on opened pages |
| Termii | No public Nigeria rate card | API or dashboard request, 3 to 11 characters, account manager review | Not stated on opened pages |
| BulkSMSNigeria | N6.49 per SMS excluding 7.5% VAT, about N6.98 with VAT, flat on major networks | Register in account, admin approval, 11 characters max, CAC certificate and other documents | One-way alphanumeric sender ID, replies need separate shortcode or inbound number |
| SmartSMSSolutions | Conflicting figures: N6.43, N6.18, N2.50 and N0.00 on different pages | Dashboard or API, 11 characters max, most approved in 24 to 48 working hours, full documents not listed | Not stated on opened pages |

At about N6.98 per SMS on BulkSMSNigeria, two alerts a week is about N14 per subscriber and three alerts is about N21, before any DND corporate route premium. Africa's Talking visible rates are lower than BulkSMSNigeria's flat rate, but its document checklist is heavier. SmartSMSSolutions cannot be ranked until sales confirms the rate.

| Question | Answer from opened pages |
|----------|--------------------------|
| Can a sender ID be registered? | Yes. Africa's Talking says free to raise. Termii accepts requests through its dashboard or API. BulkSMSNigeria and SmartSMSSolutions register sender IDs in the account, up to 11 characters, with CAC registration documents likely needed. |
| Can SMS be sent cheaply? | Public visible rates are N4.60 to N6.00 on Africa's Talking and about N6.98 including VAT on BulkSMSNigeria. Termii shows no public rate. SmartSMSSolutions public prices conflict. |
| Can a shared USSD code be started? | Yes, but it shows N53,750 monthly plus a N100,000 deposit. Dedicated code is much higher. |
| Can N110 per 7 days be deducted from subscriber airtime like caller tune? | Not confirmed by any page opened. The public pages show SMS sending fees and USSD session billing. They do not show a small-business recurring airtime collection product. That likely needs a telco or VAS agreement or a gateway that specifically offers subscription billing. |

Practical reading: sender ID and SMS sending are straightforward. The hard part is the N110 airtime deduction. Before any app work, ask the gateway sales team one direct question: do you offer recurring airtime or VAS subscription billing for a small business, and what approval and fees are required? If the answer is no, start with SMS plus bank transfer or a virtual account.

## 4. Still to confirm

| Item | Status | How to confirm |
|------|--------|----------------|
| Termii SMS rates per network | Not verified | Ask Termii sales for a Nigeria rate card |
| BulkSMSNigeria DND corporate route price and whether an opted-in alert SMS counts as promotional | Not verified | Ask BulkSMSNigeria sales |
| BulkSMSNigeria sender ID approval time | Conflicts on its own pages: 24 hours against 3 to 7 business days | Ask BulkSMSNigeria sales |
| SmartSMSSolutions actual SMS rate | Conflicts on its own pages: N6.43, N6.18, N2.50 and N0.00 | Ask SmartSMSSolutions sales for a written quote |
| SmartSMSSolutions sender ID document checklist | Not listed on current pages | Ask SmartSMSSolutions sales |
| Airtime-paid recurring subscription for a small business | Not verified | Ask the gateway sales team directly |
| Sender ID approval time for Africa's Talking and Termii | Not verified | Ask the chosen gateway |
| DND treatment for opted-in alert SMS | Not verified | Ask the chosen gateway |
| Two-way STOP or START opt-out with a one-way sender ID | Not verified | Ask gateway about inbound shortcode, inbound number or USSD opt-out |
| NCC sender ID rules direct from NCC | Not verified | The NCC VAS PDF download returned HTTP 403. Ask the gateway for the current rule or try the NCC site again later |
| CAC stamp duty and separate legal or professional fees | Not verified | Check the CAC payment page at registration |

## 5. Sources opened on this pass (26 December 2026)

| Source | Page | What it was used for |
|--------|------|----------------------|
| NCC Consumer Portal | https://consumer.ncc.gov.ng/articles/111-do-not-disturb-dnd-service-in-nigeria | DND short code 2442, full and partial DND, *305# |
| NCC Consumer Portal | https://consumer.ncc.gov.ng/articles/33-rules-on-unsolicited-calls-and-sms | Unsolicited calls and SMS rules, DND categories |
| NDPC | https://ndpc.gov.ng/wp-content/uploads/2025/07/Updated-Guidance-Notice-on-Registtration-2024.pdf | Data controller registration thresholds and fees |
| CAC | https://www.cac.gov.ng/services/business-name | Business name registration steps |
| CAC | https://www.cac.gov.ng/services/company-registration | Company registration steps |
| CAC | https://www.cac.gov.ng/api/download-fees | Official schedule of fees, May 2025 gazette |
| Africa's Talking | https://help.africastalking.com/en/articles/2257657-how-do-i-get-a-sender-id-in-nigeria | Sender ID documents, 11-character limit, free to raise |
| Africa's Talking | https://africastalking.com/pricing | Nigeria SMS and USSD fees |
| Termii | https://developers.termii.com/sender-id | Sender ID API fields and length limits |
| Termii | https://termii.com/pricing | Public pricing page, no Nigeria SMS rate card shown |
| BulkSMSNigeria | https://www.bulksmsnigeria.com/pricing | Flat rate N6.49 excluding 7.5% VAT, no monthly fee, N50 signup credit |
| BulkSMSNigeria | https://www.bulksmsnigeria.com/features/custom-sender-id | 11-character alphanumeric sender ID, one-way, 24-hour approval claim |
| BulkSMSNigeria | https://www.bulksmsnigeria.com/resources/sender-id-guide | Sender ID documents and 3 to 7 business day approval claim |
| BulkSMSNigeria | https://www.bulksmsnigeria.com/features/dnd-delivery | Premium corporate DND route details |
| BulkSMSNigeria | https://www.bulksmsnigeria.com/resources/dnd-delivery-guide | DND route needs a registered business sender ID |
| SmartSMSSolutions | https://smartsmssolutions.com/pricing | Placeholder N0.00 Nigeria SMS rates |
| SmartSMSSolutions | https://smartsmssolutions.com/products/bulk-sms | Starter and Growth rates, 24 to 48 hour approval, conflicting preview price |
| SmartSMSSolutions | https://smartsmssolutions.com/products/api | API page N2.50 per SMS, no setup or monthly fee |
| SmartSMSSolutions | https://developer.smartsmssolutions.com/ | Developer docs and sender ID create endpoint fields |

## 6. Gateway contact channels (verified 27 December 2026)

Opened pages:

- https://www.bulksmsnigeria.com/contact
- https://smartsmssolutions.com/contact
- https://africastalking.com/contact
- https://africastalking.com/about
- https://termii.com/contact

| Gateway | Sales or new account channel | Support channel | What the page says |
|---------|------------------------------|-----------------|--------------------|
| BulkSMSNigeria | sales@bulksmsnigeria.com | support@bulksmsnigeria.com or +234 905 003 0090 | One phone line serves sales and support. Live chat is offered from any page. Hours shown are Monday to Saturday, 8:00 AM to 6:00 PM. Head office is in Calabar, Cross River State |
| SmartSMSSolutions | WhatsApp +234 803 551 5868 or support@smartsmssolutions.com | Same WhatsApp, email, live chat and phone +234 803 551 5868 | Page says all four channels go to the same support team. For sales or volume pricing it says WhatsApp or email is best and they will connect the right person within a working day. Live chat link: https://tawk.to/chat/5eb90645967ae56c52189f31/1fknc8sdo |
| Africa's Talking | Nigeria phone +234 816 066 3047 or info@africastalking.com | Same channels plus the Help Centre links on the site | No separate sales email is shown on the contact page. Holiday notice says offices are closed 18 December 2026 to 6 January 2027, but the platform and support teams remain active |
| Termii | Talk to sales card on the contact page, or book a meeting at https://calendar.app.google/9SQ9iC8neuoUvmsCA | support@termii.com | No direct sales email or phone number is shown on the contact page. The page lists offices in Lagos, Nairobi and Accra |

Practical use:

- Copy the message in `gateway_sales_message.md` and send it to one or all four gateways from your own email or WhatsApp.
- Ask for written answers to the four questions in that message, especially the recurring airtime or VAS subscription question.
- Do not assume a support-only channel is sales. The pages above show where sales or new-account questions are invited.
- No opened contact page confirms recurring airtime collection for a small business. That answer still waits for gateway replies.
