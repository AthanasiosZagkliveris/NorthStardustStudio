# 14. Tables and touch zoom on phones

Status: **research**, written 2026-11-29. The ways a table can be shown on a phone, the ways people zoom a timeline with their fingers, what the sources recommend, and what was built in Tiles. Asked by the owner on 2026-11-29 (17:23 to 17:24 UTC+2): "Fix the table properly! Compare it with the desktop's. Also, do online research for how a table should look like, best practices"; "Check, different layout for tables, and different tables (nested, pivot, etc) do a wider research"; and (17:14) "we need to create a function, so the user could zoom in, by using his fingers. Do online research for the most common, popular and easy ways".

Related: Design 2, section 4, "A phone's cards and dialogs after the desktop (round 10)" and the round 11 row; Records 1, the log of 2026-11-29.

## Contents

1. [Tables on a phone: the kinds](#1-tables-on-a-phone-the-kinds)
2. [Which kind fits which table in Tiles](#2-which-kind-fits-which-table-in-tiles)
3. [Zooming a timeline with the fingers](#3-zooming-a-timeline-with-the-fingers)
4. [What was built](#4-what-was-built)
5. [A tapped cell on an iPhone](#5-a-tapped-cell-on-an-iphone)
6. [Sources](#6-sources)

## 1. Tables on a phone: the kinds

| Kind | What it is | Good for | Weak for | Sources |
|---|---|---|---|---|
| Scrolling table | The desktop table, scrolled sideways, its first column or its head held | Comparing many figures across columns | Reading a record; the reader loses the row | [1][4] |
| Stacked records ("cards") | Each row a block: its name as the block's heading, each cell under or beside its column's name; the head row hidden from the eye and kept for screen readers | Reading one record at a time; few to several columns | Comparing values across many rows | [1][2][3] |
| Grouped list | Rows grouped under a heading of their group (a category), each group's rows as a list | Data with a hierarchy of one or two levels | Deep hierarchies | [5][6] |
| Accordion | A grouped list whose groups open one at a time | Long lists where the reader needs one group | Seeing two groups together | [5][6][7] |
| Nested table | A table inside a cell of a table | Nothing on a phone: the inner table cannot fit | Every phone layout | [8] |
| Pivot table | Rows and columns swapped or summed by a field | Exploring figures on a large screen | Phones; simple lists | [9] |
| Fewer columns | The columns the reader needs, the rest behind a tap | Wide tables of mixed facts | — | [4][10] |

What the sources agree on: on a small screen a table of records reads best as stacked records or a grouped list, its column names kept as labels next to each value; nested tables are avoided; comparison-heavy tables keep their rows and columns and scroll; one line between records and none inside a record keeps the blocks apart; short values stand beside their label, long ones under it.

## 2. Which kind fits which table in Tiles

| Table | What the reader does | Kind chosen |
|---|---|---|
| A journey stage's table (Channel, Subchannel, Offerings, Actions) | Reads what is done in each channel: a hierarchy of channel, then subchannel, then its actions | Grouped list: the channel as the group's heading, each subchannel a stacked record, "Offerings" beside its offerings, "Actions" over its numbered actions, each action's code and link at the line's end, one line between records |
| Settings' Business Stages (Stage, Start, End, Duration) | Reads and changes one stage's length | Stacked records: the stage's name, then Start, End and Duration each on a row, the value on the page's control column, the duration's unit after its box; the stage the business is in today on the selected ground |
| Settings' Assets (Asset, Cost, Frequency, Useful life) | Reads a group's useful life and each asset's cost and life | Stacked records under the group's heading, as the stages |
| Settings' Channel Fee Table | Changes one channel's fees | Stacked records (round 9) |
| The Inventory's Table view, the documents' tables | Compares figures across rows | Kept as tables that scroll |

## 3. Zooming a timeline with the fingers

| Practice | What it says | Sources |
|---|---|---|
| Two fingers apart zoom in, together zoom out | The gesture people already know from maps and photos | [11][12] |
| Zoom around the point between the fingers | The moment under the fingers stays under them | [12] |
| One finger still scrolls | A pinch never traps the page's scroll | [12][13] |
| The same zoom without the gesture | Buttons or keys for people who cannot pinch | [14] |
| Pinch beside a brush | Studies compare pinch zoom and a brush on a timeline; both serve | [15] |

The Roadmap already has two levels, quarters and months, stepped by the mouse wheel. The pinch takes the same two steps: two fingers drawn apart by a fifth go to months, the moment between them kept under them; drawn together by a fifth, back to quarters. One finger scrolls as before; the page itself does not zoom on the timeline (`touch-action: pan-x pan-y`). The months stay reachable without the gesture by the wheel and the existing zoom control.

## 4. What was built

- The journey stage's table on a phone: a grouped list (14-business-customer-engagement-1.css).
- Settings' Business Stages and Assets on a phone: stacked records on the page's control column (global-settings.css, GlobalSettings.tsx `data-label`, `data-unit`).
- The Roadmap's pinch: `StrategicRoadmapEditor` (touch handlers beside the wheel's), checked with two simulated fingers at 915 x 412: apart, months; together, quarters.

## 5. A tapped cell on an iPhone

Found in the December 13 phone round (Library reports/2026-12-13-sizes-by-device.md) and left as it was; built 2026-12-14 (owner: tasks of that round left undone).

- **What happens.** Safari on iOS zooms the page into a text box whose letters are under 16px [16][17]. A phone's cells are 14px, the type table's body step (Design 2 s4), so every tap on a cell zoomed the page in and left it zoomed.
- **The two fixes the sources give.** Cell text of 16px or more [16][17], which would leave the approved type table; or, on iOS only, `maximum-scale=1` in the viewport: Safari then keeps the page still on a tap, and the reader can still pinch to zoom, because iOS (since iOS 10) lets the reader zoom whatever a page says [16]. On Android the same words would stop the pinch [16], against WCAG 1.4.4, and Chrome there does not zoom on a tap.
- **What was built.** The second: the type table is untouched, and on an iPhone or iPad (an iPad also when it says it is a Mac) the app adds `maximum-scale=1` to its viewport once, as it starts (`src/components/shell/iosFocusZoom.ts`, `installNoFocusZoom`, called by `main.tsx`; test `iosFocusZoom.test.ts`). Every other device keeps its viewport as `index.html` sets it.

## 6. Sources

1. Chrome for Developers, "Responsive tables", developer.chrome.com/docs/modern-web-guidance/guides/ui-atoms/responsive-table, read 2026-11-29.
2. Ramotion, "Mobile tables design", ramotion.com/blog/mobile-tables-design, read 2026-11-29.
3. Morningstar Design System, "Responsive data tables", designsystem.morningstar.com, read 2026-11-29.
4. Nielsen Norman Group, "How to fit big tables on small screens", nngroup.com/videos/big-tables-small-screens, read 2026-11-29.
5. Nielsen Norman Group, "Mobile tables", nngroup.com/articles/mobile-tables, read 2026-11-29.
6. W3C WAI, "Responsive data tables", w3c.github.io/wai-mobile-intro/mobile/responsive-tables, read 2026-11-29.
7. Smashing Magazine, "Accessible front-end patterns for responsive tables (part 2)", 2022, read 2026-11-29.
8. Fandom Community, "Help: Avoiding nested tables", read 2026-11-29.
9. N. Declercq, "Cards vs lists vs tables vs data grids", 2025, read 2026-11-29.
10. S. Hoober, "Designing mobile tables", UXmatters, 2020, read 2026-11-29.
11. Oracle, "Using touch-screen gestures in Primavera Cloud", docs.oracle.com, read 2026-11-29.
12. ApexCharts, "Mobile gestures", apexcharts.com/docs/mobile-gestures, read 2026-11-29.
13. DHTMLX forum, "Gantt resizer does not work on touch device", read 2026-11-29.
14. SAP Fiori Design, "Gestures", sap.com/design-system/fiori-design-web, read 2026-11-29.
15. M. Schwab et al., "Evaluating pan and zoom timelines and sliders", CHI 2019, read 2026-11-29.
16. R. Strahl, "Preventing iOS textbox auto zooming and viewport sizing", West Wind weblog, 2023, weblog.west-wind.com, read 2026-12-14.
17. CSS-Tricks, "16px or larger text prevents iOS form zoom", css-tricks.com, read 2026-12-14.

