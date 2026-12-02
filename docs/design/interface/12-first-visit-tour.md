# 12. The first visit and the tour

Status: **proposal**, written 2026-12-02. What a founder meets the first time TILES opens on a device, in order: the introduction, the Terms, the Organisations tour, the beginning of the Beta questionnaire, and the Capabilities tour the first time an Organisation opens. It sets out the text of each stop, how the tour looks, the two hints that show on the spot, and how the examples behave. Not built: the app today has the "How TILES works" message and the two hints (PR 206), and this proposal replaces that message.

Related: Research 18 (what the research and other apps show about welcoming new users), Research 8 (the Beta questionnaire and its beginning), Interface 7 (pop-ups), the Handbook's App Guide (`src/data/handbook.ts`), which keeps the full detail.

## Contents

1. [The aim](#1-the-aim)
2. [The first visit, in order](#2-the-first-visit-in-order)
3. [The introduction and the Terms](#3-the-introduction-and-the-terms)
4. [The Organisations tour](#4-the-organisations-tour)
5. [The Capabilities tour](#5-the-capabilities-tour)
6. [On the spot, outside the tours](#6-on-the-spot-outside-the-tours)
7. [The examples](#7-the-examples)
8. [The style](#8-the-style)
9. [What changes in the app](#9-what-changes-in-the-app)
10. [Decisions for the owner](#10-decisions-for-the-owner)

## 1. The aim

The owner asked for this on 2026-12-02 at 17:15 UTC+2: "a brief tour, just to acknowledge to the user what exists". Each stop highlights a real part of the screen and names what it is for, once, and the founder uses it to go on: the tour moves when they press the highlighted part, so they learn the app by working it (owner, 2026-12-02 18:03 UTC+2: "the user should click on the highlighted parts"). The App Guide holds the detail. The tours leave the tooltips and the help (the "i" and the drop-down cards) to explain themselves, and they point out how the user's own Calendar differs from an Organisation's. Nothing is said twice. Research 18 explains why the tour stays short and on the spot: a deck of cards to tap through helps no one.

## 2. The first visit, in order

The order is the owner's (2026-12-02, 18:31 UTC+2: "Brief introduction of the app. Start from the header, then to the main page. Last the example, move to the capability page. Capability tour"):

1. **The introduction**: what the app is for, in one short message (section 3).
2. **The Terms** (section 3).
3. **The beginning questionnaire** (the Beta only): the band "Before you start" with B1 to B5 and the notes, then Save (Research 8, "The beginning"). It has no greeting of its own. Version 1 skips this step. **[D1]** It stands before the tour, since the tour now ends inside an example.
4. **The Organisations tour**: the header first, then the main page, and last an example, which it opens (section 4).
5. **The Capabilities tour**, in that example (section 5). If the founder ended the first tour with Escape, it shows instead the first time any Organisation opens.

Each part shows once on a device. The App Guide's Getting started holds **Show the tour again**, which plays both tours again from the Organisations screen.

## 3. The introduction and the Terms

- **The introduction** is the app's P6 message (Interface 7) with one button.
  - Title: **Welcome to TILES**
  - Text: "TILES helps you plan your business. You answer questions, one card at a time, and TILES writes your Business Plan, your Business Model Canvas and your Financial Documents from your answers."
  - Button: **Continue** (primary).
- **The Terms** follow, as today (`TermsService`). Since the introduction now holds the greeting, the Terms message is titled **Terms of Use**. Its text and its buttons, Read Terms and I agree, stay as they are.

## 4. The Organisations tour

Each stop says what to do in its last sentence. The column "Moves on when" is what the founder does. The tour starts with the header, which every screen shares, goes down the main page from the founder to their business and what can be done with it, and ends by opening an example.

| # | Stop (what is highlighted) | Title | Text | Moves on when |
|---|---|---|---|---|
| 1 | The header's Menu | Menu | Its Appearance sets Light, Sepia, Dark, or Auto to follow your device. Open the Menu. | the Menu opens |
| 2 | The Menu's Calendar | Your Calendar | Your Calendar holds your dated notes and the dates of each Organisation you tick; every Organisation also keeps a Calendar of its own. Open yours, then close it. | the Calendar closes |
| 3 | The header's Handbook | Handbook | The App Guide, Specs & Limitations and Future Features; a Review of every Organisation; the Glossary and the References. Open it, then close it. | the Handbook closes |
| 4 | The name box at the top of the page | Your name | Write your name here. | they leave the box, with a name or without |
| 5 | The first Organisation's name | Your first business | Each business you plan is an Organisation. Give this one its name. | they leave the name |
| 6 | Add | Another business | Export and Import beside it carry the selected business as a file, to keep or to open on another device. Press Add. | a second Organisation appears |
| 7 | The new Organisation's x | Removing a business | Press its x to remove this one. | it is removed |
| 8 | Lumen & Loom Studio's arrow, with both example rows | Two finished examples | Lumen & Loom Studio and Quillfield Automation have every page answered. Try any change in them: each returns to its original the next time TILES opens, and Reload, at the end of the row of buttons, brings it back at once (it glows blue when a new version of TILES is ready). Open Lumen & Loom Studio. | the example opens |

## 5. The Capabilities tour

It follows the Organisations tour inside Lumen & Loom Studio, in the same order: the header, then the page, ending on the Systems so that the last press opens the first one. When it shows in the founder's own Organisation instead, the words in brackets change as noted below the table.

| # | Stop (what is highlighted) | Title | Text | Moves on when |
|---|---|---|---|---|
| 1 | The header's Menu | Menu | The tools for answering: Search (Ctrl+K), Notes linked to any page or card, Settings for the rates and limits behind every figure, and Focus on the Business pages. Open it, then close it. | the Menu closes |
| 2 | The header's Workbook | Workbook | This Organisation's documents, written from its answers; the Review of what still waits; the Glossary; the Card Notes. Open it, then close it. | the Workbook closes |
| 3 | The Calendar rail at the left | This Organisation's Calendar | Every date its cards hold, by day. Press a day. | a day is pressed |
| 4 | The Foundation frame and its four System tiles; Saved in the header | The Systems | Identity, Brand, Business and Strategy, answered one card at a time; each System's circle shows how far it has come. Change anything: Saved confirms it, and it stays until TILES closes. Open Identity. | Identity opens; the tour is over |

In the founder's own Organisation: stop 2 says "your answers" and adds "In the Beta, the documents open once all four Systems are complete"; stop 3 says "your cards"; stop 4 ends "Saved confirms every answer as you go. Open Identity." When the Systems open in order (Records 2, Beta, not built yet), stop 4 adds: "They open one after another, from Identity."

## 6. On the spot, outside the tours

- **The first tile's hint**, once, above its first question: "Choose the options that fit, or write your own. The **i** explains each question." It goes with the first answer. This is the one place the **i** is named.
- **The first document's line**, once: "These are written from your answers and change when an answer changes."

## 7. The examples

The owner decided this on 2026-12-02 at 17:53 UTC+2: "The examples are part of the app, the user could edit them while he is using the app, but he cannot download them or save the changes."

- **Always there:** Lumen & Loom Studio and Quillfield Automation are on the Organisations screen of every device from the first visit, after the founder's own Organisation 1.
- **Free to try:** every page of an example can be changed while TILES is open. The next time it opens, the example is back to its original.
- **Kept inside the app:** an example has no Export, and its documents have no downloads. An example has no x: since it never fills the device and returns as it was, removing it would only take away the one finished plan to compare with.

## 8. The style

- **The highlight:** the stop's element keeps its place and its look, inside the app's focus halo. The rest of the screen, the header included, lies under the dialogs' shade (35%).
- **The tour card:** the app's drop-down card, as a chapter's help drops (title-arrow.css): round corners, the soft menu shadow, 12px inside, in the default colours.
  - On a laptop or tablet it is up to 320px wide and stands 12px from its element, on the side with room. Its 12px arrow points at the element.
  - On an upright phone it stands at the foot of the screen, 16px from each side and above the page band. The element scrolls into view above it.
- **Inside the card:** the title in the card heading's size and weight, the text in the body size at 1.5 line spacing, and "2 of 8" below in the muted ink. The card has no buttons: the highlighted part is the way on.
- **Only the highlighted part answers.** A press anywhere else does nothing. Whatever the part opens (the Menu, the Calendar, the Handbook) works as always and stands above the shade.
- **Keys and access:** the focus moves to the highlighted part, so Enter or Space uses it, as a press does. Escape ends the tour at any stop (the one way out, for the keyboard and for anyone who has seen enough). The card is named by its title, and each stop's text is read as it shows. There is no motion beyond the shade's fade, and none when reduced motion is set.
- **Wording:** affirmative and in plain UK English. No stop repeats another's words or the introduction's.

## 9. What changes in the app

- **Removed:** the "How TILES works" message (PR 206).
- **New:**
  - The introduction message.
  - One shared tour (its stops, the card and the halo), used by both screens. `WelcomeService` keeps "introduction", "organisations-tour" and "capabilities-tour", each seen once on the device.
  - The examples as in section 7.
- **Changed:**
  - The Terms message is titled Terms of Use.
  - The pop-up "Welcome! Set your preferences", opened the first time a name is typed, is removed (owner, 2026-12-02 18:01 UTC+2: "remove the whole message"). Dates stay day first (DD/MM) until changed in a Calendar's funnel, which already holds the choice.
  - The beginning of the Beta questionnaire comes after the Terms, before the tour. Research 8, "The beginning", loses its greeting once this is approved.
  - The Handbook's "Show the welcome again" becomes **Show the tour again**.
- **Kept:** the two hints (section 6), and the App Guide as the full reference.
- **Tests:**
  - The order of section 2, each part once.
  - A stop whose element is missing is skipped.
  - Each stop moves on only by what its last column names; a press elsewhere does nothing; Enter and Space work as a press; Escape ends the tour.
  - An example's changes are gone at the next start, and it has no Export.
  - Show the tour again plays both tours again.
- **Effort:** about 2.5 days with the beginning questionnaire and the examples, or 1.5 days for the introduction and the tours alone.

## 10. Decisions for the owner

Decided on 2026-12-02: the examples (section 7, 17:53 UTC+2), the removal of the date pop-up (section 9, 18:01 UTC+2), a tour moved by the highlighted parts, with no buttons (section 8, 18:03 UTC+2), and the order of the first visit (section 2, 18:31 UTC+2).

- **[D1] The beginning questionnaire before the tour** (section 2, step 3). The tour now ends inside an example, so the questionnaire moves ahead of it. **Alternatively**, it opens when the founder first comes back to the Organisations screen.
- **[D2] Add and its x** (section 4, stops 6 and 7). The founder adds a business and removes it, so they have done both once. **Alternatively**, stop 6 only names Add, and stop 7 goes.
- **[D3] The wording** of the introduction and the twelve stops.
