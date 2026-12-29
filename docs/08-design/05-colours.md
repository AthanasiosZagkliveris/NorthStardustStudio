# 5. The colours

Status: **current design**, written 2026-12-09. The colour guide of the whole app: every colour by the part it paints (Cards, Bands, Rails, Text, Icons, Controls, Defaults), with its role, its token, its value in light, dark and sepia, and the contrast it holds; then every colour token; then what the census of the running app found against this guide.

> **Owner, 2026-12-09 22:23 UTC+2:** "Document properly, all the colours for the whole app." 22:24: "Cards, bands, rails, text, icons, controls, defaults: structure and organise the document properly." 22:25: "I meant check the whole app, so to have a guide to follow and refer." 22:26: "Check also, what existed document there are."

**Contents**

- [1. How to read and keep this guide](#1-how-to-read-and-keep-this-guide)
- [2. Defaults](#2-defaults-the-grounds-the-inks-and-the-effects-every-screen-starts-from)
    - [2.1 The ladders](#21-the-ladders-the-only-colours-a-token-can-take)
- [3. Cards](#3-cards-tiles-cards-dialogs-floating-cards-and-panels)
- [4. Bands](#4-bands-title-section-part-field-meaning-and-the-lines-between-them)
- [5. Rails](#5-rails-the-pages-and-sections-bullets-tabs-and-arrows)
- [6. Text](#6-text-one-sentence-one-ink)
- [7. Icons](#7-icons-symbols-header-icons-and-marks)
- [8. Controls and their states](#8-controls-and-their-states)
- [9. Every colour token](#9-every-colour-token)
- [10. Against the guide](#10-against-the-guide-what-the-app-and-the-documents-do-differently)
- [11. The register](#11-the-register-every-part-and-the-colours-it-draws-with)

## 1. How to read and keep this guide

- **One owner per fact** (the design system map, `../08-design/01-design-system-map.md`). The colour VALUES are owned by the token source, `src/styles/tokens/tokens.ts` (`npm run tokens` writes `colors.generated.css`, the DTCG export and the contrast report from it). The STEPS a part is tinted at are `tintSteps` in the same file. The RULES for where a part's tint and line go are Design 2, section 8 ("Every tint has a reason", "A card's parts, their use and their tint"). How a control REACTS (glow, ring, fill) is Interface 4. This guide owns the map from each part of the screen to its colour, and points to those owners rather than repeating them.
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
| Design 2 s2, "Tokens" (`../08-design/02-layout-rules.md`) | The neutral card ground `--bg-card-tint`; the edge of a box and of a cell (`--box-light` / `--box-shade`, `--cell-light` / `--cell-shade`); the cell's fill `--cell-fill`; the "+" box tone; the drop shadows; `--card-band-ink`, `--tint-row-band`, `--tint-box-title`; `--completed-dim`; the floating card's caption ink; and the rule "Text holds its contrast where it is drawn" (round 3, PR 322). |
| Design 2 s6, "Shared components and states" | The completed card in four greys (rule 14), what stands with a card takes its tone (rule 15), the focus ring, the press area. |
| Design 2 s8, "Section tiles and dialog" | The tint hierarchy, the parts table (Title band 24%, Section band the ink, Part band 18%, Field band 12%, Meaning band 12%, Card ground, Nested card, Rail, Divider line), the band divider, the card's end colour, titles and captions (`--title-ink`), the "i" of a coloured card. |
| Foundation 1, Part I (`../04-foundation/01-current-design.md`) | The work colours (what the user does decides the card's hue), "The band hues inside a card": every band in the card's own hue, Links in the links' blue, Completed in hue 150. |
| Interface 4, "The reactions" | The glow (18%), the ring (70%, `--focus-ring-mix`), the recess, the fill of the "+" family, the halo, the error glow, the deactivated and completed looks, the landing frame. |
| Interface 7, "The tooltips", s4 | The tooltip's ground, words and line, mixed with the card's hue over a card. |
| Interface 10, "The symbols", s6 and s8 | A symbol's three fills (18%, 40%, solid), the six Capability colours with their contrast, the rule that a symbol takes its card's hue, the dark mode's mirrored lightness. |
| Design 7, VAR002 (`../08-design/07-assets-library.md`) | Whether an asset takes the card tint or stays neutral; the box button, the "i", the Add card tile and the tick box as library parts. |
| `src/styles/colors.css` | The rules that are not tokens: the documents' light paper in every mode, the symbols' mask over the card's ink, the headers' symbols inverted in dark, the titles' ink. |
| `src/styles/global.css`, sections 6 and 7 | The edges and fills by mode (box, cell, "+" tone), the glow and focus ring, the choice fill, the importance tints, the action markers' hues, the colour family a button is drawn in (`--accent-*`). |

## 2. Defaults: the grounds, the inks and the effects every screen starts from

A reading mode is four seeds (`seeds` in `tokens.ts`): the paper, the ink, the accent and the neutral card ground. Everything else is measured against them. The Business Documents (the Plan, the Canvas, the Forecast tables) stay on the light paper in every mode (`colors.css`).

| Part | Role | Token | Light | Dark | Sepia | Contrast |
|---|---|---|---|---|---|---|
| The page | The paper: the ground of every page, under every card | `--bg-page` | #ffffff | #121417 | #f4ebdd | 5.18 / 8.39 / 4.61 under text-good, under text-subtle, under text-faint (needs 4.5) |
| A surface | A menu, a dropdown list, a pop-up, the "i" panel, a white box | `--bg-surface` | #ffffff | #1a1d21 | #fbf5ea | 15.52 / 13.40 / 11.95 under text-body (needs 4.5) |
| A panel | The Workbook's, Handbook's and side panels' ground | `--bg-panel` | #fafafa | #212121 | #f1e4d4 |  |
| The neutral card ground | A card with no hue of its own (Legal Entity, Founders Profile, Brand Style, Business cards), Settings, Search | `--bg-card-tint` | #f3f4f6 | #23272c | #f3e8d8 | 5.26 / 6.83 / 4.85 under text-subtle (needs 4.5) |
| The dimmed page under a dialog | The scrim a dialog lays over the page (a floating card lays none: `--floating-scrim` transparent) | `--bg-overlay` | rgba(0, 0, 0, 0.35) | rgba(0, 0, 0, 0.6) | rgba(33, 28, 20, 0.35) |  |
| The accent | The app's blue as words: links, a name under the pointer | `--text-primary` on `--bg-page` | #0b57d0 | #8ab4f8 | #3a5a78 | 6.39 / 8.76 / 6.10 on bg-page (needs 4.5) |
| The accent as a line | The focus edge, the glow's colour (`--glow-color`) and the rails' active colour | `--line-primary` | #0b57d0 | #8ab4f8 | #3e5f7e | 6.39 / 8.76 / 5.66 on bg-page (needs 3) |
| The accent as a fill | A chosen tick box or round, the Section band outside a coloured card | `--bg-primary` | #0b57d0 | #2563d8 | #3e5f7e | 6.39 / 5.45 / 6.68 under text-on-fill (needs 4.5) |
| The focus ring's ink | The keyboard outline of every button and link: the primary line; in dark a white at 90% (`capability-edges.css`, a written colour: section 10); inside a Capability card its line accent | `--focus-ring-ink` | `var(--line-primary)` | `rgba(255, 255, 255, 0.9)` | as light |  |
| The glow | Every hover glow and focus ring is this colour mixed with transparent: 18% (times `--hover-lift`, 1.2) under the pointer, 70% (`--focus-ring-mix`) as a ring; inside a card its own line accent | `--glow-color` | `var(--line-primary)` | as light | as light |  |
| A box's edge, light | No stroke: the inset light from the top left of a page tile, box, card box | `--box-light` | `rgba(255, 255, 255, 0.75)` | `rgba(255, 255, 255, 0.1)` | `rgba(255, 252, 244, 0.8)` |  |
| A box's edge, shade | The inset shade to the bottom right | `--box-shade` | `rgba(0, 0, 0, 0.18)` | `rgba(0, 0, 0, 0.5)` | `rgba(60, 40, 20, 0.2)` |  |
| A cell's edge, light | The lighter twin, inside an input, a picker, a text box | `--cell-light` | `rgba(255, 255, 255, 0.5)` | `rgba(255, 255, 255, 0.07)` | `rgba(255, 252, 244, 0.55)` |  |
| A cell's edge, shade | Its shade | `--cell-shade` | `rgba(0, 0, 0, 0.12)` | `rgba(0, 0, 0, 0.45)` | `rgba(60, 40, 20, 0.14)` |  |
| A cell's fill | The ground inside every field: a warm off-white in light, the surface in dark and sepia | `--cell-fill` | `#fdf9f5` | `var(--bg-surface)` | `var(--bg-surface)` |  |
| A shadow | The one haze under what stands over the page (`--shadow-drop`), drops from a control (`--shadow-menu`) or grows under the pointer (`--shadow-tile-lift`) | `--shadow-ink-16` | rgba(22, 24, 28, 0.16) | rgba(0, 0, 0, 0.4) | rgba(73, 65, 53, 0.16) |  |
| The tooltip's ground | A dark slate block in light, a light one in dark, the sepia ink in sepia (Interface 7 s4) | `--tooltip-bg` | #1d2431 | #e6e8eb | #3b2f25 | 15.57 / 14.38 / 11.95 under tooltip-text (needs 4.5) |
| The tooltip's words |  | `--tooltip-text` | #ffffff | #16191c | #fbf5ea | 15.57 / 14.38 / 11.95 on tooltip-bg (needs 4.5) |
| The tooltip's line |  | `--tooltip-border` | #1d2431 | #ffffff | #3b2f25 |  |
| A System ground's paper | What every card-tint ground is mixed toward: in sepia 62% hue, the rest this paper | `--theme-ground-paper` | #ffffff | #ffffff | #f4ebdd |  |
| A System ground's weight | How much of the hue a ground keeps (all of it in light and dark) | `--theme-ground-weight` | 100% | 100% | 62% |  |

**The colour families** (the hues a card is completed with; not tokens, they are data):

- **The palette**, seven soft hues (`src/framework/engine/Palette.ts`): sky 200, periwinkle 228, teal 172, sage 130, lavender 262, rose 335, terracotta 14. Every card, Segment and Theme hue is one of them; the card-tint pairs are measured on all seven. Two cards take a hue by who made them: a card a Customer Channel made, teal (`CHANNEL_TILE_HUE`), and an activity card an Offering made, periwinkle (`OFFERING_MADE_TILE_HUE`; owner, 2026-12-27).
- **The work colours** (`src/framework/engine/WorkColours.ts`, Foundation 1 Part I): discover, define, create, decide, build, review, connect; each is drawn as the palette hue nearest to it (`workHue`), never as its own hex.
- **The Capability colours** (`src/data/capabilities.ts`, Interface 10 s8): Foundation `#0F172A`, Value Delivery `#0D5929`, Information `#A45D0A`, Organisation `#1C4AB0`, Communication `#BB4B11`, Performance `#531FAD`; in dark their lightness is mirrored. They colour a Capability's tile, its Systems' frame and symbols, its rails and its page header (`--capability-color`, `--tile-colour`), mixed with the ink by `--capability-ink-weight`, `--capability-title-weight` and `--capability-list-ink-weight` (section 4).
- **The Completed hue** 150 (`--completed-band-hue`) and **the action markers' hues** (Customer Channel: shared 190 to 292, resource 46 to 322, `global.css` section 7).

### 2.1 The ladders: the only colours a token can take

**Few colours, one ladder per family** (owner, 2026-12-10 08:57 UTC+2: "Can we limited the colours in the design system? And register specific colours along the app / pages/ parts?"; 09:00: "Optimise it as more as it is possible."; plan: the document "Fewer colours, one per part: plan"). Every colour token of a mode is one tone of one of six ladders: neutral, blue, red, orange, amber and green. Each ladder has the same lightness steps in every family (OKLab L 1, 0.985, 0.97, 0.955, 0.94, 0.92, 0.89, 0.84, 0.76, 0.68, 0.6, 0.52, 0.45, 0.38, 0.32, 0.27, 0.25, 0.23, 0.21, 0.19, 0), its family's own hue, and a chroma that fades toward white and black (sepia's greys keep its paper's warmth at every tone). Only the tones a token uses are kept. The ladders pass exactly through the seeds and the inks the owner set (the page, surface, panel and neutral card grounds, body, default and faint text, the rule line, the accent and the danger ink). A state (hover, pressed, selected, alternate, head) never shares its base's tone, a ground never the page's, surface's, panel's or card's, and every contrast pair still holds. Two sets stay outside the ladders: the seven card hues (s3) and the data colours of charts (`--bg-series-*`, `--bg-budget`, `--bg-financial-*`, `--line-financial-*`), which are categories, as other systems keep their accent or data-visualisation colours apart.

**Fewer names** (the same day): tokens that came to the same tone in all three modes are one token now (44 names merged into the one most used or most general, for example `--line-divider`, `--line-hairline` and `--line-box` into `--line-rule`), 22 tokens no part drew were removed, and the card-colour roles went from 35 to 22 (8 unused removed; `--theme-bg-initiative` is `--theme-bg-bar`, `--theme-bg-result-wash` is `--theme-bg-wash`, `--theme-bg-pill` is `--theme-bg-inner`, `--theme-line-bar-edge` is `--theme-line-accent`). Colour tokens: 196 to 131, plus the 22 card roles.

Written by `node tools/scripts/colours/ladders.mjs --write` into `tokens.ts` (`ladders`); `npm run colours:ladders` (in `verify`) fails a token whose value is on no ladder of its mode. Before: 138 different colours in light, 161 in dark, 124 in sepia.

<!-- colours:ladders -->
| Family | Light | Dark | Sepia |
|---|---|---|---|
| Neutral | 19: #ffffff #fafafa #f3f4f6 #eff0f1 #e3e4e7 #d9dbde #c8cbcf #9498a0 #7c818a #666d7a #5f6672 #52555c #3f4249 #303339 #242424 #1d2431 #1b1d21 #16181c #000000 | 20: #ffffff #f5f5f6 #eff0f1 #e6e8eb #e3e5e8 #d9dbdd #c8cbce #acafb5 #94999e #7a7f87 #65696f #52565b #3f4348 #2f3338 #23272c #212121 #1a1d21 #16191c #121417 #000000 | 19: #ffffff #fbf5ea #f8efe0 #f4ebdd #f3e8d8 #f1e4d4 #e3d9cb #d2c9bb #b9b0a2 #85796a #7a6653 #75614e #5c5448 #494135 #3b2f25 #2c251c #262118 #211c14 #000000 |
| Blue | 11: #f0f5ff #e8f1ff #d7e6fe #c8dcfd #adccff #85b1fc #5995fe #367aef #0b57d0 #0b4cb6 #023a94 | 7: #e0ecfe #adccff #8ab4f8 #5696fe #337aef #2563d8 #043c8f | 7: #91b5d8 #709dc8 #5885ae #416d95 #3e5f7e #3a5a78 #1a456b |
| Red | 6: #fef2f1 #ffebe9 #ffcdc9 #c2162a #b00020 #7f0917 | 5: #fdb6ac #ff9b96 #ef675b #b6322c #9e1616 | 3: #a34a40 #8d3837 #75201a |
| Orange | 4: #fff2ee #d15226 #b13d10 #732406 | 5: #f6bc9d #ee996a #e07839 #a34d0f #873d06 | 2: #9a5328 #6a2f05 |
| Amber | 5: #fdf9f5 #fbf4ec #f4e1cc #e8c399 #5d3a04 | 1: #dac99b | 0:  |
| Green | 6: #eef8f0 #e6f5e8 #25984d #067e39 #0f662f #025122 | 5: #a6daaf #76c788 #45b164 #25984d #0f662f | 4: #578f63 #3f774d #2a633a #144f27 |
| **All** | **51 tones** | **43 tones** | **35 tones** |
<!-- /colours:ladders -->

## 3. Cards: tiles, cards, dialogs, floating cards and panels

What a card is built of and which step each part takes is Design 2 s8 ("A card's parts, their use and their tint"). The colours:

| Part | Role | Token | Light | Dark | Sepia | Contrast |
|---|---|---|---|---|---|---|
| A card's ground | The card's hue on paper (0% of its ink): every page tile, card, dialog and floating card of a hue | `--theme-bg-ground` | hue 62% 96% | hue 28% 17.2% | hue 62% 96% | 5.39 / 8.10 / 6.14 under theme-text-ink (needs 4.5) |
| A nested card's ground | A card inside a card takes the other of its hue's two tints (Design 2 s8, "Nested cards swap two tints"); a floating card's and an "+" box's ground | `--theme-bg-inner` | hue 62% 92% | hue 28% 19.4% | hue 62% 92% | 5.09 / 7.33 / 5.92 under theme-text-ink (needs 4.5) |
| A card's alternate ground | The Sales Forecast's answer box (its bar on it) | `--theme-bg-ground-alt` | hue 62% 95% | hue 28% 17.8% | hue 62% 95% | 5.31 / 7.88 / 6.09 under theme-text-ink (needs 4.5) |
| A card's wash | The faintest ground: a Strategy result box, a journey stage | `--theme-bg-wash` | hue 62% 98% | hue 28% 16.1% | hue 62% 98% | 5.54 / 8.40 / 6.25 under theme-text-ink (needs 4.5) |
| A table's head row, a hovered row | The ground's hover tint | `--theme-bg-hover` | hue 62% 88% | hue 28% 21.6% | hue 62% 88% | 4.81 / 6.61 / 5.71 under theme-text-ink (needs 4.5) |
| A card's edge | The 1px edge of a coloured card and of a nested card; the Add Card tile's dashed line | `--theme-line-edge` | hue 24% 44% | hue 24% 61.6% | hue 20% 44% | 3.66 / 4.71 / 3.66 on theme-bg-ground (needs 3) |
| A card's ink | The one ink every band of the card is measured from (`--card-band-ink`): the Section band itself, 24% for the title band, 18% the part band, 12% the field band | `--theme-bg-ink` | hue 28% 34% | hue 28% 34% | hue 24% 33% |  |
| A card's mark | The tone of a Resource symbol, the "+" box's stroke and fill, a System mark | `--theme-mark-ink` | hue 62% 35% | hue 62% 64% | hue 55% 36% | 3.66 / 3.97 / 3.59 on theme-bg-ground (needs 3) |
| The "+" box tone | A tile's "+" box at rest (stroke and "+"), its fill under the pointer: `hsl(hue var(--plus-fill-saturation) var(--plus-fill-lightness))` | `--plus-fill-lightness` | `38%` | `68%` | `36%` |  |
| An empty tile | Half its ground over the page; its words and list in the muted ink; its edge at half strength (Design 2 s9) | `--text-muted` | #52555c | #c8cbce | #5c5448 | 6.78 / 9.22 / 6.16 on bg-card-tint (needs 4.5) |
| An empty tile's "+" | Its stroke and cross at rest: the least contrast that still holds 3:1 on the empty tile of every hue (owner, 2026-12-12: "using the least possible contrast"); the next tone down fails. Under the pointer it fills as every "+" does (walk rows `empty-tile-plus`, `empty-tile-plus-layer`) | `--line-rule` | #7c818a | #7a7f87 | #85796a | 3.56 / 3.73 / 3.51 on bg-card-tint (needs 3) |
| An incomplete card's tile | The red ring and flashing glow of a card that lacks an answer (Interface 4, R11) | `--line-danger-strong` | #c2162a | #ff9b96 | #a34a40 |  |
| A missing field | The 2px red ring round a field the card still needs | `--line-danger-strong` | #c2162a | #ff9b96 | #a34a40 |  |
| The tile that opened a card | Its halo: 2px and a glow in the opened card's tone (`--opener-tone`, the "+" box tone of its hue; Interface 4, R10) | `--plus-fill-saturation` | `36%` | `42%` | `34%` |  |
| A completed card's ground | Four greys only (Design 2 s6, rule 14): the card | `--bg-hover` | #eff0f1 | #2f3338 | #e3d9cb | 8.82 / 9.16 / 5.34 under text-completed-ink (needs 4.5) |
| A completed card's cells | The cells' ground | `--bg-hover` | #eff0f1 | #2f3338 | #e3d9cb | 8.82 / 9.16 / 5.34 under text-completed-ink (needs 4.5) |
| A completed card's hover | The cell or row under the pointer | `--bg-track` | #e3e4e7 | #2f3338 | #d2c9bb |  |
| A completed card's line | Its edge, its rules, its tab, bullets, arrows and halo | `--line-rule` | #7c818a | #7a7f87 | #85796a | 3.56 / 3.73 / 3.51 on bg-card-tint (needs 3) |
| A completed card's words | Every word in it, at 55% over its ground (65% in sepia) (`--completed-dim`) | `--text-completed-ink` | #3f4249 | #d9dbdd | #5c5448 | 8.82 / 9.16 / 5.34 on bg-hover (needs 4.5) |
| A card a Note links to | Its calm orange ring, its glow and its tint (`--glow-noted`, `--bg-warn`) | `--line-noted` | #d15226 | #ee996a | #9a5328 | 4.25 / 8.26 / 4.88 on bg-page (needs 3) |
| A floating card's caption | The names over the dimmed page (white in light and sepia, `global.css`) | `--floating-caption-ink` | `#ffffff` | #c8cbce | as light |  |
| A neutral card's box line | The 1px line of a box on the neutral ground, a remove box at rest | `--line-card` | #c8cbcf | #52565b | #b9b0a2 |  |
| A person's colour (the Taskbook Plan, 2026-12-19) | Each person's dot and the wash under their rows: the card hues of `PALETTE` in order (founders, then staff, then partners; the eighth takes the first again), drawn as the card's wash of that hue (`--tint-hue`) | `--theme-bg-wash` | hue 62% 98% | hue 28% 16.1% | hue 62% 98% | 5.54 / 8.40 / 6.25 under theme-text-ink (needs 4.5) |

## 4. Bands: title, Section, part, field, meaning, and the lines between them

The step each band takes is `tintSteps` (`tokens.ts`); the band is the card's ink (`--card-band-ink` = `hsl(hue var(--theme-bg-ink))`) at that step over the card's ground. Inside a card with no hue the bands take the app's blue (`--tint-row-band` = 6% of `--bg-primary`, outside a coloured card).

| Part | Role | Token | Light | Dark | Sepia | Contrast |
|---|---|---|---|---|---|---|
| Section band | Opens a Section: the ink itself, its words white, a double line before it | `--theme-bg-ink` | hue 28% 34% | hue 28% 34% | hue 24% 33% |  |
| Section band's words | White on the ink, and the "i" on it outlined in white | `--text-on-fill` on `--theme-bg-ink` | #ffffff | #ffffff | #ffffff | not measured on theme-bg-ink |
| Section band's double line | The 4px double rule that is its top edge | `--line-rule` | #7c818a | #7a7f87 | #85796a | 3.56 / 3.73 / 3.51 on bg-card-tint (needs 3) |
| Title band | 24% of the ink, `--tint-step-title` (`--tint-box-title`, `--title-band`); on a phone or sideways it is laid solid on the layer's own ground | `--theme-bg-ink` | hue 28% 34% | hue 28% 34% | hue 24% 33% |  |
| A completed card's title band | 24% of the muted ink | `--text-muted` | #52555c | #c8cbce | #5c5448 | 6.78 / 9.22 / 6.16 on bg-card-tint (needs 4.5) |
| Part band | 18%, `--tint-step-part` (`--tint-part`) | `--theme-bg-ink` | hue 28% 34% | hue 28% 34% | hue 24% 33% |  |
| Field band | 12%, `--tint-step-field` (`--tint-row-band`), alternating with the ground question by question; the Notes the next step | `--theme-bg-ink` | hue 28% 34% | hue 28% 34% | hue 24% 33% |  |
| Links band | A meaning band: 12% of the links' blue | `--text-primary` | #0b57d0 | #8ab4f8 | #3a5a78 | 5.80 / 6.03 / 5.17 on bg-card-tint, on bg-primary-tint (needs 4.5) |
| Completed band | A meaning band: 12% of hue 150 at the bands' saturation and lightness | `--theme-bg-ink` | hue 28% 34% | hue 28% 34% | hue 24% 33% |  |
| The line between two bands | 1px, 70% of the card's ink over its inner ground (`--band-divider`, `--band-divider-weight`), 3:1 on the ground; only where one band's colour gives way to the next | `--band-divider-weight` | `70%` | as light | as light |  |
| A rule | A column's vertical divider, a list's row lines, the rule under a column title: their own grey | `--line-rule` | #7c818a | #7a7f87 | #85796a | 3.56 / 3.73 / 3.51 on bg-card-tint (needs 3) |
| A divider on a neutral card | The line between bands where the card has no hue | `--line-rule` | #7c818a | #7a7f87 | #85796a | 3.56 / 3.73 / 3.51 on bg-card-tint (needs 3) |
| Importance bands | A rating group's rows by how many Profiles chose them (Competitor K8): `--tint-importance-1` to `-4`, steps of the blue (`--bg-primary`) | `--tint-importance-1` | `color-mix(in srgb, var(--bg-primary) 14%, transparent)` | as light | `color-mix(in srgb, var(--bg-primary) 12%, transparent)` |  |

## 5. Rails: the pages' and sections' bullets, tabs and arrows

The rail component owns all geometry (Design 2 s10). Outside a Capability colour the rail is the app's blue; on a Capability's pages every bullet, ring and arrow takes `--capability-color` at the same shares (dot 38%, bloom 28%, `bullet-rail.css`); a card's own rail takes the card's tone (Design 2 s6, rule 15).

| Part | Role | Token | Light | Dark | Sepia | Contrast |
|---|---|---|---|---|---|---|
| A bullet | Every bullet but the one the user is on (`--rail-dot`) | `--bg-rail-dot` | #adccff | #2f3338 | #d2c9bb |  |
| The active bullet | Where the user is (`--rail-dot-active`) | `--bg-primary` | #0b57d0 | #2563d8 | #3e5f7e | 6.39 / 5.45 / 6.68 under text-on-fill (needs 4.5) |
| Its bloom | The light ring round the active bullet (`--rail-bloom`) | `--bg-rail-bloom` | #d9dbde | #2f3338 | #e3d9cb |  |
| A bullet under the pointer | (`--rail-dot-hover`) | `--bg-rail-dot-hover` | #5995fe | #5696fe | #709dc8 |  |
| Its ring | The thinner ring under the pointer or focus (`--rail-hover-ring`) | `--bg-rail-hover-ring` | #d7e6fe | #043c8f | #d2c9bb |  |
| A page status shape | Done, started, to do on a page's bullet: 3:1 on the page (`--rail-status`) | `--bg-status-ink` | #367aef | #2563d8 | #5885ae |  |
| A page status under the pointer | (`--rail-status-hover`) | `--bg-status-ink-hover` | #0b57d0 | #5696fe | #416d95 |  |
| A rail name | The names beside the bullets at rest | `--text-subtle` | #5f6672 | #acafb5 | #75614e | 5.26 / 6.83 / 4.85 on bg-card-tint (needs 4.5) |
| The active name | The page or section the user is on, bold | `--text-strong` | #1d2431 | #d9dbdd | #3b2f25 | 15.57 / 13.29 / 10.98 on bg-page (needs 4.5) |
| A name under the pointer |  | `--text-primary` | #0b57d0 | #8ab4f8 | #3a5a78 | 5.80 / 6.03 / 5.17 on bg-card-tint, on bg-primary-tint (needs 4.5) |
| A missing page's bullet | A page that still lacks an answer | `--bg-danger-strong` | #c2162a | #b6322c | #a34a40 | 6.10 / 6.03 / 5.82 under text-on-fill (needs 4.5) |
| A card's rail tab | The tab in the layer's ground, edged in the layer's ink (Design 2 s8, Rail) | `--theme-line-accent` | hue 45% 34% | hue 40% 67.6% | hue 34% 34% |  |
| The rail's tooltip | The narrow labels of a dots-only rail (Interface 7) | `--tooltip-bg` | #1d2431 | #e6e8eb | #3b2f25 | 15.57 / 14.38 / 11.95 under tooltip-text (needs 4.5) |

## 6. Text: one sentence, one ink

**Every colour from its root chapter card** (owner, 2026-12-10: "The rail system, back arrow, Card's title, and i , should have card's colour tints"; "The titles in the cards and tiles should have a card's colour tint"; "All the colours should be related to their root chapter card!"). This rule governs every row of this guide inside a coloured part. Wherever a part is drawn in a hue of its own (`--strategy-theme-hue`, given on the part), everything in it draws in that hue: its dialogs, tiles and floating cards; its titles (dialog, column, card, section, tile), a card's written name and number, its Back arrow, rails and "i"; its labels, values, tile lines and links. Three things keep their own colours: the field boxes and the words typed or picked in them stay neutral (owner, 2026-12-10, "Neutral", s8); the meaning colours stay (a missing field's or a remove x's red, a met total's green, a Channel's green mark on the lines it made, and an Offering-made card's line in `--text-primary`, Design 2 s9, the made mark); and a completed card keeps its state's ink (s3). It is built once, in `src/styles/colors.css` ("A coloured card's words in its own hue"): inside a coloured part the neutral inks are named again in the hue. The strong, body, default, secondary, muted, subtle and title inks become the hue's deep ink `--theme-text-ink-deep` (`--card-ink`), which holds 4.5:1 on a title band's 24% tint as on the card; a link on a band takes it too. A label and a link elsewhere take the hue's text ink `--theme-text-ink`, so a label never looks like the words around it (walk row `label-owner`), in sepia on a band too. A part with no hue keeps the neutral inks. The walk checks every word and mark of every layer (`card-hue`, phone and laptop) and their contrast (`text-contrast`) in the three modes. The founder's, PSC register's and Trade mark's labels had taken the Legal Entity's teal wherever they stood; they now take their card's hue.

**One sentence, one ink** (owner, 2026-12-09, the Aesthetics dialog: mixed inks inside one label): every word of a label, an option or a title is drawn in ONE ink. The last word held to its "i" (`.info-note-glue`) and a bold or slanted word take their sentence's ink. The "i", a link and the muted line under an option are separate parts and keep their own. The rule's owner is Design 2 s2, "One sentence, one ink" (next to "Text holds its contrast where it is drawn"); the walk checks it (`one-ink-per-label`, `one-ink-per-label-page`).

**Text holds its contrast where it is drawn** (Design 2 s2, round 3): 4.5:1 on the ground the words are drawn on, the tints composed (3:1 for large words). On a title band a card's number takes the strong ink, a link `--text-primary-ink`, an "i" or a label in the card's hue `--theme-text-ink-deep`; in sepia muted words and neutral labels on a band take `--text-secondary`.

**Readable and easy on the eye** (owner, 2026-12-10 07:06 UTC+2, his pick "Soften light text, lift the faint ones" on the review of this guide against WCAG 2.2 AA: "The contrast should balance readability and keep the eye relaxed"): body and default text sit near 15:1 on the page, not near black on white (Material keeps body text near 15.8:1, m2.material.io "Dark theme" and "Text legibility"); faint text keeps about 5:1 on its ground, and lines and marks about 3.5:1, so neither passes by a hair. Light changed (rule | was | now): `--text-body` #111 (18.88) | #242424 (15.52); `--text-default` #111827 (17.74) | #1d2431 (15.57); `--text-faint` #6b7280 (4.83) | #666d7a (5.21); `--text-subtle` #666d7a (4.73) | #5f6672 (5.26); `--line-rule`, `--line-rule`, `--line-rule`, `--line-rule` #868b93 (3.11 on the neutral card) | #7c818a (3.56); `--theme-mark-ink` lightness 38% (3.16) | 35% (3.66). Dark (body 12 to 15:1 on a near-black page) and sepia (10 to 11:1) stay as they were.

| Part | Role | Token | Light | Dark | Sepia | Contrast |
|---|---|---|---|---|---|---|
| Body text | Prose: help texts, descriptions, the Handbook | `--text-body` | #242424 | #e3e5e8 | #3b2f25 | 13.60 / 10.08 / 9.30 on bg-hover (needs 4.5) |
| Default text | What the user types and chooses: a field's value, an option's words, a dropdown's options, a record | `--text-default` | #1d2431 | #e6e8eb | #3b2f25 | 15.57 / 15.03 / 10.98 on bg-page (needs 4.5) |
| Titles and captions | The page title and the header's name; on a part with no hue, column titles, section headings, tile, box and dialog titles (Design 2 s8, "Titles and captions"). In a coloured part they take its deep ink ("Every colour from its root chapter card", above) | `--title-ink` | #303339 | #c8cbce | #3b2f25 | 12.66 / 11.32 / 10.98 on bg-page (needs 4.5) |
| Strong text | The active rail name, a card's number on its title band, totals | `--text-strong` | #1d2431 | #d9dbdd | #3b2f25 | 15.57 / 13.29 / 10.98 on bg-page (needs 4.5) |
| Secondary text | An "i" panel's text, a muted label on a sepia band | `--text-secondary` | #3f4249 | #c8cbce | #5c5448 | 10.06 / 11.32 / 6.31 on bg-page (needs 4.5) |
| A label, neutral | The label of a field on a card with no hue (`--label-color`) | `--text-muted` | #52555c | #c8cbce | #5c5448 | 6.78 / 9.22 / 6.16 on bg-card-tint (needs 4.5) |
| A label in the card's hue | The label of a field on a coloured card (`--label-color`), an "i" panel's point heading | `--theme-text-ink` on `--theme-bg-ground` | hue 28% 34% | hue 28% 77.9% | hue 24% 31% | 5.39 / 8.10 / 6.14 on theme-bg-ground (needs 4.5) |
| A label on a title band | The deeper ink of the hue, where the 24% band would take the plain ink under 4.5:1 | `--theme-text-ink-deep` on `--theme-bg-ground` | hue 28% 30% | hue 28% 80.5% | hue 24% 28% | 6.48 / 8.55 / 7.05 on theme-bg-ground (needs 4.5) |
| A note under an option | A limit ("2 max"), a reason, the competitors a Differentiation came from: small and muted | `--text-muted` | #52555c | #c8cbce | #5c5448 | 6.78 / 9.22 / 6.16 on bg-card-tint (needs 4.5) |
| Subtle text | A rail name at rest, a header's secondary words, a calendar's weekday | `--text-subtle` | #5f6672 | #acafb5 | #75614e | 5.26 / 6.83 / 4.85 on bg-card-tint (needs 4.5) |
| Faint text | A placeholder, a disabled control's words, a link that cannot be followed | `--text-faint` | #666d7a | #acafb5 | #7a6653 | 5.21 / 8.39 / 4.61 on bg-page (needs 4.5) |
| Faint text on the neutral ground | The same on `--bg-card-tint` | `--text-subtle` | #5f6672 | #acafb5 | #75614e | 5.26 / 6.83 / 4.85 on bg-card-tint (needs 4.5) |
| A link | Every text link (Interface 5) | `--text-primary` on `--bg-page` | #0b57d0 | #8ab4f8 | #3a5a78 | 6.39 / 8.76 / 6.10 on bg-page (needs 4.5) |
| A link on a title band | (`--link-ink`) | `--text-primary-ink` | #023a94 | #adccff | #1a456b |  |
| A link on the Legal Entity's band |  | `--text-primary-ink` | #023a94 | #adccff | #1a456b |  |
| Words on a fill | White on the blue, red, green, navy or ink fills | `--text-on-fill` on `--bg-primary` | #ffffff | #ffffff | #ffffff | 6.39 / 5.45 / 6.68 on bg-primary (needs 4.5) |
| An error | A missing answer, an incomplete card's line in a tile's list, the remove x | `--text-danger` | #b00020 | #ff9b96 | #8d3837 | 6.66 / 7.43 / 6.30 on bg-card-tint (needs 4.5) |
| A warning | The header's warning, a Legal Entity's warning | `--text-warn` | #732406 | #f6bc9d | #6a2f05 | 10.10 / 7.63 / 7.45 on bg-help (needs 4.5) |
| Good news | A figure that holds (the Financials) | `--text-good` | #067e39 | #76c788 | #2a633a | 5.18 / 9.05 / 6.04 on bg-page (needs 4.5) |
| A note on its ground | The Business Plan's notes | `--text-note` | #5d3a04 | #dac99b | #494135 | 9.29 / 7.76 / 7.20 on bg-warn (needs 4.5) |
| Caution on its tint | A Strategy situation's caution | `--text-warn` | #732406 | #f6bc9d | #6a2f05 | 10.10 / 7.63 / 7.45 on bg-help (needs 4.5) |
| "Met" on its tint | A Legal Entity's met requirement | `--text-met-ink` | #025122 | #a6daaf | #144f27 | 8.44 / 8.03 / 6.91 on bg-met-tint (needs 4.5) |
| "Over" on its ground | A Legal Entity's figure over its limit | `--text-danger-alt` | #7f0917 | #fdb6ac | #75201a | 9.37 / 7.55 / 7.61 on bg-over (needs 4.5) |
| "Short" | A Legal Entity's figure short of its need | `--text-short-ink` | #732406 | #f6bc9d | #75201a |  |
| The logo's word | The header's TILES, the logo's midnight blue | `--text-navy` | #16181c | #e0ecfe | #494135 |  |
| A System's title | The interview header: its Capability's colour mixed into the ink by this weight | `--capability-title-weight` | 100% | 20% | 80% |  |
| A Capability or System row | Its colour taken toward black (light) or white (dark) by this weight, in every list of them | `--capability-list-ink-weight` | 85% | 35% | 85% |  |

## 7. Icons: symbols, header icons and marks

The rules are Interface 10 (s6 fills, s8 colour, s8.1 "a symbol takes its card's hue"); the icon in a button is 24px and drawn in its button's ink (`currentColor`).

| Part | Role | Token | Light | Dark | Sepia | Contrast |
|---|---|---|---|---|---|---|
| A symbol on a coloured card | A mask over the card's ink: the Capability's colour where the card has one (`--tile-colour`), else the hue in the mode's mark tone; its tints are that ink at 18% and 40% | `--theme-mark-ink` | hue 62% 35% | hue 62% 64% | hue 55% 36% | 3.66 / 3.97 / 3.59 on theme-bg-ground (needs 3) |
| A symbol's own line ink | The Channel line's teal (`--channel-marker`, written in `06-floating-card-links-and-rows.css`), an empty category's faint ink (`--symbol-line-ink`) | `--text-faint` | #666d7a | #acafb5 | #7a6653 | 5.21 / 8.39 / 4.61 on bg-page (needs 4.5) |
| A header's symbol | A System page's and the Capability description's picture in its file's colour; in dark inverted and turned back to its hue (`colors.css`) | `--capability-ink-weight` | 100% | 45% | 100% |  |
| A Calendar day's dot | Its entry's colour (a Capability's, an Organisation's on Your Calendar, the accent for notes and holidays) mixed as a capability mark, so the Foundation's navy reads in dark: 4.33 to 8.83 on the day's ground in dark, was 1.06 (needs 3; owner, 2026-12-17: "the bullets need to be fixed in the dark mode"; `organization-calendar.css`) | `--capability-ink-weight` | 100% | 45% | 100% |  |
| The icon in a button | The header tools, Export, the reading mode, the funnel, the calendar: the button's ink | `--text-default` | #1d2431 | #e6e8eb | #3b2f25 | 15.57 / 15.03 / 10.98 on bg-page (needs 4.5) |
| The "i" at rest | An outline and a letter in the accent, no fill (`--info-fill` is the ground it stands on) | `--text-primary` | #0b57d0 | #8ab4f8 | #3a5a78 | 5.80 / 6.03 / 5.17 on bg-card-tint, on bg-primary-tint (needs 4.5) |
| The "i" under the pointer | Filled with the accent, its letter white | `--bg-primary` | #0b57d0 | #2563d8 | #3e5f7e | 6.39 / 5.45 / 6.68 under text-on-fill (needs 4.5) |
| The "i" on a coloured card's band | Its outline and letter in the deeper ink of the hue (`--info-ink`) | `--theme-text-ink-deep` | hue 28% 30% | hue 28% 80.5% | hue 24% 28% | 6.12 / 7.74 / 6.80 on theme-bg-inner (needs 4.5) |
| A card kind's mark | The tile symbol of an Activity or Expense (`--bg-budget`), a Partner (`--bg-add`), a Provider or Registration (`--bg-info`), a Resource (`--line-faint`) | `--bg-budget` | #4f46e5 | #4f46e5 | #4f55ad |  |
| A striped action mark | The second colour of a striped or cross-hatched mark (`.tint-pattern-*`) | `--pattern-alt` | #1b1d21 | #eff0f1 | #262118 | 15.34 / 13.16 / 13.21 on bg-card-tint (needs 3) |
| The dropdown's chevron | A drawn picture in the default ink (`--select-chevron`) | `--text-default` | #1d2431 | #e6e8eb | #3b2f25 | 15.57 / 15.03 / 10.98 on bg-page (needs 4.5) |

## 8. Controls and their states

How each state reacts is Interface 4; the colours each state takes are these. Every control on a coloured card draws in that card's family (`--accent-ink`, `--accent-line`, `--accent-ground`: the label's ink, the line ink, the inner ground), outside one in the app's blue.

**A field box stays neutral on every card** (the owner, 2026-12-10 10:52 UTC+2, asked whether the field boxes on coloured cards should take the card's hue: "Neutral"). Every input, picker, text box and dropdown cell fills with `--cell-fill` and its own edges (`--cell-light` / `--cell-shade`), whatever the card's hue; only the card's ground, bands, labels and controls take the hue. A field is the user's own words, so it reads the same on every card.

| Part | Role | Token | Light | Dark | Sepia | Contrast |
|---|---|---|---|---|---|---|
| A field at rest | Recessed: the cell's fill, the inset shade top left and light bottom right, no stroke (Interface 4, R3) | `--cell-fill` | `#fdf9f5` | `var(--bg-surface)` | `var(--bg-surface)` |  |
| A field under the pointer | A 4px glow at 18% x 1.2 of `--glow-color`, the edge unchanged (R1) | `--line-primary` | #0b57d0 | #8ab4f8 | #3e5f7e | 6.39 / 8.76 / 5.66 on bg-page (needs 3) |
| A field with the focus | The primary edge and a 3px ring at 70% of `--glow-color` (R2) | `--line-primary` | #0b57d0 | #8ab4f8 | #3e5f7e | 6.39 / 8.76 / 5.66 on bg-page (needs 3) |
| A field that cannot change | Flat, its words faint | `--text-faint` | #666d7a | #acafb5 | #7a6653 | 5.21 / 8.39 / 4.61 on bg-page (needs 4.5) |
| A day turned off (the Taskbook's Opening Hours, 2026-12-21) | A weekday or public holiday not ticked: its name, date and hours in the page's own faint ink, kept where a hued card (the Workbook) writes its faint ink in its hue; `--neutral-text-faint` is `--text-faint` read on `:root` (colors.css) | `--text-faint` | #666d7a | #acafb5 | #7a6653 | 5.21 / 8.39 / 4.61 on bg-page (needs 4.5) |
| A tick box, unticked | The cell's fill, recessed (24px, `--tick-radius`) | `--cell-fill` | `#fdf9f5` | `var(--bg-surface)` | `var(--bg-surface)` |  |
| A tick box, ticked | Flat, filled with the choice fill (`--choice-fill`: the blue; in dark the lighter blue line), the check in `--choice-mark` (white; in dark the dark surface) | `--bg-primary` | #0b57d0 | #2563d8 | #3e5f7e | 6.39 / 5.45 / 6.68 under text-on-fill (needs 4.5) |
| A round, unchosen | The cell's fill, its edge in the muted ink so it holds 3:1 | `--text-muted` | #52555c | #c8cbce | #5c5448 | 6.78 / 9.22 / 6.16 on bg-card-tint (needs 4.5) |
| A round, chosen | The choice fill with the mark's dot in its centre | `--bg-primary` | #0b57d0 | #2563d8 | #3e5f7e | 6.39 / 5.45 / 6.68 under text-on-fill (needs 4.5) |
| A tick box or round, disabled | Flat, at 55% (`input:disabled`) | `--cell-fill` | `#fdf9f5` | `var(--bg-surface)` | `var(--bg-surface)` |  |
| A locked option | Once the limit is reached ("2 max"), or a subchannel is already served, the other options lock (`.business-foundation-tick-blocked`, `.radio-choice-option-locked`): the not-allowed cursor, the whole option at opacity 0.75 over the default ink; its floor is 3:1, not 4.5:1 (Design 2 s8, "Accessibility": "a locked option 3:1") | `--text-default` | #1d2431 | #e6e8eb | #3b2f25 | 15.57 / 15.03 / 10.98 on bg-page (needs 4.5) |
| A dropdown at rest | The cell's fill, the chevron, the default ink | `--cell-fill` | `#fdf9f5` | `var(--bg-surface)` | `var(--bg-surface)` |  |
| A dropdown's list | The surface, the box edge and the menu shadow | `--bg-surface` | #ffffff | #1a1d21 | #fbf5ea | 15.52 / 13.40 / 11.95 under text-body (needs 4.5) |
| A list option under the pointer or keys | 18% of `--glow-color` | `--line-primary` | #0b57d0 | #8ab4f8 | #3e5f7e | 6.39 / 8.76 / 5.66 on bg-page (needs 3) |
| The chosen option | Its words in `--glow-color`, 28% under the pointer | `--line-primary` | #0b57d0 | #8ab4f8 | #3e5f7e | 6.39 / 8.76 / 5.66 on bg-page (needs 3) |
| A dropdown's heading or empty line |  | `--text-muted` | #52555c | #c8cbce | #5c5448 | 6.78 / 9.22 / 6.16 on bg-card-tint (needs 4.5) |
| A disabled dropdown | Its words faint, its line the card line | `--text-faint` | #666d7a | #acafb5 | #7a6653 | 5.21 / 8.39 / 4.61 on bg-page (needs 4.5) |
| An outlined button | "+ Add", a header tool, a calendar chip: the family's ink and line on its ground; under the pointer the ground's hover step | `--accent-ink` | `var(--text-primary)` | as light | as light |  |
| A disabled outlined button | Faint words, the card line | `--text-faint` | #666d7a | #acafb5 | #7a6653 | 5.21 / 8.39 / 4.61 on bg-page (needs 4.5) |
| The "+" box | The card's darker tone (the "+" box tone, section 3) as its 2px stroke and "+", the ground showing; under the pointer the tone fills it (R4) | `--plus-fill-saturation` | `36%` | `42%` | `34%` |  |
| The remove x (box) | Red outline and x on the ground; under the pointer or focus filled red, the x in the ground (`--x-red`) | `--text-danger` | #b00020 | #ff9b96 | #8d3837 | 6.66 / 7.43 / 6.30 on bg-card-tint (needs 4.5) |
| The remove x, pressed |  | `--bg-danger-strong` | #c2162a | #b6322c | #a34a40 | 6.10 / 6.03 / 5.82 under text-on-fill (needs 4.5) |
| The in-cell x | The red x alone, a red glow under the pointer | `--text-danger` | #b00020 | #ff9b96 | #8d3837 | 6.66 / 7.43 / 6.30 on bg-card-tint (needs 4.5) |
| An arrow button | Outlined in the family's ink; under the pointer or pressed filled with it, the arrow in the ground | `--accent-ink` | `var(--text-primary)` | as light | as light |  |
| The colour picker | A user's own brand colour: content, never a token | `--bg-surface` | #ffffff | #1a1d21 | #fbf5ea | 15.52 / 13.40 / 11.95 under text-body (needs 4.5) |
| The focus outline | 2px round links, rails, buttons | `--focus-ring-ink` | `var(--line-primary)` | `rgba(255, 255, 255, 0.9)` | as light |  |

## 9. Every colour token

Written by `npm run docs:colours` from `tokens.ts` and the source files that name each token; "In section" is where this guide names it. A token no source file names is "never drawn" (section 10).

<!-- colours:tokens -->
| Token | Group | Light | Dark | Sepia | Files that name it | In section |
|---|---|---|---|---|---|---|
| `--text-add` | Text | #25984d | #76c788 | #578f63 | 1 |  |
| `--text-black` | Text | #000000 | #e6e8eb | #2c251c | 4 |  |
| `--text-body` | Text | #242424 | #e3e5e8 | #3b2f25 | 4 | 6 |
| `--text-button-hover` | Text | #0b57d0 | #e6e8eb | #3a5a78 | 1 |  |
| `--text-danger` | Text | #b00020 | #ff9b96 | #8d3837 | 10 | 6, 8 |
| `--text-danger-alt` | Text | #7f0917 | #fdb6ac | #75201a | 2 | 6 |
| `--text-danger-deep` | Text | #c2162a | #fdb6ac | #75201a | 2 |  |
| `--text-deep` | Text | #16181c | #e3e5e8 | #2c251c | 1 |  |
| `--text-default` | Text | #1d2431 | #e6e8eb | #3b2f25 | 62 | 6, 7, 8 |
| `--text-completed-ink` | Text | #3f4249 | #d9dbdd | #5c5448 | 9 | 3 |
| `--text-faint` | Text | #666d7a | #acafb5 | #7a6653 | 21 | 6, 7, 8 |
| `--text-good` | Text | #067e39 | #76c788 | #2a633a | 1 | 6 |
| `--text-met-ink` | Text | #025122 | #a6daaf | #144f27 | 1 | 6 |
| `--text-muted` | Text | #52555c | #c8cbce | #5c5448 | 48 | 3, 4, 6, 8 |
| `--text-navy` | Text | #16181c | #e0ecfe | #494135 | 2 | 6 |
| `--text-note` | Text | #5d3a04 | #dac99b | #494135 | 1 | 6 |
| `--text-on-fill` | Text | #ffffff | #ffffff | #ffffff | 15 | 4, 6 |
| `--text-primary` | Text | #0b57d0 | #8ab4f8 | #3a5a78 | 37 | 2, 4, 5, 6, 7 |
| `--text-primary-ink` | Text | #023a94 | #adccff | #1a456b | 2 | 6 |
| `--text-quiet` | Text | #9498a0 | #94999e | #85796a | 2 |  |
| `--text-secondary` | Text | #3f4249 | #c8cbce | #5c5448 | 18 | 6 |
| `--text-short-ink` | Text | #732406 | #f6bc9d | #75201a | 1 | 6 |
| `--text-soft` | Text | #303339 | #d9dbdd | #494135 | 3 |  |
| `--text-strong` | Text | #1d2431 | #d9dbdd | #3b2f25 | 17 | 5, 6 |
| `--text-subtle` | Text | #5f6672 | #acafb5 | #75614e | 28 | 5, 6 |
| `--text-totals-ok` | Text | #0f662f | #76c788 | #2a633a | 1 |  |
| `--text-warn` | Text | #732406 | #f6bc9d | #6a2f05 | 3 | 6 |
| `--bg-add` | Backgrounds | #25984d | #25984d | #578f63 | 1 | 7 |
| `--bg-add-tint` | Backgrounds | #eef8f0 | #2f3338 | #e3d9cb | 1 |  |
| `--bg-budget` | Backgrounds | #4f46e5 | #4f46e5 | #4f55ad | 2 | 2, 7 |
| `--bg-caution` | Backgrounds | #b13d10 | #a34d0f | #9a5328 | 1 |  |
| `--bg-chart` | Backgrounds | #eff0f1 | #2f3338 | #f8efe0 | 1 |  |
| `--bg-danger` | Backgrounds | #b00020 | #9e1616 | #8d3837 | 2 |  |
| `--bg-danger-deep` | Backgrounds | #c2162a | #b6322c | #75201a | 1 |  |
| `--bg-danger-pressed` | Backgrounds | #7f0917 | #b6322c | #75201a | 1 |  |
| `--bg-danger-strong` | Backgrounds | #c2162a | #b6322c | #a34a40 | 4 | 5, 8 |
| `--bg-danger-tint` | Backgrounds | #fef2f1 | #2f3338 | #e3d9cb | 3 |  |
| `--bg-danger-tint-alt` | Backgrounds | #ffebe9 | #3f4348 | #d2c9bb | 2 |  |
| `--bg-financial-good` | Backgrounds | #0ca30c | #019c03 | #50934c | 1 |  |
| `--bg-financial-in` | Backgrounds | #2a78d6 | #2a78d6 | #4b75ab | 1 |  |
| `--bg-financial-out` | Backgrounds | #eb6834 | #d25117 | #c6795d | 1 |  |
| `--bg-financial-risk` | Backgrounds | #d03b3b | #d03b3b | #ab5651 | 1 |  |
| `--bg-frost-60` | Backgrounds | rgba(255, 255, 255, 0.6) | rgba(26, 29, 33, 0.6) | rgba(251, 245, 234, 0.6) | 1 |  |
| `--bg-hairline` | Backgrounds | #e3e4e7 | #2f3338 | #e3d9cb | 1 |  |
| `--bg-help` | Backgrounds | #fdf9f5 | #2f3338 | #e3d9cb | 5 |  |
| `--bg-hover` | Backgrounds | #eff0f1 | #2f3338 | #e3d9cb | 14 | 3 |
| `--bg-list-hover` | Backgrounds | rgba(22, 24, 28, 0.06) | rgba(255, 255, 255, 0.06) | rgba(59, 47, 37, 0.06) | 3 |  |
| `--bg-info` | Backgrounds | #0b57d0 | #2563d8 | #416d95 | 1 | 7 |
| `--bg-met` | Backgrounds | #0f662f | #0f662f | #2a633a | 1 |  |
| `--bg-mark-preview` | Backgrounds | #ffffff | #f5f5f6 | #ffffff | 2 |  |
| `--bg-met-tint` | Backgrounds | #e6f5e8 | #2f3338 | #e3d9cb | 2 |  |
| `--bg-neutral` | Backgrounds | #f3f4f6 | #2f3338 | #e3d9cb | 2 |  |
| `--bg-over` | Backgrounds | #ffebe9 | #2f3338 | #e3d9cb | 2 |  |
| `--bg-overlay` | Backgrounds | rgba(0, 0, 0, 0.35) | rgba(0, 0, 0, 0.6) | rgba(33, 28, 20, 0.35) | 5 | 2 |
| `--bg-page` | Backgrounds | #ffffff | #121417 | #f4ebdd | 9 | 2, 6 |
| `--bg-panel` | Backgrounds | #fafafa | #212121 | #f1e4d4 | 13 | 2 |
| `--bg-card-tint` | The neutral card ground | #f3f4f6 | #23272c | #f3e8d8 | 8 | 1, 2, 6 |
| `--bg-primary` | The neutral card ground | #0b57d0 | #2563d8 | #3e5f7e | 22 | 2, 4, 5, 6, 7, 8 |
| `--bg-primary-a35` | The neutral card ground | rgba(11, 87, 208, 0.35) | rgba(37, 99, 216, 0.35) | rgba(62, 95, 126, 0.35) | 1 |  |
| `--bg-primary-hover` | The neutral card ground | #0b4cb6 | #337aef | #3a5a78 | 2 |  |
| `--bg-primary-hover-alt` | The neutral card ground | #023a94 | #337aef | #3a5a78 | 1 |  |
| `--bg-primary-selected` | The neutral card ground | #d7e6fe | #2f3338 | #e3d9cb | 4 |  |
| `--bg-primary-selected-hover` | The neutral card ground | #c8dcfd | #3f4348 | #d2c9bb | 2 |  |
| `--bg-primary-tint` | The neutral card ground | #f0f5ff | #2f3338 | #e3d9cb | 10 |  |
| `--bg-primary-tint-head` | The neutral card ground | #e8f1ff | #3f4348 | #e3d9cb | 1 |  |
| `--bg-primary-tint-hover` | The neutral card ground | #e8f1ff | #3f4348 | #d2c9bb | 3 |  |
| `--bg-quiet` | The neutral card ground | #9498a0 | #7a7f87 | #85796a | 1 |  |
| `--bg-rail-bloom` | The neutral card ground | #d9dbde | #2f3338 | #e3d9cb | 1 | 5 |
| `--bg-rail-dot` | The neutral card ground | #adccff | #2f3338 | #d2c9bb | 1 | 5 |
| `--bg-rail-dot-hover` | The neutral card ground | #5995fe | #5696fe | #709dc8 | 1 | 5 |
| `--bg-status-ink` | The neutral card ground | #367aef | #2563d8 | #5885ae | 3 | 5 |
| `--bg-status-ink-hover` | The neutral card ground | #0b57d0 | #5696fe | #416d95 | 1 | 5 |
| `--bg-rail-hover-ring` | The neutral card ground | #d7e6fe | #043c8f | #d2c9bb | 1 | 5 |
| `--bg-short-tint` | The neutral card ground | #fff2ee | #2f3338 | #e3d9cb | 1 |  |
| `--bg-strong` | The neutral card ground | #1d2431 | #3f4348 | #3b2f25 | 1 |  |
| `--tooltip-bg` | Tooltip | #1d2431 | #e6e8eb | #3b2f25 | 4 | 2, 5 |
| `--tooltip-text` | Tooltip | #ffffff | #16191c | #fbf5ea | 4 | 2 |
| `--tooltip-border` | Tooltip | #1d2431 | #ffffff | #3b2f25 | 4 | 2 |
| `--tooltip-shadow` | Tooltip | 0 4px 14px rgba(17, 24, 39, 0.28) | 0 6px 18px rgba(0, 0, 0, 0.7) | 0 4px 14px rgba(59, 47, 37, 0.32) | 3 |  |
| `--bg-surface` | Tooltip | #ffffff | #1a1d21 | #fbf5ea | 42 | 2, 8 |
| `--bg-table` | Tooltip | #d9dbde | #2f3338 | #d2c9bb | 1 |  |
| `--bg-table-head` | Tooltip | #eff0f1 | #3f4348 | #e3d9cb | 3 |  |
| `--bg-total` | Tooltip | #eff0f1 | #2f3338 | #f1e4d4 | 2 |  |
| `--bg-track` | Tooltip | #e3e4e7 | #2f3338 | #d2c9bb | 4 | 3 |
| `--bg-warn` | Tooltip | #fbf4ec | #2f3338 | #e3d9cb | 3 | 3 |
| `--line-add` | Lines | #25984d | #45b164 | #578f63 | 1 |  |
| `--line-card` | Lines | #c8cbcf | #52565b | #b9b0a2 | 16 | 3 |
| `--line-caution` | Lines | #b13d10 | #e07839 | #9a5328 | 1 |  |
| `--line-chart` | Lines | #fafafa | #212121 | #f8efe0 | 1 |  |
| `--line-danger` | Lines | #b00020 | #ef675b | #8d3837 | 6 |  |
| `--line-noted` | A field or card a note links to | #d15226 | #ee996a | #9a5328 | 1 | 3 |
| `--glow-noted` | Its soft outer glow | rgba(209, 82, 38, 0.4) | rgba(238, 153, 106, 0.28) | rgba(154, 83, 40, 0.4) | 1 | 3 |
| `--line-danger-alt` | Its tint | #7f0917 | #ff9b96 | #75201a | 1 |  |
| `--line-danger-strong` | Its tint | #c2162a | #ff9b96 | #a34a40 | 5 | 3 |
| `--line-capability-input` | Its tint | #7c818a | #65696f | #85796a | 1 |  |
| `--line-faint` | Its tint | #666d7a | #94999e | #7a6653 | 3 | 7 |
| `--line-financial-balance` | Its tint | #3f3f3c | #b6b6b5 | #5b4e40 | 1 |  |
| `--line-financial-grid` | Its tint | #e5e4e0 | #414140 | #dbcebe | 1 |  |
| `--line-good` | Its tint | #067e39 | #45b164 | #3f774d | 1 |  |
| `--line-grid` | Its tint | #d9dbde | #3f4348 | #d2c9bb | 13 |  |
| `--line-met` | Its tint | #0f662f | #76c788 | #2a633a | 2 |  |
| `--line-note` | Its tint | #e8c399 | #52565b | #d2c9bb | 1 |  |
| `--line-pace` | Its tint | #c8dcfd | #3f4348 | #d2c9bb | 1 |  |
| `--line-picker` | Its tint | #e3e4e7 | #3f4348 | #d2c9bb | 2 |  |
| `--line-primary` | Its tint | #0b57d0 | #8ab4f8 | #3e5f7e | 45 | 2, 8 |
| `--line-primary-a18` | Its tint | rgba(11, 87, 208, 0.18) | rgba(86, 150, 254, 0.18) | rgba(62, 95, 126, 0.18) | 1 |  |
| `--line-primary-a22` | Its tint | rgba(11, 87, 208, 0.22) | rgba(86, 150, 254, 0.22) | rgba(62, 95, 126, 0.22) | 1 |  |
| `--line-primary-soft` | Its tint | #85b1fc | #043c8f | #91b5d8 | 2 |  |
| `--line-quiet` | Its tint | #9498a0 | #7a7f87 | #85796a | 4 |  |
| `--line-retention` | Its tint | #f4e1cc | #3f4348 | #d2c9bb | 1 |  |
| `--line-rule` | Its tint | #7c818a | #7a7f87 | #85796a | 38 | 2, 3, 4, 6 |
| `--line-short` | Its tint | #b13d10 | #ef675b | #a34a40 | 2 |  |
| `--line-totals` | Its tint | #c8cbcf | #3f4348 | #b9b0a2 | 1 |  |
| `--line-warn` | Its tint | #e8c399 | #873d06 | #b9b0a2 | 1 |  |
| `--line-warning-units` | Its tint | #ffcdc9 | #3f4348 | #d2c9bb | 1 |  |
| `--shadow-12` | Shadows and their tints | rgba(0, 0, 0, 0.12) | rgba(0, 0, 0, 0.3) | rgba(38, 33, 24, 0.12) | 3 |  |
| `--shadow-18` | Shadows and their tints | rgba(0, 0, 0, 0.18) | rgba(0, 0, 0, 0.45) | rgba(38, 33, 24, 0.18) | 4 |  |
| `--shadow-ink-08` | Shadows and their tints | rgba(22, 24, 28, 0.08) | rgba(0, 0, 0, 0.2) | rgba(73, 65, 53, 0.08) | 2 |  |
| `--shadow-ink-12` | Shadows and their tints | rgba(22, 24, 28, 0.12) | rgba(0, 0, 0, 0.3) | rgba(73, 65, 53, 0.12) | 2 |  |
| `--shadow-ink-16` | Shadows and their tints | rgba(22, 24, 28, 0.16) | rgba(0, 0, 0, 0.4) | rgba(73, 65, 53, 0.16) | 3 | 2 |
| `--shadow-ink-18` | Shadows and their tints | rgba(22, 24, 28, 0.18) | rgba(0, 0, 0, 0.45) | rgba(73, 65, 53, 0.18) | 2 |  |
| `--pattern-alt` | The second colour of a striped / cross-hatched action mark | #1b1d21 | #eff0f1 | #262118 | 1 | 7 |
| `--theme-ground-weight` | A system ground -- a card, a tint inside it, a roadmap bar -- | 100% | 100% | 62% | 32 | 2 |
| `--theme-ground-paper` | A system ground -- a card, a tint inside it, a roadmap bar -- | #ffffff | #ffffff | #f4ebdd | 32 | 2 |
| `--capability-ink-weight` | A capability or system colour used as text or a thin line is | 100% | 45% | 100% | 3 | 2, 7 |
| `--capability-ink-base` | A capability or system colour used as text or a thin line is | #ffffff | #ffffff | #ffffff | 3 |  |
| `--capability-title-weight` | The same for a system's title | 100% | 20% | 80% | 4 | 2, 6 |
| `--capability-title-base` | The same for a system's title | #ffffff | var(--text-default) | var(--text-default) | 4 |  |
| `--capability-list-ink-weight` | A capability or system row's text, in every list of them | 85% | 35% | 85% | 1 | 2, 6 |
| `--capability-list-ink-base` | A capability or system row's text, in every list of them | #000000 | #ffffff | #000000 | 1 |  |
| `--title-ink` | Titles and captions that tire the eye least | #303339 | #c8cbce | #3b2f25 | 9 | 1, 6 |
| `--theme-text-bar-ink` | Card-tint family | hue 90% 20% | hue 45% 87% | hue 45% 21% | 1 |  |
| `--theme-text-ink` | Card-tint family | hue 28% 34% | hue 28% 77.9% | hue 24% 31% | 17 | 6 |
| `--theme-text-ink-deep` | Card-tint family | hue 28% 30% | hue 28% 80.5% | hue 24% 28% | 3 | 6, 7 |
| `--theme-bg-bar` | Card-tint family | hue 62% 84% | hue 28% 23.8% | hue 62% 84% | 2 | 2 |
| `--theme-bg-bar-hover` | Card-tint family | hue 62% 76% | hue 28% 28.2% | hue 62% 76% | 1 |  |
| `--theme-bg-bar-open` | Card-tint family | hue 62% 20% | hue 62% 20% | hue 40% 24% | 1 |  |
| `--theme-bg-ground` | Card-tint family | hue 62% 96% | hue 28% 17.2% | hue 62% 96% | 18 | 3, 6 |
| `--theme-bg-ground-alt` | Card-tint family | hue 62% 95% | hue 28% 17.8% | hue 62% 95% | 1 | 3 |
| `--theme-bg-hover` | Card-tint family | hue 62% 88% | hue 28% 21.6% | hue 62% 88% | 9 | 3 |
| `--theme-bg-ink` | Card-tint family | hue 28% 34% | hue 28% 34% | hue 24% 33% | 7 | 3, 4 |
| `--theme-bg-inner` | Card-tint family | hue 62% 92% | hue 28% 19.4% | hue 62% 92% | 24 | 2, 3 |
| `--theme-bg-wash` | Card-tint family | hue 62% 98% | hue 28% 16.1% | hue 62% 98% | 2 | 2, 3 |
| `--theme-line-accent` | Card-tint family | hue 45% 34% | hue 40% 67.6% | hue 34% 34% | 19 | 2, 5 |
| `--theme-line-accent-deeper` | Card-tint family | hue 45% 26% | hue 40% 72.4% | hue 34% 26% | 1 |  |
| `--theme-line-bar-open` | Card-tint family | hue 62% 20% | hue 40% 76% | hue 40% 24% | 1 |  |
| `--theme-line-edge` | Card-tint family | hue 24% 44% | hue 24% 61.6% | hue 20% 44% | 21 | 3 |
| `--theme-line-edge-soft` | Card-tint family | hue 24% 62% | hue 24% 50.8% | hue 20% 58% | **never drawn** |  |
| `--theme-line-ink` | Card-tint family | hue 28% 34% | hue 28% 67.6% | hue 24% 33% | 6 |  |
| `--theme-mark-ink` | Card-tint family | hue 62% 35% | hue 62% 64% | hue 55% 36% | 6 | 3, 6, 7 |
| `--theme-line-meter` | Card-tint family | hue 30% 84% | hue 18% 33.6% | hue 24% 78% | 1 |  |
| `--theme-line-result-edge` | Card-tint family | hue 40% 44% | hue 40% 61.6% | hue 30% 44% | 1 |  |
| `--theme-line-rule-light` | Card-tint family | hue 24% 42% | hue 14% 50% | hue 20% 40% | 1 |  |
<!-- /colours:tokens -->

## 10. Against the guide: what the app and the documents do differently

The census of the running app (`node tools/scripts/colours/census.mjs`, with the dev server up) opens every place, every page of every Foundation System, every master tile's dialog and the first card in it, in light, dark and sepia, and names each colour it reads by its token (`tools/scripts/colours/name.mjs`).

<!-- colours:census -->

Census of 2026-12-10, the example Lumen & Loom Studio, a 1366 x 900 window: 71 places, pages, dialogs and cards in each mode.

| Mode | Colours read | Named by a token or a documented tone | Not named (distinct) |
|---|---|---|---|
| light | 7127 | 7066 | 17 |
| dark | 7127 | 7014 | 31 |
| sepia | 7127 | 6892 | 32 |

### 10.1 Colours the app draws that no token names

Each is a mix the stylesheets work out (a share of a token over a ground) or a colour written outside the token source. Each should become a token or a documented tone of section 2 to 8.

| Mode | Kind | Colour (r, g, b @ alpha) | Seen | Parts | Where |
|---|---|---|---|---|---|
| light | ground | 205,220,243 | 26 | th; th.settings-number-column | Settings; Notes panel |
| light | line | 16,78,43 | 5 | span.status-shape.section-tile-list-shape | Capabilities |
| light | line | 137,82,18 | 5 | span.status-shape.section-tile-list-shape | Capabilities |
| light | ground | 18,26,43 | 4 | span.status-shape.section-tile-list-shape | Capabilities |
| light | line | 28,66,151 | 4 | span.status-shape.section-tile-list-shape | Capabilities |
| light | line | 155,67,23 | 3 | span.status-shape.section-tile-list-shape | Capabilities |
| light | line | 72,32,148 | 3 | span.status-shape.section-tile-list-shape | Capabilities |
| light | ground | 62,81,111@24 | 2 | h1.workspace-title.review-title | Settings; Notes panel |
| light | text | 17,24,39 | 1 | span.interview-header-system.interview-header-page-title-capitals | Capabilities |
| light | ground | 17,24,39 | 1 | div.interview-divider | Capabilities |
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
| dark | line | 54,115,77 | 5 | span.status-shape.section-tile-list-shape | Capabilities |
| dark | line | 175,118,52 | 5 | span.status-shape.section-tile-list-shape | Capabilities |
| dark | ground | 41,31,29 | 5 | button.section-tile.section-tile-category | Business System › Infrastructure & Capability › Resources; Business System › Infrastructure & Capability › Partners & Suppliers |
| dark | ground | 55,62,78 | 4 | span.status-shape.section-tile-list-shape | Capabilities |
| dark | line | 66,103,185 | 4 | span.status-shape.section-tile-list-shape | Capabilities |
| dark | line | 193,104,58 | 3 | span.status-shape.section-tile-list-shape | Capabilities |
| dark | line | 110,69,183 | 3 | span.status-shape.section-tile-list-shape | Capabilities |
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
| sepia | ground | 242,230,212 | 1 | button.section-tile | Capabilities |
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
| light | td | 36,36,36 "In person, the rate "; 82,85,92 "Checked 15/11/2026 o" | 4 | Settings; Notes panel |
| light | p in .delivery-pace | 29,36,49 "While one runs:"; 63,66,73 "Maya Chen 1.3 h a we" | 2 | Business System › Infrastructure & Capability › Capacity & Delivery |
| light | p.financial-total | 80,62,111 "Total Pre-operationa"; 29,36,49 ": £279" | 2 | Business System › Financials › Cost of each Offering |
| dark | td | 227,229,232 "In person, the rate "; 200,203,206 "Checked 15/11/2026 o" | 4 | Settings; Notes panel |
| dark | p in .delivery-pace | 217,219,221 "While one runs:"; 200,203,206 "Maya Chen 1.3 h a we" | 2 | Business System › Infrastructure & Capability › Capacity & Delivery |
| dark | p.financial-total | 194,183,214 "Total Pre-operationa"; 230,232,235 ": £279" | 2 | Business System › Financials › Cost of each Offering |
| sepia | td | 59,47,37 "In person, the rate "; 92,84,72 "Checked 15/11/2026 o" | 4 | Settings; Notes panel |
| sepia | p in .delivery-pace | 59,47,37 "While one runs:"; 92,84,72 "Maya Chen 1.3 h a we" | 2 | Business System › Infrastructure & Capability › Capacity & Delivery |
| sepia | p.financial-total | 74,60,98 "Total Pre-operationa"; 59,47,37 ": £279" | 2 | Business System › Financials › Cost of each Offering |

### 10.3 Words drawn dimmed

Words whose ink is faded by an opacity (a disabled control aside). A locked option at 75% is the documented locked state (section 8, Design 2 s8 "Accessibility", 3:1); anything else here breaks the guide.

| Mode | Part | Opacity | Example | Seen | Where |
|---|---|---|---|---|---|
| light | span.business-foundation-tick-label | 75% | Serving a large, growing | 50 | Identity System › Mission & Vision; Identity System › Values & Principles; Brand System › Aesthetics; and 3 more |
| dark | span.business-foundation-tick-label | 75% | Serving a large, growing | 50 | Identity System › Mission & Vision; Identity System › Values & Principles; Brand System › Aesthetics; and 3 more |
| sepia | span.business-foundation-tick-label | 75% | Serving a large, growing | 50 | Identity System › Mission & Vision; Identity System › Values & Principles; Brand System › Aesthetics; and 3 more |

<!-- /colours:census -->

### 10.4 Colours written outside the token source

`tokens.ts` says "no rule names a colour of its own", yet these declarations write a colour themselves (written by `npm run docs:colours`). The box and cell edges, the cell's fill and the caption ink are documented values (Design 2 s2) that live in `global.css` instead of the tokens; the Capability page's table colours, the Channel line's teal, the dark focus ring and the image caption's white and shade are not in any document but this one; the colour picker's spectrum is the picker itself.

<!-- colours:written -->
| Where | Colour | Declaration |
|---|---|---|
| `src/styles/cards/capability-edges.css:218` | rgba(255, 255, 255, 0.9) | `--focus-ring-ink: rgba(255, 255, 255, 0.9);` |
| `src/styles/conversation/02-dynamic-tables.css:1153` | #000, #fff | `background:linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, hsl(var(--colour-hue, 0` |
| `src/styles/conversation/02-dynamic-tables.css:1158` | #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00 | `background:linear-gradient(to right, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00);` |
| `src/styles/conversation/02-dynamic-tables.css:1166` | #fff | `border:2px solid #fff;` |
| `src/styles/conversation/02-dynamic-tables.css:1168` | #0006, #0006 | `box-shadow:0 0 0 1px #0006, inset 0 0 0 1px #0006;` |
| `src/styles/global.css:394` | #ffffff | `--floating-caption-ink: #ffffff;` |
| `src/styles/global.css:406` | rgba(255, 255, 255, 0.75) | `--box-light: rgba(255, 255, 255, 0.75);` |
| `src/styles/global.css:407` | rgba(0, 0, 0, 0.18) | `--box-shade: rgba(0, 0, 0, 0.18);` |
| `src/styles/global.css:410` | rgba(255, 255, 255, 0.5) | `--cell-light: rgba(255, 255, 255, 0.5);` |
| `src/styles/global.css:411` | rgba(0, 0, 0, 0.12) | `--cell-shade: rgba(0, 0, 0, 0.12);` |
| `src/styles/global.css:416` | #fdf9f5 | `--cell-fill: #fdf9f5;` |
| `src/styles/global.css:507` | rgba(255, 255, 255, 0.1) | `--box-light: rgba(255, 255, 255, 0.1);` |
| `src/styles/global.css:508` | rgba(0, 0, 0, 0.5) | `--box-shade: rgba(0, 0, 0, 0.5);` |
| `src/styles/global.css:509` | rgba(255, 255, 255, 0.07) | `--cell-light: rgba(255, 255, 255, 0.07);` |
| `src/styles/global.css:510` | rgba(0, 0, 0, 0.45) | `--cell-shade: rgba(0, 0, 0, 0.45);` |
| `src/styles/global.css:517` | rgba(255, 252, 244, 0.8) | `--box-light: rgba(255, 252, 244, 0.8);` |
| `src/styles/global.css:518` | rgba(60, 40, 20, 0.2) | `--box-shade: rgba(60, 40, 20, 0.2);` |
| `src/styles/global.css:519` | rgba(255, 252, 244, 0.55) | `--cell-light: rgba(255, 252, 244, 0.55);` |
| `src/styles/global.css:520` | rgba(60, 40, 20, 0.14) | `--cell-shade: rgba(60, 40, 20, 0.14);` |
| `src/styles/global.css:531` | rgba(255, 255, 255, 0.75) | `--box-light: rgba(255, 255, 255, 0.75);` |
| `src/styles/global.css:532` | rgba(0, 0, 0, 0.18) | `--box-shade: rgba(0, 0, 0, 0.18);` |
| `src/styles/global.css:533` | rgba(255, 255, 255, 0.5) | `--cell-light: rgba(255, 255, 255, 0.5);` |
| `src/styles/global.css:534` | rgba(0, 0, 0, 0.12) | `--cell-shade: rgba(0, 0, 0, 0.12);` |
| `src/styles/global.css:535` | #fdf9f5 | `--cell-fill: #fdf9f5;` |
| `src/styles/pages/capability-overview.css:592` | #fbf4ec | `--table-ground: #fbf4ec;` |
| `src/styles/pages/capability-overview.css:593` | #303339 | `--table-ink: #303339;` |
| `src/styles/pages/capability-overview.css:594` | rgba(48, 51, 57, 0.16) | `--table-line: rgba(48, 51, 57, 0.16);` |
| `src/styles/pages/capability-overview.css:595` | rgba(48, 51, 57, 0.05) | `--table-tint: rgba(48, 51, 57, 0.05);` |
| `src/styles/pages/capability-overview.css:596` | rgba(48, 51, 57, 0.1) | `--table-hover: rgba(48, 51, 57, 0.1);` |
| `src/styles/pages/capability-overview.css:600` | #1a1d21 | `--table-ground: #1a1d21;` |
| `src/styles/pages/capability-overview.css:601` | #d9dbdd | `--table-ink: #d9dbdd;` |
| `src/styles/pages/capability-overview.css:602` | rgba(217, 219, 221, 0.16) | `--table-line: rgba(217, 219, 221, 0.16);` |
| `src/styles/pages/capability-overview.css:603` | rgba(217, 219, 221, 0.045) | `--table-tint: rgba(217, 219, 221, 0.045);` |
| `src/styles/pages/capability-overview.css:604` | rgba(217, 219, 221, 0.1) | `--table-hover: rgba(217, 219, 221, 0.1);` |
| `src/styles/pages/capability-overview.css:608` | #f1e4d4 | `--table-ground: #f1e4d4;` |
| `src/styles/pages/capability-overview.css:609` | #3b2f25 | `--table-ink: #3b2f25;` |
| `src/styles/pages/capability-overview.css:610` | rgba(59, 47, 37, 0.18) | `--table-line: rgba(59, 47, 37, 0.18);` |
| `src/styles/pages/capability-overview.css:611` | rgba(59, 47, 37, 0.06) | `--table-tint: rgba(59, 47, 37, 0.06);` |
| `src/styles/pages/capability-overview.css:612` | rgba(59, 47, 37, 0.11) | `--table-hover: rgba(59, 47, 37, 0.11);` |
| `src/styles/section-tiles/06-floating-card-links-and-rows.css:249` | #0f662f | `--channel-marker: #0f662f;` |
| `src/styles/section-tiles/06-floating-card-links-and-rows.css:253` | #76c788 | `--channel-marker: #76c788;` |
| `src/styles/section-tiles/06-floating-card-links-and-rows.css:761` | #ffffff | `color: #ffffff;` |
| `src/styles/section-tiles/06-floating-card-links-and-rows.css:774` | rgba(0, 0, 0, 0.65) | `background: linear-gradient(to bottom, rgba(0, 0, 0, 0.65), transparent);` |
| `src/styles/section-tiles/06-floating-card-links-and-rows.css:784` | rgba(0, 0, 0, 0.6) | `text-shadow: 0 1px 3px rgba(0, 0, 0, 0.6);` |
<!-- /colours:written -->

The colour families of section 2 are data, not stylesheet colours: the Capability colours (`src/data/capabilities.ts`, with the fallback `#111827`), the work colours (`WorkColours.ts`) and the palette hues (`Palette.ts`).

### 10.5 Tokens drawn but measured in no pair

Each of these meets a ground somewhere, but `tokens.ts` has no pair that measures it, so `npm run tokens` cannot fail it (the walk's `text-contrast` rows still measure the words as drawn):

<!-- colours:unpaired -->
89 tokens: `--text-add`, `--text-black`, `--text-button-hover`, `--text-danger-deep`, `--text-deep`, `--text-navy`, `--text-primary-ink`, `--text-quiet`, `--text-short-ink`, `--text-soft`, `--text-totals-ok`, `--bg-add-tint`, `--bg-budget`, `--bg-chart`, `--bg-danger-deep`, `--bg-danger-pressed`, `--bg-danger-tint`, `--bg-danger-tint-alt`, `--bg-financial-good`, `--bg-financial-in`, `--bg-financial-out`, `--bg-financial-risk`, `--bg-frost-60`, `--bg-hairline`, `--bg-list-hover`, `--bg-mark-preview`, `--bg-neutral`, `--bg-overlay`, `--bg-panel`, `--bg-primary-a35`, `--bg-primary-hover`, `--bg-primary-hover-alt`, `--bg-primary-selected`, `--bg-primary-selected-hover`, `--bg-primary-tint-head`, `--bg-primary-tint-hover`, `--bg-quiet`, `--bg-rail-bloom`, `--bg-rail-dot`, `--bg-rail-dot-hover`, `--bg-status-ink`, `--bg-status-ink-hover`, `--bg-rail-hover-ring`, `--bg-short-tint`, `--tooltip-border`, `--bg-table`, `--bg-table-head`, `--bg-total`, `--bg-track`, `--line-card`, `--line-caution`, `--line-chart`, `--glow-noted`, `--line-danger-alt`, `--line-danger-strong`, `--line-financial-balance`, `--line-financial-grid`, `--line-grid`, `--line-met`, `--line-note`, `--line-pace`, `--line-picker`, `--line-primary-a18`, `--line-primary-a22`, `--line-primary-soft`, `--line-quiet`, `--line-retention`, `--line-short`, `--line-totals`, `--line-warn`, `--line-warning-units`, `--shadow-12`, `--shadow-18`, `--shadow-ink-08`, `--shadow-ink-12`, `--shadow-ink-16`, `--shadow-ink-18`, `--theme-ground-paper`, `--capability-ink-base`, `--capability-title-base`, `--capability-list-ink-base`, `--theme-bg-bar-open`, `--theme-bg-ink`, `--theme-line-accent`, `--theme-line-accent-deeper`, `--theme-line-bar-open`, `--theme-line-ink`, `--theme-line-meter`, `--theme-line-result-edge`.
<!-- /colours:unpaired -->

### 10.6 Where the documents and the code disagree

| Where | The document says | The code does |
|---|---|---|
| Design 2 s8, "A light line between two bands" | "30% of the card's ink in its light tone" | 70% (`--band-divider-weight`, owner 2026-12-03 11:06 UTC+2: "The divide lines should make some contrast so to be seen"), as `global.css` and the parts table say; the 30% sentence was not updated |
| Design 7, TIK (the tick box), "line corrected 2026-10-16" | "the drawn tick box has a 2px line in the text colour (the fill when ticked)" | no stroke: the cell's fill, recessed (`--cell-inset-recess`), ticked flat in `--choice-fill` (`global.css`, "ONE TICK BOX"; Interface 4, R3) |
| `tokens.ts`, header | "Every colour the stylesheets draw with is one of these tokens; no rule names a colour of its own" | 10.4 lists the declarations that do |
| Design 2 s2, `--floating-scrim` / `--floating-caption-ink` | one token, "per theme" | two owners: the light value `#ffffff` in `global.css`, the dark value `#cdd1d8` in `tokens.ts` |
| Design 2 s8, "Accessibility" ("Text 4.5:1 (a locked option 3:1)") and "Options" ("a limit ... locks the rest") | a locked option is the default ink at 75% opacity and holds 3:1 | as documented; but its colour is a fade, not a token, so no token pair measures it (10.3). The owner reported these options as dimmed in the dark Aesthetics dialog on 2026-12-09: the rule stands until he changes it |
| Design 2 s2, "One sentence, one ink" | every word of a label or option in one ink | fixed in PR 323 (an option's last word held to its "i" took the label's hue, "Warm & honest"); the census after it finds three lines where a label and its figure stand in two inks (10.2: a Settings rate and its check date, the Capacity pace, a Financials total): the owner's call whether a label and its figure count as one sentence |
| `tokens.ts`, `tintSteps` / Design 2 s8 | every band at a step of `tintSteps`, never a written number | the importance bands (`--tint-importance-1` to `-4`, 14 to 44%) and a completed card's title band (24% of `--text-muted`) write their shares in `global.css` and `title-band.css` |

## 11. The register: every part and the colours it draws with

**One register of colour per part** (owner, 2026-12-10 08:57 UTC+2: "register specific colours along the app / pages/ parts"). Sections 2 to 8 give each kind of part its role and token; this table gives every part of the app, one stylesheet each, the colour tokens it draws with. It is written from the stylesheets by `npm run docs:colours`, and `docs:check` fails when it differs from them, so a part that takes a new colour shows here in the same change. A part draws only tokens; a colour written in a stylesheet is in 10.4 and held by the styles baseline (`npm run lint:styles`), and every token is a ladder tone (s2.1).

<!-- colours:register -->
| Part (stylesheet) | Colour tokens it draws with |
|---|---|
| `cards/capability-edges.css` | `--line-primary`, `--theme-bg-ground`, `--theme-bg-inner`, `--theme-ground-paper`, `--theme-line-edge`, `--theme-text-ink` |
| `cards/card-folding.css` | `--text-muted`, `--text-subtle` |
| `cards/card-frame.css` | `--line-primary` |
| `cards/card-tile.css` | `--bg-add`, `--bg-budget`, `--bg-card-tint`, `--bg-danger-strong`, `--bg-info`, `--bg-page`, `--bg-surface`, `--line-danger-strong`, `--line-faint`, `--line-rule`, `--text-danger`, `--text-muted`, `--text-primary`, `--theme-bg-inner`, `--theme-ground-paper` |
| `cards/fold-head.css` | `--line-rule`, `--text-default`, `--text-subtle` |
| `cards/numbered-list.css` | `--line-primary` |
| `cards/section-band.css` | `--bg-primary`, `--line-rule`, `--text-on-fill` |
| `cards/sum-steps.css` | `--line-rule`, `--text-danger-deep`, `--text-secondary`, `--text-strong` |
| `cards/title-band.css` | `--bg-hover`, `--text-muted`, `--theme-bg-ground`, `--theme-bg-ink`, `--theme-bg-inner`, `--theme-ground-paper` |
| `colors.css` | `--text-body`, `--text-default`, `--text-faint`, `--text-muted`, `--text-secondary`, `--text-strong`, `--text-subtle`, `--theme-mark-ink`, `--theme-text-ink`, `--theme-text-ink-deep`, `--title-ink` |
| `controls/accent-button.css` | `--line-card`, `--text-faint` |
| `controls/add-button.css` | `--bg-surface`, `--text-default`, `--theme-line-edge` |
| `controls/amount-slider.css` | `--line-primary`, `--text-default`, `--text-muted` |
| `controls/back-button.css` | `--text-default`, `--text-primary`, `--theme-bg-ground`, `--theme-ground-paper`, `--title-ink` |
| `controls/cell-focus.css` | `--bg-card-tint`, `--bg-danger-strong`, `--line-danger-strong`, `--line-primary`, `--text-default`, `--theme-text-ink` |
| `controls/chip.css` | `--text-subtle` |
| `controls/choice-card.css` | `--bg-hover`, `--bg-primary-tint`, `--bg-surface`, `--line-primary`, `--line-primary-a22`, `--line-primary-soft`, `--shadow-ink-12`, `--shadow-ink-16`, `--text-default`, `--text-primary` |
| `controls/day-button.css` | `--text-default`, `--text-faint` |
| `controls/fold-arrow.css` | `--line-primary`, `--text-default` |
| `controls/menu-option.css` | `--text-muted` |
| `controls/nav-arrow.css` | `--bg-surface`, `--line-primary`, `--text-default` |
| `controls/option-picker.css` | `--bg-hover`, `--bg-surface`, `--line-card`, `--line-danger-strong`, `--line-primary`, `--line-rule`, `--text-completed-ink`, `--text-default`, `--text-faint`, `--text-muted`, `--text-primary` |
| `controls/period-cell.css` | `--text-muted` |
| `controls/radio-choice.css` | `--line-primary`, `--line-rule`, `--text-default`, `--text-muted` |
| `controls/remove-button.css` | `--bg-danger-strong`, `--bg-surface`, `--line-card`, `--line-danger-strong`, `--line-primary`, `--text-danger`, `--text-default`, `--text-faint`, `--text-on-fill` |
| `controls/search.css` | `--bg-overlay`, `--bg-primary-tint`, `--text-default`, `--text-muted`, `--text-primary`, `--text-subtle`, `--theme-text-ink` |
| `controls/status-shape.css` | `--bg-status-ink` |
| `controls/suggestion-option.css` | `--bg-list-hover`, `--bg-surface`, `--text-default`, `--text-subtle` |
| `controls/tab-list.css` | `--bg-surface`, `--line-grid`, `--text-default`, `--text-muted` |
| `controls/text-field.css` | `--line-primary` |
| `controls/text-links.css` | `--text-completed-ink`, `--text-faint`, `--text-muted`, `--text-primary`, `--text-primary-ink`, `--text-secondary`, `--theme-text-ink-deep`, `--title-ink` |
| `controls/tick-cell.css` | `--line-card` |
| `controls/title-arrow.css` | `--bg-help`, `--bg-page`, `--line-primary`, `--text-strong`, `--theme-bg-inner`, `--theme-ground-paper`, `--theme-line-accent`, `--theme-line-edge`, `--theme-text-ink` |
| `controls/undo-toast.css` | `--bg-primary-tint`, `--bg-surface`, `--line-rule`, `--text-default`, `--text-primary` |
| `conversation/01-interview.css` | `--bg-page`, `--bg-panel`, `--bg-primary`, `--bg-primary-hover`, `--bg-surface`, `--bg-track`, `--capability-ink-base`, `--capability-title-base`, `--line-primary`, `--line-rule`, `--text-default`, `--text-primary`, `--text-soft`, `--text-strong`, `--text-subtle` |
| `conversation/02-dynamic-tables.css` | `--bg-met-tint`, `--bg-over`, `--bg-primary`, `--bg-primary-a35`, `--bg-primary-selected`, `--bg-primary-selected-hover`, `--bg-primary-tint-hover`, `--bg-surface`, `--bg-table-head`, `--line-grid`, `--line-primary`, `--line-quiet`, `--line-totals`, `--text-danger`, `--text-default`, `--text-muted`, `--text-on-fill`, `--text-primary`, `--text-strong`, `--text-subtle`, `--text-totals-ok` |
| `conversation/03-profiles-and-export.css` | `--bg-danger-tint-alt`, `--bg-hover`, `--bg-primary`, `--bg-primary-tint-hover`, `--bg-surface`, `--bg-table-head`, `--line-danger`, `--line-grid`, `--line-picker`, `--line-primary`, `--line-primary-soft`, `--line-rule`, `--line-warning-units`, `--shadow-ink-08`, `--text-danger`, `--text-default`, `--text-secondary`, `--text-subtle` |
| `conversation/04-process-library.css` | `--bg-add-tint`, `--bg-hover`, `--bg-primary`, `--bg-primary-selected`, `--bg-primary-tint-head`, `--bg-surface`, `--line-add`, `--line-grid`, `--line-primary`, `--line-quiet`, `--text-add`, `--text-primary`, `--text-subtle` |
| `conversation/05-operations-log-roles.css` | `--bg-danger-pressed`, `--bg-danger-tint-alt`, `--bg-help`, `--bg-panel`, `--bg-surface`, `--bg-table`, `--bg-table-head`, `--line-danger-alt`, `--line-grid`, `--line-primary`, `--line-retention`, `--shadow-ink-08`, `--text-danger-alt`, `--text-deep`, `--text-on-fill`, `--text-secondary`, `--text-subtle` |
| `conversation/06-brand.css` | `--bg-danger-tint`, `--bg-mark-preview`, `--bg-primary`, `--bg-primary-tint`, `--bg-surface`, `--bg-total`, `--line-danger`, `--line-primary`, `--line-rule`, `--text-danger`, `--text-default`, `--text-faint`, `--text-muted`, `--text-strong`, `--theme-bg-ground`, `--theme-ground-paper` |
| `conversation/07-strategy.css` | `--bg-panel`, `--bg-surface`, `--line-card`, `--line-primary`, `--line-rule`, `--text-default`, `--text-faint`, `--text-muted`, `--text-strong`, `--title-ink` |
| `conversation/08-strategy-roadmap.css` | `--bg-panel`, `--bg-surface`, `--line-faint`, `--line-grid`, `--line-primary`, `--line-rule`, `--text-default`, `--text-muted` |
| `conversation/09-brand-style-cards.css` | `--bg-card-tint`, `--bg-help`, `--bg-panel`, `--bg-primary`, `--line-primary`, `--text-default`, `--text-on-fill`, `--text-subtle`, `--theme-bg-bar`, `--theme-bg-bar-hover`, `--theme-bg-bar-open`, `--theme-bg-ground`, `--theme-ground-paper`, `--theme-line-accent`, `--theme-line-bar-open`, `--theme-line-edge`, `--theme-text-bar-ink` |
| `conversation/10-remove-buttons.css` | `--bg-danger-strong`, `--bg-surface`, `--line-card`, `--line-danger-strong`, `--line-primary`, `--text-default`, `--text-faint`, `--text-on-fill`, `--theme-bg-ground`, `--theme-ground-paper`, `--theme-line-accent`, `--theme-line-accent-deeper` |
| `conversation/11-legal-entity.css` | `--bg-card-tint`, `--bg-caution`, `--bg-danger`, `--bg-met`, `--bg-met-tint`, `--bg-over`, `--bg-panel`, `--bg-short-tint`, `--bg-surface`, `--bg-warn`, `--line-card`, `--line-danger`, `--line-met`, `--line-rule`, `--line-short`, `--line-warn`, `--text-danger-alt`, `--text-default`, `--text-met-ink`, `--text-muted`, `--text-on-fill`, `--text-short-ink`, `--text-strong`, `--text-subtle`, `--text-warn` |
| `conversation/12-info-note.css` | `--bg-danger`, `--bg-danger-tint`, `--bg-primary`, `--bg-primary-tint`, `--bg-surface`, `--capability-title-base`, `--line-card`, `--line-danger`, `--line-primary`, `--line-rule`, `--text-danger`, `--text-default`, `--text-on-fill`, `--text-primary`, `--text-secondary`, `--theme-bg-inner`, `--theme-ground-paper`, `--theme-text-ink` |
| `conversation/13-business-foundation.css` | `--bg-card-tint`, `--bg-primary`, `--bg-surface`, `--line-card`, `--line-rule`, `--text-default`, `--text-muted`, `--text-on-fill`, `--text-primary`, `--text-subtle`, `--theme-bg-ground`, `--theme-bg-ink`, `--theme-bg-inner`, `--theme-ground-paper`, `--theme-line-accent`, `--theme-line-edge`, `--theme-line-ink`, `--theme-text-ink`, `--title-ink` |
| `conversation/14-business-customer-engagement-1.css` | `--line-rule`, `--text-default`, `--text-muted`, `--theme-bg-ground`, `--theme-bg-hover`, `--theme-bg-inner`, `--theme-bg-wash`, `--theme-ground-paper`, `--theme-line-edge`, `--theme-line-ink`, `--theme-text-ink` |
| `conversation/15-business-customer-engagement-2.css` | `--bg-panel`, `--text-default`, `--text-subtle`, `--theme-bg-hover`, `--theme-ground-paper`, `--theme-line-ink`, `--theme-text-ink` |
| `conversation/16-business-infrastructure.css` | `--bg-hover`, `--bg-track`, `--line-rule`, `--text-completed-ink`, `--text-default`, `--text-muted`, `--theme-bg-inner`, `--theme-ground-paper`, `--theme-line-edge` |
| `conversation/17-numeric-tables-and-amount-lists.css` | `--bg-chart`, `--bg-financial-good`, `--bg-financial-in`, `--bg-financial-out`, `--bg-financial-risk`, `--bg-hover`, `--bg-surface`, `--line-card`, `--line-chart`, `--line-financial-balance`, `--line-financial-grid`, `--line-good`, `--line-grid`, `--line-quiet`, `--line-rule`, `--shadow-12`, `--text-danger-deep`, `--text-default`, `--text-good`, `--text-muted`, `--text-secondary`, `--text-strong` |
| `conversation/18-strategy-metrics-and-side-labels.css` | `--text-primary`, `--theme-bg-ground`, `--theme-bg-wash`, `--theme-ground-paper`, `--theme-line-accent`, `--theme-line-edge`, `--theme-line-rule-light`, `--theme-text-ink-deep` |
| `conversation/19-strategy-situation-and-financial-notes.css` | `--bg-help`, `--line-caution`, `--text-muted`, `--text-warn` |
| `conversation/20-costs-summary-and-date-cell.css` | `--line-grid`, `--theme-bg-ground`, `--theme-ground-paper` |
| `global.css` | `--bg-list-hover`, `--bg-page`, `--bg-primary`, `--bg-primary-tint`, `--bg-surface`, `--line-primary`, `--line-rule`, `--pattern-alt`, `--shadow-ink-16`, `--text-body`, `--text-button-hover`, `--text-default`, `--text-faint`, `--text-muted`, `--text-on-fill`, `--text-primary`, `--text-quiet`, `--text-secondary`, `--text-subtle`, `--theme-bg-hover`, `--theme-bg-ink`, `--theme-bg-inner`, `--theme-ground-paper`, `--theme-line-accent`, `--theme-line-ink`, `--theme-mark-ink`, `--theme-text-ink`, `--tooltip-bg`, `--tooltip-border`, `--tooltip-text` |
| `pages/beta-questionnaire.css` | `--line-primary`, `--text-muted`, `--text-primary` |
| `pages/business-documents.css` | `--bg-mark-preview`, `--bg-neutral`, `--bg-quiet`, `--bg-strong`, `--bg-surface`, `--bg-total`, `--bg-warn`, `--line-grid`, `--line-note`, `--line-quiet`, `--line-rule`, `--text-default`, `--text-faint`, `--text-muted`, `--text-navy`, `--text-note`, `--text-secondary`, `--text-strong` |
| `pages/capability-description.css` | `--bg-overlay`, `--bg-primary`, `--bg-surface`, `--capability-ink-base`, `--line-primary`, `--text-default`, `--text-primary`, `--text-soft`, `--text-subtle` |
| `pages/capability-generator.css` | `--bg-primary`, `--bg-primary-tint`, `--bg-surface`, `--line-capability-input`, `--line-primary`, `--line-rule`, `--text-default`, `--text-primary`, `--text-quiet`, `--text-secondary` |
| `pages/capability-overview.css` | `--bg-panel`, `--bg-primary-tint`, `--line-primary`, `--line-rule`, `--text-default`, `--text-muted`, `--text-primary`, `--text-secondary`, `--theme-bg-hover`, `--theme-bg-inner`, `--theme-ground-paper`, `--theme-line-accent`, `--theme-line-edge`, `--theme-mark-ink`, `--theme-text-ink` |
| `pages/channel-resource-table.css` | `--bg-panel`, `--text-default`, `--text-subtle`, `--theme-bg-hover`, `--theme-ground-paper`, `--theme-line-edge` |
| `pages/delivery.css` | `--bg-budget`, `--bg-danger-deep`, `--bg-hairline`, `--bg-hover`, `--line-pace`, `--text-muted`, `--text-primary`, `--text-secondary`, `--text-strong` |
| `pages/demand.css` | `--bg-frost-60`, `--bg-neutral`, `--text-default`, `--text-faint`, `--text-muted`, `--text-secondary`, `--theme-bg-ground-alt`, `--theme-bg-inner`, `--theme-ground-paper`, `--theme-line-meter`, `--theme-line-result-edge` |
| `pages/first-visit.css` | `--bg-help`, `--bg-overlay`, `--line-primary`, `--text-black`, `--text-body`, `--text-muted` |
| `pages/global-settings.css` | `--bg-page`, `--bg-primary`, `--bg-primary-selected-hover`, `--line-grid`, `--text-danger`, `--text-default`, `--text-muted`, `--text-subtle`, `--theme-bg-hover`, `--theme-bg-ink`, `--theme-ground-paper` |
| `pages/glossary.css` | `--bg-page`, `--bg-surface`, `--line-grid`, `--line-rule`, `--text-default`, `--text-muted`, `--text-primary`, `--theme-bg-ground`, `--theme-bg-ink`, `--theme-bg-inner`, `--theme-ground-paper`, `--theme-line-accent`, `--theme-text-ink` |
| `pages/landing.css` | `--bg-primary`, `--bg-primary-tint-hover`, `--bg-surface`, `--line-primary`, `--line-rule`, `--shadow-18`, `--shadow-ink-16`, `--text-black`, `--text-default`, `--text-faint`, `--text-muted`, `--text-primary` |
| `pages/library.css` | `--bg-page`, `--line-rule`, `--text-body`, `--text-muted`, `--theme-bg-ground`, `--theme-ground-paper`, `--theme-line-edge`, `--theme-text-ink` |
| `pages/review.css` | `--line-grid`, `--text-default`, `--text-muted`, `--text-subtle` |
| `pages/system-confirmation.css` | `--bg-danger-tint`, `--bg-overlay`, `--bg-primary`, `--bg-primary-hover`, `--bg-primary-tint`, `--bg-surface`, `--line-danger`, `--line-primary`, `--text-black`, `--text-danger`, `--text-on-fill`, `--text-primary`, `--text-secondary` |
| `pages/taskbook.css` | `--bg-surface`, `--line-grid`, `--line-rule`, `--text-danger`, `--text-default`, `--text-muted`, `--text-secondary`, `--theme-bg-hover`, `--theme-bg-inner`, `--theme-ground-paper`, `--theme-line-accent`, `--theme-mark-ink` |
| `section-tiles/01-tiles-and-dialog.css` | `--bg-overlay`, `--bg-surface`, `--line-rule`, `--text-default`, `--text-faint`, `--text-muted`, `--text-primary`, `--theme-bg-ground`, `--theme-bg-ink`, `--theme-bg-inner`, `--theme-ground-paper`, `--theme-line-accent`, `--theme-line-edge`, `--theme-mark-ink` |
| `section-tiles/02-open-cards-and-boxes.css` | `--bg-hover`, `--bg-track`, `--line-rule`, `--text-completed-ink`, `--text-default`, `--text-muted` |
| `section-tiles/03-opened-card.css` | `--text-muted`, `--title-ink` |
| `section-tiles/04-tile-slot-and-floating-card.css` | `--bg-hover`, `--bg-surface`, `--line-card`, `--shadow-12`, `--text-completed-ink`, `--text-default`, `--text-muted`, `--text-primary`, `--theme-bg-inner`, `--theme-ground-paper`, `--theme-line-accent`, `--theme-line-edge` |
| `section-tiles/05-card-statuses-and-completed.css` | `--bg-hover`, `--bg-track`, `--line-rule`, `--text-completed-ink`, `--text-default`, `--text-muted`, `--text-primary`, `--theme-line-accent` |
| `section-tiles/06-floating-card-links-and-rows.css` | `--bg-hover`, `--line-rule`, `--text-completed-ink`, `--text-default`, `--text-muted`, `--text-primary`, `--theme-bg-inner`, `--theme-ground-paper`, `--theme-line-edge`, `--theme-text-ink` |
| `section-tiles/07-floating-cards-and-page-layout.css` | `--bg-card-tint`, `--bg-hover`, `--bg-page`, `--line-card`, `--line-rule`, `--shadow-18`, `--text-completed-ink`, `--text-default`, `--text-on-fill`, `--text-strong`, `--theme-bg-ground`, `--theme-bg-inner`, `--theme-ground-paper`, `--theme-line-accent`, `--theme-line-edge`, `--title-ink` |
| `section-tiles/08-card-costs-and-payment-plans.css` | `--line-faint`, `--line-primary`, `--text-default`, `--text-muted` |
| `section-tiles/09-segment-frame-and-dialogs.css` | `--bg-hover`, `--line-card`, `--text-secondary`, `--theme-bg-ground`, `--theme-bg-hover`, `--theme-bg-inner`, `--theme-ground-paper`, `--theme-line-accent`, `--theme-line-edge`, `--theme-line-ink`, `--theme-text-ink` |
| `section-tiles/10-channel-and-strategy-cards.css` | `--bg-panel`, `--text-default`, `--text-secondary`, `--theme-bg-ground`, `--theme-bg-hover`, `--theme-bg-inner`, `--theme-ground-paper`, `--theme-line-edge`, `--theme-line-ink`, `--theme-text-ink` |
| `section-tiles/11-carousel-rail-and-strategic-period.css` | `--bg-surface`, `--line-primary`, `--shadow-18`, `--text-default`, `--text-primary`, `--text-strong`, `--theme-line-accent`, `--title-ink`, `--tooltip-bg`, `--tooltip-border`, `--tooltip-text` |
| `section-tiles/12-page-tabs-and-channel-card.css` | `--bg-surface`, `--line-danger`, `--line-met`, `--line-short`, `--text-default`, `--text-secondary`, `--text-strong`, `--theme-bg-inner`, `--theme-ground-paper`, `--theme-line-edge`, `--tooltip-bg`, `--tooltip-border`, `--tooltip-text` |
| `section-tiles/13-tall-dialogs-and-channel-card-rhythm.css` | `--line-primary`, `--text-muted`, `--text-primary` |
| `shell/app-header.css` | `--bg-primary-tint`, `--bg-surface`, `--line-rule`, `--text-default`, `--text-navy`, `--text-primary`, `--text-subtle`, `--text-warn` |
| `shell/bullet-rail.css` | `--bg-page`, `--bg-primary`, `--bg-rail-bloom`, `--bg-rail-dot`, `--bg-rail-dot-hover`, `--bg-rail-hover-ring`, `--bg-status-ink`, `--bg-status-ink-hover`, `--capability-title-base`, `--line-primary`, `--shadow-ink-12`, `--text-primary`, `--text-strong`, `--text-subtle` |
| `shell/focus-mode.css` | `--bg-list-hover`, `--bg-surface` |
| `shell/notepad.css` | `--bg-panel`, `--bg-surface`, `--bg-warn`, `--glow-noted`, `--line-noted`, `--line-primary`, `--line-rule`, `--shadow-ink-18`, `--text-default`, `--text-muted`, `--text-primary`, `--text-subtle`, `--theme-bg-ground`, `--theme-bg-ink`, `--theme-bg-inner`, `--theme-ground-paper`, `--title-ink` |
| `shell/organization-calendar.css` | `--bg-panel`, `--bg-primary`, `--bg-primary-selected`, `--bg-surface`, `--capability-ink-base`, `--capability-list-ink-base`, `--line-picker`, `--line-primary`, `--line-primary-a18`, `--line-rule`, `--shadow-ink-18`, `--text-black`, `--text-default`, `--text-faint`, `--text-on-fill`, `--text-primary`, `--text-primary-ink`, `--text-soft`, `--text-subtle` |
| `shell/tools-menu.css` | `--text-muted`, `--text-primary` |
| `shell/workspace.css` | `--bg-primary`, `--bg-primary-hover-alt`, `--bg-status-ink`, `--bg-surface`, `--capability-title-base`, `--line-card`, `--line-primary`, `--line-rule`, `--text-default`, `--text-on-fill`, `--text-primary`, `--text-strong`, `--text-subtle` |

**147 colour tokens** are drawn by 91 stylesheets. The most shared: `--text-default` (58), `--text-muted` (45), `--line-primary` (39), `--bg-surface` (39), `--line-rule` (35), `--text-primary` (34), `--theme-ground-paper` (31), `--text-subtle` (25).
<!-- /colours:register -->
