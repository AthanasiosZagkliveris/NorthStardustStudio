# 3. Layout assets: the numbers of each shared part

Status: **rules**, written 2026-11-11, generated. The section of the layout rulebook (`02-layout-rules.md`, section 19) on the assets, in a file of its own so the rulebook stays short to read. Everything between the markers is written from the asset contracts in `src/library` by `npm run docs:assets`; do not edit it by hand.

<!-- generated:assets (from src/library; do not edit; run npm run docs:assets) -->

Written from the asset contracts in `src/library`; the library runner (`npm run library`) measures the app against them in light, dark and sepia at 768, 1440 and 1920 px wide. A number here is the contract's, so it is the app's.

### Label arrow

One frameless triangle beside a label or a title that shows or hides what belongs to it. Outline at rest, filled under the pointer and the keyboard focus. Right while hidden, down while open.

- **Kind:** fold arrow. **Code:** `src/components/interview/fields/FoldArrow.tsx`. **Stylesheet:** `src/styles/controls/label-arrow.css`.
- **Parts:** button (the hit area); triangle (svg polygon, 2px line inside its edge).
- **States:** rest, hover, focus, closed, open.
- **Used in:** chapter titles of 3. Infrastructure & Capability; a founder's Responsibilities and Completed; a card's Links; the Initiatives of an Objective.
- **Custom properties it reads:** `--label-arrow-size`, `--label-arrow-hit`, `--strategy-theme-hue`, `--plus-fill-saturation`, `--plus-fill-lightness`.

| Variant | Where | Note |
|---|---|---|
| field-label (18px label) | field-label | inside a label, left of the words (a founder's Responsibilities, the Initiatives) |
| title-row (28px label) | title-row | after a chapter title and its i, at the title's size (--label-arrow-size: --font-h2) |

| Number | Value |
|---|---|
| glyphWidthEm | 0.611 |
| glyphHeightEm | 1 |
| openShiftEm | 0.1945 |
| lineWidthPx | 2 |
| minTargetPx | 24 |
| tolerancePx | 0.6 |

**Accessibility.** Keyboard focus is shown by the asset's own fill; no ring or outline. Name: Names what it shows or hides, and says which (Show/Hide ...). Contrast it must hold:
- the arrow's tint (the + box's colour) (page): at least 3:1.
- the arrow's tint (the + box's colour) (card): at least 3:1.

### Plus box

A square button with a drawn plus that adds a card or a row. A swap of two colours between rest and hover or focus (transparent with a stroke at rest, filled under the pointer). It never changes size.

- **Kind:** add button. **Code:** `a <button className="plus-box"> in SectionTiles.tsx, SectionView.tsx, SubTiles.tsx, BusinessCapabilityEditor.tsx`. **Stylesheet:** `src/styles/section-tiles.css`.
- **Parts:** button (the square, 2px stroke); two bars (::before, ::after) drawn from the middle of the box.
- **States:** rest, hover, focus, disabled.
- **Used in:** page tiles that take new cards (Operational, Production, Marketing, Utilities, Equipment ...); Offering's Capability: Resources, Activities, Partners & Suppliers; the Activity card's Add Performer (small).
- **Custom properties it reads:** `--plus-ground`, `--plus-fill`, `--plus-size`, `--plus-bar`, `--plus-fill-saturation`, `--plus-fill-lightness`, `--strategy-theme-hue`, `--theme-bg-inner`, `--focus-ring-ink`, `--card-padding`.

| Variant | Where | Note |
|---|---|---|
| tile | tile | 32px, bars 14px, at the lower right of a page tile, 12px from the edges (.plus-box.section-tile-plus) |
| small | inline | 32px (the x's size), bars 14px, beside a row (.plus-box.plus-box-small: the Activity card's Add Performer) |

| Number | Value |
|---|---|
| sizeTile | 32 |
| sizeSmall | 32 |
| barTile | 14 |
| barSmall | 14 |
| barThickness | 2 |
| strokeWidth | 2 |
| radius | 6 |
| insetTile | 12 |
| transitionMs | 150 |
| disabledOpacity | 0.5 |
| outlineWidth | 2 |
| outlineOffset | 2 |
| centreTolerancePx | 0.01 |
| tolerancePx | 0.5 |

**Accessibility.** Keyboard focus is shown by a ring or outline. Name: Add <Item> to <tile>. Contrast it must hold:
- the plus and the stroke (the darker tone) against the page the box stands on (page): at least 3:1.
- the plus and the stroke (the darker tone) against the card the box stands on (card): at least 3:1.
- under the pointer: the plus (the ground colour) against the fill (fill): at least 3:1.

### Info note

A round "i" after a label that opens a note, a 16px circle on every screen with a 24px press area. A swap of two colours under the pointer (the disc filled, the letter in the ground colour). It never changes size.

- **Kind:** round button. **Code:** `src/components/interview/fields/InfoNote.tsx`. **Stylesheet:** `src/styles/conversation.css` (also `src/styles/section-tiles.css`, `src/styles/cards/capability-edges.css`, `src/styles/global.css`).
- **Parts:** button (a 16px disc with a stroke); the letter i (bold, upright as U+24D8 ⓘ, 12px); an invisible 24px hit area (::after).
- **States:** rest, hover, focus, open.
- **Used in:** after the label of nearly every field and every section or column title; dialog headers and the box names over a floating card; a tick box's label (outside it).
- **Custom properties it reads:** `--info-gap`, `--info-disc`, `--info-letter`, `--line-primary`, `--text-primary`, `--bg-surface`, `--bg-primary`, `--text-on-fill`, `--theme-line-accent`, `--info-ink`, `--info-fill`, `--glow-color`, `--strategy-theme-hue`.

| Variant | Where | Note |
|---|---|---|
| plain | page | the base look: blue stroke and letter on a white disc, in a label outside any card of a hue |
| tinted | hue | inside a card or tile of a hue: stroke and letter in the card's tint (section-tiles.css) |
| page-3 | answer-columns business-capability | the page-3 card look: ground fill, 1.5px stroke, letter in --info-ink, a full swap on hover, focus and open (capability-edges.css) |

| Number | Value |
|---|---|
| disc | 16 |
| hitArea | 24 |
| gap | 6 |
| strokePlain | 1.5 |
| strokePage3 | 1.5 |
| fontSizeVar | 12 |
| fontWeight | 700 |
| centreTolerancePx | 0.6 |
| tolerancePx | 0.5 |

**Accessibility.** Keyboard focus is shown by a ring or outline. Name: <label>: what this means (aria-expanded, aria-haspopup=dialog). Contrast it must hold:
- the letter against the disc at rest (rest): at least 3:1.
- the letter against the disc under the pointer, the focus and while open (swapped): at least 3:1.

**Known findings** (measured, not changed; to decide):
- `tinted-rule-overridden`: The rule that gives an "i" the tint of its card (section-tiles.css, ":where(.section-tile-overlay, [style*=--strategy-theme-hue]) .info-note-button", about line 3869) has the same specificity as the base ".info-note-button" rule in conversation.css, which the app loads after it, so the base wins: an "i" in a card of a hue that has no page-3 rule is drawn in the page blue, at rest and under the pointer. Measured with the stylesheets in the order the interview page loads them. Not changed. To decide.

### Remove x

A 32px square with a drawn X that removes a card or a row. Red stroke and X at rest, filled red under the pointer and the focus. It never changes size.

- **Kind:** remove button. **Code:** `src/components/interview/cards/BusinessCardFields.tsx (RemoveButton) and the other cards that use .strategy-box-remove`. **Stylesheet:** `src/styles/controls/remove-button.css` (also `src/styles/section-tiles.css`, `src/styles/global.css`).
- **Parts:** button (the square, 2px stroke); two bars (::before, ::after) turned +45 and -45 degrees, drawn from the middle of the box.
- **States:** rest, hover, focus, disabled.
- **Used in:** every card's delete and every row's remove (performers, milestones, costs, partners ...); the older removes that share its look: profile cards, brand holder clear, legal entity field remove.
- **Custom properties it reads:** `--x-red`, `--x-ground`, `--bg-surface`, `--text-danger`, `--text-faint`, `--line-card`, `--radius-md`, `--focus-ring-ink`, `--line-primary`.

| Variant | Where | Note |
|---|---|---|
| cell | row | an x beside a row inside a card's cell (a performer, a milestone): .strategy-box-remove |
| card | card | a card's own delete, always at the card's top right on its title line, placed by CardHead (its actions) or CardTitleRow (the x last, at the line's right end), never by the card: .strategy-box-remove.card-remove / .card-title-remove |

| Number | Value |
|---|---|
| size | 32 |
| barLength | 14 |
| barThickness | 2 |
| strokeWidth | 2 |
| radius | 6 |
| disabledStrokeWidth | 1 |
| outlineWidth | 2 |
| outlineOffset | 2 |
| centreTolerancePx | 0.01 |
| tolerancePx | 0.5 |

**Accessibility.** Keyboard focus is shown by a ring or outline. Name: Remove <what> (aria-label and title). Contrast it must hold:
- the red stroke and X against the ground behind the box (page): at least 3:1.
- the red stroke and X against the ground behind the box (card): at least 3:1.
- under the pointer: the X (the ground colour) against the red fill (fill): at least 3:1.

### Cell remove x

A frameless X inside a cell, at its right end, that removes what the cell holds (an action line of a stage, a linked action of an expense). It grows 20% with a soft red glow under the pointer and the focus.

- **Kind:** remove button. **Code:** `src/components/controls/CellRemoveButton.tsx`. **Stylesheet:** `src/styles/controls/remove-button.css` (also `src/styles/global.css`, `src/styles/components.generated.css`).
- **Parts:** button (the 24px target, no frame); two bars (::before, ::after) turned +45 and -45 degrees, drawn from the middle.
- **States:** rest, hover, focus, disabled.
- **Used in:** the action lines of a channel's journey stages and the linked actions (#12, #14 ...) of a channel's expense, on a subchannel's card (owner, 2026-11-14 12:38); never a card's or a row's own x: that is the framed Remove x.
- **Custom properties it reads:** `--size-cell-x`, `--x-red`, `--hover-lift`, `--chip-height`, `--text-faint`, `--focus-ring-ink`, `--line-primary`.

| Variant | Where | Note |
|---|---|---|
| action | row | inside an action line of a channel's journey stage, at its right end, centred on the line's first line |
| chip | row | inside a channel expense's linked-action chip (32px tall, --chip-height), at its right end |

| Number | Value |
|---|---|
| size | 24 |
| barLength | 14 |
| barThickness | 2 |
| strokeWidth | 0 |
| growth | 1.25 |
| outlineWidth | 2 |
| outlineOffset | 2 |
| tolerancePx | 0.5 |

**Accessibility.** Keyboard focus is shown by a ring or outline. Name: Unlink <what> from <where> (aria-label). Contrast it must hold:
- the red X against the chip's ground (card): at least 3:1.

### Rails

The Pages and Sections rails: a column of items, each a bullet and a label in one button. Rest, lit and hover looks. In a tab of the one rail geometry: bullets only (the name a tooltip) in the 53px tab, labels inline in the 388px named tab only where it fits beside the frame and every label is whole (layout rules section 10, "One rail for every layer").

- **Kind:** navigation rail. **Code:** `src/components/interview/rails/BulletRail.tsx`. **Stylesheet:** `src/styles/shell/bullet-rail.css` (also `src/styles/controls/status-shape.css`, `src/styles/global.css`).
- **Parts:** nav (the rail); list (18px between items); item button (label, 12px gap, bullet, 2px padding above and below); bullet (a plain dot, or a page status shape); label (a tooltip in the dots-only tab, inline, one 16px row, in the named tab).
- **States:** rest, hover, focus, open.
- **Used in:** the Pages rail (left) and the Sections rail (right) beside the interview card.
- **Custom properties it reads:** `--rail-dot`, `--rail-dot-active`, `--rail-bloom`, `--rail-dot-hover`, `--rail-hover-ring`, `--rail-status`, `--rail-status-hover`, `--text-subtle`, `--text-strong`, `--text-primary`, `--hover-bold`, `--bold-tracking`, `--line-primary`, `--tooltip-bg`, `--tooltip-text`, `--tooltip-border`.

| Variant | Where | Note |
|---|---|---|
| pages-left | left | the Pages rail: label then bullet. Page status shapes (not started, in progress, defined). One lit item |
| sections-right | right | the Sections rail: bullet then label. Plain bullets. One lit item |

| Number | Value |
|---|---|
| bullet | 12 |
| itemGap | 12 |
| itemPaddingY | 2 |
| listGap | 18 |
| activeScale | 1.45 |
| hoverScale | 1.3 |
| activeRing | 4 |
| hoverRing | 3 |
| outlineWidth | 2 |
| outlineOffset | 4 |
| wideFrom | 1700 |
| tooltipOffset | 24 |
| minTargetPx | 24 |
| underlineOffsetEm | 0.2 |
| tolerancePx | 0.5 |

**Accessibility.** Keyboard focus is shown by a ring or outline. Name: The label (with the status word on the Pages rail). The lit item carries aria-current. Contrast it must hold:
- a page status shape (its ink) against the page (status): at least 3:1.
- the label against the page, where labels stand inline (from 1700px) (label): at least 4.5:1.
- the label under the pointer (the link colour) against the page (hover): at least 4.5:1.
- the tooltip text against the tooltip block (tooltip): at least 4.5:1.

### Back button

The way back out of a dialog or card: a left-pointing triangle and the word Back. Plain at rest. The card's tint, thickened, under the pointer and the focus.

- **Kind:** navigation button. **Code:** `src/components/interview/tiles/SectionTiles.tsx (the dialog foot's .section-tile-back, the rail tab's .carousel-rail-back`. **Stylesheet:** `src/styles/section-tiles.css` (also `src/styles/controls/label-arrow.css`, `src/styles/global.css`).
- **Parts:** button; back-arrow (a solid left-pointing triangle, 0.8em high); the word Back (capitals in the rail form).
- **States:** rest, hover, focus.
- **Used in:** the foot of every section dialog; the rail tab beside a dialog's card.
- **Custom properties it reads:** `--text-default`, `--text-primary`, `--hover-bold`, `--bold-tracking`, `--rest-tracking`, `--font-body`, `--focus-ring-ink`, `--theme-line-accent`, `--plus-fill-saturation`, `--plus-fill-lightness`, `--tab-ink`, `--tab-edge`, `--gap-6`, `--gap-12`.

| Variant | Where | Note |
|---|---|---|
| foot | dialog foot | < Back at the foot of a dialog: .section-tile-back |
| rail | rail tab | the way back in the rail's tab: .carousel-rail-back, capitals, built like a rail item |

| Number | Value |
|---|---|
| arrowHeightEm | 0.8 |
| arrowRatio | 0.7857 |
| footGap | 6 |
| footPaddingY | 6 |
| railGap | 12 |
| railPaddingY | 2 |
| railArrowBox | 12 |
| railArrowGrow | 1.2 |
| outlineWidth | 2 |
| outlineOffset | 2 |
| minTargetPx | 24 |
| tolerancePx | 0.6 |

**Accessibility.** Keyboard focus is shown by a ring or outline. Name: Back (the word, or aria-label and title Back in the rail form). Contrast it must hold:
- the word and arrow at rest against the ground they stand on (rest): at least 4.5:1.
- the word and arrow under the pointer and the focus against the ground (hover): at least 4.5:1.

### Fold arrow

The standard 36px fold arrow: an outlined triangle, right while folded and down while open, filled under the pointer and the keyboard focus (no ground, no ring under the pointer). A primary stroke on the button under the keyboard focus.

- **Kind:** fold arrow. **Code:** `src/components/interview/fields/FoldArrow.tsx`. **Stylesheet:** `src/styles/controls/fold-arrow.css` (also `src/styles/cards/card-folding.css`).
- **Parts:** button (36px square, 1px stroke, transparent at rest); triangle (::before, an outlined mask from the button's middle, filled under the pointer).
- **States:** rest, hover, focus, open, closed.
- **Used in:** every folding card, group and section head; the Segment card's arrow column, the Relationship Type rows, the Customer Engagement reference rows.
- **Custom properties it reads:** `--text-default`, `--line-primary`, `--glow-color`, `--radius-md`.

| Variant | Where | Note |
|---|---|---|
| plain | any head | the arrow on its own. In a card head it also takes the body size and an invisible fallback glyph (card-folding.css) |

| Number | Value |
|---|---|
| size | 36 |
| triangleLong | 18 |
| triangleShort | 11 |
| strokeWidth | 1 |
| radius | 6 |
| centreTolerancePx | 0.01 |
| minTargetPx | 24 |
| tolerancePx | 0.5 |

**Accessibility.** Keyboard focus is shown by a ring or outline. Name: Minimise <what> / Maximise <what> (aria-label), with aria-expanded. Contrast it must hold:
- the triangle (the text colour) against the ground it stands on (page): at least 3:1.
- the triangle (the text colour) against the ground it stands on (card): at least 3:1.

### Dropdown

A drawn dropdown: a 44px trigger in one of the standard widths (or hugging its widest option) with a chevron, and a floating list of 43px options exactly as wide as the trigger.

- **Kind:** dropdown. **Code:** `src/components/interview/fields/OptionPicker.tsx`. **Stylesheet:** `src/styles/controls/option-picker.css` (also `src/styles/global.css`, `src/styles/conversation.css`).
- **Parts:** trigger (button.interview-input with the value, a hidden copy of every option, and a drawn chevron); list (role listbox, floating under the trigger); option (role option, the chosen one bold, aria-selected).
- **States:** rest, hover, focus, open, disabled.
- **Used in:** every choice of one value on the Foundation pages and in the cards; frequencies, statuses, types, currencies, countries (searchable); ONE OPTION IS A RECORD (owner, 2026-11-14 14:21): with a single option it shows that option read only (.option-picker-record, the read-only value's look, the field's height) and saves it. A second option makes it a dropdown again. An optional link keeps its dropdown (keepChoice), as does an option that does something (+ Add, Other...).
- **Custom properties it reads:** `--control-s`, `--control-m`, `--control-l`, `--control-square`, `--select-padding-left`, `--select-padding-right`, `--select-chevron`, `--select-chevron-inset`, `--bg-surface`, `--text-default`, `--text-faint`, `--line-card`, `--glow-color`, `--box-inset`.

| Variant | Where | Note |
|---|---|---|
| step-s | step s | short options (Yes / No): the trigger is --control-s wide |
| step-m | step m | a typical choice ("No tax at business level"): --control-m wide |
| step-l | step l | a long choice ("Private Company Limited by Shares"): --control-l wide |
| hug | hug | as wide as its widest option exactly, no wider (a side-label picker's allowed exception) |
| disabled | disabled | a disabled trigger: faint text, the card-line edge, not-allowed cursor |
| with-headings | grouped list | `headings`: a muted heading line (.option-picker-heading, role presentation) over each group's options, skipped by the keyboard. The Activity's Team (Founders, Staff, Partners, Suppliers). A hairline (--line-rule) over every group after the first, and a line that makes something ("+ New staff card", .option-picker-option-action) in the link colour, an action not a choice (owner, 2026-12-19 14:12 UTC+2) |

| Number | Value |
|---|---|
| height | 44 |
| stepS | 220 |
| stepM | 300 |
| stepL | 420 |
| chevronWidth | 12 |
| chevronHeight | 8 |
| fontSize | 18 |
| listGap | 6 |
| listPadding | 4 |
| listRadius | 8 |
| optionHeight | 43 |
| optionPaddingY | 8 |
| optionPaddingX | 10 |
| chosenWeight | 700 |
| minTargetPx | 24 |
| hugTolerancePx | 2 |
| tolerancePx | 0.6 |

**Accessibility.** Keyboard focus is shown by a ring or outline. Name: <label>: <value> (aria-label), aria-haspopup=listbox, aria-expanded. Contrast it must hold:
- the value against the trigger's ground (page): at least 4.5:1.
- the value against the trigger's ground (card): at least 4.5:1.
- an option against the list's surface (list): at least 4.5:1.

### Floating card

The one surface every floating card stands on: 494px wide, every kind (a founder's too), 8px corners, 12px padding and 12px between everything, a height that follows its contents, an inset light and shade edge and a drop shadow, in the tint of its tile and the colours of the reading mode.

- **Kind:** card base. **Code:** `src/components/interview/tiles/SectionTiles.tsx, the FloatingCards component`. **Stylesheet:** `src/styles/section-tiles.css` (also `src/styles/cards/capability-edges.css`, `src/styles/global.css`).
- **Parts:** host (a dialog over the page, which is neither darkened nor inert, placed by its tile); stack (one card, or a parent above its child); item (the box name, then the card); caption (the box name, with the box's "i"); body (the card: its ground, edge and shadow).
- **States:** rest, open.
- **Used in:** every floating card on the Foundation pages (Identity, Brand, Business, Strategy); the Resource, Activity, Partner, Provider, Founder, Legal Entity and Brand cards.
- **Custom properties it reads:** `--open-card-width`, `--radius-lg`, `--card-padding`, `--space-field`, `--space-label`, `--control-square`, `--card-label-col`, `--theme-bg-inner`, `--theme-ground-weight`, `--theme-ground-paper`, `--theme-line-edge`, `--theme-line-accent`, `--strategy-theme-hue`, `--shadow-18`, `--shadow-12`, `--box-inset`.

| Variant | Where | Note |
|---|---|---|
| card | kind card | every floating card, a founder's too: --open-card-width wide (owner, 2026-11-19) |

| Number | Value |
|---|---|
| cardWidth | 494 |
| radius | 8 |
| padding | 12 |
| gap | 12 |
| labelGap | 6 |
| cellHeight | 44 |
| labelColumn | 160 |
| windowMargin | 16 |
| tolerancePx | 0.6 |

**Sizes by screen class** (one custom property each; the same in every class until the owner sets them apart):

| Use | Property | Tablet | Laptop | Desktop |
|---|---|---|---|---|
| Card width (kind card) (at most the window less the window margin) | `--open-card-width` | 494px | 494px | 494px |
| Card corners | `--radius-lg` | 8px | 8px | 8px |
| Card padding, side, top and bottom | `--card-padding` | 12px | 12px | 12px |
| Gap between rows, and between the box name and the card | `--space-field` | 12px | 12px | 12px |
| Gap from a label to the control it names | `--space-label` | 6px | 6px | 6px |
| Height of a single-line control (a cell) | `--control-square` | 44px | 44px | 44px |
| Label column of a side-label row | `--card-label-col` | 160px | 160px | 160px |
| Window margin (a card is never closer to the window's edge) (written in the width rule as calc(100vw - 16px), not a custom property yet) | (none yet) | 16px | 16px | 16px |

**From top to bottom:**

1. **Box name**: A centred caption above the card, outside it: the name of the tile or box the card belongs to, with the box's "i" where the box has a note.
2. **Card top padding** (12px above, `--card-padding`): The card's own padding above its first row.
3. **Head row**: The order number inside the name cell (44px high), then the x (32px) 12px from the cell. Everything under the head starts and ends where the name cell does.
4. **Rows** (12px above, `--space-field`): One row per field, 12px apart: a side-label row (the label in the 160px column, then the control), a label above its control (6px), a tick row (the tick and its words on one line), an optional field (the tick, then a growing box under it), a tick list (one tick per line, 12px box to box).
5. **Groups** (12px above, `--space-field`): Two groups are divided by a rule, 12px either side of it.
6. **Completed row (Activity cards)** (12px above, `--space-field`): A divider line stands above the Completed tick, 12px either side of it, and the Links (Linked to) come last, after Completed (the owner, 2026-10-15).
7. **Card bottom padding** (12px above, `--card-padding`): The card's own padding under its last row. The height follows the contents.

**Accessibility.** Keyboard focus is shown by a ring or outline. Name: role dialog, aria-modal, aria-label (the box name). Contrast it must hold:
- the card's text against the card's ground (card): at least 4.5:1.
- a control's border and marks against the card's ground (card): at least 3:1.

**WCAG 2.2 criteria it must meet:**
- **1.4.3 Contrast (minimum).** Every text holds 4.5:1 on the card ground in light, dark and sepia.
- **1.4.11 Non-text contrast.** Every border, mark and ring that identifies a control holds 3:1 on the card ground.
- **2.4.7 Focus visible.** Every control shows its keyboard focus (a ring, or the asset's filled state).
- **2.5.8 Target size (minimum).** Every control is at least 24px, or has the spacing exception.
- **1.4.10 Reflow.** The card is never wider than the window less the window margin and its content wraps. The app works from 320px wide, the 400% zoom of Reflow (Design 2, section 4, owner, 2026-11-22).
- **4.1.2 Name, role, value.** The host is a dialog with aria-modal and a name. The focus returns to the control that opened it. Escape and a press outside close it.

### Rating Scale

A rating from 1 to 5: five radio rounds from low to high, the numbers 1 to 5 over them. Alone, the rounds fill the width under the question. In a group, the right half beside each row's words.

- **Kind:** choice control. **Code:** `src/components/controls/RatingScale.tsx, RatingScaleGroup.tsx, RatingScaleEnds.tsx`. **Stylesheet:** `src/styles/controls/rating-scale.css` (also `src/styles/controls/radio-choice.css`).
- **Parts:** the row's words, or a tick and its words (a group's row); the track: five radio rounds, spread evenly; the numbers 1 to 5, once per group, each over its round.
- **States:** rest, hover, focus, disabled.
- **Used in:** the Segment card: household income, gender mix, kind of area, online comfort (and the end user's), market growth, crowding (Questions 12); the Profile card: B1 and E1 to E3, the Emotional and Social needs (Questions 13); the Competitor card: K4 and K6 to K9, K8 and K9 banded (Questions 14).
- **Custom properties it reads:** `--space-label`, `--space-cell`, `--space-row`, `--font-small`, `--font-body`, `--gap-8`.

| Variant | Where | Note |
|---|---|---|
| vertical (14px label) | a single question: the rounds under it, across the whole width (the Segment's online comfort, market growth and crowding, the Competitor's K4) | RatingScale with its numbers: the track fills its place |
| horizontal (18px label) | a group: the words in the left half, the rounds in the right half (the Competitor's K7 to K9, the Profile's B1) | RatingScaleGroup: the numbers once, over the rounds' half |
| selectable (18px label) | a group whose rows are ticked first. The rounds show once a row is ticked (the Competitor's K6, the Profile's B1, E1 to E3 and the Needs) | RatingScaleGroup selectable: unticking a row clears its rating. A `foot` closes the group on its two columns (K6: the Other tick, then the numbered list in the words' column, each named row's rounds on its row) |
| chosen and disabled (18px label) | the chosen round, and a group that cannot be changed | the chosen round is the app's blue with a white bullet. A disabled group is drawn faint |

| Number | Value |
|---|---|
| round | 16 |
| groupRoundsShare | 0.5 |
| endsGap | 6 |
| columnGap | 12 |
| endsFontPx | 14 |
| rowFontPx | 18 |

**Accessibility.** Keyboard focus is shown by a ring or outline. Name: each row a radio group named by its words. Each round "1 of 5, [low word]" to "5 of 5, [high word]". Contrast it must hold:
- a round's --text-muted edge at rest against the band it stands on (rest): at least 3:1.
- the chosen round's fill against the band (rest): at least 3:1.
- the numbers and the row's words against the band (rest): at least 4.5:1.

### Calendar month

The month in view with its arrows, seven weekday names from the week's first day (Monday unless Sunday is chosen) and six weeks of days, the days of the months around faded. One day in the tab order, moved by the arrow keys, Home, End, Page Up and Page Down. A sideways swipe changes the month.

- **Kind:** calendar part. **Code:** `src/components/calendar/CalendarMonth.tsx`. **Stylesheet:** `src/styles/shell/organization-calendar.css`.
- **Parts:** month line (NavArrow, the month and year, NavArrow); weekday names (seven, from the week's first day); days (DayButton, 42: the month's own and the faded days around it, today ringed, the chosen one filled, up to three dots and a "+N").
- **States:** rest, hover, focus.
- **Used in:** an Organisation's Calendar; Your Calendar on the Organisations screen.
- **Custom properties it reads:** `--gap-4`, `--text-faint`, `--bg-primary`, `--bg-primary-selected`.

| Variant | Where | Note |
|---|---|---|
| organisation | .org-calendar-panel | an Organisation's Calendar: its dots in each card date's Capability colour |
| user | .org-calendar-panel (Your Calendar) | Your Calendar: each Organisation's dots in its own colour (organizationColor, Research 21 C7) |

| Number | Value |
|---|---|
| weeks | 6 |
| daysPerWeek | 7 |
| dotSize | 6 |
| dotsShown | 3 |
| swipeMinPx | 60 |
| swipeRatio | 2 |

**Accessibility.** Keyboard focus is shown by a ring or outline. Name: each day in full: "Thursday 10 December 2026, today, 2 entries" (or "nothing on it"). Contrast it must hold:
- a day's number against the panel (panel): at least 4.5:1.
- a faded day's number against the panel (panel): at least 3:1.

**WCAG 2.2 criteria it must meet:**
- **2.1.1 Keyboard.** one tab stop, the chosen day. The WAI-ARIA date grid's keys move it
- **2.5.1 Pointer Gestures.** the swipe has the month arrows beside it, single presses

### Calendar day list

The chosen day's date as its title, with the AddButton Today at the title's right end while another day or month is in view, then the day's entries (Calendar entry) in time order, or "Nothing on this date.", then "+ Add note" last.

- **Kind:** calendar part. **Code:** `src/components/calendar/CalendarDayList.tsx`. **Stylesheet:** `src/styles/shell/organization-calendar.css`.
- **Parts:** title (the date in the reader's format, Today at its right end); entries (Calendar entry, by time), or the empty line; "+ Add note" (AddButton), last.
- **States:** rest, open.
- **Used in:** an Organisation's Calendar; Your Calendar on the Organisations screen.
- **Custom properties it reads:** `--gap-8`, `--text-subtle`.

| Variant | Where | Note |
|---|---|---|
| day | .org-calendar-selected | under the month, on every Calendar |

| Number | Value |
|---|---|
| todayRightGapPx | 0 |
| tolerancePx | 1 |

**Accessibility.** Keyboard focus is shown by a ring or outline. Name: the buttons' own words: Today, + Add note. Contrast it must hold:
- the title and the empty line against the panel (panel): at least 4.5:1.

### Calendar entry

One entry of a day: closed, a row. Open, a card with 12px room on every side, its title line on a band of its colour at 24% from side to side. A CardTitleRow with its kind, its time and its name (a TextLink that opens and closes it in the day, one entry open at a time). Open, a card date shows its link (Open card: its card at the date's field, Open Settings for a key date kept there, Open page only for a date with no card), its Time (optional: a TickCell, the label beside the cell) and its own Notes. A dated note opens as the Notes' own card (NoteCard: its name on the title band, its x at the top right, its words, Link a field, Date and Time ticks), the same card the Notes panel shows. A 4px bar at its left in its colour.

- **Kind:** calendar part. **Code:** `src/components/calendar/CalendarEntry.tsx`. **Stylesheet:** `src/styles/shell/organization-calendar.css` (also `src/styles/cards/card-title-row.css`, `src/styles/controls/tick-cell.css`, `src/styles/shell/notepad.css`).
- **Parts:** title line (CardTitleRow: kind, time, name, an open note's x last); open part (the link to where the date is, an optional Time, Notes) for a card date. The Notes' card for a note.
- **States:** closed, open, hover, focus.
- **Used in:** every entry of a chosen day; an entry pressed in a period's list opens here, in its day.
- **Custom properties it reads:** `--capability-color`, `--line-rule`, `--card-padding`, `--space-field`.

| Variant | Where | Note |
|---|---|---|
| card-date | .org-calendar-task | a date a card holds: Open card, its optional Time and its own Notes |
| note | .org-calendar-day-note .notepad-note | a dated note, open: the Notes' own card (name, words, links, Date, Time, x) |

| Number | Value |
|---|---|
| barWidth | 4 |
| padding | 12 |
| titleBandPercent | 24 |
| removeRightGapPx | 0 |
| tolerancePx | 1 |

**Accessibility.** Keyboard focus is shown by a ring or outline. Name: the name, with aria-expanded. The x: Remove note. Contrast it must hold:
- the name (a text link) against the panel (panel): at least 4.5:1.
- the bar in its colour against the panel (panel): at least 3:1.

### Card frame

The box every card stands in. It owns the card's room, 12px inside its edge on every side, where nothing the card shows stands. The band its title row lies on, from the frame's top edge and from side to side, and its x, last on the title line, 12px from the frame's top right corner. A band that meets its edge, at its top or its foot, is rounded as the frame is, inside its 1px edge, so no colour shows past its round corners. CardShell is this frame with the Business pages' box classes. An open Calendar entry is one too.

- **Kind:** card. **Code:** `src/components/controls/CardFrame.tsx`. **Stylesheet:** `src/styles/cards/card-frame.css` (also `src/styles/cards/title-band.css`, `src/styles/cards/card-title-row.css`).
- **Parts:** frame (its edge and ground, the kind's); title row on its band (CardHead, or CardTitleRow for a card with no fold, number or name cell), the frame's first child; body (CardBody: fields, bands, lines, Notes).
- **States:** rest, open, closed.
- **Used in:** every card of every page (CardShell, the Activity card); an open Calendar entry.
- **Custom properties it reads:** `--card-padding`, `--card-frame-band`, `--radius-lg`, `--capability-color`, `--line-primary`, `--tint-step-title`.

| Variant | Where | Note |
|---|---|---|
| card-shell | .business-foundation-card | the Business, Brand, Strategy, Identity and Financial cards and section panels (CardShell) |
| legal | .legal-entity-card | the Legal Entity's requirement, expense and founder cards (CardShell legal) |
| activity | .business-capability-activity | an Activity's card on Infrastructure & Capability |
| calendar-entry | .org-calendar-task.org-calendar-task-open | an open Calendar entry: its CardTitleRow on the frame's band in its colour |

| Number | Value |
|---|---|
| room | 12 |
| xInset | 12 |
| titleBandPercent | 24 |
| tolerancePx | 1 |

**From top to bottom:**

1. **title band**: from the frame's top edge, from side to side, holding the title row 12px inside it
2. **body** (12px above, `--space-field`): the card's parts, 12px under the band
3. **foot** (12px above, `--card-padding`): the frame's room under the last part

**Accessibility.** Keyboard focus is shown by a ring or outline. Name: the card's name (its title row). The x: Remove <what>. Contrast it must hold:
- the title's words against its band (card): at least 4.5:1.

### Tick cell

An optional cell on one row: its tick (TickBox), its label beside the tick, and, while ticked, its cell beside the label, 8px apart. Unticked, no cell. Where the row has no room the cell wraps under the label. TimeTick is the Time of day: ticked, an empty time cell as wide as a date cell (--control-date) takes the focus. Unticked, the time is taken off. A note's Date and Time, a Calendar card date's Time.

- **Kind:** field part. **Code:** `src/components/controls/TickCell.tsx`. **Stylesheet:** `src/styles/controls/tick-cell.css`.
- **Parts:** tick; label; cell (while ticked: open; unticked: closed).
- **States:** closed, open, hover, focus.
- **Used in:** a note's Date and Time (Notes panel and a Calendar day); a Calendar card date's Time.
- **Custom properties it reads:** `--gap-8`, `--font-body`, `--control-date`, `--card-cell-height`.

| Variant | Where | Note |
|---|---|---|
| date | .notepad-note .notepad-date | a note's Date: ticked, today, the day to pick beside the label |
| time | .tick-cell .tick-cell-time | a Time of day, optional: a note's once it has a day, a Calendar card date's |

| Number | Value |
|---|---|
| gapPx | 8 |
| tolerancePx | 1 |

**Accessibility.** Keyboard focus is shown by a ring or outline. Name: the tick: its label's words. The cell: its own name (Note date, Note time, Time of <entry>). Contrast it must hold:
- the label against the card (panel): at least 4.5:1.

### Eye toggle

A square toggle with a drawn eye that switches a card on or off for the whole plan. Open eye on an outline box while the card is counted. Struck-through eye on a filled box while it is switched off.

- **Kind:** toggle button. **Code:** `src/components/controls/EyeButton.tsx`. **Stylesheet:** `src/styles/controls/add-button.css` (also `src/styles/section-tiles/09-segment-frame-and-dialogs.css`).
- **Parts:** button (the square, the "+" box's); svg: the eye's outline and its pupil; switched off: a strike from top left to bottom right, with a gap in the box's fill on each side.
- **States:** rest, hover, focus, open, closed, disabled.
- **Used in:** an Offering's card tile in its Segment's Offerings dialog; an Offering's card head, before its x.
- **Custom properties it reads:** `--plus-fill`, `--plus-ground`, `--size-box-button`.

| Variant | Where | Note |
|---|---|---|
| tile | tile | 32px, at the lower right of an Offering's card tile, 12px from the edges (.eye-box.section-tile-plus) |
| card | card head | 32px, at the right end of the name's column, before the x (.strategy-box-head > .eye-box) |

| Number | Value |
|---|---|
| size | 32 |
| icon | 24 |
| strokeWidth | 2 |
| strikeGap | 6 |
| insetTile | 12 |

**Accessibility.** Keyboard focus is shown by a ring or outline. Name: Include Offering <N>: <name> in the plan. Contrast it must hold:
- the eye and the stroke (the darker tone) against the card or tile it stands on (card): at least 3:1.
- switched off: the struck eye (the ground colour) against the fill (fill): at least 3:1.

<!-- /generated:assets -->
