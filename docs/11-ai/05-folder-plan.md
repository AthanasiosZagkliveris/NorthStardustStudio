# Folders: the app files, the examples and the working files

Status: **reference**, written 2026-10-22. Where the app's files, the examples and the working files are kept apart, and how the app alone is exported.

## Where things are

| Kind | Where | Ships with the app? |
|---|---|---|
| **The app** | `src/` without the tests, `src/library/`, `src/docs/` and `src/test/`, and without the development-only pages that `App.tsx` marks | yes |
| The desktop shell | `src-tauri/` (its icons in `icons/`, made by `npm run icons` from the logo files in `icon-source/`) | yes (the desktop build) |
| The page and its settings | `index.html`, `public/`, `package.json`, `package-lock.json`, `vite.config.ts`, `tsconfig.json`, `tsconfig.node.json` | yes (the build reads them) |
| The test and check settings | `vitest.config.ts` | no |
| **The stylesheets** | `src/styles/`: `app.css` (every sheet, in its one order and layer), the tokens and generated sheets at the top; then one folder per part, as the components: `controls/` (buttons, cells, pickers, arrows), `cards/` (frame, title band, bands, rows), `shell/` (header, rails, Notes, Calendar, menus), `pages/` (Landing, Settings, Workbook, the Capability pages); `conversation/` and `section-tiles/` hold the System pages' and the tiles' sheets behind their index sheets. A sheet is named by its own name in the tests and tools (`inStyles`, `topSheets` in `tools/scripts/lint/css-imports.ts`) | yes |
| **Tests** | `src/**/*.test.*` and `src/test/` | no |
| **The component library** | `src/library/`; its gallery is reached only by `npm run dev` (`import.meta.env.DEV` in `App.tsx`) and is absent from the build | no (development only) |
| **The examples** | `src/data/examples/` (two organisations; the app loads them through `services/ExampleOrganizations.ts`); one copy only (`examples.test.ts` updates it) | yes (they are the demo data) |
| **Documents** | `docs/` and `src/docs/` (the tests of the documents) | no |
| **Working tools** | `tools/scripts/` (library, catalogue, docs, lint, tokens, layout check, cards, export) and `tools/catalogue/` (measures, probes, scans, exports) | no |
| Automation | `.github/workflows/` (`ci.yml`, `layout.yml`, `screens.yml`, `nightly.yml`) | no |
| Not tracked | `dist/`, `exports/`, `.claude/`, `.vscode/`, `.playwright-mcp/`, `node_modules/`, `.superpowers/`, `.scratch/`, `claude-project/` (all in `.gitignore`; `exports/snapshots/` holds the screen snapshots while they are compared, and is emptied after) | no |

The root holds `src/`, `src-tauri/`, `public/`, `docs/`, `tools/` and the settings files. `src/library/` stays in `src/`: it is development-only and the app does not import it.

## The export of the app files

`npm run export:app` (`tools/scripts/export/app.mjs`) copies exactly the app into a clean folder (default `exports/app/`, which git ignores):
- **Included:** `src/` without `*.test.*`, `src/test/`, `src/docs/` and `src/library/` (except the library files the app itself imports); `src-tauri/`; `public/`; `index.html`; `package.json` (the scripts that point at tools removed) and `package-lock.json`; `vite.config.ts`, `tsconfig.json`, `tsconfig.node.json`.
- **Left out:** `docs/`, `tools/scripts/`, `tools/catalogue/`, `.github/`, the tests, the library and everything ignored.
- **Proof it is complete:** the command then runs `npm run build` inside that folder. If the app needs a file that was left out, the build fails and says which.
- `App.tsx` loads the library's gallery pages only in development; those lines sit between `dev-only:start` and `dev-only:end` markers, and the export leaves them out.
- `npm run export:app -- --clean` goes further: it installs (`npm ci`) and builds in the exported folder alone, which also proves the dependency list. Without it the build uses this project's `node_modules` (fast).
- `src/styles/tokens/tokens.ts` holds the three corner numbers itself (a test in `src/library/componentTokens.test.ts` keeps them equal to the library's), so the styles do not pull the library into the app.

## The layout to come

Decided (owner, 2026-11-11: "Yes", on the folder report's proposal; the reasons are in the project Library, `2026-11-11-folder-report` and `2026-11-11-app-practice-review`). Today `src/` is grouped by kind of file (`components/`, `framework/`, `services/`, `styles/`), so a change to one card touches four folders; the layout to come groups it by part of the app, and keeps the parts every page uses ready to be shared by other apps. It comes in three steps.

1. **The boundaries (in force since 2026-11-11).** The shared parts import nothing from the pages or the editors, so each can later move unchanged. Shared: `src/components/controls`, `src/hooks`, `src/styles/tokens`, `src/framework`, `src/services`, `src/data`, `src/types`. App: `src/pages` and the rest of `src/components`. `npm run lint:boundaries` (`tools/scripts/lint/boundaries.mjs`) checks it before every commit, in `npm run verify` and on GitHub; the six crossings found when it was written are listed in the script, each to go when its file moves in step 2 (`FoldArrow.tsx` and `consumeKey.ts` into the controls, `railItems.ts` and `notepadPlaces.ts` into the shared logic).
2. **One folder per part, as each page becomes Tiles.** That page's tiles, cards, rules, styles and tests move together; nothing moves before its page is rebuilt.

```
src/
  01-app/            the shell: routes, header, rails, start-up
  features/
    business-foundation/   its tiles, cards, rules, styles, tests
    financial-foundation/
    identity/ ...
  shared/
    controls/     the shared controls
    tokens/       the colours and sizes
    storage/      IndexedDB and the saved signal
    framework/    the System content reader and the engine
```

3. **Packages, when the Foundation becomes an app of its own.** The shared parts become packages of one repository (npm workspaces), which every app imports, so a fix to a control reaches every app at once.

```
packages/ui          the controls and the tokens
packages/framework   the content reader, the engine, the storage
packages/tools       the layout check, the screen snapshot, the documents' checks
apps/tiles           this app
apps/foundation      the Foundation web app
```

## In short

The app files alone are one command away (`npm run export:app`), the examples exist once, and the working files are under `tools/`.

## The documents folder

`docs/README.md` is the contents of the documents (by chapter) and `docs/index.md` the alphabetical index; both are written by `npm run docs:index`, which also writes a README on each design shelf (04 to 09). `docs/standard.md` is the standard every document follows; `npm run docs:standard` checks it.

What each folder of `docs/` holds, how a document is numbered and the head it opens with are in `docs/standard.md`, sections 1 and 2 (the one owner of that list).
