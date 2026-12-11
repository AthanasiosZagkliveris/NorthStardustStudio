# Toolchain and verification playbook

Status: **playbook**, written 2026-10-21. The procedure for working on the frontend, and the record of which test failures are expected.

The exact procedure for working on NorthStardustStudio's frontend, and the record of which test failures are expected. Everything here was checked by use. The list of what to look at on screen is `02-review.md`, section 13; this file is what to run.

**Contents**

- [Repo layout for this workflow](#repo-layout-for-this-workflow)
- [Verify a change, in order](#verify-a-change-in-order)
- [What the unit tests cover, and what they do not](#what-the-unit-tests-cover-and-what-they-do-not)
- [The screen snapshot](#the-screen-snapshot)
- [Finding where something is styled](#finding-where-something-is-styled)
- [The console walk](#the-console-walk)
- [How fast it answers](#how-fast-it-answers)
- [The app files alone](#the-app-files-alone)
- [Before every commit](#before-every-commit)
- [Continuous integration](#continuous-integration)
- [Common failure modes](#common-failure-modes)
- [How to triage a red result](#how-to-triage-a-red-result)
- [Currently known expected failures](#currently-known-expected-failures)
- [Stability](#stability)

## Repo layout for this workflow

One tree, edited in place. There is no separate build tree and no sync step.

- Application source: `src/` (`framework/`, `components/`, `pages/`, `hooks/`, `services/`, `library/`, `styles/`, `data/`, `assets/`, `test/`, `docs/`, `types/`). Where things are: `04-code-map.md`.
- Build, test and lint configuration lives at the repository root only: `package.json`, `tsconfig.json`, `vite.config.ts`, `vitest.config.ts`, `index.html`. Nothing inside `src/` configures the build.
- Scripts: `tools/scripts/` (`tokens/`, `lint/`, `layout-check/`, `library/`, `catalogue/`, `docs/`, `cards/`, `export/`); the catalogue's own measures, probes, scans and exports are in `tools/catalogue/`. Each script is run through an `npm run` name (read `package.json`).
- Desktop shell: `src-tauri/` (Tauri 2). The web build in `dist/` is what Tauri packages. Its window runs under a Content Security Policy (`src-tauri/tauri.conf.json`, `app.security.csp`): only the app's own scripts (so no script stands inline in `index.html`; the theme is set before the first paint by `public/theme-init.js`), styles of its own and inline (the PDF export writes its page with a `<style>`; Tauri leaves `style-src` unchanged, `dangerousDisableAssetCspModification`), images of its own, `data:` and `blob:` (the brand pictures), and the IPC (`ipc:`, `http://ipc.localhost`). A new kind of content (a font from the web, a remote image) needs its own line there first. The app's icons are made by `npm run icons` (`tools/scripts/icons/build.mjs`) from the approved flat Tiles logo kept in `src-tauri/icon-source/` (the 1024px file and the files drawn for 16, 32, 48, 64 and 256px; the whole approved set is in the project Library, `designs/tiles-logo/final/`): only the icons the app uses, never `npx tauri icon` alone, which also writes the Microsoft Store tiles and the phone icons. The Organizations are kept in IndexedDB (`src/services/IndexedDbStorage.ts`), read into memory before the app draws (`main.tsx`); a tool that seeds an example into localStorage (the layout check, the screen snapshot) is moved in at the app's next start.
- Working files: pictures made for a report go to `exports/` (ignored); the main folder holds no pictures (`/*.png` is ignored), and the assistants' working folders (`.scratch/`, `.superpowers/`, `claude-project/`) are ignored too.

## Verify a change, in order

**How much to run (owner, 2026-11-12: "if a change is on a specific page, you do not need to check all the pages"):**

- **While working:** `npm run test:changed` runs only the tests that reach the files changed since the last commit (Vitest's `--changed`), seconds instead of the whole set.
- **Layout, one page:** `npm run check:layout -- --pages=Infrastructure` (several: `--pages=Infrastructure,"Brand System"`) checks only the page a change is on. A change to a shared component or a shared stylesheet reaches every page, so it gets the whole layout check.
- **Before a commit that will be pushed:** the full `npx vitest run` and, after any style change, the full `npm run check:layout`.


1. **Typecheck:** `npx tsc --noEmit`. Clean before going on.
2. **Unit tests:** `npx vitest run` (the 40-second timeout is set in `vitest.config.ts`; `npm run verify` runs this and the other checks in order). About 2,300 tests (2,312 pass and 2 are skipped on 2026-11-21); all must pass. A confirmed, not-yet-fixed bug is written as `it.fails`, never left as a red test (see below). An `it.fails` that starts to pass is itself reported as a failure: root-cause it, it means the tracked behaviour changed.
3. **The checks that read the code against the rules** (all must be clean):
   - `npm run tokens:check`: the generated colour and size stylesheets match `src/styles/tokens/tokens.ts`.
   - `npm run lint:styles`: no literal colour, corner, gap or breakpoint outside the tokens (known ones are in `tools/scripts/lint/styles-baseline.json`; a new one fails).
   - `npm run lint:css`: no unused or shadowed rule.
   - `npm run docs:check`: the generated parts of the rulebook (`docs:values:check`; `docs:assets:check`, whose block is `docs/11-ai/10-layout-assets.md`) match the code and the library contracts, and Library 2 and 3 match the library (`library:doc:check`, `library:components:check`). When it fails, run `npm run docs:values`, `npm run docs:assets`, `npm run library:doc` or `npm run library:components`, then read the diff; Library 2's words are kept in `src/library/data/library.ts`, never in the document.
   - `npm run tables:check` and `npm run library:check`: the structure tables and the library with its logs are consistent. The other generated documents have `:check` forms too (`library:components:check`, `library:fields-list:check`, `library:compare:check`, `library:tokens:check`, `library:csv:check`, `library:doc:check`).
4. **Build:** `npm run build` (`tsc && vite build`). Must succeed.
5. **Layout check** (for any change to a page, tile, card or style): `npm run check:layout` (it starts `npm run dev` on port 1420 itself when no server answers, and stops it at the end; it restarts an example when a page reloads under it; Playwright is a dev dependency). That is the quick run: every Foundation page of the Quillfield example at 1920 wide in the light page, failing on any finding that is not in `tools/scripts/layout-check/baseline.json` (31 findings, all the 24px target size, since 2026-11-22: Records 2, Open now). `node tools/scripts/layout-check/run.mjs` without `--quick` runs every width (1920, 1536, 1366, 768; 1536 added 2026-11-20: a 1920 screen at 125% scaling), both themes and both examples (about 25 minutes). **Every scene starts from a known scroll** (2026-11-20): the probe scrolls the window to its top and brings each tile into view as a reader does, then lets the scroll settle, so a run never starts where the last scene left the page and two runs give the same findings; the scrolled case has a scene of its own (`checkScrolledDialog`: at 768 the page scrolled to its foot, its last Master Tile opened, the dialog 12px under the page title's underline and its tab 12px under the dialog). `npm run check:layout:wide` is the long run (three modes, seven windows, both examples); it keeps no baseline and lists every finding (`--write-baseline` is refused). The nightly run checks light and dark, and its `layout-sepia` job checks sepia at the desktop widths against its own record. `CHECK_PAGES="Customer Engagement" npm run check:layout` runs one page; a finding of a sub-pixel size can come and go between runs. Rewrite a baseline only by the owner's decision. What the check measures: `09-layout-rules.md`, section 18. For a floating card of questions, `npm run check:card` opens the card (`CARD_OPEN="<tile name>"`, `BASE_URL` for a running app; the other variables are in the head of `tools/scripts/layout-check/floating-card-audit.mjs`) in sepia, light and dark at 1440 wide and in sepia at 520, and checks the pattern of `09-layout-rules.md`, section 8 ("A floating card of questions").
6. **Look at it** in a browser as the owner sees it, in the way `02-review.md` (section 13) says; the automatic checks do not replace it. `npm run tauri dev` runs the same frontend in the desktop shell.
7. **Documents:** the log row in `../09-records/01-log.md`, the rule if a rule changed, the examples if the interface changed (`src/data/examples/`, below), then `npm run docs:index`.
8. **Commit** only what was changed; push it, open the pull request and merge it once its checks are green (AI 1, "Always"). Tagging waits for the owner.

## What the unit tests cover, and what they do not

What every test file checks, file by file, is [the tests guide](../10-testing/01-app-tests-guide.md). Vitest is the only unit-test layer: parsing, number and date logic, data transforms, what a component or a hook computes, the generated documents, and the examples (`services/examples.test.ts`: drift and completeness; the golden figures in `framework/engine/FounderPeriod.test.ts`). `environment: "jsdom"` is set in `vitest.config.ts` (a separate file from `vite.config.ts`, whose `server` block is for Tauri). A test stands beside what it tests, and a test that crosses components stands beside the screen it tests: the Infrastructure & Capability screen's in `components/interview/editors/capability/`, one file per part of its cards (owner, 2026-11-21: the tests grouped by what they test). A test file is named by its subject, never by a review round or a date.

Content tests: `src/framework/parser/contentRelations.test.ts` reads the Systems' Markdown (`src/assets/system-answers`, `system-questions`, `system-help`) and checks that every `Dynamic Field` names a Section and column that exist, every `<Word> Field` names a Field of `src/assets/status-scale-frequency-fields.md`, and each System's Answer, Questions and Help files list the same Sections (a Help file may say its help is intentionally absent). A page built by its own editor is a source only through `BESPOKE_DYNAMIC_SOURCES` (`src/framework/engine/answers/dynamicSources.ts`). A known broken link is listed in its `KNOWN` set (empty today) and runs as `it.fails`, with its entry in section 5.9 of `09-records/02-to-do-list.md`.

Document tests: `src/docs/documentReferences.test.ts` (the rulebook, `08-card-kinds.md`, the Infrastructure & Capability specification, Foundation 1 and 2 name only properties, classes and files the code has), `documentValues.test.ts` and `documentAssets.test.ts` (the generated parts of the rulebook). Run them with `npx vitest run src/docs` after editing any of these documents.

A green run proves the logic, not the look. How the app renders and responds to the pointer is checked by the layout check and by looking (steps 5 and 6).

To rewrite the examples after an interface change: `UPDATE_EXAMPLES=1 npx vitest run src/services/examples.test.ts` (it writes both examples, in `src/data/examples/`, from the app's own readers); the golden figures are rewritten with `WRITE_GOLDEN=all`.

## The screen snapshot

Before and after a change that must not change the screen (code moved between files, a component split, a style rule removed), take the screen snapshot and compare: `node tools/scripts/layout-check/style-snapshot.mjs --out exports/snapshots/before.json` (make `exports/snapshots/` first: `mkdir -p exports/snapshots`), the change, the same with `after.json`, then `--compare exports/snapshots/before.json exports/snapshots/after.json`. It records the final style of every drawn element (about 70 properties): on every Foundation page, in every section tile's dialog and in the first three floating cards of each tile, for both examples, in Light, Dark and Sepia; and on every page of every other System (found from `src/data/systems.ts`), in Light (`--foundation` for the Foundation pages only). About 650 scenes and 115,000 elements in about 6 minutes, four pages side by side (`SNAPSHOT_WORKERS`), with a fixed clock and no transitions, so two runs of the same code are the same. It needs the dev server; do not edit `src/` while it runs (the dev server reloads). It does not see a state under the pointer or the focus, or a card opened inside a dialog (a Goal in a Theme): the layout check's reactions and its cards added with + do.

**What an `!important` overrides**: `node tools/scripts/lint/css-important.mjs` opens the Foundation pages, their dialogs and the first floating card of each tile, and lists for each `!important` declaration the declarations of other rules it beats on the elements it applies to (`--json FILE` writes them all). One with no rival is a candidate to remove, and the screen snapshot and the layout check prove it (an `!important` that wins over a rule in a state the tool does not open, a completed card, a Goal in a Theme, is found by them); one with rivals goes only once its rival is corrected at its source.

**The page snapshot test** (`src/pages/examplePages.lumen.test.tsx` and `examplePages.quillfield.test.tsx`, one file for each example so the two run side by side, both from `examplePagesShared.tsx`; one file until 2026-11-21): every page of the Identity, Brand, Business, Strategy and Operations Systems, and every section tile's dialog, opened with both examples; what each reads is kept in `src/pages/__snapshots__/`. A change that means to change what a page says updates it with `npx vitest run src/pages/examplePages -u` and says so in the log.

**The rules-in-force summaries**: `npm run docs:in-force` writes, at the top of the rulebook and of Foundation 2, a summary from their own text (`npm run docs:check` fails where one is stale).

## Finding where something is styled

`npm run css:where <class>` lists every rule that names a class (file, line, selector, what it sets; `-- --props` with the values); `npm run css:map <words>` lists the headed blocks of the stylesheets about a topic, in the order they load. The rules stay where they are: their order decides which wins. That order is one list, `src/styles/stylesheets.ts`, which `main.tsx` imports before anything else: the dev server and the built app load every stylesheet in it, in its order, whatever page opens first (no component imports a stylesheet of its own; `stylesheets.test.ts` fails on one that does, and on a stylesheet the list does not reach). A new stylesheet goes into the list at the place its rules should win from; the Library pages' sheet (development only) stays with them.

## The console walk

`npm run check:console` opens every Foundation page of both examples with every tile's dialog and reports what the browser console, the page and the network said (errors, warnings, uncaught exceptions, failed requests); it fails on any. Run it after a change to how a page is built, as the layout check shows how a page looks and this shows whether it throws. It starts the dev server itself when none answers.

## How fast it answers

`npm run check:speed` opens the built app (`npm run build`, then `npx vite preview` on port 4173; `-- --base URL` for another) on a Pixel 7's screen with its processor slowed four times, as a mid-range phone, and on three pages taps the first tile and types into its dialog. It reports how long the tap took to answer, how many times React drew the page and the browser worked out its styles while the dialog opened, and how long a key took to show (the middle and the longest). It taps the Resources tile of Infrastructure & Capability too, the dialog of the most tiles, and fails (exit 1) when a tile takes more than 250 restyles to open (154 on 2026-12-02, 618 before that day's speed round). Run it before and after a change to how a page measures or draws, on the same machine; the numbers of 2026-11-28 are in the log. What keeps it fast is the conventions' "Measure on change, not on render" (`06-framework-conventions-and-patterns.md`).

The screen snapshot takes the phone's layout with `--size 412x915 --foundation` (the other Systems' pages are opened from a desktop's menu), and `--base http://localhost:4173` takes it of a built copy, so the code before a change (built and served on one port) and after it (on another) can be compared side by side.

## The app files alone

`npm run export:app` copies the app's own files (no tests, documents, tools or catalogue) into `exports/app/` (ignored by git) and builds them there; `-- --clean` also installs in that folder alone. It fails, naming the file, if an app file imports something that was left out. See `docs/11-ai/05-folder-plan.md`.

## Before every commit

A git hook (`.githooks/pre-commit`) runs the three quick checks, about 15 seconds: `npx tsc --noEmit`, `npm run lint:css` and `npm run docs:check`. A failure stops the commit. Git finds the hook through `core.hooksPath`, which `npm install` sets (the `prepare` script). Never skip it (`--no-verify`): fix what it reports.

## Continuous integration

`.github/workflows/ci.yml` runs on every push to `main` and every pull request into `main` (a branch is checked once, by its pull request; a newer push cancels the run it replaces; since 2026-11-21): typecheck, unit tests, the build (`npx vite build` alone, the typecheck having run), and the checks that need no browser (`tokens:check`, `lint:styles`, `lint:controls`, `lint:boundaries`, `lint:exports`, `lint:css`, `docs:check`, `tables:check`, `library:check`). A second job, `layout`, runs the layout check in headless Chromium on pull requests and when started by hand (`workflow_dispatch`), in nine jobs side by side, one screen group each (`CHECK_PART`: `desktop`, the probe's pages; `phone`, `sideways`, `tablet-upright`, `tablet`, `laptop` and `window`, the rule table's walk at those sizes, AI 9 section 18, "The rule table"); the phone and the laptop, the sizes with the most rows, each run as two jobs, their places and their pages (`CHECK_WALK`: `places` or `pages`, `walk.mjs`); each job fails on its own findings. Every night (02:17 UTC) `.github/workflows/nightly.yml` runs the full check on main (both examples and the fixture, every desktop width in light and dark, the walk at every size) and opens an issue with what is new since the night before: each night keeps its findings as a record in the Actions cache (`CHECK_BASELINE`, `--keep-record`) and the next night is compared with it, so the first night only writes the record; the whole list stays with the run for 14 days (`layout-full`) (owner, 2026-12-04, issue 247). Long runs go to GitHub, not the owner's computer (owner, 2026-12-03); to review when the repository becomes private at the Beta (2,000 free Actions minutes a month). It is a floor: a person still reads a failure. `lint:controls` (`tools/scripts/lint/shared-controls.mjs`, baseline `shared-controls-baseline.json`) fails when a stylesheet other than a shared control's own sets that control's look (ground, line, letters, height, padding); the baseline file is empty since 2026-12-03 (the 45 second looks were moved to their controls' stylesheets or made named hooks, `11-ai/02-review.md` 13.1): keep it empty. An alternative of an `:is()` counts by its own last compound. `lint:boundaries` (`tools/scripts/lint/boundaries.mjs`, also in the pre-commit hook) fails when a shared part (the controls, the hooks, the tokens, the framework, the services, the data, the types) imports a page or an editor (`11-ai/05-folder-plan.md`, "The layout to come"); its known crossings are listed in the script: remove them, do not add. `lint:exports` (`tools/scripts/lint/unused-exports.mjs`, since 2026-12-10, the deep clean) fails when a name of the app marked `export` is named in no other file (the app, its tests, the tools, the docs): remove it when it is used nowhere, or drop the `export` when only its own file uses it. `lint:css` also fails on a rule with no selector (the browser drops it). The layout check waits for the fonts and multiplies its waits by `CHECK_SLOW` (default 1.5; 3 on a busy machine).

**The screen comparison** (`.github/workflows/screens.yml`, since 2026-12-03, Research 20 step 1): on every pull request into `main`, and again when its description is edited, main and the change are drawn side by side (two dev servers, 1421 and 1420) and `tools/scripts/layout-check/screens.mjs` compares the final style of every element on every page, dialog, floating card, the dialogs one level down (since 2026-12-05: the Strategic Period's Roadmap and Themes, each Relationship offering, Channels & Journey by Journey Stage and each stage's table, and each channel's first subchannel card), the Landing page, the Notes panel, the Workbook and the Settings, at phone upright (412 × 915), phone sideways (915 × 412), tablet upright (768 × 1024) and tablet sideways (1024 × 768) (both since 2026-12-06) and laptop (1440 × 900, the three reading modes). It runs as seven parts side by side (since 2026-12-09, when one job had grown to 55 minutes): each size a part, the laptop one part per reading mode, main then the change in each (one at a time, so a busy machine does not change how the tiles fit); each part fails on its own size only. Since 2026-12-11 each part runs as two halves on two machines (`--shard 1/2`, `--shard 2/2`: every second page job, the deeper dialogs split into four jobs of their own; Playwright's sharding, playwright.dev/docs/test-sharding), so fourteen jobs take about half the time each, with the same places compared. The places that changed are listed by screen size in the job's summary (and in `exports/screens/report.md` when run by hand). The pull request's description names the sizes it means to change in one line, `Screens: phone upright, phone sideways, laptop` (or `Screens: none`); the job fails when another size changes. Each listed place is checked as meant before the change is reported done. By hand: start main on 1421 beside the change on 1420 and run `node tools/scripts/layout-check/screens.mjs` (`--sizes "phone upright"` for one size, `--themes dark` for one reading mode, `--shard 1/2` for one half; `PW_EXECUTABLE` names a local Chromium).

## Common failure modes

- **The dev server port is fixed:** `vite.config.ts` sets `port: 1420` with `strictPort: true` because Tauri expects it. A stale process holding 1420 makes `npm run dev` fail; stop it, do not change the port.
- **Two groups of tests** (`vitest.config.ts`): `logic` (the framework, the library, the documents' and the stylesheets' checks) runs in plain Node, `dom` (everything that draws or uses storage) in jsdom, each file in its own. A test of a stylesheet's text is written only where no rule of the layout probe measures the same thing in the browser.
- **Slow machine, timeouts:** the tests carry a 40-second timeout in `vitest.config.ts`; the layout check checks four pages side by side (`CHECK_WORKERS`, 4 by default; each page in a browser context of its own, its example seeded afresh) and takes about 3 minutes; it must run alone (`CHECK_WORKERS=2 CHECK_SLOW=3` on a busy machine). It ends by saying how many pages it checked.
- **Package versions:** Playwright is pinned (1.64.1): a newer one needs its own browser downloaded before the checks run (`npx playwright install chromium`). The Tauri packages (`@tauri-apps/cli`, `@tauri-apps/plugin-opener`) move only together with their Rust crates in `src-tauri/Cargo.lock`, or the desktop build stops on the mismatch.
- **Filename guesses fail:** a System's file triad is not named alike everywhere (`07-framework-dsl-grammar.md`, "File triad"). List the directory first.
- **A test looks wrong but the app is right:** check whether the assertion's assumption (an old label, a stale fixture) is what is stale. Decide which side is wrong before fixing either.
- **A test of a document fails after a rename:** `documentReferences.test.ts` fails when one of its documents names a property, class or file the code does not have (a bare file name such as `01-shared-components.md` is read as a file: write "Interface 1" instead); fix the document's reference, not the test.

## How to triage a red result

1. Check the list below first. If the failure is listed and its reason still applies, it is expected.
2. If it is listed but the reason may no longer apply (the file was touched by this change), re-verify.
3. If it is new, root-cause it before shipping: read what the assertion checks and decide whether the app or the assertion is wrong. Add it below only when sure.
4. Update this list in the same session. A stale list invites waving away a real regression.

Where practical, an expected failure is also marked in the test itself (`it.fails`), because a mark in the code drifts less than a line in a document.

## Currently known expected failures

None today. (The last one, the cursor after a pasted numbered block whose renumbering adds a digit, `useListAutoFormat`, was fixed on 2026-11-10; its test is a plain test again.)

Everything is expected to be green.

## Stability

This file changes when the toolchain changes (a script, a port, a build layout) and when a failure is triaged. If a step stops matching reality, fix this file in the same session.
