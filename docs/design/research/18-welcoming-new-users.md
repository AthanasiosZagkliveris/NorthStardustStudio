# 18. Welcoming new users

Status: **research**, written 2026-12-01, updated 2026-12-02 (the Introduction page gone; section 4 is now the first-visit tour, a proposal). How apps welcome a person on the first visit, what the research says works, what the planning apps closest to TILES do, what TILES already has, and how a welcome could work in TILES (Research 16, item M2, batch B2). Asked by the owner on 2026-12-01 (04:00 UTC+2): "M2 3-step welcome - Do online research and check also how the other app do it. keep notes and make a document. think how that could work in my app."

Related: Research 16 (the list and the batches), Research 17 (the help page), Interface 7 (pop-ups), Interface 9 and 10 (the "i"), the Handbook's App Guide (`src/data/handbook.ts`).

## Contents

1. [What the research says](#1-what-the-research-says)
2. [What the planning apps do](#2-what-the-planning-apps-do)
3. [What TILES has today](#3-what-tiles-has-today)
4. [How it works in TILES: the first-visit tour](#4-how-it-works-in-tiles-the-first-visit-tour)
5. [Notes kept along the way](#5-notes-kept-along-the-way)
6. [Sources](#6-sources)

## 1. What the research says

- **Tours shown at the start add little.** A study of 70 people on four apps found that those who read a deck of tutorial cards succeeded at their tasks no more often than those who skipped it (91% against 94%), took a little longer, and rated the app as harder to use [1][2].
- **Help at the moment it is needed works better ("pull" help).** Show that help exists, keep the detail until it is asked for, and place it beside each step of a longer task [3][4].
- **Skip onboarding when the app can be clear by itself;** onboarding often covers for a screen that could explain itself [4][5].
- **A short welcome is common and useful** when it points to the first real step: about nine in ten onboarding flows start with one [6].
- **Keep any tour to the few steps that lead to the first result** (the "aha moment"); tours that try to show every feature are skipped [6][7].
- **A short checklist of first actions** motivates people to finish them, once some are already ticked [6].

## 2. What the planning apps do

| App | First visit |
|---|---|
| LivePlan | A product tour video of about 2 minutes; the choice to start from an AI conversation, a spreadsheet, an accounting import or from scratch; sample plans |
| IdeaBuddy | A Product Tour page; a setup assistant at first login (language, time zone, theme, notifications, per a third-party guide); the step-by-step Guide as the main path; templates |
| Upmetrics | A few prompts lead to an AI-written first draft; reviewers say they "never felt stuck" |
| Phone apps | Section guides; Startmapp asks questions and builds the plan from them |

Every one gives a **clear first step** and **an example to look at**; the larger ones add a **short video**. None of the pages read shows a long screen-by-screen tour.

## 3. What TILES has today

| Part | What it does |
|---|---|
| The Terms message | The first thing on a new device: agree to the Terms and the Privacy Policy |
| The Organisations screen | Your name, Add, Export, Import, Reload; the two example businesses listed |
| The Foundation page | The four Systems as tiles, each with its symbol and its state |
| What a System does | The arrow beside the System's name on its page title drops its guiding question, its purpose and its parts (since 2026-12-02; the Introduction page is gone, and a System opens at its page) |
| The "i" | Help beside every title, question and tile: "pull" help, as the research recommends |
| The rails and the states | Each page's state (not started, in progress, defined) on the left |
| The Review | What still needs an answer, with a link to it |
| The Handbook | The App Guide, Specs & Limitations, Future Features |

**What this shows:** TILES already has the kind of help the research favours (the "i", what each System does under its title, the Review). What it lacks is the **first two minutes**: after agreeing to the Terms, a new person sees an empty name box, an Organisation list with examples and four buttons, with nothing saying what to do first or that the examples are there to explore.

## 4. How it works in TILES: the first-visit tour

**Proposal, 2026-12-02, waiting for the owner.** The owner asked at 17:15 UTC+2 to combine the beginning of the Beta questionnaire with the welcome and a tour, with nothing said twice. The tour should highlight, on the spot, what each screen holds: "a brief tour, just to acknowledge to the user what exists". The App Guide keeps the detail. The Capabilities page has its own tour, the first time an Organisation or an example opens.

This proposal replaces the "How TILES works" message built on 2026-12-02 (PR 206). Its three lines are spread over the tour's stops, so nothing repeats. The research in section 1 still holds: the tour is short, it points at the real thing on the screen (a deck of cards to tap through helps no one), and it can be ended at any stop.

### 4.1 The scenario: the first visit

A founder installs TILES and opens it for the first time.

1. **The Terms** (as today, `TermsService`): "Welcome to TILES", with Read Terms and I agree. This is the only greeting.
2. **Before you start** (the Beta only; Research 8, "The beginning"): the band "Before you start" with B1 to B5 and the notes, then Save. There is no greeting line, since the Terms message has just given one. Version 1 skips this step.
3. **The Organisations tour**: seven stops on the Organisations screen (4.2). It starts by itself after Save, or after I agree in Version 1.
4. The founder names their business and presses its arrow, or opens an example.
5. **The Capabilities tour**: the first time any Organisation opens, examples included. Five stops (4.3).
6. The founder opens a System: it opens at its page. The first tile opened shows its one-line hint (4.4), and nothing more.

Each tour shows once on a device. The App Guide's Getting started holds **Show the tour again**, which plays both tours again: the Organisations tour now, and the Capabilities tour when an Organisation next opens.

### 4.2 The Organisations tour (seven stops)

| # | Stop (what is highlighted) | Title | Text |
|---|---|---|---|
| 1 | The name box at the top | Your name | Write your name here. The first time, TILES asks how you like dates written. |
| 2 | The first Organisation's row | Your businesses | Each business you plan is an Organisation. Name it in its row; the arrow beside it opens it. |
| 3 | Add, Export and Import | More businesses, and files | Add starts another business. Export saves the selected one as a file to keep or move to another device; Import opens such a file. |
| 4 | Reload | Reload | Refreshes the app and the two examples, and glows blue when a new version is ready. |
| 5 | The two example rows | Two finished examples | Lumen & Loom Studio and Quillfield Automation have every page answered. Open one to see where your answers lead. |
| 6 | The header's Menu | Menu | Appearance: Light, Sepia, Dark, or Auto to follow your device. Calendar: yours, with your own dated notes and the dates of each Organisation you tick. Every Organisation also keeps a Calendar of its own dates, in its Menu. |
| 7 | The header's Handbook | Handbook | The App Guide, Specs & Limitations and Future Features; a Review of every Organisation; the Glossary and the References. |

### 4.3 The Capabilities tour (five stops)

| # | Stop (what is highlighted) | Title | Text |
|---|---|---|---|
| 1 | The Organisation's name in the header, and Saved | Saved as you go | Every answer keeps as you type, on this device. Saved confirms the last one. |
| 2 | The Foundation frame and its four System tiles | The Systems | Identity, Brand, Business and Strategy. You answer questions, one card at a time, and each System's circle shows how far it has come. |
| 3 | The Calendar rail at the left | This Organisation's Calendar | Every date your cards hold, by day. Press a day to see what falls on it. |
| 4 | The header's Menu | Menu | It adds Search (Ctrl+K), Notes linked to any page or card, Settings for the rates and limits behind every figure, and Focus on the Business pages. |
| 5 | The header's Workbook | Workbook | This Organisation's documents, written from your answers; the Review of what still waits; the Glossary; your Card Notes. In the Beta, the documents open once all four Systems are complete. |

When the Systems open in order (Records 2, Beta, not built yet), stop 2 adds: "They open one after another, from Identity."

### 4.4 What stays on the spot, outside the tours

- **The first tile's hint**, once, above its first question: "Choose the options that fit, or write your own. The **i** explains each question." It goes with the first answer. This is the one place the **i** is named. The tours leave the tooltips and the help to explain themselves, as the owner asked.
- **The first document's line**, once: "These are written from your answers and change when an answer changes."

### 4.5 The style

- **The highlight:** the stop's element keeps its place and its look, inside the app's focus halo. The rest of the screen lies under the dialogs' shade (35%), with the header shaded too.
- **The tour card:** the app's drop-down card, as a chapter's help drops (title-arrow.css): round corners, the soft menu shadow, 12px inside, in the default colours. It is up to 320px wide and stands 12px from its element, on the side with room. Its 12px arrow points at the element. On an upright phone it stands at the foot of the screen, 16px from each side, above the page band, and the element scrolls into view above it.
- **Inside:** the title in the card heading's size and weight, the text in the body size at 1.5 line spacing. The foot holds "2 of 7" at the left in the muted ink. At the right stand **End tour** (a text link) and **Next** (the primary button, small); the last stop's button reads **Done**.
- **Keys and access:** → and Enter go on, ← goes back, Escape ends the tour. The focus starts on Next, and Tab goes round the card. The card is a dialog named by its title; each stop's text is read as it shows. There is no motion beyond the shade's fade, and none when reduced motion is set.
- **Wording:** affirmative and in plain UK English; no stop repeats another's words or the Terms message.

### 4.6 What changes in the app

- **Removed:** the "How TILES works" message (PR 206).
- **New:** one shared tour (a list of stops, the card, the halo), used by both screens. `WelcomeService` keeps "organisations-tour" and "capabilities-tour", seen once on the device.
- **Moved:** the beginning of the Beta questionnaire to the first visit, before the tour (Research 8 is built from here; once this is approved, its "The beginning" loses the greeting and its lines).
- **Renamed:** the Handbook's "Show the welcome again" becomes **Show the tour again**.
- **Kept:** the two first-time hints (4.4), the Terms message, the App Guide as the full reference.
- **Tests:** each tour shows once, in order, and skips a stop whose element is missing; Next, Back, End tour, Escape and the keys work; the focus is kept inside; Show the tour again plays both again.
- **Effort:** about 2 days with the Before you start pop-up, or 1.5 days for the tours alone.

### 4.7 Decisions for the owner

- **[D1] The examples on the first visit.** Stop 5 needs the two examples on the screen. Today a new device starts with "Organisation 1" alone, and the examples come only through an import. **Recommended:** add both examples on the first visit, after the founder's own Organisation 1.
- **[D2] The date question after the name.** Typing a name for the first time opens "Welcome! Set your preferences" (the date format). It is a second welcome, and its text points to a "Framework Navigator" the app no longer has. Nothing else in the app sets the date format, so it can be chosen only there. **Recommended:** title it "How you like dates", drop the stale line, and later give the choice a row in Settings. Alternatively, the question could join Before you start.
- **[D3] The tour card's buttons:** Next, Done and End tour, as above.
- **[D4] The wording** of the twelve stops.

## 5. Notes kept along the way

- The study in [1] covers mobile apps and four products only; it is the strongest evidence found, from an independent research group, and the vendor guides [6][7] agree with its direction.
- IdeaBuddy's first-login assistant is known only from a third-party guide, so it is kept as a note, not a pattern.
- A welcome in TILES has to work with the Terms message: two messages in a row on the first visit is the most the first minute should hold.

## 6. Sources

1. Nielsen Norman Group, "Mobile Tutorials: Wasted Effort or Efficient Onboarding?": https://www.nngroup.com/articles/mobile-tutorials/
2. Nielsen Norman Group, "Mobile-App Onboarding: An Analysis of Components and Techniques": https://www.nngroup.com/articles/mobile-app-onboarding/
3. Nielsen Norman Group, "Onboarding Tutorials vs. Contextual Help": https://www.nngroup.com/articles/onboarding-tutorials/
4. Nielsen Norman Group, "Onboarding: Skip it When Possible" (video): https://www.nngroup.com/videos/onboarding-skip-it-when-possible/
5. "Mobile onboarding looks nice, but it's often a bandaid for poor UX": https://dataanddesign.substack.com/p/mobile-onboarding-looks-nice-but
6. Appcues, "User onboarding best practices" (vendor guide): https://appcues.com/blog/user-onboarding-best-practices
7. Appcues, "Onboarding UX: 10 patterns, best practices, and real examples" (vendor guide): https://www.appcues.com/blog/user-onboarding-guide
8. LivePlan and IdeaBuddy home pages, read 2026-11-30 (Research 16, sources 1 and 2)
