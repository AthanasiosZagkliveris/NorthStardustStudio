# Review: how a screen is judged, and the checklist to tick

Status: **rules**, written 2026-10-20. The standard a screen is judged by, how each criterion is measured, the form of a review report (sections 1 to 12), and the checklist to tick before saying done (section 13; it was `review-checklist.md` until 2026-11-21).

This document is the standard a table, a tile, a card, a floating card, a dialog, a pop-up window, a page or a control is judged by. Section 13 is the short list to tick; sections 1 to 12 are the reference behind it: for each criterion, the standard, where the standard comes from, how to measure it and what counts as a failure. A review that does not name its criteria, measure them and report them is not a review.

## Contents

1. [How a review is done](#1-how-a-review-is-done)
2. [The rules of the work](#2-the-rules-of-the-work)
3. [Typography: size, weight, case, tracking, colour](#3-typography-size-weight-case-tracking-colour)
4. [Spacing and gaps](#4-spacing-and-gaps)
5. [Controls](#5-controls)
6. [Colour: what follows what](#6-colour-what-follows-what)
7. [Tiles, cards and stacks](#7-tiles-cards-and-stacks)
8. [Tables, lists and windows](#8-tables-lists-and-windows)
9. [Pages](#9-pages)
10. [Words, data and accessibility](#10-words-data-and-accessibility)
11. [The report](#11-the-report)
12. [The measuring tools](#12-the-measuring-tools)
13. [The checklist: what to tick when reviewing a table, tile, card, page or control](#13-the-checklist-what-to-tick-when-reviewing-a-table-tile-card-page-or-control)

## 1. How a review is done

1. **Fix the subject and the state.** Name what is reviewed (a table, a card, a pop-up window) and the state it is judged in (open, folded, empty, long data, hovered, focused, pressed, disabled). A review of one state says so.
2. **Open it as the owner does**: in a browser, from the real example (Lumen & Loom, and Quillfield where it differs), reached through the pages, at 1440 wide, in the light mode first. A test render is not a look.
3. **Take the picture** before any change, in light and dark (and sepia where the subject has its own ground).
4. **Measure, do not read by eye.** Every number in sections 3 to 8 is measured from the running page (computed style and box), not guessed from a picture. A difference of more than 1px, or of a token, is a finding.
5. **Compare with the same kind elsewhere.** A control, a heading, a card or a pop-up is correct when it is the same as the other of its kind (rule 8 of `09-layout-rules.md`: a difference is a defect). Measure one other of the kind beside it.
6. **Write the findings** as in section 11, fix them by the rules of section 2, and measure again.

## 2. The rules of the work

1. **Replace, never adjust.** A hand-made control is replaced by the app's own component of its kind; its style is not tuned. If no component of the kind exists, the review asks before writing one.
2. **Components first** (Interface 1, `../06-interface/`): `RemoveButton`, `AddButton` (shapes wide, box, tile; `look`), `TextLink`, `OptionPicker`, `ValuePicker`, `MultiPicker`, `TickField`, `TextBox`, `NumberCell`, `TextField`, `DateCellInput`, `FoldArrow`, `NavArrow`, `FunnelButton`, `InfoNote`, `CardShell`, `CardHead`, `Tile`, `TileGrid`, `BusinessCard`.
3. **Tokens, not values.** A size, a gap, a colour or a radius is a token (`global.css`, `colors.generated.css`, `components.generated.css`); a value written in a rule is a finding unless the rulebook lists it.
4. **The style lives with the component.** What a shared control looks like is in the sheet the component imports, so it is the same on every page (the Landing, the System Selection, the Notes panel, the header and the documents load no interview sheet).
5. **One of each.** One component, one rule, one reaction per kind. A second class that adds a look, a hover or a size to a shared control is a finding.
6. **Delete what is dead**: the old rule, the old markup, the old test expectation; `npm run lint:css` is the proof.

## 3. Typography: size, weight, case, tracking, colour

The scale is closed: `--font-small` 14px, `--font-body` 18px, `--font-h3` 24px, `--font-h2` 28px, `--font-h1` 36px. A size outside it is a finding.

| Text | Size | Weight | Case | Tracking | Colour |
|---|---|---|---|---|---|
| A page title | `--font-h1` | bold | as written | `--bold-tracking` over the rest | the text colour |
| A dialog or card title, a box name over a floating card | `--font-h3` | bold | as written | the bold tracking | the title ink / the card's label colour |
| The caps title (a card kind word, a group heading: "1. SEGMENT", "INCLUDE") | `--font-body` | 600 | capitals on screen only | 0.05em | `--caps-title-color` (muted, 4.5:1 or more on its ground) |
| A field label | `--font-body` | regular | sentence case | none | the card's label colour (`--label-color`): the darker tint of the card's hue |
| A value in a cell, a dropdown option, a tick's words | `--font-body` | regular (the chosen option 700) | as written | none | the text colour (a tick's words: the label colour, `--label-color`; owner's list, 2026-10-20; 2026-11-19 reconciliation) |
| A labelled button (add, header tool, export, toggle option) | `--font-body` | 500 | capitals on screen | 0.1em (`--rest-tracking`) | the accent ink |
| A text link | `--font-body` | regular; bold under the pointer | as written | the bold's tracking at rest, so nothing moves | the link blue |
| A tile title | `--font-body` | 600 | as written | 0.15em | the tile's ink |
| A tile's list, a count, a note, a table body in the small size | `--font-small` | regular | as written | none | the muted text colour |
| A tooltip | `--font-small` | 500 | as written | none | the tooltip text colour |

Measure: `fontSize`, `fontWeight`, `letterSpacing`, `textTransform`, `color` of the element. Findings: a label in capitals that is not a caps title or a button; a tick's words in capitals or in the small size; text smaller than `--font-body` on a button; two headings of one kind in two sizes; a colour that is not a token; contrast below 4.5:1 (3:1 for large text and for a non-text sign) in any mode (`npm run tokens:check`).

**Tracking follows weight**: bold text, at rest or under the pointer, carries `--bold-tracking`; a button's box never changes size under the pointer (the thickening is drawn on the letters, `--hover-bold`).

## 4. Spacing and gaps

The gaps are the closed set, as tokens: 2, 4, 6, 8, 12, 16, 24px (`--gap-*`) and the named spaces below. A gap that is not in the set is a finding.

| Between | Gap |
|---|---|
| a label and the control it names | `--space-label` 6px |
| one field and the next | `--space-field` 12px |
| one card and the next in a list | `--space-card` 12px |
| the border of a card or a section box and its content | `--card-padding` 12px |
| one cell and the next in a row | `--space-cell` 12px |
| one row of a table or a list and the next | `--space-row` 6px |
| one column and the next | `--space-column` 12px |
| a floating card and its title tag, and its record tag | 12px |
| the words of a tag and its edges | 6px above and below, 12px at the sides |
| the "i" and the last word of its label | 6px |
| a tick box and its words | 8px |
| a card's head number and its name | 8px, the numbers in one column |

Measure: the box rectangles of the two neighbours; the gap is the distance between them. **One centre line** in a row (within 1px); **one top and one bottom** for components of one height; the same x for the same column down a list. Findings: neighbours touching (0 gap) where the rule gives a gap; unequal gaps in one list; a row whose centres differ; a control pushed off its row's end.

## 5. Controls

| Kind | Height / size | Look | Component |
|---|---|---|---|
| A single-line cell (text, number, date, dropdown) | 44px (`--control-square`), the widths of the closed set (`--control-xs`, `-code`, `-date`, `-s`, `-m`, `-l`, or hugging the widest option) | no stroke at rest, the recessed field, 6px corners | `TextBox`, `NumberCell`, `DateCellInput`, `OptionPicker` |
| A labelled button | 44px (`--add-button-height`) | the accent ink, line and ground; capitals; 6px corners | `AddButton` |
| The × and the + box | 32px | the two-colour swap | `RemoveButton`, `AddButton` (box) |
| A tick box | 24px, corner 4px | drawn, recessed, ticked blue with the check | `TickField` |
| A fold arrow | 36px (the label arrow: the label's own size, a 24px hit area at least) | the outlined triangle, filled under the pointer | `FoldArrow` |
| A navigation arrow | the 44px circle of a page arrow; the 32px square for a row move | | `NavArrow` |
| The "i" | 24px (2026-11-19 reconciliation) | the ground, a stroke and its letter in the card's tint; a swap under the pointer | `InfoNote` |

A dropdown is **one** component for one choice (`OptionPicker`) and **one** for several (`MultiPicker`): its trigger, its chevron, its list (no stroke, the raised edge and the drop shadow; options 43px; the chosen one bold) are the same on every page. A dropdown is never drawn as a button or as an input.

Reactions (Interface 5, `09-layout-rules.md` section 6): every control that can has **hover**, **focus**, **pressed** and **disabled**; measure each state's `boxShadow`, `backgroundColor`, `color`, `textShadow` against the kind's row and against a second control of the kind. A control that is not a button does not look like one, and a button does not look like a field.

## 6. Colour: what follows what

1. **A card, its tile, its tags, its pop-ups and its windows are one family**: the ground, the line and the ink come from the card's hue (`--strategy-theme-hue`, the `--theme-*` tokens). A neutral grey or white window beside a coloured card is a finding.
2. **A card is not a tile.** A tile (a button that opens something) has the inner light and shade (`--box-inset`) and the drop shadow; a card (an opened tile, a floating card, a nested card, a dialog frame) has its 1px edge, the inner light and shade (`--box-inset`) and the drop shadow, as every floating card's box has (layout rules section 10, "A dialog darkens the page behind it, a floating card does not"; tile-and-card pattern, "A floating card shades only the chapter"). What tells a tile from a card is that a tile opens something and grows under the pointer.
3. **A completed card is an ordinary card in four greys** (`--bg-hover` and its three companions); what stands with it takes the same greys.
4. **The modes** (light, dark, sepia) are all the same design: measure each; a ground that stays light in the dark mode, or a shadow that glows (a shadow is the ink shadow, never the edge colour), is a finding.
5. **No colour alone**: a state is also shape, weight or text.

## 7. Tiles, cards and stacks

1. **A tile** is a true square of its grid (`--section-tile-size`), its title on the page wrapping to three lines at most, in a dialog on one row sliding under the pointer (layout rules sections 8 and 9), its list under it, its corners `--tile-radius` 8px; under the pointer it grows 110% about its aimed corner, the others staying.
2. **A card** stands at `--open-card-width` (494px) at most, its content 468px; its head is the number, the name cell (44px) and the x; everything under the head starts and ends where the name cell does.
3. **A stack of cards** (a pair: a card and the card it leads to) is drawn once: one scrim, one shadow, the layer under it hidden, the arrows and rails of a hidden layer hidden. Open the same card three ways (its tile, a link, the Inventory) and from a stack: the result is the same card in the same place.
4. **Opening and closing**: Escape closes every layer at once (`CLOSE_TILES_EVENT`; 2026-11-19 reconciliation); a press outside closes the card; a dialog's Back goes up one level; nothing that should stay open closes, nothing that should close stays.
5. **A card that leads to another** (a founder's responsibility to an activity or a legal expense) stacks the second under the first and keeps the first visible.

## 8. Tables, lists and windows

1. **A table** fits its panel or scrolls sideways with its heading and its first column kept; a column is named by what it holds (not counted); a number is right-aligned in figures of one width, its unit once in the header (beside each figure where the rows differ, a stage in months or years); the columns run in one order: the row's name, then its figures and words; a table has no table-wide Reset: a row whose value differs from the app's own shows a Reset symbol (`RowResetButton`, the "i"'s disc with a turning arrow) after its name and its "i", its tooltip saying what it puts back, and only while it differs; a column's "i" stands beside the column it explains; a short column never breaks a word; the first column is one row cut by an ellipsis; rows are one height per size step; the text size is one of the three steps (14, 18 and 24px) and the default is the one that fits.
2. **A list** (a numbered list, a bulleted list, a tile's list) has the one gap between marker and text and the one line height (`--section-tile-line-height` 1.45 for a wrapping list).
3. **A pop-up window** (a menu, a filter window, a dropdown's list, a note, the calendar's list) opens next to its control, is placed free of the boxes around it, is the card's family in colour (section 6), has the app's type scale (section 3: its labels are field labels, its group heads caps titles, its options the dropdown's options, not smaller than `--font-body` unless the rulebook says), the app's controls (section 5), a width of the closed set, a maximum height with its own scroll, and closes on a press outside and on Escape, the focus returning to its control.
4. **A tooltip** follows Interface 8 (`../06-interface/08-tooltips.md`): a pressed control only; an icon says its name; cut words whole; what the words do not say; never what is shown.
5. **A dialog** has the one dialog ground and frame; its Back and its rails are the app's.

## 9. Pages

1. **The page is complete**: its heading, its rails (pages and sections), its Back, its header and footer, each in place at 768, 1366, 1440, 1536 and 1920 wide, with a minimum width of 768.
2. **The order and the alignment**: the order of its blocks follows the spec of the page; the columns align at one x; nothing is cut or hidden under the fixed header or footer.
3. **Every state of the data**: empty, one, many (hundreds), a very long name, a long number; folded and open.
4. **Navigation**: reached from the Review, the calendar, a card's link and the header; each lands on the same place and leaves a way back.

## 10. Words, data and accessibility

1. **Words**: sentence case, the same word for the same thing everywhere, no bracketed hint in a dropdown option (the "i" says it), no word the app does not use (a removed option leaves no trace in the words).
2. **What is shown is what is stored**: change an answer, and every place that shows it changes (the page, the Inventory, the Review, the calendar, the documents, the exports).
3. **Old data**: a removed option or a renamed field leaves old answers cleared and said, never lost or shown wrong.
4. **Names**: every control has an accessible name; an icon-only control has an `aria-label`; no `title` repeats it.
5. **Keyboard**: every control reachable by Tab and answering Enter and Space; a list by the arrows; Escape closes every layer at once (2026-11-19 reconciliation); the focus is visible and returns where it came from.
6. **WCAG 2.2 AA**: text contrast 4.5:1, the boundary of a control 3:1 on its ground (`--cell-edge`, a list's border), target size (24px at least), focus visible, no information by colour alone.

## 11. The report

A review is reported per criterion family, in this form:

| Criterion | Standard | Measured | Verdict |
|---|---|---|---|
| Type: a filter window's tick words | `--font-body`, regular, sentence case | 14px, uppercase | **Fail** |

Then: **what was fixed** (with the component or the token used), **what was measured again** (the picture after, in the same states and modes), **what was not looked at** (the modes, widths, pages and states left, and why), and **what needs the owner's decision**. "Done" is never said for what was not measured. A check made in a headless browser says so (the owner's window may be stale: ask for a hard reload; a hover or a pressed state is driven by hand).

## 12. The measuring tools

- **The automatic check**: `npm run check:layout` (0 new findings; it measures widths, gaps, alignment, the reactions of each kind and the ×); `npm run check:layout:wide` adds the three reading modes and the screen classes and lists every finding (it keeps no baseline); `npm run check:card` audits one floating card of questions (the pattern: `09-layout-rules.md`, section 8, "A floating card of questions"). How to run each: `03-toolchain-and-verification-playbook.md`.
- **The lints**: `npm run lint:css` (dead and shadowed rules), `npm run lint:styles` (colours, sizes and values written in rules), `npm run lint:controls` (a second look set on a shared control), `npm run tokens:check` (contrast), `npm run docs:check`, `npm run tables:check`, `npm run library:check`.
- **The tests**: the whole suite; a test that reads a stylesheet is a guard on a criterion above.
- **The browser**: a script that opens the page, drives the state, and prints the computed style and the box of each element under review; the pictures before and after.

## 13. The checklist: what to tick when reviewing a table, tile, card, page or control


Read this before reviewing or changing anything on screen, and tick every line that applies before saying "done"; sections 1 to 12 give the standard behind each line. Each line is here because it was missed once. The rules it points to are in `09-layout-rules.md` and, in `../06-interface/`, Interface 5 (the reactions), Interface 1 (the shared components) and Interface 8 (the tooltips).

### 13.0 Before looking

1. **Open the thing in a browser, as the owner sees it**: the real example (Lumen & Loom, and Quillfield where it differs), the page as it is reached (not a test render). A passing test is not a look.
2. **Say what is being reviewed** (a table, a tile, a card, a dialog, a pop-up, a page) and find its rules: grep the rulebook for its name before judging.
3. **Take the picture before changing anything**, in light and dark (and sepia where the thing has its own ground), so the change can be compared.

### 13.1 Every control: replace, never adjust

1. **Name what kind of control it is** (remove ×, add +, labelled button, text link, dropdown, tick, text box, number, date, segmented choice, fold arrow, navigation arrow, funnel, "i", tab).
2. **Use the existing component of that kind** (`RemoveButton`, `AddButton` with its shape or `look`, `TextLink`, `OptionPicker` / `ValuePicker` / `MultiPicker`, `TickField`, `TextBox` / `NumberCell` / `TextField`, `DateCellInput`, `RadioChoice` / `FittingRadioChoice`, `FoldArrow`, `NavArrow`, `FunnelButton`, `InfoNote`). If none fits, stop and ask; do not write a look of its own, do not restyle a copy.
3. **No `<button>`, `<input>`, `<select>` or `<textarea>` of its own** outside the components themselves.
4. **No second class that adds a look** to a shared control (a hover, a ring, a size). A place's class says only where it stands. Where a place must differ (the ground of what it adds, a tighter padding, compact rows), it sets the control's **named hook**, a custom property the control's own stylesheet reads (`--add-button-ground`, `--add-button-padding`, `--tab-ink`, `--menu-option-height`, `--plus-size`); a state the control has only in one kind of card (completed, frozen, in an Infrastructure & Capability card, a lacking field) is written in the control's own stylesheet. `npm run lint:controls` holds this, its baseline empty since 2026-12-03.
5. **Delete what the replacement makes dead** (the old CSS, the old test's expectation) and run the dead-rule lint.
6. **A control's style lives with the control** (the component imports it): look at it on a page that does not load the interview sheets (the Landing, the System Selection, the Notes panel, the header, the documents).

### 13.2 Size, shape, colour

1. **Heights**: a single-line control and a labelled button 44px (`--add-button-height`, `--control-square`); the × and the "+" 32px; a tick 24px; the fold arrow 36px. Nothing random.
2. **Widths**: the closed set of widths (`--control-s/m/l`, hug, fill); a table column by what it holds.
3. **Colour follows the card**: a card, its tile, its tags, its pop-ups and windows take the card's hue (ground, line, ink), never a neutral grey or black where the card has a colour.
4. **A card is not a tile**: a card has its 1px edge, the inner light and shade (`--box-inset`) and a drop shadow, as every floating card's box (layout rules section 10); a tile is what opens something and grows under the pointer.
5. **Tokens, not values**: no hard-coded colour, size or gap; the tokens check and the style lint stay green.
6. **Text**: the type scale (14 / 18 / 24 / 36), the tracking that follows weight, text colour with the contrast of the rulebook in every mode.

### 13.3 Reactions: every control that can has them

1. **Hover** (the kind's own: glow, ground, thickened letters), **focus** (ring), **active / pressed** (darker), **disabled** (muted, not-allowed), **open** where it opens.
2. **One reaction per kind**: compare two controls of the same kind side by side (the add button against a header tool against a calendar button); a difference is a defect.
3. **Press and keyboard**: Enter, Space, Escape, arrows where the control has them; Escape closes what opened last.

### 13.4 Tooltips and names

1. Only a pressed control has a tooltip; an icon says its name; cut text says itself whole; never what is already shown (Interface 8). A dropdown, a field, a tick, a tile, a label: none.
2. Every control has an accessible name; an icon-only control has an `aria-label`; no `title` that repeats it.

### 13.5 Layout and behaviour

1. **Does it fit?** At 1920, 1536, 1440, 1366 and the minimum 768: nothing cut, nothing wrapped by word where a phrase should stay together, nothing pushed off the edge; where it cannot fit, it scrolls, and the heading and the first column stay.
2. **Alignment**: one centre line in a row, one top and bottom for components of one height, the gaps of the closed set (6, 8, 12, 16).
3. **Layers**: a card over a card hides the one under it (one stack, one scrim, no double shadow); the page behind is shaded once; arrows and rails of a hidden layer are hidden.
4. **Order of opening and closing**: open A, then B from A, then C from B; close with Escape, Back and a press outside; each leaves the right thing open. Open the same card two ways.
5. **Empty, one, many, long**: no data, one row, hundreds of rows, a very long name, a number with many digits.
6. **Dark, light, sepia**: each, with the picture of section 0.

### 13.6 Content and data

1. **Words**: sentence case, no abbreviations that are not the app's, no bracketed hints in a dropdown option (the "i" says it), the same word for the same thing everywhere.
2. **What it shows is what is stored**: change an answer and see every place that shows it change (the page, the Inventory, the calendar, the review, the documents).
3. **A removed option**: what happens to old data that held it (cleared, said in the description, never lost silently).
4. A change to a label, option or condition updates its "i" in the same commit (Interface 10, 3.6).
5. **Voice**: every text is affirmative and natural, with no "unlike", "instead of", "rather than" or "not X but Y" framing (`standard.md`, section 3).

### 13.7 Proof before "done"

1. The steps of `03-toolchain-and-verification-playbook.md`, in its order: typecheck, the whole test suite, the checks (`tokens:check`, `lint:styles`, `lint:controls`, `lint:css`, `docs:check`, `tables:check`, `library:check`), the build, the layout check (0 new findings), and `npm run check:card` for a floating card of questions.
2. **The pictures after**, next to the pictures before, in the browser: say what was looked at and what was not (dark and sepia, the widths, the other pages that use the same component).
3. **Documents**: step 7 of the playbook (the log row, the rule, the examples, `npm run docs:index`) and the component's state in Interface 1.
4. **Report per request**, one line each: what was done, how it was checked, what is left. Never "done" for what was not looked at.
5. **Commit** only what was changed; no push, merge or tag without the owner's yes (`01-ai-collaboration-rules.md`).

### 13.8 What the headless browser cannot see

It is not the owner's window: the owner's build may be stale (ask for a hard reload), the owner's screen size and zoom differ, and a hover or a pressed state must be driven by hand. Say so when a check rests on it.
