# Identity System: Definition

Status: **current design**, written 2026-10-30. The chapter "1. Definition" of the Identity System's one page, "1. Identity System": its layout, its tiles, how each opens and reacts, and what reads what it holds.

Related: Questions 7 (the Organisation tile's fields), Questions 8 (the Positioning tile's questions), Foundation 2 (card structure), Questions 2 (the design, 8.1 to 8.6), Research 5 (the tables behind the Positioning lists, 10.7), Questions 4 (the first version, and the future features in sections 10 to 15), `docs/08-design/02-layout-rules.md` (the measured rules).

> **Keep this document true (rule of this file):** it describes the app as it is. Whoever changes a tile, a field, a list, a limit or a reaction of the Definition changes this document in the same commit, and writes the change in the log (`09-records/01-log.md`). Where the code and this document disagree, the code is right and this document is the one to fix. What is described elsewhere but not in the app and not a future feature is collected in section 12, **Extra Information**, and nowhere else in this document.

## Contents

1. [What the master tile is](#1-what-the-master-tile-is)
2. [The page and its frame](#2-the-page-and-its-frame)
3. [How a tile opens, moves and closes](#3-how-a-tile-opens-moves-and-closes)
4. [The Organisation tile](#4-the-organisation-tile)
5. [The Early Positioning tile](#5-the-early-positioning-tile)
6. [The Mission tile](#6-the-mission-tile)
7. [The Vision tile](#7-the-vision-tile)
8. [The stage, the Opening Date and what follows them](#8-the-stage-the-opening-date-and-what-follows-them)
9. [What reads the Definition](#9-what-reads-the-definition)
10. [Saving, review and checks](#10-saving-review-and-checks)
11. [Where it is in the code](#11-where-it-is-in-the-code)
12. [Extra Information](#12-extra-information)

## The System: its page, what it holds and what crosses it

(This was the folder's README until 2026-11-21.) The one page of the Identity System (System 1 of the Foundation), the documents of its chapters, and where each is built.

The page is numbered as the app numbers it. A page's document describes the app as it is (layout, tiles, reactions, what reads what), points to the field-by-field documents of its tiles (Questions 7, the Organisation tile; Questions 8, the Positioning tile; both in `05-questions/`) and ends with the **Extra Information** that is described elsewhere but is neither in the app nor a future feature.

### The page

| Page | Title | Document | Editor |
|---|---|---|---|
| 1 | Identity System, the System's one page, of two chapters, **1. Definition** and **2. Purpose** (its tiles: this file, section 1; Purpose's questions: Questions 9, section 8) | this file | `src/components/interview/editors/AnswerRenderer.tsx` and `src/components/interview/editors/LegalEntityEditor.tsx` |

## 1. What the master tile is

The Identity System (System 1, Foundation) is ONE page, **"1. Identity System"** (since 2026-11-20; owner, 13:02 UTC+2: "1. Identity System will have only one page"). The page holds two **chapters** (frames), side by side: **1. Definition** and **2. Purpose** (Mission & Vision, Values & Principles, Philosophy & Manifesto: Questions 9). The Legal Entity has no page of its own: its Founders & Ownership and Registrations & Expenses are tiles of the Definition (`handsTiles`, `PageGroups.ts`); the Founders Profile is drawn inside Founders & Ownership.

The master tile **1. Definition** holds these tiles, in this order (Mission and Vision are saved here and drawn in 2. Purpose, in its pair tile Mission & Vision, Questions 9):

| # | Tile | Holds | Saved in | Opens |
|---|---|---|---|---|
| 1 | **Organisation** | Name, country, address, legal form, dates, activities, and the description (Notes) | the Legal Entity answer (`organisation`), the Opening Date in Settings, the description under the key "Description" | dialog with fields |
| 2 | **Early Positioning** (named by the stage, section 8) | Who the business sells to, why, how it differs, and the result | the Legal Entity answer (`organisation`); its Notes under the key "Positioning" | dialog with choice questions |
| 3 | **Founders & Ownership** (owner, 2026-11-09) | The owners, their shares and capital, and a tile for each founder's profile | the Legal Entity answer (`founders`) and the Founders Profile; its fields keep the Legal Entity's keys | dialog: the Ownership, then the founders' tiles (a one-owner form: the founder's card) |
| 4 | **Registrations & Compliance** (owner, 2026-11-20 13:02 UTC+2: "Move the master Tile to the 1st page, in the Definition Chapter"; named 2026-12-28 14:28 UTC+2) | One card each: the registry's, the further numbers, the tax number's, the VAT card, the further tax registrations and the requirements, each with its one fee | the Legal Entity answer; its tile, dialog and cards keep the Legal Entity's ids and keys (`handsTiles`, `SectionTile.section`); the fees stay saved as its expenses | dialog of card boxes and one "+ Add card" |
| (3) | **Mission**, drawn in Purpose | PB14 to PB16 (who, what, why), PB19 (who else it helps) and the text, its draft written from them (Questions 9, section 9) | the key "Mission" | the Mission & Vision dialog, its first text |
| (4) | **Vision**, drawn in Purpose | PB17 and PB18 (what changes for the customers, what the business will be) and the text, its draft written from them (Questions 9, section 9) | the key "Vision" | the Mission & Vision dialog, its second text |

The questions behind the tiles are in `src/assets/system-questions/01_IdentitySystemQuestions.md` (they are what the "i" of Mission and Vision says); the structure is in `src/assets/system-answers/01_IdentitySystemAnswer.md` (a column layout of four free-text columns; the Organisation and Early Positioning tiles replace the text boxes of the first two columns with their own editors). The Identity System has no "Need Help?" text: the guidance is in each tile's "i".

## 2. The page and its frame

- **Page title:** "1. Identity System", one line, with the System's icon; the page underline carries the frames edge to edge.
- **The frame** of the master tile: 12px padding, 8px corners, one hairline edge in its hue, its heading "1. DEFINITION" in capitals, centred, 28px semi-bold. The Definition takes the colour of the work "create"; Purpose the colour of "decide" (`WorkColours.ts`). A tile, its dialog and its floating cards take the frame's hue.
- **The tiles** are squares in the 2 × 2 grid of every chapter, one size by the window's width and height (layout rules, section 23), each in the frame's tint with the box's inset light and shade, a 110% rise under the pointer growing inwards (Interface 4). A tile's title is in capitals (18px, semi-bold, centred, underlined by a hairline), and below it a list or a text in 14px muted colour:
  - **Organisation:** the name in bold, the legal form, a divider line, then the address (a long address keeps its first lines and joins the last two). Until something is written it shows the first line of what the column asks.
  - **Early Positioning:** four groups, **no subtitles**, a divider line between two groups (the divider lines and the title's line of every tile are one line: 1px, the title ink at 40%), each option on a line of its own with a bullet, in its own words (nothing stands for options left out): the business (the audience and the buyer's category: "Workers / Professionals", "Proxy"), the user (only for a Proxy or Dual-Intent buyer: the relationship and the life stage: "Friend", "Young Adults"), the offering (the purposes and the differentiations) and the outcome (the buyer's and the user's). The words are the card's, shortened to their first part ("Proxy", "Friend"); a group with no answer is left out. **The square holds about six lines**: where there are more, the tile ends at a whole line, as every tile does, and the card has them all.
  - **Founders & Ownership:** the founders' names with bullets, each a link to that founder's card in the dialog (a one-owner form: no links).
  - **Mission & Vision** (in Purpose): the Mission's lines, a divider line, the Vision's.
- **At the narrow width** (768px, the smallest the app supports) the chapters stack, one to a row, below a window of 1200px, as on every page (layout rules, section 23; owner, 2026-11-20 15:35 UTC+2); the tiles keep their grid.
- **The page's own controls** stand in the header: Reading mode (Auto), Focus, Search (Ctrl+K), Notes, Review (with the number of items), Settings, and the organisation's name; the lower left has Back. The System is one page, so it has no Pages rail and no page arrows; the arrow beside its name on the page title opens what the System does (owner, 2026-12-02: no Introduction page).

## 3. How a tile opens, moves and closes

The behaviour is the shared one of `src/components/interview/tiles/SectionTiles.tsx` (the tile and card pattern); nothing in it is specific to the Definition.

| The user does | What happens |
|---|---|
| Presses a tile | Its **dialog** opens in the place of its master tile, the size of the frame and in its hue; the other chapter (Purpose) is shaded and inert; the page does not scroll |
| Presses another tile's bullet in the **section rail** ("Go to a section": Organisation, Early Positioning, Founders & Ownership, Registrations & Compliance) | That tile's dialog opens in place of the open one |
| Presses the **Previous section / Next section** arrows, or ← and → | The dialog moves to the previous or next tile of the frame |
| Presses **Escape**, the **Back** button, or the shaded space | The dialog closes; the page is as it was (the scroll position, the folds); the focus returns to the tile (with a visible ring after the keyboard) |
| Presses the **"i"** beside the title | A pop-up with what the tile asks (the questions of the column); it closes as every pop-up does (Interface 6) |
| Types in a field | The answer is saved at once (the header shows "Saved"); no Save button |

Only one dialog is open at a time; which one is open is view state and is never saved. A tile's dialog has the title (18px semi-bold) with its "i", then its content, in one smooth scroll with no steps.

## 4. The Organisation tile

**Dialog:** two columns with a 1px divider (12px clear on each side), the **Notes** across the whole width below a divider line. The left column is where the organisation is (name, country, address); the right is what it is and does (legal form, Registration Date, a company's Year End, Opening Date, activities). **Every field, its control, its options, its "i" and what it connects to are in Questions 7** (`05-questions/07-organisation-tile.md`); this section keeps what the tile does as a whole.

- **Frozen until a country is chosen:** Address, Legal Form, State and the activities show the hint "Choose a country first." and keep what they hold.
- **Country:** the six of the first version and **Other**; it drives the legal forms, the activity scheme and its code name, the registration numbers, the currency and the date format. For Other, the legal forms are the four generic ones (Sole Proprietorship, General Partnership, Private Limited Company, Limited Liability Partnership; `GENERIC_LEGAL_FORMS`) and the activity and its code are typed. Public company, nonprofit and cooperative forms are not offered (Questions 4, section 3).
- **Legal Form:** a one-owner form removes the ownership questions of Founders & Ownership.
- **Registration Date:** not asked where the legal form is a sole trader or a sole proprietorship in the six countries (`registrationDateApplies`). A warning stands under it for a date that has not come or a company formed after the Opening Date.
- **Year End:** a company's first year end, after the Registration Date, filled with the law's default in GB, NZ and AU and typed in IE, US and CA (Questions 7, 8a). The due days of its accounts and company tax return count from it.
- **Opening Date:** saved in Settings; it decides the business stage (section 8).
- **Activities:** a finished activity is folded to one line (fold arrow, "Primary", code, path); an open one shows its dropdowns. Changing a level empties the levels below it and the code.

**How it reacts**

| The user does | What happens |
|---|---|
| Changes the **Country** to another value | The State, the **Address**, the Legal Form, the activities and the registration numbers issued by the country left are emptied (nothing carries over); the scheme, the level names, the currency and the postal label change. Choosing the same country again changes nothing |
| Chooses a **Legal Form** | The capital convention and the ownership questions follow it |
| Sets or changes the **Opening Date** | The stage is recalculated: the Early Positioning tile's name, limits, locks and answers follow (section 8); the plan start, the key dates and the Review's messages update |
| Adds or removes an activity | Up to four; the "+" returns when one is removed |

**What the tile shows** when closed: section 2. **What reads it:** section 9.

## 5. The Early Positioning tile

The tile's name follows the stage: **Early Positioning** (Planning, Launching), **Core Market Positioning** (Managing), **Corporate & Portfolio Positioning** (Growing; `positioningName`).

**Dialog:** two columns, each with two groups, told apart by a **double divider line** (two 1px lines 2px apart) and not by subtitles (the page's tile shows the same four groups, told apart by hairlines): Business then User on the left, Offering then Outcome on the right. The User group (and its divider) appears only for a Proxy or Dual-Intent buyer; the right group is titled "Outcomes" where the user has an outcome of their own. **The left column is as wide as its longest option and the right takes the rest, with a 1px divider between them, so every option stands on one line from a window about 1440px wide** (below it a long option wraps; under 901px the columns are one). **Every question, its control, its options, its "i" and what it connects to are in Questions 8** (`05-questions/08-positioning-tile.md`), which also says how many choices the stage allows; this section keeps what the tile does as a whole.

The audience scale is **the app user's audience** (the customers of the business described), not the app's audience (the people who use the app).

**Limits by stage not stated in Questions 8:** the Buyer's category is one choice in every stage; the audience question of each relationship follows the relationship's limit (one in Planning and Launching, two in Managing, free in Growing).

**How the lists are shaped** (the owner's tables, Research 5, 10.7; the tile never chooses for the user, and an answer already given always stays visible). The order of the options of each question is in Questions 8; two rules cross questions:

- **The life stages come first** (consumer buyer, once the buyer's and the user's life stages are both answered): they re-sort the Differentiation (a Student: Cost-driven and Convenience-driven; a Worker: Convenience-driven and Compliance, Risk & Security; a Senior: Compliance, Risk & Security and Status & Premium) and the two Outcome lists (by the purposes the life stages make primary), before the purposes chosen (Research 5, 10.7).
- **Outcome for the buyer and Outcome for the user:** the outcomes the purposes chosen drive come first (the buyer's by the buyer's category; a Direct Buyer has no user outcome); nothing is hidden or ticked.

**How it reacts**

| The user does | What happens |
|---|---|
| Opens it with no relationship chosen | The audience question is frozen with the hint "Choose a seller and buyer relationship first."; the outcome questions are open |
| Chooses or removes a relationship | The audience question and the buyer's category of the other relationship are removed; the End User answers of a relationship no longer chosen go |
| Chooses a buyer's category | The End User questions appear for Proxy and Dual-Intent and go for Direct; a relationship that cannot be the new category goes with the change; the user's outcome goes where no buyer is Proxy or Dual-Intent any more |
| Chooses a relationship or a life stage | The lists of the other questions are re-shaped as above, and answers no longer allowed go (`fitPositioningToStage`) |
| The stage changes | Each question is checked against the new stage: an option it locks returns to empty; an answer with more choices than the stage allows stays and the Review lists it: "[Positioning]: “[question]” has N, more than M: keep the main one(s)." (`positioningLimitItems`, `ReviewItems.ts`) (Plan A of the "max" limits, owner's go 2026-12-25 00:45 UTC+2); the "i" of the Opening Date says that an answer over the new limit stays and the Review lists it; a question that still fits keeps its answers |

## 6. The Mission tile

**Drawn in 2. Purpose**, as the first text of the pair tile Mission & Vision (Questions 9); saved here. **Dialog:** the heading "Mission" with its "i" (Questions 9, 3.1); then, one question a band, **PB14** "Who do you serve?", **PB15** "What do you do for them?", **PB16** "Why does it matter to them?", **PB19** "Who else does your business help?" (free text; Questions 9, section 9; saved as `missionWho`, `missionWhat`, `missionWhy`, `missionAlso`); then, as the last band, **"Mission statement"**, one text box that grows with its text, always shown, with no tick, its draft ("For …, we …, so that …. We also help ….") written in while it is empty or still the app's own (layout rules, section 6). **On the page:** its lines, first on the pair tile. **Read by:** the Business Plan's summary (a labelled "Mission" line).

## 7. The Vision tile

**Drawn in 2. Purpose**, beside the Mission in the same dialog, a divider between them (Questions 9). **Dialog:** headed "Vision" (its "i": Questions 9, 3.2); PB17 "What will be different for your customers by [year]?" (the year from the Opening Date and the stages, at least three years from today; "in five to ten years" with no Opening Date) and PB18 "What will your business be by then?" (free text; saved as `visionCustomers`, `visionBusiness`), then, as the last band, **"Vision statement"**, always shown, with no tick, its draft ("By [year], …. We will be ….") written in (Questions 9, section 9). **On the page:** its lines, after a divider line on the pair tile. **Read by:** the Business Plan's summary (a labelled "Vision" line).

## 8. The stage, the Opening Date and what follows them

The business stage (Planning, Launching, Managing, Growing) is **not asked**: it is worked out from the Opening Date and the durations of Settings; an organisation with no Opening Date is Planning. The stage sets, in the Early Positioning tile: the tile's name, the limits of every question (section 5), and the options locked. When the Opening Date or a duration moves the business into another stage, the answers are checked against the new stage's set-up (section 5, last row). The rules of the stage, the Opening Date, the key dates and the Review's messages are in Questions 2, 8.2a.

## 9. What reads the Definition

| Answer | Read by |
|---|---|
| Name, country, address, legal form, dates | Registrations & Compliance (Definition's fourth tile), the registration numbers and the jurisdiction profile, the currency and the tax name, the financials, the Calendar's key dates, the Review, the Business Plan and the exports (Questions 2, 8.1) |
| Legal Form | The ownership questions (a one-owner form has none), owners' drawings, the open items |
| Opening Date | The stage; the plan start; key dates; the Review's messages; the exported title |
| Activities | The exports only (as codes with the scheme's initials) |
| Description (the Organisation's Notes) | The Business Plan's company paragraph |
| Seller & Buyer Relationship, audiences | The Segment card of Business 1 (to choose and annotate its boxes) and the exports |
| Country, the first Activity, Seller & Buyer Relationship, the buyer's life stage or scale, Buyer's category, and for a Proxy or Dual-Intent buyer the end user's relationship and (B2C) life stage; then Legal Form and a named founder | **What opens the Business System** (owner, 2026-12-23 15:51 and 15:58 UTC+2: "business system requires the minimum, information / data from the identity system to be unlocked"; "A- for foundation and Engagement / B - for the rest"): page 1 opens with the first list (A), pages 2 and 3 with both (B). Until then the System's tile waits and each waiting page lists what to answer, each with Go there to its Identity tile (`BusinessUnlock.ts`, `BusinessWaiting.tsx`; the Business System's README, "What opens the pages") |
| Early Positioning's other answers | The exports (as lines and words, `ExportRenderers.ts`) |
| Early Positioning Notes | The Segment shows it behind an "i" ("Your Positioning (Identity)") on its first two instructions |
| Mission, Vision | The Business Plan's summary |

## 10. Saving, review and checks

- **Saving:** every change is saved at once into the organisation (browser storage); the header shows "Saved". An older answer is read in the new form (an audience, a purpose or a legal form that no longer exists is dropped or kept as text; `AnswerLegal.ts`).
- **Review items** the Definition raises (Questions 2, 8.6a): for the Organisation, what is missing among the name, country, address and legal form ("1. Definition: Organisation: …"); for the Early Positioning (named by the stage), each question with no choice ("…: the purpose and the outcome not chosen yet."); for Mission and Vision, "not answered yet" while empty. The Organisation's and the Positioning's Notes are optional and raise nothing. The Review's "go there" opens the tile.
- **Scenario tests:** `src/components/interview/editors/CountryScenarios.test.tsx` runs ten seeded random organisations for each of the six countries through the answer and the editor (the legal form is the country's own, the activity is a final code with every level named and its scheme's initials, the Positioning answers survive and are complete); **three of the ten are the owner's target audience** (the document "Target Audience Selection": Tier 1, knowledge-based service businesses such as AI automation and software development agencies, UI/UX and design studios, marketing agencies and business consulting firms; Tier 2, such as architecture and engineering practices, game studios, digital product studios and early-stage SaaS companies): a software agency, a marketing agency and a consulting firm, each with its country's code.
- **Layout:** the Definition page (the dialogs of the Organisation and the Early Positioning, and the page's tiles) is covered by the layout check (`tools/scripts/layout-check/run.mjs`; the Lumen & Loom example is a Proxy business, so the User group is open), and the tick boxes and the radios are drawn from the same tokens (Design 4).
- **Checks that keep it true:** the component tests of the tiles (`src/components/interview/tiles/SectionTiles.test.tsx`, `src/components/interview/editors/LegalEntityEditor.test.tsx`), the tests of the lists (`src/framework/engine/PurposeRelevance.test.ts`, `src/framework/engine/RelationshipFit.test.ts`, `src/components/interview/editors/legal/fitPositioning.test.ts`, `src/components/interview/editors/legal/positioningIds.test.ts`), the layout check (`tools/scripts/layout-check/run.mjs`), `npm run docs:check` and the document-reference test.

## 11. Where it is in the code

| What | File |
|---|---|
| The page, its tiles and their dialogs; the pair tiles of Purpose (`pairTile`, `pageSections`); the Mission's, the Vision's and the Values' choices (`purpose/MissionChoices.tsx`, `purpose/ValuesChoices.tsx`) | `src/components/interview/editors/AnswerRenderer.tsx` (the column tiles branch, `organizationTile`) |
| The tile grid, dialogs, arrows and rail | `src/components/interview/tiles/SectionTiles.tsx` |
| The Organisation and Early Positioning editor | `src/components/interview/editors/LegalEntityEditor.tsx` (`organizationOnly`, `audienceOnly`) |
| The fields and sections of both | `src/components/interview/editors/legal/useLegalFieldsAndSections.tsx` |
| The state, the country and legal form choices | `src/components/interview/editors/legal/useLegalState.tsx` (`chooseCountry`) |
| The lists, the information texts, the limits by stage | `src/components/interview/editors/legal/shared.tsx` (`choiceLimit`, `fitPositioningToStage`) |
| The ids, the words and the reader of older answers | `src/framework/engine/PositioningIds.ts`, `src/framework/engine/ActivityClassification.ts`, `src/framework/engine/answers/AnswerLegal.ts` |
| The tables that shape the lists | `src/framework/engine/PurposeRelevance.ts`, `src/framework/engine/RelationshipFit.ts` |
| The countries and legal forms | `src/framework/engine/legal/LegalEntityJurisdictions.ts` |
| The examples (an organisation with all four tiles filled: Lumen & Loom sells to people and to businesses, as Direct Buyers, and is in its Managing stage (opened 1 April 2025); Quillfield Automation is a direct B2B one, in Planning; neither has a user group) | `src/data/examples/lumen-and-loom-studio.json`, `src/data/examples/quillfield-automation-llc.json` |

## 12. Extra Information

What other documents describe for this master tile that **is not in the app and is not listed as a future feature** (Questions 4). The owner decides for each whether it becomes a future feature, is built, or is dropped.

1. **The shortlist with "Show all" in the activity dropdowns** (Questions 2, 8.5; Research 3, 5.9): every dropdown lists all its entries.
2. **The completeness rule for the primary activity** (Questions 2, 8.5): the Review does not flag a missing primary activity.
3. **The industry pack** (Research 3, 5.6): suggestions for the Segment's name and the kinds of business of the Profiles from the activities; nothing reads the activities but the exports.
4. **The audit of the lists under rule 14**, tile by tile (Questions 2, section 3; Research 6): the legal forms of the six countries are not re-checked as complete and sourced.
5. **The Business Plan's "Activities" row label** is marked to confirm by the owner (Questions 2, 8.6, **[D]**).
6. **The Value Proposition and the Competitors reading the Positioning** (Questions 2, 8.2; Questions 3, I7c): the differentiation, the outcomes, the purpose and the buyer's category shape no later question.
7. **Help text for the Identity System:** the "Need Help?" text of the System is absent on purpose (`src/assets/system-help/01_IdentitySystemHelp.md`); the guidance is the "i" of each tile only.
8. **The Positioning Notes prompt** is to be shortened (Questions 3, the Notes row).
9. **The master matrix of the owner's example paths** (Research 5, 10.7): its umbrella relationships (Landlord or property manager, Personal professional, Employer for work and life), "Direct Buyer (Self)" as a relationship and its B2B relationship and user names are not built; they were closed as a reference (Research 5, decision 38).
10. **Marks on the options** (Research 5, decision 38): the ● and ○ of the user's life-stage matrix, and a "Recommended" tag on the differentiations the purposes drive, are not drawn; the options are ordered or hidden only.
11. **Mission and Vision guidance:** the "i" carries the guiding questions, the length and one example (Questions 9); no completeness rule beyond "not empty" is in the app.
