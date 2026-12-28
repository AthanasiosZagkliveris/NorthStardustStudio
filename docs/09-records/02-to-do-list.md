# 2. To-do list: the Beta and Version 1

Status: **living list**, written 2026-10-14 (as "What has not been done yet"). The one list of the work still to do for the **Beta** and **Version 1**, each item marked with its stage. Every idea for after Version 1 is Guide 2 (`../02-guide/02-future-features.md`). Sections 5.1 to 5.11 hold the open work, 5.12 counts every planned connection between answers ("Read by (not built yet)"), 5.13 points to the work whose design lives in another document, and 5.16 holds the steps only the owner can take. Remove an item when it is done and record it in the log (`01-log.md`); an item moves to Guide 2, or comes from it, only by the owner's word. Everything here is a plan or a proposal unless it says "decided".

## Contents

- [The two stages](#the-two-stages)
- [Open now](#open-now)
- [5.1 The road (decided)](#51-the-road-decided)
- [5.2 The task plan F to K: what is not done](#52-the-task-plan-f-to-k-what-is-not-done)
- [5.3 Finish the Tile System](#53-finish-the-tile-system)
- [5.4 Workspace batches D and E](#54-workspace-batches-d-and-e)
- [5.5 Business System requirements (proposal)](#55-business-system-requirements-proposal)
- [5.6 Clean-up, optimisation and library: what is left](#56-clean-up-optimisation-and-library-what-is-left)
- [5.7 Extraction into the new app: what the audit found](#57-extraction-into-the-new-app-what-the-audit-found)
- [5.8 Open decisions](#58-open-decisions)
- [5.9 Known open findings](#59-known-open-findings)
- [5.10 What stayed in the project, and why](#510-what-stayed-in-the-project-and-why)
- [5.11 Open from the documents review (2026-10-29)](#511-open-from-the-documents-review-2026-10-29)
- [5.12 Planned connections between answers (not built)](#512-planned-connections-between-answers-not-built)
- [5.13 Work whose design lives in another document](#513-work-whose-design-lives-in-another-document)
- [5.14 The phone in landscape (decided 2026-11-27, built 2026-11-27)](#514-the-phone-in-landscape-decided-2026-11-27-built-2026-11-27)
- [5.15 The app on every system (decided 2026-11-27, the web app built)](#515-the-app-on-every-system-decided-2026-11-27-the-web-app-built)
- [5.16 For the owner: reminders](#516-for-the-owner-reminders)

## The two stages

| Stage | What it is | What belongs to it |
|---|---|---|
| **Beta** | The version the first founders use for a set feedback period, free, and answer the Beta questionnaire about (Research 8): built to Version 1's quality and named Beta (owner, 2026-11-27 20:16 UTC+2: "I should prepare the app as V1 but name it Beta, as I want to check the app users' feedback in a specific time period, and then make the related changes, if any, and publish it as V1"). | What a Beta founder would meet as missing or wrong: a page that asks without its record, a figure that is wrong, a document that does not export, data that is not safe, and the Beta questionnaire itself. |
| **V1** | The first published version (Questions 4 holds what it contains): the Beta, with the changes its feedback calls for and the questionnaire's download lock switched off. | What the first version needs: the Review's checks and the other planned reads, accessibility (WCAG 2.2 AA), the help texts, the clean-up and speed, and the owner's open decisions. **Since 2026-11-27 20:16 UTC+2 every item marked V1 is built before the Beta opens**; after the Beta, V1 adds only what the feedback asks for. |

The two stages as defined on 2026-11-27. An item marked **(owner decides)** is one whose stage, or whether it comes before or after Version 1, the owner settles when he reviews the list (owner, 2026-11-27 03:46 UTC+2: "Whatever you are not sure, place it in the to do list, I will check it anyways, and I can decide that time").

## Open now

**The questionnaire build** (Beta; the planned reads V1): built are the Segment card's questions (Questions 12), the Profile card's questions A1 to A3, A5, B1, C1 to C4, D1, D2 and E1 to E3 (Questions 13), and the Organisation and Positioning tiles (Questions 7 and 8). Not built: the Profile's A4 (kind of business) and A6 (specialised needs), the proposed Profiles by age term (the B2B ones by buying role and the end user's part of a Proxy or Dual-Intent Profile are built, Questions 13, section 2), and every read of the Segment's and Profile's answers listed as "Read by (not built yet)" in Questions 12 and 13 (section 5.12). What else is left of the first version is Questions 4; where each tile stands is Questions 1, section 11. The help texts follow Interface 9 (a proposal: only its size budget is built).

**The road**: the Tile System is built but for the items of 5.3 (Beta); the clean-up and optimisation (5.6) are V1. Batches D and E (5.4) and the extraction (5.7) **(owner decides)**: Beta, V1 or after.

**On hold (owner, 2026-11-09; V1 if taken up; owner decides)**: P2, the Profile's Needs before its Motivations; P4, the Segment's Box 4 (Buying Behaviour) split in two; a full third example Organisation. None is built; each waits for the owner's word.

**Waiting for the owner**: the generated cards' inputs beyond "adding, not removing"; the open decisions of 5.8; the sizes and gaps that are not on a step (5.6).

**To unify**: the Legal Entity cards' own CSS (`legal-entity-*`) stays: a merge into the shared card was tried and put back, because the shared card's classes move the number, the name gap and the ground. The Inventory grid's columns come from the stylesheet and stay. The other places once thought to be copies are not (`04-shared-components.md`, "What is hand-made, read one by one").

**Not looked at in a browser**: the Process library and Operational log pages (not reachable in this version of the app); the tooltips of the Roadmap bars, the action symbols and the noted fields. The tests cover them.

**The phone in landscape** (Beta): decided and built on 2026-11-27 (section 5.14; its rules in Design 2, section 4, "A phone in landscape"); open points there.

**The app on every system** (decided 2026-11-27; Beta and V1): section 5.15.

**The Systems unlocked in order** (Beta; owner, 2026-12-02 12:56 UTC+2: "Systems unlocked in order - Yes", the idea he gave at 02:55 when Uses From Earlier was removed): Identity first, then Brand, Business and Strategy, each opening once the one before it is complete; the Foundation page shows a locked System with what opens it. My reading of "in order", to be corrected if wrong. Not built.

**The catalogue records** (V1; `03-catalogue-record.md` and the crawl behind it) still show Quillfield as an LLC (its "Form the LLC and get an EIN" activity); the next full crawl rewrites them. Quillfield is a sole proprietorship in the example now, and its figures moved with it (Funding Need $24,734, cash in hand $10,675, still short after the SBA loan's repayments $1,208; the golden files: `WRITE_GOLDEN=all`).

**The checks** (V1): the wide layout check (`npm run check:layout:wide`) keeps no baseline and lists every finding; its accepted 1,147 findings of 2026-11-22 are gone (a sepia run at 1366x768 found 10 of the 121 it held there), and the nightly `layout-sepia` job checks sepia; two full runs give the same list (the review of 2026-11-21, `../14-archive/archive.md`, section 4, L1 and L3; what is left of it is in 5.6); the standard baseline (31 findings, all the 24px target size) is rewritten only by the owner's decision.

**The library and the documents**: see 5.6 for the library (`npm run library:check` says whether it has drifted from the app). The names of files, symbols and scripts in Foundation 1 and Research 1 and 2 are checked (the document-reference test for Foundation 1); their statements, and 5.1 to 5.5, 5.7 and 5.8 below, are not re-checked line by line: where the log says an item is done, it is done. The clean-up and library plans of 2026-10-14 (old 5.6, 5.11 to 5.14) are in `../archive/plans/2026-10-14-cleanup-and-library-plans.md`.

## 5.1 The road (decided)

| Phase | Content | State |
|---|---|---|
| 1 | Light clean-up: one rulebook, baseline triage, current page names, a wider layout check; the drafts converted; asset library, first half | Done and merged (log, 2026-10-14 to 2026-10-22) |
| 2 | **Finish the Tile System** on the places that are not tiles yet (5.3) | Mostly done (2026-11-12 to 2026-11-20): every chapter is drawn as tiles; what is left is 5.3 |
| 3 | **Batches D and E** (5.4) | Open **(owner decides)** |
| 4 | **Full clean-up and optimisation** of the completed Foundation (5.6), plus the second half of the asset library (merge duplicates, fold the rules into the contracts) | V1. Partly done: the CSS clean-up, the token source, the shared components and the lints are built; the unused-code pass is done (2026-11-21); the load and run measurements of 5.6 are not |
| 5 | **Extraction** into the new app (5.7) | Open **(owner decides)** |

## 5.2 The task plan F to K: what is not done

The plan of 33 tasks is locked ([the log's archive, 4.5](https://github.com/AthanasiosZagkliveris/NorthStardustStudio/blob/edf2b72b679349d84e3330bca4e4810c62e75857/docs/14-archive/archive.md#45-the-task-plan-f-to-k-as-locked-on-2026-10-09)). F, G, H, I and J are committed; the engine files of I (Settings, cost nature, calculated lines, funds) are not individually re-verified, and the owner's one visual pass of J is not recorded. **Not done:** K1, VAT as a pass-through, import VAT included, rates in Settings (V1 **(owner decides)**: a VAT-registered founder's figures need it). K2, actuals (plan against actual), is after Version 1: Guide 2, section 10.


## 5.3 Finish the Tile System

Every chapter is drawn as tiles; the page Financials is one chapter, Financial Foundation: the tiles of Section 4 (Revenue & Pricing) and Section 5 (Costs, Funding & Position) in reading order (Questions 20, sections 1, 2 and 11); its tiles and the records in the Workbook's Financial Documents are Questions 20, section 14. Built 2026-11-20: the owner's minimum pay and the personal survival budget on the founder (Questions 20, section 13). Not built yet on them (Beta): the Offering Economics card, RV1, O19, K15 as a record, FN1 and the fee on a VAT-inclusive price (phase 7a), the dialogs' nested sub tiles and the Cash Timeline as a Diagram tile (Questions 20, section 1). The rest:

| Where | State | What remains inline | Conversion (suggestion) | Stage |
|---|---|---|---|---|
| Business 4 and 5 · Financials | Tiles (2026-11-17), one chapter, Financial Foundation (its tiles: Questions 20, section 14) | The dialogs' nested sub tiles and the Cash Timeline as a Diagram tile (Questions 20, section 1); the Costs sub tiles opening the Inventory's table (IN4); a dialog wide enough for the costs table and the Operating months (owner to decide: the dialog is the half-width chapter's width) | Later steps of phase 1 (Questions 1, section 10) | Beta |
| Four editors | The old non-tile layout below the `asTiles` early return (Founders Profile, Legal Entity, Brand Inventory, Customer Engagement) | Still reachable: `asTiles` defaults to false, and `AnswerRenderer.tsx` draws the Legal Entity twice without it, which draws the Founders Profile without it | Find which screens still open those paths; remove the layout where none does | V1 |
| Help tile | Not a real kind in the code | Inventory and Completed are normal tiles recognised by id | Add a real "help tile" kind | V1 |

## 5.4 Workspace batches D and E

The briefs (`docs/13-proposals/workspace-d-and-e.md`; nothing of either is built) say D and E wait until the structure is stable; it is. Stage **(owner decides)**: the road of 2026-10-14 put them after the Tile System and before the extraction. What they ask for is checked below against the code.

**Already built** (the briefs asked to reuse them): `FieldKey`, `openField`, the field status line (with the unused "Changed in … · Reset" parts), the Workbook (its Review and its Glossary), the Notepad (the Notes tool), the undo toast, search, and `Sources.ts`. **Absent:** `planOutcomes`, scenarios, duplicate organisation and card, the Compare route, the lender check, the One-Pager.

| Item | State | Outdated in the brief | Effort |
|---|---|---|---|
| `planOutcomes` (one function for all outcome figures) | Absent | Must be extracted from `planCase`, `stressTest` and the forecast | M |
| D1 Duplicate organisation | Absent | "Annotations are copied": annotations no longer exist; notes live in the Notepad, per person, outside the organisation | S |
| D2 Duplicate a card | Absent | The card kinds are now the cost-model cards; generated cards must not be duplicated; offering links and shares kept or cleared by rule | L |
| D3 Scenarios | Absent | The scenario-able inputs table no longer matches; Settings are saved with each organisation; `withWhatIf` only scales revenue, so a layer that applies overrides to the whole document is needed | L (largest) |
| D4 Compare | Absent | Needs `planOutcomes` and a route; runway, funding gap, yearly profit and repayments must be added | M |
| E1 What would it take? | Partly exists: `whatItWouldTake` (`engine/financial/whatItWouldTake.ts`, percent levers for a cash shortfall) is tested, but no screen shows it today | The brief asks for "break even by month X", amounts per offering and "Try this" (needs D3) | M |
| E2 Lender-ready check | Absent | The Review page has changed; the ten rules must be re-checked against the new data; each needs a Source | M |
| E3 One-Pager and elevator pitch | Absent | Re-read segment, offering and founder data through `readFoundation`; one-page fit needs a measurement test | M |
| E4 Glossary hints | Absent | About 40 terms, each with a checked reference; conflicts with the global tooltip rules | M |

Suggested order: `planOutcomes`, then D1 and D3, then D4 and D2; E1 after D3; E2, E3 and E4 in parallel. One commit per item; the owner tries each batch once. References for E2 and E4 follow the source rule (Research 1).

## 5.5 Business System requirements (proposal)

From the analysis in Research 2, R10. Must (M) is the Beta, should (S) Version 1; the could (C) and new ideas with no place before Version 1 (A6, F4, F5, C5, C9, C10, C15, I3, I5, I8) moved to Guide 2, section 9, on 2026-11-27, X1 and X2 are with the extraction (5.7); A1 (the 320px minimum width, 2026-11-22) and A2 (one set of breakpoints: the screen tiers of the responsive layout, 2026-11-23, Design 2, section 4) are done. Each requirement has an id, a priority (**M** must, **S** should, **C** could) and a state (**Gap** missing today, **Fix** exists but is wrong or unused, **New** a new idea, **Decision** waits for the owner). The findings table is Research 2, R10.1.

### 5.5.0 Starting points

- **Users:** early-stage entrepreneurs, one person to a small team, often freelancers working from home. English only.
- **Screens:** from a phone (320 px) to a wide monitor, in the tiers of the layout rules (Design 2, sections 4 and 23).
- **Accessibility:** WCAG 2.2 AA.
- **Principle:** keep the existing layout, style and structure; add content and logic; reuse existing components.
- **Activities** record dates, performers and resources. They carry no cost. **Performers** are founders or partners/suppliers.

### 5.5.0a The six functions of the app, and where the requirements sit

| App function | What exists today | Where this proposal adds |
|---|---|---|
| **1. Requests information** by text, choice, field, number, with help | Field types on all pages; help notes; limits on numbers | F2–F4, C1, C4, I4–I5 (more choices instead of free text) |
| **2. Stores and connects it** and creates further requests from it | Answers saved per organisation; cards link by id (resources, activities, offerings); generated cards (channel expenses, insurance) | C2, C11, C16 (links by id), I1 (Delivery Team shown on Delivery) |
| **3. Calculates, records, presents** (tables, diagrams, by time and category) | Demand, capacity, costs by nature, Funding Need, Break Even, forecast, Calendar, Inventory | C14 (spend by channel), I7, I8, A6, D4 Compare |
| **4. Proves and validates** | Completeness rules, open items, the Workbook's Review, capacity check, date checks, Stress Test, the Value Proposition's open items | A5, C9, E2 (Lender check), planOutcomes |
| **5. Helps** (instructions, resources, pre-filled data; Note and Calendar; messages, errors, reminders, limits; smart navigation) | InfoNote, Notepad, Calendar, Search, rails, arrows, Undo | A6, E4 (Glossary), C5 (proposals) |
| **6. Generates and exports Business Documents** | Business Plan, Canvas, Forecast; PDF and Markdown | E3 (One-Pager) |

Ordering of work: the **Tile System** first (built, but for 5.3), then the full clean-up and optimisation (V1); Batches D and E and the extraction **(owner decides)**.

### 5.5.2 App-wide requirements

| Id | Requirement | P | State | Stage |
|---|---|---|---|---|
| A3 | WCAG 2.2 AA is the acceptance level, tested in all four reading modes (light, sepia, dark, auto). | M | Gap | V1 |
| A4 | A setting read by one card lives on that card; the rates and limits read by several pages stay in Settings, which holds only the Organisation's data (Research 22, S7, 2026-12-07; owner, 2026-12-08; section 5.5.6). | S | Rule | rule |
| A5 | Completeness: each page names which answers are required, in one place, and the page status uses that list. Goals and targets are optional but nudged. | S | Gap | V1 |
| A8 | Example organisations and their tests are updated with every interface or requirement change. | M | Rule | rule |
| A9 | Documents in the project are Markdown; PDFs are exports only. | M | Rule | rule |
| T3 | The old non-tile layout under the `asTiles` early return in four editors is removed once no screen opens it (section 5.3). | S | Fix | V1 |

### 5.5.3 Business Section 1 · Foundation

#### 5.5.3.1 Customer Segment and Profile

| Id | Requirement | P | State | Stage |
|---|---|---|---|---|
| F2 | **Pain points** are defined once: a need that is unmet or costly today, in the profile's words. The profile's challenges feed them; they are a choice list from the profile, not a new free text. | S | Gap | V1 |
| F3 | Segment and profile fields that are used as **filters** elsewhere (channel fit, relationship type, offering) are choices, not free text. A table lists which field filters which (section 5). | S | New; partly built: the Segment and Profile ask choice questions (Questions 12 and 13), nothing yet filters by them | V1 |

#### 5.5.3.2 Competitor

| Id | Requirement | P | State | Stage |
|---|---|---|---|---|

#### 5.5.3.3 Value Proposition

F1 (needs by id), F6 (the draft from the ticked needs) and F7 (the open items) are built (Questions 15, sections 1 and 2).

#### 5.5.3.4 Offering

| Id | Requirement | P | State | Stage |
|---|---|---|---|---|
| F8 | Offering type is validated against the list. **Decision:** should it drive anything? Candidates: Product shows a materials group and stock; Service shows delivery hours; Hybrid both. | S | Decision | V1 (owner) |
| F9 | Each offering states how it is **bought**: one sale at a time, or every month. This is the single source, asked once; Delivery and Demand read it from there (today the Delivery card shows a mismatch note). | S | Fix | V1 |

### 5.5.4 Business Sections 2 and 3

#### 5.5.4.1 Section 2 · Customer Engagement

**Channels, stages, actions**

| Id | Requirement | P | State | Stage |
|---|---|---|---|---|
| C1 | Channel fit uses the segment's choices (F3): a channel shows which segments and profiles it suits. | S | New | V1 |
| C2 | A channel action has a **result** (a stage goal) as a choice and a link to the approach text, so the approach row can list its actions (the promise in the help text). | S | Fix | V1 |
| C3 | Removing a channel or category lists the expense cards it created and asks: keep (becomes an ordinary card), or remove. | M | Fix | Beta |

**Relationship types.** Each type is defined by the same short set of fields, so the types differ by data, not only by label:

| Field | Meaning |
|---|---|
| Purpose | Why the organisation keeps this relationship (acquisition, retention, upselling). |
| Touch level | Self-serve, assisted, personal. |
| Who delivers | Founder, partner, nobody (automated). |
| Typical channels | Channel categories where it usually happens. |
| Cost driver | Time per client, tool subscription, per-seat fee, none. |
| Fit | Segments and offering types it suits (from F3, F8). |

| Id | Requirement | P | State | Stage |
|---|---|---|---|---|
| C4 | The five types get these fields as a fixed definition; the user chooses a type and the page shows its definition. | M | Gap | Beta |
| C6 | One offering can have a **complementary** second type for another motive (for example self-service to acquire, personal assistance to keep). | S | Gap | V1 |

**Goals**

| Id | Requirement | P | State | Stage |
|---|---|---|---|---|
| C7 | A ticked goal (Get, Keep, Grow) may carry an optional **target**: number, unit, period. | S | Gap | V1 |
| C8 | Each goal links to the figure it affects: Get → funnel and expected sales; Keep → cancel per month; Grow → repeat purchases. The page shows that figure beside the goal. | S | Gap | V1 |

**Expenses created through channels**

| Id | Requirement | P | State | Stage |
|---|---|---|---|---|
| C11 | Templates are matched by an **id**, not by the card's name, so renaming a card does not break the template or the fee lookup. | M | Fix | Beta |
| C12 | A template sets its **cost option** where its group has options (T4, T9, T10, T12), so a new card is not left without one. | S | Fix | V1 |
| C13 | T7 "Travel and van hire": move to the Vehicles category, or split into trips and van hire. **Decision.** | S | Decision | V1 (owner) |
| C14 | A channel shows its **monthly spend**, the demand it brings (`demand.channelIds`, finally read), and a rough **cost per customer**. Sustainability lists spend against expected sales by channel. | S | Gap | V1 |
| C16 | Channel fees (commission, fixed fee, chargeback) sit on the channel or subchannel and are found by channel id. | S | Fix | V1 |

#### 5.5.4.2 Section 3 · Infrastructure & Capability

The Delivery card as built is described in the Infrastructure & Capability specification (03-specifications/03-business-system/04-infrastructure-and-capability.md, section 7).

| Id | Requirement | P | State | Stage |
|---|---|---|---|---|
| I1 | The Delivery card **is linked to the Delivery Team cards** of the offering (the link already exists as the card's required offering link, but the Delivery card does not read it): it lists them with their cost and unit, together with linked logistics suppliers. | M | Gap | Beta |
| I2 | **Decided: Delivery Teams are connected to the Delivery cards.** My reading of "connected", to be corrected if wrong: each Delivery Team card linked to an offering appears on that offering's Delivery card as a person row, like a linked partner, with hours per unit (or per client) that count as external hours beside the founders' capacity. The card keeps its cost. | M | Decided | Beta |
| I4 | **Working hours**: hours per week stays; add optional **working days** and leave allowance; the week-to-month rule (52/12) is stated on the card. | S | Gap | V1 |
| I6 | Legal form carries a **kind** (sole trader, company, partnership) used by the drawings and registry rules, instead of reading the label text. | M | Fix | Beta |
| I7 | Inventory gets an **Offering** column and filter; missing prices are counted on the tile. | S | Gap | V1 |

### 5.5.5 Which information can link or filter (proposal)

| From | Can filter or pre-fill | Kind |
|---|---|---|
| Segment touch preference (F4, Guide 2) | Relationship type, channel categories | Proposal, user decides |
| Profile needs (by id) | Offering addressed needs, value proposition | Link |
| Profile pain points (F2) | Offering emphasis, approach text | Link |
| Offering type (F8) | Delivery fields, resource groups | **Decision** |
| Offering "bought" (F9) | Delivery mode, Demand model | Link, single source |
| Relationship type definition (C4) | Typical channels, who delivers, cost driver | Fixed definition |
| Channel category | Expense templates | Exists |
| Goal Get / Keep / Grow | Funnel, cancel per month, repeat purchases | Link (C8) |

### 5.5.6 Settings: where each setting lives (closed 2026-12-07)

The rule (A4, Research 22 S7): a setting read by one card lives on that card; a rate or limit read by several pages stays in Settings, where it changes rarely and applies across the app (Apple, Human Interface Guidelines, Settings: "general, infrequently changed settings"). Settings hold only the Organisation's data, never generic choices, and are not on the Organisations screen (owner, 2026-12-08).

| Setting | Read by | Where it lives |
|---|---|---|
| Income tax basis and rate | The plan | The Financial plan's own settings (the duplicate global rate removed, `moveGlobalIncomeTax`) |
| VAT/GST basis | Every amount | Registered or not on the Legal Entity; amounts including or excluding it in Settings' Financial plan |
| Opening Date, Plan Start, Plan Length | The stages, the plan, the Strategy | The Opening Date on the Organisation tile; the Plan Start worked out; the Plan Length in Settings |
| Contingency rates, reserve months | The Funding Need, the Funding Request | Settings (Reserve) |
| Employer on-cost rate; key-person or health cover | Every person's cost | Settings (Pay & tax) for the rate; the key-person or health card's own price for the cover (owner, 2026-12-14) |
| Capitalisation limit, useful life, amortisation | Every asset card | Settings (Assets); a card may set its own years |
| Royalty, affiliate, agent rates | Every card with that option | Settings (Royalties & commissions); a card may set its own rate |
| Channel Fee Table | Every channel and payment card | Settings (Channel Fee Table), a row by name |
| Appearance | The person, on this device | The Menu |
| Date presentation, week start | The person, on this device | The Calendar's funnel |
| Your name | The person, on this device | The Organisations screen |
| Focus | The person, on this device | The Menu |

### 5.5.7 What the business pages could create on the Strategy page

Moved to Guide 2, section 9, on 2026-11-27 (after Version 1). The Current Situation text the pages already write stays as it is.

## 5.6 Clean-up, optimisation and library: what is left

The plans of 2026-10-14 for the clean-up round, the library automation and its sizes are in `../archive/plans/2026-10-14-cleanup-and-library-plans.md` (sections 5.6, 5.11, 5.12, 5.13 and 5.14 there; code comments and scripts cite them by those numbers). Built: the rulebook reconciled; the layout check's probe corrected and its baseline rewritten; the CSS clean-up (dead rules, tokens gathered, the big sheets split into folders); the token source and generator (`npm run tokens`); the style lint with a baseline (`npm run lint:styles`) and the CSS lints (`npm run lint:css`); the library with its contracts, gallery and runner (`npm run library`); the generated documents; the shared components. **Left (V1):**

- **The sync between the app and the tables (step 7 of `docs/08-design/06-library-system.md`, not built; moved here from section 6 of that document):**

  **How a change in the app reaches the table (step 7; not built).** A sync reads the app, compares what it finds with the table, and for every difference updates the table and writes the app structure log entry. It runs on demand for the whole app, and in watch mode during development: when a file in src changes and the dev server reloads, the sync re-reads the pages that file affects and updates the table within seconds. That is the "real time".

  **How the three cases are told apart (the same step).** For every asset the sync finds in the app, it looks the asset up in the library. Found: case 1 or 2 (the library log has, or gets, its entry with where it is placed). Not found: case 3 (app structure log only, marked not in the library, and listed as a drift).

  **What the sync reads (recommendation for step 7; the owner may change it).** The running app: what the user sees, exact, and it needs the dev server running. A check of the source finds a component or class name that is in the app and not in the library. Reading only the source is faster, but the cards are separate builders today, so it cannot yet tell fields from components.

  **Later.** Once an asset has replaced the old one (phase 3), the app is built from the library for that asset, and the sync then finds the asset where the library put it.

- The values of old 5.14 that are not on a step (gaps of 10, 14, 18, 20px and others; corners of 1, 2, 3, 7, 10, 12px; three window and container boundaries drawn twice) wait for the owner: each joins a step, becomes a step, or stays a literal in the lint's baseline.
- The library: asset by asset, each with its contract, gallery entry and page code changed to use it (step 5), the style-reading tests converted as each asset gets its contract, then the page check last (step 6) with its baseline rewritten; the sync (`06-library-system.md`, step 7).
- Optimisation, measured before and after: load (`Conversation`, `Landing` and the registry chunks; the two examples already load on demand; every editor is in one chunk), run (the biggest editors re-render on every key: profile first, memoise only where the profile shows it), code (files over 2,000 lines such as `FinancialModel.ts`, `AnswerBusinessCapability.ts` and `Conversation.tsx`; duplicated helpers; the non-tile paths under `asTiles` in four editors (5.3); the Operations and social-media branches in `Conversation`). The old figures (a bundle of 662 KB, 1.07 MB of CSS, 1,355 tests) are of 2026-10-14 and must be measured again. Bundle-size limits have no official value: the limit is a choice to make after the first measurement. Target for interaction: "good" Interaction to Next Paint is 200 ms or less (web.dev).
- **What is left of the review of 2026-11-21** (`../14-archive/archive.md`, archived 2026-11-27; its ids): R1, the 37 merged branches deleted and GitHub's "Automatically delete head branches" turned on (the owner said yes; waits for the PC); S2, the editors split by page with `lazy()` (only before a hosted web version) **(owner decides)**; S4, the `!important` rules brought down one sheet at a time; C1, the ten files over 1,200 lines split by topic, one per pull request; C2, the old non-tile layout under `asTiles` (5.3); C4, the tool majors (Vite 8, Vitest 5, TypeScript 7, `@vitejs/plugin-react` 6, `jsdom` 31) on their own branch, and the two Tauri packages; L1, the wide check's findings fixed by rule at the shared component, the 24 px target first; L3, the wide check made to find the same things twice, then its baseline rewritten; D1, the layout rules (Design 2) split by subject.


## 5.7 Extraction into the new app: what the audit found

Stage **(owner decides)**.

- **No Foundation folder exists.** Systems 01–24 are rows in `src/data/systems.ts`; the interview code is shared and the business editors are wired in as answer types. The cut is by feature, not by folder. Foundation-only Markdown content (Systems 01 to 04: Answer, Questions and Help files) is about 10 KB of 131 KB.
- **To keep** (shared parts): reading mode (`ThemeService`, colours), focus mode, notes (Notepad), calendar, search, review, undo, help notes, export and documents, preferences, storage behind its interface.
- **To leave behind:** Systems 05–24 content and menu rows, `CapabilityGenerator`, the operations and social-media branches in `Conversation`, and any editor only they use (Process Library, Operational Log, Roles & Responsibilities).
- **Not to leave behind:** Financial Foundation, Sustainability and the financial model. They are the Business System's Sections 4 and 5, drawn on its page Financials. (The raw audit listed them as "likely other systems"; that is wrong.)
- **Desktop-only code:** one import (`@tauri-apps/plugin-opener` in `InfoNote`, with a web fallback already in place), plus the Tauri folder and two port settings in the build file. A web build is straightforward.
- **Storage:** the Organisations are kept in this device's IndexedDB, behind one store interface (`IndexedDbStorage.ts`, `LocalOrganizationStore.ts`); the theme, the notes and the preferences stay in local storage. A server store fits behind the same interface. The two example organisations alone are about 600 KB.
- **Calendar: decided, it exists in the new app.** The earlier Foundation App Plan listed it as staying behind. It reads card dates, so it depends on the card engine and travels with it; its sources (card dates, Operational Log, schedules) are kept.
- **Decision (owner, 2026-11-27 17:32 UTC+2: "Go with B"):** the Beta and Version 1 are the **Foundation edition** of this one app, not a second folder: the build with `VITE_EDITION=foundation` shows the Foundation capability alone (Systems 1 to 4) and hides the others on every list, count and search; the data keeps every System's answers, so an Organisation made in the full app loses nothing. Where the edition shows one capability, an Organisation opens straight on its page, without the Capabilities page or the capabilities' rail and arrows, and Back returns to the Organisations (owner, 2026-11-27 18:22 UTC+2). The full app (`npm run dev`, `npm run tauri dev`) keeps every capability. A split of this repository into `apps/foundation` and shared parts (AI 5, the folder plan) may follow after the Beta **(owner decides)**.
- **X1, extraction readiness** (should, new): the shared parts (reading mode, notes, calendar, search, review, undo, help, export, preferences) import nothing from Systems 05 to 24; the operations and social-media branches in `Conversation` are removed; storage stays behind the store interface; the desktop opener is the only Tauri import.
- **X2** (should, new): the examples are optional in the new app (they already load on demand: `ExampleOrganizations.ts`).


## 5.8 Open decisions

Decided and therefore not open: Delivery Teams are connected to the Delivery cards; the Calendar exists in the new app; the Master Tile definition; the Inventory tile is a help tile; WCAG 2.2 AA; English only (2026-10-14); the minimum width 320 px, the phone (2026-11-22). Each open decision below is V1.

Still open (the requirement ids are those of 5.5):

1. What exactly the Delivery Team connection does to the numbers (I2). Proposed reading: each linked Delivery Team card appears on the offering's Delivery card as a person row, like a linked partner, with hours that count as external hours beside the founders' capacity; the card keeps its cost.
2. Does the Offering type drive anything (F8)?
3. T7 "Travel and van hire": move to Vehicles, or split into trips and van hire (C13)?
4. Which relationship-type definition (the six fields, C4) is accepted, and who writes it?
5. Is a rough cost per customer by channel wanted at this stage (C14)?
6. (Closed: the 768 px floor went with the 320 px minimum width of 2026-11-22.)
7. Is the new app still a web app with accounts (as in the Foundation App Plan), and does it keep the Examples (5.7, X2)? **(owner decides)**, with the extraction. Where it runs is decided (section 5.15), and its form: the Foundation edition of this app (5.7); the accounts and the Examples stay open.

## 5.9 Known open findings

The confirmed problems that a diagnostic found and no turn has fixed (it was `docs/ai/outstanding-findings.md` until 2026-11-21).

- A diagnostic appends an entry here when it confirms a real problem and is not authorised to fix it in the same turn.
- An entry is removed (not marked done) once the problem is fixed and re-verified, and the log records it: this list holds what is still true.
- Before a new diagnostic scan, check here for anything already confirmed in the same area: re-verify it if the files changed since, confirm or correct the entry, and never add a second one beside it.
- The form of an entry: `### <short title>`, then Found by: `<skill>` · Confirmed: `<what was verified independently, not only what a scan reported>` · Fix: `<the correct fix, if known>`.

**Open today:**

### New Zealand's asset lives from Inland Revenue

Found by: the asset lives by country (2026-12-28, `UsefulLifeReferences.ts`) · Confirmed: 2026-12-28, Inland Revenue's General depreciation rates (IR265) and its rate finder were not reachable from the cloud environment · Fix: read IR265's estimated useful lives for the same items, add a New Zealand table beside the ATO's and the IRS's, and drop New Zealand from the guide sentences.

### Seven "Based on:" works with no accepted page

Found by: the references check of Interface 9 s8 (`src/framework/engine/Sources.test.ts`, `UNCITED`) · Confirmed: 2026-12-15, by a search for each work on an accepted domain (Sources.ts, the accepted-sources rule): none found for Nielsen Norman Group (tone of voice, BA6), Unbounce 2024 (landing-page enquiries), HubSpot 2024 (sales win rate), LinkedIn (seniority levels), Totaljobs (hiring time), Littledata 2026 (online shop conversion) and Choo 2016 (the 85% ceiling); each line keeps its words and draws no citation link, the last three beside a cited reference · Fix: replace each with an accepted source that states the same figure or list, or drop the figure; then remove it from `UNCITED`.

## 5.10 What stayed in the project, and why

- `src/data/examples/`: the one copy of the two examples (the app reads it). `UPDATE_EXAMPLES=1 npx vitest run src/services/examples.test.ts` writes both from the app's own readers; the drift and review tests fail when an example is behind the interface.

## 5.11 Open from the documents review (2026-10-29)

For the owner to decide, or work not done: V1. Each item leaves this list when done and the log records it.

**Pop-ups and tooltips (Interface 6, 25)**
- P2's panels are 260px wide today for the calendar and the colour card; a menu is as wide as its longest line. One width for every P2 panel would be simpler: say if wanted.
- A P4 tip is not announced to a screen reader except by the control's own label; the label already says it.

**Free texts (Interface 2, 17)**
- The character limits (60, 200, 600, 1000) and one component for each free-text category are not built.
- The tile text is decided at 8 rows by default; Interface 1 shows 6 today.

**Library (Design 6, 10, 11, 12)**
- Step 7 of the library plan (the sync of the app to the tables, with a watch mode) is not built.
- The hand-written rows of Design 11 (L0653 to L0659) and Design 12 (A0029 to A0034) hold facts the log does not (tipWords, aria-pressed, label-arrow.css, MultiPicker).

**The design record (Foundation 1, Research 1 and 2)**
- Part F of Foundation 1 is Foundation 2; its repeated template for each card could be reduced, but the catalogue tool reads its table shapes.
- Research 1, 2.7 (the source register, about 100 KB) could become its own document; other documents cite its ids.
- The Part G "Key flag" idea and the Part E "Both" place are in no code and no longer in Foundation 1: formally dropped? (They stay in Research 2 R2.)

**The questionnaire (Questions 1, 28, 29)**
- 25 ids are listed as withdrawn or merged, but 91 minus 67 is 24: the 91 or one id is wrong (Questions 2, Appendix B).
- I6 is counted as a check while 8.2 withdraws it, and I7 is counted as a driver while described as merged into I7c. Without I6 the count is 20 checks and 66 questions.
- The customers' industry list (G15, P24): 5.7 says the 18 plain industries are retired, but 6.3, 27 section 5 and 29 still use them. Marked [D] in Questions 2.
- Questions 2 is about 180 KB (sections 6 to 15 remain after section 5 became Research 3); Questions 7, 8, 12 and 13 are the tile documents taken out of it (Questions 1, section 11).

**Added by the review of the docs folder (2026-10-29)**
- `docs/08-design/02-layout-rules.md`: section 8 says a dropdown list is exactly the width of its cell, section 10 says it is as wide as its longest option; the tile title in section 8 (a multi-line title) disagrees with `.section-tile-title` (nowrap, ellipsis).
- Section 6 of `02-layout-rules.md` (Interactions) holds rows that Interface 4 lacks (a parent's status line, a child's name, the Add button, a text holder): move them into Interface 4, then keep one text.

**Left by the first-version build of the Organisation and Positioning tiles (2026-10-29)**
- The Review's checks of the legal ages (Questions 4, section 6; the age terms themselves are asked by the Segment, Questions 12) and anything in Business 1 that reads the buyer's category, the relationship or the purpose (the user's own Profile, Questions 13) are not built.
- The Country question lists the six and Other: a saved organisation of another country opens as Other with its country chosen. The legal-form wording and documents that follow the country's form (capital, the "limited company" phrase) still follow the profile of that country where the app has one.
- The routing of the outcome for the user into the second Profile (P9, P17) is a future feature (Guide 2, section 8.2, item 13).
- The Canadian classification file (`src/data/classifications/ca-naics-2022.json`) has 694 industries and 923 Canadian industries; Statistics Canada publishes 695 and 922. Check it against the official structure file (Research 3, 5.7).
- The card scan `tools/catalogue/scans/quillfield-1920-light.json` is not written by any script of the repository; it still names page 2 "2. Organisation" (two rows of Records 4, twelve of Design 8). A script for it is not built.

## 5.12 Planned connections between answers (not built)

The questions documents mark each answer that a later page is meant to read, and does not yet, with "*Read by (not built yet):*" under the question. They stay in the question's own section (one owner per fact); this is where they are counted, by the feature that would read them. Stage: V1, but where a row says otherwise. Map of the later pages: [what each later page reads](../03-specifications/03-business-system/README.md).

| Feature that would read them | Where the planned reads are |
|---|---|
| **The Review** (a note where answers do not fit each other: ages, gender mix, devices, delivery cost, Offering stage, the competitor's reach) | Questions 12 (Segment), 13 (Profile), 14 (Competitor), 15 (Value Proposition, the same open items) and 16 (Offering): most of their "not built yet" reads |
| **The Value Proposition draft** (the purpose, the competitor's "stands out for") | Questions 8 (Positioning), 13 and 14 |
| **Customer Engagement and the customer journey** (the tender row for a public body, the times to reach them, the Journey Stages, the Evaluation stage's actions) | Questions 12, 14 and 16 |
| **The SWOT, the documents and the exports** (a competitor's ratings as strengths, weaknesses, threats and opportunities) | Questions 14 |
| **The Profiles** (the end user's Profile from the Segment, the proposed Profiles by age term, A6 when it is built) | Questions 12 and 13 |
| **The industry pack's examples** and the Segment's first customer question | Questions 7 (Organisation) and 13 |
| **The Brand System's voice and the Positioning notes** (display only) | Questions 9 (Purpose & Beliefs) |
| **The Business Plan's risks and operations text** | Questions 19 (Capacity & Delivery, section 4.2) |
| **Competitor emphasis** (a thought for after Version 1, Guide 2, section 8.3, thought 2) | Questions 12 |

**Answers nothing reads, not even in a plan:** three questions of Questions 12 say "*Read by (not built yet):* Nothing yet": "Why are your customers not working?" (twice) and "How big are their clients' organisations?". For the owner: name a reader, or keep them as context the documents show.

## 5.13 Work whose design lives in another document

Each line points to the one place its design lives; the item leaves this list when the log records it built. Every idea for after Version 1 is Guide 2.

| What | Where its design lives | State | Stage |
|---|---|---|---|
| The Financials still to build (Offering Economics card, RV1, O19, K15 as a record, FN1, nested sub tiles, the Cash Timeline) | [Questions 20](../05-questions/20-financials-and-inventory.md), sections 1 and 14, and section 5.3 above | Not built | Beta |
| The Beta questionnaire for the app's first founders | [Research 8](../07-research/08-beta-questionnaire.md) | Built and live (an earlier list); the 27 questions of Research 8 wait for the owner's approval to replace it | Beta |
| The open points of the first version, and the research still to do | [Questions 4](../05-questions/04-specs-and-limitations.md), sections 9 and 12 | Open | V1 |
| Delivery and capacity additions not yet on the cards | [Research 7](../07-research/07-delivery-and-capacity-research.md) and [Questions 19](../05-questions/19-capacity-and-delivery.md) (its status names the built parts) | Built in part | V1 **(owner decides)** |
| The Strategy's Current Situation lines (the market, the competition, the capacity check) | [Questions 21](../05-questions/21-strategy.md), section 10 (from section 2.3) | Not built | V1 |
| The phases of the questionnaire still open (Direction, Ambassador, the Journey rebuild, Initiatives and Activities) | [Questions 1](../05-questions/01-questionnaire-plan.md), section 10 | Built in part | V1 **(owner decides)** |
| The free-text character limits and one component per category | [Interface 2](../06-interface/02-free-text-categories.md) | Proposal | V1 |
| The help texts' structure beyond the size budget | [Interface 9](../06-interface/09-help-texts-guide.md) | Built in part | V1 |
| The library's sync of the app to the tables (step 7) | [Design 6](../08-design/06-library-system.md), section 7, and section 5.6 above | Not built | V1 **(owner decides)** |

## 5.14 The phone in landscape (decided 2026-11-27, built 2026-11-27)

The owner's decisions of 2026-11-27 (01:48 to 04:31 UTC+2) for a phone turned to landscape (844 x 390, an iPhone with its safe areas: 47px at each side, 21px at the foot), worked out on mock-ups (the project's Library: `phone-landscape-2x4`, `five-titles-12px`, `sideways-A-next-tile`, `segments-case1` to `segments-case3`, `segment-name-moving`, `next-segment-button-measured`, all 2026-11-27). Stage: Beta. When it is built, its rules move to Design 2, section 23 ("A phone in landscape"), and this section goes.

- **No footer band.** The page rail stands at the right side, upright: "▲", the bullets, "▼" (NavArrow `vertical`); pressing an arrow or a bullet moves between the pages (01:51, 03:15).
- **The tiles:** a page's master tiles in 2 rows of 4, two chapters side by side; no chapter frames, a hairline (the ink at 40%) between the chapters (02:09). Tile 138px, set by the height: 390 - 56 header - 21 home bar - 12 - 12 = 289, two rows and one 12px gap; 1px is left. No room is kept for a tile to grow: a phone has no hover (03:04).
- **Tile titles: 12px**, 10px at each side (02:52: "Perfect the 12 px is done!"). Every Foundation master tile title stays whole, nothing is renamed. At 14px three cut a word (Communication & Voice, Registrations & Expenses, Organisation). The smallest text on a phone is 11px (Apple's 11pt, Material's 11sp).
- **The header:** 56px; 12px between its items (04:20). The page's symbol and title start at the first tile column's left edge (03:56). A line in the header stands over the tiles' hairline: the page title at its left, the open Segment's name at its right, with no arrows (03:34); with two Segments or more the label arrow follows the name and drops the Segments' list, as on a wider window (owner, 2026-11-27). The saved tick stays, before the buttons (04:31). The buttons keep the side margin: the first button's right edge on the tiles' right edge would put the last 14px into the 47px safe area (811 against 797px), so they stay at the margin (04:03).
- **A long Segment name** (the user names it) slides left now and then, its front hiding behind the line (04:14). To settle with the owner: slide once when the Segment opens and when pressed, and stay still under "reduce motion" (WCAG 2.2.2).
- **Back** leaves the header and stands at the bottom left, its foot level with the foot of the last row of tiles, its left edge under the logo's (03:25, 03:39).
- **The eighth place** (beside Sales Forecast on Foundation & Engagement): the square "+ Add Segment" tile, as on a wider window (Design 2, section 9, "Add Card"). Owner, 2026-11-27 ("Now, what I did on the segment, apply it for the mobile"): this replaces the decisions of 03:39 to 04:31 (the wide "+ Add Segment" button, the other Segment's flat tile for two Segments, the SEGMENTS card with "1 of 3" for three or more). The Segments are chosen with the label arrow after the Segment's name, which drops their list (Design 2, section 6, "The label arrow"); there is no Segments rail on any window; the name is written in the Segment Description's name cell.
- **Built (2026-11-27, phone round 4):** chapters side by side as 2 x 2s, the side set by the height; the page rail upright at the right; Back at the bottom left; no footer band; 12px tile titles; the Segment's name beside the page title in the header; Add Segment in the eighth place. Not built: the long Segment name's slide (it ends in "…"), the title's left edge on the first tile column on pages without Segments. The Inventory and Completed row stands under the chapters until the owner places it.
- **To settle with the owner:** the other pages' eighth place and the dialogs in landscape; the upright phone's Back (option 3 of 01:54, a light row under the header) and its bullets (the owner's three rules of 01:38: a set space inside the page's border, spread evenly, a least gap to the arrows).
- **Research behind it:** Apple's HIG and Material 3 type sizes and margins, safe areas, page dots in other apps: `phone-text-sizes-research-2026-11-27.md` in the project's Library.

## 5.15 The app on every system (decided 2026-11-27, the web app built)

The owner's decisions of 2026-11-27: every way a founder can get the app (14:35 UTC+2, "All!": the installable web app, the store apps, the desktop app); the order the web app, then Android, last the iPhone, with the work that serves several systems done once (15:00 UTC+2). What each system requires is Research 9; every requirement, grouped, and the work in batches 0 to 9 is the proposal `../13-proposals/apps-on-every-system.md`. Stage (owner, 2026-11-27 19:41 and 20:16 UTC+2): the Beta and V1 are the same app in the same places, the web (installable, the iPhone through Safari's Add to Home Screen), Google Play and the Microsoft Store; V1 is the Beta with the feedback's changes and the questionnaire's lock off. No Apple purchase before income: the Apple work that needs no Mac (the iPhone icons and launch screen) is done; the Tauri phone app, the App Store and the signed desktop installers wait until after V1, when needed. Added batches: 3b, protection (Research 10: LICENSE built; Terms of Use and the in-app copyright line), and 4a, the Beta questionnaire with the download lock (every question required; offline filling, one online send; Organisation Export stays open; sealed `.tiles` export files). Estimate of 2026-11-27: about 5 to 6 weeks of work to open the Beta, Google Play about 3 weeks after (its 14-day closed test with the first founders, then review). The owner's six answers of batch 0 (the proposal, section 7) come first.

- **Batch 0, the owner's answers** (2026-11-27 17:03 UTC+2): the host is his own website's (Cloudflare Pages, next to northstardust.studio, at app.northstardust.studio); Android first as the packaged web app; personal developer accounts; the Microsoft Store, yes; the store name "Tiles by North Stardust"; no Mac or iPhone yet, so the App Store waits and the iPhone uses the Home Screen app.
- **The host** (batch 3): the Cloudflare Pages project `tiles` builds `main` on every merge (`npm run build`, output `dist`, `NODE_VERSION` 22, `VITE_EDITION` foundation); live at app.northstardust.studio since 2026-11-27 (tiles-4lg.pages.dev); its security headers and caching in `public/_headers` (the same style as the website's). The privacy page is live on the website, linked from the app (`PRIVACY_URL` in `src/services/TermsService.ts`).
- **Built:** batch 2, the web package (installable app, offline files, update notice, install hint: `src/services/AppInstallService.ts`, 2026-11-27); batch 3, the host; 3b, the LICENSE and the Terms; 4a, the Beta questionnaire with its lock (`functions/api/beta.js`, Cloudflare Turnstile, live 2026-11-28); the store text (G5.3, Marketing 2). Still to do: batches 4 (the rest of the store kit) to 9.
- **Testing on the owner's phone** (built): `npm run dev:network`, then `http://<the PC's address>:1420` on the phone, on the same Wi-Fi set to Private.


## 5.16 For the owner: reminders

The steps only the owner can take, kept here until done (owner, 2026-11-27 21:51 UTC+2: "Regarding the 2 steps sign in, remind me for later. Add a section at the end of the to do document"). Remove an item when it is done and record it in the log.

- **Two-step sign-in** on the accounts that hold the app, its site and its code (Research 10, section 4, layer 3), each about 5 minutes with the phone:
  - **GitHub:** Settings › Password and authentication › Enable two-factor authentication (or add a passkey); then the repository's Settings › Code security: secret scanning and Dependabot alerts on.
  - **Cloudflare:** My Profile › Authentication › Two-Factor Authentication.
  - **Google (the Gmail address of the stores and the contact):** myaccount.google.com › Security › 2-Step Verification.
  - Later, the store accounts as they are opened: Google Play Console, the Microsoft Store (Partner Center).
- **Cloudflare, for the Beta questionnaire** (Research 8, section 8.4): the D1 database `tiles-beta` (EU), the Turnstile widget for app.northstardust.studio, the binding `BETA_DB`, and `VITE_BETA` = `on`: the four steps are in Research 8, section 8.4 (the receiver is built). The Turnstile secret `TURNSTILE_SECRET` and its site key `VITE_TURNSTILE_SITE_KEY` are set together (Research 8, 8.4, step 3).
- **Cloudflare previews behind a login** (Research 10): Workers & Pages › tiles › Settings › General › Enable access policy.
- **Store accounts** when the store batches start: Google Play Console ($25 once, a personal account) and the Microsoft Store developer account (free).
- **A lawyer's reading** of the Terms of Use before Version 1 (Research 11).
- **How long to keep the Beta questionnaire's answers** (owner, 2026-11-27 23:42 UTC+2: "Place it in the last section of the to do document"): the privacy policy draft (the website, branch `draft/privacy-beta-questionnaire`, not published) says until 24 months after the Beta ends; the owner chooses the period before the draft is published.
- **When the Beta is ready: the screenshots** for the stores and the website (Research 16, M3; owner, 2026-12-01 04:00 UTC+2: "Remind me for later, when the beta is ready: M3").
- **The repository's visibility:** public by the owner's choice (2026-11-27); private when he decides (Research 10, section 5).
- **Simpler wording for the Delivery card** (proposed in phone round 11, Records 1, 2026-11-29; owner, 2026-11-29 21:11 UTC+2: "leave it for now, but place this change, to the last section, of the to do document"): "Working Hours per Unit, by person" to "Hours each person works on one unit"; "Calendar Time (weeks)" to "Weeks from start to finish"; "Which one?" to "Which item?"; "How many units can it hold at once?" to "Units it can take at once". The codes stay (Questions 19); the owner says when to apply it.
- **The time and cost plan's items left out for now** (the merged plan of 2026-12-16, https://claude.ai/artifact/37WJKis87wPdUv252tPz3d; owner, 2026-12-17 04:09 UTC+2: "Place them there to remember"). Each adds an input or a line, so none is built before the owner's word:
  1. **Held For** on an equipment row of the Delivery card: hours or days as well as weeks (a kiln booked for 8 hours) (K2).
  2. **Open Hours a Month** on an Equipment card, for one machine shared by several Offerings (K3).
  3. **Room for More Sales:** how many more sales the people and equipment could take (K6).
  4. **When a Month Is Short:** the options for a busy month past its capacity, made ahead, extra hours or a partner (K10).
  5. **Cash cycle:** the days between paying for materials and being paid by customers (W1).
  6. **Lower and higher sales:** the Plan's figures at about 25% fewer and 25% more sales (W3).
