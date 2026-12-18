# 11. The first visit and the tour

Status: **specification**, written 2026-12-02, built on 2026-12-03 (owner, 13:33 UTC+2: "Yes, Build it!"). What a founder meets the first time TILES opens on a device, in order: one welcome message that holds the Terms, the beginning of the Beta questionnaire, an invitation to the tour, the Organisations tour, and the Capabilities tour the first time an Organisation opens. It sets out the text of each stop, how the tour looks, the two hints that show on the spot, and how the examples behave. The "How TILES works" message (PR 206) is gone; the two hints stay. Built in `components/shell/FirstVisitTour.tsx` (the invitation and both tours), `FirstVisitCard.tsx` (the cards' parts), `data/firstVisit.ts` (every word), the welcome in `pages/Landing.tsx`, and the examples in `services/ExampleOrganizations.ts`.

Related: Research 18 (what the research and other apps show about welcoming new users), Research 8 (the Beta questionnaire and its beginning), Interface 6 (pop-ups), the Handbook's App Guide (`src/data/handbook.ts`), which keeps the full detail.

## Contents

1. [The aim](#1-the-aim)
2. [The first visit, in order](#2-the-first-visit-in-order)
3. [The welcome, the beginning questionnaire and the invitation](#3-the-welcome-the-beginning-questionnaire-and-the-invitation)
4. [The Organisations tour](#4-the-organisations-tour)
5. [The Capabilities tour](#5-the-capabilities-tour)
6. [On the spot, outside the tours](#6-on-the-spot-outside-the-tours)
7. [The examples](#7-the-examples)
8. [The style](#8-the-style)
9. [What changes in the app](#9-what-changes-in-the-app)
10. [Decisions for the owner](#10-decisions-for-the-owner)
11. [Sources](#11-sources)

## 1. The aim

The owner asked for this on 2026-12-02 at 17:15 UTC+2: "a brief tour, just to acknowledge to the user what exists". Each stop highlights a real part of the screen and names what it is for, once, and the founder uses it to go on: the tour moves when they press the highlighted part, so they learn the app by working it (owner, 2026-12-02 18:03 UTC+2: "the user should click on the highlighted parts"). The App Guide holds the detail. The tours name the tooltips, the folded help (▷) and the **i** where each first stands (owner, 2026-12-02 20:51 UTC+2: "do not forget to mention the tooltips, i, and folded arrows"; since 2026-12-03 an arrow that only explains is an "i", section 5), and they point out how the user's own Calendar differs from an Organisation's. Nothing is said twice. Research 18 explains why the tour stays short and on the spot: a deck of cards to tap through helps no one.

## 2. The first visit, in order

The order is the owner's (2026-12-02, 18:31 UTC+2: "Brief introduction of the app. Start from the header, then to the main page. Last the example, move to the capability page. Capability tour"):

1. **The welcome**: what the app is for and the Terms, in one message (section 3; owner, 2026-12-03 04:49 UTC+2: "The first 2 cards could be combined to a single one").
2. **The beginning questionnaire** (the Beta only): B1 to B5, then Save (Research 8, "The beginning"; its look in section 3). It has no greeting of its own. Version 1 skips this step. It stands after the welcome, before the tour (owner, 2026-12-02 18:41 UTC+2).
3. **The invitation to the tour** (section 3; owner, 2026-12-03 04:49 UTC+2: "Before starting the tour, there should be a relevant message, as an invitation to the short tour").
4. **The Organisations tour**: the header first, then the main page, and last an example, which it opens (section 4).
5. **The Capabilities tour**, in that example (section 5). If the founder ended the first tour with Escape, it shows instead the first time any Organisation opens.

Each part shows once on a device. The App Guide's Getting started holds **Show the tour again**, which plays both tours again from the Organisations screen.

## 3. The welcome, the beginning questionnaire and the invitation

Each of the three is drawn as section 8 sets out: the title on its title band, what it says in a band under it, and what the founder does set apart (owner, 2026-12-03 07:02 UTC+2: "define information from actions (Click anywhere to begin). Use different line and colour to distinguish them").

- **The welcome** is today's Terms message (`TermsService`, the P6 message of Interface 6), rewritten (owner, 2026-12-03 05:44 UTC+2: "introduce/explain first what is the Tiles, then how it works, and then the benefits and outcomes"; "There is no reason to mention that this is the Beta"; "Just add ticked boxes to accept the requirements").
  - Title: **Welcome to TILES**
  - Text, in two sentences: what TILES is, how it works and what it gives (owner, 06:39 UTC+2: "be concise") (owner, 06:15 UTC+2: "The documens are the outputs but not the purpose!"). Its purpose is the Foundation's (`src/assets/organization-framework-capabilities.md`): the core decisions a business runs on, made on purpose and put in writing. "TILES is a guided framework for building your business's foundation. Its questions connect to one another and light up the path that suits your business best, from your first decision to your business plan." (From the owner's ideas, 2026-12-03 06:35 UTC+2: a guided framework, the foundation, connected questions, the path that benefits the founder most.)
  - One tick box, empty at first, in a band of its own (the tint of the band pattern): "I agree to the Terms of Use and the Privacy Policy." (The two names are text links, as today.) Similar apps ask for these two and nothing more; the age of 18 stays in the Terms of Use (Research 18, section 5; owner, 06:15 UTC+2: "use the requirements, that similar apps use only").
  - One button, **Continue** (primary), which works once the box is ticked. Ticking the box and pressing Continue is the agreement, recorded as today.
- **The beginning questionnaire** (owner, 2026-12-03 05:44 UTC+2: "Should have a title and should run under the header"):
  - its title, **Before you start**, on the title band, as every dialog's;
  - each question a band of its own, the tints alternating, the band divider between them, with the app's own controls (`BetaPopups`: `RadioChoice` through `FittingRadioChoice`, `TickField`, `FieldLabel`), and **Save** (primary) at its foot;
  - it runs under the header as a dialog layer (P5): the header stays on top, and the card scrolls beneath it with the page, down to Save.
- **The invitation** is a P6 message with no buttons (owner, 2026-12-03 05:44 UTC+2: "Let's do a short tour (sound human, and friendly), then express the reason (to explore and warm up)"). It shows once.
  - Title: **Let's take a short tour**
  - Text: "TILES will guide you through the tools, documents and interface, so you can explore them and warm up before your first answer." (Owner, 06:35 UTC+2: "Use singular, do not talk generic but specific".)
  - Action, set apart: "Click anywhere to begin." (On a phone: "Tap anywhere to begin". Owner, 06:15 UTC+2: "we direct him, you need to change the wording"; Research 18, section 6.)
  - A click (on a phone, a tap) anywhere goes on to the first stop. Escape ends the tour, as on every stop.

## 4. The Organisations tour

Each card says first what the part gives the founder, in one idea of about 10 to 20 words (Research 18, section 6), and ends by asking them to try the part or explore what it opens (owner, 2026-12-02 20:46 UTC+2: "encourage or direct the user to explore documents and try tools"), in a few plain words (owner, 2026-12-02 19:09 UTC+2: "Write simple and concise instructions"). The column "Says" is the information; "Asks" is the action, drawn apart from it (section 8). A list of things, or of steps, is a list of bullets (owner, 2026-12-03 07:02 UTC+2: "If a text has a list of orders or information, use bullet points"; the British Dyslexia Association's style guide, section 8). The column "Moves on when" is what the founder does. The tour starts with the header, which every screen shares, goes down the main page from the founder to their Organisations and what can be done with it, and ends by opening an example.

| # | Stop (what is highlighted) | Title | Says | Asks | Moves on when |
|---|---|---|---|---|---|
| 1 | The header's Menu | Menu | Your Calendar and the reading modes are here. | Open the Menu. | the Menu opens |
| 2 | The Menu's Calendar | Your Calendar | See the dates of all your Organisations in one place. Every Organisation has its own Calendar too. | • Open your Calendar.<br>• Close it with its ◀. | the Calendar closes |
| 3 | The Menu, then its Appearance | Reading modes | Choose the look that is easiest on your eyes:<br>• Light<br>• Sepia<br>• Dark<br>• Auto, to match your device | • Open the Menu.<br>• Choose a reading mode. | a reading mode is chosen |
| 4 | The header's Handbook | Handbook | The Handbook holds your help:<br>• the App Guide<br>• a Review of each Organisation<br>• the Glossary, and more | • Open the Handbook.<br>• Turn a page with its arrows.<br>• Close it. | the Handbook closes |
| 5 | The name box at the top of the page | Your name | | Type your name. | they leave the box, with a name or without |
| 6 | The first Organisation's name | Your first Organisation | An Organisation is a business you plan. | Type its name. | they leave the name |
| 7 | Add | Another Organisation | Plan as many Organisations as you like. Export saves each one as a file, and Import opens it again. | Click Add. | a second Organisation appears |
| 8 | The new Organisation's x | Removing an Organisation | Hover over an icon to see its name. | • Click this x.<br>• Confirm to remove the Organisation. | it is removed |
| 9 | Lumen & Loom Studio's arrow, with both example rows | The examples | These two example Organisations are finished plans. Change anything you like. TILES resets them when it opens again, or now with Reload. | Open Lumen & Loom Studio. | the example opens |

## 5. The Capabilities tour

It follows the Organisations tour inside Lumen & Loom Studio, in the same order: the header (the Menu, then its Search, Notes and Calendar, then the Workbook), then the page: the Foundation tile, the "i" beside its title, and the Systems, so that the last press opens the first one. When it shows in the founder's own Organisation instead, the cards change as noted below the table.

| # | Stop (what is highlighted) | Title | Says | Asks | Moves on when |
|---|---|---|---|---|---|
| 1 | The header's Menu | Menu | Your working tools are here:<br>• Search<br>• Notes<br>• this Organisation's Calendar<br>• Settings<br>• the reading modes | Open the Menu. | the Menu opens |
| 2 | The Menu's Search | Search | Find any page, field, term or answer in seconds. Ctrl+K opens Search too. | • Click Search.<br>• Type a word.<br>• Close it. | Search closes |
| 3 | The Menu, then its Notes | Notes | Keep your thoughts beside your work. A note can link to a page, a card or a field. | • Open the Menu, then Notes.<br>• Click Add note and type a note.<br>• Close the panel. | the Notes panel closes |
| 4 | The Menu, then its Calendar | This Organisation's Calendar | See every date of this Organisation, day by day, with your dated notes. | • Open the Menu, then Calendar.<br>• Click a day.<br>• Close it with its ◀. | the Calendar closes |
| 5 | The header's Workbook | Workbook | The Workbook turns your answers into documents and shows what is left to do. | • Open a document and read it.<br>• Close the Workbook. | the Workbook closes |
| 6 | The Foundation tile's title (its System lines stay under the shade) | Capabilities | There are six Capabilities, each with its own Systems. Foundation comes first. | Click Foundation. | the Foundation page opens |
| 7 | The "i" beside the title FOUNDATION | Help beside a title | An "i" beside a title or a label says what it means. | • Click the "i".<br>• Click it again to close it. | the help closes |
| 8 | The Identity tile; Saved in the header | The Systems | Build your foundation one card at a time. Saved shows that each edit is kept. In an example, changes last until TILES closes. | Open Identity and answer a question. | Identity opens; the tour is over |

Stop 7 follows the change of 2026-12-03 (owner, 07:02 UTC+2: "Existed arrows that provide information should change to i"): the ▷ beside the title FOUNDATION becomes an "i", and a folded arrow stays only where it opens a list, as the Segments' does. Until that change is built, stop 7 shows the ▷ with its earlier words, "Unfold a ▷ beside a title to see what it means."

In the web and store version (the Foundation edition, the Beta), an Organisation opens straight on its Foundation page, so stop 6 is left out and the tour has seven stops, "1 of 7" to "7 of 7" (checked in the running Beta build, 2026-12-02).

In the founder's own Organisation: stop 5 adds "In the Beta, the documents open once all four Systems are complete", and stop 8 says "Build your foundation one card at a time. Saved shows that each edit is kept." and asks "Open Identity." When the Systems open in order (Records 2, Beta, not built yet), stop 8 adds: "They open in order, from Identity." On a phone, every Click reads Tap; stop 8 of the Organisations tour says nothing before its action, since a phone has no pointer, and stop 2 drops "Ctrl+K opens Search too", since a phone has no keyboard.

## 6. On the spot, outside the tours

- **The first tile's hint**, once, above its first question: "Choose the options that fit, or type your own. The **i** explains each question." It goes with the first answer. The **i** is named here, where the first ones stand; the tooltips are named at the x (section 4, stop 8) and the "i" beside a title at section 5, stop 7. A folded arrow now opens a list only (the Segments'), and needs no stop of its own.
- **No line over the documents** (owner, 2026-12-03 13:18 UTC+2: "No need this text, do not add things that I have not requested!"): the document tabs open straight on the document.

## 7. The examples

The owner decided this on 2026-12-02 at 17:53 UTC+2: "The examples are part of the app, the user could edit them while he is using the app, but he cannot download them or save the changes."

- **Always there:** Lumen & Loom Studio and Quillfield Automation are on the Organisations screen of every device from the first visit, after the founder's own Organisation 1.
- **Free to try:** every page of an example can be changed while TILES is open. The next time it opens, the example is back to its original. That happens before the app draws, whatever page it opens on (`main.tsx`, `keepExampleOrganizations`). Until 2026-12-18 only the Organisations screen did it, so an app reopened on an example's page kept an older copy of it (owner's screenshot, 21:27 UTC+2: Lumen's workshops shown unticked and without SIC 85520).
- **Kept inside the app:** an example has no Export, and its documents have no downloads. An example has no x: since it never fills the device and returns as it was, removing it would only take away the one finished plan to compare with.
- **Looks like an example** (owner, 2026-12-09: "Should not be in editable cells (name or delete them). Should not have numbering order. After their name should have an example indication. Their style should be different to look like they are examples"): its name is plain text, muted, with no number, and "Example" stands after it; only the founder's own Organisations are numbered.

## 8. The style

- **The highlight:** the stop's element keeps its place and its look, inside the app's focus halo. The rest of the screen, the header included, lies under the dialogs' shade (35%).
- **The tour card:** the app's drop-down card, as a chapter's help drops (title-arrow.css): round corners, the soft menu shadow, 12px inside, in the default colours.
  - On a laptop or tablet it is up to 320px wide and stands 12px from the highlighted part. A part in the header (the Menu, the Handbook, the Workbook) has its card right under it, 12px below the halo, with the arrow at the part (owner, 2026-12-02 22:31 UTC+2: the card stood too far from the button). Once the part opens, the card gives way to the next stop's card, beside the open list, or steps out of sight, so the header's other buttons and every option the part opens stay in view (owner, 21:42 UTC+2: "avoid to hide the rest of the card's listed options (menu, handbook, workbook)"). Any other part has its card on the first side, right, left, below or above, that has room and covers no other button, box or link (owner, 22:31 UTC+2, on Add: "the text message could be placed at the other side or below it"). The Menu's own options (Search, Notes, Calendar, Appearance) have their card to the left of the open Menu. While a panel or page the part opened is open (the Handbook, the Workbook, Search, Notes, a Calendar), the card steps out of sight, and the next stop shows when it closes. Its 12px arrow points at the part.
  - **The arrow** (owner, 2026-12-16, the Menu's Search: the arrow stood apart from the card, in another colour, below Search's centre): on every screen it stands level with the highlighted part's centre, the card moving along its side to let it (a Menu option's card may rise above the 12px under the header for it); it stands on a straight stretch of the card's edge, never in a round corner, and never astride the title band's lower edge; it takes the colour of what it stands on, the title band's or the card's ground. On a phone it points at the highlighted part, not at the parts lit with it. One shared part draws it, `tourPointer.ts`.
  - On a phone it takes the width less 16px each side and stands under the highlighted part, or above it when the room below is too small, with 12px clear between the tip of its arrow and the part's halo (owner, 21:40 and 21:41 UTC+2: "Just give more space between the text and the highlighted part", "like 12 px") (owner, 2026-12-02 21:40 UTC+2: "The description text under or above the highlighted part - on mobiles"). A Menu option (Search, Notes, Calendar, Appearance) has its card under the whole open Menu, so every option stays in view (owner, 2026-12-02 22:58 UTC+2: "If something is doable, that is fine"). Its 12px arrow points at the part, and the part scrolls into view first.
- **Inside the card, and inside the welcome, the questionnaire and the invitation** (owner, 2026-12-03 07:02 UTC+2: "Uses existed components, and make sure the follow the app's style (text size, spacing, lines, coloured bands, etc)"; 07:04: "Make sure the app uses only existed components"). Every part is one the app already draws; nothing new is made:
  - **The title** on the title band, as every card and dialog has it (`docs/08-design/02-layout-rules.md`, round 13: the card's hue at a box title's strength, `--tint-box-title`, from the top edge to the line under the title, side to side), in the card heading's size, bold, sentence case, in the middle, 12px of band under its words (owner, 2026-12-03 09:45 UTC+2: "Place the Titles in the middle"). Bold text keeps the app's tracking, 0.05em (`--bold-tracking`), as every bold title (checked 2026-12-03: the titles measure 1.2px at 24px, the same as the P6 title and a dialog's heading). It replaces the P6 title in the middle with nothing under it, and the stray line it left under "Before you start".
  - **The agreement** (the welcome): the shared tick box (`TickBox`, 24px, its look at rest, the focus ring only when the keyboard reaches it) on the centre line of the words' first line, the words at 1.5 line spacing, as all text of the card (owner, 09:45 UTC+2: "Fix the lines spacing at the Terms and Privacy approval, also check the size and style of the tick box"). The two names keep the text links' look.
  - **What it says** (the information) in the band under the title, on the card's ground: the body size, 1.5 line spacing, at the left with a ragged right edge, 12px above and below, as every band.
  - **A list** of things or steps with the shown list's bullet (`ListStatic`, `--bullet-size` 6px, `--bullet-gap` 12px), one item to a line.
  - **What it asks** (the action) in the boxed line the Capability's description already uses for its core principle (`capability-description-principle`, with no label): its own ground and a bar down its left edge, in the app's blue, so an action reads apart from what is said by a different line and colour. Its words keep the body size and ink of the card, so the action reads as easily as the rest. A card with steps puts them in the box as bullets.
  - **The beginning questionnaire** keeps the card padding (12px) and the bands of every card, its question labels in the label ink with their "i", as the Segment card's questions.
  - **"2 of 9"** under the box, in the small muted ink.
  - The card has no buttons: the highlighted part is the way on.
  - The card and the shade go the moment the highlighted part is pressed, so nothing the part opens (a panel, a page, a question) ever shows under an old card; the next card comes once it is open. A box to type in keeps its card while the founder types.
  - While a card shows, the app's tooltips stay hidden: the card already names the part, and nothing lies over it.
- **Readable for everyone** (owner, 07:02 UTC+2: "Consider also accessibility factors, like people with dyslexia or visibility problems"). The British Dyslexia Association's style guide [1] and WCAG 2.2 [2] ask for what the cards above do: text at the left with a ragged right edge, lines of about 60 to 70 characters or fewer, 1.5 line spacing, bullets and numbering in place of a run of prose, short direct sentences, clear instructions, bold for emphasis with no italics, no underlining but links and no words in capitals, a box or border to set a line apart, dark text on a light ground at 4.5:1 or more, and text that grows to 200% and reflows at 320px without loss. The cards keep the reading mode the founder chose (Sepia is the cream ground the guide prefers).
- **Only the highlighted part answers.** A press anywhere else does nothing. Whatever the part opens (the Menu, the Calendar, the Handbook) works as always and stands above the shade.
- **Keys and access:** the focus moves to the highlighted part, so Enter or Space uses it, as a press does. Escape closes what is open, as it does everywhere in TILES (the Menu, a panel, a pop-up), and ends the tour when nothing is open (the one way out, for the keyboard and for anyone who has seen enough). While the tour runs, Escape never goes Back to the page before. The card is named by its title, and each stop's text is read as it shows. There is no motion beyond the shade's fade, and none when reduced motion is set.
- **Wording:** affirmative, in plain UK English, in short sentences and in the app's own terms: an **Organisation**, its **Calendar**, the **Menu**, the **Handbook**, the **Workbook**, the **Capabilities** and their **Systems** (owner, 2026-12-03 10:08 UTC+2: "every organisation has its own calendar. Check the wording, keep it simple, easily readable, and understandable"). The proper term for each action (owner, 22:31 UTC+2: "The user does not write but type!"): **type** in a box, **click** on a laptop and **tap** on a phone, **hover** to see a name, **choose** an option. No stop repeats another's words or the welcome's.

## 9. What changes in the app

- **Removed:** the "How TILES works" message (PR 206).
- **New:**
  - The invitation to the tour.
  - One shared tour (its stops, the card and the halo), used by both screens. `WelcomeService` keeps "invitation", "organisations-tour" and "capabilities-tour", each seen once on the device.
  - The examples as in section 7.
- **Changed:**
  - The Terms message becomes the welcome (section 3): new text, one tick box and Continue in place of Read Terms and I agree.
  - The beginning questionnaire gets its title band, one band a question with the Workbook questionnaire's controls, and runs under the header (section 3).
  - Every card of the first visit takes the look of section 8: the title band, the information in a band, the action in the core principle's box, lists as bullets.
  - The pop-up "Welcome! Set your preferences", opened the first time a name is typed, is removed (owner, 2026-12-02 18:01 UTC+2: "remove the whole message"). It goes before the tour is built, since today it opens at stop 5 and covers stops 6 to 8. Dates stay day first (DD/MM) until changed in a Calendar's funnel, which already holds the choice.
  - The beginning of the Beta questionnaire comes after the welcome, before the invitation. Research 8, "The beginning", loses its greeting once this is approved.
  - The Handbook's "Show the welcome again" becomes **Show the tour again**.
- **Kept:** the two hints (section 6), and the App Guide as the full reference.
- **Tests:**
  - The order of section 2, each part once.
  - A stop whose element is missing is skipped.
  - Each stop moves on only by what its last column names; a press elsewhere does nothing; Enter and Space work as a press; Escape closes what is open, ends the tour when nothing is open, and never goes Back.
  - An example's changes are gone at the next start, and it has no Export.
  - Show the tour again plays both tours again.
  - The arrow (section 8), on each stop's place on a laptop and a phone: at the part's centre, clear of the corners, wholly on the title band or under it, in the colour of what it stands on (the unit test beside `tourPointer.ts`).
- **Effort:** about 2.5 days with the beginning questionnaire and the examples, or 1.5 days for the welcome, the invitation and the tours alone.

## 10. Decisions for the owner

Decided on 2026-12-02: the examples (section 7, 17:53 UTC+2), the removal of the date pop-up (section 9, 18:01 UTC+2), a tour moved by the highlighted parts, with no buttons (section 8, 18:03 UTC+2), the order of the first visit (section 2, 18:31 UTC+2), and the beginning questionnaire after the introduction and the Terms (section 2, 18:41 UTC+2).

- **[D1] Add and its x** (section 4, stops 7 and 8). The founder adds a business and removes it, so they have done both once. Built this way; the owner may still choose the alternative. **Alternatively**, stop 7 only names Add, stop 8 goes, and its line on the tooltips moves to stop 7.
- **[D2] The wording** of the welcome, the invitation and the seventeen stops.

## 11. Sources

1. British Dyslexia Association, *Dyslexia Style Guide* (the copy hosted by Wigan Council, read 2026-12-03): https://www.wigan.gov.uk/Docs/PDF/Business/Professionals/SEN/HEFA/Dyslexia-Style-Guide.pdf
2. W3C, Web Content Accessibility Guidelines 2.2: 1.4.3 Contrast (Minimum), 1.4.4 Resize Text, 1.4.8 Visual Presentation, 1.4.10 Reflow, 1.4.12 Text Spacing: https://www.w3.org/TR/WCAG22/
