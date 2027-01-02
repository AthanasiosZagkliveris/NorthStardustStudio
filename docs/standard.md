# The standard of the documents

Status: **rules**, written 2026-10-29. How a document in `docs/` is named, numbered, headed, written and kept. The check `npm run docs:standard` enforces the parts that can be checked (marked **checked**). The contents of the documents are in `README.md`; the alphabetical index is `index.md`.

## 1. Where a document goes

The documents stand on fourteen numbered shelves, one folder each, in the order a reader needs them: what the app is and how it is used (01, 02), what each page asks and shows (03), the design (04 to 06), the research behind it (07), the library and the records (08, 09), how it is tested and built (10, 11), how it is presented (12), what is planned (13) and what is kept (14). A shelf is named `NN-name` (checked: 01 to 14, no gap); a document on it is cited by the shelf's name without its number ("Questions 2", "Design 2").

| Shelf | Cited as | Holds | Naming |
|---|---|---|---|
| `docs/` | | The contents (`README.md`), the alphabetical index of the subjects (`index.md`) and this standard | plain names |
| `docs/01-app/` | App | The app: its contents, the index of its places, the glossary | `NN-name.md` |
| `docs/02-guide/` | Guide | The user guide: how a founder uses the app, step by step, the overview of the app and its future features | `NN-name.md` |
| `docs/03-specifications/NN-system/` | the page's file | The pages of each System (`01-identity-system/` to `04-strategy-system/`). A System of several pages has a README (the Business System); a System of one page opens its page file with what the System holds and what crosses it | `NN-name.md` (NN is the page's place in the pages rail) |
| `docs/03-specifications/05-inventory/`, `06-workbook/`, `07-settings/` | the README | The Inventory, the Workbook (one section of the file for each of its sections) and the Settings (with Settings screen), one README each | `README.md` |
| `docs/04-foundation/` | Foundation | The single description of the Foundation and its card structure | `NN-name.md` |
| `docs/05-questions/` | Questions | How the questions work, then the questions of each tile in the order the app shows them | `NN-name.md` |
| `docs/06-interface/` | Interface | What every screen shares: the shared components, the texts, reactions, links, pop-ups, tooltips, help texts and what an "i" says, the symbols, the first visit and the colours | `NN-name.md` |
| `docs/07-research/` | Research | The sources, the research, the owner's data as given, the lists and classifications, the Beta questionnaire and the research behind each later decision | `NN-name.md` |
| `docs/08-design/` | Design | The design system: the map of which document owns each design fact (Design 1, read it first), the layout rules, the sizes of each part, the shared components, the colours, the library system, the assets library, its generated lists and its two logs | `NN-name.md` |
| `docs/09-records/` | Records | The log, the to-do list, and the generated catalogue record and structure tables | `NN-name.md` |
| `docs/10-testing/` | Testing | What the app's tests check, file by file, and which layout rule has a check | `NN-name.md` |
| `docs/11-ai/` | AI | Rules, references and playbooks for an AI assistant, the layout rulebook, the code map and the folder plan, with a README that maps them | `NN-name.md` |
| `docs/12-marketing/` | Marketing | Everything that presents TILES: the marketing plan, the store text, the promotional video, the pricing strategy | `NN-name.md` |
| `docs/13-proposals/` | by name | Plans still open; one leaves for the archive when it is built or replaced | plain names, by subject |
| `docs/14-archive/` | the archive | One document, `archive.md`: each finished or replaced document with where its information lives now and a link to its full text in the history, the words the code cites, the facts held nowhere else and the layout rules' history | `archive.md` |

The numbers of the documents on each shelf are in the index (`README.md`), never repeated here. Until 2026-12-11 the shelves were unnumbered: `app/`, `guide/`, `specifications/`, `design/foundation/`, `design/questions/`, `design/interface/`, `design/research/`, `design/library/`, `design/records/`, `testing/`, `ai/`, `marketing/`, `proposals/` and `archive/`, and the design-system map was `design/README.md`; older log rows, commits and pull requests use those paths.

**Numbering** (checked): each shelf has its own sequence, 1 to N with no gap or repeat, in the order the app shows things (the questions run Identity, Brand, Business, Strategy, each in the order of its pages and tiles). The number is in the file name (two digits) and in the title, and a document is cited by its folder and number ("Questions 2", "Design 4"). A new document goes where it belongs in its folder's order, and the documents after it move up one, with every citation updated in the same change (`docs:check` finds a citation left behind by its broken link or anchor). A document that leaves the numbered set (to `13-proposals/` or the archive) takes a plain name and the folder closes the gap. Until 2026-11-21 the documents had one sequence for all the folders; the index lists the old numbers. The other folders number their files the same way, by the app's order or a logical one, without the number in the title: `03-specifications/` (the Systems in the app's order, then the Inventory, the Workbook and the Settings, and each System's pages in the app's order), `11-ai/` (the rules, then how to work, then the references), `01-app/`, `02-guide/` and `10-testing/` (checked; owner, 2026-11-21: "Number all of them"). A README keeps its name; `13-proposals/` go by their subject, and `14-archive/` holds the one document `archive.md` (owner, 2026-12-27: "keep only the necessary information of the Archive, in a single doc"). A document that is finished or replaced gets a row in the archive's section 2 and leaves its shelf in the same change; its full text stays in the history. (Owner, 2026-11-21: "Could the files be numbered and named according to the app sequence or a logical order?" and "Every folder should have its own sequences"; this replaces "Keep the numbers" of the same day.)

**Topics** (checked): the Research shelf mixes several subjects, so each Research document has exactly one topic, kept in `RESEARCH_TOPICS` in `tools/scripts/docs/write-index.mjs`, and the shelf's README groups the documents by it. The topics are Sources & lists, Law, Business, Similar apps, Screens & behaviour, The app's technology, and Beta. A new topic is added only when no existing one fits. The number of a document does not change with its topic.

**Question codes** (checked): codes are permanent ids, not positions. Never renumber; reorder freely; the register (Questions 6) shows the order. A new question takes the next free code; a retired code stays listed as retired with what replaced it. The codes are kept in `tools/scripts/docs/questions-register.mjs`, which writes Questions 6; `npm run docs:check` fails when Questions 6 is stale or when a questionnaire document (the list `CITED_DOCS` in the same script: Questions 1 to 21 without Questions 6, Interface 9 and Research 3 to 8) cites an Offering, Competitor, Purpose & Beliefs, Ambassador or Strategy code (O1, K1, PB1, BA1, SW1, SC1), or, in the documents written before Purpose & Beliefs (marked in that list), a Profile code (A1 to E3), that the register does not know; a proposed code waiting to be built is listed in the script's `CITATION_ALLOW`.

## 2. The head of a document

Every document opens with these lines, in this order (checked):

1. **Title**: `# N. Title` for a design document (N is the number of the file; **checked**), `# Title` elsewhere. Sentence case, with "&" for "and". The title names its subject on its own, without the shelf: who or what it is about, in the app's words, never a word the app uses for something else ("Tiles' competitors" for the apps Tiles competes with, apart from the founder's Competitor card). How far a document is built is said in the status line, never in the title.
2. **Status line**: `Status: **kind**, written YYYY-MM-DD.` and, after it, one sentence saying what the document holds. The kind is one of the list below; the date is ISO (checked: the kind and a date). The date of the last change is in one place, the history (git; GitHub shows it beside each file); until 2026-12-27 it was the Updated column of the index (owner, 2026-11-28: "Do as you recommend", Research 13, D13). **A generated document holds nothing that changes by itself** (checked, 2026-12-27): no date of a commit, no day it was run, no commit and no total, only what follows from its sources, so two pull requests that change different documents never conflict in it (each such conflict cost a full round of checks). The indexes written by `npm run docs:index` give the fixed date their form was set; `npm run docs:index:check` (in `npm run docs:check`) fails where they are not what it writes, and `src/docs/generatedDocsStable.test.ts` writes them on another day without the history.
3. **Generated documents** carry instead (or beside the status) a line that begins "Generated by", names the command and the source, and ends "Do not edit by hand." (checked).
4. **Related line** (optional): `Related: Questions 2 (what), Design 4 (what).`, each document cited by its folder and number, or by its path from `docs/` where it has no number.
5. **Banners** (optional): a block quote `> **Title (owner, date):** text` for a rule that governs the whole document (for example the first-version banner in Questions 1 to 3 and Research 4 to 6).
6. **Contents block**: a list of the sections with links, when the document is longer than 60 KB or has more than 12 sections (checked, for the documents written by hand; an index, a log and a generated document are lists already).

### The kinds

Each kind answers one need of the reader: to do a task, to look something up, or to understand why (the needs of the Diátaxis framework, Research 13, D1; the fourth, to learn by doing, is the user guide, Guide 1).

| Kind | Meaning | The reader's need |
|---|---|---|
| rules | What must hold; a check enforces most of it | look up |
| reference | How things are, to look up (including source registers) | look up |
| research | What was found, with its sources and how they were weighed | understand why |
| collection | The owner's data written down as given, before design | understand why |
| current design | What the app is today | understand why |
| specification | What a page or the first version asks, shows and contains | look up |
| proposal | A plan or design not (or only partly) built; the status line says what is built | understand why |
| living list | An open list: an item leaves it when done and the log records it | do a task |
| log | A record of changes, newest on top | look up |
| playbook | A procedure | do a task |
| index | A list of documents, places or subjects | look up |
| contents | The contents of a part of the app | look up |
| archive | Finished or replaced; the status line says where its information now lives | look up |
| generated | Written by a script (the kind of a document that has a "Generated by" line) | look up |

## 3. How a document is written

- **Present tense.** A document says what is true now. **A change is written in the log** (`09-records/01-log.md`) and nowhere else: no "since", "was changed on" or round-by-round history in a describing document. **A pull request writes its log row as a file of its own** (checked, 2026-12-27): `09-records/log/YYYY-MM-DD-what.md`, holding the one row it adds, `| YYYY-MM-DD | **What changed** ... |`, word for word as it will stand in the log, with links written as from the log. Every pull request used to add its row in the same place at the top of the log, so any two open pull requests conflicted there and each conflict cost a full round of checks; GitHub does not use git's union merge when it decides whether a pull request conflicts ([GitHub community, discussion 9288](https://github.com/orgs/community/discussions/9288)), so separate files are the only lasting fix. **Gathering:** each night the nightly run opens the issue "Log entries to gather" while entries from an earlier day wait; the thread that fixes the nightly issues runs `npm run log:gather` in a pull request of its own, which moves them into the log, newest on top, word for word, and deletes their files. The log's status line says where the waiting entries are. `npm run log:check` (in `npm run docs:check`) fails where an entry is not one row dated as its name.
- **One owner for each fact.** A fact is written once, in the document that owns it, and the others point to it ("see Design 4, section 3"). The owner of a topic is named in `index.md`.
- **Sections** of a long document are numbered `## 1.`, `### 1.1`; the numbers do not change once other documents cite them (a section that moves to a new document keeps its numbers, as 5.x did in Research 3).
- **Where the code and a document disagree, the latest dated decision wins** (owner, 2026-11-19: "the doc is the rule"; 2026-11-21: "Check how the app works at the moment and which update was the last one"). A written rule newer than the code's last change to that part makes the app the one to fix; a code change made on a later owner decision makes the document the one to fix, in the same commit, with a row in the log. Names of files, classes, properties and functions in backticks always follow the code and must exist (the document-reference test checks the documents it lists).
- **Affirmative, natural voice** (Thanos, 2026-11-09). Every text, in a document and in everything the app shows or writes (questions, options, "i" texts, notes, empty states, tooltips, generated drafts and exports), uses a natural, flowing human voice and affirmative sentences: it says what something is and does. Contrast and negative framing are avoided: "unlike", "instead of", "rather than", "not X but Y", "unlikely", "as opposed to" and "no longer", where a plain affirmative sentence says the same. Option labels that really are choices ("Do it themselves", "None") stay; code comments are outside this rule.
- **No semicolon and no em dash** (owner, 2026-12-27 12:07 UTC+2: "Avoid using semi colon (em dashes too), it makes it looking too AI generated"). A sentence that would hold a semicolon is two sentences, or one joined by a comma or a word ("and", "so", "then"). A list joined in a generated text is joined by commas. A rating's points read "Rated 1, ... Rated 3, ... Rated 5, ...". Two hyphens standing in for a dash ("a -- b") count as a dash. This holds for everything the app shows or writes. The project's own documents stay as they are (owner, 2027-01-02: "only what is visible and readable in the app"). A source's own published title is quoted as it stands. `src/test/noSemicolon.test.ts` checks the app's strings, its content Markdown and the two examples.
- **Plain English**, sentence case headings, ISO dates; a design document is cited by its folder and number ("Questions 2", "Design 4"), the other numbered ones the same way ("AI 3", "Guide 2", "Records 2"). The first citation of a document in a text, and in a reply to the owner, carries its short title, "Research 25 (Figures the law sets), s2", and the later ones the number alone; a file is named in backticks with its path from `docs/`.
- **Relative links** between documents are written as Markdown links and must resolve, and a link to a heading must find it (both checked).
- **Decisions** the owner has not made are marked **[D]**; a rule of the first version is marked in place and the rest is a future feature (Questions 4).
- **Generated documents** are never edited by hand; the generator and its source are named in the document.

## 4. Each design shelf has a README

`docs/<shelf>/README.md` on the design shelves (04 to 09) is written by `npm run docs:index`: the scope of the chapter, and one row for each document (kind, what it holds). The descriptions are in `tools/scripts/docs/write-index.mjs`, the one place where they are kept; `docs/README.md` and `docs/index.md` are written from the same data.

## 5. Adding a document

1. Pick the folder by what the document holds and its place in that folder's order (section 1); renumber the documents after it and update their citations in the same change.
2. Write the head (section 2).
3. Add the document to the list in `tools/scripts/docs/write-index.mjs` (a Research document also to `RESEARCH_TOPICS`) (checked: a document missing from the index fails `docs:standard`) with its kind and a one-sentence description; add subjects to `TOPICS` if people will look it up.
4. Run `npm run docs:index` and `npm run docs:check` (it includes `docs:standard`).
5. Write the change in the log.

## 6. Documents written outside the repository

Proposals, plans, reviews and research written as online documents (Claude Docs) for the owner to read before anything is built are titled **"Place in the app: subject (kind)"**: the place is the System, page, tile, card or part the document is about ("Offering card", "Taskbook", "Law" for a document across the app), the subject says what it settles, and the kind is one of research, review, proposal or plan. For example: "Taskbook: breaks in the Weekly (proposal)", "Offering card: opening stock (plan)", "Law: staff rights by country (research)". What such a document decides reaches the repository as a change to the document that owns the fact, with a row in the log, and the repository stays the source of truth.
