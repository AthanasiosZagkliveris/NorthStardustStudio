# 18. Welcoming new users

Status: **research**, written 2026-12-01, updated 2026-12-02 (the tour itself moved to Interface 12) and 2026-12-03 (the agreement tick boxes, section 5; owner: "Do online research regarding the app's required ticked boxes for using an app, on similar apps"). How apps welcome a person on the first visit, what the research says works, what the planning apps closest to TILES do, what TILES already has, and how a welcome could work in TILES (Research 16, item M2, batch B2). Asked by the owner on 2026-12-01 (04:00 UTC+2): "M2 3-step welcome - Do online research and check also how the other app do it. keep notes and make a document. think how that could work in my app."

Related: Research 16 (the list and the batches), Research 17 (the help page), Interface 7 (pop-ups), Interface 9 and 10 (the "i"), the Handbook's App Guide (`src/data/handbook.ts`).

## Contents

1. [What the research says](#1-what-the-research-says)
2. [What the planning apps do](#2-what-the-planning-apps-do)
3. [What TILES has today](#3-what-tiles-has-today)
4. [The tour for TILES](#4-the-tour-for-tiles)
5. [The agreement tick boxes](#5-the-agreement-tick-boxes)
6. [Notes kept along the way](#6-notes-kept-along-the-way)
7. [Sources](#7-sources)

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

## 4. The tour for TILES

The first visit and the tour built from this research are Interface 12 (`../interface/12-first-visit-tour.md`).

## 5. The agreement tick boxes

What an app asks a person to tick before they use it, and how.

- **An active step.** An agreement made by ticking a box or pressing a button is a "clickwrap"; it holds best when the person takes the step themselves, the box starts empty, and the terms are linked, clear and next to it [9][10]. Pre-ticked boxes are banned in some places and are poor practice everywhere [9][11].
- **One box, one matter.** A box that joins unrelated matters is weak; each needs its own [9]. Consent to use personal data stands apart from the terms and is never a condition of using the service unless the service needs it [11].
- **The terms and the privacy policy differ.** The person agrees to the terms (a contract). The privacy policy informs: the person reads it, and agreeing to the terms is never taken as consent to anything in it [11].
- **Age.** A tick box confirming an age (self-declaration) suits low-risk services; services with risks to children need stronger checks [12][13]. TILES asks no sensitive data and holds the plan on the device, so a tick box fits.
- **What similar apps do.** Many sign-up pages use one line under the button ("By signing up you agree to...") with no box; others use an "I agree" box [14][15]. Upmetrics' policy says that using the service is agreement [16]; LivePlan's and IdeaBuddy's sign-up pages were not found. One line under a button is easy to miss, and an empty box beside a disabled button tells the person what to do [15].
- **For TILES:** two empty boxes on the welcome card, one for the age and one for the terms with the privacy policy to read, and one button that works once both are ticked (Interface 12, section 3). The Beta's consent to use the answers stays its own box in the beginning questionnaire (Research 8).

## 6. Notes kept along the way

- The study in [1] covers mobile apps and four products only; it is the strongest evidence found, from an independent research group, and the vendor guides [6][7] agree with its direction.
- IdeaBuddy's first-login assistant is known only from a third-party guide, so it is kept as a note, not a pattern.
- A welcome in TILES has to work with the Terms message: two messages in a row on the first visit is the most the first minute should hold.

## 7. Sources

1. Nielsen Norman Group, "Mobile Tutorials: Wasted Effort or Efficient Onboarding?": https://www.nngroup.com/articles/mobile-tutorials/
2. Nielsen Norman Group, "Mobile-App Onboarding: An Analysis of Components and Techniques": https://www.nngroup.com/articles/mobile-app-onboarding/
3. Nielsen Norman Group, "Onboarding Tutorials vs. Contextual Help": https://www.nngroup.com/articles/onboarding-tutorials/
4. Nielsen Norman Group, "Onboarding: Skip it When Possible" (video): https://www.nngroup.com/videos/onboarding-skip-it-when-possible/
5. "Mobile onboarding looks nice, but it's often a bandaid for poor UX": https://dataanddesign.substack.com/p/mobile-onboarding-looks-nice-but
6. Appcues, "User onboarding best practices" (vendor guide): https://appcues.com/blog/user-onboarding-best-practices
7. Appcues, "Onboarding UX: 10 patterns, best practices, and real examples" (vendor guide): https://www.appcues.com/blog/user-onboarding-guide
8. LivePlan and IdeaBuddy home pages, read 2026-11-30 (Research 16, sources 1 and 2)
9. Ironclad, "Clickwrap best practices" and "6 components of clickwrap enforceability" (vendor guides): https://ironcladapp.com/journal/contract-management/clickwrap-best-practices ; https://ironcladapp.com/journal/contract-management/6-components-of-clickwrap-enforceability
10. FindLaw, "Top 10 recommendations for creating enforceable online agreements": https://corporate.findlaw.com/business-operations/top-10-recommendations-for-creating-enforceable-online-agreements.html
11. Information Commissioner's Office (UK), "What is valid consent?" and "How should we obtain, record and manage consent?": https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/lawful-basis/consent/what-is-valid-consent ; https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/lawful-basis/consent/how-should-we-obtain-record-and-manage-consent
12. European Data Protection Board, Statement 1/2025 on age assurance: https://www.edpb.europa.eu/system/files/2025-04/edpb_statement_20250211ageassurance_v1-2_en.pdf
13. Information Commissioner's Office (UK), Age appropriate design code, "Age appropriate application": https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/age-appropriate-design-a-code-of-practice-for-online-services/3-age-appropriate-application/
14. iubenda, "Quick guide to the 'Agree to the Terms and Conditions' checkbox" (vendor guide): https://www.iubenda.com/en/help/148839/-quick-guide-to-the-agree-to-the-terms-and-conditions-checkbox
15. Elastic Path, "Account creation friction" (vendor view): https://www.elasticpath.com/blog/account-creation-friction ; Uxcel, "Add links to legal agreements": https://app.uxcel.com/lessons/ux-design-process-breakdown--signing-up-page-295/add-links-to-the-terms-of-use-and-privacy-policy-8530
16. Upmetrics, Terms and Policies: https://upmetrics.co/terms-and-policies

Sources 11 to 13 are regulators; the others are legal and vendor guides. This section is research, not legal advice: the Terms and the age rule stay as the Terms of Use say.
