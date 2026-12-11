# Framework conventions and patterns

Status: **reference**, written 2026-08-02. The non-obvious architectural patterns of the framework (how content and structure interact) and its data model.

Non-obvious architectural patterns that govern how content and structure interact — not covered by the DSL grammar itself, and not discoverable from any single file. Each entry exists because it was actually rediscovered the hard way at least once; add a new entry the same session a new pattern like this gets established, while the reasoning is still fresh.

## Contents

- [Data model, in order](#data-model-in-order)
- [dynamicSource sharing pattern](#dynamicsource-sharing-pattern)
- [Field-column ordering](#field-column-ordering)
- [The tabbed Multi-Part pattern](#the-tabbed-multi-part-pattern)
- [The three justified special-case editors](#the-three-justified-special-case-editors)
- [What export keeps and strips](#what-export-keeps-and-strips)
- [References come only from accepted sources](#references-come-only-from-accepted-sources)
- [No em dash in the app's own sentences](#no-em-dash-in-the-apps-own-sentences)
- [Field keys](#field-keys)
- [Chained answers](#chained-answers)
- [The Notepad](#the-notepad)
- [Measure on change, not on render](#measure-on-change-not-on-render)
- [Stability](#stability)

## Data model, in order

`Capability` (static, 6 top-level groupings) → `System` (static, 24, each `{number, id, title, capability}`) → `FrameworkDocument` (`Metadata + Introduction + Section[]`, built from the three-file content triad) → `Section` (`{number, title, AnswerDefinition}`) → `AnswerDefinition` (typed by `AnswerType`; a Table's columns are `TableColumnDefinition[]`, each optionally carrying a `fieldId` for shared Fields or a `dynamicSource` for cross-Section sharing).

The rendering layer never hardcodes a System's fields — a small set of generic renderer components serves all 24 Systems by interpreting `AnswerType` (`src/framework/enums/AnswerType.ts`: the generic shapes, from `FreeText` to `SharedAnswer`, and the hand-built page editors of the Foundation Systems, from `BrandStyle` on). Adding a System means writing content, not code. Adding a genuinely new *shape* of answer (one more `AnswerType`) means touching parser, model, renderer, and CSS together — treat that as a deliberate, reviewed decision, not a casual one, and check first whether an existing `AnswerType` (especially Multi-Part with `Tab Group: Yes`) already covers the need.

## `dynamicSource` sharing pattern

When one Section's column should offer exactly the same set of options as another Section's column (e.g. a "Data Asset" picked in one place should be selectable from the same list defined somewhere else), use `- Dynamic Field (Section: Column)` rather than duplicating a Variant list. This is resolved live at render time, not baked in at parse time — so the source Section's actual entered data (not just its column definition) is what populates the dropdown. Cross-System form exists (`System Title / Section Title: Column Title`) for sharing across Systems, not just within one. A page built by its own editor can be a source too, through `BESPOKE_DYNAMIC_SOURCES` (`11-ai/07-framework-dsl-grammar.md`, the suffixes); `src/framework/parser/contentRelations.test.ts` checks every link resolves.

## Field-column ordering

Covered in the DSL grammar reference as a rule; the reason it exists is worth keeping here: Scale/Category/Frequency/Status columns read better grouped at the end of a table regardless of authoring order, so this is enforced structurally rather than by convention — content authors don't need to remember to order columns a certain way, and shouldn't try to.

## The `tabbed` Multi-Part pattern

Reuses the exact same CSS classes as Fixed Variant Text's own tab-card rendering (`answer-variant-cards-wrapper` / `answer-variant-cards` / `answer-variant-card` / `answer-variant-card-check`), rather than inventing new tab UI. When adding a new tabbed use case, check whether the existing tab styling still fits before creating anything new — the whole point of reusing those classes was visual and code consistency with the one existing tab pattern in the app.

## The three justified special-case editors

Process Library, Operational Log, and Roles Responsibilities all share one underlying `ProcessRecordValue[]` and are hand-built React components, not generic-renderer output — this is correct, not a gap to "fix":

- **Process Library** is a true three-level hierarchy (Process → SOP → Step) with collapsing, ID auto-numbering, and schedule-aware date/weekday pickers. Genuinely can't be expressed as a flat Table.
- **Operational Log** is entirely derived — every row is auto-generated from Process Library edits, every field read-only except a Note. There's no independent "add a log entry" UI; editing happens in Process Library.
- **Roles Responsibilities** is a pure collector — every Process with an Owner becomes a row automatically. No add/remove UI here either.

Don't build a fourth special-case editor without a comparably strong reason (a genuine multi-level hierarchy or derived-data relationship) — for anything expressible as a flat Table or Multi-Part, use those instead.

## What export keeps and strips

The export path builds an intermediate `ExportContent` structure that keeps System identity, Capability label, and each Section's number/title/answer — and strips Help text, Question text, and System Scope text (those are authoring/UX aids, not part of the delivered document). Any new export format should consume this same intermediate structure rather than re-deriving its own view of what to include — that's the single point where "what counts as the deliverable content" is decided.

## References come only from accepted sources

Every reference the app shows (an "i" note's "Source:"/"Based on:" link today; help text, document notes, glossary and checklists later) is a `Source { title, publisher, url, checked }` registered in `SOURCES` in `src/framework/engine/Sources.ts`, and InfoNote only links a `Source` whose URL passes `isAcceptedUrl`. Accepted: government and regulator sites (`.gov`, `gov.uk` and other `gov.<cc>`, `europa.eu`, central banks), universities and their business schools, libraries, law institutes and extension/SBDC centres (`.edu`, `ac.uk` and other `edu.<cc>`/`ac.<cc>`), official standard setters and professional bodies (named domains: W3C, IFRS, FASB, AICPA, ACCA, ICAEW, CIMA), and author-named open textbooks (OpenStax, Rice University). Rejected: Wikipedia and other open-edit or anonymous sources, content farms, marketing blogs, vendor sites and commercial explainer/training sites (CFI, Wall Street Prep, WallStreetMojo, Investopedia, Klipfolio, Umbrex, ...). A domain on the list is necessary, not sufficient: open the page, confirm it is the organisation's own and supports the exact wording, and record the date in `checked`. If no accepted source supports a statement, reword it to what one does, or drop the link — never leave an unsupported claim. `Sources.test.ts` scans every file under `src/` for external URLs and fails on any unaccepted domain; its `NOT_REFERENCES` list (XML namespaces, localhost) is the only exception.

## No em dash in the app's own sentences

Introductions, help and instruction bullets, "i" notes, labels, placeholders and messages never use " — " in a sentence: rewrite with a colon, a comma, a full stop or parentheses. The em dash stays only as a title separator ("3. Business System — 4. Financial Foundation" in the page header and the Continue line); the opening screen's dialogue dash before the guiding question is U+2015, drawn by CSS. The user's own answers and the examples' answer text are data and are left alone. `src/test/noEmDash.test.ts` scans the source (comments removed, tests excluded) and the content Markdown, with the allowed title constructions listed in it.

## Field keys

Every answerable value, section or card is addressed by one `FieldKey` (`src/framework/engine/fields/FieldKeys.ts`): `"<system>.<section>:<path>"`, the path being a column id or a section's rail id (`sectionSegment`), then the card anchor, then the label's slug (`"1.3:organization/legal-form"`). A label records its field with `FieldMark` and draws the field's status line with `FieldStatus` (`fieldMarks.tsx`); both find the key from where they sit: the page from `FieldPageProvider` (Conversation wraps every page in one), the section from the nearest `data-rail`, the card from the nearest `data-anchor` inside it; a column or section heading passes its `section` id, a card whose section lies outside it passes `anchor`, a label that changes with the answer passes `keyLabel`. The field's holder carries `data-field-key`, which `fieldLocation` (`tiles/openField.ts`) and `focusField` (`tiles/jumpTo.ts`) look for to open, unfold, focus and highlight it. To enable this on another label component, render those two beside the label. The registry records each field's KIND (`FieldKinds.ts`): an `answer` the person gives, or `none` (`NoneReason`: derived, binary, optional tick box, status, own not-yet option, link, display setting, name); the markup settles the first three, `NONE_LABELS` the rest.

## Chained answers

An answer that depends on another waits for it; the table below is the one list of chains (`src/framework/engine/fields/FieldDependencies.ts` holds `waitingHint`). A `frozen` chain wraps its dependents in `FrozenUntil` (`fieldMarks.tsx`): a disabled fieldset drawing no box, so every control in it is disabled, and each field's status line says what it waits for ("Choose a country first.", `waitingHint`). What a frozen field holds is kept. A `conditional` chain needs nothing more: its dependents are not drawn until the parent is answered.

| Chain | System | Answer depended on | What waits for it | How |
|---|---|---|---|---|
| legal-country | 1 | Legal Entity › Organisation › Country | State / Region (where the country has them), Address, Legal Form, Formation & Registration › Registration Authority | frozen ("Choose a country first.") |
| legal-subdivision | 1 | Legal Entity › Organisation › State / Region | Address, Formation & Registration › Registration Authority | frozen |
| legal-form | 1 | Legal Entity › Organisation › Legal Form | Name the legal form (Other), the founders' Capital (whether it applies follows the form) | conditional |
| legal-status | 1 | Legal Entity › Formation & Registration › Status (Registered) | Formation Date, Registration Number, extra registration numbers, Tax Identification Number, sales-tax registration | conditional |
| funding-type | 3 | Financial Foundation › a funding source's Funding Type | loan terms (Lender, Principal, Interest, Loan Start, Repayments), equity terms (Investor, Ownership / Equity) | conditional |
| funding-schedule | 3 | Financial Foundation › a funding source's Funding Schedule | Expected (One-time), the Instalments' number and rows, Milestones | conditional |
| metric-unit | 4 | Goals & Objectives › a Metric's Unit (Currency) | the Metric's currency | conditional |

## The Notepad

The person's own notes (`src/services/NotepadService.ts`, `src/components/notepad/`): one notepad per user profile, kept behind `NotepadStore` (local: `northstardust-notepad-<profile>` in localStorage), never inside an Organisation or its export. A note is free text with links (`NoteLink`: Organisation, System, page and, for a section, card or field, its FieldKey and anchors). Links are made by typing "#" (places: Systems, pages, sections, and the fields and cards registered so far) or by picking a field or card on the page (any element carrying `data-field-key`; a card records itself with `FieldMark card`). A field or card a note links to -- on the page, or in a dialog or floating card opened over it (their controls are keyed and marked as they open) -- is drawn with a bold orange outline; a tick or a choice by its row, a list by its one box, a question of ticks or choices by the question itself (`.is-noted`, `--line-noted`; `markNoted` in `fieldMarks.tsx`) and described as "In your notes"; there is no marker. Every control and card on a page has a key (`markControls` marks what no label component reaches), so everything can be linked and opened. Notes and links have no effect on statuses or documents.

## Measure on change, not on render

A component that measures the page (a tile's title and list, a rail, a header, a grid's width) does it when what it measures changes: when it is drawn, when its own content changes (an effect keyed on that content: `TileList`'s `drawnKey`, `BulletRail`'s names, `TileTitle`'s `titleSignature`), when its box changes size (one `ResizeObserver`, set up once), and when the fonts load or the window resizes. A page renders again at every key typed in one of its cards, and a measure at every render forces a fresh layout of the page each time: on 2026-11-28 that made a key take a second to show on a phone (log, 2026-11-28, the speed round). Two more rules keep it so:

- **A signal to measure again is sent once a frame.** A part that changes what others follow says so through the shared helper (`announceTitlesUnified` in `TileParts.tsx` for the tiles' one title size and spacing, `measureAgainNextFrame` in `SectionTileGeometry.tsx` for a page's new width), never with its own `dispatchEvent`: however many parts say it in a frame, every listener hears it once.
- **A measure that hears the signal and finds what it depends on unchanged leaves its element as it stands.** `TileTitle` keeps the key of its last measure (its tile's width, its classes, its dialog's, the page's one title size, its words), and `TileList` the room, width, margin and tile height it was measured in with what the other lists of its page or dialog say; on the same key the last answer stands. A measure that must clear a value to read the layout under it does so only when the key has changed: clearing and setting again restyles the page twice for nothing.
- **A measured value is written only where it changes** (`writeIfChanged` in `TileParts.tsx`), and worked out in full before it is written: a value written and then corrected (a title's `--tile-lift`) restyles the page twice. An offset the element already shows is read and taken back from its box (`--title-centre`, a `translate`), never cleared to measure.
- **A loop that waits for a layer to settle draws only when it has moved** (`CarouselArrows`' settle: the layer's box, the arrows' level and the window's scroll compared frame to frame).

- **A stylesheet rule names its element by a class, an attribute or a tag.** Chrome files each rule by the last part of its selector and tries it only on the elements of that file; a last part that is a bare `:has()`, `:not()` or `*` is tried on every element at every restyle. A bare `:is(.a, .b)` there is written out at build time (`tools/scripts/vite/expand-subject-is.mjs`, where it is the same rule exactly); a state the markup can carry is a mark on the element (`data-top-back`, set by `CarouselArrows`' `LayerTopBack`; a tile slot's `data-list-no-room`, set by `TileList` and `SystemSelection`), not a `:has()` (Research 12, section 3). A mark that a `:has()` asks for is changed only when its answer changes, never taken off to measure and put back: each change sends the browser up the page to its body, and where any rule built on a `:has()` ends on no class or tag (`> *`, `> :not(.x)`) it restyles the whole page (2026-12-02: twenty whole-page restyles as Resources opened). Where the parts of a subject `:is()` weigh differently, the build step gives each lighter part the `:is()`'s weight with negations every element matches (`:not(.n-pad)`), so the rule stays the same and is filed by its class.

`npm run check:speed` measures it on a phone's screen (the playbook, "How fast it answers").

## Stability

Expected to grow in small, additive increments — one short section per newly-established pattern. Don't rewrite existing entries unless they turn out to be wrong; append.
