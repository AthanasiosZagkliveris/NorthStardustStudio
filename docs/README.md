# The documents of NorthStardustStudio

Status: **index**, written 2026-12-26. One line per document: where it is, what kind it is, what it holds, when it last changed (the date of its last commit).

## How the documents are kept

- **A change is written in the log** (`09-records/01-log.md`), newest row on top, and nowhere else. The other documents **describe the present**: each says what is true now, under a dated heading, the newest on top, with its own status line (kind and date) under the title.
- **Kinds**: each document has one kind, given in its status line and in the tables below; the fourteen kinds and what each means are in [standard.md](standard.md), section 2.
- **The standard**: every document follows [standard.md](standard.md) (numbering, the head, the kinds, how a document is written); `npm run docs:standard` checks it, and each chapter folder has a README written from the same data.
- **Where the code and a document disagree, the latest dated decision wins** ([standard.md](standard.md), section 3); names of files and functions follow the code. The checks that keep them honest: `npm run docs:check` (generated sections), `npm run tables:check`, `npm run library:check`, and the document-reference test (five documents name only properties, classes and files the code has).
- **This index is written by `npm run docs:index`** (the lists are in `tools/scripts/docs/write-index.mjs`; a new document is added there). Do not edit it by hand.
- **Who reads what**: an assistant starts with `11-ai/README.md`; the owner starts with `01-app/01-contents.md` (the map), `09-records/02-to-do-list.md` (the to-do list), `02-guide/03-future-features.md` (the ideas for after Version 1) and `09-records/01-log.md` (what changed).

## Contents

1. [The standard of the documents](#1-the-standard-of-the-documents)
2. [The app](#2-the-app-01-app)
3. [The user guide](#3-the-user-guide-02-guide)
4. [The specifications](#4-the-specifications-03-specifications)
5. [The design of the Foundation (`04-foundation/`, Foundation 1 and 2)](#5-the-design-of-the-foundation-04-foundation-foundation-1-and-2)
6. [The questions (`05-questions/`, Questions 1 to 21)](#6-the-questions-05-questions-questions-1-to-21)
7. [The interface (`06-interface/`, Interface 1 to 11)](#7-the-interface-06-interface-interface-1-to-11)
8. [The research and the sources (`07-research/`, Research 1 to 27)](#8-the-research-and-the-sources-07-research-research-1-to-27)
9. [The design system (`08-design/`, Design 1 to 12)](#9-the-design-system-08-design-design-1-to-12)
10. [The records (`09-records/`, Records 1 to 4)](#10-the-records-09-records-records-1-to-4)
11. [The tests](#11-the-tests-10-testing)
12. [Rules for the assistant](#12-rules-for-the-assistant-11-ai)
13. [The marketing](#13-the-marketing-12-marketing)
14. [The proposals](#14-the-proposals-13-proposals)
15. [The archive](#15-the-archive-14-archive)

The documents stand on fourteen numbered shelves, one folder each, in the order a reader needs them: the app and its guide, the specifications of its pages, the design (Foundation, Questions, Interface), the research, the library and the records, then the tests, the assistant's rules, the marketing, the proposals and the archive. Each shelf has its own sequence from 1, in the order the app shows things (the questions run Identity, Brand, Business, Strategy). A document is cited by its shelf's name and its number, "Questions 2" or "Design 4" (the shelf's number is left out); the number is in the file name and, on the design shelves (04 to 09), in the title. Until 2026-12-11 the shelves were `app/`, `guide/`, `specifications/`, `design/foundation/` to `design/records/`, `testing/`, `ai/`, `marketing/`, `proposals/` and `archive/`, with the design-system map at `design/README.md`. Until 2026-11-21 the documents had one sequence for all the folders (1 to 55); the old numbers are in the last table here, for reading older log rows, commits and PRs. The alphabetical index of the subjects is [index.md](index.md); the index of the places in the app is [01-app/02-index.md](01-app/02-index.md); the terms are in [01-app/03-glossary.md](01-app/03-glossary.md).

## 1. The standard of the documents

How the documents are numbered, headed and written.

| Document | Kind | What it holds | Updated |
|---|---|---|---|
| [standard.md](standard.md) | rules | The standard of the documents: where a document goes, how it is numbered, the head every document has, the kinds, how a document is written, and how to add one. | 2026-12-07 |

## 2. The app (`01-app/`)

How the app is entered, its Systems and pages, the places in it, and the terms.

| Document | Kind | What it holds | Updated |
|---|---|---|---|
| [01-app/01-contents.md](01-app/01-contents.md) | contents | The contents of the app: how it is entered, the Systems and pages, where the figures and dates come from, where things are in the code. | 2026-12-24 |
| [01-app/02-index.md](01-app/02-index.md) | index | An alphabetical index of the places in the app (pages, tiles, cards, the header): where each is, and which document describes it. | 2026-12-15 |
| [01-app/03-glossary.md](01-app/03-glossary.md) | reference | One line per term: the framework, the app, the business stage, positioning, buyer and user, the question ids, the documents. | 2026-12-24 |

## 3. The user guide (`02-guide/`)

How a founder uses the app, step by step, and an overview of the app, its specifications and its future features.

| Document | Kind | What it holds | Updated |
|---|---|---|---|
| [02-guide/01-user-guide.md](02-guide/01-user-guide.md) | playbook | The user guide: how a founder uses the app step by step: the Organisations screen, the Foundation with its Identity and Business Systems, and the tools (Workbook, Notes, Search, Settings, Focus, the reading modes, the Calendar). | 2026-12-22 |
| [02-guide/02-overview.md](02-guide/02-overview.md) | reference | The app: what it is, where its guide and specifications are, and how its answers connect. | 2026-12-14 |
| [02-guide/03-future-features.md](02-guide/03-future-features.md) | proposal | Every idea for after Version 1: an AI Assistant, Team working mode, Voice mode, more languages and countries, the other features ranked and scored, what the first version leaves out, the Business System ideas for later, and the other proposals kept for later. | 2026-12-20 |

## 4. The specifications (`03-specifications/`)

The pages of the four Systems (Identity, Brand, Business, Strategy), the Inventory, the Workbook and the Settings.

| Document | Kind | What it holds | Updated |
|---|---|---|---|
| [03-specifications/01-identity-system/01-definition.md](03-specifications/01-identity-system/01-definition.md) | current design | 1. Identity System, 1. Definition: the master tile with its four tiles (Organisation, Early Positioning, Mission, Vision), its layout, reactions and readers, and the extra information that is neither built nor a future feature. | 2026-12-23 |
| [03-specifications/02-brand-system/01-brand.md](03-specifications/02-brand-system/01-brand.md) | current design | 2. Brand System: the one page, its two chapters and their tiles, what each asks, reads and writes, and the rules it follows. | 2026-11-28 |
| [03-specifications/03-business-system/README.md](03-specifications/03-business-system/README.md) | index | The Business System: its five sections on three pages, the file, editor and data module of each, and what crosses between the pages. | 2026-12-23 |
| [03-specifications/03-business-system/01-foundation.md](03-specifications/03-business-system/01-foundation.md) | specification | Page 1, Foundation & Engagement, Section 1: the Foundation. | 2026-12-24 |
| [03-specifications/03-business-system/02-channels.md](03-specifications/03-business-system/02-channels.md) | specification | Page 1, Foundation & Engagement, Section 2, part 1: the channels. | 2026-12-24 |
| [03-specifications/03-business-system/03-customer-relationships.md](03-specifications/03-business-system/03-customer-relationships.md) | specification | Page 1, Foundation & Engagement, Section 2, part 2: customer relationships (section 18 holds a worked example and the column rules). | 2026-12-24 |
| [03-specifications/03-business-system/04-infrastructure-and-capability.md](03-specifications/03-business-system/04-infrastructure-and-capability.md) | specification | Page 2, Section 3: Infrastructure & Capability. | 2026-12-22 |
| [03-specifications/03-business-system/05-revenue-and-pricing.md](03-specifications/03-business-system/05-revenue-and-pricing.md) | specification | Section 4: Revenue & Pricing, drawn on the page Financials. | 2026-12-22 |
| [03-specifications/03-business-system/06-costs-funding-and-position.md](03-specifications/03-business-system/06-costs-funding-and-position.md) | specification | Section 5: Costs, Funding & Position, drawn on the page Financials. | 2026-12-22 |
| [03-specifications/05-inventory/README.md](03-specifications/05-inventory/README.md) | current design | The Inventory: the help tile of Infrastructure & Capability that holds every card of the page, as tiles or a table, under one funnel. | 2026-11-21 |
| [03-specifications/04-strategy-system/01-situation-and-direction.md](03-specifications/04-strategy-system/01-situation-and-direction.md) | current design | 4. Strategy System, Situation & Direction: the four Master Tiles, the cards of the Strategic Period, what the page reads and writes, and the rules it follows. | 2026-12-23 |
| [03-specifications/06-workbook/README.md](03-specifications/06-workbook/README.md) | current design | The Workbook: the page drawn as a dialog, and each of its sections: Business Documents, Financial Documents, Review, References and Glossary, Card Notes. | 2026-12-22 |
| [03-specifications/07-settings/README.md](03-specifications/07-settings/README.md) | specification | Settings: the Settings screen (how it is drawn and the rule each part follows), the reading mode (Appearance) and Focus, all three in the header's Menu. | 2026-12-23 |

## 5. The design of the Foundation (`04-foundation/`, Foundation 1 and 2)

The single description of the Foundation capability (1) and its Part F, the card structure (2), from which the structure tables and the catalogue record are generated.

| Document | Kind | What it holds | Updated |
|---|---|---|---|
| [04-foundation/01-current-design.md](04-foundation/01-current-design.md) | current design | The single description of what the Foundation capability is: what the app does, how it is organised, the interface elements, the cost model, the automatic rules, the help texts and the colour map. | 2026-12-23 |
| [04-foundation/02-card-structure.md](04-foundation/02-card-structure.md) | current design | Card structure: what the user can reach in each card, row by row, and why. The structure tables and the catalogue record are generated from it. | 2026-12-20 |

## 6. The questions (`05-questions/`, Questions 1 to 21)

How the questions work, then one document for each tile in the order the app shows them. **How they work:** 1 (the plan, the order of work and, in section 11, the form of a tile document), 2 (every question, the connections and the evidence), 3 (the flow), 4 (the first published version and what is left for later), 5 (every auto-filled answer), 6 (every question in one table with its permanent code, generated). **Identity System:** 7 (the Organisation), 8 (Positioning), 9 (Purpose & Beliefs), 10 (the legal starts). **Brand System:** 11 (the Ambassador). **Business System:** 12 (the Segment), 13 (the Profile), 14 (the Competitor), 15 (the Value Proposition), 16 (the Offering), 17 (Customer Engagement), 18 (channel fees and Sales Forecast), 19 (Capacity & Delivery), 20 (Financials and the Inventory). **Strategy System:** 21. **How to word them:** Interface 9 and, in Questions 2, sections 3 and 4.

| Document | Kind | What it holds | Updated |
|---|---|---|---|
| [05-questions/01-questionnaire-plan.md](05-questions/01-questionnaire-plan.md) | proposal | The questionnaire plan: the goal, the funnel, the one test (does an answer save the founder work?), the order of building and what was cut, the order of work for Questions 9, 11, 17, 20 and 21 (section 10), and the form of a tile document with where each tile stands (section 11). | 2026-11-28 |
| [05-questions/02-questionnaire-specification.md](05-questions/02-questionnaire-specification.md) | proposal | The questionnaire specification: every question, option and rule for the Identity, Segment, Profile, Competitor, Offering and Engagement cards, the connections and the evidence. | 2026-12-24 |
| [05-questions/03-question-guide.md](05-questions/03-question-guide.md) | proposal | The question guide: the flow of the questions as trees, the key branches and how a question earns its place. | 2026-11-28 |
| [05-questions/04-specs-and-limitations.md](05-questions/04-specs-and-limitations.md) | specification | The first published version (language, countries, legal forms, market structure, relationships, buyer and user, ages; it governs the other questionnaire documents, sections 1 to 9) and everything left for later (sections 10 to 15: other languages and countries, multi-sided, B2G, G2B, the detailed positioning data, age rules, research to do). | 2026-12-20 |
| [05-questions/05-auto-filled-answers.md](05-questions/05-auto-filled-answers.md) | reference | Auto-filled answers: every answer the app drafts, starts, offers or works out from an earlier one (about 120): the field, the kind, its sources, the code and the document that describes it. | 2026-12-24 |
| [05-questions/06-questions-register.md](05-questions/06-questions-register.md) | generated | The questions register: every question of the Foundation's cards by card and position, with its permanent code, saved id, control, limit, when it is asked, its start, options and "i", and the retired codes; generated from the code. | 2026-12-26 |
| [05-questions/07-organisation-tile.md](05-questions/07-organisation-tile.md) | specification | The Organisation tile's fields as built: control, when asked, options, the help and the connections. | 2026-12-22 |
| [05-questions/08-positioning-tile.md](05-questions/08-positioning-tile.md) | specification | The Positioning tile's questions as built, by stage: control, limits, options, the help and the connections. | 2026-12-22 |
| [05-questions/09-purpose-and-beliefs.md](05-questions/09-purpose-and-beliefs.md) | specification | Purpose & Beliefs: the Identity System's Mission, Vision, Values, Principles, Philosophy and Manifesto as three pair tiles, each text with its guiding questions, control, length, "i" and connections (codes PB1 to PB6), built with the owner's decisions (section 6). | 2026-12-24 |
| [05-questions/10-legal-starts.md](05-questions/10-legal-starts.md) | proposal | Legal starts: the registrations, taxes and legal expenses the Legal Entity can start from Definition and the Business pages, by country, each with its official source; the eight decisions; stages 1 to 4 built (section 6). | 2026-12-23 |
| [05-questions/11-ambassador.md](05-questions/11-ambassador.md) | specification | The Ambassador: the Brand System's four tiles with their choices BA1 to BA4 and BA6 to BA9, the drafts and the Style suggestions; built in part (the Style suggestions are still to build). | 2026-11-28 |
| [05-questions/12-segment-questions.md](05-questions/12-segment-questions.md) | specification | The Segment card's questions as built: every question and option in order, when it is asked, what its help says and what it comes from and is read by. | 2026-12-26 |
| [05-questions/13-profile-questions.md](05-questions/13-profile-questions.md) | specification | The Profile card's questions, built in part: every question and option in order (the specialised needs and the kind of business are not built yet), when it is asked, the starting values, the help, and the layout of the card. | 2026-12-26 |
| [05-questions/14-competitor-questions.md](05-questions/14-competitor-questions.md) | specification | The Competitor card: every question and option, as built (K1 to K10, in the card's order, by the competitor's type). | 2026-12-26 |
| [05-questions/15-value-proposition.md](05-questions/15-value-proposition.md) | specification | The Value Proposition tile: what it asks, the draft sentence it writes and the open items it lists, built in part. | 2026-12-17 |
| [05-questions/16-offering-questions.md](05-questions/16-offering-questions.md) | specification | The Offering card: every question and option (O1 to O18), built in part. | 2026-12-26 |
| [05-questions/17-customer-engagement.md](05-questions/17-customer-engagement.md) | specification | Customer Engagement as the Engagement subchapter of each Segment's chapter, its Master Tiles, the Offering's four faces and the journey rebuild; built in part (the journey rebuild is still to build). | 2026-12-24 |
| [05-questions/18-channel-fees-and-sales-forecast.md](05-questions/18-channel-fees-and-sales-forecast.md) | specification | Channel fees on Customer Engagement (the read-only Fees on a subchannel, the UK rows) and what Sales Forecast adds (Tried it, the time to buy, the market-size check); built. | 2026-12-22 |
| [05-questions/19-capacity-and-delivery.md](05-questions/19-capacity-and-delivery.md) | specification | Capacity & Delivery: the Delivery tile renamed, Research 7's seven additions on the Delivery card (DV1 to DV13), the dialog and Sustainability's check, the Lumen Workshops through the Online Store, and the decisions; built in part (Sustainability's check, section 5, is still to build). | 2026-12-26 |
| [05-questions/20-financials-and-inventory.md](05-questions/20-financials-and-inventory.md) | specification | The page Financials as one chapter of Master Tiles, the Offering Economics card, the questions RV1 and FN1, and the Inventory's changes IN1 to IN5; built in part (the questions and the Offering Economics card are still to build). | 2026-12-24 |
| [05-questions/21-strategy.md](05-questions/21-strategy.md) | specification | Strategy: SW1, the SWOT suggestions, SC1 to SC3 and the Compass draft, Themes, Goals and Metrics linked to the plan; built in part (SW1, SC1 to SC3 and the Compass draft). | 2026-12-23 |

## 7. The interface (`06-interface/`, Interface 1 to 11)

The smaller things every screen shares, down to the smallest text: the text holders (1), the free texts (2), the Frequency options (3), the reactions (4), the text links (5), the pop-ups (6), the tooltips (7), the help texts (8), the guide to what an "i" says (9), the symbols of the Capabilities and the Systems (10) and the first visit (11). The shared components and the colours are in the design system (Design 4 and 5).

| Document | Kind | What it holds | Updated |
|---|---|---|---|
| [06-interface/01-text-holders.md](06-interface/01-text-holders.md) | generated | The text holders: sizes, style classes and rules. | 2026-12-24 |
| [06-interface/02-free-text-categories.md](06-interface/02-free-text-categories.md) | current design | Free texts in four categories: the categories, the owner's decisions, the proposed limits and what is still to build. | 2026-11-28 |
| [06-interface/03-frequency-options.md](06-interface/03-frequency-options.md) | generated | The Frequency options by group, compared with the code. | 2026-12-22 |
| [06-interface/04-reactions.md](06-interface/04-reactions.md) | current design | How elements react to the pointer and the keyboard: the reactions by component. The check is in the layout rules; this is the lookup. | 2026-12-23 |
| [06-interface/05-text-links.md](06-interface/05-text-links.md) | generated | The text link: look and behaviour, from the code and the walk of the app. | 2026-12-21 |
| [06-interface/06-popups.md](06-interface/06-popups.md) | current design | Pop-ups in six categories, with their placement rules and the order of fallbacks. | 2026-12-19 |
| [06-interface/07-tooltips.md](06-interface/07-tooltips.md) | current design | Which controls have a tooltip, what it says, its look and its rules. This document owns the tip. | 2026-12-19 |
| [06-interface/08-help-texts.md](06-interface/08-help-texts.md) | generated | The help texts of the app, from the walk of the running app. | 2026-12-24 |
| [06-interface/09-help-texts-guide.md](06-interface/09-help-texts-guide.md) | specification | What a help text says: the analysis of the 159 help texts and a proposed structure per place and field, standard phrases, size budgets and a check. | 2026-12-24 |
| [06-interface/10-symbols.md](06-interface/10-symbols.md) | current design | The 39 symbols of the Capabilities, the Systems and the Resources: grid, sizes and their three drawings, line, corners, tints, gaps, the rule that a symbol takes its card's hue, reading modes, each symbol's drawing by size, and the files the app reads. | 2026-12-11 |
| [06-interface/11-first-visit-tour.md](06-interface/11-first-visit-tour.md) | specification | The first visit in order (the introduction, the Terms, the Organisations tour, the beginning questionnaire, the Capabilities tour), the text of each stop, the tour's style, the two hints and how the examples behave. | 2026-12-18 |

## 8. The research and the sources (`07-research/`, Research 1 to 27)

The source register (1), the research behind the design (2), the lists and classifications (3), age limits (4), the owner's positioning data and its sources (5, 6), delivery and capacity (7), the Beta questionnaire that asks the founders (8), the kinds of app and what each system requires (9), protecting the app from copying (10), the Terms of Use (11), how fast the app answers (12), how the documents and the code are organised (13), tables and touch zoom on phones (14), the currencies (15), what TILES lacks against the planning apps (16), the help and data pages (17), welcoming new users (18), app tour videos (19), stopping layout regressions (20), calendars (21), settings (22), the competitors (23) and receiving funding (24).

| Document | Kind | What it holds | Updated |
|---|---|---|---|
| [07-research/01-references.md](07-research/01-references.md) | reference | The source register: the rule for what counts as a reference, and every decision in the app and in these documents with the source behind it. | 2026-12-23 |
| [07-research/02-research.md](07-research/02-research.md) | research | The research behind the design decisions: the question, the recommendation, the reason and the source. Foundation 1 prevails where they differ. | 2026-12-24 |
| [07-research/03-lists-and-classifications.md](07-research/03-lists-and-classifications.md) | proposal | The countries, the shared lists, the national crosswalks, the industry lists, the activity cascade, the codes and the classification data (section 5 of the former questionnaire specification). | 2026-12-24 |
| [07-research/04-age-limits-by-activity.md](07-research/04-age-limits-by-activity.md) | research | Age limits by activity and country: which kinds of business are connected with a minimum age (direct or possible) in the six countries, with sources and status. | 2026-11-28 |
| [07-research/05-positioning-categories.md](07-research/05-positioning-categories.md) | collection | The owner's positioning data as given (age stages, buyer categories, relationships, purposes), the register of decisions on it and the reference tables. | 2026-12-22 |
| [07-research/06-positioning-sources.md](07-research/06-positioning-sources.md) | research | The sources behind each positioning list of Research 5, what has none, and the pages checked. | 2026-11-28 |
| [07-research/07-delivery-and-capacity-research.md](07-research/07-delivery-and-capacity-research.md) | research | Delivery and capacity: what the sources say, what the app asked, what was missing, and the seven additions, built as Questions 19. | 2026-12-17 |
| [07-research/08-beta-questionnaire.md](07-research/08-beta-questionnaire.md) | specification | The Beta questionnaire: the 27 questions in three moments (before, as each System is completed, at the first document), each with how it helps and its i; how the answers show what to improve; why these questions; how it is built. | 2026-12-13 |
| [07-research/09-kinds-of-app-and-systems.md](07-research/09-kinds-of-app-and-systems.md) | research | The kinds of app (web, installable web, store-packaged, web view, native) and what each system and store requires of an app (Android, iPhone and iPad, Windows, macOS, Linux), matched to Tiles. | 2026-11-28 |
| [07-research/10-protecting-the-app.md](07-research/10-protecting-the-app.md) | research | Protecting the app from copying and digging: what a web app exposes, the ways to protect it (obfuscation, WebAssembly, integrity checks, a server, store integrity), the law (EU copyright, trade secrets), a recommendation in layers, and the GitHub check minutes. | 2026-11-28 |
| [07-research/11-terms-of-use-law-and-practice.md](07-research/11-terms-of-use-law-and-practice.md) | research | The Terms of Use: what the law of Greece and the EU and of the six countries requires of them, what similar business-plan apps put in theirs (now in Research 23), and the changes this made to the Terms. | 2026-12-11 |
| [07-research/12-app-speed.md](07-research/12-app-speed.md) | research | How fast the app answers: the speed targets (Core Web Vitals, RAIL), the tools most used to check speed, the ways recommended to make a web app faster, and what was done in Tiles with its measures before and after. | 2026-12-14 |
| [07-research/13-organising-documents-and-code.md](07-research/13-organising-documents-and-code.md) | research | Organising the documents and the code: the practices most recommended (one purpose for each document, an entry point for each folder, one owner for each fact, current or deleted, nothing unused), the list of ideas they give, each checked against `docs/` and `src/`, and what was applied. | 2026-11-28 |
| [07-research/14-tables-and-touch-zoom-on-phones.md](07-research/14-tables-and-touch-zoom-on-phones.md) | research | Tables and touch zoom on phones: the kinds of table on a small screen (scrolling, stacked records, grouped list, accordion, nested, pivot) and which fits each table of Tiles, the ways people zoom a timeline with their fingers, and what was built. | 2026-12-14 |
| [07-research/15-currencies.md](07-research/15-currencies.md) | research | Currencies: how similar apps handle them (one currency for the plan), the practice most used, how the country of registration sets the currency in the six countries, how a cost paid in another currency fits, and the recommendation to remove the currency field and its list, with the symbol next to each amount. | 2026-12-11 |
| [07-research/16-business-planning-apps-compared.md](07-research/16-business-planning-apps-compared.md) | research | Business planning apps compared: what TILES lacks against them, each with its importance (M1 to M19), a matrix of effort against value, and the split between the Beta batches and the future features; the facts about the competitors are in Research 23. | 2026-12-11 |
| [07-research/17-help-and-data-pages.md](07-research/17-help-and-data-pages.md) | research | The help page and the data page: how apps present their help and how they keep people's data, what TILES and the website have, and what is left to design and build (Research 16, M10 and M14). | 2026-12-01 |
| [07-research/18-welcoming-new-users.md](07-research/18-welcoming-new-users.md) | research | Welcoming new users: what the research says about first-visit tours and help, what the planning apps do, what TILES has, and a welcome for TILES (Research 16, M2). | 2026-12-11 |
| [07-research/19-app-tour-videos.md](07-research/19-app-tour-videos.md) | research | App tour videos: how long they last, how fast people read, picture quality, captions, how other apps' tours look, the two TILES preview videos compared, and what was changed in them (Interface 11). | 2026-12-11 |
| [07-research/20-stopping-layout-regressions.md](07-research/20-stopping-layout-regressions.md) | research | Stopping layout regressions: why fixed faults come back although the tests pass, what the sources recommend (screenshot comparison, components in each state, few broad tests, cascade layers), how the tests and checks can be optimised or merged, and the plan. | 2026-12-06 |
| [07-research/21-calendars.md](07-research/21-calendars.md) | research | Calendars: how Google, Apple and Outlook calendars look and work, the pattern they share, the TILES Calendar today gathered in one place, the two compared, and a proposal of what to fix, change and optimise. | 2026-12-17 |
| [07-research/22-settings.md](07-research/22-settings.md) | research | Settings: how Apple, Android, Windows, Notion, Google Calendar and Outlook lay out and run settings, the pattern they share, the TILES Settings today gathered in one place, the two compared, and a proposal of what to fix, change and optimise. | 2026-12-13 |
| [07-research/23-competitors.md](07-research/23-competitors.md) | research | The competitors in one document: who they are, what they charge and how popular they are, what they offer (needs, AI, working with others, languages, currencies), how they look and welcome a new person, their terms, how they promote themselves, what users praise and complain about, how large they are, and TILES compared. | 2026-12-11 |
| [07-research/24-receiving-funding.md](07-research/24-receiving-funding.md) | research | Receiving funding: what the documents already say about funding and who owns it, how start-up funding reaches the founder in the six countries (one payment, regular payments, uneven instalments, milestones, once a year, after the spending), the Funding tile's every field and option compared, the gaps, and Periodic laid out as the Payment Plan's Instalments. | 2026-12-11 |
| [07-research/25-figures-the-law-sets.md](07-research/25-figures-the-law-sets.md) | research | Figures the law sets: every figure, list and edition in TILES that a law, a regulator or a standard sets (thresholds, fees, minimum wage, activity codes, legal forms, registrations), where each lives, when it was checked and next changes; how a register of rules in force is usually kept; the register proposed, its nightly review check, and the Review section's improvements. | 2026-12-26 |
| [07-research/26-how-each-countrys-law-is-divided.md](07-research/26-how-each-countrys-law-is-divided.md) | research | How each country's law is divided: the levels of government in the six countries, and for each area the app covers (forming a business, tax on profit and sales, employer costs, pay and working time, safety and insurance, consumer law, product safety, data protection, licences and local rules) which level sets it, where it differs inside the country, which place the app reads, and where it reads one place for the whole country. | 2026-12-26 |
| [07-research/27-the-law-behind-each-rule.md](07-research/27-the-law-behind-each-rule.md) | research | The law behind each rule: for every rule, option and behaviour the app rests on a law for, the body that makes it (the EU, the national parliament, a devolved, state or provincial legislature, a model law, a council, a sector order such as an award, a regulator's code or a licence), the act and section, where another body makes it inside the country, what the app holds and the gaps G13 to G20. | 2026-12-26 |

## 9. The design system (`08-design/`, Design 1 to 12)

Every rule of how the app looks, in one place: the map of who owns which rule (1, read it first), the layout rules with the type table and the layout check (2), the numbers of each shared part (3), the shared components (4), the colours (5), the library system (6), the assets library with the component defaults (7), the generated lists of components and fields (8, 9), the library measured against the app (10), and the library's two logs (11, 12). Until 2026-12-13 these were AI 9 and 10, Interface 1 and 13, the map at `docs/design-system.md` and Library 1 to 7; the old names stay in the log and the archive, and are listed at the end of this index.

| Document | Kind | What it holds | Updated |
|---|---|---|---|
| [08-design/01-design-system-map.md](08-design/01-design-system-map.md) | index | The design system: for each kind of design fact (tokens, text sizes, part sizes, components, layout, reactions, checks, history), the one document that owns it. | 2026-12-13 |
| [08-design/02-layout-rules.md](08-design/02-layout-rules.md) | rules | The measured rulebook of the Foundation pages (tokens, sizes, alignment, interactions) and the layout check. | 2026-12-24 |
| [08-design/03-layout-assets.md](08-design/03-layout-assets.md) | rules | The numbers of each shared part (the layout rules, section 19), written from the contracts under `src/library` by `npm run docs:assets`. | 2026-12-23 |
| [08-design/04-shared-components.md](08-design/04-shared-components.md) | current design | Which components are shared, with their props, and what is still hand-made. | 2026-12-21 |
| [08-design/05-colours.md](08-design/05-colours.md) | current design | The colour guide of the whole app by part (Cards, Bands, Rails, Text, Icons, Controls, Defaults): each colour's role, token, light, dark and sepia value and contrast, written from the tokens; every colour token; and what the census of the running app found against it. | 2026-12-23 |
| [08-design/06-library-system.md](08-design/06-library-system.md) | specification | The library system: the tables, the library, the inventory and the two logs, with the procedure to change an asset and the steps built. | 2026-11-28 |
| [08-design/07-assets-library.md](08-design/07-assets-library.md) | generated | The assets library: every asset, its variants and its contract. | 2026-12-24 |
| [08-design/08-components-list.md](08-design/08-components-list.md) | generated | The components, and which fields and cards use each. | 2026-12-24 |
| [08-design/09-fields-list.md](08-design/09-fields-list.md) | generated | The fields, the add buttons and the field names. | 2026-12-24 |
| [08-design/10-library-vs-app.md](08-design/10-library-vs-app.md) | generated | The library measured against the running app. | 2026-11-21 |
| [08-design/11-library-log.md](08-design/11-library-log.md) | log | The library log: every change to an asset of the library, newest on top. | 2026-12-24 |
| [08-design/12-app-structure-log.md](08-design/12-app-structure-log.md) | log | The app structure log: every change of the tables, that is of the structure of the app, newest on top. | 2026-12-02 |

## 10. The records (`09-records/`, Records 1 to 4)

The log of every change (1), what has not been done (2), and the generated catalogue record and structure tables (3, 4).

| Document | Kind | What it holds | Updated |
|---|---|---|---|
| [09-records/01-log.md](09-records/01-log.md) | log | Every change to the app, the design, the documents or the plan, newest on top. The only place a change is written. | 2026-12-26 |
| [09-records/02-to-do-list.md](09-records/02-to-do-list.md) | living list | The to-do list: the work for the Beta and Version 1, each item with its stage: the road, the requirements still open, the open decisions and the open points of the reviews. | 2026-12-24 |
| [09-records/03-catalogue-record.md](09-records/03-catalogue-record.md) | generated | The catalogue record of the app's pages, tiles, cards and controls, from the card scan and the probes. | 2026-12-14 |
| [09-records/04-structure-tables.md](09-records/04-structure-tables.md) | generated | The structure tables of the app (pages, chapters, tiles, views, components, fields, card kinds), from the catalogue. | 2026-12-24 |

## 11. The tests (`10-testing/`)

What the app's tests check, file by file, and how they run.

| Document | Kind | What it holds | Updated |
|---|---|---|---|
| [10-testing/01-app-tests-guide.md](10-testing/01-app-tests-guide.md) | reference | The app's tests: where they are, how they run (Vitest, the pre-commit hook, CI), and what every test file checks, in six groups (screens, business rules, saved data and examples, whole pages, design system and docs, content files). | 2026-12-26 |
| [10-testing/02-layout-rule-coverage.md](10-testing/02-layout-rule-coverage.md) | generated | Which written layout rule (Design 2's tables) has a check: the rule table's check ids, or the probe, the Screens comparison or a test; and the rows with none yet. | 2026-12-21 |

## 12. Rules for the assistant (`11-ai/`)

Standing rules, references and playbooks for an AI assistant working on the project, the code map and the folder plan.

| Document | Kind | What it holds | Updated |
|---|---|---|---|
| [11-ai/README.md](11-ai/README.md) | index | The map of this folder: what to read first, what to read for a task. | 2026-12-15 |
| [11-ai/01-ai-collaboration-rules.md](11-ai/01-ai-collaboration-rules.md) | rules | Standing rules for an AI assistant: commit but do not push, no unrequested changes, when to ask, what done requires, how work flows. | 2026-12-22 |
| [11-ai/02-review.md](11-ai/02-review.md) | rules | The standard a screen is judged by: criteria by kind (type, spacing, controls, colour, tiles, cards, tables, windows, pages, data), how each is measured and the report (sections 1 to 12), and the checklist to tick before saying done (section 13). | 2026-12-11 |
| [11-ai/03-toolchain-and-verification-playbook.md](11-ai/03-toolchain-and-verification-playbook.md) | playbook | What to run after a change (typecheck, tests, the lints and document checks, build, layout check) and the list of expected test failures. | 2026-12-17 |
| [11-ai/09-github-process.md](11-ai/09-github-process.md) | playbook | The GitHub process, step by step: branch, pull request, checks, taking main in, merge, after the merge; each step names the document that owns its rule. | 2026-12-22 |
| [11-ai/04-code-map.md](11-ai/04-code-map.md) | reference | Where things are in src: the folders and what is in each; the rules for a new file. | 2026-12-13 |
| [11-ai/05-folder-plan.md](11-ai/05-folder-plan.md) | reference | The folders of the repository: the app files, the examples, the working files and the exports, and the documents folder. | 2026-12-16 |
| [11-ai/06-framework-conventions-and-patterns.md](11-ai/06-framework-conventions-and-patterns.md) | reference | The architectural patterns and the data model of the framework. | 2026-12-11 |
| [11-ai/07-framework-dsl-grammar.md](11-ai/07-framework-dsl-grammar.md) | reference | Grammar of the Markdown that defines a System's content. | 2026-11-28 |
| [11-ai/08-card-kinds.md](11-ai/08-card-kinds.md) | reference | The kinds of card, where each one's code is, how its head is built. | 2026-11-28 |

## 13. The marketing (`12-marketing/`)

Everything that presents TILES to the people who may use it: the marketing plan (1), the store text (2) and the promotional video (3) and the pricing strategy (4), and later the screenshots plan and the founders' quotes.

| Document | Kind | What it holds | Updated |
|---|---|---|---|
| [12-marketing/01-marketing-plan.md](12-marketing/01-marketing-plan.md) | proposal | The marketing plan: who TILES is for and the message, how the competitors promote themselves, what works on a small budget, the channels in order, the stages from now to Version 1, and how to tell what works. | 2026-12-11 |
| [12-marketing/02-store-text.md](12-marketing/02-store-text.md) | reference | The store text: the short and the full description of TILES for Google Play and the Microsoft Store, in the owner's final wording. | 2026-12-11 |
| [12-marketing/03-promo-video.md](12-marketing/03-promo-video.md) | research | The promotional video: where a video is shown, how a short app video is made, what the planning apps show, and a first timed script for TILES (needs further work). | 2026-12-11 |
| [12-marketing/04-pricing-strategy.md](12-marketing/04-pricing-strategy.md) | proposal | The pricing strategy: what LivePlan, Upmetrics, IdeaBuddy, Bizplan and others charge and how, TILES compared, the options for Version 1, the recommendation (Identity free, about £9 a month for the full service, perhaps a yearly offer, TILES Plus later, a licence for advisers), why it is sustainable, and the Beta questions that test it. | 2026-12-11 |

## 14. The proposals (`13-proposals/`)

Plans that are still open and not started; each leaves for the archive when it is built or replaced.

| Document | Kind | What it holds | Updated |
|---|---|---|---|
| [13-proposals/workspace-d-duplicate-scenarios-compare.md](13-proposals/workspace-d-duplicate-scenarios-compare.md) | proposal | Workspace features D, not started: duplicate an Organisation or a card, financial scenarios, compare. | 2026-11-28 |
| [13-proposals/workspace-e-founder-helpers.md](13-proposals/workspace-e-founder-helpers.md) | proposal | Workspace features E, not started: helpers for founders (what would it take, the lender-ready check, the one-pager, glossary hints). | 2026-12-24 |
| [13-proposals/apps-on-every-system.md](13-proposals/apps-on-every-system.md) | proposal | The app on every system, the web app built (batches 2, 3, 3b, 4a), the stores still to do: every requirement for the web app, Android and the iPhone, grouped by the work they share, and the work in batches 0 to 9. | 2026-12-11 |

## 15. The archive (`14-archive/`)

Documents that are finished or replaced; each is kept for its information.

| Document | Kind | What it holds | Updated |
|---|---|---|---|
| [14-archive/log/library-log-archive.md](14-archive/log/library-log-archive.md) | archive | Older rows of the library log. | 2026-11-28 |
| [14-archive/reports/engineering-phase-completion.md](14-archive/reports/engineering-phase-completion.md) | archive | The engineering phase completion report. | 2026-11-28 |
| [14-archive/reports/questionnaire-decisions-done-2026-11-21.md](14-archive/reports/questionnaire-decisions-done-2026-11-21.md) | archive | The rows of Questions 2, section 13 (rebuilds, moves and decisions) that were built or superseded on 2026-11-21. | 2026-11-21 |
| [14-archive/reports/question-guide-review-2026-10-26.md](14-archive/reports/question-guide-review-2026-10-26.md) | archive | The question guide's review of 2026-10-26 (Questions 3, sections 10 to 12): where each question stood, the conflicts decided and what was merged or deleted. | 2026-11-21 |
| [14-archive/plans/2026-10-14-cleanup-and-library-plans.md](14-archive/plans/2026-10-14-cleanup-and-library-plans.md) | archive | The clean-up and library plans of 2026-10-14 (old sections 5.6, 5.11 to 5.14 of Records 2); what is left is in Records 2. | 2026-11-28 |
| [14-archive/log/log-archive-2026-07-to-10.md](14-archive/log/log-archive-2026-07-to-10.md) | archive | Older rows of the log (Records 1): sections 4.1 and 4.4 before 2026-11-01, and sections 4.2 (the drafts' versions) and 4.5 (the task plan F to K). | 2026-11-28 |
| [14-archive/log/log-archive-2026-11-01-to-07.md](14-archive/log/log-archive-2026-11-01-to-07.md) | archive | Older rows of the log (Records 1): sections 4.1 and 4.4 from 2026-11-01 to 2026-11-07. | 2026-11-21 |
| [14-archive/log/log-archive-2026-11-08-to-10.md](14-archive/log/log-archive-2026-11-08-to-10.md) | archive | Older rows of the log (Records 1): sections 4.1 and 4.4 from 2026-11-08 to 2026-11-10. | 2026-11-21 |
| [14-archive/log/log-archive-2026-11-11-to-17.md](14-archive/log/log-archive-2026-11-11-to-17.md) | archive | Older rows of the log (Records 1): sections 4.1 and 4.4 from 2026-11-11 to 2026-11-17. | 2026-11-21 |
| [14-archive/log/log-archive-2026-11-18-to-21.md](14-archive/log/log-archive-2026-11-18-to-21.md) | archive | Older rows of the log (Records 1): section 4.1 from 2026-11-18 to 2026-11-21. | 2026-11-28 |
| [14-archive/log/log-archive-2026-11-22-to-28.md](14-archive/log/log-archive-2026-11-22-to-28.md) | archive | Older rows of the log (Records 1): section 4.1 from 2026-11-22 to 2026-11-28. | 2026-12-01 |
| [14-archive/log/log-archive-2026-11-29-to-12-05.md](14-archive/log/log-archive-2026-11-29-to-12-05.md) | archive | Older rows of the log (Records 1): section 4.1 from 2026-11-29 to 2026-12-05. | 2026-12-11 |
| [14-archive/log/layout-rules-history.md](14-archive/log/layout-rules-history.md) | archive | The history of the layout rules (Design 2): the words a later decision replaced and the old citation map, moved out on 2026-12-09 so Design 2 holds the rules in force only. | 2026-12-16 |
| [14-archive/proposals/card-links.md](14-archive/proposals/card-links.md) | archive | Proposal: which partner and supplier groups each resource group could link to, and which partners, suppliers and resources could link to each activity group (formerly Questions 14; not built). | 2026-11-28 |
| [14-archive/proposals/cost-section-proposal.md](14-archive/proposals/cost-section-proposal.md) | archive | Proposal: what the Cost section should record (the page was built afterwards). | 2026-11-28 |
| [14-archive/proposals/competitor-and-value-proposition-2026-11-03.md](14-archive/proposals/competitor-and-value-proposition-2026-11-03.md) | archive | The Competitor card and the Value Proposition tile as proposed on 2026-11-03; what is built is Questions 14 and 15. | 2026-11-21 |
| [14-archive/proposals/segment-questions-g-list-2026-10-23.md](14-archive/proposals/segment-questions-g-list-2026-10-23.md) | archive | The Segment card's earlier design (the G-list of 2026-10-23, ids G1 to G25); the questions as built are Questions 12. | 2026-11-28 |
| [14-archive/proposals/segment-by-selection-proposal.md](14-archive/proposals/segment-by-selection-proposal.md) | archive | Proposal: building a Customer Segment by selection (not built). | 2026-11-28 |
| [14-archive/proposals/responsive-layout-2026-11-23.md](14-archive/proposals/responsive-layout-2026-11-23.md) | archive | The responsive layout as proposed on 2026-11-23 (four tiers from monitor to phone); approved and built the same night, its rules are Design 2, sections 4 and 23. | 2026-11-28 |
| [14-archive/proposals/app-review-2026-11-21.md](14-archive/proposals/app-review-2026-11-21.md) | archive | The whole app reviewed on 2026-11-21: 21 measured items; what is left of it is Records 2, 5.6. | 2026-11-27 |
| [14-archive/proposals/shared-workspace.md](14-archive/proposals/shared-workspace.md) | archive | Proposal: Shared Workspace, working together without a server (not built). | 2026-11-28 |

**The old numbers.** Until 2026-11-21 the design documents had one sequence (1 to 55); 12, 25 and 40 had been retired. What each old number is now:

| Old | Now |
|---|---|
| 1 | [04-foundation/01-current-design.md](04-foundation/01-current-design.md) |
| 2 | [07-research/01-references.md](07-research/01-references.md) |
| 3 | [07-research/02-research.md](07-research/02-research.md) |
| 4 | [09-records/01-log.md](09-records/01-log.md) |
| 5 | [09-records/02-to-do-list.md](09-records/02-to-do-list.md) |
| 6 | [09-records/03-catalogue-record.md](09-records/03-catalogue-record.md) |
| 7 | [09-records/04-structure-tables.md](09-records/04-structure-tables.md) |
| 8 | [08-design/06-library-system.md](08-design/06-library-system.md) |
| 9 | [08-design/07-assets-library.md](08-design/07-assets-library.md) |
| 10 | [08-design/11-library-log.md](08-design/11-library-log.md) |
| 11 | [08-design/12-app-structure-log.md](08-design/12-app-structure-log.md) |
| 12 | [08-design/07-assets-library.md](08-design/07-assets-library.md) |
| 13 | [08-design/08-components-list.md](08-design/08-components-list.md) |
| 14 | [08-design/09-fields-list.md](08-design/09-fields-list.md) |
| 15 | [08-design/10-library-vs-app.md](08-design/10-library-vs-app.md) |
| 16 | [06-interface/01-text-holders.md](06-interface/01-text-holders.md) |
| 17 | [06-interface/03-frequency-options.md](06-interface/03-frequency-options.md) |
| 18 | [06-interface/04-reactions.md](06-interface/04-reactions.md) |
| 19 | [06-interface/05-text-links.md](06-interface/05-text-links.md) |
| 20 | [06-interface/02-free-text-categories.md](06-interface/02-free-text-categories.md) |
| 21 | [08-design/04-shared-components.md](08-design/04-shared-components.md) |
| 22 | [06-interface/08-help-texts.md](06-interface/08-help-texts.md) |
| 23 | [06-interface/06-popups.md](06-interface/06-popups.md) |
| 24 | [06-interface/07-tooltips.md](06-interface/07-tooltips.md) |
| 25 | [11-ai/05-folder-plan.md](11-ai/05-folder-plan.md) |
| 26 | [04-foundation/02-card-structure.md](04-foundation/02-card-structure.md) |
| 27 | [05-questions/01-questionnaire-plan.md](05-questions/01-questionnaire-plan.md) |
| 28 | [05-questions/02-questionnaire-specification.md](05-questions/02-questionnaire-specification.md) |
| 29 | [05-questions/03-question-guide.md](05-questions/03-question-guide.md) |
| 30 | [07-research/04-age-limits-by-activity.md](07-research/04-age-limits-by-activity.md) |
| 31 | [07-research/05-positioning-categories.md](07-research/05-positioning-categories.md) |
| 32 | [07-research/06-positioning-sources.md](07-research/06-positioning-sources.md) |
| 33 | [05-questions/04-specs-and-limitations.md](05-questions/04-specs-and-limitations.md) |
| 34 | [07-research/03-lists-and-classifications.md](07-research/03-lists-and-classifications.md) |
| 35 | [05-questions/12-segment-questions.md](05-questions/12-segment-questions.md) |
| 36 | [05-questions/13-profile-questions.md](05-questions/13-profile-questions.md) |
| 37 | [05-questions/07-organisation-tile.md](05-questions/07-organisation-tile.md) |
| 38 | [05-questions/08-positioning-tile.md](05-questions/08-positioning-tile.md) |
| 39 | [06-interface/09-help-texts-guide.md](06-interface/09-help-texts-guide.md) |
| 40 | [05-questions/01-questionnaire-plan.md](05-questions/01-questionnaire-plan.md) |
| 41 | [05-questions/14-competitor-questions.md](05-questions/14-competitor-questions.md) |
| 42 | [05-questions/15-value-proposition.md](05-questions/15-value-proposition.md) |
| 43 | [05-questions/16-offering-questions.md](05-questions/16-offering-questions.md) |
| 44 | [05-questions/06-questions-register.md](05-questions/06-questions-register.md) |
| 45 | [05-questions/09-purpose-and-beliefs.md](05-questions/09-purpose-and-beliefs.md) |
| 46 | [05-questions/11-ambassador.md](05-questions/11-ambassador.md) |
| 47 | [05-questions/17-customer-engagement.md](05-questions/17-customer-engagement.md) |
| 48 | [05-questions/20-financials-and-inventory.md](05-questions/20-financials-and-inventory.md) |
| 49 | [05-questions/21-strategy.md](05-questions/21-strategy.md) |
| 50 | [05-questions/18-channel-fees-and-sales-forecast.md](05-questions/18-channel-fees-and-sales-forecast.md) |
| 51 | [07-research/07-delivery-and-capacity-research.md](07-research/07-delivery-and-capacity-research.md) |
| 52 | [05-questions/19-capacity-and-delivery.md](05-questions/19-capacity-and-delivery.md) |
| 53 | [05-questions/10-legal-starts.md](05-questions/10-legal-starts.md) |
| 54 | [05-questions/05-auto-filled-answers.md](05-questions/05-auto-filled-answers.md) |
| 55 | [07-research/08-beta-questionnaire.md](07-research/08-beta-questionnaire.md) |

**The old names of the design system.** On 2026-12-13 the documents of the design system were gathered on one shelf, `08-design/` (owner, 2026-12-13: "Should not they be more organised and gathered together at least under the same folder?"). The log and the archive keep the old names; what each is now:

| Old | Now |
|---|---|
| AI 9 | Design 2, [08-design/02-layout-rules.md](08-design/02-layout-rules.md) |
| AI 10 | Design 3, [08-design/03-layout-assets.md](08-design/03-layout-assets.md) |
| AI 11 | AI 9, [11-ai/09-github-process.md](11-ai/09-github-process.md) |
| Interface 1 | Design 4, [08-design/04-shared-components.md](08-design/04-shared-components.md) |
| Interface 2 to 12 | Interface 1 to 11, [06-interface/README.md](06-interface/README.md) |
| Interface 13 | Design 5, [08-design/05-colours.md](08-design/05-colours.md) |
| Library 1 to 7 | Design 6 to 12, [08-design/README.md](08-design/README.md) |
| the map, `docs/design-system.md` | Design 1, [08-design/01-design-system-map.md](08-design/01-design-system-map.md) |

