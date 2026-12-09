# 13. The colours

Status: **current design**, written 2026-12-09. The colour guide of the whole app: every colour by the part it paints (Cards, Bands, Rails, Text, Icons, Controls, Defaults), with its role, its token, its value in light, dark and sepia, and the contrast it holds; then every colour token; then what the census of the running app found against this guide.

> **Owner, 2026-12-09 22:23 UTC+2:** "Document properly, all the colours for the whole app." 22:24: "Cards, bands, rails, text, icons, controls, defaults: structure and organise the document properly." 22:25: "I meant check the whole app, so to have a guide to follow and refer." 22:26: "Check also, what existed document there are."

**Contents**

- [1. How to read and keep this guide](#1-how-to-read-and-keep-this-guide)
- [2. Defaults](#2-defaults-the-grounds-the-inks-and-the-effects-every-screen-starts-from)
- [3. Cards](#3-cards-tiles-cards-dialogs-floating-cards-and-panels)
- [4. Bands](#4-bands-title-section-part-field-meaning-and-the-lines-between-them)
- [5. Rails](#5-rails-the-pages-and-sections-bullets-tabs-and-arrows)
- [6. Text](#6-text-one-sentence-one-ink)
- [7. Icons](#7-icons-symbols-header-icons-and-marks)
- [8. Controls and their states](#8-controls-and-their-states)
- [9. Every colour token](#9-every-colour-token)
- [10. Against the guide](#10-against-the-guide-what-the-app-and-the-documents-do-differently)

## 1. How to read and keep this guide

- **One owner per fact** (the design system map, `../README.md`). The colour VALUES are owned by the token source, `src/styles/tokens/tokens.ts` (`npm run tokens` writes `colors.generated.css`, the DTCG export and the contrast report from it). The STEPS a part is tinted at are `tintSteps` in the same file. The RULES for where a part's tint and line go are AI 9, section 8 ("Every tint has a reason", "A card's parts, their use and their tint"). How a control REACTS (glow, ring, fill) is Interface 5. This guide owns the map from each part of the screen to its colour, and points to those owners rather than repeating them.
- **The Light, Dark, Sepia and Contrast cells of every table below are written by the code** (`npm run docs:colours`, `tools/scripts/colours/guide.mjs`), from the first token named in the row; `npm run docs:colours:check` (in `docs:check`) fails when they differ from it. Change a colour in `tokens.ts`, never here. Auto is not a fourth set: it draws dark or light, as the system says.
- **A value written `hue S% L%`** is a card-tint family: the card's own hue (one of the seven palette hues, section 8) completed with this saturation and lightness (`hsl(var(--strategy-theme-hue) var(--theme-…))`). A value in backticks is a stylesheet declaration, as written.
- **Contrast** is the token's lowest measured pair in each mode, light / dark / sepia, and what it was measured on (WCAG 2.2: words 4.5:1, 1.4.3; lines, marks and rings 3:1, 1.4.11). A card-tint family is measured on all seven hues, the worst shown. Empty: the token is in no measured pair (section 10 lists those).
- **A new colour** goes into `tokens.ts` with a pair in `pairs` (or `tintPairs`) for every ground it meets, then into the table of its part here; no stylesheet names a colour of its own.

### 1.1 The documents that already held colour rules (2026-12-09)

What each says, so nothing is lost and nothing is said twice. They stay the owners of what they hold; this guide links to them.

| Document | What it holds on colour |
|---|---|
| `src/styles/tokens/tokens.ts` | Every colour token in light, dark and sepia, the seven card-tint families (hue x role x mode), the four seeds of a mode (paper, ink, accent, neutral), the measured pairs, the tint steps (Section 100, Title 24, Part 18, Field 12, Meaning 12). The one source. |
| `src/styles/tokens/contrast-report.md` (generated) | All 609 pairs in the three modes, each with its ratio; all hold. |
| AI 9 s2, "Tokens" (`../../ai/09-layout-rules.md`) | The neutral card ground `--bg-card-tint`; the edge of a box and of a cell (`--box-light` / `--box-shade`, `--cell-light` / `--cell-shade`); the cell's fill `--cell-fill`; the "+" box tone; the drop shadows; `--card-band-ink`, `--tint-row-band`, `--tint-box-title`; `--completed-dim`; the floating card's caption ink; and the rule "Text holds its contrast where it is drawn" (round 3, PR 322). |
| AI 9 s6, "Shared components and states" | The completed card in four greys (rule 14), what stands with a card takes its tone (rule 15), the focus ring, the press area. |
| AI 9 s8, "Section tiles and dialog" | The tint hierarchy, the parts table (Title band 24%, Section band the ink, Part band 18%, Field band 12%, Meaning band 12%, Card ground, Nested card, Rail, Divider line), the band divider, the card's end colour, titles and captions (`--title-ink`), the "i" of a coloured card. |
| Foundation 1, Part I (`../foundation/01-current-design.md`) | The work colours (what the user does decides the card's hue), "The band hues inside a card": every band in the card's own hue, Links in the links' blue, Completed in hue 150. |
| Interface 5, "The reactions" | The glow (18%), the ring (70%, `--focus-ring-mix`), the recess, the fill of the "+" family, the halo, the error glow, the deactivated and completed looks, the landing frame. |
| Interface 8, "The tooltips", s4 | The tooltip's ground, words and line, mixed with the card's hue over a card. |
| Interface 11, "The symbols", s6 and s8 | A symbol's three fills (18%, 40%, solid), the six Capability colours with their contrast, the rule that a symbol takes its card's hue, the dark mode's mirrored lightness. |
| Library 2, VAR002 (`../library/02-assets-library.md`) | Whether an asset takes the card tint or stays neutral; the box button, the "i", the Add card tile and the tick box as library parts. |
| `src/styles/colors.css` | The rules that are not tokens: the documents' light paper in every mode, the symbols' mask over the card's ink, the headers' symbols inverted in dark, the titles' ink. |
| `src/styles/global.css`, sections 6 and 7 | The edges and fills by mode (box, cell, "+" tone), the glow and focus ring, the choice fill, the importance tints, the action markers' hues, the colour family a button is drawn in (`--accent-*`). |

## 2. Defaults: the grounds, the inks and the effects every screen starts from

A reading mode is four seeds (`seeds` in `tokens.ts`): the paper, the ink, the accent and the neutral card ground. Everything else is measured against them. The Business Documents (the Plan, the Canvas, the Forecast tables) stay on the light paper in every mode (`colors.css`).

| Part | Role | Token | Light | Dark | Sepia | Contrast |
|---|---|---|---|---|---|---|
| The page | The paper: the ground of every page, under every card | `--bg-page` | #ffffff | #121417 | #f4ebdd | 4.83 / 8.39 / 4.61 under text-faint (needs 4.5) |
| A surface | A menu, a dropdown list, a pop-up, the "i" panel, a white box | `--bg-surface` | #ffffff | #1a1d21 | #fbf5ea | 18.88 / 13.40 / 11.95 under text-body (needs 4.5) |
| A panel | The Workbook's, Handbook's and side panels' ground | `--bg-panel` | #fafafa | #212121 | #f1e4d4 |  |
| The neutral card ground | A card with no hue of its own (Legal Entity, Founders Profile, Brand Style, Business cards), Settings, Search | `--bg-card-tint` | #f3f4f6 | #23272c | #f3e8d8 | 4.73 / 6.83 / 4.85 under text-faint-on-tint (needs 4.5) |
| The dimmed page under a dialog | The scrim a dialog lays over the page (a floating card lays none: `--floating-scrim` transparent) | `--bg-overlay` | rgba(0, 0, 0, 0.35) | rgba(0, 0, 0, 0.6) | rgba(40, 28, 16, 0.35) |  |
| The accent | The app's blue as words: links, a name under the pointer | `--text-primary` on `--bg-page` | #0b57d0 | #8ab4f8 | #3a5a78 | 6.39 / 8.76 / 6.10 on bg-page (needs 4.5) |
| The accent as a line | The focus edge, the glow's colour (`--glow-color`) and the rails' active colour | `--line-primary` | #0b57d0 | #7aa7f5 | #3e5f7e | 6.39 / 7.62 / 5.66 on bg-page (needs 3) |
| The accent as a fill | A chosen tick box or round, the Section band outside a coloured card | `--bg-primary` | #0b57d0 | #2563d8 | #3e5f7e | 6.39 / 5.45 / 6.68 under text-on-fill (needs 4.5) |
| The focus ring's ink | The keyboard outline of every button and link: the primary line; in dark a white at 90% (`capability-edges.css`, a written colour: section 10); inside a Capability card its line accent | `--focus-ring-ink` | `var(--line-primary)` | `rgba(255, 255, 255, 0.9)` | as light |  |
| The glow | Every hover glow and focus ring is this colour mixed with transparent: 18% (times `--hover-lift`, 1.2) under the pointer, 70% (`--focus-ring-mix`) as a ring; inside a card its own line accent | `--glow-color` | `var(--line-primary)` | as light | as light |  |
| A box's edge, light | No stroke: the inset light from the top left of a page tile, box, card box | `--box-light` | `rgba(255, 255, 255, 0.75)` | `rgba(255, 255, 255, 0.1)` | `rgba(255, 252, 244, 0.8)` |  |
| A box's edge, shade | The inset shade to the bottom right | `--box-shade` | `rgba(0, 0, 0, 0.18)` | `rgba(0, 0, 0, 0.5)` | `rgba(60, 40, 20, 0.2)` |  |
| A cell's edge, light | The lighter twin, inside an input, a picker, a text box | `--cell-light` | `rgba(255, 255, 255, 0.5)` | `rgba(255, 255, 255, 0.07)` | `rgba(255, 252, 244, 0.55)` |  |
| A cell's edge, shade | Its shade | `--cell-shade` | `rgba(0, 0, 0, 0.12)` | `rgba(0, 0, 0, 0.45)` | `rgba(60, 40, 20, 0.14)` |  |
| A cell's fill | The ground inside every field: a warm off-white in light, the surface in dark and sepia | `--cell-fill` | `#faf9f6` | `var(--bg-surface)` | `var(--bg-surface)` |  |
| A shadow | The one haze under what stands over the page (`--shadow-drop`), drops from a control (`--shadow-menu`) or grows under the pointer (`--shadow-tile-lift`) | `--shadow-ink-16` | rgba(17,24,39,.16) | rgba(0, 0, 0, 0.4) | rgba(70, 57, 44, 0.16) |  |
| The tooltip's ground | A dark slate block in light, a light one in dark, the sepia ink in sepia (Interface 8 s4) | `--tooltip-bg` | #1f2937 | #e6e8eb | #3b2f25 | 14.68 / 14.45 / 11.95 under tooltip-text (needs 4.5) |
| The tooltip's words |  | `--tooltip-text` | #ffffff | #111827 | #fbf5ea | 14.68 / 14.45 / 11.95 on tooltip-bg (needs 4.5) |
| The tooltip's line |  | `--tooltip-border` | #1f2937 | #ffffff | #3b2f25 |  |
| A System ground's paper | What every card-tint ground is mixed toward: in sepia 62% hue, the rest this paper | `--theme-ground-paper` | #ffffff | #ffffff | #f4ebdd |  |
| A System ground's weight | How much of the hue a ground keeps (all of it in light and dark) | `--theme-ground-weight` | 100% | 100% | 62% |  |

**The colour families** (the hues a card is completed with; not tokens, they are data):

- **The palette**, seven soft hues (`src/framework/engine/Palette.ts`): sky 200, periwinkle 228, teal 172, sage 130, lavender 262, rose 335, terracotta 14. Every card, Segment and Theme hue is one of them; the card-tint pairs are measured on all seven.
- **The work colours** (`src/framework/engine/WorkColours.ts`, Foundation 1 Part I): discover, define, create, decide, build, review, connect; each is drawn as the palette hue nearest to it (`workHue`), never as its own hex.
- **The Capability colours** (`src/data/capabilities.ts`, Interface 11 s8): Foundation `#0F172A`, Value Delivery `#0D5929`, Information `#A45D0A`, Organisation `#1C4AB0`, Communication `#BB4B11`, Performance `#531FAD`; in dark their lightness is mirrored. They colour a Capability's tile, its Systems' frame and symbols, its rails and its page header (`--capability-color`, `--tile-colour`), mixed with the ink by `--capability-ink-weight`, `--capability-title-weight` and `--capability-list-ink-weight` (section 4).
- **The Completed hue** 150 (`--completed-band-hue`) and **the action markers' hues** (Customer Channel: shared 190 to 292, resource 46 to 322, `global.css` section 7).

## 3. Cards: tiles, cards, dialogs, floating cards and panels

What a card is built of and which step each part takes is AI 9 s8 ("A card's parts, their use and their tint"). The colours:

| Part | Role | Token | Light | Dark | Sepia | Contrast |
|---|---|---|---|---|---|---|
| A card's ground | The card's hue on paper (0% of its ink): every page tile, card, dialog and floating card of a hue | `--theme-bg-ground` | hue 62% 96% | hue 28% 17.2% | hue 62% 96% | 5.39 / 8.10 / 6.14 under theme-text-ink (needs 4.5) |
| A nested card's ground | A card inside a card takes the other of its hue's two tints (AI 9 s8, "Nested cards swap two tints"); a floating card's and an "+" box's ground | `--theme-bg-inner` | hue 62% 92% | hue 28% 19.4% | hue 62% 92% | 5.09 / 7.33 / 5.92 under theme-text-ink (needs 4.5) |
| A card's alternate ground | The Sales Forecast's answer box (its bar on it) | `--theme-bg-ground-alt` | hue 62% 95% | hue 28% 17.8% | hue 62% 95% | 5.31 / 7.88 / 6.09 under theme-text-ink (needs 4.5) |
| A card's wash | The faintest ground: a Strategy result box, a journey stage | `--theme-bg-wash` | hue 62% 98% | hue 28% 16.1% | hue 62% 98% | 5.54 / 8.40 / 6.25 under theme-text-ink (needs 4.5) |
| A table's head row, a hovered row | The ground's hover tint | `--theme-bg-hover` | hue 62% 88% | hue 28% 21.6% | hue 62% 88% | 4.81 / 6.61 / 5.71 under theme-text-ink (needs 4.5) |
| A card's edge | The 1px edge of a coloured card and of a nested card; the Add Card tile's dashed line | `--theme-line-edge` | hue 24% 44% | hue 24% 61.6% | hue 20% 44% | 3.66 / 4.71 / 3.66 on theme-bg-ground (needs 3) |
| A card's ink | The one ink every band of the card is measured from (`--card-band-ink`): the Section band itself, 24% for the title band, 18% the part band, 12% the field band | `--theme-bg-ink` | hue 28% 34% | hue 28% 34% | hue 24% 33% |  |
| A card's mark | The tone of a Resource symbol, the "+" box's stroke and fill, a System mark | `--theme-mark-ink` | hue 62% 38% | hue 62% 64% | hue 55% 36% | 3.16 / 3.97 / 3.59 on theme-bg-ground (needs 3) |
| The "+" box tone | A tile's "+" box at rest (stroke and "+"), its fill under the pointer: `hsl(hue var(--plus-fill-saturation) var(--plus-fill-lightness))` | `--plus-fill-lightness` | `38%` | `68%` | `36%` |  |
| An empty tile | Half its ground over the page; its words, list and "+" in the muted ink; its edge at half strength (AI 9 s9) | `--text-muted` | #4b5563 | #bcc0c7 | #6a5745 | 6.87 / 8.23 / 5.66 on bg-card-tint (needs 4.5) |
| An incomplete card's tile | The red ring and flashing glow of a card that lacks an answer (Interface 5, R11) | `--line-danger-strong` | #d01818 | #e47568 | #a8493f |  |
| A missing field | The 2px red ring round a field the card still needs | `--line-danger-strong` | #d01818 | #e47568 | #a8493f |  |
| The tile that opened a card | Its halo: 2px and a glow in the opened card's tone (`--opener-tone`, the "+" box tone of its hue; Interface 5, R10) | `--plus-fill-saturation` | `36%` | `42%` | `34%` |  |
| A completed card's ground | Four greys only (AI 9 s6, rule 14): the card | `--bg-completed-card` | #f8f9fa | #1f2022 | #f0e3d3 | 9.78 / 11.07 / 6.28 under text-completed-ink (needs 4.5) |
| A completed card's cells | The cells' ground | `--bg-completed-ground` | #eef0f2 | #25272a | #e7daca |  |
| A completed card's hover | The cell or row under the pointer | `--bg-completed-hover` | #e2e5e8 | #2e3135 | #dbcfbf |  |
| A completed card's line | Its edge, its rules, its tab, bullets, arrows and halo | `--line-completed` | #868c95 | #6f747c | #837466 | 3.39 / 3.92 / 3.82 on bg-page (needs 3) |
| A completed card's words | Every word in it, at 55% over its ground (`--completed-dim`) | `--text-completed-ink` | #374151 | #d1d5db | #5c4f41 | 9.78 / 11.07 / 6.28 on bg-completed-card (needs 4.5) |
| A card a Note links to | Its calm orange ring, its glow and its tint (`--glow-noted`, `--bg-noted`) | `--line-noted` | #c05621 | #e8914a | #a8541c | 4.57 / 7.54 / 4.50 on bg-page (needs 3) |
| A floating card's caption | The names over the dimmed page (white in light and sepia, `global.css`) | `--floating-caption-ink` | `#ffffff` | #cdd1d8 | as light |  |
| A neutral card's box line | The 1px line of a box on the neutral ground, a remove box at rest | `--line-card` | #c9c9c9 | #4d4d4d | #c0b4a4 |  |

## 4. Bands: title, Section, part, field, meaning, and the lines between them

The step each band takes is `tintSteps` (`tokens.ts`); the band is the card's ink (`--card-band-ink` = `hsl(hue var(--theme-bg-ink))`) at that step over the card's ground. Inside a card with no hue the bands take the app's blue (`--tint-row-band` = 6% of `--bg-primary`, outside a coloured card).

| Part | Role | Token | Light | Dark | Sepia | Contrast |
|---|---|---|---|---|---|---|
| Section band | Opens a Section: the ink itself, its words white, a double line before it | `--theme-bg-ink` | hue 28% 34% | hue 28% 34% | hue 24% 33% |  |
| Section band's words | White on the ink, and the "i" on it outlined in white | `--text-on-fill` on `--theme-bg-ink` | #ffffff | #ffffff | #ffffff | not measured on theme-bg-ink |
| Section band's double line | The 4px double rule that is its top edge | `--line-rule` | #868b93 | #7a7f87 | #85796a | 3.11 / 3.73 / 3.51 on bg-card-tint (needs 3) |
| Title band | 24% of the ink, `--tint-step-title` (`--tint-box-title`, `--title-band`); on a phone or sideways it is laid solid on the layer's own ground | `--theme-bg-ink` | hue 28% 34% | hue 28% 34% | hue 24% 33% |  |
| A completed card's title band | 24% of the muted ink | `--text-muted` | #4b5563 | #bcc0c7 | #6a5745 | 6.87 / 8.23 / 5.66 on bg-card-tint (needs 4.5) |
| Part band | 18%, `--tint-step-part` (`--tint-part`) | `--theme-bg-ink` | hue 28% 34% | hue 28% 34% | hue 24% 33% |  |
| Field band | 12%, `--tint-step-field` (`--tint-row-band`), alternating with the ground question by question; the Notes the next step | `--theme-bg-ink` | hue 28% 34% | hue 28% 34% | hue 24% 33% |  |
| Links band | A meaning band: 12% of the links' blue | `--text-primary` | #0b57d0 | #8ab4f8 | #3a5a78 | 5.78 / 7.13 / 5.43 on bg-primary-tint, on bg-card-tint (needs 4.5) |
| Completed band | A meaning band: 12% of hue 150 at the bands' saturation and lightness | `--theme-bg-ink` | hue 28% 34% | hue 28% 34% | hue 24% 33% |  |
| The line between two bands | 1px, 70% of the card's ink over its inner ground (`--band-divider`, `--band-divider-weight`), 3:1 on the ground; only where one band's colour gives way to the next | `--band-divider-weight` | `70%` | as light | as light |  |
| A rule | A column's vertical divider, a list's row lines, the rule under a column title: their own grey | `--line-rule` | #868b93 | #7a7f87 | #85796a | 3.11 / 3.73 / 3.51 on bg-card-tint (needs 3) |
| A divider on a neutral card | The line between bands where the card has no hue | `--line-divider` | #868b93 | #7a7f87 | #85796a | 3.11 / 3.73 / 3.51 on bg-card-tint (needs 3) |
| Importance bands | A rating group's rows by how many Profiles chose them (Competitor K8): `--tint-importance-1` to `-4`, steps of the blue (`--bg-primary`) | `--tint-importance-1` | `color-mix(in srgb, var(--bg-primary) 14%, transparent)` | as light | `color-mix(in srgb, var(--bg-primary) 12%, transparent)` |  |

## 5. Rails: the pages' and sections' bullets, tabs and arrows

The rail component owns all geometry (AI 9 s10). Outside a Capability colour the rail is the app's blue; on a Capability's pages every bullet, ring and arrow takes `--capability-color` at the same shares (dot 38%, bloom 28%, `bullet-rail.css`); a card's own rail takes the card's tone (AI 9 s6, rule 15).

| Part | Role | Token | Light | Dark | Sepia | Contrast |
|---|---|---|---|---|---|---|
| A bullet | Every bullet but the one the user is on (`--rail-dot`) | `--bg-rail-dot` | #b5d4f4 | #233a51 | #baccdf |  |
| The active bullet | Where the user is (`--rail-dot-active`) | `--bg-primary` | #0b57d0 | #2563d8 | #3e5f7e | 6.39 / 5.45 / 6.68 under text-on-fill (needs 4.5) |
| Its bloom | The light ring round the active bullet (`--rail-bloom`) | `--bg-rail-bloom` | #c9ddf8 | #22334a | #cad6e6 |  |
| A bullet under the pointer | (`--rail-dot-hover`) | `--bg-rail-dot-hover` | #6a9be8 | #5b8ce8 | #7996c3 |  |
| Its ring | The thinner ring under the pointer or focus (`--rail-hover-ring`) | `--bg-rail-hover-ring` | #d3e3f9 | #2b4468 | #d8ccbc |  |
| A page status shape | Done, started, to do on a page's bullet: 3:1 on the page (`--rail-status`) | `--bg-status-ink` | #6485bc | #4f6f96 | #627e9b |  |
| A page status under the pointer | (`--rail-status-hover`) | `--bg-status-ink-hover` | #4f82dc | #5b8ce8 | #5e7cb0 |  |
| A rail name | The names beside the bullets at rest | `--text-subtle` | #5f6368 | #b6b8ba | #6e5c4b | 6.05 / 9.27 / 5.39 on bg-page (needs 4.5) |
| The active name | The page or section the user is on, bold | `--text-strong` | #1f2937 | #d6dbe3 | #3b2f25 | 14.68 / 13.27 / 10.98 on bg-page (needs 4.5) |
| A name under the pointer |  | `--text-primary` | #0b57d0 | #8ab4f8 | #3a5a78 | 5.78 / 7.13 / 5.43 on bg-primary-tint, on bg-card-tint (needs 4.5) |
| A missing page's bullet | A page that still lacks an answer | `--bg-danger-strong` | #d01818 | #d01818 | #a8493f |  |
| A card's rail tab | The tab in the layer's ground, edged in the layer's ink (AI 9 s8, Rail) | `--theme-line-accent` | hue 45% 34% | hue 40% 67.6% | hue 34% 34% |  |
| The rail's tooltip | The narrow labels of a dots-only rail (Interface 8) | `--tooltip-bg` | #1f2937 | #e6e8eb | #3b2f25 | 14.68 / 14.45 / 11.95 under tooltip-text (needs 4.5) |

## 6. Text: one sentence, one ink

**One sentence, one ink** (owner, 2026-12-09, the Aesthetics dialog: mixed inks inside one label): every word of a label, an option or a title is drawn in ONE ink. The last word held to its "i" (`.info-note-glue`) and a bold or slanted word take their sentence's ink. The "i", a link and the muted line under an option are separate parts and keep their own. The rule's owner is AI 9 s2, "One sentence, one ink" (next to "Text holds its contrast where it is drawn"); the walk checks it (`one-ink-per-label`, `one-ink-per-label-page`).

**Text holds its contrast where it is drawn** (AI 9 s2, round 3): 4.5:1 on the ground the words are drawn on, the tints composed (3:1 for large words). On a title band a card's number takes the strong ink, a link `--text-primary-ink`, an "i" or a label in the card's hue `--theme-text-ink-deep`; in sepia muted words and neutral labels on a band take `--text-secondary`.

| Part | Role | Token | Light | Dark | Sepia | Contrast |
|---|---|---|---|---|---|---|
| Body text | Prose: help texts, descriptions, the Handbook | `--text-body` | #111 | #e3e5e8 | #3b2f25 | 17.16 / 11.90 / 9.89 on bg-card-tint, on bg-hover (needs 4.5) |
| Default text | What the user types and chooses: a field's value, an option's words, a dropdown's options, a record | `--text-default` | #111827 | #e6e8eb | #3b2f25 | 17.74 / 15.03 / 10.98 on bg-page (needs 4.5) |
| Titles and captions | The page title, column titles, section headings, tile, box and dialog titles, the header's name (AI 9 s8, "Titles and captions") | `--title-ink` | #303a49 | #cdd1d8 | #3b2f25 | 11.49 / 12.04 / 10.98 on bg-page (needs 4.5) |
| Strong text | The active rail name, a card's number on its title band, totals | `--text-strong` | #1f2937 | #d6dbe3 | #3b2f25 | 14.68 / 13.27 / 10.98 on bg-page (needs 4.5) |
| Secondary text | An "i" panel's text, a muted label on a sepia band | `--text-secondary` | #374151 | #c7ccd4 | #5c4f41 | 10.31 / 11.44 / 6.71 on bg-page (needs 4.5) |
| A label, neutral | The label of a field on a card with no hue (`--label-color`) | `--text-muted` | #4b5563 | #bcc0c7 | #6a5745 | 6.87 / 8.23 / 5.66 on bg-card-tint (needs 4.5) |
| A label in the card's hue | The label of a field on a coloured card (`--label-color`), an "i" panel's point heading | `--theme-text-ink` on `--theme-bg-ground` | hue 28% 34% | hue 28% 77.9% | hue 24% 31% | 5.39 / 8.10 / 6.14 on theme-bg-ground (needs 4.5) |
| A label on a title band | The deeper ink of the hue, where the 24% band would take the plain ink under 4.5:1 | `--theme-text-ink-deep` on `--theme-bg-ground` | hue 28% 30% | hue 28% 80.5% | hue 24% 28% | 6.48 / 8.55 / 7.05 on theme-bg-ground (needs 4.5) |
| A note under an option | A limit ("2 max"), a reason, the competitors a Differentiation came from: small and muted | `--text-muted` | #4b5563 | #bcc0c7 | #6a5745 | 6.87 / 8.23 / 5.66 on bg-card-tint (needs 4.5) |
| Subtle text | A rail name at rest, a header's secondary words, a calendar's weekday | `--text-subtle` | #5f6368 | #b6b8ba | #6e5c4b | 6.05 / 9.27 / 5.39 on bg-page (needs 4.5) |
| Faint text | A placeholder, a disabled control's words, a link that cannot be followed | `--text-faint` | #6b7280 | #acafb5 | #7a6653 | 4.83 / 8.39 / 4.61 on bg-page (needs 4.5) |
| Faint text on the neutral ground | The same on `--bg-card-tint` | `--text-faint-on-tint` | #666d7a | #acafb5 | #75614e | 4.73 / 6.83 / 4.85 on bg-card-tint (needs 4.5) |
| A link | Every text link (Interface 6) | `--text-primary` on `--bg-page` | #0b57d0 | #8ab4f8 | #3a5a78 | 6.39 / 8.76 / 6.10 on bg-page (needs 4.5) |
| A link on a title band | (`--link-ink`) | `--text-primary-ink` | #0b3d91 | #accbfe | #223d6d |  |
| A link on the Legal Entity's band |  | `--text-primary-deep` | #0b3f96 | #aac9fe | #234071 |  |
| Words on a fill | White on the blue, red, green, navy or ink fills | `--text-on-fill` on `--bg-primary` | #ffffff | #ffffff | #ffffff | 6.39 / 5.45 / 6.68 on bg-primary (needs 4.5) |
| An error | A missing answer, an incomplete card's line in a tile's list, the remove x | `--text-danger` | #b00020 | #ff9b96 | #8d3837 | 6.66 / 7.43 / 6.30 on bg-card-tint (needs 4.5) |
| A warning | The header's warning, a Legal Entity's warning | `--text-warn` | #7a2e00 | #feb190 | #623623 | 9.47 / 10.46 / 8.58 on bg-page (needs 4.5) |
| Good news | A figure that holds (the Financials) | `--text-good` | #0a7d0a | #82cb7d | #3b6f38 | 5.32 / 9.48 / 5.05 on bg-page (needs 4.5) |
| A note on its ground | The Business Plan's notes | `--text-note` | #5c4a12 | #d7c38c | #50462a | 8.10 / 9.15 / 7.32 on bg-note (needs 4.5) |
| Caution on its tint | A Strategy situation's caution | `--text-caution-ink` | #78350f | #feb08b | #623b28 | 8.75 / 9.14 / 7.77 on bg-caution-tint (needs 4.5) |
| "Met" on its tint | A Legal Entity's met requirement | `--text-met-ink` | #14532d | #9cdaad | #294932 | 8.15 / 9.43 / 7.42 on bg-met-tint (needs 4.5) |
| "Over" on its ground | A Legal Entity's figure over its limit | `--text-over` | #8a0016 | #ffb0aa | #6d2928 | 8.80 / 8.77 / 7.70 on bg-over (needs 4.5) |
| "Short" | A Legal Entity's figure short of its need | `--text-short-ink` | #7c2d12 | #feb097 | #643628 |  |
| The logo's word | The header's TILES, the logo's midnight blue | `--text-navy` | #0f172a | #e1e7f2 | #45392c |  |
| A System's title | The interview header: its Capability's colour mixed into the ink by this weight | `--capability-title-weight` | 100% | 20% | 80% |  |
| A Capability or System row | Its colour taken toward black (light) or white (dark) by this weight, in every list of them | `--capability-list-ink-weight` | 85% | 35% | 85% |  |

## 7. Icons: symbols, header icons and marks

The rules are Interface 11 (s6 fills, s8 colour, s8.1 "a symbol takes its card's hue"); the icon in a button is 24px and drawn in its button's ink (`currentColor`).

| Part | Role | Token | Light | Dark | Sepia | Contrast |
|---|---|---|---|---|---|---|
| A symbol on a coloured card | A mask over the card's ink: the Capability's colour where the card has one (`--tile-colour`), else the hue in the mode's mark tone; its tints are that ink at 18% and 40% | `--theme-mark-ink` | hue 62% 38% | hue 62% 64% | hue 55% 36% | 3.16 / 3.97 / 3.59 on theme-bg-ground (needs 3) |
| A symbol's own line ink | The Channel line's teal (`--channel-marker`, written in `06-floating-card-links-and-rows.css`), an empty category's faint ink (`--symbol-line-ink`) | `--text-faint` | #6b7280 | #acafb5 | #7a6653 | 4.83 / 8.39 / 4.61 on bg-page (needs 4.5) |
| A header's symbol | A System page's and the Capability description's picture in its file's colour; in dark inverted and turned back to its hue (`colors.css`) | `--capability-ink-weight` | 100% | 45% | 100% |  |
| The icon in a button | The header tools, Export, the reading mode, the funnel, the calendar: the button's ink | `--text-default` | #111827 | #e6e8eb | #3b2f25 | 17.74 / 15.03 / 10.98 on bg-page (needs 4.5) |
| The "i" at rest | An outline and a letter in the accent, no fill (`--info-fill` is the ground it stands on) | `--text-primary` | #0b57d0 | #8ab4f8 | #3a5a78 | 5.78 / 7.13 / 5.43 on bg-primary-tint, on bg-card-tint (needs 4.5) |
| The "i" under the pointer | Filled with the accent, its letter white | `--bg-primary` | #0b57d0 | #2563d8 | #3e5f7e | 6.39 / 5.45 / 6.68 under text-on-fill (needs 4.5) |
| The "i" on a coloured card's band | Its outline and letter in the deeper ink of the hue (`--info-ink`) | `--theme-text-ink-deep` | hue 28% 30% | hue 28% 80.5% | hue 24% 28% | 6.12 / 7.74 / 6.80 on theme-bg-inner (needs 4.5) |
| A card kind's mark | The tile symbol of an Activity or Expense (`--bg-budget`), a Partner (`--bg-add`), a Provider or Registration (`--bg-info`), a Resource (`--line-faint`) | `--bg-budget` | #4f46e5 | #4f46e5 | #4f55ad |  |
| A striped action mark | The second colour of a striped or cross-hatched mark (`.tint-pattern-*`) | `--pattern-alt` | hsl(222 30% 12%) | hsl(40 20% 94%) | hsl(28 40% 12%) | 15.65 / 13.28 / 13.40 on bg-card-tint (needs 3) |
| The dropdown's chevron | A drawn picture in the default ink (`--select-chevron`) | `--text-default` | #111827 | #e6e8eb | #3b2f25 | 17.74 / 15.03 / 10.98 on bg-page (needs 4.5) |

## 8. Controls and their states

How each state reacts is Interface 5; the colours each state takes are these. Every control on a coloured card draws in that card's family (`--accent-ink`, `--accent-line`, `--accent-ground`: the label's ink, the line ink, the inner ground), outside one in the app's blue.

| Part | Role | Token | Light | Dark | Sepia | Contrast |
|---|---|---|---|---|---|---|
| A field at rest | Recessed: the cell's fill, the inset shade top left and light bottom right, no stroke (Interface 5, R3) | `--cell-fill` | `#faf9f6` | `var(--bg-surface)` | `var(--bg-surface)` |  |
| A field under the pointer | A 4px glow at 18% x 1.2 of `--glow-color`, the edge unchanged (R1) | `--line-primary` | #0b57d0 | #7aa7f5 | #3e5f7e | 6.39 / 7.62 / 5.66 on bg-page (needs 3) |
| A field with the focus | The primary edge and a 3px ring at 70% of `--glow-color` (R2) | `--line-primary` | #0b57d0 | #7aa7f5 | #3e5f7e | 6.39 / 7.62 / 5.66 on bg-page (needs 3) |
| A field that cannot change | Flat, its words faint | `--text-faint` | #6b7280 | #acafb5 | #7a6653 | 4.83 / 8.39 / 4.61 on bg-page (needs 4.5) |
| A tick box, unticked | The cell's fill, recessed (24px, `--tick-radius`) | `--cell-fill` | `#faf9f6` | `var(--bg-surface)` | `var(--bg-surface)` |  |
| A tick box, ticked | Flat, filled with the choice fill (`--choice-fill`: the blue; in dark the lighter blue line), the check in `--choice-mark` (white; in dark the dark surface) | `--bg-primary` | #0b57d0 | #2563d8 | #3e5f7e | 6.39 / 5.45 / 6.68 under text-on-fill (needs 4.5) |
| A round, unchosen | The cell's fill, its edge in the muted ink so it holds 3:1 | `--text-muted` | #4b5563 | #bcc0c7 | #6a5745 | 6.87 / 8.23 / 5.66 on bg-card-tint (needs 4.5) |
| A round, chosen | The choice fill with the mark's dot in its centre | `--bg-primary` | #0b57d0 | #2563d8 | #3e5f7e | 6.39 / 5.45 / 6.68 under text-on-fill (needs 4.5) |
| A tick box or round, disabled | Flat, at 55% (`input:disabled`) | `--cell-fill` | `#faf9f6` | `var(--bg-surface)` | `var(--bg-surface)` |  |
| A locked option | Once the limit is reached ("2 max"), or a subchannel is already served, the other options lock (`.business-foundation-tick-blocked`, `.radio-choice-option-locked`): the not-allowed cursor, the whole option at opacity 0.75 over the default ink; its floor is 3:1, not 4.5:1 (AI 9 s8, "Accessibility": "a locked option 3:1") | `--text-default` | #111827 | #e6e8eb | #3b2f25 | 17.74 / 15.03 / 10.98 on bg-page (needs 4.5) |
| A dropdown at rest | The cell's fill, the chevron, the default ink | `--cell-fill` | `#faf9f6` | `var(--bg-surface)` | `var(--bg-surface)` |  |
| A dropdown's list | The surface, the box edge and the menu shadow | `--bg-surface` | #ffffff | #1a1d21 | #fbf5ea | 18.88 / 13.40 / 11.95 under text-body (needs 4.5) |
| A list option under the pointer or keys | 18% of `--glow-color` | `--line-primary` | #0b57d0 | #7aa7f5 | #3e5f7e | 6.39 / 7.62 / 5.66 on bg-page (needs 3) |
| The chosen option | Its words in `--glow-color`, 28% under the pointer | `--line-primary` | #0b57d0 | #7aa7f5 | #3e5f7e | 6.39 / 7.62 / 5.66 on bg-page (needs 3) |
| A dropdown's heading or empty line |  | `--text-muted` | #4b5563 | #bcc0c7 | #6a5745 | 6.87 / 8.23 / 5.66 on bg-card-tint (needs 4.5) |
| A disabled dropdown | Its words faint, its line the card line | `--text-faint` | #6b7280 | #acafb5 | #7a6653 | 4.83 / 8.39 / 4.61 on bg-page (needs 4.5) |
| An outlined button | "+ Add", a header tool, a calendar chip: the family's ink and line on its ground; under the pointer the ground's hover step | `--accent-ink` | `var(--text-primary)` | as light | as light |  |
| A disabled outlined button | Faint words, the card line | `--text-faint` | #6b7280 | #acafb5 | #7a6653 | 4.83 / 8.39 / 4.61 on bg-page (needs 4.5) |
| The "+" box | The card's darker tone (the "+" box tone, section 3) as its 2px stroke and "+", the ground showing; under the pointer the tone fills it (R4) | `--plus-fill-saturation` | `36%` | `42%` | `34%` |  |
| The remove x (box) | Red outline and x on the ground; under the pointer or focus filled red, the x in the ground (`--x-red`) | `--text-danger` | #b00020 | #ff9b96 | #8d3837 | 6.66 / 7.43 / 6.30 on bg-card-tint (needs 4.5) |
| The remove x, pressed |  | `--bg-danger-strong` | #d01818 | #d01818 | #a8493f |  |
| The in-cell x | The red x alone, a red glow under the pointer | `--text-danger` | #b00020 | #ff9b96 | #8d3837 | 6.66 / 7.43 / 6.30 on bg-card-tint (needs 4.5) |
| An arrow button | Outlined in the family's ink; under the pointer or pressed filled with it, the arrow in the ground | `--accent-ink` | `var(--text-primary)` | as light | as light |  |
| The colour picker | A user's own brand colour: content, never a token | `--bg-surface` | #ffffff | #1a1d21 | #fbf5ea | 18.88 / 13.40 / 11.95 under text-body (needs 4.5) |
| The focus outline | 2px round links, rails, buttons | `--focus-ring-ink` | `var(--line-primary)` | `rgba(255, 255, 255, 0.9)` | as light |  |

## 9. Every colour token

Written by `npm run docs:colours` from `tokens.ts` and the source files that name each token; "In section" is where this guide names it. A token no source file names is "never drawn" (section 10).

<!-- colours:tokens -->
| Token | Group | Light | Dark | Sepia | Files that name it | In section |
|---|---|---|---|---|---|---|
| `--text-add` | Text | #1f9254 | #60c284 | #4d845f | 1 |  |
| `--text-added` | Text | #166534 | #8ad49c | #33593d | **never drawn** |  |
| `--text-black` | Text | #000 | #e8e8e8 | #2e241b | 4 |  |
| `--text-body` | Text | #111 | #e3e5e8 | #3b2f25 | 4 | 6 |
| `--text-button-hover` | Text | #0b57d0 | #e6e8eb | #3a5a78 | 1 |  |
| `--text-caution-ink` | Text | #78350f | #feb08b | #623b28 | 1 | 6 |
| `--text-danger` | Text | #b00020 | #ff9b96 | #8d3837 | 8 | 6, 8 |
| `--text-danger-alt` | Text | #b3261e | #fe9688 | #91433a | 1 |  |
| `--text-danger-deep` | Text | #b91c1c | #ff9588 | #95423a | 1 |  |
| `--text-deep` | Text | #1a1a1a | #e5e5e5 | #33281f | 1 |  |
| `--text-default` | Text | #111827 | #e6e8eb | #3b2f25 | 60 | 6, 7, 8 |
| `--text-completed-ink` | Text | #374151 | #d1d5db | #5c4f41 | 9 | 3 |
| `--text-error` | Text | #444 | #c9c9c9 | #5e5143 | 1 |  |
| `--text-error-detail` | Text | #999 | #9b9b9b | #897b6c | 1 |  |
| `--text-faint` | Text | #6b7280 | #acafb5 | #7a6653 | 20 | 6, 7, 8 |
| `--text-flag` | Text | #9a3412 | #ffa084 | #7d4331 | **never drawn** |  |
| `--text-good` | Text | #0a7d0a | #82cb7d | #3b6f38 | 1 | 6 |
| `--text-holds` | Text | #15803d | #71ca86 | #40734c | **never drawn** |  |
| `--text-met-ink` | Text | #14532d | #9cdaad | #294932 | 1 | 6 |
| `--text-muted` | Text | #4b5563 | #bcc0c7 | #6a5745 | 44 | 3, 4, 6, 8 |
| `--text-navy` | Text | #0f172a | #e1e7f2 | #45392c | 2 | 6 |
| `--text-note` | Text | #5c4a12 | #d7c38c | #50462a | 1 | 6 |
| `--text-on-fill` | Text | #ffffff | #ffffff | #ffffff | 16 | 4, 6 |
| `--text-over` | Text | #8a0016 | #ffb0aa | #6d2928 | 1 | 6 |
| `--text-primary` | Text | #0b57d0 | #8ab4f8 | #3a5a78 | 35 | 2, 4, 5, 6, 7 |
| `--text-primary-deep` | Text | #0b3f96 | #aac9fe | #234071 | 1 | 6 |
| `--text-primary-ink` | Text | #0b3d91 | #accbfe | #223d6d | 2 | 6 |
| `--text-quiet` | Text | #9ca3af | #93969b | #8e7f71 | 1 |  |
| `--text-readonly` | Text | #3c4043 | #cbccce | #5c4e41 | 1 |  |
| `--text-secondary` | Text | #374151 | #c7ccd4 | #5c4f41 | 13 | 6 |
| `--text-short-ink` | Text | #7c2d12 | #feb097 | #643628 | 1 | 6 |
| `--text-soft` | Text | #333333 | #d4d4d4 | #55483a | 3 |  |
| `--text-strong` | Text | #1f2937 | #d6dbe3 | #3b2f25 | 15 | 5, 6 |
| `--text-subtle` | Text | #5f6368 | #b6b8ba | #6e5c4b | 27 | 5, 6 |
| `--text-totals-ok` | Text | #0d652d | #87d697 | #305939 | 1 |  |
| `--text-warn` | Text | #7a2e00 | #feb190 | #623623 | 2 | 6 |
| `--bg-add` | Backgrounds | #1f9254 | #1f9254 | #4d845f | 1 | 7 |
| `--bg-add-tile` | Backgrounds | #fafbfc | #202021 | #f2e5d4 | **never drawn** |  |
| `--bg-add-tint` | Backgrounds | #eafaf1 | #202522 | #ece0cf | 1 |  |
| `--bg-budget` | Backgrounds | #4f46e5 | #4f46e5 | #4f55ad | 2 | 7 |
| `--bg-button-hover` | Backgrounds | #eef4ff | #1c2940 | #eadecd | 1 |  |
| `--bg-canvas-highlight` | Backgrounds | #f7f5ee | #242321 | #ecdfcf | 1 |  |
| `--bg-capacity-ok` | Backgrounds | #f1f8f4 | #212322 | #ede0d0 | **never drawn** |  |
| `--bg-capacity-short` | Backgrounds | #fdf6e7 | #24221e | #ede1d0 | **never drawn** |  |
| `--bg-caution` | Backgrounds | #b45309 | #b45309 | #965d3e | 1 |  |
| `--bg-caution-tint` | Backgrounds | #fffbeb | #22201c | #f1e5d4 | 1 |  |
| `--bg-chart` | Backgrounds | #fcfcfb | #1d2023 | #f8f0e3 | 1 |  |
| `--bg-danger` | Backgrounds | #b00020 | #b00020 | #8d3837 | 1 |  |
| `--bg-danger-alt` | Backgrounds | #b3261e | #b3261e | #91433a | 1 |  |
| `--bg-danger-deep` | Backgrounds | #b91c1c | #b91c1c | #95423a | 1 |  |
| `--bg-danger-pressed` | Backgrounds | #932019 | #932019 | #76362e | 1 |  |
| `--bg-danger-strong` | Backgrounds | #d01818 | #d01818 | #a8493f | 4 | 5, 8 |
| `--bg-danger-tint` | Backgrounds | #fef2f2 | #262222 | #ecdfcf | 2 |  |
| `--bg-danger-tint-alt` | Backgrounds | #fdecea | #2a2524 | #e7dbca | 2 |  |
| `--bg-completed-card` | Backgrounds | #f8f9fa | #1f2022 | #f0e3d3 | 6 | 3 |
| `--bg-completed-ground` | Backgrounds | #eef0f2 | #25272a | #e7daca | 6 | 3 |
| `--bg-completed-hover` | Backgrounds | #e2e5e8 | #2e3135 | #dbcfbf | 3 | 3 |
| `--bg-faint` | Backgrounds | #6b7280 | #6f7277 | #766859 | **never drawn** |  |
| `--bg-financial-good` | Backgrounds | #0ca30c | #019c03 | #50934c | 1 |  |
| `--bg-financial-grid` | Backgrounds | #e5e4e0 | #2d2d2c | #dbcebe | **never drawn** |  |
| `--bg-financial-in` | Backgrounds | #2a78d6 | #2a78d6 | #4b75ab | 1 |  |
| `--bg-financial-out` | Backgrounds | #eb6834 | #d25117 | #c6795d | 1 |  |
| `--bg-financial-risk` | Backgrounds | #d03b3b | #d03b3b | #ab5651 | 1 |  |
| `--bg-frost` | Backgrounds | rgba(255,255,255,.55) | rgba(18, 20, 23, 0.72) | rgba(244, 235, 221, 0.6) | **never drawn** |  |
| `--bg-frost-60` | Backgrounds | rgba(255, 255, 255, 0.6) | rgba(26, 29, 33, 0.6) | rgba(251, 245, 234, 0.6) | 1 |  |
| `--bg-good` | Backgrounds | #0a7d0a | #0a7d0a | #3b6f38 | **never drawn** |  |
| `--bg-hairline` | Backgrounds | #e5e7eb | #2a2b2c | #ded1c1 | 1 |  |
| `--bg-help` | Backgrounds | #fdf9ed | #22211e | #f0e3d3 | 3 |  |
| `--bg-highlight` | Backgrounds | #ecfdf3 | #1e2320 | #efe2d2 | **never drawn** |  |
| `--bg-holds` | Backgrounds | #f0fdf4 | #1f2220 | #f0e3d3 | **never drawn** |  |
| `--bg-hover` | Backgrounds | #f5f5f5 | #232323 | #ecdfcf | 1 |  |
| `--bg-list-hover` | Backgrounds | rgba(15, 23, 42, 0.06) | rgba(255, 255, 255, 0.06) | rgba(59, 47, 37, 0.06) | 3 |  |
| `--bg-list-selected` | Backgrounds | rgba(15, 23, 42, 0.1) | rgba(255, 255, 255, 0.1) | rgba(59, 47, 37, 0.1) | **never drawn** |  |
| `--bg-info` | Backgrounds | #226bc2 | #226bc2 | #41689a | 1 | 7 |
| `--bg-met` | Backgrounds | #1f6b3a | #1f6b3a | #395f43 | 1 |  |
| `--bg-mark-preview` | Backgrounds | #ffffff | #f4f5f7 | #ffffff | 2 |  |
| `--bg-met-tint` | Backgrounds | #e7f6ec | #222724 | #e8dccb | 1 |  |
| `--bg-navy` | Backgrounds | #0f172a | #444851 | #3b2f25 | **never drawn** |  |
| `--bg-navy-hover` | Backgrounds | #1e293b | #434850 | #4a3b2e | **never drawn** |  |
| `--bg-neutral` | Backgrounds | #f3f4f6 | #242424 | #ebdece | 2 |  |
| `--bg-note` | Backgrounds | #fdf8ea | #23221e | #efe2d2 | 1 |  |
| `--bg-over` | Backgrounds | #fdecee | #292425 | #e7dbcb | 1 |  |
| `--bg-overlay` | Backgrounds | rgba(0, 0, 0, 0.35) | rgba(0, 0, 0, 0.6) | rgba(40, 28, 16, 0.35) | 5 | 2 |
| `--bg-pace` | Backgrounds | #f8fafc | #202121 | #f0e4d3 | 1 |  |
| `--bg-page` | Backgrounds | #ffffff | #121417 | #f4ebdd | 9 | 2, 6 |
| `--bg-panel` | Backgrounds | #fafafa | #212121 | #f1e4d4 | 13 | 2 |
| `--bg-card-tint` | The neutral card ground | #f3f4f6 | #23272c | #f3e8d8 | 8 | 1, 2, 6 |
| `--text-faint-on-tint` | The neutral card ground | #666d7a | #acafb5 | #75614e | 2 | 6 |
| `--bg-primary` | The neutral card ground | #0b57d0 | #2563d8 | #3e5f7e | 22 | 2, 4, 5, 6, 7, 8 |
| `--bg-primary-a35` | The neutral card ground | rgba(11,87,208,.35) | rgba(11, 87, 208, 0.35) | rgba(62, 95, 126, 0.35) | 1 |  |
| `--bg-primary-faint` | The neutral card ground | #f7faff | #202122 | #f0e4d3 | 1 |  |
| `--bg-primary-hover` | The neutral card ground | #0847ab | #3b74e0 | #334f69 | 2 |  |
| `--bg-primary-hover-alt` | The neutral card ground | #0847b5 | #3b74e0 | #334f69 | 1 |  |
| `--bg-primary-selected` | The neutral card ground | #dbe9ff | #272b31 | #ece3d6 | 4 |  |
| `--bg-primary-selected-hover` | The neutral card ground | #cfe1ff | #202f48 | #cfdaec | 2 |  |
| `--bg-primary-tint` | The neutral card ground | #eef4ff | #222427 | #eadecd | 9 |  |
| `--bg-primary-tint-head` | The neutral card ground | #edf4ff | #222428 | #eadecd | 1 |  |
| `--bg-primary-tint-hover` | The neutral card ground | #eaf2ff | #232629 | #e8dccb | 3 |  |
| `--bg-quiet` | The neutral card ground | #9ca3af | #7e8085 | #8e7f71 | 1 |  |
| `--bg-rail-bloom` | The neutral card ground | #c9ddf8 | #22334a | #cad6e6 | 1 | 5 |
| `--bg-rail-dot` | The neutral card ground | #b5d4f4 | #233a51 | #baccdf | 1 | 5 |
| `--bg-rail-dot-hover` | The neutral card ground | #6a9be8 | #5b8ce8 | #7996c3 | 1 | 5 |
| `--bg-status-ink` | The neutral card ground | #6485bc | #4f6f96 | #627e9b | 3 | 5 |
| `--bg-status-ink-hover` | The neutral card ground | #4f82dc | #5b8ce8 | #5e7cb0 | 1 | 5 |
| `--bg-rail-hover-ring` | The neutral card ground | #d3e3f9 | #2b4468 | #d8ccbc | 1 | 5 |
| `--bg-remove` | The neutral card ground | #c0392b | #c0392b | #9d5045 | **never drawn** |  |
| `--bg-remove-disabled` | The neutral card ground | #e0a29a | #a96f68 | #c9a39e | **never drawn** |  |
| `--bg-retention` | The neutral card ground | #fff8f0 | #23211f | #f0e3d3 | 1 |  |
| `--bg-series-3` | The neutral card ground | #1baf7a | #039868 | #5c9f7f | **never drawn** |  |
| `--bg-series-4` | The neutral card ground | #eda100 | #ab7305 | #d0a364 | **never drawn** |  |
| `--bg-series-5` | The neutral card ground | #e87ba4 | #c05781 | #c9879e | **never drawn** |  |
| `--bg-short-tint` | The neutral card ground | #fff1ea | #272321 | #ebdece | 1 |  |
| `--bg-strong` | The neutral card ground | #1f2937 | #3a414c | #3b2f25 | 1 |  |
| `--tooltip-bg` | Tooltip | #1f2937 | #e6e8eb | #3b2f25 | 4 | 2, 5 |
| `--tooltip-text` | Tooltip | #ffffff | #111827 | #fbf5ea | 4 | 2 |
| `--tooltip-border` | Tooltip | #1f2937 | #ffffff | #3b2f25 | 4 | 2 |
| `--tooltip-shadow` | Tooltip | 0 4px 14px rgba(17, 24, 39, 0.28) | 0 6px 18px rgba(0, 0, 0, 0.7) | 0 4px 14px rgba(59, 47, 37, 0.32) | 3 |  |
| `--bg-surface` | Tooltip | #ffffff | #1a1d21 | #fbf5ea | 41 | 2, 8 |
| `--bg-table` | Tooltip | #d9d9d9 | #333333 | #d0c4b4 | 1 |  |
| `--bg-table-expansion` | Tooltip | #fafbfd | #202021 | #f2e5d5 | 1 |  |
| `--bg-table-head` | Tooltip | #f5f7fb | #222223 | #eee1d1 | 3 |  |
| `--bg-total` | Tooltip | #f9fafb | #202121 | #f1e4d4 | 2 |  |
| `--bg-totals-ok` | Tooltip | #e6f4ea | #232725 | #e6daca | 1 |  |
| `--bg-totals-warn` | Tooltip | #fce8e6 | #2c2625 | #e4d8c7 | 1 |  |
| `--bg-track` | Tooltip | #e2e2e2 | #2e2e2e | #d9cdbc | 1 |  |
| `--bg-warm` | Tooltip | #faf9f6 | #212120 | #f0e3d3 | 1 |  |
| `--bg-warn` | Tooltip | #fdf1e7 | #272421 | #eadecd | 1 |  |
| `--line-add` | Lines | #1f9254 | #42ad6d | #4d845f | 1 |  |
| `--line-add-tile` | Lines | #b7c3d0 | #4d5156 | #b9ad9d | **never drawn** |  |
| `--line-box` | Lines | #767676 | #80868f | #8f7b66 | 5 |  |
| `--line-calendar` | Lines | #e4e4e4 | #414141 | #dbcfbe | 1 |  |
| `--line-capacity-ok` | Lines | #2e7d4f | #63b17f | #477155 | **never drawn** |  |
| `--line-capacity-short` | Lines | #b7791f | #be7f28 | #9f7a4f | **never drawn** |  |
| `--line-card` | Lines | #c9c9c9 | #4d4d4d | #c0b4a4 | 15 | 3 |
| `--line-caution` | Lines | #b45309 | #dd7c43 | #965d3e | 1 |  |
| `--line-chart` | Lines | #fcfcfb | #1d2023 | #f8f0e3 | 1 |  |
| `--line-danger` | Lines | #b00020 | #f07f7a | #8d3837 | 5 |  |
| `--line-noted` | A field or card a note links to | #c05621 | #e8914a | #a8541c | 1 | 3 |
| `--glow-noted` | Its soft outer glow | rgba(192, 86, 33, 0.4) | rgba(232, 145, 74, 0.28) | rgba(168, 84, 28, 0.4) | 1 | 3 |
| `--bg-noted` | Its tint | #faf2ed | #372d27 | #f4e8da | 1 | 3 |
| `--line-danger-a18` | Its tint | rgba(176, 0, 32, .18) | rgba(240, 127, 122, 0.18) | rgba(141, 56, 55, 0.18) | **never drawn** |  |
| `--line-danger-alt` | Its tint | #b3261e | #ec7c6e | #91433a | 1 |  |
| `--line-danger-deep` | Its tint | #b91c1c | #eb7b6f | #95423a | **never drawn** |  |
| `--line-danger-strong` | Its tint | #d01818 | #e47568 | #a8493f | 5 | 3 |
| `--line-disabled` | Its tint | #9aa3ae | #83868b | #8e7f70 | **never drawn** |  |
| `--line-capability-input` | Its tint | #767676 | #686d75 | #8f7b66 | 1 |  |
| `--line-divider` | Its tint | #868b93 | #7a7f87 | #85796a | 11 | 4 |
| `--line-completed` | Its tint | #868c95 | #6f747c | #837466 | 7 | 3 |
| `--line-completed-ink` | Its tint | #374151 | #c4c8ce | #5c4f41 | **never drawn** |  |
| `--line-faint` | Its tint | #6b7280 | #979aa0 | #766859 | 3 | 7 |
| `--line-financial-balance` | Its tint | #3f3f3c | #b6b6b5 | #5b4e40 | 1 |  |
| `--line-financial-grid` | Its tint | #e5e4e0 | #414140 | #dbcebe | 1 |  |
| `--line-good` | Its tint | #0a7d0a | #68b562 | #3b6f38 | 1 |  |
| `--line-grid` | Its tint | #d7d7d7 | #474747 | #cec2b2 | 2 |  |
| `--line-group` | Its tint | #9aa0a6 | #848689 | #8c7e6f | 1 |  |
| `--line-hairline` | Its tint | #868b93 | #7a7f87 | #85796a | 2 |  |
| `--line-heading-rule` | Its tint | #868b93 | #7a7f87 | #85796a | 1 |  |
| `--line-holds` | Its tint | #15803d | #55b56e | #40734c | **never drawn** |  |
| `--line-input-soft` | Its tint | #8a8f98 | #898b8e | #847667 | 1 |  |
| `--line-met` | Its tint | #1f6b3a | #71ba84 | #395f43 | 2 |  |
| `--line-navy` | Its tint | #0f172a | #cbd0db | #45392c | **never drawn** |  |
| `--line-note` | Its tint | #e0c98a | #574b2c | #d1c49f | 1 |  |
| `--line-pace` | Its tint | #c7d2fe | #404663 | #c6cde7 | 1 |  |
| `--line-picker` | Its tint | #e3e6ea | #3f4042 | #ddd0c0 | 1 |  |
| `--line-primary` | Its tint | #0b57d0 | #7aa7f5 | #3e5f7e | 46 | 2, 8 |
| `--line-primary-a18` | Its tint | rgba(11, 87, 208, 0.18) | rgba(110, 161, 249, 0.18) | rgba(62, 95, 126, 0.18) | 1 |  |
| `--line-primary-a22` | Its tint | rgba(11,87,208,.22) | rgba(110, 161, 249, 0.22) | rgba(62, 95, 126, 0.22) | 1 |  |
| `--line-primary-a25` | Its tint | rgba(11, 87, 208, 0.25) | rgba(110, 161, 249, 0.25) | rgba(62, 95, 126, 0.25) | **never drawn** |  |
| `--line-primary-soft` | Its tint | #8ab4f8 | #475874 | #95aed6 | 2 |  |
| `--line-quiet` | Its tint | #9ca3af | #84868b | #8e7f71 | 2 |  |
| `--line-retention` | Its tint | #f0dfc8 | #47413a | #d8ccbc | 1 |  |
| `--line-rule` | Its tint | #868b93 | #7a7f87 | #85796a | 17 | 4 |
| `--line-sheet` | Its tint | #d6d3cc | #494846 | #cabeae | 6 |  |
| `--line-short` | Its tint | #c2410c | #e17756 | #9f553e | 2 |  |
| `--line-slate` | Its tint | #94a3b8 | #81878f | #8d7f70 | 1 |  |
| `--line-table` | Its tint | #d9d9d9 | #464646 | #d0c4b4 | 4 |  |
| `--line-totals` | Its tint | #c7cddb | #494b50 | #c4b8a8 | 1 |  |
| `--line-warn` | Its tint | #e8b48f | #674a36 | #d2b39d | 1 |  |
| `--line-warning-units` | Its tint | #f0c4cb | #613e44 | #dec3c7 | 1 |  |
| `--shadow-08` | Shadows and their tints | rgba(0, 0, 0, .08) | rgba(0, 0, 0, 0.2) | rgba(43, 31, 19, 0.08) | **never drawn** |  |
| `--shadow-12` | Shadows and their tints | rgb(0 0 0 / 0.12) | rgba(0, 0, 0, 0.3) | rgba(43, 31, 19, 0.12) | 3 |  |
| `--shadow-18` | Shadows and their tints | rgba(0, 0, 0, 0.18) | rgba(0, 0, 0, 0.45) | rgba(43, 31, 19, 0.18) | 4 |  |
| `--shadow-ink-08` | Shadows and their tints | rgba(17,24,39,.08) | rgba(0, 0, 0, 0.2) | rgba(70, 57, 44, 0.08) | 2 |  |
| `--shadow-ink-12` | Shadows and their tints | rgba(17,24,39,.12) | rgba(0, 0, 0, 0.3) | rgba(70, 57, 44, 0.12) | 2 |  |
| `--shadow-ink-16` | Shadows and their tints | rgba(17,24,39,.16) | rgba(0, 0, 0, 0.4) | rgba(70, 57, 44, 0.16) | 3 | 2 |
| `--shadow-ink-18` | Shadows and their tints | rgba(17, 24, 39, .18) | rgba(0, 0, 0, 0.45) | rgba(70, 57, 44, 0.18) | 2 |  |
| `--pattern-alt` | The second colour of a striped / cross-hatched action mark | hsl(222 30% 12%) | hsl(40 20% 94%) | hsl(28 40% 12%) | 2 | 7 |
| `--theme-ground-weight` | A system ground -- a card, a tint inside it, a roadmap bar -- | 100% | 100% | 62% | 31 | 2 |
| `--theme-ground-paper` | A system ground -- a card, a tint inside it, a roadmap bar -- | #ffffff | #ffffff | #f4ebdd | 31 | 2 |
| `--capability-ink-weight` | A capability or system colour used as text or a thin line is | 100% | 45% | 100% | 3 | 2, 7 |
| `--capability-ink-base` | A capability or system colour used as text or a thin line is | #ffffff | #ffffff | #ffffff | 3 |  |
| `--capability-title-weight` | The same for a system's title | 100% | 20% | 80% | 3 | 2, 6 |
| `--capability-title-base` | The same for a system's title | #ffffff | var(--text-default) | var(--text-default) | 3 |  |
| `--capability-list-ink-weight` | A capability or system row's text, in every list of them | 85% | 35% | 85% | 1 | 2, 6 |
| `--capability-list-ink-base` | A capability or system row's text, in every list of them | #000000 | #ffffff | #000000 | 1 |  |
| `--title-ink` | Titles and captions that tire the eye least | #303a49 | #cdd1d8 | #3b2f25 | 9 | 1, 6 |
| `--theme-text-accent-deeper` | Card-tint family | hue 45% 26% | hue 45% 83.1% | hue 34% 25% | **never drawn** |  |
| `--theme-text-bar-ink` | Card-tint family | hue 90% 20% | hue 45% 87% | hue 45% 21% | 1 |  |
| `--theme-text-ink` | Card-tint family | hue 28% 34% | hue 28% 77.9% | hue 24% 31% | 15 | 6 |
| `--theme-text-ink-deep` | Card-tint family | hue 28% 30% | hue 28% 80.5% | hue 24% 28% | 2 | 6, 7 |
| `--theme-bg-accent-deep` | Card-tint family | hue 45% 30% | hue 45% 30% | hue 32% 32% | **never drawn** |  |
| `--theme-bg-bar` | Card-tint family | hue 62% 84% | hue 28% 23.8% | hue 62% 84% | 2 |  |
| `--theme-bg-bar-hover` | Card-tint family | hue 62% 76% | hue 28% 28.2% | hue 62% 76% | 1 |  |
| `--theme-bg-bar-open` | Card-tint family | hue 62% 20% | hue 62% 20% | hue 40% 24% | 1 |  |
| `--theme-bg-card-wash` | Card-tint family | hue 40% 98% | hue 18% 16.1% | hue 40% 98% | **never drawn** |  |
| `--theme-bg-edge` | Card-tint family | hue 24% 44% | hue 24% 44% | hue 20% 42% | **never drawn** |  |
| `--theme-bg-ground` | Card-tint family | hue 62% 96% | hue 28% 17.2% | hue 62% 96% | 18 | 3, 6 |
| `--theme-bg-ground-alt` | Card-tint family | hue 62% 95% | hue 28% 17.8% | hue 62% 95% | 1 | 3 |
| `--theme-bg-hover` | Card-tint family | hue 62% 88% | hue 28% 21.6% | hue 62% 88% | 7 | 3 |
| `--theme-bg-initiative` | Card-tint family | hue 55% 82% | hue 25% 24.9% | hue 55% 82% | 1 |  |
| `--theme-bg-ink` | Card-tint family | hue 28% 34% | hue 28% 34% | hue 24% 33% | 7 | 3, 4 |
| `--theme-bg-inner` | Card-tint family | hue 62% 92% | hue 28% 19.4% | hue 62% 92% | 23 | 3 |
| `--theme-bg-meter` | Card-tint family | hue 30% 84% | hue 14% 23.8% | hue 30% 84% | **never drawn** |  |
| `--theme-bg-pill` | Card-tint family | hue 62% 93% | hue 28% 18.9% | hue 62% 93% | 1 |  |
| `--theme-bg-raised` | Card-tint family | hue 62% 94% | hue 28% 18.3% | hue 62% 94% | **never drawn** |  |
| `--theme-bg-result-wash` | Card-tint family | hue 40% 97% | hue 18% 16.6% | hue 40% 97% | 1 |  |
| `--theme-bg-wash` | Card-tint family | hue 62% 98% | hue 28% 16.1% | hue 62% 98% | 2 | 3 |
| `--theme-line-accent` | Card-tint family | hue 45% 34% | hue 40% 67.6% | hue 34% 34% | 16 | 5 |
| `--theme-line-accent-deep` | Card-tint family | hue 45% 30% | hue 40% 70% | hue 34% 30% | **never drawn** |  |
| `--theme-line-accent-deeper` | Card-tint family | hue 45% 26% | hue 40% 72.4% | hue 34% 26% | 1 |  |
| `--theme-line-bar-edge` | Card-tint family | hue 40% 34% | hue 40% 67.6% | hue 30% 36% | 1 |  |
| `--theme-line-bar-open` | Card-tint family | hue 62% 20% | hue 40% 76% | hue 40% 24% | 1 |  |
| `--theme-line-edge` | Card-tint family | hue 24% 44% | hue 24% 61.6% | hue 20% 44% | 20 | 3 |
| `--theme-line-edge-light` | Card-tint family | hue 24% 70% | hue 14% 42% | hue 20% 66% | **never drawn** |  |
| `--theme-line-edge-soft` | Card-tint family | hue 24% 62% | hue 24% 50.8% | hue 20% 58% | 1 |  |
| `--theme-line-ink` | Card-tint family | hue 28% 34% | hue 28% 67.6% | hue 24% 33% | 5 |  |
| `--theme-mark-ink` | Card-tint family | hue 62% 38% | hue 62% 64% | hue 55% 36% | 6 | 3, 7 |
| `--theme-line-meter` | Card-tint family | hue 30% 84% | hue 18% 33.6% | hue 24% 78% | 1 |  |
| `--theme-line-result-edge` | Card-tint family | hue 40% 44% | hue 40% 61.6% | hue 30% 44% | 1 |  |
| `--theme-line-rule` | Card-tint family | hue 24% 40% | hue 14% 52% | hue 20% 38% | 1 |  |
| `--theme-line-rule-light` | Card-tint family | hue 24% 42% | hue 14% 50% | hue 20% 40% | 1 |  |
<!-- /colours:tokens -->

## 10. Against the guide: what the app and the documents do differently

The census of the running app (`node tools/scripts/colours/census.mjs`, with the dev server up) opens every place, every page of every Foundation System, every master tile's dialog and the first card in it, in light, dark and sepia, and names each colour it reads by its token (`tools/scripts/colours/name.mjs`).

<!-- colours:census -->

Census of 2026-12-09, the example Lumen & Loom Studio, a 1366 x 900 window: 71 places, pages, dialogs and cards in each mode.

| Mode | Colours read | Named by a token or a documented tone | Not named (distinct) |
|---|---|---|---|
| light | 7082 | 7019 | 16 |
| dark | 7082 | 6965 | 32 |
| sepia | 7082 | 6844 | 32 |

### 10.1 Colours the app draws that no token names

Each is a mix the stylesheets work out (a share of a token over a ground) or a colour written outside the token source. Each should become a token or a documented tone of section 2 to 8.

| Mode | Kind | Colour (r, g, b @ alpha) | Seen | Parts | Where |
|---|---|---|---|---|---|
| light | ground | 205,220,243 | 26 | th; th.settings-number-column | Settings; Notes panel |
| light | line | 17,79,44 | 5 | span.status-shape.section-tile-list-shape | Capabilities |
| light | line | 137,83,19 | 5 | span.status-shape.section-tile-list-shape | Capabilities |
| light | ground | 18,27,45 | 4 | span.status-shape.section-tile-list-shape | Capabilities |
| light | line | 29,67,152 | 4 | span.status-shape.section-tile-list-shape | Capabilities |
| light | text | 30,103,93 | 4 | span.section-tile-list-line | Business System › Infrastructure & Capability › Partners & Suppliers |
| light | line | 156,68,25 | 3 | span.status-shape.section-tile-list-shape | Capabilities |
| light | line | 73,33,149 | 3 | span.status-shape.section-tile-list-shape | Capabilities |
| light | ground | 62,81,111@24 | 2 | h1.workspace-title.review-title | Settings; Notes panel |
| light | ground | 231,232,234 | 1 | button.section-tile | Capabilities |
| light | ground | 231,238,234 | 1 | button.section-tile | Capabilities |
| light | ground | 246,239,231 | 1 | button.section-tile | Capabilities |
| light | ground | 232,237,247 | 1 | button.section-tile | Capabilities |
| light | ground | 248,237,231 | 1 | button.section-tile | Capabilities |
| light | ground | 238,233,247 | 1 | button.section-tile | Capabilities |
| light | ground | 247,222,222 | 1 | button.section-tile | Business System › Infrastructure & Capability |
| dark | ground | 40,51,71 | 26 | th; th.settings-number-column | Settings; Notes panel |
| dark | text | 187,190,196 | 20 | span.interview-header-system.interview-header-page-title-capitals; span.section-tile-title-words; span.interview-header-system; and 3 more | Capabilities; Identity System; Brand System; and 4 more |
| dark | line | 187,190,196 | 6 | button.info-note-button | Identity System; Brand System; Business System › Foundation & Engagement; and 3 more |
| dark | ground | 147,151,159 | 6 | div.interview-divider | Identity System; Brand System; Business System › Foundation & Engagement; and 3 more |
| dark | ground | 41,28,35 | 6 | button.section-tile.section-tile-category | Business System › Infrastructure & Capability › Resources; Business System › Infrastructure & Capability › Activities; Business System › Infrastructure & Capability › Partners & Suppliers |
| dark | line | 53,115,78 | 5 | span.status-shape.section-tile-list-shape | Capabilities |
| dark | line | 174,118,53 | 5 | span.status-shape.section-tile-list-shape | Capabilities |
| dark | ground | 41,31,29 | 5 | button.section-tile.section-tile-category | Business System › Infrastructure & Capability › Resources; Business System › Infrastructure & Capability › Partners & Suppliers |
| dark | ground | 55,62,79 | 4 | span.status-shape.section-tile-list-shape | Capabilities |
| dark | line | 65,103,186 | 4 | span.status-shape.section-tile-list-shape | Capabilities |
| dark | text | 94,201,187 | 4 | span.section-tile-list-line | Business System › Infrastructure & Capability › Partners & Suppliers |
| dark | line | 192,104,59 | 3 | span.status-shape.section-tile-list-shape | Capabilities |
| dark | line | 109,69,184 | 3 | span.status-shape.section-tile-list-shape | Capabilities |
| dark | ground | 62,81,111@24 | 2 | h1.workspace-title.review-title | Settings; Notes panel |
| dark | ground | 148,151,158 | 1 | div.interview-divider | Capabilities |
| dark | line | 187,190,196@40 | 1 | span.section-tile-title-words | Capabilities |
| dark | ground | 25,35,34 | 1 | button.section-tile | Capabilities |
| dark | text | 187,203,196 | 1 | span.section-tile-title-words | Capabilities |
| dark | line | 187,203,196@40 | 1 | span.section-tile-title-words | Capabilities |
| dark | ground | 40,35,31 | 1 | button.section-tile | Capabilities |
| dark | text | 217,204,190 | 1 | span.section-tile-title-words | Capabilities |
| dark | line | 217,204,190@40 | 1 | span.section-tile-title-words | Capabilities |
| dark | ground | 26,34,47 | 1 | button.section-tile | Capabilities |
| dark | text | 190,200,223 | 1 | span.section-tile-title-words | Capabilities |
| dark | line | 190,200,223@40 | 1 | span.section-tile-title-words | Capabilities |
| dark | ground | 42,34,31 | 1 | button.section-tile | Capabilities |
| dark | text | 221,201,191 | 1 | span.section-tile-title-words | Capabilities |
| dark | line | 221,201,191@40 | 1 | span.section-tile-title-words | Capabilities |
| dark | ground | 32,29,47 | 1 | button.section-tile | Capabilities |
| dark | text | 201,192,223 | 1 | span.section-tile-title-words | Capabilities |
| dark | line | 201,192,223@40 | 1 | span.section-tile-title-words | Capabilities |
| dark | ground | 63,36,36 | 1 | button.section-tile | Business System › Infrastructure & Capability |
| sepia | line | 255,252,244@30 | 128 | input.interview-input; button.interview-input.option-picker-trigger; textarea.interview-input.business-foundation-note; and 7 more | Identity System › Organisation; Identity System › Core Market Positioning; Identity System › Founders & Ownership; and 25 more |
| sepia | ground | 220,226,235 | 26 | th; th.settings-number-column | Settings; Notes panel |
| sepia | text | 24,28,41 | 19 | span.section-tile-title-words; span.interview-header-system; button.info-note-button; and 2 more | Capabilities; Identity System; Brand System; and 4 more |
| sepia | line | 24,28,41 | 6 | button.info-note-button | Identity System; Brand System; Business System › Foundation & Engagement; and 3 more |
| sepia | ground | 245,231,225 | 6 | button.section-tile.section-tile-category | Business System › Infrastructure & Capability › Resources; Business System › Infrastructure & Capability › Activities; Business System › Infrastructure & Capability › Partners & Suppliers |
| sepia | line | 22,81,40 | 5 | span.status-shape.section-tile-list-shape | Capabilities |
| sepia | line | 143,84,15 | 5 | span.status-shape.section-tile-list-shape | Capabilities |
| sepia | ground | 245,233,221 | 5 | button.section-tile.section-tile-category | Business System › Infrastructure & Capability › Resources; Business System › Infrastructure & Capability › Partners & Suppliers |
| sepia | ground | 24,28,41 | 4 | span.status-shape.section-tile-list-shape | Capabilities |
| sepia | line | 34,69,148 | 4 | span.status-shape.section-tile-list-shape | Capabilities |
| sepia | text | 30,103,93 | 4 | span.section-tile-list-line | Business System › Infrastructure & Capability › Partners & Suppliers |
| sepia | line | 161,69,21 | 3 | span.status-shape.section-tile-list-shape | Capabilities |
| sepia | line | 78,34,146 | 3 | span.status-shape.section-tile-list-shape | Capabilities |
| sepia | ground | 64,79,104@24 | 2 | h1.workspace-title.review-title | Settings; Notes panel |
| sepia | text | 25,29,39 | 1 | span.interview-header-system.interview-header-page-title-capitals | Capabilities |
| sepia | ground | 17,24,39 | 1 | div.interview-divider | Capabilities |
| sepia | ground | 227,223,215 | 1 | button.section-tile | Capabilities |
| sepia | line | 24,28,41@40 | 1 | span.section-tile-title-words | Capabilities |
| sepia | ground | 227,229,215 | 1 | button.section-tile | Capabilities |
| sepia | text | 22,81,40 | 1 | span.section-tile-title-words | Capabilities |
| sepia | line | 22,81,40@40 | 1 | span.section-tile-title-words | Capabilities |
| sepia | text | 143,84,15 | 1 | span.section-tile-title-words | Capabilities |
| sepia | line | 143,84,15@40 | 1 | span.section-tile-title-words | Capabilities |
| sepia | ground | 229,228,228 | 1 | button.section-tile | Capabilities |
| sepia | text | 34,69,148 | 1 | span.section-tile-title-words | Capabilities |
| sepia | line | 34,69,148@40 | 1 | span.section-tile-title-words | Capabilities |
| sepia | ground | 245,228,212 | 1 | button.section-tile | Capabilities |
| sepia | text | 161,69,21 | 1 | span.section-tile-title-words | Capabilities |
| sepia | line | 161,69,21@40 | 1 | span.section-tile-title-words | Capabilities |
| sepia | ground | 234,224,228 | 1 | button.section-tile | Capabilities |
| sepia | text | 78,34,146 | 1 | span.section-tile-title-words | Capabilities |
| sepia | line | 78,34,146@40 | 1 | span.section-tile-title-words | Capabilities |

### 10.2 One sentence, one ink: lines of words in more than one ink

A label or line whose words were drawn in two inks (a note such as "2 max", an "i" and a link are parts of their own and are not counted).

| Mode | Part | Inks and their words | Seen | Where |
|---|---|---|---|---|
| light | span.legal-entity-label-info | 111,74,62 "Who do you serve"; 75,85,99 "2 max" | 9 | Identity System › Mission & Vision; Identity System › Values & Principles; Business System › Foundation & Engagement › Segment Description; and 1 more |
| light | span.field-label.legal-entity-label | 111,74,62 "Who do you serve"; 75,85,99 "2 max" | 9 | Identity System › Mission & Vision; Identity System › Values & Principles; Business System › Foundation & Engagement › Segment Description; and 1 more |
| light | span.legal-entity-label-info | 80,62,111 "Seller & Buyer"; 75,85,99 "2 max" | 8 | Identity System › Core Market Positioning; Brand System › Aesthetics; Brand System › Imprint |
| light | span.field-label.legal-entity-label | 80,62,111 "Seller & Buyer"; 75,85,99 "2 max" | 8 | Identity System › Core Market Positioning; Brand System › Aesthetics; Brand System › Imprint |
| light | span.business-foundation-tick-label | 17,24,39 "Warm &"; 80,62,111 "honest" | 5 | Brand System › Aesthetics |
| light | td | 17,17,17 "In person, the rate "; 75,85,99 "Checked 15/11/2026 o" | 4 | Settings; Notes panel |
| light | span.business-foundation-tick-label | 17,24,39 "Performance &"; 111,74,62 "Innovation" | 3 | Business System › Foundation & Engagement › Competitors |
| light | span.business-foundation-tick-label | 75,85,99 "Establishment"; 17,24,39 ": £7,717" | 3 | Business System › Financials › Funding |
| light | p in .delivery-pace | 31,41,55 "While one runs:"; 55,65,81 "Maya Chen 1.3 h a we" | 2 | Business System › Infrastructure & Capability › Capacity & Delivery |
| light | p.financial-total | 80,62,111 "Total Pre-operationa"; 17,24,39 ": £279" | 2 | Business System › Financials › Cost of each Offering |
| light | span.legal-entity-label-info | 62,72,111 "Where will growth co"; 75,85,99 "2 max" | 1 | Strategy System › Strategic Compass |
| light | span.field-label.legal-entity-label | 62,72,111 "Where will growth co"; 75,85,99 "2 max" | 1 | Strategy System › Strategic Compass |
| dark | span.legal-entity-label-info | 214,190,183 "Who do you serve"; 188,192,199 "2 max" | 9 | Identity System › Mission & Vision; Identity System › Values & Principles; Business System › Foundation & Engagement › Segment Description; and 1 more |
| dark | span.field-label.legal-entity-label | 214,190,183 "Who do you serve"; 188,192,199 "2 max" | 9 | Identity System › Mission & Vision; Identity System › Values & Principles; Business System › Foundation & Engagement › Segment Description; and 1 more |
| dark | span.legal-entity-label-info | 194,183,214 "Seller & Buyer"; 188,192,199 "2 max" | 8 | Identity System › Core Market Positioning; Brand System › Aesthetics; Brand System › Imprint |
| dark | span.field-label.legal-entity-label | 194,183,214 "Seller & Buyer"; 188,192,199 "2 max" | 8 | Identity System › Core Market Positioning; Brand System › Aesthetics; Brand System › Imprint |
| dark | span.business-foundation-tick-label | 230,232,235 "Warm &"; 194,183,214 "honest" | 5 | Brand System › Aesthetics |
| dark | td | 227,229,232 "In person, the rate "; 188,192,199 "Checked 15/11/2026 o" | 4 | Settings; Notes panel |
| dark | span.business-foundation-tick-label | 230,232,235 "Performance &"; 214,190,183 "Innovation" | 3 | Business System › Foundation & Engagement › Competitors |
| dark | span.business-foundation-tick-label | 188,192,199 "Establishment"; 230,232,235 ": £7,717" | 3 | Business System › Financials › Funding |
| dark | p in .delivery-pace | 214,219,227 "While one runs:"; 199,204,212 "Maya Chen 1.3 h a we" | 2 | Business System › Infrastructure & Capability › Capacity & Delivery |
| dark | p.financial-total | 194,183,214 "Total Pre-operationa"; 230,232,235 ": £279" | 2 | Business System › Financials › Cost of each Offering |
| dark | span.legal-entity-label-info | 183,189,214 "Where will growth co"; 188,192,199 "2 max" | 1 | Strategy System › Strategic Compass |
| dark | span.field-label.legal-entity-label | 183,189,214 "Where will growth co"; 188,192,199 "2 max" | 1 | Strategy System › Strategic Compass |
| sepia | span.legal-entity-label-info | 98,69,60 "Who do you serve"; 92,79,65 "2 max" | 9 | Identity System › Mission & Vision; Identity System › Values & Principles; Business System › Foundation & Engagement › Segment Description; and 1 more |
| sepia | span.field-label.legal-entity-label | 98,69,60 "Who do you serve"; 92,79,65 "2 max" | 9 | Identity System › Mission & Vision; Identity System › Values & Principles; Business System › Foundation & Engagement › Segment Description; and 1 more |
| sepia | span.legal-entity-label-info | 74,60,98 "Seller & Buyer"; 92,79,65 "2 max" | 8 | Identity System › Core Market Positioning; Brand System › Aesthetics; Brand System › Imprint |
| sepia | span.field-label.legal-entity-label | 74,60,98 "Seller & Buyer"; 92,79,65 "2 max" | 8 | Identity System › Core Market Positioning; Brand System › Aesthetics; Brand System › Imprint |
| sepia | span.business-foundation-tick-label | 59,47,37 "Warm &"; 74,60,98 "honest" | 5 | Brand System › Aesthetics |
| sepia | td | 59,47,37 "In person, the rate "; 106,87,69 "Checked 15/11/2026 o" | 4 | Settings; Notes panel |
| sepia | span.business-foundation-tick-label | 59,47,37 "Performance &"; 98,69,60 "Innovation" | 3 | Business System › Foundation & Engagement › Competitors |
| sepia | span.business-foundation-tick-label | 92,79,65 "Establishment"; 59,47,37 ": £7,717" | 3 | Business System › Financials › Funding |
| sepia | p in .delivery-pace | 59,47,37 "While one runs:"; 92,79,65 "Maya Chen 1.3 h a we" | 2 | Business System › Infrastructure & Capability › Capacity & Delivery |
| sepia | p.financial-total | 74,60,98 "Total Pre-operationa"; 59,47,37 ": £279" | 2 | Business System › Financials › Cost of each Offering |
| sepia | span.legal-entity-label-info | 60,68,98 "Where will growth co"; 92,79,65 "2 max" | 1 | Strategy System › Strategic Compass |
| sepia | span.field-label.legal-entity-label | 60,68,98 "Where will growth co"; 92,79,65 "2 max" | 1 | Strategy System › Strategic Compass |

### 10.3 Words drawn dimmed

Words whose ink is faded by an opacity (a disabled control aside). A locked option at 75% is the documented locked state (section 8, AI 9 s8 "Accessibility", 3:1); anything else here breaks the guide.

| Mode | Part | Opacity | Example | Seen | Where |
|---|---|---|---|---|---|
| light | span.business-foundation-tick-label | 75% | Serving a large, growing | 50 | Identity System › Mission & Vision; Identity System › Values & Principles; Brand System › Aesthetics; and 3 more |
| dark | span.business-foundation-tick-label | 75% | Serving a large, growing | 50 | Identity System › Mission & Vision; Identity System › Values & Principles; Brand System › Aesthetics; and 3 more |
| sepia | span.business-foundation-tick-label | 75% | Serving a large, growing | 50 | Identity System › Mission & Vision; Identity System › Values & Principles; Brand System › Aesthetics; and 3 more |

<!-- /colours:census -->

### 10.4 Colours written outside the token source

`tokens.ts` says "no rule names a colour of its own", yet these declarations write a colour themselves (written by `npm run docs:colours`). The box and cell edges, the cell's fill and the caption ink are documented values (AI 9 s2) that live in `global.css` instead of the tokens; the Capability page's table colours, the Channel line's teal, the dark focus ring and the image caption's white and shade are not in any document but this one; the colour picker's spectrum is the picker itself.

<!-- colours:written -->
| Where | Colour | Declaration |
|---|---|---|
| `src/styles/capability-edges.css:218` | rgba(255, 255, 255, 0.9) | `--focus-ring-ink: rgba(255, 255, 255, 0.9);` |
| `src/styles/capability-overview.css:580` | #f6f3ec | `--table-ground: #f6f3ec;` |
| `src/styles/capability-overview.css:581` | #2a2f38 | `--table-ink: #2a2f38;` |
| `src/styles/capability-overview.css:582` | rgba(42, 47, 56, 0.16) | `--table-line: rgba(42, 47, 56, 0.16);` |
| `src/styles/capability-overview.css:583` | rgba(42, 47, 56, 0.05) | `--table-tint: rgba(42, 47, 56, 0.05);` |
| `src/styles/capability-overview.css:584` | rgba(42, 47, 56, 0.1) | `--table-hover: rgba(42, 47, 56, 0.1);` |
| `src/styles/capability-overview.css:588` | #1d2029 | `--table-ground: #1d2029;` |
| `src/styles/capability-overview.css:589` | #cfd3da | `--table-ink: #cfd3da;` |
| `src/styles/capability-overview.css:590` | rgba(207, 211, 218, 0.16) | `--table-line: rgba(207, 211, 218, 0.16);` |
| `src/styles/capability-overview.css:591` | rgba(207, 211, 218, 0.045) | `--table-tint: rgba(207, 211, 218, 0.045);` |
| `src/styles/capability-overview.css:592` | rgba(207, 211, 218, 0.1) | `--table-hover: rgba(207, 211, 218, 0.1);` |
| `src/styles/capability-overview.css:596` | #f0e4cc | `--table-ground: #f0e4cc;` |
| `src/styles/capability-overview.css:597` | #3d3122 | `--table-ink: #3d3122;` |
| `src/styles/capability-overview.css:598` | rgba(61, 49, 34, 0.18) | `--table-line: rgba(61, 49, 34, 0.18);` |
| `src/styles/capability-overview.css:599` | rgba(61, 49, 34, 0.06) | `--table-tint: rgba(61, 49, 34, 0.06);` |
| `src/styles/capability-overview.css:600` | rgba(61, 49, 34, 0.11) | `--table-hover: rgba(61, 49, 34, 0.11);` |
| `src/styles/conversation/02-dynamic-tables.css:1153` | #000, #fff | `background:linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, hsl(var(--colour-hue, 0` |
| `src/styles/conversation/02-dynamic-tables.css:1158` | #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00 | `background:linear-gradient(to right, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00);` |
| `src/styles/conversation/02-dynamic-tables.css:1166` | #fff | `border:2px solid #fff;` |
| `src/styles/conversation/02-dynamic-tables.css:1168` | #0006, #0006 | `box-shadow:0 0 0 1px #0006, inset 0 0 0 1px #0006;` |
| `src/styles/global.css:363` | #ffffff | `--floating-caption-ink: #ffffff;` |
| `src/styles/global.css:375` | rgba(255, 255, 255, 0.75) | `--box-light: rgba(255, 255, 255, 0.75);` |
| `src/styles/global.css:376` | rgba(0, 0, 0, 0.18) | `--box-shade: rgba(0, 0, 0, 0.18);` |
| `src/styles/global.css:379` | rgba(255, 255, 255, 0.5) | `--cell-light: rgba(255, 255, 255, 0.5);` |
| `src/styles/global.css:380` | rgba(0, 0, 0, 0.12) | `--cell-shade: rgba(0, 0, 0, 0.12);` |
| `src/styles/global.css:385` | #faf9f6 | `--cell-fill: #faf9f6;` |
| `src/styles/global.css:476` | rgba(255, 255, 255, 0.1) | `--box-light: rgba(255, 255, 255, 0.1);` |
| `src/styles/global.css:477` | rgba(0, 0, 0, 0.5) | `--box-shade: rgba(0, 0, 0, 0.5);` |
| `src/styles/global.css:478` | rgba(255, 255, 255, 0.07) | `--cell-light: rgba(255, 255, 255, 0.07);` |
| `src/styles/global.css:479` | rgba(0, 0, 0, 0.45) | `--cell-shade: rgba(0, 0, 0, 0.45);` |
| `src/styles/global.css:486` | rgba(255, 252, 244, 0.8) | `--box-light: rgba(255, 252, 244, 0.8);` |
| `src/styles/global.css:487` | rgba(60, 40, 20, 0.2) | `--box-shade: rgba(60, 40, 20, 0.2);` |
| `src/styles/global.css:488` | rgba(255, 252, 244, 0.55) | `--cell-light: rgba(255, 252, 244, 0.55);` |
| `src/styles/global.css:489` | rgba(60, 40, 20, 0.14) | `--cell-shade: rgba(60, 40, 20, 0.14);` |
| `src/styles/global.css:500` | rgba(255, 255, 255, 0.75) | `--box-light: rgba(255, 255, 255, 0.75);` |
| `src/styles/global.css:501` | rgba(0, 0, 0, 0.18) | `--box-shade: rgba(0, 0, 0, 0.18);` |
| `src/styles/global.css:502` | rgba(255, 255, 255, 0.5) | `--cell-light: rgba(255, 255, 255, 0.5);` |
| `src/styles/global.css:503` | rgba(0, 0, 0, 0.12) | `--cell-shade: rgba(0, 0, 0, 0.12);` |
| `src/styles/global.css:504` | #faf9f6 | `--cell-fill: #faf9f6;` |
| `src/styles/section-tiles/06-floating-card-links-and-rows.css:249` | hsl(172 55% 26%) | `--channel-marker: hsl(172 55% 26%);` |
| `src/styles/section-tiles/06-floating-card-links-and-rows.css:253` | hsl(172 50% 58%) | `--channel-marker: hsl(172 50% 58%);` |
| `src/styles/section-tiles/06-floating-card-links-and-rows.css:768` | #ffffff | `color: #ffffff;` |
| `src/styles/section-tiles/06-floating-card-links-and-rows.css:781` | rgba(0, 0, 0, 0.65) | `background: linear-gradient(to bottom, rgba(0, 0, 0, 0.65), transparent);` |
| `src/styles/section-tiles/06-floating-card-links-and-rows.css:791` | rgba(0, 0, 0, 0.6) | `text-shadow: 0 1px 3px rgba(0, 0, 0, 0.6);` |
<!-- /colours:written -->

The colour families of section 2 are data, not stylesheet colours: the Capability colours (`src/data/capabilities.ts`, with the fallback `#111827`), the work colours (`WorkColours.ts`) and the palette hues (`Palette.ts`).

### 10.5 Tokens drawn but measured in no pair

Each of these meets a ground somewhere, but `tokens.ts` has no pair that measures it, so `npm run tokens` cannot fail it (the walk's `text-contrast` rows still measure the words as drawn):

<!-- colours:unpaired -->
118 tokens: `--text-add`, `--text-black`, `--text-button-hover`, `--text-danger-alt`, `--text-danger-deep`, `--text-deep`, `--text-error`, `--text-error-detail`, `--text-navy`, `--text-primary-deep`, `--text-primary-ink`, `--text-quiet`, `--text-readonly`, `--text-short-ink`, `--text-soft`, `--text-totals-ok`, `--bg-add-tint`, `--bg-budget`, `--bg-button-hover`, `--bg-canvas-highlight`, `--bg-chart`, `--bg-danger-alt`, `--bg-danger-deep`, `--bg-danger-pressed`, `--bg-danger-strong`, `--bg-danger-tint`, `--bg-danger-tint-alt`, `--bg-completed-ground`, `--bg-completed-hover`, `--bg-financial-good`, `--bg-financial-in`, `--bg-financial-out`, `--bg-financial-risk`, `--bg-frost-60`, `--bg-hairline`, `--bg-help`, `--bg-list-hover`, `--bg-mark-preview`, `--bg-neutral`, `--bg-overlay`, `--bg-pace`, `--bg-panel`, `--bg-primary-a35`, `--bg-primary-faint`, `--bg-primary-hover`, `--bg-primary-hover-alt`, `--bg-primary-selected`, `--bg-primary-selected-hover`, `--bg-primary-tint-head`, `--bg-primary-tint-hover`, `--bg-quiet`, `--bg-rail-bloom`, `--bg-rail-dot`, `--bg-rail-dot-hover`, `--bg-status-ink`, `--bg-status-ink-hover`, `--bg-rail-hover-ring`, `--bg-retention`, `--bg-short-tint`, `--tooltip-border`, `--bg-table`, `--bg-table-expansion`, `--bg-table-head`, `--bg-total`, `--bg-totals-ok`, `--bg-totals-warn`, `--bg-track`, `--bg-warm`, `--bg-warn`, `--line-calendar`, `--line-card`, `--line-caution`, `--line-chart`, `--glow-noted`, `--bg-noted`, `--line-danger-alt`, `--line-danger-strong`, `--line-financial-balance`, `--line-financial-grid`, `--line-grid`, `--line-group`, `--line-met`, `--line-note`, `--line-pace`, `--line-picker`, `--line-primary-a18`, `--line-primary-a22`, `--line-primary-soft`, `--line-quiet`, `--line-retention`, `--line-sheet`, `--line-short`, `--line-slate`, `--line-table`, `--line-totals`, `--line-warn`, `--line-warning-units`, `--shadow-12`, `--shadow-18`, `--shadow-ink-08`, `--shadow-ink-12`, `--shadow-ink-16`, `--shadow-ink-18`, `--theme-ground-paper`, `--capability-ink-base`, `--capability-title-base`, `--capability-list-ink-base`, `--theme-bg-bar-open`, `--theme-bg-initiative`, `--theme-bg-ink`, `--theme-line-accent`, `--theme-line-accent-deeper`, `--theme-line-bar-edge`, `--theme-line-bar-open`, `--theme-line-edge-soft`, `--theme-line-ink`, `--theme-line-meter`, `--theme-line-result-edge`.
<!-- /colours:unpaired -->

### 10.6 Where the documents and the code disagree

| Where | The document says | The code does |
|---|---|---|
| AI 9 s8, "A light line between two bands" | "30% of the card's ink in its light tone" | 70% (`--band-divider-weight`, owner 2026-12-03 11:06 UTC+2: "The divide lines should make some contrast so to be seen"), as `global.css` and the parts table say; the 30% sentence was not updated |
| Library 2, TIK (the tick box), "line corrected 2026-10-16" | "the drawn tick box has a 2px line in the text colour (the fill when ticked)" | no stroke: the cell's fill, recessed (`--cell-inset-recess`), ticked flat in `--choice-fill` (`global.css`, "ONE TICK BOX"; Interface 5, R3) |
| `tokens.ts`, header | "Every colour the stylesheets draw with is one of these tokens; no rule names a colour of its own" | 10.4 lists the declarations that do |
| AI 9 s2, `--floating-scrim` / `--floating-caption-ink` | one token, "per theme" | two owners: the light value `#ffffff` in `global.css`, the dark value `#cdd1d8` in `tokens.ts` |
| AI 9 s8, "Accessibility" ("Text 4.5:1 (a locked option 3:1)") and "Options" ("a limit ... locks the rest") | a locked option is the default ink at 75% opacity and holds 3:1 | as documented; but its colour is a fade, not a token, so no token pair measures it (10.3). The owner reported these options as dimmed in the dark Aesthetics dialog on 2026-12-09: the rule stands until he changes it |
| AI 9 s2, "Text holds its contrast where it is drawn" (one ink a part) | every word of a label in its part's ink | an option's last word held to its "i" took the label's hue (10.2, "Warm & honest"). Being fixed with the same round: AI 9 s2, "One sentence, one ink" |
| `tokens.ts`, `tintSteps` / AI 9 s8 | every band at a step of `tintSteps`, never a written number | the importance bands (`--tint-importance-1` to `-4`, 14 to 44%) and a completed card's title band (24% of `--text-muted`) write their shares in `global.css` and `title-band.css` |
