/* Writes docs/README.md: one line per document (kind, what it holds, the date of its last commit). Run: npm run docs:index. A new document is added to the lists below. */
import { writeFileSync, existsSync } from "node:fs";
import { execSync } from "node:child_process";
import { fileURLToPath } from "node:url";
const R = fileURLToPath(new URL("../../../", import.meta.url));
const git = (args) => execSync("git " + args, { cwd: R, encoding: "utf8" }).trim();
// (The commit that put the documents on their numbered shelves, 2026-12-11, says "[docs-move]": it moved and re-pointed them without changing what they say, so a document's date is its last change before or after it, followed across the move.)
const date = (p) => (git('log --follow --format=%cs%x09%s -- "' + p + '"').split("\n").find(l => l && !l.includes("[docs-move]")) ?? "").split("\t")[0] || git('log -1 --format=%cs -- "' + p + '"') || new Date().toISOString().slice(0, 10);

// [path, kind, what it is, addHeader]
const STANDARD = [
  ["docs/standard.md", "rules", "The standard of the documents: where a document goes, how it is numbered, the head every document has, the kinds, how a document is written, and how to add one.", true],
];
const APP = [
  ["docs/01-app/01-contents.md", "contents", "The contents of the app: how it is entered, the Systems and pages, where the figures and dates come from, where things are in the code.", true],
  ["docs/01-app/02-index.md", "index", "An alphabetical index of the places in the app (pages, tiles, cards, the header): where each is, and which document describes it.", true],
  ["docs/01-app/03-glossary.md", "reference", "One line per term: the framework, the app, the business stage, positioning, buyer and user, the question ids, the documents.", true],
];
const GUIDE = [
  ["docs/02-guide/01-user-guide.md", "playbook", "The user guide: how a founder uses the app step by step: the Organisations screen, the Foundation with its Identity and Business Systems, and the tools (Workbook, Notes, Search, Settings, Focus, the reading modes, the Calendar).", true],
  ["docs/02-guide/02-overview.md", "reference", "The app: what it is, where its guide and specifications are, and how its answers connect.", true],
  ["docs/02-guide/03-future-features.md", "proposal", "Every idea for after Version 1: an AI Assistant, Team working mode, Voice mode, more languages and countries, the other features ranked and scored, what the first version leaves out, the Business System ideas for later, and the other proposals kept for later.", true]
];
const MARKETING = [
  ["docs/12-marketing/01-marketing-plan.md", "proposal", "The marketing plan: who TILES is for and the message, how the competitors promote themselves, what works on a small budget, the channels in order, the stages from now to Version 1, and how to tell what works.", true],
  ["docs/12-marketing/02-store-text.md", "reference", "The store text: the short and the full description of TILES for Google Play and the Microsoft Store, in the owner's final wording.", true],
  ["docs/12-marketing/03-promo-video.md", "research", "The promotional video: where a video is shown, how a short app video is made, what the planning apps show, and a first timed script for TILES (needs further work).", true],
  ["docs/12-marketing/04-pricing-strategy.md", "proposal", "The pricing strategy: what LivePlan, Upmetrics, IdeaBuddy, Bizplan and others charge and how, TILES compared, the options for Version 1, the recommendation (Identity free, about £9 a month for the full service, perhaps a yearly offer, TILES Plus later, a licence for advisers), why it is sustainable, and the Beta questions that test it.", true],
];
const TESTING = [
  ["docs/10-testing/01-app-tests-guide.md", "reference", "The app's tests: where they are, how they run (Vitest, the pre-commit hook, CI), and what every test file checks, in six groups (screens, business rules, saved data and examples, whole pages, design system and docs, content files).", false],
  ["docs/10-testing/02-layout-rule-coverage.md", "generated", "Which written layout rule (Design 2's tables) has a check: the rule table's check ids, or the probe, the Screens comparison or a test; and the rows with none yet.", false]
];
const AI = [
  ["docs/11-ai/README.md", "index", "The map of this folder: what to read first, what to read for a task.", false],
  ["docs/11-ai/01-ai-collaboration-rules.md", "rules", "Standing rules for an AI assistant: commit but do not push, no unrequested changes, when to ask, what done requires, how work flows.", true],
  ["docs/11-ai/02-review.md", "rules", "The standard a screen is judged by: criteria by kind (type, spacing, controls, colour, tiles, cards, tables, windows, pages, data), how each is measured and the report (sections 1 to 12), and the checklist to tick before saying done (section 13).", true],
  ["docs/11-ai/03-toolchain-and-verification-playbook.md", "playbook", "What to run after a change (typecheck, tests, the lints and document checks, build, layout check) and the list of expected test failures.", true],
  ["docs/11-ai/09-github-process.md", "playbook", "The GitHub process, step by step: branch, pull request, checks, taking main in, merge, after the merge; each step names the document that owns its rule.", true],
  ["docs/11-ai/04-code-map.md", "reference", "Where things are in src: the folders and what is in each; the rules for a new file.", true],
  ["docs/11-ai/05-folder-plan.md", "reference", "The folders of the repository: the app files, the examples, the working files and the exports, and the documents folder.", true],
  ["docs/11-ai/06-framework-conventions-and-patterns.md", "reference", "The architectural patterns and the data model of the framework.", true],
  ["docs/11-ai/07-framework-dsl-grammar.md", "reference", "Grammar of the Markdown that defines a System's content.", true],
  ["docs/11-ai/08-card-kinds.md", "reference", "The kinds of card, where each one's code is, how its head is built.", true],
];
const DESIGN = [
  ["docs/08-design/01-design-system-map.md", "index", "The design system: for each kind of design fact (tokens, text sizes, part sizes, components, layout, reactions, checks, history), the one document that owns it.", false],
  ["docs/08-design/02-layout-rules.md", "rules", "The measured rulebook of the Foundation pages (tokens, sizes, alignment, interactions) and the layout check.", false],
  ["docs/08-design/03-layout-assets.md", "rules", "The numbers of each shared part (the layout rules, section 19), written from the contracts under `src/library` by `npm run docs:assets`.", false],
  ["docs/04-foundation/01-current-design.md", "current design", "The single description of what the Foundation capability is: what the app does, how it is organised, the interface elements, the cost model, the automatic rules, the help texts and the colour map.", false],
  ["docs/07-research/01-references.md", "reference", "The source register: the rule for what counts as a reference, and every decision in the app and in these documents with the source behind it.", false],
  ["docs/07-research/02-research.md", "research", "The research behind the design decisions: the question, the recommendation, the reason and the source. Foundation 1 prevails where they differ.", false],
  ["docs/09-records/01-log.md", "log", "Every change to the app, the design, the documents or the plan, newest on top. The only place a change is written.", false],
  ["docs/09-records/02-to-do-list.md", "living list", "The to-do list: the work for the Beta and Version 1, each item with its stage: the road, the requirements still open, the open decisions and the open points of the reviews.", false],
  ["docs/09-records/03-catalogue-record.md", "generated", "The catalogue record of the app's pages, tiles, cards and controls, from the card scan and the probes.", false],
  ["docs/09-records/04-structure-tables.md", "generated", "The structure tables of the app (pages, chapters, tiles, views, components, fields, card kinds), from the catalogue.", false],
  ["docs/08-design/06-library-system.md", "specification", "The library system: the tables, the library, the inventory and the two logs, with the procedure to change an asset and the steps built.", false],
  ["docs/08-design/07-assets-library.md", "generated", "The assets library: every asset, its variants and its contract.", false],
  ["docs/08-design/11-library-log.md", "log", "The library log: every change to an asset of the library, newest on top.", false],
  ["docs/14-archive/log/library-log-archive.md", "archive", "Older rows of the library log.", false],
  ["docs/08-design/12-app-structure-log.md", "log", "The app structure log: every change of the tables, that is of the structure of the app, newest on top.", false],
  ["docs/08-design/08-components-list.md", "generated", "The components, and which fields and cards use each.", false],
  ["docs/08-design/09-fields-list.md", "generated", "The fields, the add buttons and the field names.", false],
  ["docs/08-design/10-library-vs-app.md", "generated", "The library measured against the running app.", false],
  ["docs/06-interface/01-text-holders.md", "generated", "The text holders: sizes, style classes and rules.", true],
  ["docs/06-interface/03-frequency-options.md", "generated", "The Frequency options by group, compared with the code.", true],
  ["docs/06-interface/04-reactions.md", "current design", "How elements react to the pointer and the keyboard: the reactions by component. The check is in the layout rules; this is the lookup.", true],
  ["docs/06-interface/05-text-links.md", "generated", "The text link: look and behaviour, from the code and the walk of the app.", true],
  ["docs/06-interface/02-free-text-categories.md", "current design", "Free texts in four categories: the categories, the owner's decisions, the proposed limits and what is still to build.", true],
  ["docs/08-design/04-shared-components.md", "current design", "Which components are shared, with their props, and what is still hand-made.", false],
  ["docs/06-interface/08-help-texts.md", "generated", "The help texts of the app, from the walk of the running app.", true],
  ["docs/06-interface/06-popups.md", "current design", "Pop-ups in six categories, with their placement rules and the order of fallbacks.", true],
  ["docs/06-interface/07-tooltips.md", "current design", "Which controls have a tooltip, what it says, its look and its rules. This document owns the tip.", true],
  ["docs/05-questions/01-questionnaire-plan.md", "proposal", "The questionnaire plan: the goal, the funnel, the one test (does an answer save the founder work?), the order of building and what was cut, the order of work for Questions 9, 11, 17, 20 and 21 (section 10), and the form of a tile document with where each tile stands (section 11).", true],
  ["docs/05-questions/02-questionnaire-specification.md", "proposal", "The questionnaire specification: every question, option and rule for the Identity, Segment, Profile, Competitor, Offering and Engagement cards, the connections and the evidence.", true],
  ["docs/05-questions/03-question-guide.md", "proposal", "The question guide: the flow of the questions as trees, the key branches and how a question earns its place.", true],
  ["docs/07-research/04-age-limits-by-activity.md", "research", "Age limits by activity and country: which kinds of business are connected with a minimum age (direct or possible) in the six countries, with sources and status.", true],
  ["docs/07-research/05-positioning-categories.md", "collection", "The owner's positioning data as given (age stages, buyer categories, relationships, purposes), the register of decisions on it and the reference tables.", true],
  ["docs/07-research/06-positioning-sources.md", "research", "The sources behind each positioning list of Research 5, what has none, and the pages checked.", true],
  ["docs/05-questions/04-specs-and-limitations.md", "specification", "The first published version (language, countries, legal forms, market structure, relationships, buyer and user, ages; it governs the other questionnaire documents, sections 1 to 9) and everything left for later (sections 10 to 15: other languages and countries, multi-sided, B2G, G2B, the detailed positioning data, age rules, research to do).", true],
  ["docs/07-research/03-lists-and-classifications.md", "proposal", "The countries, the shared lists, the national crosswalks, the industry lists, the activity cascade, the codes and the classification data (section 5 of the former questionnaire specification).", true],
  ["docs/04-foundation/02-card-structure.md", "current design", "Card structure: what the user can reach in each card, row by row, and why. The structure tables and the catalogue record are generated from it.", true],
  ["docs/05-questions/12-segment-questions.md", "specification", "The Segment card's questions as built: every question and option in order, when it is asked, what its help says and what it comes from and is read by.", true],
  ["docs/05-questions/13-profile-questions.md", "specification", "The Profile card's questions, built in part: every question and option in order (the specialised needs and the kind of business are not built yet), when it is asked, the starting values, the help, and the layout of the card.", true],
  ["docs/05-questions/07-organisation-tile.md", "specification", "The Organisation tile's fields as built: control, when asked, options, the help and the connections.", true],
  ["docs/05-questions/08-positioning-tile.md", "specification", "The Positioning tile's questions as built, by stage: control, limits, options, the help and the connections.", true],
  ["docs/06-interface/09-help-texts-guide.md", "specification", "What a help text says: the analysis of the 159 help texts and a proposed structure per place and field, standard phrases, size budgets and a check.", true],
  ["docs/06-interface/10-symbols.md", "current design", "The 39 symbols of the Capabilities, the Systems and the Resources: grid, sizes and their three drawings, line, corners, tints, gaps, the rule that a symbol takes its card's hue, reading modes, each symbol's drawing by size, and the files the app reads.", true],
  ["docs/06-interface/11-first-visit-tour.md", "specification", "The first visit in order (the introduction, the Terms, the Organisations tour, the beginning questionnaire, the Capabilities tour), the text of each stop, the tour's style, the two hints and how the examples behave."],
  ["docs/08-design/05-colours.md", "current design", "The colour guide of the whole app by part (Cards, Bands, Rails, Text, Icons, Controls, Defaults): each colour's role, token, light, dark and sepia value and contrast, written from the tokens; every colour token; and what the census of the running app found against it."],
  ["docs/05-questions/14-competitor-questions.md", "specification", "The Competitor card: every question and option, as built (K1 to K10, in the card's order, by the competitor's type).", true],
  ["docs/05-questions/15-value-proposition.md", "specification", "The Value Proposition tile: what it asks, the draft sentence it writes and the open items it lists, built in part.", true],
  ["docs/05-questions/16-offering-questions.md", "specification", "The Offering card: every question and option (O1 to O18), built in part.", true],
  ["docs/05-questions/06-questions-register.md", "generated", "The questions register: every question of the Foundation's cards by card and position, with its permanent code, saved id, control, limit, when it is asked, its start, options and \"i\", and the retired codes; generated from the code.", false],
  ["docs/05-questions/09-purpose-and-beliefs.md", "specification", "Purpose & Beliefs: the Identity System's Mission, Vision, Values, Principles, Philosophy and Manifesto as three pair tiles, each text with its guiding questions, control, length, \"i\" and connections (codes PB1 to PB6), built with the owner's decisions (section 6).", true],
  ["docs/05-questions/11-ambassador.md", "specification", "The Ambassador: the Brand System's four tiles with their choices BA1 to BA4 and BA6 to BA9, the drafts and the Style suggestions; built in part (the Style suggestions are still to build).", true],
  ["docs/05-questions/17-customer-engagement.md", "specification", "Customer Engagement as the Engagement subchapter of each Segment's chapter, its Master Tiles, the Offering's four faces and the journey rebuild; built in part (the journey rebuild is still to build).", true],
  ["docs/05-questions/20-financials-and-inventory.md", "specification", "The page Financials as one chapter of Master Tiles, the Offering Economics card, the questions RV1 and FN1, and the Inventory's changes IN1 to IN5; built in part (the questions and the Offering Economics card are still to build).", true],
  ["docs/05-questions/21-strategy.md", "specification", "Strategy: SW1, the SWOT suggestions, SC1 to SC3 and the Compass draft, Themes, Goals and Metrics linked to the plan; built in part (SW1, SC1 to SC3 and the Compass draft).", true],
  ["docs/05-questions/18-channel-fees-and-sales-forecast.md", "specification", "Channel fees on Customer Engagement (the read-only Fees on a subchannel, the UK rows) and what Sales Forecast adds (Tried it, the time to buy, the market-size check); built.", true],
  ["docs/07-research/07-delivery-and-capacity-research.md", "research", "Delivery and capacity: what the sources say, what the app asked, what was missing, and the seven additions, built as Questions 19.", true],
  ["docs/05-questions/19-capacity-and-delivery.md", "specification", "Capacity & Delivery: the Delivery tile renamed, Research 7's seven additions on the Delivery card (DV1 to DV13), the dialog and Sustainability's check, the Lumen Workshops through the Online Store, and the decisions; built in part (Sustainability's check, section 5, is still to build).", true],
  ["docs/05-questions/10-legal-starts.md", "proposal", "Legal starts: the registrations, taxes and legal expenses the Legal Entity can start from Definition and the Business pages, by country, each with its official source; the eight decisions; stages 1 to 4 built (section 6).", true],
  ["docs/05-questions/05-auto-filled-answers.md", "reference", "Auto-filled answers: every answer the app drafts, starts, offers or works out from an earlier one (about 120): the field, the kind, its sources, the code and the document that describes it.", true],
  ["docs/07-research/08-beta-questionnaire.md", "specification", "The Beta questionnaire: the 27 questions in three moments (before, as each System is completed, at the first document), each with how it helps and its i; how the answers show what to improve; why these questions; how it is built.", true],
  ["docs/07-research/09-kinds-of-app-and-systems.md", "research", "The kinds of app (web, installable web, store-packaged, web view, native) and what each system and store requires of an app (Android, iPhone and iPad, Windows, macOS, Linux), matched to Tiles.", true],
  ["docs/07-research/10-protecting-the-app.md", "research", "Protecting the app from copying and digging: what a web app exposes, the ways to protect it (obfuscation, WebAssembly, integrity checks, a server, store integrity), the law (EU copyright, trade secrets), a recommendation in layers, and the GitHub check minutes.", true],
  ["docs/07-research/11-terms-of-use-law-and-practice.md", "research", "The Terms of Use: what the law of Greece and the EU and of the six countries requires of them, what similar business-plan apps put in theirs (now in Research 23), and the changes this made to the Terms.", true],
  ["docs/07-research/13-organising-documents-and-code.md", "research", "Organising the documents and the code: the practices most recommended (one purpose for each document, an entry point for each folder, one owner for each fact, current or deleted, nothing unused), the list of ideas they give, each checked against `docs/` and `src/`, and what was applied.", true],
  ["docs/07-research/14-tables-and-touch-zoom-on-phones.md", "research", "Tables and touch zoom on phones: the kinds of table on a small screen (scrolling, stacked records, grouped list, accordion, nested, pivot) and which fits each table of Tiles, the ways people zoom a timeline with their fingers, and what was built.", true],
  ["docs/07-research/15-currencies.md", "research", "Currencies: how similar apps handle them (one currency for the plan), the practice most used, how the country of registration sets the currency in the six countries, how a cost paid in another currency fits, and the recommendation to remove the currency field and its list, with the symbol next to each amount.", true],
  ["docs/07-research/16-business-planning-apps-compared.md", "research", "Business planning apps compared: what TILES lacks against them, each with its importance (M1 to M19), a matrix of effort against value, and the split between the Beta batches and the future features; the facts about the competitors are in Research 23.", true],
  ["docs/07-research/17-help-and-data-pages.md", "research", "The help page and the data page: how apps present their help and how they keep people's data, what TILES and the website have, and what is left to design and build (Research 16, M10 and M14).", true],
  ["docs/07-research/18-welcoming-new-users.md", "research", "Welcoming new users: what the research says about first-visit tours and help, what the planning apps do, what TILES has, and a welcome for TILES (Research 16, M2).", true],
  ["docs/07-research/19-app-tour-videos.md", "research", "App tour videos: how long they last, how fast people read, picture quality, captions, how other apps' tours look, the two TILES preview videos compared, and what was changed in them (Interface 11).", true],
  ["docs/07-research/20-stopping-layout-regressions.md", "research", "Stopping layout regressions: why fixed faults come back although the tests pass, what the sources recommend (screenshot comparison, components in each state, few broad tests, cascade layers), how the tests and checks can be optimised or merged, and the plan.", true],
  ["docs/07-research/21-calendars.md", "research", "Calendars: how Google, Apple and Outlook calendars look and work, the pattern they share, the TILES Calendar today gathered in one place, the two compared, and a proposal of what to fix, change and optimise.", true],
  ["docs/07-research/22-settings.md", "research", "Settings: how Apple, Android, Windows, Notion, Google Calendar and Outlook lay out and run settings, the pattern they share, the TILES Settings today gathered in one place, the two compared, and a proposal of what to fix, change and optimise.", true],
  ["docs/07-research/23-competitors.md", "research", "The competitors in one document: who they are, what they charge and how popular they are, what they offer (needs, AI, working with others, languages, currencies), how they look and welcome a new person, their terms, how they promote themselves, what users praise and complain about, how large they are, and TILES compared.", true],
  ["docs/07-research/24-receiving-funding.md", "research", "Receiving funding: what the documents already say about funding and who owns it, how start-up funding reaches the founder in the six countries (one payment, regular payments, uneven instalments, milestones, once a year, after the spending), the Funding tile's every field and option compared, the gaps, and Periodic laid out as the Payment Plan's Instalments.", true],
  ["docs/07-research/25-figures-the-law-sets.md", "research", "Figures the law sets: every figure, list and edition in TILES that a law, a regulator or a standard sets (thresholds, fees, minimum wage, activity codes, legal forms, registrations), where each lives, when it was checked and next changes; how a register of rules in force is usually kept; the register proposed, its nightly review check, and the Review section's improvements.", true],
  ["docs/07-research/12-app-speed.md", "research", "How fast the app answers: the speed targets (Core Web Vitals, RAIL), the tools most used to check speed, the ways recommended to make a web app faster, and what was done in Tiles with its measures before and after.", true]
];
const chapter = (name) => DESIGN.filter(([p]) => p.startsWith("docs/" + name + "/")).sort(([a], [b]) => a.localeCompare(b));
const FOUNDATION = chapter("04-foundation"), QUESTIONS = chapter("05-questions"), INTERFACE = chapter("06-interface"), RESEARCH = chapter("07-research"), DESIGNS = chapter("08-design"), RECORDS = chapter("09-records");
// The old numbers (1 to 55, one sequence for all the folders) and the new ones, for reading older log rows, commits and PRs (owner, 2026-11-21: each folder has its own sequence).
const OLD_NUMBERS = [
   [1, "docs/04-foundation/01-current-design.md"],
   [2, "docs/07-research/01-references.md"],
   [3, "docs/07-research/02-research.md"],
   [4, "docs/09-records/01-log.md"],
   [5, "docs/09-records/02-to-do-list.md"],
   [6, "docs/09-records/03-catalogue-record.md"],
   [7, "docs/09-records/04-structure-tables.md"],
   [8, "docs/08-design/06-library-system.md"],
   [9, "docs/08-design/07-assets-library.md"],
   [10, "docs/08-design/11-library-log.md"],
   [11, "docs/08-design/12-app-structure-log.md"],
   [12, "docs/08-design/07-assets-library.md"],
   [13, "docs/08-design/08-components-list.md"],
   [14, "docs/08-design/09-fields-list.md"],
   [15, "docs/08-design/10-library-vs-app.md"],
   [16, "docs/06-interface/01-text-holders.md"],
   [17, "docs/06-interface/03-frequency-options.md"],
   [18, "docs/06-interface/04-reactions.md"],
   [19, "docs/06-interface/05-text-links.md"],
   [20, "docs/06-interface/02-free-text-categories.md"],
   [21, "docs/08-design/04-shared-components.md"],
   [22, "docs/06-interface/08-help-texts.md"],
   [23, "docs/06-interface/06-popups.md"],
   [24, "docs/06-interface/07-tooltips.md"],
   [25, "docs/11-ai/05-folder-plan.md"],
   [26, "docs/04-foundation/02-card-structure.md"],
   [27, "docs/05-questions/01-questionnaire-plan.md"],
   [28, "docs/05-questions/02-questionnaire-specification.md"],
   [29, "docs/05-questions/03-question-guide.md"],
   [30, "docs/07-research/04-age-limits-by-activity.md"],
   [31, "docs/07-research/05-positioning-categories.md"],
   [32, "docs/07-research/06-positioning-sources.md"],
   [33, "docs/05-questions/04-specs-and-limitations.md"],
   [34, "docs/07-research/03-lists-and-classifications.md"],
   [35, "docs/05-questions/12-segment-questions.md"],
   [36, "docs/05-questions/13-profile-questions.md"],
   [37, "docs/05-questions/07-organisation-tile.md"],
   [38, "docs/05-questions/08-positioning-tile.md"],
   [39, "docs/06-interface/09-help-texts-guide.md"],
   [40, "docs/05-questions/01-questionnaire-plan.md"],
   [41, "docs/05-questions/14-competitor-questions.md"],
   [42, "docs/05-questions/15-value-proposition.md"],
   [43, "docs/05-questions/16-offering-questions.md"],
   [44, "docs/05-questions/06-questions-register.md"],
   [45, "docs/05-questions/09-purpose-and-beliefs.md"],
   [46, "docs/05-questions/11-ambassador.md"],
   [47, "docs/05-questions/17-customer-engagement.md"],
   [48, "docs/05-questions/20-financials-and-inventory.md"],
   [49, "docs/05-questions/21-strategy.md"],
   [50, "docs/05-questions/18-channel-fees-and-sales-forecast.md"],
   [51, "docs/07-research/07-delivery-and-capacity-research.md"],
   [52, "docs/05-questions/19-capacity-and-delivery.md"],
   [53, "docs/05-questions/10-legal-starts.md"],
   [54, "docs/05-questions/05-auto-filled-answers.md"],
   [55, "docs/07-research/08-beta-questionnaire.md"]];
const ARCHIVED_DESIGN = DESIGN.filter(([p]) => p.startsWith("docs/14-archive/"));
const SPEC = [
  ["docs/03-specifications/01-identity-system/01-definition.md", "current design", "1. Identity System, 1. Definition: the master tile with its four tiles (Organisation, Early Positioning, Mission, Vision), its layout, reactions and readers, and the extra information that is neither built nor a future feature.", true],
  ["docs/03-specifications/02-brand-system/01-brand.md", "current design", "2. Brand System: the one page, its two chapters and their tiles, what each asks, reads and writes, and the rules it follows.", true],
  ["docs/03-specifications/03-business-system/README.md", "index", "The Business System: its five sections on three pages, the file, editor and data module of each, and what crosses between the pages.", true],
  ["docs/03-specifications/03-business-system/01-foundation.md", "specification", "Page 1, Foundation & Engagement, Section 1: the Foundation.", true],
  ["docs/03-specifications/03-business-system/02-channels.md", "specification", "Page 1, Foundation & Engagement, Section 2, part 1: the channels.", true],
  ["docs/03-specifications/03-business-system/03-customer-relationships.md", "specification", "Page 1, Foundation & Engagement, Section 2, part 2: customer relationships (section 18 holds a worked example and the column rules).", true],
  ["docs/03-specifications/03-business-system/04-infrastructure-and-capability.md", "specification", "Page 2, Section 3: Infrastructure & Capability.", true],
  ["docs/03-specifications/03-business-system/05-revenue-and-pricing.md", "specification", "Section 4: Revenue & Pricing, drawn on the page Financials.", true],
  ["docs/03-specifications/03-business-system/06-costs-funding-and-position.md", "specification", "Section 5: Costs, Funding & Position, drawn on the page Financials.", true],
  ["docs/03-specifications/05-inventory/README.md", "current design", "The Inventory: the help tile of Infrastructure & Capability that holds every card of the page, as tiles or a table, under one funnel.", true],
  ["docs/03-specifications/04-strategy-system/01-situation-and-direction.md", "current design", "4. Strategy System, Situation & Direction: the four Master Tiles, the cards of the Strategic Period, what the page reads and writes, and the rules it follows.", true],
  ["docs/03-specifications/06-workbook/README.md", "current design", "The Workbook: the page drawn as a dialog, and each of its sections: Business Documents, Financial Documents, Review, References and Glossary, Card Notes.", true],
  ["docs/03-specifications/07-settings/README.md", "specification", "Settings: the Settings screen (how it is drawn and the rule each part follows), the reading mode (Appearance) and Focus, all three in the header's Menu.", true],
];
const PROPOSALS = [
  ["docs/13-proposals/workspace-d-duplicate-scenarios-compare.md", "proposal", "Workspace features D, not started: duplicate an Organisation or a card, financial scenarios, compare.", true],
  ["docs/13-proposals/workspace-e-founder-helpers.md", "proposal", "Workspace features E, not started: helpers for founders (what would it take, the lender-ready check, the one-pager, glossary hints).", true],
  ["docs/13-proposals/apps-on-every-system.md", "proposal", "The app on every system, the web app built (batches 2, 3, 3b, 4a), the stores still to do: every requirement for the web app, Android and the iPhone, grouped by the work they share, and the work in batches 0 to 9.", true],

];
const ARCHIVE = [
  ["docs/engineering-phase-completion.md", "docs/14-archive/reports/engineering-phase-completion.md", "archive", "The engineering phase completion report."],
  ["docs/05-questions/02-questionnaire-specification.md", "docs/14-archive/reports/questionnaire-decisions-done-2026-11-21.md", "archive", "The rows of Questions 2, section 13 (rebuilds, moves and decisions) that were built or superseded on 2026-11-21."],
  ["docs/05-questions/03-question-guide.md", "docs/14-archive/reports/question-guide-review-2026-10-26.md", "archive", "The question guide's review of 2026-10-26 (Questions 3, sections 10 to 12): where each question stood, the conflicts decided and what was merged or deleted."],
  ["docs/14-archive/plans/2026-10-14-cleanup-and-library-plans.md", "docs/14-archive/plans/2026-10-14-cleanup-and-library-plans.md", "archive", "The clean-up and library plans of 2026-10-14 (old sections 5.6, 5.11 to 5.14 of Records 2); what is left is in Records 2."],
  ["docs/14-archive/log/log-archive-2026-07-to-10.md", "docs/14-archive/log/log-archive-2026-07-to-10.md", "archive", "Older rows of the log (Records 1): sections 4.1 and 4.4 before 2026-11-01, and sections 4.2 (the drafts' versions) and 4.5 (the task plan F to K)."],
  ["docs/14-archive/log/log-archive-2026-11-01-to-07.md", "docs/14-archive/log/log-archive-2026-11-01-to-07.md", "archive", "Older rows of the log (Records 1): sections 4.1 and 4.4 from 2026-11-01 to 2026-11-07."],
  ["docs/14-archive/log/log-archive-2026-11-08-to-10.md", "docs/14-archive/log/log-archive-2026-11-08-to-10.md", "archive", "Older rows of the log (Records 1): sections 4.1 and 4.4 from 2026-11-08 to 2026-11-10."],
  ["docs/14-archive/log/log-archive-2026-11-11-to-17.md", "docs/14-archive/log/log-archive-2026-11-11-to-17.md", "archive", "Older rows of the log (Records 1): sections 4.1 and 4.4 from 2026-11-11 to 2026-11-17."],
  ["docs/14-archive/log/log-archive-2026-11-18-to-21.md", "docs/14-archive/log/log-archive-2026-11-18-to-21.md", "archive", "Older rows of the log (Records 1): section 4.1 from 2026-11-18 to 2026-11-21."],
  ["docs/14-archive/log/log-archive-2026-11-22-to-28.md", "docs/14-archive/log/log-archive-2026-11-22-to-28.md", "archive", "Older rows of the log (Records 1): section 4.1 from 2026-11-22 to 2026-11-28."],
  ["docs/14-archive/log/log-archive-2026-11-29-to-12-05.md", "docs/14-archive/log/log-archive-2026-11-29-to-12-05.md", "archive", "Older rows of the log (Records 1): section 4.1 from 2026-11-29 to 2026-12-05."],
  ["docs/08-design/02-layout-rules.md", "docs/14-archive/log/layout-rules-history.md", "archive", "The history of the layout rules (Design 2): the words a later decision replaced and the old citation map, moved out on 2026-12-09 so Design 2 holds the rules in force only."],
  ["docs/14-archive/proposals/card-links.md", "docs/14-archive/proposals/card-links.md", "archive", "Proposal: which partner and supplier groups each resource group could link to, and which partners, suppliers and resources could link to each activity group (formerly Questions 14; not built)."],
  ["docs/14-archive/proposals/cost-section-proposal.md", "docs/14-archive/proposals/cost-section-proposal.md", "archive", "Proposal: what the Cost section should record (the page was built afterwards)."],
  ["docs/14-archive/proposals/competitor-and-value-proposition-2026-11-03.md", "docs/14-archive/proposals/competitor-and-value-proposition-2026-11-03.md", "archive", "The Competitor card and the Value Proposition tile as proposed on 2026-11-03; what is built is Questions 14 and 15."],
  ["docs/14-archive/proposals/segment-questions-g-list-2026-10-23.md", "docs/14-archive/proposals/segment-questions-g-list-2026-10-23.md", "archive", "The Segment card's earlier design (the G-list of 2026-10-23, ids G1 to G25); the questions as built are Questions 12."],
  ["docs/14-archive/proposals/segment-by-selection-proposal.md", "docs/14-archive/proposals/segment-by-selection-proposal.md", "archive", "Proposal: building a Customer Segment by selection (not built)."],
  ["docs/14-archive/proposals/responsive-layout-2026-11-23.md", "docs/14-archive/proposals/responsive-layout-2026-11-23.md", "archive", "The responsive layout as proposed on 2026-11-23 (four tiers from monitor to phone); approved and built the same night, its rules are Design 2, sections 4 and 23."],
  ["docs/14-archive/proposals/app-review-2026-11-21.md", "docs/14-archive/proposals/app-review-2026-11-21.md", "archive", "The whole app reviewed on 2026-11-21: 21 measured items; what is left of it is Records 2, 5.6."],
  ["docs/14-archive/proposals/shared-workspace.md", "docs/14-archive/proposals/shared-workspace.md", "archive", "Proposal: Shared Workspace, working together without a server (not built)."]
];

// 3. the index
const row = ([p, kind, what]) => "| [" + p.replace(/^docs\//, "") + "](" + p.replace(/^docs\//, "") + ") | " + kind + " | " + what + " | " + date(p) + " |";
const ar = ARCHIVE.map(([, to, kind, what]) => [to, kind, what]);
const table = (list) => "| Document | Kind | What it holds | Updated |\n|---|---|---|---|\n" + list.map(row).join("\n") + "\n";

const slug = (h) => h.toLowerCase().replace(/[^a-z0-9 _-]/g, "").replace(/ /g, "-");
const archiveRows = [...ARCHIVED_DESIGN.map(([p, k, w]) => [p, k, w]), ...ar];
const CHAPTERS = [
  ["The standard of the documents", "How the documents are numbered, headed and written.", STANDARD],
  ["The app (`01-app/`)", "How the app is entered, its Systems and pages, the places in it, and the terms.", APP],
  ["The user guide (`02-guide/`)", "How a founder uses the app, step by step, and an overview of the app, its specifications and its future features.", GUIDE],
  ["The specifications (`03-specifications/`)", "The pages of the four Systems (Identity, Brand, Business, Strategy), the Inventory, the Workbook and the Settings.", SPEC],
  ["The design of the Foundation (`04-foundation/`, Foundation 1 and " + FOUNDATION.length + ")", "The single description of the Foundation capability (1) and its Part F, the card structure (2), from which the structure tables and the catalogue record are generated.", FOUNDATION],
  ["The questions (`05-questions/`, Questions 1 to " + QUESTIONS.length + ")", "How the questions work, then one document for each tile in the order the app shows them. **How they work:** 1 (the plan, the order of work and, in section 11, the form of a tile document), 2 (every question, the connections and the evidence), 3 (the flow), 4 (the first published version and what is left for later), 5 (every auto-filled answer), 6 (every question in one table with its permanent code, generated). **Identity System:** 7 (the Organisation), 8 (Positioning), 9 (Purpose & Beliefs), 10 (the legal starts). **Brand System:** 11 (the Ambassador). **Business System:** 12 (the Segment), 13 (the Profile), 14 (the Competitor), 15 (the Value Proposition), 16 (the Offering), 17 (Customer Engagement), 18 (channel fees and Sales Forecast), 19 (Capacity & Delivery), 20 (Financials and the Inventory). **Strategy System:** 21. **How to word them:** Interface 9 and, in Questions 2, sections 3 and 4.", QUESTIONS],
  ["The interface (`06-interface/`, Interface 1 to " + INTERFACE.length + ")", "The smaller things every screen shares, down to the smallest text: the text holders (1), the free texts (2), the Frequency options (3), the reactions (4), the text links (5), the pop-ups (6), the tooltips (7), the help texts (8), the guide to what an \"i\" says (9), the symbols of the Capabilities and the Systems (10) and the first visit (11). The shared components and the colours are in the design system (Design 4 and 5).", INTERFACE],
  ["The research and the sources (`07-research/`, Research 1 to " + RESEARCH.length + ")", "The source register (1), the research behind the design (2), the lists and classifications (3), age limits (4), the owner's positioning data and its sources (5, 6), delivery and capacity (7), the Beta questionnaire that asks the founders (8), the kinds of app and what each system requires (9), protecting the app from copying (10), the Terms of Use (11), how fast the app answers (12), how the documents and the code are organised (13), tables and touch zoom on phones (14), the currencies (15), what TILES lacks against the planning apps (16), the help and data pages (17), welcoming new users (18), app tour videos (19), stopping layout regressions (20), calendars (21), settings (22), the competitors (23) and receiving funding (24).", RESEARCH],
  ["The design system (`08-design/`, Design 1 to " + DESIGNS.length + ")", "Every rule of how the app looks, in one place: the map of who owns which rule (1, read it first), the layout rules with the type table and the layout check (2), the numbers of each shared part (3), the shared components (4), the colours (5), the library system (6), the assets library with the component defaults (7), the generated lists of components and fields (8, 9), the library measured against the app (10), and the library's two logs (11, 12). Until 2026-12-13 these were AI 9 and 10, Interface 1 and 13, the map at `docs/design-system.md` and Library 1 to 7; the old names stay in the log and the archive, and are listed at the end of this index.", DESIGNS],
  ["The records (`09-records/`, Records 1 to " + RECORDS.length + ")", "The log of every change (1), what has not been done (2), and the generated catalogue record and structure tables (3, 4).", RECORDS],
  ["The tests (`10-testing/`)", "What the app's tests check, file by file, and how they run.", TESTING],
  ["Rules for the assistant (`11-ai/`)", "Standing rules, references and playbooks for an AI assistant working on the project, the code map and the folder plan.", AI],
  ["The marketing (`12-marketing/`)", "Everything that presents TILES to the people who may use it: the marketing plan (1), the store text (2) and the promotional video (3) and the pricing strategy (4), and later the screenshots plan and the founders' quotes.", MARKETING],
  ["The proposals (`13-proposals/`)", "Plans that are still open and not started; each leaves for the archive when it is built or replaced.", PROPOSALS],
  ["The archive (`14-archive/`)", "Documents that are finished or replaced; each is kept for its information.", "| Document | Kind | What it holds | Updated |\n|---|---|---|---|\n" + archiveRows.map(row).join("\n") + "\n\n**The old numbers.** Until 2026-11-21 the design documents had one sequence (1 to 55); 12, 25 and 40 had been retired. What each old number is now:\n\n| Old | Now |\n|---|---|\n" + OLD_NUMBERS.map(([n, p]) => "| " + n + " | [" + p.replace(/^docs\//, "") + "](" + p.replace(/^docs\//, "") + ") |").join("\n") + "\n\n**The old names of the design system.** On 2026-12-13 the documents of the design system were gathered on one shelf, `08-design/` (owner, 2026-12-13: \"Should not they be more organised and gathered together at least under the same folder?\"). The log and the archive keep the old names; what each is now:\n\n| Old | Now |\n|---|---|\n| AI 9 | Design 2, [08-design/02-layout-rules.md](08-design/02-layout-rules.md) |\n| AI 10 | Design 3, [08-design/03-layout-assets.md](08-design/03-layout-assets.md) |\n| AI 11 | AI 9, [11-ai/09-github-process.md](11-ai/09-github-process.md) |\n| Interface 1 | Design 4, [08-design/04-shared-components.md](08-design/04-shared-components.md) |\n| Interface 2 to 12 | Interface 1 to 11, [06-interface/README.md](06-interface/README.md) |\n| Interface 13 | Design 5, [08-design/05-colours.md](08-design/05-colours.md) |\n| Library 1 to 7 | Design 6 to 12, [08-design/README.md](08-design/README.md) |\n| the map, `docs/design-system.md` | Design 1, [08-design/01-design-system-map.md](08-design/01-design-system-map.md) |\n"]
];
const idx = `# The documents of NorthStardustStudio

Status: **index**, written ${new Date().toISOString().slice(0, 10)}. One line per document: where it is, what kind it is, what it holds, when it last changed (the date of its last commit).

## How the documents are kept

- **A change is written in the log** (\`09-records/01-log.md\`), newest row on top, and nowhere else. The other documents **describe the present**: each says what is true now, under a dated heading, the newest on top, with its own status line (kind and date) under the title.
- **Kinds**: each document has one kind, given in its status line and in the tables below; the fourteen kinds and what each means are in [standard.md](standard.md), section 2.
- **The standard**: every document follows [standard.md](standard.md) (numbering, the head, the kinds, how a document is written); \`npm run docs:standard\` checks it, and each chapter folder has a README written from the same data.
- **Where the code and a document disagree, the latest dated decision wins** ([standard.md](standard.md), section 3); names of files and functions follow the code. The checks that keep them honest: \`npm run docs:check\` (generated sections), \`npm run tables:check\`, \`npm run library:check\`, and the document-reference test (five documents name only properties, classes and files the code has).
- **This index is written by \`npm run docs:index\`** (the lists are in \`tools/scripts/docs/write-index.mjs\`; a new document is added there). Do not edit it by hand.
- **Who reads what**: an assistant starts with \`11-ai/README.md\`; the owner starts with \`01-app/01-contents.md\` (the map), \`09-records/02-to-do-list.md\` (the to-do list), \`02-guide/03-future-features.md\` (the ideas for after Version 1) and \`09-records/01-log.md\` (what changed).

## Contents

${CHAPTERS.map(([title, , ], i) => (i + 1) + ". [" + title.replace(/ \(`[^`]*`\)$/, "") + "](#" + slug((i + 1) + ". " + title) + ")").join("\n")}

The documents stand on fourteen numbered shelves, one folder each, in the order a reader needs them: the app and its guide, the specifications of its pages, the design (Foundation, Questions, Interface), the research, the library and the records, then the tests, the assistant's rules, the marketing, the proposals and the archive. Each shelf has its own sequence from 1, in the order the app shows things (the questions run Identity, Brand, Business, Strategy). A document is cited by its shelf's name and its number, "Questions 2" or "Design 4" (the shelf's number is left out); the number is in the file name and, on the design shelves (04 to 09), in the title. Until 2026-12-11 the shelves were \`app/\`, \`guide/\`, \`specifications/\`, \`design/foundation/\` to \`design/records/\`, \`testing/\`, \`ai/\`, \`marketing/\`, \`proposals/\` and \`archive/\`, with the design-system map at \`design/README.md\`. Until 2026-11-21 the documents had one sequence for all the folders (1 to 55); the old numbers are in the last table here, for reading older log rows, commits and PRs. The alphabetical index of the subjects is [index.md](index.md); the index of the places in the app is [01-app/02-index.md](01-app/02-index.md); the terms are in [01-app/03-glossary.md](01-app/03-glossary.md).

${CHAPTERS.map(([title, blurb, list], i) => "## " + (i + 1) + ". " + title + "\n\n" + blurb + "\n\n" + (typeof list === "string" ? list : table(list))).join("\n")}
`;


{
    const byFolder = {};
    for (const [p] of DESIGN) { const m = /^docs\/(0[4-9]-[a-z]+)\/(\d\d)-/.exec(p); if (m) (byFolder[m[1]] ??= []).push(+m[2]); }
    for (const [folder, nums] of Object.entries(byFolder)) {
        nums.sort((x, y) => x - y);
        if (nums.some((n, i) => n !== i + 1)) { console.error("docs/" + folder + ": not numbered 1 to " + nums.length + " without a gap or a repeat: " + nums.join(", ")); process.exit(1); }
    }
}
writeFileSync(R + "docs/README.md", idx);
console.log("docs/README.md written");

// 5. a README on each design shelf (docs/04-foundation/ to docs/09-records/README.md), from the same data
{
    const chapterDefs = [["04-foundation", "The design of the Foundation", FOUNDATION], ["05-questions", "The questions", QUESTIONS], ["06-interface", "The interface", INTERFACE], ["07-research", "The research and the sources", RESEARCH], ["08-design", "The design system", DESIGNS], ["09-records", "The records", RECORDS]];
    const rowIn = ([p, kind, what]) => "| [" + p.split("/").pop() + "](" + p.split("/").pop() + ") | " + kind + " | " + what + " | " + date(p) + " |";
    for (const [name, title, list] of chapterDefs) {
        const nums = list.map(([p]) => +/\/(\d\d)-[^/]+$/.exec(p)[1]).sort((x, y) => x - y);
        // (Runs of numbers written as ranges: 27 to 29, 33, 35 to 38.)
        const runs = nums.reduce((all, n) => (all.length && all[all.length - 1][1] === n - 1 ? all[all.length - 1][1] = n : all.push([n, n]), all), []).map(([a, b]) => a === b ? String(a) : b === a + 1 ? a + ", " + b : a + " to " + b);
        const scope = CHAPTERS.find(([heading]) => heading.includes("`" + name + "/`"))[1];
        const word = name.slice(3, 4).toUpperCase() + name.slice(4);
        const text = ["# " + title + " (" + word + " " + (runs.length > 1 ? runs.slice(0, -1).join(", ") + " and " + runs[runs.length - 1] : runs[0]) + ")", "",
            "Status: **index**, written " + new Date().toISOString().slice(0, 10) + ". Written by `npm run docs:index` from `tools/scripts/docs/write-index.mjs`; do not edit by hand.", "",
            scope, "",
            "The standard for these documents is [the standard of the documents](../standard.md); the contents of all the documents are [README.md](../README.md) and the alphabetical index is [index.md](../index.md).", "",
            "| Document | Kind | What it holds | Updated |", "|---|---|---|---|", ...list.map(rowIn), ""].join("\n");
        writeFileSync(R + "docs/" + name + "/README.md", text);
    }
    console.log("chapter READMEs written");
}


// 4. the subject index (docs/index.md): topic -> where it is described
const TOPICS = [["Accessibility (user needs)", [["Research 5 section 3", "07-research/05-positioning-categories.md"], ["Questions 4 (future)", "05-questions/04-specs-and-limitations.md"]]], ["Activities and codes (classifications)", [["Research 3 sections 5.7 to 5.10", "07-research/03-lists-and-classifications.md"], ["Questions 7 section 4 (was Questions 2, 8.5)", "05-questions/07-organisation-tile.md"]]], ["Age limits by activity and country", [["Research 4", "07-research/04-age-limits-by-activity.md"], ["Research 5 section 10.2", "07-research/05-positioning-categories.md"]]], ["Age stages", [["Research 5 section 10.1", "07-research/05-positioning-categories.md"]]], ["App, contents", [["app/contents", "01-app/01-contents.md"]]], ["App, places (index)", [["app/index", "01-app/02-index.md"]]], ["User guide (how to use the app)", [["guide/user-guide", "02-guide/01-user-guide.md"]]], ["Archive", [["README, the archive", "README.md"]]], ["Proposals (open, not started)", [["README, the proposals", "README.md"]]], ["Standard of the documents", [["standard", "standard.md"]]], ["Assets library", [["Design 6", "08-design/06-library-system.md"], ["Design 7", "08-design/07-assets-library.md"]]], ["Audience (Identity)", [["Questions 8 section 4 (was Questions 2, 8.2)", "05-questions/08-positioning-tile.md"]]], ["Business stage and Opening Date", [["Questions 2 section 8.2a", "05-questions/02-questionnaire-specification.md"]]], ["Buyer category and life stage", [["Questions 4 section 5", "05-questions/04-specs-and-limitations.md"], ["Research 5", "07-research/05-positioning-categories.md"]]], ["Business System pages", [["specifications", "03-specifications/03-business-system/README.md"]]], ["Card kinds", [["card-kinds", "11-ai/08-card-kinds.md"]]], ["Card structure", [["Foundation 2", "04-foundation/02-card-structure.md"], ["layout-rules section 8", "08-design/02-layout-rules.md"]]], ["Caregiving", [["Research 5 section 4", "07-research/05-positioning-categories.md"]]], ["Catalogue record", [["Records 3", "09-records/03-catalogue-record.md"]]], ["Change history (log)", [["Records 1", "09-records/01-log.md"], ["archive (before 2026-11-01)", "14-archive/log/log-archive-2026-07-to-10.md"], ["archive (2026-11-01 to 07)", "14-archive/log/log-archive-2026-11-01-to-07.md"], ["archive (2026-11-08 to 10)", "14-archive/log/log-archive-2026-11-08-to-10.md"], ["archive (2026-11-11 to 17)", "14-archive/log/log-archive-2026-11-11-to-17.md"], ["archive (2026-11-18 to 21)", "14-archive/log/log-archive-2026-11-18-to-21.md"], ["archive (2026-11-22 to 28)", "14-archive/log/log-archive-2026-11-22-to-28.md"], ["archive (2026-11-29 to 12-05)", "14-archive/log/log-archive-2026-11-29-to-12-05.md"]]], ["Colour map of the pages", [["Foundation 1 Part I", "04-foundation/01-current-design.md"]]], ["Colours (the guide: every colour by part, its token, values and contrast)", [["Design 5", "08-design/05-colours.md"], ["Design 2 sections 2 and 8", "08-design/02-layout-rules.md"]]], ["Components, defaults", [["Design 7, Defaults", "08-design/07-assets-library.md"]]], ["Components, list", [["Design 8", "08-design/08-components-list.md"]]], ["Components, shared", [["Design 4", "08-design/04-shared-components.md"]]], ["Cost model", [["Foundation 1 Part D", "04-foundation/01-current-design.md"]]], ["Countries of the first version", [["Questions 4 section 3", "05-questions/04-specs-and-limitations.md"]]], ["Customer Engagement", [["Questions 17 (built in part)", "05-questions/17-customer-engagement.md"], ["specifications, page 1 (Engagement)", "03-specifications/03-business-system/02-channels.md"], ["Questions 17 section 6 (was Questions 2, 7)", "05-questions/17-customer-engagement.md"]]], ["Differentiation and Outcome", [["Questions 8 section 4 (was Questions 2, 8.2)", "05-questions/08-positioning-tile.md"]]], ["Dual-Intent Buyer, Proxy Buyer", [["Research 5 section 10.5", "07-research/05-positioning-categories.md"], ["Questions 4 section 5", "05-questions/04-specs-and-limitations.md"]]], ["End User questions", [["Research 5 section 9", "07-research/05-positioning-categories.md"], ["Questions 8 section 4 (was Questions 2, 8.2)", "05-questions/08-positioning-tile.md"]]], ["Fields, list", [["Design 9", "08-design/09-fields-list.md"]]], ["First version", [["Questions 4", "05-questions/04-specs-and-limitations.md"]]], ["Folders of the repository", [["ai/folder-plan", "11-ai/05-folder-plan.md"]]], ["Free texts", [["Interface 2", "06-interface/02-free-text-categories.md"], ["Interface 1 (text holders)", "06-interface/01-text-holders.md"]]], ["Frequency options", [["Interface 3", "06-interface/03-frequency-options.md"]]], ["Future features", [["Questions 4", "05-questions/04-specs-and-limitations.md"]]], ["Glossary", [["app/glossary", "01-app/03-glossary.md"]]], ["Help texts", [["Interface 8 (as built)", "06-interface/08-help-texts.md"], ["Interface 9 (what an \"i\" says)", "06-interface/09-help-texts-guide.md"]]], ["Layout rules and the layout check", [["layout-rules", "08-design/02-layout-rules.md"]]], ["Legal forms", [["Questions 4 section 3", "05-questions/04-specs-and-limitations.md"]]], ["Library log", [["Design 11", "08-design/11-library-log.md"], ["archive", "14-archive/log/library-log-archive.md"], ["Design 12 (app structure)", "08-design/12-app-structure-log.md"]]], ["Market structure (single- and multi-sided)", [["Questions 8 section 4 (was Questions 2, 8.2)", "05-questions/08-positioning-tile.md"], ["Questions 4 (multi-sided is future)", "05-questions/04-specs-and-limitations.md"]]], ["To-do list (Beta and Version 1)", [["Records 2", "09-records/02-to-do-list.md"]]], ["Pop-ups", [["Interface 6", "06-interface/06-popups.md"]]], ["Positioning", [["Questions 8 (the tile as built)", "05-questions/08-positioning-tile.md"], ["Questions 8 section 4 (was Questions 2, 8.2)", "05-questions/08-positioning-tile.md"], ["Research 5", "07-research/05-positioning-categories.md"]]], ["Profile card", [["Questions 13 (as built)", "05-questions/13-profile-questions.md"], ["Questions 2 section 6.4", "05-questions/02-questionnaire-specification.md"]]], ["Purposes of an offering", [["Research 5 sections 7 and 10.4", "07-research/05-positioning-categories.md"]]], ["Reactions (hover, press, focus)", [["Interface 4", "06-interface/04-reactions.md"]]], ["References and sources", [["Research 1", "07-research/01-references.md"], ["Research 6 (positioning)", "07-research/06-positioning-sources.md"]]], ["Relationships (buyer and user)", [["Research 5 section 6", "07-research/05-positioning-categories.md"], ["Questions 4 section 5", "05-questions/04-specs-and-limitations.md"]]], ["Research", [["Research 2", "07-research/02-research.md"], ["Research 4", "07-research/04-age-limits-by-activity.md"], ["Research 6", "07-research/06-positioning-sources.md"], ["the research chapter", "07-research/README.md"]]], ["Organising the documents and the code (practices, the list)", [["Research 13", "07-research/13-organising-documents-and-code.md"], ["the standard", "standard.md"]]], ["Tables and touch zoom on phones", [["Research 14", "07-research/14-tables-and-touch-zoom-on-phones.md"]]], ["Calendar (how it works, compared with common calendars, the proposal)", [["Research 21", "07-research/21-calendars.md"], ["Guide 1 section 4.7", "02-guide/01-user-guide.md"]]], ["Figures the law sets (register of rules in force, review dates)", [["Research 25", "07-research/25-figures-the-law-sets.md"]]], ["Funding, how it is received (schedules, Periodic as instalments)", [["Research 24", "07-research/24-receiving-funding.md"], ["specifications, Business System", "03-specifications/03-business-system/06-costs-funding-and-position.md"]]], ["Currencies (one currency, from the country)", [["Research 15", "07-research/15-currencies.md"], ["specifications, Business System", "03-specifications/03-business-system/README.md"]]], ["Competitors (who they are, prices, features, terms, promotion, size, TILES compared)", [["Research 23", "07-research/23-competitors.md"], ["Research 16 (what TILES lacks)", "07-research/16-business-planning-apps-compared.md"], ["Guide 3", "02-guide/03-future-features.md"]]], ["Help page and data page (FAQ, how the data is kept)", [["Research 17", "07-research/17-help-and-data-pages.md"]]], ["Welcome and first visit (onboarding)", [["Research 18", "07-research/18-welcoming-new-users.md"], ["Interface 11", "06-interface/11-first-visit-tour.md"], ["Research 19 (the tour videos)", "07-research/19-app-tour-videos.md"]]], ["Marketing (the plan, the store text, the promotional video, where to promote, pricing)", [["marketing/plan", "12-marketing/01-marketing-plan.md"], ["marketing/store-text", "12-marketing/02-store-text.md"], ["marketing/promo-video", "12-marketing/03-promo-video.md"], ["marketing/pricing", "12-marketing/04-pricing-strategy.md"]]], ["Capabilities after the Foundation (Value Delivery, Information, Organisation, Communication, Performance)", [["Guide 3 section 12", "02-guide/03-future-features.md"]]], ["Rule 14 (lists come from documents)", [["Questions 2 section 3", "05-questions/02-questionnaire-specification.md"]]], ["Segment card", [["Questions 12 (as built)", "05-questions/12-segment-questions.md"], ["Questions 2 section 6.3", "05-questions/02-questionnaire-specification.md"]]], ["Shared components", [["Design 4", "08-design/04-shared-components.md"]]], ["Structure tables", [["Records 4", "09-records/04-structure-tables.md"]]], ["Text holders", [["Interface 1", "06-interface/01-text-holders.md"]]], ["Text links", [["Interface 5", "06-interface/05-text-links.md"]]], ["Tile and card pattern", [["layout-rules sections 6, 8 to 10", "08-design/02-layout-rules.md"]]], ["Tooltips", [["Interface 7", "06-interface/07-tooltips.md"]]], ["Symbols of the Capabilities, the Systems and the Resources (icons)", [["Interface 10", "06-interface/10-symbols.md"]]], ["Speed of the app (targets, tools, what was done)", [["Research 12", "07-research/12-app-speed.md"], ["AI 3, How fast it answers", "11-ai/03-toolchain-and-verification-playbook.md"]]], ["Verification (what to run after a change)", [["toolchain playbook", "11-ai/03-toolchain-and-verification-playbook.md"]]], ["Tests (what each one checks)", [["testing/app-tests-guide", "10-testing/01-app-tests-guide.md"], ["Research 20 (stopping layout regressions)", "07-research/20-stopping-layout-regressions.md"]]], ["Organisation tile", [["Questions 7 (as built)", "05-questions/07-organisation-tile.md"], ["Questions 7 section 4 (was Questions 2, 8.5)", "05-questions/07-organisation-tile.md"]]], ["Tile documents (the form and the list)", [["Questions 1 section 11", "05-questions/01-questionnaire-plan.md"]]], ["Competitor card", [["Questions 14 (as built)", "05-questions/14-competitor-questions.md"], ["Questions 2 section 6.6", "05-questions/02-questionnaire-specification.md"]]], ["Value Proposition", [["Questions 15 (built in part)", "05-questions/15-value-proposition.md"], ["Questions 2 section 6.7", "05-questions/02-questionnaire-specification.md"]]], ["Offering card", [["Questions 16 (built in part)", "05-questions/16-offering-questions.md"], ["Questions 2 section 6.8", "05-questions/02-questionnaire-specification.md"]]], ["Card links (proposal)", [["archive", "14-archive/proposals/card-links.md"]]], ["Lists and classifications", [["Research 3", "07-research/03-lists-and-classifications.md"]]], ["Purpose & Beliefs (Mission, Vision, Values, Principles, Philosophy, Manifesto)", [["Questions 9 (as built)", "05-questions/09-purpose-and-beliefs.md"], ["Questions 2 section 8.1", "05-questions/02-questionnaire-specification.md"]]], ["Ambassador (Brand)", [["Questions 11 (built in part)", "05-questions/11-ambassador.md"], ["specifications, Brand System", "03-specifications/02-brand-system/01-brand.md"]]], ["Financial pages and Inventory (tiles)", [["Questions 20 (built in part)", "05-questions/20-financials-and-inventory.md"], ["specifications, the Inventory", "03-specifications/05-inventory/README.md"]]], ["Strategy (SWOT, Compass, Themes, Metrics)", [["Questions 21 (built in part)", "05-questions/21-strategy.md"], ["specifications, Strategy System", "03-specifications/04-strategy-system/01-situation-and-direction.md"]]], ["Questions, the plan and the guide", [["Questions 6 (the register: every question and its code)", "05-questions/06-questions-register.md"], ["Questions 1", "05-questions/01-questionnaire-plan.md"], ["Questions 3", "05-questions/03-question-guide.md"], ["Questions 2", "05-questions/02-questionnaire-specification.md"]]], ["Channel fees and Sales Forecast additions", [["Questions 18", "05-questions/18-channel-fees-and-sales-forecast.md"], ["Settings", "03-specifications/07-settings/README.md"]]], ["Delivery and capacity", [["Questions 19 (Capacity & Delivery, built in part)", "05-questions/19-capacity-and-delivery.md"], ["Research 7 (research)", "07-research/07-delivery-and-capacity-research.md"]]], ["Legal starts (registrations, taxes, legal expenses)", [["Questions 10", "05-questions/10-legal-starts.md"]]], ["Auto-filled answers (drafts, starts, worked-out figures)", [["Questions 5", "05-questions/05-auto-filled-answers.md"]]], ["Beta questionnaire", [["Research 8 (proposal)", "07-research/08-beta-questionnaire.md"]]], ["Workbook (Business and Financial Documents, Review, References, Glossary, Card Notes)", [["specifications, the Workbook", "03-specifications/06-workbook/README.md"]]], ["Settings (Preferences, the Organisation's settings, Appearance, Focus)", [["specifications, Settings", "03-specifications/07-settings/README.md"], ["Research 22 (compared with common apps, the proposal)", "07-research/22-settings.md"]]], ["Brand System pages", [["specifications", "03-specifications/02-brand-system/01-brand.md"]]], ["Strategy System pages", [["specifications", "03-specifications/04-strategy-system/01-situation-and-direction.md"]]], ["Identity System pages", [["specifications", "03-specifications/01-identity-system/01-definition.md"]]], ["Inventory", [["specifications", "03-specifications/05-inventory/README.md"], ["Questions 20 (IN1 to IN5)", "05-questions/20-financials-and-inventory.md"]]], ["Future features (after Version 1)", [["Guide 3", "02-guide/03-future-features.md"]]]
];
{
    const missing = TOPICS.flatMap(([, refs]) => refs.map(r => r[1])).filter(f => !existsSync(R + "docs/" + f));
    if (missing.length) { console.error("index.md: missing files " + [...new Set(missing)].join(", ")); process.exit(1); }
    const sorted = [...TOPICS].sort((x, y) => x[0].localeCompare(y[0]));
    const out = ["# Index of the documents", "", "Status: **index**, written " + new Date().toISOString().slice(0, 10) + ", written by `npm run docs:index` (the subjects are in `tools/scripts/docs/write-index.mjs`; do not edit by hand). An alphabetical list of subjects and where each is described. The contents by chapter are in [README.md](README.md); the places in the app are in [01-app/02-index.md](01-app/02-index.md); the terms are in [01-app/03-glossary.md](01-app/03-glossary.md).", ""];
    let letter = "";
    for (const [topic, refs] of sorted) {
        const l = topic[0].toUpperCase();
        if (l !== letter) { letter = l; out.push("## " + l, ""); }
        out.push("- **" + topic + "**: " + refs.map(([label, f]) => "[" + label + "](" + f + ")").join("; "));
    }
    writeFileSync(R + "docs/index.md", out.join("\n") + "\n");
    console.log("docs/index.md written");
}

