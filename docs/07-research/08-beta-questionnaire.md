# 8. Beta questionnaire: what the app asks its Beta founders

Status: **specification**, written 2026-12-01, approved by the owner on 2026-12-02 (01:38 UTC+2); built on 2026-12-03, steps 1 to 3 of section 8.5 (step 4 waits). The 27 questions TILES asks its Beta founders, in three parts: the beginning, before using the app; the Systems, as each is completed; and the end, once all four Systems are complete. Each question has its options, how it helps, and its "i". The document also covers how the answers show what to improve, why these questions, and how the questionnaire is built. Next: the monthly report script and the privacy policy's update (section 8.5, step 4).

**Who answers:** Beta founders (early-stage, solo or a small team), and the advisers, mentors and teachers who use TILES with them. **How long:** 5 or 6 questions at the beginning, 1 to 5 as each System is completed, 9 once all four Systems are complete; about two minutes each time. **How:** the app's own confirmation messages and "Questions waiting" in the Handbook for a pop-up closed without saving (section 2). **Wording:** UK English, affirmative, natural, one question at a time, choices first and one optional text box (section 3).

**Contents**

- [1. The questions](#1-the-questions)
- [2. How they are shown](#2-how-they-are-shown)
- [3. The wording and when the documents open](#3-the-wording-and-when-the-documents-open)
- [4. The "i" of each question](#4-the-i-of-each-question)
- [5. How the answers show what to improve](#5-how-the-answers-show-what-to-improve)
- [6. Why these questions](#6-why-these-questions)
- [7. Sources](#7-sources)
- [8. How it is built](#8-how-it-is-built)

## 1. The questions

The rules:

- **A question appears only when it can be answered:** at the beginning, about the person; as a System is completed, about that System; at the end, once all four Systems are complete, about the experience and the documents.
- **Each System is asked whether it did its job:** what the founder can now do, asked directly, in plain words; the answers themselves show which part to improve.
- **A rating wherever one fits,** 1 to 5, with its two ends named; a choice only where a rating cannot answer.
- **Short, clear and one thing per question;** every option gives useful information (no "Not sure", no "Somewhere else").
- **Nothing the app already knows is asked:** the country, the business stage, the number of founders, who the business sells to, the Systems completed and the documents opened come from the plan and are shown on the last screen, where they can be corrected.
- **Three pop-ups, each sent as it is answered:** the beginning, the end of each System, and the end, once all four Systems are complete; so answers arrive part by part, also from founders who stop halfway.
- **A notes box ends every pop-up except the beginning,** optional, the app's own Notes field: anything else the founder wants to say. No other open question. The beginning has no notes box (owner, 2026-12-12: "No need Notes at the Before you start").

**Two numbers.** "#" counts every question in the order asked; a follow-up shown only after one answer takes its parent's number and a point (B2.1) (1 to 27). "No." counts within its part: **B** the beginning, **ID** Identity, **BR** Brand, **BU** Business, **ST** Strategy, **E** the end.

### The beginning

At the first visit, in one pop-up with the welcome (Interface 12 proposes it after the Organisations tour, with no greeting of its own): the greeting "Welcome to TILES" and its lines, then the band "Before you start" with the questions. It ends with the consent (B4) and the permission to contact (B5), since every part is sent as soon as it is answered, then the notes box. The questions set the context every later answer is read in: who the plan is for, how much planning the founder has done, and how they found TILES.

| # | No. | Question | Control | Options | How it helps |
|---|---|---|---|---|---|
| 1 | B1 | Who is this plan for? | Radio choice | My own business · Someone else's business (I advise, mentor or teach) · A course or practice | Shows whether advisers, mentors and teachers use TILES: if so, offer it to courses and support services (marketing plan, channel 6) and, later, a licence for them |
| 2 | B2 | How did you plan a business before? | Radio choice | This is my first plan · With a planning app · With a template (Word, Excel, a bank's or a course's form) · With an adviser or accountant · With my own notes | Shows whether TILES serves first-timers (invest in explanations and examples, say "your first business plan" in the store), and what it replaces; one choice, the way used most, so a first plan and another way never meet; it opens B2.1 and, at the end, E8 |
| 3 | B2.1 | Which planning app did you use? Choose all that apply. (shown when "With a planning app" was chosen in B2) | Ticks; "Other" opens one row of three cells | LivePlan · Upmetrics · IdeaBuddy · Bizplan · Enloop · ProjectionHub · PlanGuru · Other: the app's name (text) · what it cost a month (figure, optional; 0 for a free app) · your experience of it (rating 1 to 10). A listed app asks nothing more: its price and features are known (`12-marketing/04-pricing-strategy.md`, sections 1 and 3) | Shows which competitors founders come from, so the price and the store text are set against them; "Other" adds an app to the comparison, with its price and how it was liked |
| 4 | B3 | How did you hear about TILES? | Radio choice | LinkedIn · Another social network · A friend or colleague · An adviser, course or support service · A search engine · An app store · An online community or forum · An article or blog | Shows which marketing channel brings people, so time goes where it works (marketing plan, section 6) |
| 5 | B4 | TILES can use my answers, and the details of my plan shown with them, to improve the app. | Tick (required) | | Required by law before any answer is kept; asked first, since each part is sent as soon as it is answered |
| 6 | B5 | You can contact me about my answers. (optional, opens the email box) | Tick and email | | People to interview, Beta testers for Google Play, quotes for the website |

### The Systems

When all of a System's pages are defined, a congratulations message, heading "Identity is complete" and the line "Well done. A few quick questions about this part.", with that System's questions. Asked once for each System, in the app's order. A System not completed is never asked about. Its answers, the notes and that System's active time are sent as soon as it is done.

**What we need to learn** from each System is whether the founder can now do, in their own business, what the System is there for (its purpose, as its Introduction states it, `src/assets/systems-introduction.md`). So each question asks directly whether the founder can do one real task, in plain words, never the app's own names for its parts (section 6.1). Every rating runs from **1 Not yet to 5 Fully**, so the Systems can be compared from release to release.

**Identity.** What we need to learn: can the founder say who the business is, what it stands for, how it is set up legally, and what each founder brings?

| # | No. | Question | Control | Scale or options | How it helps |
|---|---|---|---|---|---|
| 7 | ID1 | Can you explain what your business does? | Rating | 1 Not yet to 5 Fully | Tests Definition: Organisation and Positioning |
| 8 | ID2 | Can you say what your business stands for? | Rating | 1 Not yet to 5 Fully | Tests Purpose: the six Purpose & Beliefs texts |
| 9 | ID3 | Do you know what it takes to set up your business legally? | Rating | 1 Not yet to 5 Fully | Tests Registrations & Expenses; read with the country from the plan, it shows which countries' rules to strengthen (Questions 10) |
| 10 | ID4 | Can you show what each founder brings to the business? | Rating | 1 Not yet to 5 Fully | Tests Founders & Ownership and the founders' profiles; whether the team can run the business is asked in Business (BU3, BU4) |

**Brand.** What we need to learn: can the founder's brand be applied the same way by anyone, everywhere it appears?

| # | No. | Question | Control | Scale or options | How it helps |
|---|---|---|---|---|---|
| 11 | BR1 | Will your business look and sound the same wherever people meet it? | Rating | 1 Not yet to 5 Fully | Tests the Brand System against its purpose |

**Business.** What we need to learn: can the founder say who will buy and why, how they will win them, what the business needs, whether they can deliver, and whether the money works?

| # | No. | Question | Control | Scale | How it helps |
|---|---|---|---|---|---|
| 12 | BU1 | Can you explain why customers will choose you? | Rating | 1 Not yet to 5 Fully | Tests Foundation: Segments, Profiles, Competitors, Value Propositions, Offerings |
| 13 | BU2 | Do you know how you will win your customers? | Rating | 1 Not yet to 5 Fully | Tests Customer Engagement: Channels, Relationship, the journey |
| 14 | BU3 | Do you know what you need to start and run the business? | Rating | 1 Not yet to 5 Fully | Tests Infrastructure & Capability: Founders, Resources, Activities, Partners & Suppliers, the Inventory |
| 15 | BU4 | Can you deliver everything you plan to sell? | Rating | 1 Not yet to 5 Fully | Tests Capacity & Delivery: the hours, the skills and how missing ones are covered |
| 16 | BU5 | Do you know when your business will make money? | Rating | 1 Not yet to 5 Fully | Tests the Sales Forecast, the Financial pages and the Financial Documents |

**Strategy.** What we need to learn: does the founder know what to do next, and how to tell whether the plan is working?

| # | No. | Question | Control | Scale | How it helps |
|---|---|---|---|---|---|
| 17 | ST1 | Do you know your next steps? | Rating | 1 Not yet to 5 Fully | Tests Situation & Direction: the Compass, Themes, Goals and Objectives |
| 18 | ST2 | Can you tell whether your plan is on track? | Rating | 1 Not yet to 5 Fully | Tests the Roadmap and the Metrics as a way to review progress |

### The end

**When all four Systems are complete** (every page defined), two messages follow. **First, a message with no questions:** the greeting "Congratulations!", then "Foundation is complete!" and "Your Business and Financial Documents are ready.", and one button, "Open my documents"; the documents' tiles flash, and during the Beta the documents open only then (section 3). **Then the end**, greeting "About your time with TILES" and the line "Your answers shape what comes next.": it opens **when the founder closes the first document they opened**, so the documents can be judged, or, if they open none, **at their next visit**, without E1. The questions follow one line of thought, in four groups, each under its heading band: **what TILES did for you** (E1 to E3), **what it could do next** (E4), **how it felt** (E5 to E7), and **how it compares, and what it is worth** (E8, E9); then the Notes and Save. Each group moves from the specific to the general: the documents, then the help, then the tools; the feelings, then the ease of use, then how much TILES would be missed; the apps used before, then the price.

| # | No. | Question | Control | Scale or options | How it helps |
|---|---|---|---|---|---|
| | | **What TILES did for you** | | | |
| 19 | E1 | How well does each document present your business? | Rating group, one row for each document opened | 1 Poorly to 5 Very well | Shows which document to improve first; the founder judges what they can see (how the business comes across), never whether anything is missing |
| 20 | E2 | How much did TILES help you with each of these? | Rating group, four rows | Seeing my business as a whole · Knowing my customers · Knowing whether the money works · Having a plan to act on; each 1 Not at all to 5 A great deal (the documents are rated in E1) | The strengths to keep and to market first, and the ones to improve |
| 21 | E3 | How useful was each tool you used? | Rating group, one row for each tool the founder opened (from the summary of use) | Workbook · Review · Notes · Calendar · Search · Focus · Glossary · Handbook · Keyboard shortcuts · Appearance; each 1 Not useful to 5 Very useful | Which tools are used, and which help: what to keep, improve or show better in the welcome; a tool never opened is read from the summary of use, so it is never asked about |
| | | **What it could do next** | | | |
| 22 | E4 | Which features should TILES add next? Choose up to three. | Ticks, three at most | An AI assistant that suggests and checks answers · Working on a plan with your team · Saving to the cloud · Templates for your industry · A one-page summary · A pitch deck · TILES in your language · Answering by voice · A link to your accounting software | Orders the future features (Guide 3) by what users want. Ticks here, because rating nine features one by one would double the end's length |
| | | **How it felt** | | | |
| 23 | E5 | How did you feel while planning with TILES? | Rating group, three rows, each between two feelings | Confused to Confident · Stressed to Calm · Lost to In control | Shows how founders feel while planning, from release to release; strong scores become a marketing message, weak ones design work |
| 24 | E6 | How easy and comfortable was TILES to use? | Rating group, seven rows, each between two ends | Using TILES overall: Hard to Easy · Reading the text: Hard to Easy · Understanding the words: Hard to Easy · After a session: Tired to Fresh · Contrast and colours: Hard to see to Clear · Text size: Too small to Comfortable · The reading mode you used (Light, Sepia, Dark or Auto): Uncomfortable to Comfortable | Accessibility and reading comfort (WCAG 2.2 AA; the reading modes): a low row points to the contrast, the text sizes, the wording or the length of a session; the reading mode used comes from the plan |
| 25 | E7 | How much would you miss TILES if it were gone? | Rating | 1 Not at all to 5 Very much | How much founders need TILES, in the spirit of the Sean Ellis question as a rating: 40% or more rating 5 means invest and promote; fewer means improve first |
| | | **How it compares, and what it is worth** | | | |
| 26 | E8 | Was TILES more useful than what you used before? (shown when an app, a template or an adviser was chosen in B2) | Rating | 1 Less useful to 5 Far more useful | Where TILES stands against the alternatives founders know |
| 27 | E9 | What would you pay each month for TILES? (shown unless B1 is "A course or practice") | Slider, one amount a month | From a little under the planned price to the top of the competitors' entry plans, in the Organisation's currency, in whole units: £8 to £30, €9 to €35, and 10 to 40 for USD, CAD, AUD and NZD with the currency's own symbol; any other currency in US dollars. The amount shows as the founder moves it; the handle appears at the first touch, so nothing is chosen in advance | The most a founder would pay each month, after weighing what TILES did for them; read with B2.1 against the apps they know, it sets the monthly price (`12-marketing/04-pricing-strategy.md`) |

**In all:** 6 at the beginning (B2.1 only after a planning app, B5 optional); 12 across the four Systems (ID 4, BR 1, BU 5, ST 2); 9 at the end; and an optional notes box in every pop-up but the beginning. Every question is a rating except where a rating cannot answer: who the plan is for, past planning, the apps used, where the founder heard of TILES, the features, the monthly price (a slider) and the two ticks of consent and contact.

## 2. How they are shown

- **The pop-ups** (approved by the owner on 2026-12-02, 02:55 UTC+2: "pop up windows looks good"), each the app's P6 confirmation (Interface 7) in its default colours, with the app's own controls: **the beginning** opens with "Welcome to TILES" (B1 to B5, with B2.1 under B2 when a planning app is chosen); **the end of each System** with "Congratulations!"; **the Foundation complete** message and **the end** as above.
  - **One long card:** the shade starts under the app's header, which is never covered; a card shorter than that space stands in its middle, a longer one starts at its top and runs on down, the page scrolling. On a tablet or a computer the card is up to 720px wide, on a phone the window less 16px each side; its padding 28px (20px on a phone).
  - **The greeting:** the app's largest heading size (--font-h1), in its blue, a blue line under it, its short lines under that in the blue too.
  - **Bands:** each part starts with a heading band in the app's blue (the section band); its questions stand in the app's question bands as the Positioning and Ambassador cards draw them (SingleColumn), every other one tinted, each question's label with its dividing line under it; the bands and their lines run from side to side of the card, the words 12px in (the band rule).
  - **The controls, as in every dialog and floating card:** a radio choice as the stacked radio list; a multiple choice as the tick list with its limit note ("3 max"); a rating group with its words in the left half and its rounds in the right half, the numbers once over them; a single rating across the width (Interface 1, Rating Scale). A row of rounds stands on the **first line** of its words, also where the words take two lines or more (the mid-line rule), and every "i" is glued to its last word. Text lines 1.5 apart.
  - **Every question has its "i"**, which holds what the ends of a rating mean and any detail; no instruction stands in the card itself (the tools are introduced on their own, Interface 12). The optional notes are the app's Notes, its tick field with its "i".
  - **Save** stands only at the end of the card, no Later or Next (owner, 2026-12-02 01:53 and 02:21), drawn as the app's disabled button until every required answer is given.
  - Samples in Light, Sepia and Dark, on phone, tablet and computer, were shown to the owner on 2026-12-02 and approved.
- **A pop-up closed without saving** waits under one line, "Questions waiting", in the Handbook's menu; nothing is asked ahead of its moment, and nothing is kept in a tab of its own.
- **Each part is sent when its Save is pressed** (section 8.3), with the facts from the plan it needs; above the button it shows what is sent.
- **The documents during the Beta:** hidden until all four Systems are complete; then the "Congratulations! Foundation is complete!" message, and their tiles flash until the first is opened.
- **Each control is the app's own** (section 8.1): tick, radio choice, rating and rating group, short text. Ratings start empty.
- **The answers are kept on the device** as they are given, and each part is sent when it is done (section 8.3).

## 3. The wording and when the documents open

- **The wording** follows the app's voice (the standard, section 3: affirmative, natural, UK English, sentence case) and the usual words of such questions: ratings with both ends named in plain words, feelings at the two ends of E5, the Sean Ellis question turned into a rating (E7), read in its spirit (section 6.1), short option labels.
- **When the documents open** (owner, 2026-12-02 01:20 and 01:26 UTC+2: "the business and financial documents should appear only after completing the whole capability"; "At least for the Beta should work like this"): during the Beta the Business and Financial Documents open only when all four Systems are defined, so they arrive complete and a founder never has to guess which parts a document needs. Strategy is the shortest System, so a founder in a hurry can answer it briefly. The end rates only the documents opened, so every question asked can be answered.

## 4. The "i" of each question

Each question carries an "i", as every question in the app does (Interface 10: at most three points of at most 160 characters; what it means first, then why it is asked).

| # | No. | Its "i" |
|---|---|---|
| 1 | B1 | Choose the one closest to you. · Advisers, mentors and teachers use TILES too; this helps us make it right for each. |
| 2 | B2 | Any plan counts: a full plan, a lender's form or a plan for a course. · Choose the way you used most. · It shows what founders use besides TILES, and how much help first-timers need. |
| 3 | B2.1 | Tick every app you used. · For another app, add its name, its monthly price and how you found it. · It shows which apps founders compare TILES with. |
| 4 | B3 | The first place you heard of TILES. · It shows us where to tell other founders about it. |
| 5 | B4 | Your plan itself stays on your device. · Only your answers to these questions, and the details shown with each part, are sent. · The Privacy Policy explains how they are kept, and for how long. |
| 6 | B5 | Tick it if you are happy to hear from us about your answers. · We use your email for this alone. |
| 7 | ID1 | Think of telling a customer or a lender about your business today. · Your rating shows whether Identity helped you put it into words. |
| 8 | ID2 | Your purpose, your values and where you want the business to be. · Your rating shows whether Identity helped you say it. |
| 9 | ID3 | The registrations, taxes and legal costs for your country and business. · Your rating helps us check the rules for your country. |
| 10 | ID4 | Each founder's roles, experience and skills. · Your rating shows whether Identity helped you present them. |
| 11 | BR1 | Your website, your posts, your packaging, your emails. · Your rating shows whether Brand gave you clear standards. |
| 12 | BU1 | Think of the people who will buy, and what makes them choose you. · Your rating shows whether Business helped you see it. |
| 13 | BU2 | How people will hear of you, choose you and buy. · Your rating shows whether Business helped you plan it. |
| 14 | BU3 | The people, things, activities and partners the business needs. · Your rating shows whether Business helped you list them. |
| 15 | BU4 | Your time, your skills and the help you will need. · Your rating shows whether Business helped you check it. |
| 16 | BU5 | Your sales, costs, funding and when you break even. · Your rating shows whether Business helped you work it out. |
| 17 | ST1 | What you will do in the coming months, and in what order. · Your rating shows whether Strategy gave you a clear direction. |
| 18 | ST2 | The goals, dates and measures that show progress. · Your rating shows whether Strategy helps you review your plan. |
| 19 | E1 | How clearly and convincingly the document shows your business to a reader. · It shows which document to improve first. |
| 20 | E2 | Rate each one for your plan. · Strong ratings are what we keep; low ones show what to improve. |
| 21 | E3 | Only the tools you opened are listed. · Your ratings show which tools to keep and which to improve. |
| 22 | E4 | Features TILES could add next. · Your choices set the order in which they are built. |
| 23 | E5 | Choose a point between the two feelings on each row. · Your ratings show whether TILES feels clear and calm to use. |
| 24 | E6 | Think of using TILES overall, then reading, the words, the colours and the text size. · Your ratings show where TILES needs to be easier on the eyes and the mind. |
| 25 | E7 | Imagine TILES were gone tomorrow. · Your rating shows how much TILES matters to the founders who use it. |
| 26 | E8 | Compare with the app, template or help you used before. · Your rating shows where TILES stands. |
| 27 | E9 | Think of what TILES does for your business each month. · Your answer helps set a fair monthly price after the Beta. |

## 5. How the answers show what to improve

The answers arrive in the database (section 8.3). Once a month during the Beta, a short report reads them and lists what to improve first. It is a script in `tools/` that reads an export of the database and writes the report (`npm run beta:report`, beside the project's other commands such as `docs:check` and `check:layout`), built with these questions. The name is only the command the owner runs once a month; founders never see it.

| What to look at | Questions | When it says "improve this" | What to improve |
|---|---|---|---|
| **Identity** | ID1 to ID4 | An average under 3.5, or one founder in five rating 1 or 2 | The part the low question tests: Definition (ID1), Purpose (ID2), Registrations & Expenses for the countries where ID3 is low, the founders' profiles (ID4) |
| **Brand** | BR1 | The same | The Ambassador or the Style, read with the time per page and the notes |
| **Business** | BU1 to BU5 | The same, for each question | The page the low question tests: Foundation, Customer Engagement, Infrastructure & Capability, Capacity & Delivery, or the Financial pages |
| **Strategy** | ST1, ST2 | The same | Situation & Direction, or the Roadmap |
| **Time in each System** | Active time per page answered, and the "i" texts opened | Never by itself: it explains the rows above | Where a System's questions flag a part, a long time there confirms it |
| **Where people stop** | The Systems completed and the documents opened, from the plan | Many founders stop before a System | The System where they stop, before the ones after it |
| **What TILES does for founders** | E1, E2 | An average under 3.5 on a row | The document rated lowest (E1); the help rated highest (E2) becomes the marketing message, the lowest is improved |
| **What to build next** | E4 | The three features chosen most, and the notes | The order of Guide 3 |
| **How it felt** | E5 | An average under 3.5 on a row; or a fall from one release to the next | The parts named in the notes; then the tour (Interface 12) and the help (Research 17) |
| **Reading and access** | E6 | An average under 3.5 on a row | The row that is low: the wording (Understanding), the contrast and colours, the text sizes, the reading modes, or the length of a session (After a session); checked against WCAG 2.2 AA |
| **The tools** | E3, and the tools opened from the summary of use | A tool used by few, or rated under 3.5 | Show it in the tour (Interface 12), or improve it |
| **Is TILES needed** | E7 | Fewer than 40% rating 5 (with at least 30 answers) | What those rating 5 value most (E2) is what to strengthen; their profile (B1, B2, the plan's details) is the audience to market to |
| **What you used before** | B2, B2.1, E8 | An average under 3.5 against one kind of alternative; most founders on their first plan. B2.1's 1-to-10 experience of an "Other" app is read on its own (its median, with the app's monthly price), never averaged with E8's 1-to-5 | What that alternative does better, read in the notes; for first-timers, explanations and examples first; an "Other" app named often joins the comparison of the pricing strategy |
| **What it is worth** | E9 | The median amount, above all of those rating 5 in E7; the amount most founders still accept | The price range for the pricing strategy |
| **The marketing** | B1, B2, B3 | The channel that brings the most founders, and the most who complete a System | Where to spend time (`12-marketing/01-marketing-plan.md`, section 6) |

**How time is measured:**

- **Active time only:** the app counts time while TILES is on screen and the person has typed, pressed or scrolled within the last minute; a break, another tab or a call stops the count. Work in another window at the same time cannot be told apart entirely, so time stays a weak sign.
- **Per page answered:** each System's active time is divided by its pages answered, since the Business System holds far more than Brand or Strategy.
- **Each System against itself:** the median across founders and the change from one release to the next; one System is never compared with another.
- **Counted on the device, offline too:** the totals stay on the device beside the plan, as numbers only (for example, "Business: 94 minutes, 12 pages answered"), with the tools opened and the reading mode used (E3, E6), with no clock time and no content. Each System's totals are sent with that System's answers, after the consent of B4, and its pop-up shows them first. With no connection then, the answers wait on the device (section 8.3) and go the next time the app is online, with the line "Your answers will be sent when you're back online." A founder who is never online sends nothing.
- **Never the decision:** a System is flagged by its own questions (ID, BR, BU, ST); time and the "i" texts opened only help explain why.

**Each improvement is checked the next month:** the same questions show whether the change helped. **Kept private:** text answers are read in full; nothing is published with a name, and a note is quoted only with the contact permission of B5.

## 6. Why these questions

### 6.1 What the research says

- **Length:** about 10 questions is a good survey, 15 is long but acceptable, more than 20 fits only at the end of a beta [B1]: hence three short parts of 5 to 6, 1 to 5 and 9.
- **One thing per question,** neutral words, one line if possible; nothing chosen in advance, since people keep a pre-filled answer [B1][B2].
- **Open questions sparingly:** one optional comment box at the end is often enough; a demanding open question is where people stop [B1][B3].
- **Asked at the moment of use** gives more honest answers [B3]: TILES asks as each System is completed and once all four Systems are complete.
- **Ask what we need to learn, in the founder's words:** start from the decision each answer informs, and ask about the founder's goal and outcome, specific and neutral, never leading [B11]. Simple, concrete words; the app's own names for its parts are jargon to a founder [B10].
- **Ask directly about one real task:** a question tied to one task of the domain shows what a person can now do; a direct question reads faster than an agree-or-disagree statement, and positive wording reads more clearly than negated items [B9].
- **Ratings first:** a 1-to-5 rating with both ends named is quick to answer and easy to compare across founders and releases; ease of use stays one row of E6 ("Using TILES overall: Hard to Easy"), as UMUX-Lite measures it [B4][B5].
- **Value before price:** the end first asks what TILES did for the founder, then what more it could do, how it felt, and how it compares; the worth of the plan comes last, once its benefit has been weighed.
- **Will people keep using it:** the Sean Ellis question, "How would you feel if you could no longer use the product?"; 40% "very disappointed" is the common sign that a product fits its users; about 30 answers are needed before the share settles [B6][B7]. TILES asks it as a rating (E7), with the top rating read as "very disappointed".
- **How people found the app:** asked once, it shows which marketing channel works (`12-marketing/01-marketing-plan.md`, section 6).

### 6.2 What similar apps do

What the business planning apps ask at the start, and that none publishes its feedback questionnaire: Research 23, section 6.1 (moved there on 2026-12-11). Start-ups commonly use the Sean Ellis question with two or three follow-ups [B6][B7]. TILES's questionnaire is its own design.

### 6.3 TILES checked

- **Four Systems** (Identity, Brand, Business, Strategy), **five documents** (Business Plan, Business Model Canvas, Financial Forecast, Funding Request, Financial Plan) and **the tools** of the Handbook's App Guide.
- **The Systems are answered in order, from Identity** (Guide 2, section 1; Guide 1): each builds on the one before, so a founder rates only the Systems completed.
- **Each System's questions come from its purpose,** as its Introduction states it (`src/assets/systems-introduction.md`), and the parts its pages hold (Questions 5 to 21).

### 6.4 Five founders, one flow

Five founders of different experience, age and kind of organisation, walked through the questionnaire to check that each question comes at a moment they can answer it, in an order that reads naturally.

| Founder | Their path through TILES | What they meet, in order | What it showed |
|---|---|---|---|
| **Amira, 24**, first business, online shop, sole trader in the UK, works on her phone | Identity and Brand in a week; the Financial pages over a month; Strategy in an evening; exports the Business Plan to apply for a grant | B1 to B3 on the first visit (her first plan); ID and BR as each completes; BU and ST later; the end when her four Systems are complete, in pounds | Asking past planning at the start (B2) fits a first-timer: she answers it before anything else, and the comparison at the end is skipped for her |
| **Declan, 46**, career changer, café with a partner, limited company in Ireland, used a bank's template | All four Systems over two months; exports the Business Plan and the Financial Plan for the bank | The beginning; each System's questions; the end when his four Systems are complete, in euros, with E8 (against the template) | E1 asks how well each document presents the business, which he can judge before a bank meeting; whether a document is complete he cannot judge |
| **Priya, 35**, consultant, LLC in the US, used LivePlan | Identity, Business and Strategy first, Brand last; exports the Funding Request | The beginning; the Systems in the order she completes them; the end in dollars, E8 against LivePlan | The comparison (E8) and the price (E9) read best one after the other: she weighs TILES against what she paid before |
| **Gareth, 58**, enterprise-centre adviser, six client plans on one laptop | Works through each client's plan; exports for each client once its four Systems are complete | The beginning once (B1: someone else's business); each System once, for the first client plan that completes it; the end once, for the first client plan to complete all four Systems | Asking once per device keeps an adviser from answering six times; his E9 is read as the monthly price for his own use, and his B1 answer marks it for the licence (marketing 4, option E) |
| **Sofia, 20**, university student, a plan for coursework | All four Systems for an assignment, Strategy kept short, since the documents open only then; exports the Business Plan to hand in | The beginning (B1: a course); each System as it completes; the end when the four Systems are complete | The monthly price (E9) does not apply to coursework, so it is skipped when B1 is "A course or practice"; the course is priced through the licence |

**What changes from the walk-through:** past planning moves to the beginning (B2); the comparison (E8) and the price (E9) stand next to each other at the end; E9 is skipped for a course or practice; everything else keeps its place.

### 6.5 The price question

TILES will charge by the month (owner, 2026-12-02 00:19 UTC+2). E9 is a slider with a lowest and a highest amount a month, so each founder sets their own figure (owner: "a bar, with a min and max amount per month. So the user could decide"). It starts a little under the planned price of about £9 a month, never at 0 (owner, 00:28), and ends at £30, just above what similar apps charge for their entry plans (`12-marketing/04-pricing-strategy.md`, section 1: IdeaBuddy about $15 to $25, Upmetrics $19, LivePlan $20 a month); euros and dollars follow at round figures. B2.1 shows which of those apps a founder knows, so each amount is read against the price they paid before.

## 7. Sources

- [B1] Centercode, "10 tips for writing great beta surveys": https://centercode.com/blog/10-tips-for-writing-great-beta-surveys
- [B2] Centercode, "Our top 8 survey best practices for your next beta test": https://www.centercode.com/blog/our-top-8-survey-best-practices-for-your-next-beta-test
- [B3] Userpilot, "Beta testing feedback form: template, best practices and examples": https://userpilot.com/blog/beta-testing-feedback-form-template-best-practices-and-examples/
- [B4] Lewis, Utesch and Maher (2013), "UMUX-LITE: when there's no time for the SUS", CHI 2013: https://ccy05327.github.io/SDD/08-PDF/UMUX-LITE%20-%20when%20there's%20no%20time%20for%20the%20SUS.pdf
- [B5] MeasuringU, UMUX-Lite and UX-Lite: https://measuringu.com/?p=28615
- [B6] Typeform, "The product-market fit survey: the Sean Ellis test reimagined": https://www.typeform.com/blog/product-market-fit-survey-the-sean-ellis-test-reimagined
- [B7] Formbricks, "Product-market fit survey questions": https://formbricks.com/blog/product-market-fit-survey-questions
- [B8] Bplans, "Business plan software" (LivePlan): https://bplans.com/business-plan-software/
- [B9] Imperial College London, "What is self-efficacy?" and "Questionnaire design and FAQs": https://www.imperial.ac.uk/education-research/evaluation/what-can-i-evaluate/self-efficacy/ ; https://imperial.ac.uk/education-research/evaluation/tools-and-resources-for-evaluation/questionnaires/questionnaire-design-and-faqs
- [B10] Pew Research Center, "Writing survey questions": https://www.pewresearch.org/methods/u-s-surveys/writing-survey-questions/
- [B11] PostHog, "How to write great product survey questions": https://posthog.com/blog/product-survey-questions
- Information Commissioner's Office (n.d.) *Consent*: https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/lawful-basis/consent/ (accessed 21 November 2026).

## 8. How it is built

**Every question is one entry in one list**, and the screen, the checks and the sending are built from the list.

### 8.1 The list (`src/data/betaQuestionnaire.ts`)

- A **version** (sent with the answers, so a changed questionnaire never mixes with an older one) and **sections** in order, each with its questions.
- A question: its **number** (section 1), its **words**, its **kind** and, where it has them, its **options**:
  - `consent`: a tick (B4 required; B5 optional, with its email box);
  - `single`: one choice (the app's `FittingRadioChoice`);
  - `multi`: ticks, with an optional most (`TickField`);
  - `scale`: 1 to 5 (`RatingScale`), its two ends named, or a group of rows (`RatingScaleGroup`);
  - `text`: a short answer (`TextField`);
  - `slider`: one amount between a lowest and a highest value, in whole units of the Organisation's currency (E9), a new control in the style of the Rating Scale (owner, 2026-12-02 01:38: "review the app's style, and use a slider to match with it"): the track drawn as the radio's recess (radio-choice.css), the part up to the handle in the radio's blue, the handle a round of the radio's size with its ring and glow, the lowest and highest amounts at the two ends in the small type of the Rating Scale's end words (rating-scale.css), the chosen amount over the handle in body type; no handle until the first touch or key, so nothing is chosen in advance; the arrow keys move by one unit, Page Up and Page Down by five; a screen reader says the amount and its currency; listed in Interface 1 beside the Rating Scale;
  - `appsUsed`: ticks of known apps, and "Other" as one row of three cells: the name (text), what it cost a month (figure, optional, 0 for a free app) and the experience of it (a rating 1 to 10) (B2.1).
- **When** it is asked: the part of section 1, from the founder's own Organisations; nothing is asked twice.
- **Per device or per Organisation:** the beginning (B1 to B5) is asked once on the device. Each System's questions are asked once, for the first Organisation that completes that System. The end is asked when the first Organisation completes all four Systems, and the facts from the plan are that Organisation's. An adviser with several client plans on one device answers each part once.
- **Ticks keep their order:** for E4 the answer records the order in which the ticks were made, so the report can tell a first choice from a third; the screen shows nothing more.
- **The price** of E9 keeps the amount and the currency's code; the report converts each to pounds at the month's rate to read them on one scale.
- **Required:** every question, **except** the notes and the permission to contact with its email (B5): consent to contact must be freely given (GDPR, Research 11, section 1).

### 8.2 Where it opens

- The **Workbook's Business Documents and Financial Documents** show every document, with their Export button; until the end is sent, a format chosen in Export (PDF, Markdown, CSV) opens the end; the Organisation's own Export (its JSON file) stays open. Organisation **Export** on the Organisations screen stays open.
- The three pop-ups open at their moments (section 2); answers save as they are given, so a pop-up closed without saving can be resumed from "Questions waiting".
- Only in the **Foundation edition during the Beta**: `data/edition.ts` `BETA_QUESTIONNAIRE_ON`, on with `VITE_BETA=on` beside `VITE_EDITION=foundation` in the Cloudflare Pages project (8.4, step 4); left off, nothing is locked, and it is off for Version 1. The owner's full app never locks.

### 8.3 Sending, offline first

- **Each part is sent when its Save is pressed** and its required answers are given. Online: the answers go to `POST /api/beta` on app.northstardust.studio (a Cloudflare Pages Function in `functions/`), checked by Cloudflare Turnstile, kept in a D1 database. Each part carries one random number made on the device, so the parts of one founder join in the report; it says nothing about who they are, and the Privacy Policy says so.
- Offline: "Saved. It will be sent when you are back online." Each part waits on the device and goes on its own when the connection returns (the `online` event, and at the next start). **The downloads wait for the end** (owner, 2026-12-02 01:28 UTC+2: "Besides the json docs, that is his organization, the rest YES, it is a condition"): every Business and Financial Document download (PDF, Markdown, CSV) opens once the end is sent, offline too as above; the Organisation's own Export, its JSON file, stays open at all times.
- Nothing else leaves the device: not the Organisations, not the documents. The privacy policy's Tiles section says what is sent, why, how long it is kept, and the right to delete it; it is updated before the time summary (section 5) is sent.

### 8.4 Cloudflare (set up)

1. **Storage & databases › D1 › Create**: `tiles-beta`, in the EU location.
2. **Turnstile › Add widget** for app.northstardust.studio: its site key (public, in the app) and secret key (a secret of the Pages project).
3. **Workers & Pages › tiles › Settings › Bindings**: the D1 database as `BETA_DB`; **Variables and Secrets**: `TURNSTILE_SECRET` and `VITE_TURNSTILE_SITE_KEY`, always the two together.
4. **Variables and Secrets**: `VITE_BETA` = `on` (Production), then a new deployment: the downloads wait for the questionnaire from then on.

What is built: the list, the screen, the lock, the waiting and sending on the device (`services/BetaQuestionnaireService.ts`), the receiver (`functions/api/beta.js`: one row per questionnaire in a table `answers`; the email kept only with its permission; a Turnstile token required) and the human check (`services/TurnstileService.ts`: a fresh token as the answers go, the widget out of sight unless Cloudflare needs a press; `challenges.cloudflare.com` allowed in `public/_headers`).

### 8.5 Build order

1. **Built 2026-12-03.** The list of section 1 and its tests (every number unique; every required question has its kind's answer shape); `BETA_QUESTIONNAIRE_VERSION` 2, which sets aside the answers kept on the device for version 1, so the two never mix.
2. **Built 2026-12-03** (`components/shell/BetaPopups.tsx`, the slider `controls/AmountSlider.tsx`). The three pop-ups (section 2), "Questions waiting", the notes box, and sending each part with its random number.
3. **Built 2026-12-03** (`pages/Workbook.tsx`, `components/workbook/BusinessDocumentsView.tsx`). The documents hidden until all four Systems are complete, "Your documents are ready" and the flashing tiles; the end after the first document is closed, or at the next visit without E1.
4. **Not built yet.** The monthly report script (section 5), and the privacy policy's update.
