# 20. Stopping layout regressions

Status: **research**, written 2026-12-03. Why fixed layout faults keep coming back although more than 2,000 tests pass, what the sources recommend for catching faults on the screen, how the tests and checks of Tiles can be optimised or merged, and the plan. Asked by the owner on 2026-12-03 (14:21 to 14:22 UTC+2): "Already you pass every time more than 2000 tests!"; "I have told you already, to do online research for the best ways and practices to deal with it. Also, to check if you can optimise, or merge them!"

Related: Design 2 (layout rules), the tests guide (`docs/10-testing/01-app-tests-guide.md`), Research 12 (app speed, which set the two test groups), Records 1, the log of 2026-12-03.

## Contents

1. [Why faults come back](#1-why-faults-come-back)
2. [What the sources recommend](#2-what-the-sources-recommend)
3. [Optimising and merging the tests and checks](#3-optimising-and-merging-the-tests-and-checks)
4. [The plan](#4-the-plan)
5. [Sources](#5-sources)

## 1. Why faults come back

Measured on main, 2026-12-03:

| Measure | Value | What it means |
|---|---|---|
| Unit and component tests | 2,369 in 217 files, about 285 s of file time | They check what the app **does** (a value is saved, a text shows, a button opens a card). They run in jsdom, which lays nothing out: no sizes, no gaps, no colours. A missing band or a Back arrow in the wrong place passes all of them. |
| Layout check rules | 92 distinct rules in `tools/scripts/layout-check/` | The only checks that look at the screen, in a real browser. They measure only what a rule names, so a fault in a place no rule covers passes. |
| Rules in Design 2 | about 180 table rows | Roughly half of the written layout rules have no check. |
| Stylesheets | 90 files, 54,382 lines | |
| `:root:root` (raised weight) | 207 | A rule made heavier so that it wins over another rule. Every such rule can win in a place it was not meant for. |
| `!important` | 372 | The same, stronger. |
| `:has(` | 376 | Rules that depend on what is inside or next to an element: a change in the markup changes which rules apply. |
| `@layer` | 0 | The stylesheets have no cascade layers, so which rule wins is decided by weight and order only. |

**The cause.** A phone fix is written as a heavier rule over the existing one. The next fix needs a heavier rule still. A heavier rule also wins where it was not aimed, and the place it breaks has no check, so the break is first seen by the owner. The Notes header (2026-12-03) is one case: the header rules of the layers changed for the bands, and the Notes panel, which no check opened, lost its Back.

## 2. What the sources recommend

| # | Practice | What the sources say | Fits Tiles? |
|---|---|---|---|
| P1 | **Visual regression tests (screenshot comparison)** | Take a picture of each page and state in a real browser, keep it as the approved baseline, and fail when a later picture differs by more than a set number of pixels. Playwright has this built in (`toHaveScreenshot`): pictures per browser and platform, animations stopped, moving parts masked, a pixel tolerance [1][2]. It catches every change on the screen, including the ones nobody wrote a rule for [3][4]. | **Yes, the main gap.** The layout check measures named rules; a picture catches the rest. |
| P2 | **Test each component in each state and screen size** | Storybook and Chromatic take a picture of each component in each state (empty, filled, open, error) at each screen size ("modes"), so a shared component broken for one place shows in every place [5][6]. | Yes, in a lighter form: Tiles already has a design library (`src/library`) of its shared controls; a picture of each at phone and laptop size covers them. |
| P3 | **Few, broad tests over many narrow ones** | The test pyramid: many fast unit tests, fewer broad ones [7][8]. The "testing trophy" puts most of the weight on tests of components working together and on static checks (types, lint), since they catch more for each test written [9]. Narrow tests that repeat each other cost time without catching more [10]. | Yes: some files repeat what others check (section 3). |
| P4 | **Cascade layers for stylesheets** | `@layer` sets which group of rules wins by the layer's order, whatever the rule's weight. Base, components, pages and screen-size rules each go in their own layer, so a phone rule wins over a component rule without being made heavier, and no `!important` or doubled selector is needed [11][12][13]. | Yes, step by step: one layer order first, then files moved one at a time, each move checked by P1's pictures. |
| P5 | **Fix the rule at the shared source, check it everywhere** | Where a rule holds for every card, the check walks every card, not only the one reported [3][9]. | Already a project rule ("apply a rule everywhere", AI 2); the checks do not yet walk every layer (Notes, Workbook, every dialog). |

## 3. Optimising and merging the tests and checks

The test run was already split in two groups on 2026-11-11 (logic in plain Node, drawing in jsdom), which halved its time (Research 12). What is left:

| What | Now | Optimised or merged |
|---|---|---|
| `AllLinks.test.tsx` and `AllLinksFresh.test.tsx` | 2 files, 3 tests, about 17 s; each renders the whole app | One file, one render: about 8 s saved. |
| `examplePages.lumen` and `examplePages.quillfield` | 37 text snapshots, about 26 s | Kept: they check the examples' words, which pictures do not. |
| Layout checks, `phone-rhythm.mjs`, `wide-passes.mjs`, `run.mjs` | 92 rules spread over 3 files and 30 functions; each rule runs only on the pages it was written for | **Merged into one rule table**: each Design 2 rule a row (its id, the elements it applies to, the measure), and one walker that opens every page, card, dialog, the Notes and the Workbook at phone upright, phone sideways and laptop, and runs every row on what it finds. A rule written once is then checked everywhere. |
| The layout CI job | about 20 minutes | With the walker opening each layer once for all rules (today several checks open the same layers again), and the picture comparison (P1) in the same walk, expected about the same time or less. |

The 2,369 tests are not the problem and are not cut for the sake of a number: they keep the answers, the documents and the saving correct. What is missing is the screen.

## 4. The plan

| Step | What | Done when |
|---|---|---|
| 1 | **Screen comparison (P1), built 2026-12-03**: every page, every card and dialog opened, the dialogs one level down (added 2026-12-05: the Strategy Roadmap and Themes, the Relationship offerings, the Journey Stage tables), the Landing page, the Notes panel, the Workbook and the Settings, at 412 × 915 (phone upright), 915 × 412 (sideways), 768 × 1024 and 1024 × 768 (the tablets, added 2026-12-06) and 1440 × 900 (laptop), the Quillfield example, main and the change side by side in CI (`.github/workflows/screens.yml`). Taken as the final style of every element (`style-snapshot.mjs`) rather than as pictures: two machines draw text a pixel apart, so pictures need baselines made on the CI machine, while styles are the same everywhere, compare against main with no stored baseline, and name the element and the property that changed. A pull request names the sizes it changes ("Screens: phone upright"); another size changing fails it. | A deliberate phone-only change to the Notes title (left to centre) was listed as the one change, on phone upright only, and failed a pull request that named only the laptop (2026-12-03). |
| 2 | **One rule table (section 3), built 2026-12-03**: the rules moved into `tools/scripts/layout-check/rules.mjs`, one walker (`walk.mjs`), then the Design 2 rows without a check added, each reported item first; what is checked and what is not yet is generated in `docs/10-testing/02-layout-rule-coverage.md`. | Every Design 2 row has a check id, or a note why a picture covers it. |
| 3 | **Cascade layers (P4), done 2026-12-05**: the layer order declared once; the phone rules moved into a `screen` layer, and their `:root:root` and `!important` removed as each file moves, step 1's pictures showing nothing changed. | No `:root:root` and no `!important` left in moved files. |
| 4 | **Merge `AllLinks` and `AllLinksFresh`, done 2026-12-03**: one file, `AllLinks.test.tsx`. | One file, the same 3 checks. |

Step 1 is built (section 4, row 1); step 4 is small and comes next. Step 1 is what stops a fixed fault coming back unseen.

**Step 3's result (2026-12-05).** `app.css` declares `@layer app, screen;`; every sheet's screen-size rules sit in `@layer screen` with no `:root`, `body`, doubled class or `!important` (`stylesheets.test.ts` fails on any). Each move was proved by comparing the computed style of every element against main at 412 × 915, 915 × 412, 768 × 1024 and 1440 × 900, and by the Screens check on GitHub; the Strategy Themes, the Roadmap, the Relationship offerings and the Journey Stage tables, which the comparison does not open, were opened and compared for the last batch. The extra weight in the sheets went from 979 lines to 500; `tools/scripts/lint/styles-weight-baseline.json` holds the count per sheet, and it can only go down (`npm run lint:weight:baseline` lowers it). After step 3, the general rules' weight was cleaned in batches with the same proof (500 to 388, PR 259; 388 to 322, PR 260). From 2026-12-05 a single `:root` with a condition of its own (`:root[data-theme="dark"] .x`, `:root:not([data-pointer-still]) .x`) is not counted: it is a condition on the page, not extra weight (322 to 284 lines, with no stylesheet changed).

18 screen-size rules keep their weight, each because moving it changed an element:

| Sheet | Rule | What changed when it moved |
|---|---|---|
| section-tiles/07 | the floating card date cell | a Completed card's date width |
| section-tiles/07 | caption and recorded line | their colours |
| section-tiles/07 | side-label field with a tick (date) | the field's grid |
| section-tiles/07 | founder optional field inline | the founder card's layout, phone |
| section-tiles/07 | founder grid alignment | pay and hours alignment, phone |
| section-tiles/07 | floated cards' borders | card borders, phone and sideways |
| section-tiles/07 | founder labels' wrapping | label wrapping, phone and sideways |
| section-tiles/04 | floating card width, phone | one customer card 32px narrower |
| back-button | layer title font | the layer title's size |
| back-button | layer Back | the Back's place |
| conversation/13 | purpose pair dialogue name | the dialogue name |
| capability-overview | overview count | the count's place |
| capability-overview | overview bar wrapping, upright phone | the bar stopped wrapping |
| global-settings | stage table duration width | the duration cells' width |
| global-settings | Settings page top | the page's top padding |
| conversation/07 | Theme box head order | the head's order and widths, phone |
| conversation/14 | relationship stage third column | the stage rows' order, phone |
| conversation/14 | relationship stage cell widths | the stage labels' widths, phone |

The rest of the 500 lines is general rules (not screen-size) outweighing each other; it is outside step 3 and held by the same count.

## 5. Sources

1. Playwright, [Visual comparisons](https://playwright.dev/docs/test-snapshots), official documentation.
2. Playwright, [SnapshotAssertions](https://playwright.dev/docs/api/class-snapshotassertions), official documentation.
3. Subito engineering, [How we catch UI bugs early with visual regression testing and Playwright](https://dev.to/subito/how-we-catch-ui-bugs-early-with-visual-regression-testing-and-playwright-5h2a).
4. BrowserStack, [Visual regression testing using Playwright](https://www.browserstack.com/guide/visual-regression-testing-using-playwright).
5. Storybook, [Visual testing (UI Testing Handbook)](https://storybook.js.org/tutorials/ui-testing-handbook/react/en/visual-testing/).
6. Storybook, [Visual testing in Storybook](https://storybook.js.org/blog/visual-testing-in-storybook).
7. M. Fowler, [Test Pyramid](https://www.martinfowler.com/bliki/TestPyramid.html); H. Vocke, [The Practical Test Pyramid](https://martinfowler.com/articles/practical-test-pyramid.html).
8. Google Testing Blog, [Just Say No to More End-to-End Tests](https://testing.googleblog.com/2015/04/just-say-no-to-more-end-to-end-tests.html); [Fixing a Test Hourglass](https://testing.googleblog.com/2020/11/fixing-test-hourglass.html).
9. K. C. Dodds, [The Testing Trophy and Testing Classifications](https://kentcdodds.com/blog/the-testing-trophy-and-testing-classifications).
10. Cypress, [Reduce test duplication](https://docs.cypress.io/ui-coverage/guides/reduce-test-duplication).
11. Chrome for Developers, [Cascade layers](https://developer.chrome.com/blog/cascade-layers).
12. Smashing Magazine, [Getting Started With CSS Cascade Layers](https://smashingmagazine.com/2022/01/introduction-css-cascade-layers).
13. Scrimba, [Organising CSS](https://docs.scrimba.com/css/organising-css).
