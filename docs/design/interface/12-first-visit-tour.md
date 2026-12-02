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

The owner asked for this on 2026-12-02 at 17:15 UTC+2: "a brief tour, just to acknowledge to the user what exists". Each stop highlights a real part of the screen and names what it is for, once. The App Guide holds the detail. The tours leave the tooltips and the help (the "i" and the drop-down cards) to explain themselves, and they point out how the user's own Calendar differs from an Organisation's. Nothing is said twice. Research 18 explains why the tour stays short and on the spot: a deck of cards to tap through helps no one.

## 2. The first visit, in order

The order is the owner's (2026-12-02, 17:53 UTC+2):

1. **The introduction**: what the app is for, in one short message (section 3).
2. **The Terms** (section 3).
3. **The Organisations tour**: seven stops on the Organisations screen (section 4).
4. **The beginning questionnaire** (the Beta only): the band "Before you start" with B1 to B5 and the notes, then Save (Research 8, "The beginning"). It has no greeting of its own. Version 1 skips this step.
5. **The founder's choice**: they name and open their own Organisation, or open an example to explore it.
6. **The Capabilities tour**: the first time any Organisation opens, an example included (section 5).

Each part shows once on a device. The App Guide's Getting started holds **Show the tour again**, which plays both tours again: the Organisations tour at once, and the Capabilities tour when an Organisation next opens.

## 3. The introduction and the Terms

- **The introduction** is the app's P6 message (Interface 7) with one button.
  - Title: **Welcome to TILES**
  - Text: "TILES helps you plan your business. You answer questions, one card at a time, and TILES writes your Business Plan, your Business Model Canvas and your Financial Documents from your answers."
  - Button: **Continue** (primary).
- **The Terms** follow, as today (`TermsService`). Since the introduction now holds the greeting, the Terms message is titled **Terms of Use**. Its text and its buttons, Read Terms and I agree, stay as they are.

## 4. The Organisations tour

| # | Stop (what is highlighted) | Title | Text |
|---|---|---|---|
| 1 | The name box at the top | Your name | Write your name here. TILES then asks how you like dates written. |
| 2 | The first Organisation's row | Your businesses | Each business you plan is an Organisation. Name it in its row; the arrow beside it opens it. |
| 3 | Add, Export and Import | More businesses, and files | Add starts another business. Export saves the selected one as a file to keep or move to another device; Import opens such a file. |
| 4 | Reload | Reload | Refreshes the app, and glows blue when a new version is ready. |
| 5 | The two example rows | Two finished examples | Lumen & Loom Studio and Quillfield Automation have every page answered. Explore and try changes freely: each returns to its original the next time TILES opens. |
| 6 | The header's Menu | Menu | Appearance: Light, Sepia, Dark, or Auto to follow your device. Calendar: your own, with your dated notes and the dates of each Organisation you tick. Every Organisation also keeps a Calendar of its own dates, in its Menu. |
| 7 | The header's Handbook | Handbook | The App Guide, Specs & Limitations and Future Features; a Review of every Organisation; the Glossary and the References. |

The beginning questionnaire follows the last stop.

## 5. The Capabilities tour

It shows the first time an Organisation opens, whether the founder's own or an example. Stops 1 and 5 have a second text for an example.

| # | Stop (what is highlighted) | Title | Text |
|---|---|---|---|
| 1 | The Organisation's name in the header, and Saved | Saved as you go | Every answer keeps as you type, on this device; Saved confirms the last one. *For an example:* Your changes stay until TILES closes; your own Organisations keep every answer. |
| 2 | The Foundation frame and its four System tiles | The Systems | Identity, Brand, Business and Strategy. You answer questions, one card at a time, and each System's circle shows how far it has come. |
| 3 | The Calendar rail at the left | This Organisation's Calendar | Every date its cards hold, by day. Press a day to see what falls on it. |
| 4 | The header's Menu | Menu | Here it adds Search (Ctrl+K), Notes linked to any page or card, Settings for the rates and limits behind every figure, and Focus on the Business pages. |
| 5 | The header's Workbook | Workbook | This Organisation's documents, written from your answers; the Review of what still waits; the Glossary; your Card Notes. In the Beta, the documents open once all four Systems are complete. *For an example:* its documents are there to read. |

When the Systems open in order (Records 2, Beta, not built yet), stop 2 adds: "They open one after another, from Identity."

## 6. On the spot, outside the tours

- **The first tile's hint**, once, above its first question: "Choose the options that fit, or write your own. The **i** explains each question." It goes with the first answer. This is the one place the **i** is named.
- **The first document's line**, once: "These are written from your answers and change when an answer changes."

## 7. The examples

The owner decided this on 2026-12-02 at 17:53 UTC+2: "The examples are part of the app, the user could edit them while he is using the app, but he cannot download them or save the changes."

- **Always there:** Lumen & Loom Studio and Quillfield Automation are on the Organisations screen of every device from the first visit, after the founder's own Organisation 1.
- **Free to try:** every page of an example can be changed while TILES is open. The next time it opens, the example is back to its original.
- **Kept inside the app:** an example has no Export, and its documents have no downloads. **[D]** Whether an example also loses its x, so that it cannot be removed.

## 8. The style

- **The highlight:** the stop's element keeps its place and its look, inside the app's focus halo. The rest of the screen, the header included, lies under the dialogs' shade (35%).
- **The tour card:** the app's drop-down card, as a chapter's help drops (title-arrow.css): round corners, the soft menu shadow, 12px inside, in the default colours.
  - On a laptop or tablet it is up to 320px wide and stands 12px from its element, on the side with room. Its 12px arrow points at the element.
  - On an upright phone it stands at the foot of the screen, 16px from each side and above the page band. The element scrolls into view above it.
- **Inside the card:** the title in the card heading's size and weight, the text in the body size at 1.5 line spacing. The foot holds "2 of 7" at the left in the muted ink, and **End tour** (a text link) and **Next** (the small primary button) at the right. On the last stop, Next reads **Done**.
- **Keys and access:** → and Enter go on, ← goes back, Escape ends the tour. The focus starts on Next, and Tab goes round the card. The card is a dialog named by its title, and each stop's text is read as it shows. There is no motion beyond the shade's fade, and none when reduced motion is set.
- **Wording:** affirmative and in plain UK English. No stop repeats another's words or the introduction's.

## 9. What changes in the app

- **Removed:** the "How TILES works" message (PR 206).
- **New:**
  - The introduction message.
  - One shared tour (its stops, the card and the halo), used by both screens. `WelcomeService` keeps "introduction", "organisations-tour" and "capabilities-tour", each seen once on the device.
  - The examples as in section 7.
- **Changed:**
  - The Terms message is titled Terms of Use.
  - The beginning of the Beta questionnaire comes after the Organisations tour. Research 8, "The beginning", loses its greeting once this is approved.
  - The Handbook's "Show the welcome again" becomes **Show the tour again**.
- **Kept:** the two hints (section 6), and the App Guide as the full reference.
- **Tests:**
  - The order of section 2, each part once.
  - A stop whose element is missing is skipped.
  - Next, Done, End tour, Escape and the keys work, and the focus stays in the card.
  - An example's changes are gone at the next start, and it has no Export.
  - Show the tour again plays both tours again.
- **Effort:** about 2.5 days with the beginning questionnaire and the examples, or 1.5 days for the introduction and the tours alone.

## 10. Decisions for the owner

- **[D1] The date question after the name.** The first time a name is typed, the pop-up "Welcome! Set your preferences" opens. It says "You can change any of these later from the Framework Navigator on the System Selection page", and it asks "Date presentation: MM/DD (US) or DD/MM (EU)", with Save. It is another welcome, the Framework Navigator no longer exists, and nothing else in the app sets the date format. **Recommended:** title it "How you like dates" and drop the old line. Alternatively, the question could join the beginning questionnaire.
- **[D2] The tour card's buttons.** Next goes to the next stop; on the last stop it reads Done and closes the tour. End tour closes the tour at any stop, for someone who has seen enough.
- **[D3] The wording** of the introduction and the twelve stops.
- **[D4] An example's x** (section 7).
