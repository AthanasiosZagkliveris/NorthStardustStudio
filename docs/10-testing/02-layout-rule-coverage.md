# Layout rule coverage

Status: **generated**, written 2026-12-03, by `node tools/scripts/layout-check/coverage.mjs` from Design 2 (`docs/08-design/02-layout-rules.md`) and the rule table (`tools/scripts/layout-check/rules.mjs`); do not edit it by hand. Which written layout rule has a check (Research 20, section 4, step 2). The rows are the rows of Design 2's tables in sections 1, 3, 4, 5 and 6; the tokens of section 2 are checked by `npm run tokens:check`.

Every check id is a row of the rule table; the walker (`walk.mjs`) runs it on every page and layer at the sizes the row names. "Elsewhere" names the probe's rulebook (`layout-probe.js`, the desktop widths), the Screens comparison of every pull request (`screens.mjs`: every element's final style at phone upright, sideways and laptop against main), or a test.

**148 rows: 131 have a check that measures the rule; 16 are guarded by the Screens comparison only (a change to them fails a pull request that does not name it, but nothing measures the rule itself); 1 have neither yet.**

## Checked

| Design 2 | Rule | Check ids | Elsewhere |
|---|---|---|---|
| s1 | Proximity |  | probe: "label gap (6) and row gap (12, or 24 across a dividing rule) in every card" (Design 2 s18, Rules checked) |
| s1 | Right-sized controls |  | probe: "control width is a size step" |
| s1 | Readability |  | probe: "a tile's list text holds 4.5:1 on the tile", "a box name over a floating card holds 4.5:1" |
| s1 | Noise |  | Review (AI 2 s13): a principle judged on the screen, no one measure |
| s1 | Related to the answers |  | Review (AI 2 s13): a principle about content, no one measure |
| s3 | arrow 36 |  | probe: "a founder's fold arrow keeps the standard 36px size" |
| s4 | Square | `age-band-one-row`, `square-cells`, `square-cells-page`, `square-cells-centred`, `square-cells-centred-page` |  |
| s4 | XS |  | probe: "control width is a size step" |
| s4 | Code |  | probe: "control width is a size step" |
| s4 | Date |  | probe: "control width is a size step" |
| s4 | S |  | probe: "control width is a size step" |
| s4 | M |  | probe: "control width is a size step" |
| s4 | L |  | probe: "control width is a size step" |
| s4 | Column | `option-whole`, `option-whole-page`, `field-one-layout` | probe: "control width is a size step" |
| s4 | Master tile side |  | probe: "a chapter's master tiles are min((the box's width - the gap) / 2, --quad-max-side) a side"; rule table `master-square` |
| s4 | Rail room at each end of the rule |  | probe: "a page rail is the dots-only or the named width" |
| s4 | A frame's padding and edge |  | probe: "a chapter of master tiles hugs them (two sides, the gap, its padding)" |
| s4 | Between two chapters, between two tiles, under a frame's head |  | probe: "card tiles are 12px apart", page grid gaps (12) |
| s4 | The page's head |  | probe: "a card starts 12px under the page heading's underline" |
| s4 | First tile row's top |  | probe: "a card starts 12px under the page heading's underline" |
| s4 | A lone chapter |  | probe: "a chapter of master tiles hugs them" |
| s4 | The page title | `title-names-system` |  |
| s4 | The footer's band |  | probe: "a card ends 12px above the footer at the lowest" |
| s4 | Rails and arrows |  | probe: "a page rail's arrow is centred on its rail" |
| s4 | Arrow level |  | rule table `capability-arrows` |
| s4 | A text tile's last line |  | probe: "a tile's list items are one line each (two where a forced break is) and inside the list" |
| s4 | A tile with too little room |  | probe: "a tile's list shows at least one line" |
| s4 | The page tags' place | `page-tags-12` |  |
| s4 | A rail too long for the window | `rail-across` |  |
| s4 | A Resources tile short of room | `resource-symbols`, `resource-symbols-layer` |  |
| s4 | The page title | `title-names-system` |  |
| s4 | A tile's content |  | probe: "a tile's list starts 12px under the title's underline", "a tile's symbol stands 12px under its title's rule" |
| s4 | Titles on a page | `chapters-centred` | probe: "a Master Tile's title wraps before it is cut, three lines at most" |
| s4 | The Workbook and the Handbook | `band-heights` | rule table `band-heights` |
| s4 | The Landing page | `landing-link-in-line-size`, `landing-name`, `landing-phone-buttons` |  |
| s4 | A tile under the pointer |  | probe: the hover reactions ("a page tile grows") |
| s4 | Spacing between list lines |  | probe: "a tile's list items are one line each ... and inside the list" |
| s4 | A card's length (floating cards and dialogs) | `card-foot-12` | probe: "a card ends 12px above the footer at the lowest", "a card's body does not scroll on its own" |
| s4 | A floating card beside its dialog | `card-foot-12` |  |
| s4 | Larger symbols where a tile has the room | `resource-symbols` |  |
| s4 | One rule for a screen's tiles | `one-tile-rule`, `one-tile-rule-layer` |  |
| s4 | A dialog's titles that do not fit |  | probe: "a section tile's title is inside its square" |
| s4 | A dialog's height |  | probe: "a card ends 12px above the footer at the lowest" |
| s4 | A System's tile on its Capability's page | `systems-centred` |  |
| s4 | A Capability's title on a laptop or tablet | `capability-title-centred` |  |
| s4 | A Capability's Systems on a laptop | `back-under-logo`, `systems-fill`, `workbook-back`, `workbook-top-band`, `settings-level` |  |
| s4 | A System's symbol on a laptop's grown tiles | `system-symbol` |  |
| s4 | The tiers |  | rule table `landscape-no-scroll`; probe: "a page of tiles whose chapters fit above the footer does not scroll" |
| s4 | A touch screen (a tablet) | `part-places`, `tablet-back`, `completed-row-columns` |  |
| s4 | One place per part per screen size | `part-places`, `tablet-back`, `completed-row-columns` |  |
| s4 | A dialog tile's symbol | `dialog-symbol` |  |
| s4 | A touch screen | `press-area-own`, `press-area`, `press-area-each`, `press-area-each-layer` |  |
| s4 | The page title in the header | `header-title` |  |
| s4 | A phone | `phone-layer-under-header` |  |
| s4 | A phone's page of chapters | `phone-chapter-titles`, `phone-only-tiles-coloured` |  |
| s4 | A phone's band, arrows and Back | `phone-rail-even`, `phone-one-no-arrows`, `phone-page-rail-even`, `phone-page-one-no-arrows` |  |
| s4 | The phone rail | `phone-rail-parts`, `phone-rail-line`, `phone-rail-inset`, `phone-rail-spread`, `phone-rail-gaps`, `phone-rail-clear`, `phone-layer-rail-parts`, `phone-layer-rail-line`, `phone-layer-rail-inset`, `phone-layer-rail-spread`, `phone-layer-rail-gaps`, `phone-layer-rail-clear`, `foot-band-takes-tap` |  |
| s4 | A phone's title row, band and scrolling | `phone-top-band-height`, `phone-top-band-height-page`, `phone-notes-head`, `phone-title-gaps`, `phone-title-button`, `phone-scroll-marker`, `phone-layer-scroll-marker`, `phone-title-place` |  |
| s4 | A phone's band and pages, upright (round 4) | `phone-band-48` |  |
| s4 | A phone's pages (round 5) | `phone-layer-no-frame`, `no-empty-band`, `empty-band-no-room`, `first-row-gap`, `chapter-titles-one` |  |
| s4 | A phone's colours, dialogs and cards (round 6) | `phone-layer-side-to-side`, `phone-layer-under-header`, `phone-dialog-two-a-row`, `phone-open-answer-two-lines`, `phone-only-tiles-coloured` |  |
| s4 | A phone's dialogs, floating cards and pages (round 7) | `touch-scroll` |  |
| s4 | A phone's Back, cards and dialogs (round 8) | `phone-layer-side-to-side`, `phone-back-arrow-alone`, `phone-back-named` |  |
| s4 | A phone's settings, cards and dialogs (round 9) | `phone-on-screen` |  |
| s4 | A phone's cards and dialogs after the desktop (round 10) | `payment-plan-rows`, `phone-words-on-screen`, `label-beside-clear` |  |
| s4 | A phone's cards and dialogs (round 11) | `recorded-gap` |  |
| s4 | A phone's bottom gap and an activity's line (round 12) | `phone-page-end` |  |
| s4 | A phone's Calendar and a card's stacked rows (round 13) | `phone-calendar`, `stacked-rows`, `static-name-edge` |  |
| s4 | A phone's lines, tiles and cards (round 14) | `phone-back-24` |  |
| s4 | A phone's tiles, dialogs, Back and Settings (round 15) | `phone-back-24`, `card-top-band` |  |
| s4 | Cards and tiles on a phone (round 23) | `phone-layer-title-h2` |  |
| s4 | Cards on a phone (round 24) | `first-band-on-title` |  |
| s4 | One rhythm on a phone, checked (2026-12-02) | `band-content-top`, `band-content-foot`, `bands-meet`, `section-band-gap`, `section-band-double`, `title-after-back`, `layer-end`, `section-band-height`, `section-band-no-line`, `fold-arrow-line`, `list-stays-open`, `back-after-resize`, `tapped-back`, `tile-lists-edge` |  |
| s4 | One section band, one header on a phone (2026-12-03) | `line-1px`, `double-4px`, `section-band-48`, `section-bands-one-look`, `header-note-after-title` |  |
| s4 | A phone's page title | `page-titles-one` |  |
| s4 | A phone in landscape | `sideways-back-on-title`, `sideways-one-back`, `sideways-back-inside`, `sideways-back-line`, `sideways-no-reserve`, `roadmap-full-width`, `roadmap-bar-name` |  |
| s4 | A card's title, its foot and its rows (round 13, second batch) | `title-band-owner`, `card-top-band`, `dialog-titles-one-look`, `card-titles-one-look`, `layer-titles-one-look`, `box-titles-one-look` |  |
| s4 | Cards, dialogs and Settings (round 16) | `phone-only-control`, `figures-grouped`, `dates-day-first` |  |
| s4 | Dialogs, cards and Settings on a wider screen (round 17) | `roadmap-month-lines`, `completed-band-grey` |  |
| s4 | The cell-size round (2026-12-09) | `payment-plan-columns`, `other-list-joined`, `founder-figures-beside`, `picker-chevron-inset`, `settings-table-head-band` |  |
| s4 | The Strategy cards (2026-12-09) | `strategy-head-name-under-label`, `strategy-one-right-edge`, `strategy-tag-edge`, `date-cell-whole`, `strategy-nested-cards` |  |
| s4 | Settings on every screen (round 18) | `settings-section-band`, `settings-asset-band` |  |
| s4 | Settings' columns (round 19) | `settings-one-set-of-columns`, `settings-cell-12-in` |  |
| s4 | Settings as one sheet (round 20) | `settings-band-48`, `settings-order`, `settings-last-row-no-line`, `settings-last-row-gap`, `settings-rows-one-height` |  |
| s4 | Settings' tables, one structure (round 21) | `settings-stages` |  |
| s4 | Settings' row Resets (round 22) | `settings-no-table-reset`, `settings-row-reset-gap` |  |
| s4 | 1. Page | `text-group-tokens`, `text-level-weight` |  |
| s4 | 2. Section | `text-group-tokens`, `text-level-weight` |  |
| s4 | 2. Section | `text-group-tokens`, `text-level-weight` |  |
| s4 | 3. Item | `text-group-tokens`, `text-level-weight` |  |
| s4 | 4. Body | `text-group-tokens`, `text-level-weight` |  |
| s4 | 4. Body | `text-group-tokens`, `text-level-weight` |  |
| s4 | 5. Small | `text-group-tokens`, `text-level-weight` |  |
| s4 | Phone | `text-group-tokens` |  |
| s4 | Tablet | `text-group-tokens` |  |
| s4 | Laptop | `text-group-tokens` |  |
| s4 | Monitor | `text-group-tokens` |  |
| s5 | A side-label row |  | rule table `floated-card-grid`, `cell-over-label`, `label-beside-clear` |
| s5 | Label, cell and unit on one row |  | probe: "text beside a control on its centre line"; rule table `floated-card-grid` |
| s5 | A label above its control |  | rule table `label-over-6`, `label-over-text-box`, `option-whole` |
| s5 | A label on its cell's centre line |  | probe: "text beside a control on its centre line", "an i on its words' centre line" |
| s5 | A long label |  | rule table `cell-over-label`, `label-beside-clear` |
| s5 | A measured label column | `own-label-column-one-line`, `measured-column-cards` | rule table `own-label-column-one-line`, `range-cells-aligned` |
| s5 | A tick and its words as the label | `unticked-no-cell` | probe: "a tick and its cell stand on one row"; rule table `responsible-one-row`, `unticked-no-cell` |
| s5 | Cells start at one left edge |  | rule table `card-cells-one-edge`, `range-cells-aligned` |
| s5 | Names in a row, centred |  | rule table `name-middle`, `number-on-name-line` |
| s5 | Rows with their labels above |  | rule table `floated-rows-one-line`, `expense-cells-phone`, `cost-row-phone` |
| s5 | On an upright phone | `expense-cells-phone` | rule table `label-beside-clear`, `phone-words-on-screen`, `card-cells-one-edge` |
| s6 | Text box (input, textarea) |  | rule table `hover-reacts`, `hover-one` (the text box) |
| s6 | Text holder (an image's name and description, one box) |  | rule table `hover-reacts` (the text holder) |
| s6 | Picker |  | rule table `hover-reacts` (the picker) |
| s6 | Tick box |  | rule table `hover-reacts` (the tick box) |
| s6 | Radio (RadioChoice) |  | rule table `hover-reacts` (the radio) |
| s6 | Date cell, month cell | `card-hover-date` |  |
| s6 | Calendar button (inside a date or month cell) | `card-hover-calendar`, `calendar-note-tone` |  |
| s6 | Calendar card, colour picker card | `calendar-card`, `colour-card` |  |
| s6 | Text link (every one: text-links.css) | `card-hover-text-link` |  |
| s6 | Link symbol | `card-hover-link-symbol` |  |
| s6 | Funnel (founder's Responsibilities) | `card-hover-funnel` |  |
| s6 | The tile or box that opened the open card | `opener-halo` |  |
| s6 | Add button |  | rule table `hover-reacts` (the add button) |
| s6 | x (remove) |  | rule table `hover-one`, `one-x` |
| s6 | Fold arrow (FoldArrow, 36px) |  | probe: "a founder's fold arrow keeps the standard 36px size" |
| s6 | Page tile (its slot: button, list, "+") |  | probe: "a page tile's slot is the tile's size" |
| s6 | Box in a dialog (subcategory, founder, add; a card has no inset light and shade, only its drop shadow) | `card-hover-box` |  |
| s6 | Item of a page tile's list | `hover-list-item` |  |
| s6 | "+" box (a page tile's, 36px; the Activity card's Add Team, 32px) |  | probe: "a tile's + box is a 32px square", "a tile's + box stands at its lower right, 12px from the edges" |
| s6 | "i" of a coloured card | `card-hover-i`, `hover-i` |  |
| s6 | Line under a parent's Status ("Open Activity “...”", an alarm when the child holds details) |  | probe: "a parent says ONE thing under its Status: Open Activity “...”" |
| s6 | A child's name (the link to its parent) |  | probe: "a child's name text starts at the name cell's left edge", "the link of a child opens it with its parent" |
| s6 | Label arrow (beside a label or a card title) |  | probe: "a title arrow is centred on its title's line", "a title arrow's glyph is the title's size"; rule table `fold-arrow-line` |

## Guarded by the Screens comparison only

| Design 2 | Rule | Why a measure is not needed, or what is still to write |
|---|---|---|
| s4 | Page width (the title rule) | a computed width; every change shows at the five Screens sizes |
| s4 | A frame's head (its title) | one token (--section-head-height), checked by tokens:check |
| s4 | The type | the fluid scale is tokens (tokens:check); every computed size is compared |
| s4 | The page's symbol | a drawn size from the ink; every change shows |
| s4 | Phone 390 x 844 (upright) | a record of the sizes measured on that screen, not a rule of its own; the five Screens sizes (phones and tablets both ways, the laptop) are compared on every pull request |
| s4 | Phone 412 x 915 (upright) | a record of the sizes measured on that screen, not a rule of its own; the five Screens sizes (phones and tablets both ways, the laptop) are compared on every pull request |
| s4 | Phone 844 x 390 (sideways) | a record of the sizes measured on that screen, not a rule of its own; the five Screens sizes (phones and tablets both ways, the laptop) are compared on every pull request |
| s4 | Tablet 768 x 1024 (upright) | compared at this very size on every pull request (since 2026-12-06); the five Screens sizes (phones and tablets both ways, the laptop) are compared on every pull request |
| s4 | Tablet 820 x 1180 (upright) | a record of the sizes measured on that screen, not a rule of its own; the five Screens sizes (phones and tablets both ways, the laptop) are compared on every pull request |
| s4 | Tablet 1024 x 768 (sideways) | compared at this very size on every pull request (since 2026-12-06); the five Screens sizes (phones and tablets both ways, the laptop) are compared on every pull request |
| s4 | Laptop 1024 x 768 | compared at this very size on every pull request (since 2026-12-06); the five Screens sizes (phones and tablets both ways, the laptop) are compared on every pull request |
| s4 | Tablet 1180 x 820 (sideways) | a record of the sizes measured on that screen, not a rule of its own; the five Screens sizes (phones and tablets both ways, the laptop) are compared on every pull request |
| s4 | Laptop 1280 x 800 | a record of the sizes measured on that screen, not a rule of its own; the five Screens sizes (phones and tablets both ways, the laptop) are compared on every pull request |
| s4 | Laptop 1366 x 768 | a record of the sizes measured on that screen, not a rule of its own; the five Screens sizes (phones and tablets both ways, the laptop) are compared on every pull request |
| s4 | Monitor 1536 x 864 | a record of the sizes measured on that screen, not a rule of its own; the five Screens sizes (phones and tablets both ways, the laptop) are compared on every pull request |
| s4 | Monitor 1920 x 1080 and wider | a record of the sizes measured on that screen, not a rule of its own; the five Screens sizes (phones and tablets both ways, the laptop) are compared on every pull request |

## No check yet

| Design 2 | Rule |
|---|---|
| s4 | Channel fee notes in an "i" (2026-12-28) |
