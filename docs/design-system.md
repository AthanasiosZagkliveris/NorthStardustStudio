# The design system: where each rule lives

Status: **index**, written 2026-12-09. The map of the design system: for each kind of design fact, the one document that owns it. The others point to that document and never repeat it (one owner per fact). Read this first, then the owner.

The split follows how public design systems keep their documents (GOV.UK, Carbon, Material: foundations, components, patterns), and keeps the rule apart from its story (Diátaxis: reference apart from explanation; design-system decision records). The sources are in the plan of 2026-12-09, in the log (Records 1).

## Who owns what

| Kind of fact | Owner | Kept equal by |
|---|---|---|
| **Principles**: the five questions every card is judged by, the one 12px margin | AI 9, section 1 (`11-ai/09-layout-rules.md`) | |
| **Colours**: every colour by the part it paints (cards, bands, rails, text, icons, controls, defaults), its role, token, light, dark and sepia value and contrast | Interface 13 (`06-interface/13-colours.md`); the values in `src/styles/tokens/tokens.ts`, the tint steps and band rules in AI 9 s8 | `npm run tokens:check`, `npm run docs:colours:check` |
| **Tokens**: spacing, line and radius values (and the colour tokens AI 9 s2 already names) | AI 9, section 2 | `npm run docs:values:check`, `npm run tokens:check` |
| **Text sizes**: the type table by screen group (phone, tablet, laptop, monitor) | AI 9, section 4, "Text sizes by screen group" | the layout check's text-size rows |
| **Each part's sizes and variants**: width steps of the cells (VAR019), the square cell, dropdowns, buttons, their states | Library 2 (`08-library/02-assets-library.md`, written from `src/library`) | `npm run library:check` |
| **Each shared part's numbers** (label arrow, plus box, rails, Back, card frame...) | AI 10 (`11-ai/10-layout-assets.md`, written from `src/library`) | `npm run docs:assets:check` |
| **Which component draws each kind of thing**, with its props | Interface 1 (`06-interface/01-shared-components.md`) | `npm run lint:controls`, `npm run lint:cards`; `src/docs/interfaceInStep.test.ts` (every name it quotes is in the code) |
| **Layout**: anatomy, page and screen sizes, alignment, lists and grids, tiles, dialogs, cards, dates, texts, declared exceptions | AI 9, sections 3 to 17 and 23 | the layout check (`npm run check:layout`) |
| **Labels and cells**: where a label stands against its cell (beside, above, on one row with its unit, on the cell's centre line, a tick as the label, one left edge, the phone) | AI 9, section 5, "Labels and cells" (one table) | each row's checks, named in the table |
| **Reactions** to the pointer and the keyboard | Interface 5 (`06-interface/05-reactions.md`); the rule in AI 9, section 6 | `src/docs/interfaceInStep.test.ts` (every name it quotes is in the code) |
| **Text links, pop-ups, tooltips, help texts, symbols, the tour** | Interface 6, 7, 8, 9 and 10, 11, 12 | Interface 6 and 9: `src/docs/interfaceDocs.test.ts` (the document is what its generator writes), and the nightly walk of the app (`interface-docs`, nightly.yml); Interface 7, 8, 10, 11 and 12: `src/docs/interfaceInStep.test.ts` (names in the code; Interface 8's tooltips said as written, its Ctrl keys the code's) |
| **Text holders, free-text categories, frequency options** | Interface 2, 3, 4 | Interface 2 and 4: `src/docs/interfaceDocs.test.ts`; Interface 2 also the nightly walk of the app (`interface-docs`, nightly.yml); Interface 3: `src/docs/interfaceInStep.test.ts` |
| **How a screen is judged** (criteria and the report) | AI 2 (`11-ai/02-review.md`) | |
| **Which rule has a check** | AI 9, section 18, the rule table (`tools/scripts/layout-check/rules.mjs`) and Testing 2 (`10-testing/02-layout-rule-coverage.md`, generated) | `npm run docs:coverage:check` |
| **Open questions** on the layout | AI 9, section 20 | |
| **Decisions and history**: what changed, when, and the words a later decision replaced | Records 1 (`09-records/01-log.md`); the layout rules' replaced words in [layout-rules-history.md](14-archive/log/layout-rules-history.md) | |
| **What is still to do** | Records 2 (`09-records/02-to-do-list.md`) | |

## How a rule is written

- **The rule in force only**, with its date and the owner's words; what it replaced goes to the history, not beside it.
- **Cited by number and name**: "AI 9 s4, "The phone rail"". Section numbers and row names stay as they are, because checks and code cite them.
- **A new rule** goes to its owner above, then into the code, then a row of the rule table where it can be measured.
- **A change** is a row of the log (Records 1), and nowhere else.
