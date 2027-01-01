# 28. The usage counts

Status: **research**, written 2027-01-01. Built, and on since the Privacy Policy of 1 January 2027 (s6). The owner asked on 2027-01-01 (19:36 UTC+2) for a proposal on counting visits, installs and openings, picked D1 at 20:08 UTC+2 (ask Yes or No first in Ireland and the EU only), and gave the go at 21:27 UTC+2: "start building the counter". Totals are kept 24 months (D2). The proposal, with the five scenarios, the law in six countries and the traffic check, is the Claude Doc "Counting visits, installs & openings of Tiles".

Related: Research 8 (the Beta questionnaire, which shares the D1 database), Research 17 (the data table), the marketing plan s6 (the four key numbers).

## 1. What it answers

Four key numbers, read once a month (the marketing plan s6), chosen from Google's HEART framework [7] and the GOV.UK Service Manual's few key measures [5]:

1. New devices per week.
2. The share of a week's new devices back in week 5.
3. The share that export a document.
4. Installs per week.

The counts are of **devices, not people**: a founder on a phone and a laptop counts twice, and a cleared browser counts again as new.

## 2. What never counts

- A page nobody presses, taps or types on (bots, link previews): an opening counts only after the first press, tap or key.
- Any address but app.northstardust.studio (preview copies on pages.dev, `npm run dev`).
- The full build and the desktop app (Tauri), and a device offline (nothing waits to be sent).
- A device opened once with `?owner` in its address: it keeps the mark and never counts again.
- The two examples (Lumen & Loom, Quillfield): their steps never count.
- On an Irish or EU time zone, anything before the founder's Yes.

## 3. What is counted (`src/services/UsageCountService.ts`)

| Event | When | Sent with it |
|---|---|---|
| opened | At most once a day per device, after the first press, tap or key | weeks since the device's first opening, browser or installed, store |
| active-week | The first opening of each week (Monday to Sunday) | the same. Weeks 0 is a new device |
| installed | Once: the browser's install signal, or the first opening as an installed app (the iPhone's Home Screen) | the same |
| first-organisation | The first screen opened in the founder's own Organisation on the device | the same |
| system-completed | Each Foundation System completed from then on (`src/components/shell/UsageSteps.tsx`) | the System |
| document-exported | Each document exported (`BusinessDocumentsView.tsx`) | the document |

Every count also carries the screen group (Design 2 s4) and the build's commit. The device keeps, in `northstardust-usage-counts`, only: the week of its first opening, the last day and week counted, the owner's mark, whether an install was counted, the Yes or No, and the Settings switch. `northstardust-usage-steps` keeps which Systems were already completed, so a System completed before the counts began never counts. Neither is ever sent, and neither holds an identifier.

**Store source (M4).** Each store package opens at its own start address: `/?source=play` (Google Play), `/?source=msstore` (Microsoft Store), `/?source=apple` (the App Store). The manifest's `id` stays `/` [9]. An opening from the web carries no source.

## 4. Where the counts go

- **The receiver**, `functions/api/count.js` (POST /api/count): refuses any Origin but the app's, a body over 512 bytes, and any value not on its lists. It adds 1 to a daily total in the D1 database BETA_DB (table `counts`: day, event, place, screen group, country, version, source, detail, weeks, n). The country is Cloudflare's reading of the request, and the IP address is never kept. Totals older than 730 days are deleted on each count (D2). Cloudflare's free rate-limiting rule blocks more than 10 posts in 10 seconds from one address [3].
- **The report**, `functions/api/report.js` (GET /api/report): asks for the key REPORT_KEY (a secret of the Cloudflare Pages project) in the browser's sign-in box, and answers 503 until it is set. It shows 26 weeks: new and active devices, openings, installs, the share of each week's new devices back in weeks 2, 5 and 13, first Organisations, Systems completed and documents exported. Then come the last four weeks by screen group, place, country, version, store and document. A group of fewer than 5 joins "Other". The service worker never answers /api/ with the app's page (`navigateFallbackDenylist`, vite.config.ts).

## 5. The agreement (D1)

| Where the device's time zone is | What the founder sees | Law |
|---|---|---|
| Ireland or another EU or EEA country | After the welcome, "Help improve TILES?" with "No, thanks" and "Yes, count", alike in look. Nothing counts before Yes. | ePrivacy Regulations 2011 reg. 5 (S.I. 336/2011) [4], and a script's ping is "access" [6] |
| The UK | The welcome's line: "TILES counts openings, installs and finished steps anonymously, to learn what helps founders. Settings turns it off." | PECR reg. 6 statistical purposes exception, with a clear notice and a simple way to object [8] |
| The US, Canada, Australia, New Zealand | The same line | Notice: CCPA [1], PIPEDA meaningful consent [12], APP notice [11], IPP 3 [13] |

Settings > Usage counts holds the switch "Count my use anonymously", for the device in every Organisation (on unless turned off, or answered No where it is asked). The words follow Questions 2 and Interface 9 (`src/data/firstVisit.ts`, USAGE_COUNTS).

## 6. Turning it on

`USAGE_COUNTS_ON` (UsageCountService.ts) is on. `VITE_COUNTS=off` turns it off for a local check. Only the store and web version at app.northstardust.studio counts, shows the welcome's line, asks the Yes or No or shows the Settings switch, so a preview copy, `npm run dev` and the layout checks show none of them. It was turned on in this order:

1. The Privacy Policy (northstardust.studio/privacy, "Last updated 1 January 2027") gained "Usage counts": what is counted, why, that nothing identifies anyone, the 24 months, the Yes or No in Ireland, the EU and the EEA, and the Settings switch. Google Play's data safety form and Apple's privacy labels say the same at their listings.
2. `TERMS_VERSION` (TermsService.ts) moved to 2027-01-01, the Privacy Policy's date, so every device sees the welcome, and its line, once.
3. REPORT_KEY is set by the owner in the Cloudflare Pages project (a long random key, kept in a password manager).

## 7. Sources

1. California Attorney General (2026) *California Consumer Privacy Act (CCPA)*. Available at: https://oag.ca.gov/privacy/ccpa (Accessed: 1 January 2027).
2. Cloudflare (2026) *Pages Functions pricing*. Available at: https://developers.cloudflare.com/pages/functions/pricing (Accessed: 1 January 2027).
3. Cloudflare (2026) *Rate limiting rules*. Available at: https://developers.cloudflare.com/waf/rate-limiting-rules/ (Accessed: 1 January 2027).
4. Data Protection Commission (2020) *Guidance on cookies and other tracking technologies*. Available at: https://dataprotection.ie/en/dpc-guidance/cookies (Accessed: 1 January 2027).
5. GOV.UK (2026) *How to set performance metrics for your service*, Service Manual. Available at: https://www.gov.uk/service-manual/measuring-success/how-to-set-performance-metrics-for-your-service (Accessed: 1 January 2027).
6. European Data Protection Board (2024) *Guidelines 2/2023 on the technical scope of Art. 5(3) of the ePrivacy Directive*, version 2.0. Available at: https://edpb.europa.eu/system/files/2024-10/edpb_guidelines_202302_technical_scope_art_53_eprivacydirective_v2_en_0.pdf (Accessed: 1 January 2027).
7. Rodden, K., Hutchinson, H. and Fu, X. (2010) *Measuring the user experience on a large scale: user-centered metrics for web applications*, CHI 2010, Google Research. Available at: https://research.google/pubs/measuring-the-user-experience-on-a-large-scale-user-centered-metrics-for-web-applications/ (Accessed: 1 January 2027).
8. Information Commissioner's Office (2026) *What are the exceptions?*, Guidance on the use of storage and access technologies. Available at: https://ico.org.uk/for-organisations/direct-marketing-and-privacy-and-electronic-communications/guidance-on-the-use-of-storage-and-access-technologies/what-are-the-exceptions/ (Accessed: 1 January 2027).
9. web.dev (2026) *Detection*, Learn PWA. Available at: https://web.dev/learn/pwa/detection (Accessed: 1 January 2027).
10. North Stardust (2026) *Privacy Policy*. Available at: https://northstardust.studio/privacy (Accessed: 1 January 2027).
11. Office of the Australian Information Commissioner (2024) *Small business*. Available at: https://www.oaic.gov.au/privacy/privacy-for-organisations/small-business (Accessed: 1 January 2027).
12. Office of the Privacy Commissioner of Canada (2018) *Guidelines for obtaining meaningful consent*. Available at: https://www.priv.gc.ca/en/privacy-topics/collecting-personal-information/consent/gl_omc_201805 (Accessed: 1 January 2027).
13. Privacy Commissioner (2026) *Principle 3: Collection of information from subject*. Available at: https://www.privacy.org.nz/privacy-principles/3/ (Accessed: 1 January 2027).
