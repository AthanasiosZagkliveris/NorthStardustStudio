# 18. Welcoming new users

Status: **research**, written 2026-12-01, updated 2026-12-02 (the Introduction page gone, the Beta's first pop-up, the build). How apps welcome a person on the first visit, what the research says works, what the planning apps closest to TILES do, what TILES already has, and how a welcome could work in TILES (Research 16, item M2, batch B2). Asked by the owner on 2026-12-01 (04:00 UTC+2): "M2 3-step welcome - Do online research and check also how the other app do it. keep notes and make a document. think how that could work in my app."

Related: Research 16 (the list and the batches), Research 17 (the help page), Interface 7 (pop-ups), Interface 9 and 10 (the "i"), the Handbook's App Guide (`src/data/handbook.ts`).

## Contents

1. [What the research says](#1-what-the-research-says)
2. [What the planning apps do](#2-what-the-planning-apps-do)
3. [What TILES has today](#3-what-tiles-has-today)
4. [How it could work in TILES](#4-how-it-could-work-in-tiles)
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

## 4. How it could work in TILES

The research points away from a long tour and towards a **short welcome with one clear first step**, then the help that already exists.

### 4.1 The welcome (first visit only)

- **When:** right after the Terms message is agreed, once per device.
- **What:** one message in the app's P6 confirmation style (Interface 7): the greeting, three short lines and two buttons. The wording below is proposed and waits for the owner's approval; the build uses it until then.
  - Title: **How TILES works** (the Terms message before it already says "Welcome to TILES", so the title tells what comes next)
  - "You answer questions about your business, one step at a time, and TILES turns your answers into your plan."
  - "An example shows a finished plan, ready to explore." (The buttons name the two ways in, so the line does not repeat them.)
  - "Each **i** explains its question. Your work saves as you go, on this device."
  - Buttons: **Open an example** (secondary: opens the first example Organisation, added when the device has none) and **Start my business** (primary: selects the name box of the Organisation the app made on the first visit, ready to type over).
- **Why three lines in one message, not three screens:** the study above found that screens to tap through add nothing; one message that leads straight into the first action matches what helps.
- **In the Beta:** the welcome opens the beginning pop-up of the Beta questionnaire (Research 8, "The beginning"): the greeting and its lines, then the band "Before you start" with B1 to B5, and Save. Once it is saved, the two choices follow as the welcome's buttons. Until the questionnaire is built, the welcome stands alone, as in Version 1.

### 4.2 Hints at the moment they are needed

- **The first time a System opens:** it opens at its first page, and the arrow beside its name holds what it does. Nothing new.
- **The first time a tile opens:** a one-line hint above its first question, shown once: "Choose the options that fit, or write your own. The **i** explains each question." It closes itself when the first answer is given.
- **The first document opened:** one line under the Workbook title, shown once: "These are written from your answers and change when an answer changes." In the Beta the documents open once all four Systems are complete (Research 8), so the line greets them then.

### 4.3 A way back

- **The Handbook's App Guide** stays the full reference, matching the live app (Research 16, M19).
- **"Show the welcome again"** in the Handbook, for someone who closed it too fast.

### 4.4 What it needs

- Existing parts only: the P6 confirmation (Interface 7), the app's text styles, a flag kept on the device (as the Terms agreement is, `TermsService.ts`).
- Wording in the affirmative human voice (the standard, section 3); the owner approves it.
- Tests: shown once, closable with Escape and both buttons, the keyboard kept inside it (the confirmation rule), "Start my business" adds and selects an Organisation.
- **Effort:** about 1.5 days with the hints; half a day for the welcome alone.

### 4.5 Decisions for the owner

- **[D]** The wording of the three lines and the two buttons (proposed in 4.1).
- **Decided (owner, 2026-12-02 13:38 UTC+2: "update all the documents and code"):** the welcome and the hints are built together.
- **With the Systems unlocked in order** (Records 2, Beta, not built): the welcome's first step stays the same; once the order is built, the Foundation page shows which System opens next.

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
