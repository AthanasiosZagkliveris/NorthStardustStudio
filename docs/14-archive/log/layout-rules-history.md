# Layout rules: their history

Status: **archive**, written 2026-12-09. What the layout rules (AI 9, `docs/08-design/02-layout-rules.md`) said before a later decision replaced it, and the old citation map, moved out of AI 9 so it holds the rules in force only (one owner per fact; Diátaxis: reference apart from its story). Each entry names where the words stood; the words are as they were. The change itself is a row of the log (Records 1, `09-records/01-log.md`).

## Moved on 2026-12-09

### Opening, the fold of 2026-11-21 (old citations of sections 21 and 22)

> **Folded on 2026-11-21** (one owner per fact): the tile and card pattern (tile-and-card-pattern.md) went into sections 3, 6, 8 to 11, 13, 16 and 23, and the Customer Engagement layout (customer-engagement-layout.md) into section 11; sections 21 and 22 went into their home sections, each rule under its own bold words, and section 23 keeps its number. An older citation of them reads: 21.1, 21.2, 21.5 and 22.36, section 8; 21.12, 21.17 and 22.32, section 9; 22.13, 22.19 (the pop-ups), 22.29 to 22.31 and 22.34, section 10; 21.3, 21.4, 21.8, 21.9, 22.16, 22.21 and 22.22, section 11; 21.13 to 21.15, 22.1 to 22.6, 22.15, 22.17, 22.18, 22.20, 22.24 to 22.26, 22.28, 22.35 and 22.38, section 6; 22.8 and 22.27, section 3; 22.37, section 7 ("The Workbook"); 22.39, section 12; 21.6, 21.7, 21.16, 21.18, 22.9 to 22.12 and 22.19 (Quillfield), section 13; 22.7, section 15; 21.10, 21.11, 22.14, 22.23 and 22.33, section 16.

### s4, "The page's sizes", row "The type" (replaced by "Text sizes by screen group", 2026-12-08)

| What | Size | Where it is set |
|---|---|---|
| The type | One fluid scale in `rem` (global.css): h1 24 to 36, h2 20 to 28, h3 18 to 24, body 16 to 18, small 13 to 14, moving with the window (the responsive layout, docs/14-archive/proposals/responsive-layout-2026-11-23.md, section 4.2). A master tile's title and list are the body step; a word too wide for its tile takes the small step (`data-title-small`); a chapter's heading steps down to stand on one line (`fitHeading`) | global.css, `TileTitle`, `fitHeading` |

### s4, "A phone's page of chapters"

> rule | was | now: section 23, "Master Tiles never change their sizes" | from 2026-11-26 20:26 a page of two chapters shrank its tiles to show both at once, 115px on Infrastructure & Capability, 147 on Strategy, 173 on the Capabilities | 160px on every page)

### s4, "A phone's band, arrows and Back"

> (an arrow until 2026-12-03)

### s4, "The phone rail"

> was: a layer held sideways kept the laptop's side tab off the window's left, its bullets at x -35, its arrows over the fields; the page's ends dropped an arrow; the bullets 18px from an arrow upright

### s4, "A phone's pages (round 5)"

> (the Segments' list; a chapter's help was one until 2026-12-03, now its "i")

### s4, "A phone's colours, dialogs and cards (round 6)"

> (it replaces the chapter's colour as the page's ground of 2026-11-27)

### s4, "A phone's Back, cards and dialogs (round 8)" (replaced by round 9: dialog tiles stay square)

> Dialog tiles' rows are half as tall again as they are wide, so their lists show.

### s4, "A phone's settings, cards and dialogs (round 9)"

> (round 8's taller rows are not kept)

### s4, "Settings' tables, one structure (round 21)" (replaced by round 22: no table-wide Reset)

> , then the last column holding the table's Reset at the head's right end and a row's own Reset under it (the Channel Fee Table's beside its Note heading; under the table on an upright phone, where the head is read, not seen)

### s4, "Settings' row Resets (round 22)"

> Replaces round 21's Reset column (owner, 2026-12-01 18:55 UTC+2)

### s4, "Larger symbols where a tile has the room"

> it was 25%

### s4, "Larger symbols where a tile has the room"

> glows and wires were tried first

### s4, "Sizes by screen: chapters, master tiles and dialog tiles", the rules (text sizes replaced by "Text sizes by screen group", 2026-12-08)

> Its title is in capitals, 23 to 28px with the window.

### s4, "Sizes by screen: chapters, master tiles and dialog tiles", the rules (text sizes replaced by "Text sizes by screen group", 2026-12-08)

> Its title is 16 to 18px on a laptop or monitor, 12 to 16px on a phone or tablet.

### s4, "Sizes by screen: chapters, master tiles and dialog tiles", the rules (text sizes replaced by "Text sizes by screen group", 2026-12-08)

> Its title is the dialog title (16 to 18px; a phone's layer title the page title's size, round 23).

### s4, "Sizes by screen: chapters, master tiles and dialog tiles", the rules (text sizes replaced by "Text sizes by screen group", 2026-12-08)

> its title the tile title (13 to 18px), its list text the small size (13 to 14px).

### s4, "Sizes by screen", the note on the rules

> **The rules.** (Their text sizes are replaced by "Text sizes by screen group" below, 2026-12-08; the cards' and tiles' sizes stand.)

### s6, the Menu

> Rule | was | now: one umbrella for the tools | Search, Notes, Focus, Settings and the reading mode were five header buttons and the Calendar a rail tab on System Selection only | one Menu holding the six; Ctrl+K and Escape keep their keys; the Focus's "Exit focus" button stays where it is while focus is on.

### s8, tile title (type)

> (capitals; 2026-12-08, it was the body size and 0.15em)

### s8, tile title (type)

> (2026-12-08; it was 14, 18, 24, 28, 36)

### s9, "Incomplete card"

> (It was quiet for any card that lacked its Name when it opened, while its tile flashed.)

### s9, a tile's title in capitals

> Rule | was | now: one case for a kind of tile | the capitals were set per page (the Business pages' main tiles, the categories), so the dialog tiles that open a dialog -- the channels, the Offerings, the Strategic Themes, the Journey Stages -- stood in Title Case | capitals; the layout probe fails

### s8, The type scale on Infrastructure & Capability

> the laptop's were 14, 18, 24, 28, 36. The one deviation found, the dialog's visually hidden name at the browser's 16px, now takes 18.

### s11, the Delivery card

> (This replaces the earlier exception that left the Delivery card out.)

### s4, "Sizes by screen", the measured table of 2026-12-01 as it stood, with its text-size columns (replaced by "Text sizes by screen group", 2026-12-08)

| Window | Chapter card | Chapters a row | Chapter title | Master tile | Master tiles a row | Master tile title | Dialog | Dialog tile | Dialog tiles a row | Dialog tile title / text |
|---|---|---|---|---|---|---|---|---|---|---|
| Phone 390 x 844 (upright) | 358 x 358, no frame | 1 | not shown | 160 | 2 | 13px | 390 x 780 (whole screen) | 176 | 2 | 13 / 13px |
| Phone 412 x 915 (upright) | 380 x 380, no frame | 1 | not shown | 171 | 2 | 13px | 412 x 851 | 187 | 2 | 13 / 13px |
| Phone 844 x 390 (sideways) | 334 x 334 | 2 | not shown | 148 | 2 | 12px | 844 x 403 | 265 | 3 | 13.8 / 13.8px |
| Tablet 768 x 1024 (upright) | 558 x 606 | 1 | 23px | 260 | 2 | 16px | 558 x 614 | 169 | 3 | 16 / 13.6px |
| Tablet 820 x 1180 (upright) | 558 x 606 | 1 | 23.4px | 260 | 2 | 16px | 558 x 614 | 169 | 3 | 16 / 13.7px |
| Tablet or laptop 1024 x 768 | 396 x 444 | 2 | 24.9px | 179 | 2 | 14px | 640 x 452 | 196 | 3 | 16 / 14px |
| Tablet 1180 x 820 (sideways) | 474 x 522 | 2 | 26.1px | 218 | 2 | 16px | 640 x 530 | 196 | 3 | 16 / 14px |
| Laptop 1280 x 800 | 524 x 572 | 2 | 26.8px | 243 | 2 | 16px | 640 x 580 | 196 | 3 | 16 / 14px |
| Laptop 1366 x 768 | 544 x 592 | 2 | 27.5px | 253 | 2 | 17.1px | 640 x 592 | 196 | 3 | 17.1 / 14px |
| Monitor 1536 x 864 | 640 x 688 | 2 | 28px | 301 | 2 | 18px | 640 x 688 | 193 | 3 | 18 / 14px |
| Monitor 1920 x 1080 and wider | 640 x 688 | 2 | 28px | 301 | 2 | 18px | 640 x 696 | 196 | 3 | 18 / 14px |

### s8, Tile grids: one shape (the shapes the old rule "up to 3 x 3" gave)

> Where the old rule ("up to 3 x 3") gave another shape:
>   the Activities group with five categories or more was a column of two across (three rows) and is now two rows; Offering's
>   Capability with seven or more tiles was 3 x 3 and is now 4 x 2 or wider; Offering's two partner kinds in a dialog were a column
>   of two and are now a row of two.

### s8, the Team rows

> , replacing the old "+ Add Team (now "Add to Team")" rectangle

### s13, "Legal Entity"

> it was Registrations and Expenses, and before 2026-11-16 a Capability tile too, removed then: the skills the business still needs are asked on Capacity & Delivery

### s18, the check of the real mouse

> (The old code fails it: 38 failures at 1600 x 780.)

### s18, the check of the Theme tab

> (The old code fails it: the page stopped at 1366 x 768, 2026-11-21.)

### s8, the real-mouse check

> (the old code fails it with 38 failures at 1600 x 780)

### s20, "Layout ideas of 2026-11-20" (settled: built 2026-11-20)

| Page | Rule | Now | Idea |
|---|---|---|---|
| Legal Entity | A chapter shows what its section holds (section 23) | One frame holding one tile, Registrations & Expenses | **Built 2026-11-20** (owner, 13:02 UTC+2: "Move the master Tile to the 1st page, in the Definition Chapter"): the tile is the Definition chapter's fourth, the Identity System one page (section 13) |

### s20, "Layout ideas of 2026-11-20" (settled: nothing to change)

| Page | Rule | Now | Idea |
|---|---|---|---|
| Identity System | Master Tiles one size (section 23) | Definition holds four tiles since 2026-11-20, Purpose three | Nothing to change; Purpose's empty fourth place is the rule |

## Moved on 2026-12-09 (a tablet held sideways is a laptop)

The owner's go of 2026-12-09 15:11 UTC+2 on the report "Touch and mouse: one design for a sideways tablet and a laptop" (Library reports/2026-12-09). The words AI 9 held before, word for word:

### s4, "Text sizes by screen group", "The screen groups" (rows Tablet, Laptop, Monitor)

> | Tablet | Touch | 601 to 1376 | 480 and over | 768x1024, 820x1180, 1280x800 |
> | Laptop | Mouse or trackpad (also a screen that names no pointer) | 601 to 1799 | any | 1366x768, 1536x864, MacBooks 1280x832 to 1728x1117 |
> | Monitor | Mouse | 1800 and over | any | 1920x1080, 2560x1440 |

### s4, "Screen sizes and touch screens", row "A dialog tile's symbol" (its opening)

> | A dialog tile's symbol | Where a dialog's titles do not fit three across on a tablet, or on any touch screen (`data-title-symbols`):

### s4, "Screen sizes and touch screens", row "A touch screen" (its end)

> no hover look (every `:hover` behind `(hover: hover)`, one build step); a dialog at least 640px wide where the page has the room, its tiles three across (owner, 2026-11-26 17:04 UTC+2) |

### s4, "Screen sizes and touch screens", row "The page title in the header" (its opening)

> | The page title in the header | A window 601px wide or more that is 700px tall or less, 1100px wide or less, or a touch screen:

### s4, "The page of tiles", row "A Capability's Systems on a laptop" (its opening)

> | A Capability's Systems on a laptop | With a mouse and the chapters side by side,

### s4, "Text sizes by screen group", "Rules", last bullet

> - Measured 2026-12-08 at the smallest screen of each group: on tablets, laptops and monitors no text is cut at these sizes; on a phone the tile titles at 16 meet the rule above.

## Moved on 2026-12-10

### s4, "Text sizes by screen group", the screen groups and the sideways tablet (replaced 2026-12-10 by the owner's words of 2026-12-09 18:18 UTC+2)

| Group | Pointer | Width | Height | Most used screens (StatCounter, November 2026) |
|---|---|---|---|---|
| Tablet | Touch, upright | 601 to 1376 upright | 480 and over | 768x1024, 820x1180 |
| Laptop | Mouse or trackpad (also a screen that names no pointer), or a tablet held sideways | 601 to 1799 | any (480 and over held sideways) | 1366x768, 1536x864, MacBooks 1280x832 to 1728x1117; tablets sideways 1024x768, 1180x820, 1280x800 |

> A tablet held sideways is a laptop (owner, 2026-12-09 15:11 UTC+2, "Go, as proposed" on the report "Touch and mouse: one design for a sideways tablet and a laptop": the window's size picks the layout and the text sizes, the pointer only the behaviour): it takes the laptop's sizes and layout, and keeps a touch screen's behaviour (section 4, "A touch screen").

> Measured again 2026-12-09 on tablets held sideways (1024x768 and 1180x820, touch) at the laptop's sizes: the same as a laptop of that size.

### s4, the dialog sizes table (rows for a sideways tablet) and "Dialog tile"

> - **Dialog tile**: three to a row, two on an upright phone; square.

| Tablet or laptop 1024 x 768 | 396 x 444 | 2 | 179 | 2 | 640 x 452 | 196 | 3 |
| Tablet 1180 x 820 (sideways) | 474 x 522 | 2 | 218 | 2 | 640 x 530 | 196 | 3 |

### s13, "A strategy card's navigation", the tag's colours (replaced 2026-12-10 by the owner's words "Rails in the same card have different colours")

> in the card's ground and edge colours like every rail tab (`--rail-tab-dots-width`)

### s2, the `--list-number-gap` row, its last sentence (replaced 2026-12-10 by the owner's words "what is the space between the number and the name (general in the app, the number order and the cards name)")

> A card head's number-to-name stays 8px.


### "Order number inside the name cell", its opening (replaced 2026-12-10 by the owner's words "what is the space between the number and the name (general in the app, the number order and the cards name)")

> the number is drawn over the left of the name cell (10px in) and the name's text starts at 38px;


### s2, the `--founder-marker` row (replaced 2026-12-10 by the owner's words "what is the space between the number and the name (general in the app, the number order and the cards name)")

> a single-digit head number in tabular figures (18.3px) plus the head's 8px gap, so the number stands exactly 8px before the name;


## Moved on 2026-12-11

### s8, "The dialog header", a header too long for its row (replaced 2026-12-11 by the owner's words "All the dialogue titles, should be in the same row. The last (current) one has to be fully visible by default")

> Where the header is too long for its row it goes on to a second row between its parts, every name whole, a slash always beside the name after it (owner, 2026-12-10: "there should be enough space to display that word fully"; it stood cut, "/ IGITAL INFRASTRUCTURE", the root's name squeezed to nothing), and the "i" follows the last name. Rule table `dialog-header-one-style`, `dialog-header-names-whole`.

### s8, "The Back stands before the title", its opening (narrowed 2026-12-11 by the owner's words "The Back arrow should appear only at the 1st dialogue card")

> **The Back stands before the title** in every dialog, a tab beside it or none

### s18, "The check", the runs (the wide run keeps no baseline, PR 400)

> - `npm run check:layout:wide`: the three reading modes and the screen classes; its baseline is not written yet.

## Moved on 2026-12-12

The label and cell rules gathered into one table, AI 9 s5, "Labels and cells" (owner, 2026-12-12: "Unify the rules, so they could be easily accessible and readable, as part of the design system"). Each bold name below stays in AI 9 as a pointer to its row.

### s4, "One grid in a floated card", "A field is a side-label row" (now s5, "Labels and cells", rows "A side-label row" and "A label above its control")

> - **A field is a side-label row** wherever its control is a short value (a number, a date, a list, a short text): the label in the label column, wrapping
>   with its "i" on its last word, the cell from 172 at its step (above: money S, a Code figure, a percent or hours XS, every date the Date step), a list alone
>   in its row to 424 (rule 6 of "The shared components"). Open text (Notes, a Purpose) and a tick list keep their label above, across the 424.

### s6, "The shared components", "A label over its control or beside it" (now s5, "Labels and cells")

> - **A label over its control or beside it**: over, with 6px, for a wide control (a text, a list, a tick list, a field under "Links"); beside, in the label column (as wide as the widest label), for a single short cell.

### s8, "A field on one row, its cell at its step" (now s5, "Labels and cells", rows "A side-label row" and "Label, cell and unit on one row")

> - **A field on one row, its cell at its step** (owner, 2026-11-19 13:34 UTC+2: "I have said it already; check the input and drop-down cells to ensure they are the proper size. If it is possible, make the fields align horizontally, to save space"; 13:45, of the Infrastructure Partners & Suppliers card: "This is the proper layout for the floated cards"): a field's label -- a side label or a tick and its words -- its cell and its unit stand on ONE row wherever the card holds them: the label in the card's label column (`--card-label-col`), the cell after it at its step (`numberStep`: money S, a volume Code, a percent, hours or months XS; a dropdown as wide as its longest option), the unit after the cell ("☑ Allowance (£) [cell] a month"; Price (£) and its Frequency on one row). A money field's currency is never a unit after the cell: its symbol is in the label, "Allowance (£)", as on every money field and money column heading (Research 15 item 1). An extra -- an Allowance, a Commission, a Bonus, a space's charge -- takes up to 9,999,999.99 (`NUMBER_LIMITS.moneyExtra`), so its cell is the Code step and the tick, the cell and the unit hold one row of a 494px card; the "Hours a month they can give" of a Partner, Supplier or Staff card is a side-label row, its cell XS. A field goes under its label only where the card is too narrow for the row. The founder's Working Hours and Delivery Hours stay side by side (rule 6 of "Floating cards"). The probe fails a number cell wider than its step and a field under its label that would fit on its row.

### s7, s8 and s11, the label column's width (177px, corrected to 160px: `--card-label-col: 160px` in global.css since the floated-card grid, owner 2026-12-09, "change the 158 to 160")

> - "177px, the width of the tick, "Responsible" and its "i""
> - "`--side-label-short`, 177px"
> - "177px"
> - "Status's, Responsible's: the label column `--side-label-short`, 177px, and its 12px gap"
> - "The Resource's Status label column is 177px: the Status picker is 212px, the longest option ends in an ellipsis there"
> - "`--activity-label-column`, = `--card-label-col`, 177px"
> - "177px"
> - "`--side-label-short` 177px for the card"
> - "177px, the label column of every side-label row, so Start date, Group, Team, Responsible and Frequency start their cells at one x on every Business card"

### s4, "Text sizes by screen group", lists inside tiles (replaced 2026-12-12 by the owner's words "These text should not be part of the body text, but the smallest")

> | 4. Body | Question, field label, answer, option, typed text; button words; lists inside tiles | `--font-body` | 14 | 16 | 16 | 18 | ...
>
> | 5. Small | Captions (dates, counts, status, the "i"), add-button words; the step a tile title drops to | `--font-small` | 12 | 12 | 14 | 14 | ...

### s4, "Four listed items, beside the '+'", in a dialog (the body step it named is gone; TileParts `listCut` removed)

> a tile listing four items or more whose fourth line does not fit between its band (12px under it) and its padding at the body size takes the small size for its list, every tile's list of the dialog with it, the titles keeping the item step (TileParts `listCut`; owner, 2026-12-11), so four show where the small size holds them;

### s8, "The type scale" on Infrastructure & Capability (list text moved from the body step to the small step)

> `--font-small` (captions, a title that dropped a size), `--font-body` (list text, labels, fields)

### s4, "Text sizes by screen group", lists inside tiles (replaced 2026-12-12 by the owner's words "Keep the text in the listed dialogue tiles as it is", "At the Master Tiles (chapter) use the next larger text type")

> | 4. Body | Question, field label, answer, option, typed text; button words | `--font-body` | 14 | 16 | 16 | 18 | ...
>
> | 5. Small | Captions (dates, counts, status, the "i"), add-button words; lists inside tiles, page and dialog tiles alike (owner, 2026-12-12: "These text should not be part of the body text, but the smallest"); the step a tile title drops to | `--font-small` | 12 | 12 | 14 | 14 | ...

### s8, "The type scale" on Infrastructure & Capability (a master tile's list back to the body step)

> `--font-small` (captions, list text, a title that dropped a size), `--font-body` (labels, fields)

## 2026-12-16: each "i" once (owner: "No need to repeat the same information. Check where is the best place for each information.")

Replaced in Design 2 section 8, "Floating cards": *with the box's "i" after it where the box has a note (the same note its dialog's header carries; the Workspace's, which has no dialog header, is only here).*

Replaced in Design 2 section 8, "The column title's "i"": *the dialogs' headers (the tile's, then each subcategory's), the fields' labels; the Workspace's, which has no dialog header, and the other boxes' are said after the box name above a floating card.*
