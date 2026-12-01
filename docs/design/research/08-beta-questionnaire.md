# 8. Beta questionnaire: what the app asks its Beta founders

Status: **proposal**, written 2026-11-21. The questions North Stardust would ask its Beta founders about the app, in sections, with the choices of each. Version 1 is built (section 8) and asked in the Beta; version 2, shorter, is proposed in section 9. Asked by the owner on 2026-11-21 00:56 UTC+2: "Create a questionnaire proposal for the app to the users as part of the Beta version".

**Who answers:** Beta founders (early-stage, solo or a small team) after they have used the app for at least one System, and again after they have exported a document. **How long:** about 10 minutes; every question optional except the consent. **How:** a short form linked from the Workbook (a later build), or a hosted form; answers are anonymous unless the person chooses to leave an email. **Wording:** UK English, affirmative, one question at a time, choices first and a short text box where a choice cannot say it.

## 0. Consent

1. I agree that my answers are used to improve North Stardust. (tick, required)
2. You may contact me about my answers. (tick; then an email box)

## 1. About you and your business

3. Where is your business today? (one choice: An idea / Planning to open / Opened in the last 12 months / Open for 1 to 3 years / Open for longer)
4. How many people run it, you included? (one choice: Just me / 2 / 3 to 5 / 6 or more)
5. Who does it sell to? (ticks: People / Businesses / Public bodies)
6. In which country is it registered, or will it be? (dropdown)
7. Have you written a business plan before? (one choice: Never / Once / Several times)

## 2. Getting started

8. How easy was it to start your first Organisation? (1 Very hard – 5 Very easy)
9. What did you expect the app to do for you? (short text)
10. Which System did you start with? (one choice: Identity / Brand / Business / Strategy)

## 3. The Systems (asked for each System the person used)

11. How clear were the questions on this System? (1 Unclear – 5 Very clear)
12. How often did a question already know part of your answer from earlier pages? (one choice: Never / Sometimes / Often / Almost always)
13. Which question took you longest, and why? (short text)
14. Which question would you add? (short text)

## 4. The documents (asked once a document was opened)

15. Which documents did you open? (ticks: Business Plan / Business Model Canvas / Financial Forecast / Funding Request / Financial Plan)
16. How close was the Business Plan to one you could send to a bank or investor? (1 Far – 5 Ready to send)
17. Did any figure surprise you? Which one? (short text)
18. Which format did you export? (ticks: PDF / Markdown / CSV / None yet)

## 5. Using the app (System Usability Scale)

The ten statements of the System Usability Scale (Brooke, 1996), each 1 Strongly disagree – 5 Strongly agree, in their published order and wording (adapted only by "the app" for "this system"). Scored as published: a score out of 100.

## 6. Reading and access

19. Which Appearance did you use most? (one choice: Light / Sepia / Dark / Auto)
20. Did you use the keyboard, a screen reader or zoom to move around the app? (ticks: Keyboard only / Screen reader / Zoom above 150% / None of these)
21. Was anything hard to read, reach or press? (short text)

## 7. What comes next (the future features)

22. Which of these would help you most? Choose up to three. (ticks, 3 max: An AI assistant that suggests answers and checks the plan / Working on one plan with your team / Answering by voice / The app in your language and country / Saving to the cloud and on more devices / Templates for your industry / A pitch deck from your answers / A link to your accounting software)
23. What would an AI assistant need to do for you to trust its suggestions? (short text)
24. Would you pay for North Stardust? (one choice: Yes, monthly / Yes, once / Only for some features / No)
25. How likely are you to recommend North Stardust to another founder? (0–10)
26. Anything else you would like to tell us? (short text)

## 8. The base, as it will be built (Batch 4a; owner, 2026-11-27 21:45 UTC+2: "Beta questionnaire will change, but you can start and build a base")

The questions will change; the base makes that cheap: **every question is one entry in one list**, and the screen, the checks and the sending are built from the list.

### 8.1 The list (`src/data/betaQuestionnaire.ts`)

- A **version** (sent with the answers, so a changed questionnaire never mixes with an older one) and **sections** in order, each with its questions.
- A question: its **number** (1 to 26 as above, permanent, as the question codes), its **words**, its **kind** and, where it has them, its **options**:
  - `consent`: a tick (question 1 required; question 2 optional, with its email box);
  - `single`: one choice (the app's `FittingRadioChoice`);
  - `multi`: ticks, with an optional most (`max: 3` for question 22) (`TickField`);
  - `scale`: 1 to 5, or 0 to 10 (`RatingScale`), its two ends named;
  - `sus`: the ten System Usability Scale statements, one `RatingScaleGroup`;
  - `text`: a short answer (`TextField`).
- **When** it is asked: always, for each System the founder used (questions 11 to 14), or once a document was opened (questions 15 to 18). The founder's own Organisations answer these conditions; nothing is asked twice.
- **Required:** every question (owner, 2026-11-27 20:06 UTC+2: "every question should be answered"), **except** question 2, the permission to contact and its email: consent to contact must be freely given (GDPR, Research 11, section 1), so it stays a choice.

### 8.2 Where it opens

- The **Workbook's Business Documents and Financial Documents** show every document as today, with their Export button as today; until the questionnaire is sent, a format chosen in Export (PDF, Markdown, CSV) opens the questionnaire. Organisation **Export** on the Organisations screen stays open (owner, 2026-11-27).
- The questionnaire is **a section of the Workbook**, "Beta Questionnaire", after the Financial Documents (built so on 2026-11-27: the Workbook already is the app's dialog with its carousel arrows and its tab of bullets, so the questionnaire needs no new layer): its sections as the Handbook's parts, each question its words over the app's own control, a question still to give marked as a card's missing cell is (`components/workbook/BetaQuestionnaire.tsx`); answers save as they are given, so it can be left and resumed.
- Only in the **Foundation edition during the Beta**: `data/edition.ts` `BETA_QUESTIONNAIRE_ON`, on with `VITE_BETA=on` beside `VITE_EDITION=foundation` in the Cloudflare Pages project, set once the receiver is ready (8.4, step 4); left off, nothing is locked, and it is off for Version 1. The owner's full app never locks.

### 8.3 Sending, offline first

- **Send** is pressed once every required answer is given. Online: the answers go to `POST /api/beta` on app.northstardust.studio (a Cloudflare Pages Function in the repository's `functions/`), checked by Cloudflare Turnstile, kept in a D1 database. The reply's receipt unlocks the downloads **on this device**, kept with the questionnaire's version.
- Offline: "Saved. It will be sent when you are back online"; the app sends it on its own when the connection returns (the `online` event, and at the next start), then unlocks.
- Nothing else leaves the device: not the Organisations, not the documents. The privacy policy's Tiles section is updated before the Beta opens: what is sent, why, how long it is kept, the right to delete it.

### 8.4 What the owner sets up in Cloudflare (once, about 10 minutes, when the receiver is built)

1. **Storage & databases › D1 › Create**: `tiles-beta`, in the EU location.
2. **Turnstile › Add widget** for app.northstardust.studio: its site key (public, in the app) and secret key (a secret of the Pages project).
3. **Workers & Pages › tiles › Settings › Bindings**: the D1 database as `BETA_DB`; **Variables and Secrets**: `TURNSTILE_SECRET` (the secret key) and `VITE_TURNSTILE_SITE_KEY` (the site key), always the two together.
4. **Variables and Secrets**: `VITE_BETA` = `on` (Production), then a new deployment: the downloads wait for the questionnaire from then on.

Built so far (2026-11-27): the list, the screen, the lock, the waiting and sending on the device (`services/BetaQuestionnaireService.ts`) and the receiver (`functions/api/beta.js`: one row per questionnaire in a table `answers`, made on its first use; the email kept only with its permission; a Turnstile token required once `TURNSTILE_SECRET` is set). The human check in the app (`services/TurnstileService.ts`): a fresh Turnstile token asked for as the answers go (a token lasts five minutes, so one never waits offline), the widget out of sight unless Cloudflare needs a press; `challenges.cloudflare.com` allowed in the security policy (`public/_headers`). Still to do: the privacy policy's update.

### 8.5 Build order

1. The list and its tests (every id unique; every required question has its kind's answer shape).
2. The screen from the standard parts; the answers saved on the device.
3. The lock on the download buttons, and the unlock.
4. The receiver, the offline queue, the privacy update; then the owner's Cloudflare steps and a live test.

## 9. Version 2 (proposal, 2026-12-01)

Asked by the owner on 2026-12-01 (11:36 UTC+2), reviewed at 11:48: "Do online research regarding relative questionnaire. Check if other similar apps, have any questionnaire. Check my app, and its in app documents. Write a list with questions for the questionnaire. Think the best way to present them, their order, wording, and their style." **[D]** The owner approves the list before it replaces version 1 in `src/data/betaQuestionnaire.ts` (`BETA_QUESTIONNAIRE_VERSION` 2).

### 9.1 What the research says

- **Length:** about 10 questions is a good survey, 15 is long but acceptable, more than 20 fits only at the end of a beta [B1]. Version 1 asks 26 numbered questions, the 4 System questions again for each System used and the 10 usability statements: up to about 48 answers for a founder who used all four Systems.
- **One thing per question,** neutral words, one line if possible; nothing chosen in advance, since people keep a pre-filled answer [B1][B2].
- **Open questions sparingly:** one optional comment box at the end is often enough; a demanding open question is where people stop [B1][B3].
- **Asked at the moment of use** gives more honest answers [B3]: TILES asks when a document is downloaded.
- **Usability in two statements:** UMUX-Lite ("meets my needs", "easy to use") tracks the 10-statement System Usability Scale closely, with good reliability [B4][B5].
- **Will people keep using it:** the Sean Ellis question, "How would you feel if you could no longer use the product?" (very, somewhat, not disappointed); 40% "very disappointed" is the common sign that a product fits its users; about 30 answers are needed before the share settles [B6][B7]. It suits an early product better than a 0-to-10 recommendation score.
- **How people found the app:** asked once, it shows which marketing channel works (`marketing/01-marketing-plan.md`, section 6).

### 9.2 What similar apps do

No business planning app publishes its feedback questionnaire. LivePlan asks guided questions about the business to build the forecast and offers a personal onboarding call [B8]; IdeaBuddy opens with a setup assistant (from a third-party guide). Start-ups commonly use the Sean Ellis question with two or three follow-ups [B6][B7]. TILES's questionnaire is its own design.

### 9.3 TILES checked

- **The app has four Systems** (Identity, Brand, Business, Strategy), **five documents** (Business Plan, Business Model Canvas, Financial Forecast, Funding Request, Financial Plan) and **the tools** of the Handbook's App Guide: Notes, Calendar, Search, the Review, the Glossary, Focus, Appearance (Light, Sepia, Dark, Auto), the text size and the keyboard shortcuts.
- **Version 1 asks things the app already knows or that change nothing:** the System started with (q10), the export format (q18), whether earlier pages filled answers (q12); **and things for later:** trust in an AI assistant (q23).
- **Version 1 repeats itself:** start ease (q8) and the usability statements; the recommendation score (q25) and paying (q24).

### 9.4 The list

The owner's review of the first draft (2026-12-01 11:48 UTC+2) set four rules, approved at 11:51 ("Ok."): the person using TILES may not be the business's owner; questions the app's own answers already settle are filled in and shown, not asked again; the app learns about its user from how the app was used as well as from the answers; the questionnaire asks for extra tools and future features, and how using TILES felt.

Sixteen questions for the person in six sections, about 5 minutes, then the facts the app fills in. "Was" gives the version 1 number; new questions take new numbers (the numbers are permanent, section 8.1). Every question is required, except where marked **optional**.

| # | Section | Question | Control | Options or scale | Was |
|---|---|---|---|---|---|
| 1 | **Consent** | I agree that my answers, and the summary of how I used TILES below, are used to improve TILES. | Tick | | 1 |
| 32 | **About you** | Who are you planning for? | Radio choice | My own business · Someone else's business (as an adviser, mentor or teacher) · A course or practice | new |
| 7 | | Have you written a business plan before? | Radio choice | Never · Once · Several times | 7 |
| 28 | **Using TILES** | How much do you agree? "TILES does what I need for my plan." "TILES is easy to use." | Rating group, two rows | 1 Strongly disagree to 5 Strongly agree | new (UMUX-Lite; replaces 8 and 27) |
| 33 | | How did you feel using TILES? "I felt confident about my answers." "I felt in control of my plan." "I felt calm while working through it." | Rating group, three rows | 1 Strongly disagree to 5 Strongly agree | new |
| 11 | | How clear were the questions in each System you used? | Rating group, one row for each System used | 1 Unclear to 5 Very clear | 11 |
| 13 | | Which question took you longest, and why? (**optional**) | Short text | | 13, 14 |
| 16 | **Your documents** | How ready is each document you opened to share? | Rating group, one row for each document opened | 1 Needs a lot of work to 5 Ready to send | 15, 16 |
| 17 | | Did any figure surprise you? Which one? (**optional**) | Short text | | 17 |
| 21 | **Reading and access** | Was anything hard to read, reach or press? (**optional**) | Short text | | 19, 20, 21 |
| 30 | **What comes next** | How would you feel if you could no longer use TILES? | Radio choice | Very disappointed · Somewhat disappointed · Not disappointed | new (Sean Ellis; replaces 25) |
| 22 | | Which of these would help you most? Choose up to three. | Ticks, three at most | An AI assistant that suggests answers and checks the plan · Working on one plan with your team · Saving to the cloud and on more devices · Templates for your industry · A one-page summary of the plan · A pitch deck from your answers · The app in your language and country · Answering by voice · A link to your accounting software | 22 |
| 34 | | Which tool or feature would you add? (**optional**) | Short text | | new |
| 24 | | Would you pay for TILES? | Radio choice | Yes, monthly · Yes, once · Only for some features · No | 24 |
| 31 | | How did you hear about TILES? | Radio choice | LinkedIn · A friend or colleague · A business support service or course · A search engine · An app store · A community or forum · Somewhere else | new |
| 26 | | Anything else you would like to tell us? (**optional**) | Short text | | 26 |
| 2 | **Contact** | You may contact me about my answers. (**optional**, opens the email box) | Tick and email | | 2 |

**Filled in from the app, shown and editable on the last screen** (not asked; from the Organisation the questionnaire was opened from): the country (was 6), the business stage (was 3), the number of founders (was 4), who it sells to (was 5), the Systems used (sets the rows of 11), the documents opened (sets the rows of 16).

**The summary of use, counted on the device and sent with the answers** (listed openly on the last screen; **needs the Privacy Policy updated first**, since it says today that no device details are kept):

| Signal | What it shows |
|---|---|
| Time spent in each System, and in total | Where the effort goes; which System is hardest |
| Days on which TILES was opened | A plan made in one sitting, or over weeks |
| How complete the plan is (the Review's share answered) | How far founders get before downloading |
| The "i" texts opened, by page | Where the questions need more help |
| Whether an example business was opened, and when | Whether the examples help people start |
| Phone, tablet or computer; installed or in the browser; used offline | Where and how TILES is used |
| Appearance and text size chosen | Reading needs (was 19) |
| Time taken by the questionnaire | Whether it stays short enough |

**Retired:** 3, 4, 5 and 6 (now filled in from the app), 8 (start ease: now in 28), 9 (what you expected), 10 (the System started with: now in the summary), 12 (answers filled from earlier pages), 14 (a question to add: now in 13 and 34), 15 (documents opened: now filled in), 18 (the export format), 19 (Appearance: now in the summary), 20 (the keyboard and zoom: now in 21), 23 (trust in an AI assistant), 25 (recommendation score: now 30), 27 (the ten usability statements: now 28 and 33).

### 9.5 How it is shown

- **One section at a time,** with the section's name as its heading and the dots and arrows of the Workbook's dialog to move between the six sections (the app's existing carousel), so the founder sees "4 of 6" and the length is clear from the start **[D]**.
- **Short and easy first,** effort later: consent, then two facts about the person, then ratings, then the optional text boxes at the end of their sections, then the future and the comment.
- **The last screen** shows what is sent: the answers, the facts filled in from the plan (each can be corrected) and the summary of use, before Send.
- **Each control is the app's own** (section 8.1): tick, radio choice, rating and rating group, short text. Ratings start empty.
- **The opening line:** "Thank you for trying TILES. Six short sections, about five minutes. Your answers shape what comes next, and once you send them your documents are ready to download."
- **Questions asked only when they apply:** 11 shows a row for each System used; 16 a row for each document opened.

### 9.6 Decisions for the owner

- **[D]** The wording of the list.
- **[D]** The five text questions optional, as the research advises (the owner's rule of 2026-11-27 asks every question); recommendation: optional.
- **[D]** One section at a time, or one page.
- **[D]** The Privacy Policy's update for the summary of use, before version 2 goes live.

### 9.7 Sources for section 9

- [B1] Centercode, "10 tips for writing great beta surveys": https://centercode.com/blog/10-tips-for-writing-great-beta-surveys
- [B2] Centercode, "Our top 8 survey best practices for your next beta test": https://www.centercode.com/blog/our-top-8-survey-best-practices-for-your-next-beta-test
- [B3] Userpilot, "Beta testing feedback form: template, best practices and examples": https://userpilot.com/blog/beta-testing-feedback-form-template-best-practices-and-examples/
- [B4] Lewis, Utesch and Maher (2013), "UMUX-LITE: when there's no time for the SUS", CHI 2013: https://ccy05327.github.io/SDD/08-PDF/UMUX-LITE%20-%20when%20there's%20no%20time%20for%20the%20SUS.pdf
- [B5] MeasuringU, UMUX-Lite and UX-Lite: https://measuringu.com/?p=28615
- [B6] Typeform, "The product-market fit survey: the Sean Ellis test reimagined": https://www.typeform.com/blog/product-market-fit-survey-the-sean-ellis-test-reimagined
- [B7] Formbricks, "Product-market fit survey questions": https://formbricks.com/blog/product-market-fit-survey-questions
- [B8] Bplans, "Business plan software" (LivePlan): https://bplans.com/business-plan-software/

## How the answers are used

- The SUS score and Q25 (Net Promoter, 0–10) are tracked per Beta round.
- Q11–Q14 point to the questions to change (Questions 6, the register; Questions 3, the question guide).
- Q22–Q23 rank the future features (the app guide and future features document).
- Text answers are read in full; nothing is published with a name.

## References

Brooke, J. (1996) 'SUS: a "quick and dirty" usability scale', in Jordan, P.W. et al. (eds) *Usability Evaluation in Industry*. London: Taylor & Francis, pp. 189–194.

Reichheld, F.F. (2003) 'The one number you need to grow', *Harvard Business Review*, 81(12), pp. 46–54.

W3C (2023) *Web Content Accessibility Guidelines (WCAG) 2.2*. Available at: https://www.w3.org/TR/WCAG22/ (Accessed: 21 November 2026).

Information Commissioner's Office (n.d.) *Consent*. Available at: https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/lawful-basis/consent/ (Accessed: 21 November 2026).
