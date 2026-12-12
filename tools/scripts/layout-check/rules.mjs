/*
    THE RULE TABLE (Research 20, section 4, step 2, 2026-12-03): every rule the layout check holds outside the probe's own rulebook (layout-probe.js), one row
    each. A row names:

      id     the rule's check id, cited by AI 9 (docs/11-ai/09-layout-rules.md, section 18, "The rule table") beside the rule it checks;
      rule   its words, as a finding names it (a row with `prefix` matches the words that start with them: "reacts on hover: tick box");
      doc    where the rule is written (AI 9 section and row, or another document);
      sizes  the screen sizes it runs at (SIZES below);
      on     what it runs on:
               "page"   every page of every Foundation System, at rest, as opened;
               "layer"  every layer the walker opens on those pages: each master tile's dialog, the first card or dialog in it, and every Roadmap;
               "place"  a place outside the System pages, once a size (the Capability pages, the Workbook, the Handbook, the Settings);
               "set"    every page of a size compared with the others (a fact each page gave);
               "desktop" a page of each example at the desktop widths and modes (run.mjs, runLayoutCheck, beside the probe);
      by     the measure (measures.mjs, run in the page) or the act (acts.mjs, or run.mjs for the desktop's) that finds it. Rows that share one measure run it once.

    The walker (walk.mjs) opens each size once, each page once and each layer once, and runs on it every row whose size and kind match. A rule written once is
    then checked everywhere it applies; a finding whose words no row names fails as "a finding names a row of the rule table", so nothing is checked unlisted.
*/

import * as measures from "./measures.mjs";
import * as acts from "./acts.mjs";

/** The screen sizes. The walk sizes are the Screens job's three (phone upright, sideways, laptop), the narrowest phone and a small laptop; the window sizes
 *  are for the page rules that read a whole page in one window (no layer is opened at them). */
export const SIZES = {
    "phone": { width: 412, height: 915, touch: true, tap: true },
    "phone-narrow": { width: 360, height: 780, touch: true },
    "sideways": { width: 915, height: 412, touch: true },
    "laptop": { width: 1440, height: 900 },
    "laptop-small": { width: 1280, height: 800 },
    "window-1920x950": { width: 1920, height: 950 },
    // (The owner's laptop as the app sees it (2551px at 125%): a dialog's tab shows its names there.)
    "window-2040x1110": { width: 2040, height: 1110 },
    "window-1536x730": { width: 1536, height: 730 },
    "window-1440x770": { width: 1440, height: 770 },
    "window-1366x640": { width: 1366, height: 640 },
    "window-1024x768": { width: 1024, height: 768 },
    "window-1870x1000": { width: 1870, height: 1000 },
    "window-1366x768": { width: 1366, height: 768 },
    // (A tablet, both ways (AI 9 s4, the touch and tablet rows): only the page rows that name them run there.)
    "tablet": { width: 1024, height: 768, touch: true },
    "tablet-sideways-1180": { width: 1180, height: 820, touch: true },
    "tablet-upright": { width: 768, height: 1024, touch: true }
};

// (The rhythm table's rows (tokens.ts `rhythm`, read by measureLayer from --rhythm-*) hold on every screen a layer opens on, tablets too.)
const RHYTHM_SIZES = ["phone", "sideways", "tablet-upright", "tablet", "laptop"];
const RHYTHM_DOC = "AI 9 s3, \"Card body\", the rhythm table";
const PHONES = ["phone-narrow", "phone", "sideways"];
const LANDSCAPE = ["window-1920x950", "window-1536x730", "window-1440x770", "window-1366x640", "window-1024x768"];
const LAPTOPS = ["laptop", "laptop-small"];
const PHONE_RHYTHM = "AI 9 s4, \"One rhythm on a phone, checked (2026-12-02)\"";
const SECTION_BAND = "AI 9 s4, \"One section band, one header on a phone (2026-12-03)\"";
const TINTS = "AI 9 s8, \"Every tint has a reason\"";
const LAPTOP_ROUND = "AI 9 s4, \"A Capability's Systems on a laptop\"; owner 2026-12-03 laptop round";
const FRAME = "AI 9 s3, \"The card frame\"; owner 2026-12-07 (\"Should not all the cards ... have specific (12px, etc) margins?\")";
const PHONE_RAIL = "AI 9 s4, \"The phone rail\"";
const SIDEWAYS = "AI 9 s4, \"A phone in landscape\" (Records 2 s5.14)";

export const RULES = [
    // ---- The parts, each drawn by its one component (owner, 2026-12-05: "define the modular parts from the existed ... components"). ----
    { id: "floated-card-grid", rule: "a floated card's cells stand on its grid at their steps", doc: "AI 9 s4, \"One grid in a floated card\"; owner 2026-12-09: \"Use the 158 | 80 | 160 grid in every floated card\"", sizes: ["tablet", "laptop", "window-2040x1110"], on: "layer", by: measures.measureFloatedCardGrid },
    { id: "cell-over-label", rule: "no cell covers a label or its \"i\"", doc: "AI 9 s4, \"One grid in a floated card\"; owner 2026-12-09: \"Why the cells are so long, and covers the i also?\"", sizes: ["tablet", "laptop", "window-2040x1110"], on: "layer", by: measures.measureFloatedCardGrid },
    { id: "date-cell-160", rule: "every date cell is the Date step (160px)", doc: "AI 9 s4, the closed set (Date); Library 2 VAR019; owner 2026-12-09: \"Is the date here 160?\"", sizes: ["tablet", "laptop", "window-2040x1110"], on: "layer", by: measures.measureFloatedCardGrid },
    { id: "title-band-owner", rule: "a layer's title band is drawn by its title part (DialogHeading, CardHead, the caption)", doc: "AI 9 s8, the tint hierarchy's Title band; s4, \"A card's title, its foot and its rows (round 13, second batch)\"", sizes: RHYTHM_SIZES, on: "layer", by: measures.measureTitleBandOwner },
    { id: "title-band-lookalike", rule: "nothing else in a layer is painted as a title band", doc: "AI 9 s8, the tint hierarchy's Title band", sizes: RHYTHM_SIZES, on: "layer", by: measures.measureTitleBandOwner },
    { id: "tile-owner", rule: "every tile is drawn by Tile", doc: "AI 9 s6, the shared components (Tile, TileGrid, AddButton tile); owner 2026-12-05: \"each kind owned by one component\"", sizes: RHYTHM_SIZES, on: "layer", by: measures.measureTileOwner },
    { id: "layer-no-side-scroll", rule: "a layer never scrolls sideways", doc: "AI 9 s4, the phone (nothing reaches past the screen's side); owner 2026-12-06, the Theme card slid sideways", sizes: RHYTHM_SIZES, on: "layer", by: measures.measureLayerSideScroll },
    { id: "card-frame-owner", rule: "every card is drawn in CardFrame", doc: FRAME, sizes: RHYTHM_SIZES, on: "layer", by: measures.measureCardFrame },
    { id: "card-frame-room", rule: "a card's content stands 12px inside its frame", doc: FRAME, sizes: RHYTHM_SIZES, on: "layer", by: measures.measureCardFrame },
    { id: "card-frame-x", rule: "a card's x stands at its top right, 12px in", doc: FRAME, sizes: RHYTHM_SIZES, on: "layer", by: measures.measureCardFrame },
    { id: "card-frame-band", rule: "a card's title band runs from side to side", doc: FRAME, sizes: RHYTHM_SIZES, on: "layer", by: measures.measureCardFrame },
    { id: "row-x-column", rule: "a row's + and x stand in the card's x column", doc: "AI 9 s8, the x column; owner 2026-12-06, a Funding Source's milestones", sizes: RHYTHM_SIZES, on: "layer", by: measures.measureRowXColumn },
    { id: "payment-plan-columns", rule: "a payment plan's number and dropdown stand on its percent and date columns", doc: "AI 9 s4, \"The cell-size round (2026-12-09)\"; AI 9 s4, the closed set; owner 2026-12-09: \"Align the cells, The no of instalments cell with the % below, and the instalment dropdown cell with the dates below\"", sizes: RHYTHM_SIZES, on: "layer", by: measures.measurePaymentPlanColumns },
    { id: "plan-same-as-payment-plan", rule: "every payment plan is drawn as the Payment Plan: its type on its label's row, its figures whole", doc: "AI 9 s11, \"The payment plan\" (owner, 2026-12-11, the Funding Schedule beside a cost's Payment Plan: \"Why are they different?\")", sizes: RHYTHM_SIZES, on: "layer", by: measures.measurePlanSameAsPaymentPlan },
    { id: "plan-total-under-percent", rule: "a payment plan's total stands under its % column", doc: "AI 9 s11, \"Payment plan rows\" (owner, 2026-12-09 18:35 UTC+2: \"at the total the number 100 should be under the % column\")", sizes: RHYTHM_SIZES, on: "layer", by: measures.measurePlanTotalUnderPercent },
    { id: "other-list-joined", rule: "an Other's list stands under its tick", doc: "AI 9 s4, \"The cell-size round (2026-12-09)\"; AI 9 s11, \"An Other written in is a numbered list\"; owner 2026-12-09: \"Then the list should not be separated from the Other\"", sizes: RHYTHM_SIZES, on: "layer", by: measures.measureOtherListJoined },
    { id: "founder-figures-beside", rule: "a founder's figures stand beside their labels, none covering another", doc: "AI 9 s4, \"The cell-size round (2026-12-09)\"; AI 9 s4, the closed set; round 9 (short fields label-left, cell-right); owner 2026-12-09: \"The capital cell could fit next to its label\"", sizes: RHYTHM_SIZES, on: "layer", by: measures.measureFounderFigures },
    { id: "expense-cells-phone", rule: "an expense's Cost and Frequency share their edges, one under the other", doc: "AI 9 s4, \"The cell-size round (2026-12-09)\"; AI 9 s4, the closed set (\"Column\": on a phone every picker its column); owner 2026-12-09: \"So many different cell sizes!!!\"", sizes: ["phone", "phone-narrow"], on: "layer", by: measures.measureExpenseCells },
    { id: "picker-chevron-inset", rule: "a dropdown's arrow stands 12px in from its edge", doc: "AI 9 s4, \"The cell-size round (2026-12-09)\"; AI 9 s3, the one margin (12px); owner 2026-12-09: \"on the drop down cells, check their arrows, how far are they from their edge. Is it 12 px?\"", sizes: RHYTHM_SIZES, on: "layer", by: measures.measurePickerChevrons },
    { id: "tick-box-owner", rule: "every tick box is drawn by TickBox", doc: "AI 9 s6, the shared components (TickBox); owner 2026-12-05: \"each kind owned by one component\"", sizes: RHYTHM_SIZES, on: "layer", by: measures.measureTickBoxOwner },
    { id: "cell-width-step", rule: "a number cell is one of the width steps or fills its column", doc: "AI 9 s4, the width steps (Library 2, VAR019); owner 2026-12-08: \"All the cells ... should have specific sizes according to their use and place\"", sizes: RHYTHM_SIZES, on: "layer", by: measures.measureCellWidths },
    { id: "cell-owner", rule: "every box to type in is drawn by its cell component", doc: "AI 9 s6, the shared components (TextField, TextBox, NumberCell, DateCellInput); owner 2026-12-05: \"each kind owned by one component\"", sizes: RHYTHM_SIZES, on: "layer", by: measures.measureCellOwner },
    { id: "expense-x-inside", rule: "an expense's x stands inside its card, the + in its column", doc: "AI 9 s11, \"A delete x of a block stands at its top right corner, 12px from both edges\"; owner, 2026-12-09, item 26", sizes: ["phone", "phone-narrow"], on: "layer", by: measures.measureExpenseXInside },
    { id: "stage-list-aligned", rule: "a journey stage's actions share one left edge, each cost beside its name", doc: "AI 9 s11, \"The Customer Relationship table\"; owner, 2026-12-09, item 27", sizes: ["phone", "phone-narrow"], on: "layer", by: measures.measureStageListAligned },
    { id: "card-cells-one-edge", rule: "a card's cells and plain values start at one left edge", doc: "AI 9 s11, \"A card's cells start at one left edge\"; owner, 2026-12-09, item 30", sizes: ["phone", "phone-narrow", "sideways", "laptop"], on: "layer", by: measures.measureCardCellsOneEdge },
    { id: "range-cells-aligned", rule: "a price's From cell starts where the Type list does, From and To one width", doc: "AI 9 s11, \"A card's cells start at one left edge\"; owner, 2026-12-09, item 6", sizes: ["phone", "phone-narrow", "sideways", "laptop", "window-1920x950"], on: "layer", by: measures.measureRangeCellsAligned },
    { id: "tile-plus-clear", rule: "nothing in a tile meets its +", doc: "AI 9 s9, \"Four listed items, beside the +\"; owner, 2026-12-09, items 12 and 22", sizes: ["phone", "sideways", "laptop", "window-1920x950"], on: "page", by: measures.measureTilePlusClear },
    { id: "tile-plus-clear-layer", rule: "nothing in a tile meets its +", doc: "AI 9 s9, \"Four listed items, beside the +\"; owner, 2026-12-09, items 12 and 22", sizes: ["phone", "sideways", "laptop", "window-1920x950"], on: "layer", by: measures.measureTilePlusClear },
    { id: "tile-list-clear", rule: "a tile's list stands under its title", doc: "AI 9 s6, the tile (title, then what it includes); nightly 2026-12-05: lists over titles at 1366x768", sizes: [...RHYTHM_SIZES, "window-1366x768"], on: "layer", by: measures.measureTileListClear },
    { id: "label-owner", rule: "every label in a layer is drawn by FieldLabel", doc: "AI 9 s6, the shared components (FieldLabel); owner 2026-12-05: \"each kind owned by one component\"", sizes: RHYTHM_SIZES, on: "layer", by: measures.measureLabelOwner },
    { id: "line-owner", rule: "every line in a layer is drawn by Line", doc: "AI 9 s8, \"Divider lines\"; owner 2026-12-05: \"each kind owned by one component\"", sizes: RHYTHM_SIZES, on: "layer", by: measures.measureLineOwner },
    { id: "field-band-owner", rule: "every field band in a layer is drawn by FieldBand", doc: "AI 9 s8, the tint hierarchy's Field band; owner 2026-12-05: \"each kind owned by one component\"", sizes: RHYTHM_SIZES, on: "layer", by: measures.measureFieldBandOwner },
    { id: "part-tints", rule: "every part is drawn in its card's ink at its kind's tint step", doc: "AI 9 s8, \"Every tint has a reason\"; owner 2026-12-05: \"apply the proper colour tint on each part of the tile or card\"", sizes: RHYTHM_SIZES, on: "layer", by: measures.measurePartTints },
    // ---- Every layer upright on his phone (was phone-rhythm.mjs, items 1 to 12). ----
    { id: "band-content-top", rule: "a band's content stands 12px under its top", doc: RHYTHM_DOC + "; " + PHONE_RHYTHM + ", item 1", sizes: RHYTHM_SIZES, on: "layer", by: measures.measureLayer },
    { id: "band-content-foot", rule: "a band's content stands 12px over its foot", doc: RHYTHM_DOC + "; " + PHONE_RHYTHM + ", item 1", sizes: RHYTHM_SIZES, on: "layer", by: measures.measureLayer },
    { id: "bands-meet", rule: "two bands meet on one line, no strip between them", doc: RHYTHM_DOC + "; " + PHONE_RHYTHM + ", item 2", sizes: RHYTHM_SIZES, on: "layer", by: measures.measureLayer },
    { id: "section-band-gap", rule: "a section band stands 12px under what is above it", doc: RHYTHM_DOC + "; " + PHONE_RHYTHM + ", item 3", sizes: RHYTHM_SIZES, on: "layer", by: measures.measureLayer },
    { id: "section-band-double", rule: "a section band keeps its double line over it", doc: RHYTHM_DOC + "; " + PHONE_RHYTHM + ", item 7", sizes: RHYTHM_SIZES, on: "layer", by: measures.measureLayer },
    { id: "title-after-back", rule: "a layer's title stands 12px after its Back", doc: PHONE_RHYTHM + ", item 8", sizes: ["phone"], on: "layer", by: measures.measureLayer },
    { id: "first-band-on-title", rule: "the first section band starts on the title band's foot", doc: RHYTHM_DOC + "; AI 9 s4, \"Cards on a phone (round 24)\"", sizes: RHYTHM_SIZES, on: "layer", by: measures.measureLayer },
    { id: "notes-own-band", rule: "Notes is its own band, in the other tint", doc: TINTS + "; owner 2026-12-01", sizes: RHYTHM_SIZES, on: "layer", by: measures.measureLayer },
    { id: "rail-arrows-in-card", rule: "an in-card rail's arrows at the card's sides, 12px in", doc: "AI 9 s10, a card's own rail", sizes: ["phone"], on: "layer", by: measures.measureLayer },
    { id: "payment-plan-rows", rule: "a payment plan's rows between the labels' and the dropdowns' edges", doc: "AI 9 s4, \"A phone's cards and dialogs after the desktop (round 10)\"", sizes: ["phone"], on: "layer", by: measures.measureLayer },
    { id: "layer-end", rule: "scrolled to its end, a layer's last line stands over the footer's band", doc: PHONE_RHYTHM + ", item 4", sizes: ["phone", "sideways"], on: "layer", by: measures.measureEnd },
    { id: "page-title-on-chapter-edge", rule: "a page's title starts on its first chapter card's edge", doc: "AI 9 s10, \"The page title stays in place\" (owner, 2026-12-09, round 3, his line down the Brand System's title and its first chapter card; under 1101px wide the title stands in the header, SectionTileGeometry TITLE_IN_HEADER_QUERY)", sizes: ["laptop", "window-2040x1110"], on: "page", by: measures.measurePageTitleOnChapterEdge },
    { id: "resources-tile-symbols", rule: "a Resources tile shows its symbols, never a list of its categories", doc: "AI 9 s9, \"Four listed items, beside the +\" (owner, 2026-12-09, round 3: the tile listed ten lines while a new card had no category)", sizes: ["phone", "sideways", "tablet", "laptop", "window-2040x1110"], on: "page", by: measures.measureResourcesTileSymbols },
    { id: "percent-clear-of-sign", rule: "a payment's percent holds 99.99 clear of its sign", doc: "AI 9 s4, the closed set: a percent XS (owner, 2026-12-09, round 3: \"the % input cell, should have enough space just for 4 digits ( and a decimal point)\")", sizes: ["phone", "sideways", "tablet", "laptop", "window-2040x1110"], on: "layer", by: measures.measurePercentClearOfSign },
    { id: "first-field-under-band", rule: "a floated card's first field starts 12px under its title band", doc: "AI 9 s3, \"Head to body: 12px\" (owner, 2026-12-09, round 3: \"The gaps between the band and the date\")", sizes: ["sideways", "tablet", "laptop"], on: "layer", by: measures.measureFirstFieldUnderBand },
    { id: "responsible-one-row", rule: "a Responsible row is one row, its picker beside its tick", doc: "AI 9 s8, \"The Responsible tick row is ONE ROW at every width\" (owner, 2026-12-09, round 3: \"Its cell next to its label\")", sizes: ["sideways", "tablet", "laptop"], on: "layer", by: measures.measureResponsibleOneRow },
    { id: "number-on-name-line", rule: "a card's number and its name stand on one line", doc: "AI 9 s5, \"The mid-line rule\" (owner, 2026-12-09, round 3: \"alignment problems between the order number and the name\")", sizes: ["phone", "sideways", "tablet", "laptop"], on: "layer", by: measures.measureNumberOnNameLine },
    { id: "name-middle", rule: "a card's name stands in the middle of its row", doc: "AI 9 s5, \"The mid-line rule\"; owner 2026-12-03", sizes: ["phone", "laptop"], on: "layer", by: measures.measureNameRows },
    { id: "double-before-section", rule: "the double line stands only before a Section band", doc: "AI 9 s8, the tint hierarchy; owner 2026-12-03", sizes: ["phone", "laptop"], on: "layer", by: measures.measureDoubleLines },
    { id: "section-double-every-screen", rule: "a Section band has the double line before it", doc: "AI 9 s8, the tint hierarchy; owner 2026-12-05", sizes: ["phone", "sideways", "laptop"], on: "layer", by: measures.measureDoubleLines },
    { id: "fields-meet", rule: "two fields meet on one line", doc: "AI 9 s8, the tint hierarchy; owner 2026-12-03", sizes: ["phone", "laptop"], on: "layer", by: measures.measureDoubleLines },
    { id: "dialog-header-one-style", rule: "a dialog's header is one style: every part the title's size, the part shown now bold, the parts before it links", doc: "AI 9 s8, \"The dialog header\"; owner 2026-12-09", sizes: ["sideways", "laptop", "tablet"], on: "layer", by: measures.measureDialogHeadAndRail },
    { id: "dialog-title-back", rule: "a dialog's Back is the arrow before its title, and its tab holds its arrows", doc: "AI 9 s8, \"The dialog header\", \"Carousel arrows\"; owner 2026-12-09", sizes: ["laptop", "laptop-small", "tablet"], on: "layer", by: measures.measureDialogHeadAndRail },
    { id: "strategy-head-name-under-label", rule: "a Theme's, a Goal's, an Objective's and a Metric's name cell stands under its kind's row, the tiles symbol 12px before the +", doc: "AI 9 s4, \"The Strategy cards (2026-12-09)\"; AI 9 s8, \"Nested Strategy cards\"; owner 2026-12-09 (the Goal: round 3; the Theme: its head marked)", sizes: ["phone", "sideways", "laptop"], on: "layer", by: measures.measureStrategyHeads },
    { id: "strategy-one-right-edge", rule: "a Strategy card's name cell, fields and nested cards end 12px before its x", doc: "AI 9 s4, \"The Strategy cards (2026-12-09)\"; AI 9 s8, \"Width and the content line\"; owner 2026-12-10 08:21 UTC+2 (\"Each cards content should not reach the x button!\")", sizes: ["sideways", "tablet-upright", "laptop", "window-2040x1110"], on: "layer", by: measures.measureStrategyRightEdge },
    { id: "strategy-tag-edge", rule: "a card's rail tag is edged on all four sides", doc: "AI 9 s4, \"The Strategy cards (2026-12-09)\"; AI 9 s10, \"Carousel arrows\" (the tag); owner 2026-12-09", sizes: ["sideways", "laptop"], on: "layer", by: measures.measureStrategyHeads },
    { id: "date-cell-whole", rule: "a date cell shows its date whole", doc: "AI 9 s4, \"The Strategy cards (2026-12-09)\"; AI 9 s4, \"Sizes: the closed set\" (Date 160); owner 2026-12-09", sizes: ["phone", "sideways", "laptop", "laptop-small"], on: "layer", by: measures.measureStrategyHeads },
    { id: "strategy-nested-cards", rule: "a nested Strategy card: its title band from its top edge, 12px under the band, the Theme's edge", doc: "AI 9 s4, \"The Strategy cards (2026-12-09)\"; AI 9 s8, \"A card's parts, their use and their tint\" (Nested card, Title band); an upright phone draws them with no frame, its bands side to side (07-strategy.css; owner 2026-12-09)", sizes: ["phone", "sideways", "laptop"], on: "place", by: acts.strategyNest },
    { id: "dialog-tile-titles-one-size", rule: "a dialog's tile titles are one size", doc: "AI 9 s4, \"Sizes by screen\" (a dialog tile's title)", sizes: ["phone", "sideways", "laptop"], on: "layer", by: measures.measureDialogTileTitles },
    { id: "text-group-tokens", parts: "shared", rule: "the text tokens are the type table's sizes for the screen group", doc: "AI 9 s4, \"Text sizes by screen group\": the levels \"1. Page\", \"2. Section\", \"3. Item\", \"4. Body\", \"5. Small\" in the screen groups \"Phone\", \"Tablet\", \"Laptop\", \"Monitor\"", sizes: ["phone", "sideways", "tablet-upright", "tablet", "laptop", "window-1920x950"], on: "page", by: measures.measureTextGroup },
    { id: "text-level-weight", rule: "every text is its level's weight", doc: "AI 9 s4, \"Text sizes by screen group\", the Weight column of \"1. Page\", \"2. Section\", \"3. Item\", \"4. Body\", \"5. Small\"", sizes: RHYTHM_SIZES, on: "layer", by: measures.measureTextLook },
    { id: "text-level-case", rule: "every text is its level's case", doc: "AI 9 s4, \"Text sizes by screen group\", the Case column", sizes: RHYTHM_SIZES, on: "layer", by: measures.measureTextLook },
    { id: "text-level-spacing", rule: "every text is its level's letter spacing", doc: "AI 9 s4, \"Text sizes by screen group\", the Letter spacing column", sizes: RHYTHM_SIZES, on: "layer", by: measures.measureTextLook },
    { id: "text-level-weight-page", rule: "every text is its level's weight", doc: "AI 9 s4, \"Text sizes by screen group\"", sizes: [...RHYTHM_SIZES, "window-1920x950"], on: "page", by: measures.measureTextLook },
    { id: "text-level-case-page", rule: "every text is its level's case", doc: "AI 9 s4, \"Text sizes by screen group\"", sizes: [...RHYTHM_SIZES, "window-1920x950"], on: "page", by: measures.measureTextLook },
    { id: "text-level-spacing-page", rule: "every text is its level's letter spacing", doc: "AI 9 s4, \"Text sizes by screen group\"", sizes: [...RHYTHM_SIZES, "window-1920x950"], on: "page", by: measures.measureTextLook },
    { id: "text-size-purpose", rule: "every text is its purpose's size in its screen group", doc: "AI 9 s4, \"Text sizes by screen group\" (owner 2026-12-08: \"use this table as design system\")", sizes: RHYTHM_SIZES, on: "layer", by: measures.measureTextSizes },
    { id: "text-size-purpose-page", rule: "every text is its purpose's size in its screen group", doc: "AI 9 s4, \"Text sizes by screen group\"", sizes: [...RHYTHM_SIZES, "window-1920x950"], on: "page", by: measures.measureTextSizes },
    { id: "dialog-tiles-three-laptop", rule: "a dialog's card tiles stand three a row on a laptop", doc: "AI 9 s4, \"Dialog tile\" (owner, 2026-12-10 13:02 UTC+2, Bespoke Commissions: \"why only 2\")", sizes: ["laptop", "window-2040x1110"], on: "layer", by: measures.measureDialogTilesThreeLaptop },
    { id: "dialog-tiles-two-sideways", rule: "a dialog's tiles stand two a row on a tablet held sideways", doc: "AI 9 s4, \"Dialog tile\" (owner, 2026-12-09 18:18 UTC+2: \"in dialogue cards, there should be 2 columns (not 3)\")", sizes: ["tablet", "tablet-sideways-1180"], on: "layer", by: measures.measureDialogTilesTwoSideways },
    { id: "title-alone-middle", rule: "a tile that is its title alone has its words on its middle line", doc: "AI 9 s5, \"The mid-line rule\"; round 15, a tile that is its title alone", sizes: ["phone", "sideways", "laptop"], on: "layer", by: measures.measureTitleAlone },
    { id: "card-cell-44", rule: "every cell of a card is 44px high", doc: "AI 9 s11, \"Every cell of a card is `--card-cell-height` (44px) high\"", sizes: ["phone", "sideways", "laptop"], on: "layer", by: measures.measureCardCellHeight },
    { id: "column-ends-own-colour", rule: "two columns that end level end each in its own colour", doc: "AI 9 s8, \"The card's end is its last band's colour\" (owner, 2026-12-09 11:06 UTC+2, Mission & Vision: \"Fix this part\")", sizes: ["phone", "sideways", "laptop"], on: "layer", by: measures.measureColumnEnds },
    { id: "dialog-back-before-title", rule: "a dialog's Back is the arrow before its title", doc: "AI 9 s8, \"The dialog header\" (owner, 2026-12-10, the Roadmap's BACK at its foot: \"Also, keep the app consistent!\")", sizes: ["laptop", "laptop-small", "tablet", "window-2040x1110"], on: "layer", by: measures.measureDialogBackBeforeTitle },
    { id: "paired-cells-one-width", rule: "cells paired in one step are one width", doc: "AI 9 s4, \"Cells paired in one step\" (owner, 2026-12-11: \"Make the cells equal size\")", sizes: ["phone", "sideways", "tablet", "laptop", "window-2040x1110"], on: "layer", by: measures.measurePairedCellsOneWidth },
    { id: "age-band-one-row", rule: "an age band stands beside its box, on its row", doc: "AI 9 s4, \"Square\" (owner, 2026-12-11: \"Why 2 lines?\")", sizes: ["phone", "sideways", "tablet", "laptop", "window-2040x1110"], on: "layer", by: measures.measureAgeBandOneRow },
    { id: "floated-x-room", rule: "a floated card's cells end where its x column begins, x or no x", doc: "AI 9 s6, item 6, \"A dropdown alone in its row takes the row\" (owner, 2026-12-11: \"they still should have the gap, that the other floated cards have\")", sizes: ["sideways", "tablet", "laptop", "window-2040x1110"], on: "layer", by: measures.measureFloatedXRoom },
    { id: "status-pill-tick-end", rule: "a status pill's tick stands at its end, 12px after the i and 12px from the pill's side", doc: "AI 9 s6, \"A status pill (Total Ownership) has no fill\" (owner, 2026-12-11: \"Place the tick at the end (not in front)\")", sizes: ["phone", "sideways", "tablet", "laptop", "window-2040x1110"], on: "layer", by: measures.measureStatusPillTickEnd },
    { id: "back-arrow-12-before-title", rule: "a title's Back arrow stands 12px before the title", doc: "AI 9 s8, \"The dialog header\" (owner, 2026-12-11: \"Did you check the back arrows in the title's card's? Did you include the Theme card too?\")", sizes: ["phone", "sideways", "tablet", "laptop", "window-2040x1110"], on: "layer", by: measures.measureBackArrowBeforeTitle },
    { id: "floated-rows-one-line", rule: "a Competitor's From and To, and a cost row's Qty, Price and Frequency, stand on one row, labels above", doc: "AI 9 s4, \"A range\"; owner, 2026-12-10 (\"Why did you change the From To?\", \"This section was very nice placed all these information horizontally next to each other!\", \"With their labels above\")", sizes: ["laptop", "window-2040x1110"], on: "layer", by: measures.measureFloatedRowsOneLine },
    { id: "plan-type-as-dropdowns-above", rule: "a floated card's plan type has its dropdowns' edges", doc: "AI 9 s4, Payment plan rows (owner, 2026-12-10: \"Deposit & Balance, and the Milestones, should get a same width cell as their above. The installments should stay as it is.\")", sizes: ["sideways", "laptop", "window-2040x1110"], on: "layer", by: measures.measurePlanTypeAsDropdowns },
    { id: "delivery-cells-one-width", rule: "a Capacity card's number cells are one width", doc: "Library 2, VAR019 width step (owner, 2026-12-10: \"All the cells same size, change the last one\", \"Same here\")", sizes: ["phone", "sideways", "laptop"], on: "layer", by: measures.measureDeliveryCellsOneWidth },
    { id: "page-rail-under-layer", rule: "the page's rail hides with the page under a layer", doc: "AI 9 s10, \"One rail for every layer\" (owner, 2026-12-10: the page rail's two arrows beside the Channels & Journey dialog)", sizes: ["tablet", "laptop", "window-2040x1110"], on: "layer", by: measures.measurePageRailUnderLayer },
    { id: "dialog-path-one-row", rule: "a dialog's path stands on one row, the part shown now whole", doc: "AI 9 s8, \"The dialog header\", \"The path, on one row\" (owner, 2026-12-11: \"All the dialogue titles, should be in the same row. The last (current) one has to be fully visible by default.\")", sizes: ["tablet", "laptop", "laptop-small", "window-2040x1110"], on: "layer", by: measures.measureDialogPathOneRow },
    { id: "dialog-header-shared", rule: "a dialog's header is drawn by the shared part", doc: "AI 9 s8, \"The dialog header\" (owner, 2026-12-11: \"any update should be part of the design system\"); lint:dialogs", sizes: ["phone", "tablet", "laptop"], on: "layer", by: measures.measureDialogHeaderShared },
    { id: "dialog-path-back-first", rule: "only a dialog's first level has a Back", doc: "AI 9 s8, \"The dialog header\", \"The Back only at the first level\" (owner, 2026-12-11: \"The Back arrow should appear only at the 1st dialogue card.\")", sizes: ["tablet", "laptop"], on: "layer", by: acts.dialogPaths, master: true },
    { id: "dialog-path-nested", rule: "a dialog opened in a dialog shows the path to it", doc: "AI 9 s8, \"The dialog header\", \"The path, on one row\"", sizes: ["tablet", "laptop"], on: "layer", by: acts.dialogPaths, master: true },
    { id: "dialog-path-hover", rule: "an earlier part of a dialog's path shows whole under the pointer", doc: "AI 9 s8, \"The dialog header\", \"The path, on one row\" (owner, 2026-12-11: \"Hovering on another, would make that one fully visible.\")", sizes: ["laptop"], on: "layer", by: acts.dialogPaths, master: true },
    { id: "dialog-tile-titles-whole", rule: "a dialog tile's title shows whole", doc: "AI 9 s8, \"Tile anatomy\" (owner, 2026-12-10: \"The title on the tiles (in dialogue card) is not fully presented.\")", sizes: ["sideways", "tablet", "laptop", "laptop-small", "window-2040x1110"], on: "layer", by: measures.measureDialogTileTitlesWhole },
    { id: "view-choice-on-band", rule: "a dialog's view choice stands on its title band", doc: "AI 9 s8, \"The dialog header\" (owner, 2026-12-10: \"Place the channels and Journey Stages in the top coloured band like the Tiles and Table.\")", sizes: ["phone", "sideways", "tablet", "laptop", "window-2040x1110"], on: "layer", by: measures.measureViewChoiceOnBand },
    { id: "dialog-tile-four-items", rule: "a dialog tile with four items or more shows four where they fit, taking the small size for them", doc: "AI 9 s4, \"Four listed items, beside the '+'\" (owner, 2026-12-10: \"In these tiles there is space for 4 listed items.\")", sizes: ["laptop", "window-2040x1110"], on: "layer", by: measures.measureDialogTileFourItems },
    { id: "relationship-heads-one-row", rule: "a Relationship Type's column heads stand on one row, words and i, inside their columns", doc: "AI 9 s11, \"The Customer Relationship table\" (owner, 2026-12-10: \"Adjust the columns so the journey stage i could fit in a single row.\")", sizes: ["sideways", "tablet", "laptop", "window-2040x1110"], on: "layer", by: measures.measureRelationshipHeadsOneRow },
    { id: "picker-options-whole", rule: "a list that hugs its options shows its chosen option whole where its card has room", doc: "Interface 1, the shared dropdown (a list as wide as its longest option); owner 2026-12-10 (Maya Chen's Frequency cut to \"Mont...\")", sizes: ["sideways", "laptop", "window-2040x1110"], on: "layer", by: measures.measurePickerWhole },
    { id: "text-under-choices-line", rule: "a text under its choices stands 12px under a divider line", doc: "AI 9 s8, \"Divider lines\" (owner, 2026-12-10, Values & Principles: the line under the Values' ticks)", sizes: ["phone", "sideways", "laptop"], on: "layer", by: measures.measureTextUnderChoicesLine },
    { id: "column-divider-foot", rule: "a column's divider runs down to the line under its columns", doc: "AI 9 s8, the Organisation's fields in bands (owner, 2026-12-09 11:02 UTC+2: \"Fix the dividing line\")", sizes: ["laptop", "window-2040x1110"], on: "layer", by: measures.measureColumnDividerFoot },
    { id: "column-divider-one-weight", rule: "a column's divider keeps one weight to the card's end", doc: "AI 9 s4, \"A column's divider keeps one weight to the card's end\" (owner, 2026-12-09, round 3: \"the divider gets thin halfway\")", sizes: ["laptop", "window-2040x1110", "tablet"], on: "layer", by: measures.measureColumnDividerOneWeight },
    { id: "column-divider-full-length", rule: "a column's divider is one line from its top to the card's end", doc: "AI 9 s4, \"A column's divider keeps one weight to the card's end\" (owner, 2026-12-11: \"Another line that I have requested many times to be fixed\")", sizes: ["laptop", "window-2040x1110", "tablet"], on: "layer", by: measures.measureColumnDividerOneWeight },
    { id: "column-foot-seam", rule: "two columns' colours run on from their top, no line at their foot", doc: "AI 9 s4, \"A column's divider keeps one weight to the card's end\" (owner, 2026-12-11, Mission & Vision: \"There is a faint hairline\")", sizes: ["laptop", "window-2040x1110", "tablet"], on: "layer", by: measures.measureColumnDividerOneWeight },
    { id: "line-weights", rule: "every line is one of its weights", doc: "AI 9 s8, \"Divider lines\" (owner, 2026-12-11: \"Check the thickness of the dividing lines across the app\")", sizes: ["phone", "sideways", "laptop", "window-2040x1110"], on: "layer", by: measures.measureLineWeights },
    { id: "no-doubled-lines", rule: "no two lines run side by side", doc: "AI 9 s8, \"Divider lines\" (owner, 2026-12-11: \"check for overlapping lines that aren't detected\")", sizes: ["phone", "sideways", "laptop", "window-2040x1110"], on: "layer", by: measures.measureLineWeights },
    { id: "dialog-tile-titles-item-size", rule: "a dialog's tile titles are the item step", doc: "AI 9 s8, \"Tile anatomy\" (owner, 2026-12-11: \"All the tiles' titles (in dialogue cards) should have this size\")", sizes: ["phone", "sideways", "tablet", "laptop", "window-2040x1110"], on: "layer", by: measures.measureDialogTileItemSize },
    { id: "approach-words-whole", rule: "a Relationship's Approach box holds its longest word whole", doc: "AI 9 s4, \"A Relationship's stages\" (owner, 2026-12-11: \"Remove the word Stages from these cards, and adjust the headings/titles and the column spacing (Customer's Relationship)\")", sizes: ["phone", "sideways", "tablet", "laptop", "window-2040x1110"], on: "layer", by: measures.measureApproachWordsWhole },
    { id: "hyphen-words-whole", rule: "a folded list's line keeps a hyphenated word whole", doc: "AI 9 s6, \"A folded list on a card is one component\" (owner, 2026-12-12: \"There is space to place the Pop-Up word in the row below\")", sizes: ["phone", "sideways", "tablet", "laptop", "window-2040x1110"], on: "layer", by: measures.measureHyphenWordsWhole },
    { id: "view-choice-title-one-row", rule: "a view's choice on a title band is the small step, the title on one row", doc: "AI 9 s8, \"The dialog header\" (owner, 2026-12-11: \"Fix their sizes so the card titles to fit in a single row\")", sizes: ["phone", "sideways", "tablet", "laptop", "window-2040x1110"], on: "layer", by: measures.measureViewChoiceTitleOneRow },
    { id: "title-band-title-only", rule: "a title band covers the title row, the name cell 12px under it", doc: "AI 9 s8, \"A title band covers the title, not a name\" (owner, 2026-12-11: \"we should set a common rule for the cards that have titles and names, how their colour bands would be. Cover them both or only the title?\")", sizes: ["phone", "sideways", "laptop", "window-2040x1110"], on: "place", by: acts.strategyTitleBand },
    { id: "title-band-hugs-row", rule: "a title band is its title row's tallest part and 12px over and under it", doc: "AI 9 s8, \"A title band covers the title, not a name\" (owner, 2026-12-12: \"They should follow the design system\", the Strategy cards' bands 68px against the dialogs' 52px)", sizes: ["sideways", "tablet", "laptop", "window-2040x1110"], on: "place", by: acts.strategyTitleBandHugsRow },
    { id: "theme-title-dialog-size", rule: "a Theme's title is the dialog title's step, a nested card's kind the item step", doc: "AI 9 s8, \"Title sizes\" (owner, 2026-12-11: \"can you check the gaps and the titles size\")", sizes: ["sideways", "tablet", "laptop", "window-2040x1110"], on: "place", by: acts.strategyThemeTitleSize },
    { id: "divider-card-hue", rule: "a dividing line takes its card's hue", doc: "AI 9 s8, \"Divider lines\" (owner, 2026-12-11: \"Have you assign also colours (to related card's colour tint) to the lines?\")", sizes: ["phone", "laptop"], on: "page", by: measures.measureDividerCardHue },
    { id: "page-title-no-period", rule: "a page's title is its name, no period after it", doc: "Questions 20 s1 (owner, 2026-12-11: \"Remove the · Feb 2025 – Jan 2028\")", sizes: ["phone", "laptop"], on: "page", by: measures.measurePageTitleNoPeriod },
    { id: "free-text-two-lines", rule: "a free-text box starts at two lines and grows with its words", doc: "AI 9 s4, \"Text boxes\" (owner, 2026-12-11: \"The default space of the free text inputs?\")", sizes: ["phone", "sideways", "tablet", "laptop", "window-2040x1110"], on: "layer", by: measures.measureFreeTextHeight },
    { id: "typeface-names-size", rule: "the Typography tile's typeface names are the dialog title's step", doc: "AI 9 s13, \"A colour or typeface card's Role and Colour cells\" (owner, 2026-12-11: \"These texts should have larger text size\")", sizes: ["tablet", "laptop", "window-2040x1110"], on: "page", by: measures.measureTypefaceNames },
    { id: "fold-arrow-on-line", rule: "a fold arrow stands on its words' line", doc: "AI 9 s5, \"The mid-line rule\" (owner, 2026-12-09, round 3: \"The arrow and the text are not aligned\")", sizes: ["phone", "sideways", "tablet", "laptop", "window-2040x1110"], on: "layer", by: measures.measureFoldArrowOnLine },
    { id: "box-subtitle-is-box-title", rule: "a box's sub-title is a box title: its band's 4px bar, capitals, 600, 0.05em, the next band clear", doc: "AI 9 s8, \"A card's parts, their use and their tint\" (Title band: a box's title; owner, 2026-12-09, round 3: \"ok, so in design system, that style would reflects the sub section\")", sizes: ["phone", "sideways", "laptop"], on: "layer", by: measures.measureBoxSubtitle },
    { id: "automatic-on-cell-text", rule: "a name a rule chooses starts on the cells' text", doc: "AI 9 s7, \"Capability cards: short side labels\" (owner, 2026-12-09 18:35 UTC+2: \"I would like the text to align with the Texts (not the cells sides)\")", sizes: ["phone", "sideways", "laptop"], on: "layer", by: measures.measureAutomaticOnCellText },
    { id: "sideways-tiles-whole", rule: "a Master Tile's title shows whole on a phone held sideways", doc: "AI 9 s23, \"The phone\" (owner, 2026-12-09: a 915 x 412 phone drew its Master Tiles 67px across, their titles cut)", sizes: ["sideways"], on: "page", by: measures.measureSidewaysTilesWhole },
    { id: "tile-title-band-two-lines", rule: "a Master Tile's title band holds two lines, its words centred, equal gaps over and under", doc: "AI 9 s8, \"Tile anatomy\" (owner, 2026-12-09, round 3: \"It should be enough to cover 2 rows. The gap above the text should be the same as below it. The tile's title should be centered.\")", sizes: ["phone", "sideways", "tablet", "laptop", "window-2040x1110"], on: "page", by: measures.measureTileTitleBand },
    { id: "rail-one-geometry", rule: "every rail tag is one geometry: arrows and dots on one centre line, one pitch, one gap", doc: "AI 9 s10, \"One rail for every layer\" (owner, 2026-12-09, round 3: \"All the rail tags should be the same component\", \"Align the bullet with the arrows in the centre\")", sizes: ["tablet", "laptop", "window-2040x1110"], on: "layer", by: measures.measureRailOneGeometry },
    { id: "card-hue", rule: "a coloured card's titles, tiles, labels, \"i\", Back and rail take the card's hue", doc: "Interface 13 s5 and s6 (owner, 2026-12-10: \"The rail system, back arrow, Card's title, and i , should have card's colour tints\"; \"The titles in the cards and tiles should have a card's colour tint\"; \"generally check the floated cards text colours\")", sizes: ["phone", "laptop"], on: "layer", by: measures.measureCardHue },
    { id: "number-gap-12", rule: "a number stands 12px before what it numbers", doc: "AI 9 s2, `--list-number-gap` (owner, 2026-12-10: \"what is the space between the number and the name (general in the app, the number order and the cards name)\")", sizes: ["phone", "laptop"], on: "layer", by: measures.measureNumberGap },
    { id: "rail-one-ground", rule: "every rail tag in one layer stands on the layer's ground", doc: "AI 9 s8, \"Rail\" (owner, 2026-12-10: \"Rails in the same card have different colours\")", sizes: ["laptop"], on: "place", by: acts.strategyRailGround },
    { id: "page-rail-like-carousel", rule: "the page rail is the carousels' rail: arrows in its tab, in the tab's edge colour", doc: "AI 9 s10, \"One rail for every layer\" (owner, 2026-12-09: \"Also make the navigation page rail, same to the carousels\")", sizes: ["tablet", "laptop", "window-2040x1110"], on: "page", by: measures.measurePageRailLikeCarousel },
    { id: "layer-rail-like-carousel", rule: "the page rail is the carousels' rail: arrows in its tab, in the tab's edge colour", doc: "AI 9 s10, \"One rail for every layer\"", sizes: ["tablet", "laptop", "window-2040x1110"], on: "layer", by: measures.measurePageRailLikeCarousel, same: "page-rail-like-carousel" },
    { id: "page-rail-one-geometry", rule: "every rail tag is one geometry: arrows and dots on one centre line, one pitch, one gap", doc: "AI 9 s10, \"One rail for every layer\"", sizes: ["tablet", "laptop", "window-2040x1110"], on: "page", by: measures.measureRailOneGeometry, same: "rail-one-geometry" },
    { id: "rail-arrows-under-dots", rule: "a named tab's arrows stand under its dots", doc: "AI 9 s10, \"Page tab\" (owner, 2026-12-09 11:02 UTC+2: \"Move the carousel arrows under the bullets\")", sizes: ["window-2040x1110"], on: "layer", by: measures.measureRailArrowsUnderDots },
    { id: "option-whole", rule: "a chosen option shows whole", doc: "AI 9 s4, \"Column\" (on a phone every picker its column) and the closed set (a picker as wide as its longest option); owner, 2026-12-10: \"8-shaft floor looms\" cut on an upright phone", sizes: RHYTHM_SIZES, on: "layer", by: measures.measureOptionWhole },
    { id: "option-whole-page", rule: "a chosen option shows whole", doc: "AI 9 s4, \"Column\"", sizes: RHYTHM_SIZES, on: "page", by: measures.measureOptionWhole },
    { id: "square-cells", rule: "a square cell is 44 x 44", doc: "AI 9 s4, \"Square\" (the closed set and the Heights: `--control-square`, the value centred); Library 2 TXT.SQR.001.005", sizes: RHYTHM_SIZES, on: "layer", by: measures.measureSquareCells },
    { id: "square-cells-page", rule: "a square cell is 44 x 44", doc: "AI 9 s4, \"Square\"", sizes: RHYTHM_SIZES, on: "page", by: measures.measureSquareCells },
    { id: "square-cells-centred", rule: "a square cell's value is centred", doc: "AI 9 s4, \"Square\" (Heights: \"Value centred\")", sizes: RHYTHM_SIZES, on: "layer", by: measures.measureSquareCells },
    { id: "square-cells-centred-page", rule: "a square cell's value is centred", doc: "AI 9 s4, \"Square\"", sizes: RHYTHM_SIZES, on: "page", by: measures.measureSquareCells },
    { id: "card-foot-12", rule: "a floating card ends 12px under its last field", doc: "AI 9 s4, \"A floating card beside its dialog\"; AI 9 s4, \"A card's length (floating cards and dialogs)\"; owner, 2026-12-09, items 7 and 14", sizes: ["laptop", "laptop-small"], on: "layer", by: measures.measureCardFoot },
    { id: "text-contrast", rule: "text holds its contrast (4.5:1, large 3:1)", doc: "AI 9 s2, the colour tokens and src/styles/tokens/contrast-report.md (WCAG 2.2 1.4.3); owner, 2026-12-09, round 3: \"The text colour need a review across all the app\"", sizes: ["phone", "sideways", "tablet", "laptop"], on: "layer", by: measures.measureTextContrast },
    { id: "text-contrast-page", rule: "text holds its contrast (4.5:1, large 3:1)", doc: "AI 9 s2, the colour tokens and src/styles/tokens/contrast-report.md (WCAG 2.2 1.4.3); owner, 2026-12-09, round 3", sizes: ["phone", "sideways", "tablet", "laptop"], on: "page", by: measures.measureTextContrast },
    { id: "dialog-tile-band-two-rows", rule: "a dialog's tile title bands are one height, two rows; a title of several words takes the second row before it is cut", doc: "AI 9 s8, \"Tile anatomy\"; owner, 2026-12-09, round 3, \"Every dialog band two rows\"", sizes: ["phone", "sideways", "tablet-upright", "laptop", "window-2040x1110"], on: "layer", by: measures.measureDialogTileBand },
    { id: "one-ink-per-label", rule: "every word of a label or an option is drawn in one ink", doc: "AI 9 s2, \"Text holds its contrast where it is drawn\"; owner, 2026-12-09, the Aesthetics in dark", sizes: ["phone", "laptop"], on: "layer", by: measures.measureOneInkPerLabel },
    { id: "one-ink-per-label-page", rule: "every word of a label or an option is drawn in one ink", doc: "AI 9 s2, \"Text holds its contrast where it is drawn\"; owner, 2026-12-09, the Aesthetics in dark", sizes: ["phone", "laptop"], on: "page", by: measures.measureOneInkPerLabel },
    { id: "single-line-control-height", rule: "every single-line control (input, picker, date) in a card is one height, 44px", doc: "AI 9 s4, \"One single-line control height: 44px\"; owner, 2026-12-09, the Organisation card's bands", sizes: ["phone", "sideways", "tablet-upright", "laptop"], on: "layer", by: measures.measureSingleLineHeight },
    { id: "brand-holder-gaps", rule: "the logo's holder hugs its picture; an image holder's file name stands 12px over the line under it", doc: "AI 9 s13, \"Image, Icon and Logo have one layout\"; owner, 2026-12-09, round 3", sizes: ["phone", "sideways", "laptop", "window-2040x1110"], on: "layer", by: measures.measureBrandHolderGaps },
    { id: "label-over-text-box", rule: "a label over its text box stands 6px over it", doc: "AI 9 s3, \"A label is 6px from its control\" (--space-label); owner, 2026-12-09, item 23", sizes: ["phone", "phone-narrow", "sideways", "laptop"], on: "layer", by: measures.measureLabelOverTextBox },
    { id: "no-line-through-text", rule: "no dividing line runs through words", doc: "AI 9 s8, \"Divider lines\"; owner, 2026-12-09, item 21", sizes: ["phone", "phone-narrow", "sideways", "laptop"], on: "layer", by: measures.measureLineThroughText },
    { id: "card-figures-gaps", rule: "a card's figure tiles stand 12px under its title band and 12px from its sides", doc: "AI 9 s4, round 16 and \"One margin: 12px\"; owner, 2026-12-09, item 11", sizes: ["phone", "sideways", "laptop"], on: "layer", by: measures.measureCardFigures },
    { id: "title-band-apart", rule: "nothing under a title band wears its colour", doc: "AI 9 s8, \"A card's parts, their use and their tint\"; owner, 2026-12-09, item 10", sizes: ["phone", "sideways", "laptop"], on: "layer", by: measures.measureTitleBandApart },
    { id: "card-band-run", rule: "a card's first band under its title stands on the ground, then the bands alternate", doc: "AI 9 s8, \"A card's parts, their use and their tint\"", sizes: ["phone", "sideways", "laptop"], on: "layer", by: measures.measureBandRun },
    { id: "divider-edge-to-edge", rule: "a vertical line between two titled halves runs from the card's top edge to its foot", doc: "AI 9 s8, \"A card's parts, their use and their tint\"", sizes: ["phone", "sideways", "laptop"], on: "layer", by: measures.measureDividers },
    { id: "divider-one-weight", rule: "every dividing line in a card is 1px, in one tone", doc: "AI 9 s8, \"A card's parts, their use and their tint\"", sizes: ["phone", "sideways", "laptop"], on: "layer", by: measures.measureDividers },
    { id: "question-group-line", rule: "a question's groups stand apart by a line from side to side, on one ground", doc: "AI 9 s8, \"A card's parts, their use and their tint\"", sizes: ["phone", "sideways", "laptop"], on: "layer", by: measures.measureDividers },
    { id: "line-1px", rule: "a line is 1px", doc: SECTION_BAND, sizes: ["phone"], on: "layer", by: measures.measureLines },
    { id: "double-4px", rule: "a double line is two 1px lines, 4px in all", doc: SECTION_BAND, sizes: ["phone"], on: "layer", by: measures.measureLines },
    { id: "section-band-48", rule: "every Section band is 48px", doc: SECTION_BAND, sizes: ["phone"], on: "layer", by: measures.measureLines },
    { id: "info-answers", rule: "every \"i\" answers a tap", doc: "Interface 10 s5; owner 2026-12-03", sizes: ["phone", "laptop"], on: "layer", by: measures.measureInfoEnabled },
    { id: "section-band-height", rule: "a section band is 48px tall", doc: PHONE_RHYTHM + ", item 10", sizes: ["phone"], on: "layer", by: measures.measureSectionBands },
    { id: "section-band-no-line", rule: "no line runs across a section band", doc: PHONE_RHYTHM + ", item 10", sizes: ["phone"], on: "layer", by: measures.measureSectionBands },
    { id: "fold-arrow-line", rule: "a list's arrow on its words' centre line", doc: PHONE_RHYTHM + ", item 11; AI 9 s6, \"The label arrow\"", sizes: ["phone"], on: "layer", by: measures.measureFoldArrows },
    { id: "list-stays-open", rule: "a list opened in place stays open while its layer scrolls", doc: PHONE_RHYTHM + ", item 12", sizes: ["phone"], on: "layer", by: acts.listStaysOpen },
    { id: "back-after-resize", rule: "scrolled and resized, a layer's Back stays on its title's line under the header", doc: PHONE_RHYTHM + ", item 5", sizes: ["phone"], on: "layer", by: acts.backAfterResize },
    { id: "tapped-back", rule: "a tapped Back keeps its own colour", doc: PHONE_RHYTHM + ", item 6", sizes: ["phone"], on: "layer", by: acts.tappedBack },
    { id: "touch-scroll", rule: "a dialog taller than the screen scrolls under a finger", doc: "AI 9 s4, \"A phone's dialogs, floating cards and pages (round 7)\"", sizes: ["phone"], on: "layer", by: acts.touchScroll, master: true },

    // ---- A phone's layers and pages, upright: the phone rounds 4, 5, 6, 8 and 12 (owner's pictures, 2026-11-27 to 2026-11-29), added 2026-12-03. ----
    { id: "phone-layer-side-to-side", rule: "a phone's layer runs side to side", doc: "AI 9 s4, \"A phone's colours, dialogs and cards (round 6)\"; \"A phone's Back, cards and dialogs (round 8)\"", sizes: ["phone", "phone-narrow"], on: "layer", by: measures.measurePhoneScreen },
    { id: "phone-layer-under-header", rule: "a phone's layer starts at the header's foot", doc: "AI 9 s4, \"A phone\"; \"A phone's colours, dialogs and cards (round 6)\"", sizes: ["phone", "phone-narrow"], on: "layer", by: measures.measurePhoneScreen },
    { id: "phone-layer-no-frame", rule: "a phone's layer draws no frame", doc: "AI 9 s4, \"A phone's pages (round 5)\"", sizes: ["phone", "phone-narrow"], on: "layer", by: measures.measurePhoneScreen },
    { id: "phone-back-arrow-alone", rule: "upright, a Back shows its arrow alone", doc: "AI 9 s4, \"A phone's Back, cards and dialogs (round 8)\"", sizes: ["phone", "phone-narrow"], on: "layer", by: measures.measurePhoneScreen },
    { id: "phone-back-named", rule: "upright, a Back keeps its name for assistive technology", doc: "AI 9 s4, \"A phone's Back, cards and dialogs (round 8)\"", sizes: ["phone", "phone-narrow"], on: "layer", by: measures.measurePhoneScreen },
    { id: "phone-dialog-two-a-row", rule: "a dialog's tiles stand two a row on an upright phone", doc: "AI 9 s4, \"A phone's colours, dialogs and cards (round 6)\"", sizes: ["phone", "phone-narrow"], on: "layer", by: measures.measurePhoneScreen },
    { id: "phone-open-answer-two-lines", rule: "an open answer starts two lines tall", doc: "AI 9 s4, \"A phone's colours, dialogs and cards (round 6)\"", sizes: ["phone", "phone-narrow"], on: "layer", by: measures.measurePhoneScreen },
    { id: "phone-band-48", rule: "a phone's page band is 48px", doc: "AI 9 s4, \"A phone's band and pages, upright (round 4)\"", sizes: ["phone", "phone-narrow"], on: "page", by: measures.measurePhonePageLook },
    { id: "phone-only-tiles-coloured", rule: "on a phone only the tiles are coloured on a page", doc: "AI 9 s4, \"A phone's colours, dialogs and cards (round 6)\"; \"A phone's page of chapters\"", sizes: ["phone", "phone-narrow", "sideways"], on: "page", by: measures.measurePhonePageLook },
    { id: "phone-page-end", rule: "scrolled to its end, a phone's page stands its last tiles 12px over the band", doc: "AI 9 s4, \"A phone's bottom gap and an activity's line (round 12)\"", sizes: ["phone", "phone-narrow"], on: "page", by: measures.measurePhonePageLook },

    { id: "phone-back-24", rule: "every Back arrow on an upright phone is 24px", doc: "AI 9 s4, \"A phone's lines, tiles and cards (round 14)\"; \"A phone's tiles, dialogs, Back and Settings (round 15)\"", sizes: ["phone", "phone-narrow"], on: "layer", by: measures.measurePhoneBackAndTitle },
    { id: "phone-layer-title-h2", rule: "a layer's title on an upright phone is the page title's size", doc: "AI 9 s4, \"Cards and tiles on a phone (round 23)\"", sizes: ["phone", "phone-narrow"], on: "layer", by: measures.measurePhoneBackAndTitle },

    // ---- The phone rail, one part (owner, 2026-12-08), on every page and every layer, upright and sideways. ----
    { id: "phone-rail-parts", rule: "a phone's rail is two arrows and two bullets or more", doc: PHONE_RAIL, sizes: PHONES, on: "page", by: measures.measurePhoneRail },
    { id: "phone-rail-line", rule: "a phone's rail stands on one line", doc: PHONE_RAIL, sizes: PHONES, on: "page", by: measures.measurePhoneRail },
    { id: "phone-rail-inset", rule: "a phone's rail arrows stand 16px in from the screen's edge", doc: PHONE_RAIL, sizes: PHONES, on: "page", by: measures.measurePhoneRail },
    { id: "phone-rail-spread", rule: "a phone's rail spreads its bullets evenly between its arrows", doc: PHONE_RAIL, sizes: PHONES, on: "page", by: measures.measurePhoneRail },
    { id: "phone-rail-gaps", rule: "a phone's rail keeps its least gaps", doc: PHONE_RAIL, sizes: PHONES, on: "page", by: measures.measurePhoneRail },
    { id: "phone-rail-clear", rule: "nothing of the page or the layer shows under a phone's rail", doc: PHONE_RAIL, sizes: PHONES, on: "page", by: measures.measurePhoneRail },
    { id: "phone-layer-rail-parts", rule: "a phone's rail is two arrows and two bullets or more", doc: PHONE_RAIL, sizes: PHONES, on: "layer", by: measures.measurePhoneRail, same: "phone-rail-parts" },
    { id: "phone-layer-rail-line", rule: "a phone's rail stands on one line", doc: PHONE_RAIL, sizes: PHONES, on: "layer", by: measures.measurePhoneRail, same: "phone-rail-line" },
    { id: "phone-layer-rail-inset", rule: "a phone's rail arrows stand 16px in from the screen's edge", doc: PHONE_RAIL, sizes: PHONES, on: "layer", by: measures.measurePhoneRail, same: "phone-rail-inset" },
    { id: "phone-layer-rail-spread", rule: "a phone's rail spreads its bullets evenly between its arrows", doc: PHONE_RAIL, sizes: PHONES, on: "layer", by: measures.measurePhoneRail, same: "phone-rail-spread" },
    { id: "phone-layer-rail-gaps", rule: "a phone's rail keeps its least gaps", doc: PHONE_RAIL, sizes: PHONES, on: "layer", by: measures.measurePhoneRail, same: "phone-rail-gaps" },
    { id: "phone-layer-rail-clear", rule: "nothing of the page or the layer shows under a phone's rail", doc: PHONE_RAIL, sizes: PHONES, on: "layer", by: measures.measurePhoneRail, same: "phone-rail-clear" },
    { id: "phone-rail-even", rule: "a phone's rail spreads its bullets evenly", doc: "AI 9 s4, \"A phone's band, arrows and Back\"; owner 2026-12-03 (rail dots spread equally between the arrows)", sizes: ["phone", "phone-narrow"], on: "layer", by: measures.measurePhoneRails },
    { id: "phone-one-no-arrows", rule: "a list of one shows no arrows", doc: "AI 9 s4, \"A phone's band, arrows and Back\"", sizes: ["phone", "phone-narrow"], on: "layer", by: measures.measurePhoneRails },
    { id: "phone-page-rail-even", rule: "a phone's rail spreads its bullets evenly", doc: "AI 9 s4, \"A phone's band, arrows and Back\"", sizes: ["phone", "phone-narrow"], on: "page", by: measures.measurePhoneRails },
    { id: "phone-page-one-no-arrows", rule: "a list of one shows no arrows", doc: "AI 9 s4, \"A phone's band, arrows and Back\"", sizes: ["phone", "phone-narrow"], on: "page", by: measures.measurePhoneRails },

    // ---- The narrowest phone (was checkPhoneLayers, run.mjs; phone rounds 9 to 11). ----
    { id: "phone-on-screen", rule: "a phone's layer stays on the screen", doc: "AI 9 s4, \"A phone's settings, cards and dialogs (round 9)\"", sizes: ["phone-narrow"], on: "layer", by: measures.measurePhoneLayer },
    { id: "phone-words-on-screen", rule: "a phone's words stay on the screen", doc: "AI 9 s4, \"A phone's cards and dialogs after the desktop (round 10)\"", sizes: ["phone-narrow"], on: "layer", by: measures.measurePhoneLayer },
    { id: "recorded-gap", rule: "a card's Recorded stands 12px over the footer", doc: "AI 9 s4, \"A phone's cards and dialogs (round 11)\"", sizes: ["phone-narrow"], on: "layer", by: measures.measurePhoneLayer },
    { id: "label-beside-clear", rule: "a label beside its cell stands clear of it", doc: "AI 9 s4, \"A phone's cards and dialogs after the desktop (round 10)\"", sizes: ["phone-narrow"], on: "layer", by: measures.measurePhoneLayer },
    { id: "label-over-6", rule: "a label stands 6px over its cell", doc: "AI 9 s3, \"Card body\"", sizes: ["phone-narrow"], on: "layer", by: measures.measurePhoneLayer },

    // ---- Held sideways (was wide-passes.mjs, items 5 to 7). ----
    { id: "sideways-back-on-title", rule: "a layer held sideways has its Back on its title's line", doc: SIDEWAYS, sizes: ["sideways"], on: "layer", by: measures.measureSideways },
    { id: "sideways-one-back", rule: "a layer held sideways shows one Back", doc: SIDEWAYS, sizes: ["sideways"], on: "layer", by: measures.measureSideways },
    { id: "sideways-back-inside", rule: "a layer's Back held sideways stands inside its card", doc: SIDEWAYS, sizes: ["sideways"], on: "layer", by: measures.measureSideways },
    { id: "sideways-back-line", rule: "a layer's Back held sideways stands on its title's line", doc: SIDEWAYS, sizes: ["sideways"], on: "layer", by: measures.measureSideways },
    { id: "sideways-no-reserve", rule: "no empty reserve under a layer held sideways", doc: SIDEWAYS, sizes: ["sideways"], on: "layer", by: measures.measureSideways },
    { id: "roadmap-full-width", rule: "the Roadmap held sideways fills the width", doc: SIDEWAYS, sizes: ["sideways"], on: "layer", by: measures.measureSideways },
    { id: "roadmap-bar-name", rule: "a Roadmap bar's name is whole where its row has the room", doc: SIDEWAYS, sizes: ["sideways"], on: "layer", by: measures.measureSideways },

    // ---- On a laptop (was wide-passes.mjs, items 1 to 4). ----
    { id: "card-top-band", rule: "a card has its top title band", doc: "AI 9 s4, \"A card's title, its foot and its rows (round 13, second batch)\"; \"A phone's tiles, dialogs, Back and Settings (round 15)\"", sizes: ["laptop", "phone"], on: "layer", by: acts.topBand },
    { id: "tint-steps", rule: "every tint in a card is a step of the tint hierarchy", doc: TINTS, sizes: ["laptop"], on: "layer", by: measures.measureTints },
    { id: "float-top-band", rule: "a floated card has its top title band", doc: "AI 9 s4, round 13; owner 2026-12-03 (\"All the floating should follow the same style\")", sizes: ["laptop"], on: "layer", by: measures.measureFloatTop },
    { id: "card-hover-date", rule: "reacts on hover in a card: date cell", doc: "AI 9 s6, \"Date cell, month cell\"", sizes: ["laptop"], on: "layer", by: acts.layerHover },
    { id: "card-hover-calendar", rule: "reacts on hover in a card: calendar button", doc: "AI 9 s6, \"Calendar button (inside a date or month cell)\"", sizes: ["laptop"], on: "layer", by: acts.layerHover },
    { id: "card-hover-text-link", rule: "reacts on hover in a card: text link", doc: "AI 9 s6, \"Text link (every one: text-links.css)\"", sizes: ["laptop"], on: "layer", by: acts.layerHover },
    { id: "card-hover-box", rule: "reacts on hover in a card: box in a dialog", doc: "AI 9 s6, \"Box in a dialog (subcategory, founder, add; a card has no inset light and shade, only its drop shadow)\"", sizes: ["laptop"], on: "layer", by: acts.layerHover },
    { id: "card-hover-i", rule: "reacts on hover in a card: i", doc: "AI 9 s6, \"\"i\" of a coloured card\"", sizes: ["laptop"], on: "layer", by: acts.layerHover },
    { id: "opener-halo", rule: "the tile that opened the open card keeps a steady halo in its tint; a link that opened it is bold", doc: "AI 9 s6, \"The tile or box that opened the open card\"", sizes: ["phone", "laptop"], on: "layer", by: measures.measureOpener },
    { id: "roadmap-month-lines", rule: "inside a Roadmap's Themes every month's line is the one column line, one grey, one thickness", doc: "AI 9 s4, \"Dialogs, cards and Settings on a wider screen (round 17)\"", sizes: ["laptop", "laptop-small"], on: "layer", by: measures.measureRoadmapLines },
    { id: "completed-band-grey", rule: "the Completed dialog's title band is grey", doc: "AI 9 s4, \"Dialogs, cards and Settings on a wider screen (round 17)\"", sizes: ["laptop", "laptop-small"], on: "layer", by: measures.measureCompletedBand },
    { id: "calendar-card", rule: "the Calendar card's buttons: one 2px frame and one size, the \"+\" box's swap, no bold; a refused day dimmed; Escape closes it", doc: "AI 9 s6, \"Calendar card, colour picker card\"", sizes: ["laptop"], on: "layer", by: acts.calendarCard },
    { id: "colour-card", rule: "the colour picker card closes on Escape, the layer staying open", doc: "AI 9 s6, \"Calendar card, colour picker card\"", sizes: ["laptop"], on: "layer", by: acts.calendarCard },
    { id: "card-hover-link-symbol", rule: "reacts on hover in a card: link symbol", doc: "AI 9 s6, \"Link symbol\"", sizes: ["laptop"], on: "layer", by: acts.layerHover },
    { id: "card-hover-funnel", rule: "reacts on hover in a card: funnel", doc: "AI 9 s6, \"Funnel (founder's Responsibilities)\"", sizes: ["laptop"], on: "layer", by: acts.layerHover },
    { id: "back-under-logo", rule: "the page's Back arrow starts on the logo's left edge", doc: LAPTOP_ROUND + " (item 1)", sizes: LAPTOPS, on: "page", by: acts.backUnderLogo },
    { id: "title-names-system", rule: "a System page's title names its System", doc: "AI 9 s4, \"The page title\"; owner 2026-12-02", sizes: LAPTOPS, on: "page", by: acts.titleAndCentre },
    { id: "chapters-centred", rule: "a page's chapters centred under its title", doc: "AI 9 s4, \"Titles on a page\"; owner 2026-12-02 (centred on wide screens)", sizes: LAPTOPS, on: "page", by: acts.titleAndCentre },

    // ---- On the page, upright (was phone-rhythm.mjs, items 9 and the title's "i"). ----
    { id: "tile-lists-edge", rule: "the lists of card tiles in a row start on one edge", doc: PHONE_RHYTHM + ", item 9", sizes: ["phone"], on: "layer", by: measures.measureTileLists },
    { id: "title-arrow-list", rule: "an arrow beside a title opens a list; a title's help is an \"i\"", doc: "AI 9 s6, \"The label arrow\"; owner 2026-12-03", sizes: ["phone"], on: "page", by: measures.measureTitleArrows },
    { id: "note-type", rule: "a note's text: 1.5 line spacing, upright, left-aligned", doc: "Interface 10 s5", sizes: ["phone"], on: "page", by: acts.titleNote },
    { id: "note-gaps", rule: "a note's paragraphs and lists stand 12px apart", doc: "Interface 10 s5", sizes: ["phone"], on: "page", by: acts.titleNote },
    { id: "popup-closes", rule: "a pop-up closes when its control scrolls out of sight", doc: "Interface 7; owner 2026-12-03", sizes: ["phone"], on: "page", by: acts.titleNote },

    // ---- A phone's pages (was checkPhonePages, run.mjs; phone round 5). ----
    { id: "no-empty-band", rule: "no footer band is drawn with nothing in it", doc: "AI 9 s4, \"A phone's pages (round 5)\"", sizes: PHONES, on: "page", by: acts.phonePage },
    { id: "empty-band-no-room", rule: "an empty band takes no room: the page ends 12px under its content", doc: "AI 9 s4, \"A phone's pages (round 5)\"", sizes: PHONES, on: "page", by: acts.phonePage },
    { id: "first-row-gap", rule: "the first row of tiles stands 12px under the title's rule", doc: "AI 9 s4, \"A phone's pages (round 5)\"", sizes: PHONES, on: "page", by: acts.phonePage },
    // (One look for each kind in every layer of a size (owner, 2026-12-03: "Every section exactly one style on every page"): size, weight, case, spacing and
    // height, never colour, which is the System's own hue.)
    { id: "section-bands-one-look", rule: "every section band has one look", doc: "AI 9 s4, \"One section band, one header on a phone (2026-12-03)\"", sizes: RHYTHM_SIZES, on: "set", layer: true, fact: "section band look", by: acts.layerLooks },
    { id: "dialog-titles-one-look", rule: "every dialog title has one look", doc: "AI 9 s4, \"A card's title, its foot and its rows (round 13, second batch)\"", sizes: RHYTHM_SIZES, on: "set", layer: true, fact: "dialog-title look", by: acts.layerLooks },
    { id: "card-titles-one-look", rule: "every card title has one look", doc: "AI 9 s4, \"A card's title, its foot and its rows (round 13, second batch)\"", sizes: RHYTHM_SIZES, on: "set", layer: true, fact: "card-title look", by: acts.layerLooks },
    { id: "layer-titles-one-look", rule: "every layer title has one look", doc: "AI 9 s4, \"A card's title, its foot and its rows (round 13, second batch)\"", sizes: RHYTHM_SIZES, on: "set", layer: true, fact: "layer-title look", by: acts.layerLooks },
    { id: "title-i-one-place", rule: "every title's \"i\" stands one gap after its words", doc: "AI 9 s6, \"A card's title\"", sizes: RHYTHM_SIZES, on: "set", layer: true, fact: "i after a title", by: acts.layerLooks },
    { id: "box-titles-one-look", rule: "every box title has one look", doc: "AI 9 s4, \"A card's title, its foot and its rows (round 13, second batch)\"", sizes: RHYTHM_SIZES, on: "set", layer: true, fact: "box title look", by: acts.layerLooks },
    { id: "labels-one-look", rule: "every label has one look", doc: "AI 9 s6, \"One label look, for every label\"", sizes: RHYTHM_SIZES, on: "set", layer: true, fact: "label look", by: acts.layerLooks },
    { id: "page-titles-one", rule: "every page title is one size and weight", doc: "AI 9 s4, \"A phone's page title\"", sizes: PHONES, on: "set", fact: "page title look", by: acts.phonePage },
    { id: "chapter-titles-one", rule: "every chapter title is one size", doc: "AI 9 s4, \"A phone's pages (round 5)\"", sizes: PHONES, on: "set", fact: "chapter title size", by: acts.phonePage },

    // ---- Landscape windows (was checkLandscapePages, run.mjs). ----
    { id: "landscape-no-scroll", rule: "a page of tiles never scrolls on a landscape screen", doc: "AI 9 s4, \"The page's sizes\"; owner 2026-11-23", sizes: LANDSCAPE, on: "page", by: acts.landscapePage },
    { id: "master-square", rule: "every master tile is square and one size", doc: "AI 9 s4, \"The page's sizes\", Master tile side", sizes: LANDSCAPE, on: "page", by: acts.landscapePage },

    // ---- Places. ----
    // ---- AI 9 rows that had no check (2026-12-03, Research 20 step 2, second part). ----
    { id: "page-tags-12", rule: "a page's rail starts 12px under its chapter's top", doc: "AI 9 s4, \"The page tags' place\"", sizes: [...LAPTOPS, ...LANDSCAPE], on: "page", by: measures.measurePageTags },
    { id: "press-area-own", parts: "shared", rule: "a control's press area is its own", doc: "AI 9 s4, \"A touch screen\" (owner, 2026-12-09, round 3: \"Journey stages option does not work\")", sizes: ["phone", "sideways", "tablet", "laptop"], on: "layer", by: measures.measurePressAreaOwn },
    { id: "press-area", parts: "shared", rule: "a small control presses over 44px on a touch screen, 24px with a mouse", doc: "AI 9 s4, \"A touch screen\"", sizes: ["phone", "sideways", "laptop"], on: "page", by: measures.measurePressArea },
    { id: "one-tile-rule", rule: "where one tile is short of room, every tile there shows its title alone", doc: "AI 9 s4, \"One rule for a screen's tiles\"", sizes: ["phone", "phone-narrow", "sideways", "laptop", "laptop-small"], on: "page", by: measures.measureOneTileRule },
    { id: "one-tile-rule-layer", rule: "where one tile is short of room, every tile there shows its title alone", doc: "AI 9 s4, \"One rule for a screen's tiles\"", sizes: ["phone", "sideways", "laptop"], on: "layer", by: measures.measureOneTileRule },
    { id: "dialog-symbol", rule: "a dialog tile's symbol is at most 48px, centred, 12px clear of its \"+\"", doc: "AI 9 s4, \"A dialog tile's symbol\"", sizes: ["phone", "sideways"], on: "layer", by: measures.measureDialogSymbols },
    { id: "part-places", rule: "the page's rails at the sides where the chapters stand side by side, in the footer's band where they stack", doc: "AI 9 s4, \"One place per part per screen size\"; \"A touch screen (a tablet)\"", sizes: ["phone", "laptop", "tablet", "tablet-upright"], on: "page", by: measures.measurePartPlaces },
    { id: "tablet-back", rule: "a tablet upright's Back stands left of the page, at its first card's top", doc: "AI 9 s4, \"One place per part per screen size\"; \"A touch screen (a tablet)\"", sizes: ["tablet-upright"], on: "page", by: measures.measurePartPlaces },
    { id: "completed-row-columns", rule: "Inventory and Completed stand under the two middle columns of tiles, their edges on theirs", doc: "AI 9 s4, \"One place per part per screen size\"; \"A touch screen (a tablet)\"", sizes: ["phone", "laptop", "tablet", "tablet-upright"], on: "page", by: measures.measureCompletedRow },
    { id: "header-note-after-title", rule: "a page title's \"i\" stands after its words, 6px from them", doc: SECTION_BAND, sizes: ["phone", "sideways"], on: "page", by: measures.measureHeaderNote },
    { id: "header-title", rule: "the page title in the header, the Organisation's name hidden, its square mark before the buttons", doc: "AI 9 s4, \"The page title in the header\"", sizes: ["laptop", "window-1366x640", "tablet", "tablet-upright"], on: "page", by: measures.measureHeaderTitle },
    { id: "rail-across", rule: "a rail too long for the window lies across the footer's band, by its middle", doc: "AI 9 s4, \"A rail too long for the window\"", sizes: ["laptop", "laptop-small", "window-1366x640", "tablet"], on: "page", by: measures.measureRailAcross },
    { id: "resource-symbols", rule: "a Resources tile short of room shows its categories as symbols, three a row, whole rows, each named", doc: "AI 9 s4, \"A Resources tile short of room\"; AI 9 s4, \"Larger symbols where a tile has the room\"", sizes: ["phone", "sideways", "laptop", "laptop-small", "tablet", "tablet-upright"], on: "page", by: measures.measureResourceSymbols },
    { id: "resource-symbols-layer", rule: "a Resources tile short of room shows its categories as symbols, three a row, whole rows, each named", doc: "AI 9 s4, \"A Resources tile short of room\"", sizes: ["phone", "laptop", "tablet"], on: "layer", by: measures.measureResourceSymbols },
    { id: "link-in-line-size", parts: "shared", rule: "a link in a line of text is the line's size", doc: "AI 9 s6, \"A link in a line of text\" (owner, 2026-12-10: Terms and Privacy beside the copyright line)", sizes: ["phone", "sideways", "laptop"], on: "layer", by: measures.measureLinkInLineSize },
    { id: "landing-link-in-line-size", rule: "a link in a line of text is the line's size", doc: "AI 9 s6, \"A link in a line of text\"; AI 9 s4, \"The Landing page\"", sizes: ["phone", "sideways", "laptop"], on: "place", by: acts.landingPage },
    { id: "landing-name", rule: "an Organisation's name ends before its arrow", doc: "AI 9 s4, \"The Landing page\"", sizes: ["phone", "laptop"], on: "place", by: acts.landingPage },
    { id: "landing-examples", rule: "an example Organisation is plain text, unnumbered, with no x and \"Example\" after its name", doc: "Interface 12 s7, \"The examples\"; owner, 2026-12-09, item 17", sizes: ["phone", "laptop"], on: "place", by: acts.landingPage },
    { id: "landing-phone-buttons", rule: "a phone's Landing buttons are their symbols alone, in the header buttons' box", doc: "AI 9 s4, \"The Landing page\"", sizes: ["phone"], on: "place", by: acts.landingPage },
    { id: "capability-arrows", rule: "a Capability page's arrows stand between its rows of Systems", doc: "AI 9 s10, \"On a Capability's page the arrows stand between the Systems' rows\"", sizes: ["window-1870x1000", "window-1366x768"], on: "place", by: acts.capabilityArrows },
    { id: "systems-centred", rule: "a Capability's Systems centred, with no frame and no title", doc: "AI 9 s4, \"A System's tile on its Capability's page\"; owner 2026-12-02", sizes: LAPTOPS, on: "place", by: acts.foundationSystems },
    { id: "capability-title-centred", rule: "a Capability's title with its symbol and \"i\" on the page's middle", doc: "AI 9 s4, \"A Capability's title on a laptop or tablet\"", sizes: LAPTOPS, on: "place", by: acts.foundationSystems },
    { id: "systems-fill", rule: "a Capability's Systems fill the laptop's room, gaps in proportion", doc: LAPTOP_ROUND, sizes: LAPTOPS, on: "place", by: acts.foundationSystems },
    { id: "system-symbol", rule: "a grown System's symbol on its drawn size, the tiles one size and level, the title's help an \"i\"", doc: "AI 9 s4, \"A System's symbol on a laptop's grown tiles\"", sizes: LAPTOPS, on: "place", by: acts.foundationSystems },
    { id: "workbook-back", rule: "the page's Back arrow starts on the logo's left edge", doc: LAPTOP_ROUND + " (item 1, the Workbook)", sizes: LAPTOPS, on: "place", by: acts.workbookBand, same: "back-under-logo" },
    { id: "workbook-top-band", rule: "a card has its top title band", doc: LAPTOP_ROUND + " (item 2, the Workbook)", sizes: LAPTOPS, on: "place", by: acts.workbookBand, same: "card-top-band" },
    { id: "band-heights", rule: "the Workbook's and Handbook's title bands are one height", doc: "AI 9 s4, \"The Workbook and the Handbook\"; owner 2026-12-03", sizes: LAPTOPS, on: "place", by: acts.bandHeights },
    { id: "settings-cell-width-step", rule: "a number cell is one of the width steps or fills its column", doc: "AI 9 s4, the width steps (Library 2, VAR019); owner 2026-12-08, the Settings cells", sizes: ["phone", "sideways", "laptop", "tablet"], on: "place", by: acts.settingsCells },
    { id: "settings-money-one-size", rule: "every money cell of Settings is one size", doc: "Library 2, VAR019 width step (owner, 2026-12-10: \"At the Settings page, all the related cells (money £) should have the same size.\")", sizes: ["phone", "sideways", "tablet", "laptop", "window-2040x1110"], on: "place", by: acts.settingsMoneyOneSize },
    { id: "settings-table-head-band", rule: "a Settings table's head row is tinted; an app fee's name and note are text", doc: "AI 9 s4, \"The cell-size round (2026-12-09)\"; AI 9 s8, the tint hierarchy (Card ground: a table's column-head row); owner 2026-12-09, Settings' Assets and Channel Fees", sizes: ["phone", "laptop"], on: "place", by: acts.settingsTables },
    { id: "settings-level", rule: "Settings' title stands level with its panels' titles", doc: LAPTOP_ROUND + " (item 3)", sizes: LAPTOPS, on: "place", by: acts.settingsLevel },
    { id: "settings-stages", rule: "a stage's values stand in one column", doc: "AI 9 s4, \"Settings' tables, one structure (round 21)\"; owner 2026-12-02", sizes: ["phone"], on: "place", by: acts.settingsStages },

    { id: "settings-section-band", rule: "each Settings section's name stands on the section band", doc: "AI 9 s4, \"Settings on every screen (round 18)\"", sizes: ["phone", "sideways", "laptop", "tablet"], on: "place", by: acts.settingsBands },
    { id: "settings-asset-band", rule: "an asset group stands on a card's question band, its name 12px under the band's top", doc: "AI 9 s4, \"Settings on every screen (round 18)\"", sizes: ["phone", "sideways", "laptop", "tablet"], on: "place", by: acts.settingsBands },
    { id: "phone-only-control", rule: "a control meant for a phone is drawn on a phone only", doc: "AI 9 s4, \"Cards, dialogs and Settings (round 16)\"", sizes: ["phone", "sideways", "laptop", "tablet"], on: "place", by: acts.settingsPhoneBack },
    { id: "figures-grouped", rule: "a money figure is grouped (13,000)", doc: "AI 9 s4, \"Cards, dialogs and Settings (round 16)\"", sizes: ["phone", "laptop"], on: "layer", by: measures.measureFiguresAndDates },
    { id: "dates-day-first", rule: "a date reads day first", doc: "AI 9 s4, \"Cards, dialogs and Settings (round 16)\"", sizes: ["laptop"], on: "layer", by: measures.measureFiguresAndDates },
    { id: "phone-title-gaps", rule: "the Back arrow, the page's symbol and the title stand 12px apart", doc: "AI 9 s4, \"A phone's title row, band and scrolling\"", sizes: ["phone", "phone-narrow"], on: "page", by: acts.phoneTitleRow },
    { id: "phone-title-button", rule: "a button beside the title is never taller than the title's line", doc: "AI 9 s4, \"A phone's title row, band and scrolling\"", sizes: ["phone", "phone-narrow"], on: "page", by: acts.phoneTitleRow },
    { id: "phone-scroll-marker", rule: "a page or layer more than a screen and a fifth long shows a scroll marker at the right edge", doc: "AI 9 s4, \"A phone's title row, band and scrolling\"", sizes: ["phone", "phone-narrow"], on: "page", by: measures.measureScrollMarker },
    { id: "phone-layer-scroll-marker", rule: "a page or layer more than a screen and a fifth long shows a scroll marker at the right edge", doc: "AI 9 s4, \"A phone's title row, band and scrolling\"", sizes: ["phone", "phone-narrow"], on: "layer", by: measures.measureScrollMarker },
    { id: "phone-title-place", rule: "the title's words stand one distance under the header on every page", doc: "AI 9 s4, \"A phone's title row, band and scrolling\"", sizes: ["phone", "phone-narrow"], on: "set", fact: "title under the header", by: acts.phoneTitleRow },
    { id: "phone-calendar", rule: "the phone's Calendar is one layout wherever it opens", doc: "AI 9 s4, \"A phone's Calendar and a card's stacked rows (round 13)\"", sizes: ["phone"], on: "place", by: acts.phoneCalendar },
    { id: "plan-milestone-rows", rule: acts.PLAN_MILESTONE_ROWS, doc: "AI 9 s8, the x column; owner 2026-12-08, \"The + and x buttons should align to the x cards button\"", sizes: ["laptop", "phone", "sideways"], on: "place", by: acts.planMilestoneRows },
    { id: "title-menu-card", rule: acts.TITLE_MENU_CARD, doc: "AI 9 s12, \"The filter and sort window\"; AI 9 s4, a picker as wide as its longest option; owner 2026-12-08, \"Check the segment's drop-down cell size and style\"", sizes: ["laptop", "phone", "sideways"], on: "place", by: acts.titleMenuCard },
    { id: "title-menu-pitch", rule: acts.TITLE_MENU_PITCH, doc: "AI 9 s12, \"One 32px pitch\"; AI 9 s6, \"The label arrow\" (owner, 2026-12-12: \"Check the gap in the list\")", sizes: ["laptop", "phone", "sideways"], on: "place", by: acts.titleMenuCard },
    { id: "stray-key-no-ring", rule: acts.STRAY_KEY_RING, doc: "AI 9 s6, \"Every focus ring reads 3:1\" (owner, 2026-12-12: \"Why is a wireframe appearing around different components?\")", sizes: ["laptop"], on: "place", by: acts.titleMenuCard },
    { id: "panels-over-layers", rule: acts.PANELS_OVER_LAYERS, doc: "AI 9 s10, \"The side panels and the layer ladder\"", sizes: ["laptop", "phone"], on: "place", by: acts.panelsOverLayers },
    { id: "calendar-month", rule: acts.CALENDAR_PART_RULES.month, doc: "AI 9 s15, \"The Calendar's month\"", sizes: ["phone", "laptop"], on: "place", by: acts.calendarParts },
    { id: "calendar-day-list", rule: acts.CALENDAR_PART_RULES.day, doc: "AI 9 s15, \"The Calendar's month\"", sizes: ["phone", "laptop"], on: "place", by: acts.calendarParts },
    { id: "calendar-note-tone", rule: acts.CALENDAR_PART_RULES.tone, doc: "AI 9 s6, \"Calendar button (inside a date or month cell)\"; Interface 5, R4", sizes: ["phone", "laptop"], on: "place", by: acts.notesPanelNote },
    { id: "note-card-tint", rule: acts.CALENDAR_PART_RULES.tint, doc: "AI 9 s8, \"Every tint has a reason\"", sizes: ["phone", "laptop"], on: "place", by: acts.calendarParts },
    { id: "notes-card-tint", rule: acts.CALENDAR_PART_RULES.tint, doc: "AI 9 s8, \"Every tint has a reason\"", sizes: ["phone", "laptop"], on: "place", by: acts.notesPanelNote },
    { id: "calendar-entry", rule: acts.CALENDAR_PART_RULES.entry, doc: "AI 9 s15, \"A note on any day of the Calendar\"", sizes: ["phone", "laptop"], on: "place", by: acts.calendarParts },
    { id: "stacked-rows", rule: "a stacked row stands over its cell, from the card's left edge to the name cell's right edge", doc: "AI 9 s4, \"A phone's Calendar and a card's stacked rows (round 13)\"", sizes: ["phone"], on: "layer", by: measures.measureStackedRows },
    { id: "static-name-edge", rule: "a card name in words starts on the labels' edge", doc: "AI 9 s4, \"A phone's Calendar and a card's stacked rows (round 13)\"", sizes: ["phone"], on: "layer", by: measures.measureStackedRows },
    { id: "settings-band-48", rule: "every Settings section band is 48px", doc: "AI 9 s4, \"Settings as one sheet (round 20)\"", sizes: ["phone", "sideways", "laptop"], on: "place", by: acts.settingsSheet },
    { id: "settings-order", rule: "Settings' sections stand in the order of the work", doc: "AI 9 s4, \"Settings as one sheet (round 20)\"", sizes: ["laptop"], on: "place", by: acts.settingsSheet },
    { id: "settings-no-table-reset", rule: "no table-wide Reset in a Settings table", doc: "AI 9 s4, \"Settings' row Resets (round 22)\"", sizes: ["phone", "laptop"], on: "place", by: acts.settingsSheet },
    { id: "settings-row-reset-gap", rule: "a row's Reset stands 6px after its name and its \"i\"", doc: "AI 9 s4, \"Settings' row Resets (round 22)\"", sizes: ["phone", "laptop"], on: "place", by: acts.settingsSheet },

    { id: "settings-one-set-of-columns", rule: "Settings' tables share one set of columns", doc: "AI 9 s4, \"Settings' columns (round 19)\"", sizes: ["laptop"], on: "place", by: acts.settingsSheet },
    { id: "settings-cell-12-in", rule: "a Settings cell's content stands 12px in from its column's edge", doc: "AI 9 s4, \"Settings' columns (round 19)\"", sizes: ["laptop"], on: "place", by: acts.settingsSheet },

    // ---- The desktop pages, beside the probe (run.mjs, runLayoutCheck: each example, every page; widths and modes as the run asks). ----
    { id: "hover-reacts", rule: "reacts on hover: ", prefix: true, doc: "AI 9 s6, \"Interactions: one set of reactions per kind\"", sizes: ["desktop"], on: "desktop", by: "checkReactions" },
    { id: "hover-list-item", rule: "reacts on hover: list item", doc: "AI 9 s6, \"Item of a page tile's list\"", sizes: ["desktop"], on: "desktop", by: "checkReactions" },
    { id: "hover-i", rule: "reacts on hover: i", doc: "AI 9 s6, \"\"i\" of a coloured card\"", sizes: ["desktop"], on: "desktop", by: "checkReactions" },
    { id: "hover-one", rule: "one reaction per kind: ", prefix: true, doc: "AI 9 s6, \"Interactions: one set of reactions per kind\"", sizes: ["desktop"], on: "desktop", by: "checkReactions" },
    { id: "one-x", rule: "the one x (as a Legal Entity card's)", doc: "AI 9 s6, \"Interactions\", the one x", sizes: ["desktop"], on: "desktop", by: "checkRemoveLook" },
    { id: "chapters-alike", rule: "every chapter is drawn alike", doc: "AI 9 s23, \"One shape for every page of chapters\"", sizes: ["desktop"], on: "desktop", by: "checkChapters" },
    { id: "rail-lit-name", rule: "the rail holds its lit name", doc: "AI 9 s10, rails", sizes: ["desktop"], on: "desktop", by: "checkChapters" },
    { id: "dialog-at-frame-top", rule: "every dialog opens at its frame's top", doc: "AI 9 s8, the dialog", sizes: ["desktop"], on: "desktop", by: "checkDialogLevel" },
    { id: "scrolled-dialog-top", rule: "a dialog opened from a scrolled page stands 12px under the page title's underline", doc: "AI 9 s18, the stacked page (2)", sizes: ["desktop"], on: "desktop", by: "checkScrolledDialog" },
    { id: "scrolled-dialog-tab", rule: "a dialog opened from a scrolled page has its tab 12px under its top", doc: "AI 9 s18, the stacked page (2)", sizes: ["desktop"], on: "desktop", by: "checkScrolledDialog" },
    { id: "long-tab-opens", rule: "a dialog with a long tab opens in a short window, and the page stands", doc: "AI 9 s18, \"A long tab in a short window\"", sizes: ["desktop"], on: "desktop", by: "checkLongRail", pages: /^Strategy System$/ },
    { id: "long-tab-rest", rule: "a long tab comes to rest", doc: "AI 9 s18, \"A long tab in a short window\"", sizes: ["desktop"], on: "desktop", by: "checkLongRail", pages: /^Strategy System$/ },
    { id: "tooltip-beside", rule: "a tooltip stands beside its trigger", doc: "Interface 8", sizes: ["desktop"], on: "desktop", by: "checkTooltips" },
    { id: "tooltip-place", rule: "a tooltip stands 6px above its trigger, on its left edge (under it only where there is no room)", doc: "Interface 8", sizes: ["desktop"], on: "desktop", by: "checkTooltips" },
    { id: "tooltip-one", rule: "a rail's bullet shows the app's one tooltip, never a tip of its own", doc: "Interface 8", sizes: ["desktop"], on: "desktop", by: "checkTooltips" },
    { id: "tooltip-no-underline", rule: "a tooltip's text has no underline", doc: "Interface 8", sizes: ["desktop"], on: "desktop", by: "checkTooltips" },
    { id: "real-mouse-box", rule: "a list item of a first-row tile has a box at the top of the page", doc: "AI 9 s18, \"The real mouse\"", sizes: ["desktop"], on: "desktop", by: "checkRealMouse", pages: /Infrastructure/ },
    { id: "real-mouse-in-view", rule: "a list item of a first-row tile stays in view under the pointer", doc: "AI 9 s18, \"The real mouse\"", sizes: ["desktop"], on: "desktop", by: "checkRealMouse", pages: /Infrastructure/ },
    { id: "real-mouse-still", rule: "a press on a list item does not move it from under the pointer", doc: "AI 9 s18, \"The real mouse\"", sizes: ["desktop"], on: "desktop", by: "checkRealMouse", pages: /Infrastructure/ },
    { id: "real-mouse-opens", rule: "a real click on a list item of a first-row tile opens its card", doc: "AI 9 s18, \"The real mouse\"", sizes: ["desktop"], on: "desktop", by: "checkRealMouse", pages: /Infrastructure/ },
    { id: "real-mouse-enter", rule: "Enter on a list item opens its card", doc: "AI 9 s18, \"The real mouse\"", sizes: ["desktop"], on: "desktop", by: "checkRealMouse", pages: /Infrastructure/ },
    { id: "real-mouse-default", rule: "closing returns to the default page: no tile stays grown", doc: "AI 9 s18, \"The real mouse\"", sizes: ["desktop"], on: "desktop", by: "checkRealMouse", pages: /Infrastructure/ },
    { id: "real-mouse-no-ring", rule: "closing a mouse-opened card draws no ring on its opener", doc: "AI 9 s18, \"The real mouse\"", sizes: ["desktop"], on: "desktop", by: "checkRealMouse", pages: /Infrastructure/ },
    { id: "real-mouse-key-ring", rule: "closing a keyboard-opened card draws no ring on its opener either (the owner's rule)", doc: "AI 9 s18, \"The real mouse\"", sizes: ["desktop"], on: "desktop", by: "checkRealMouse", pages: /Infrastructure/ },
    { id: "real-mouse-key-grow", rule: "closing a keyboard-opened card grows no tile", doc: "AI 9 s18, \"The real mouse\"", sizes: ["desktop"], on: "desktop", by: "checkRealMouse", pages: /Infrastructure/ }
];

/** The row a finding belongs to: by its words (a prefix row by their start), among the rows of the measure or act that found it. */
export function rowOf(finding, rows) {
    // (A row of the exact words first: "reacts on hover: i" is its own row, not the prefix row's.)
    return rows.find(row => !row.prefix && row.rule === finding.rule) ?? rows.find(row => row.prefix && String(finding.rule).startsWith(row.rule));
}

/** The rows for a size and a kind of place. */
export function rowsFor(size, on) {
    return RULES.filter(row => row.on === on && row.sizes.includes(size));
}

/** The sizes any row runs at, in the table's order. */
export function sizesUsed() {
    return Object.keys(SIZES).filter(size => RULES.some(row => row.sizes.includes(size)));
}

/**
 * AI 9 ROWS CHECKED OUTSIDE THIS TABLE (coverage.mjs): the row's name, as AI 9 writes it, and what checks it -- the probe's rulebook (layout-probe.js, run by
 * run.mjs at the desktop widths), the Screens comparison of every pull request (screens.mjs), or a test.
 */
export const COVERED = {
    "Proximity": "probe: \"label gap (6) and row gap (12, or 24 across a dividing rule) in every card\" (AI 9 s18, Rules checked)",
    "Right-sized controls": "probe: \"control width is a size step\"",
    "Readability": "probe: \"a tile's list text holds 4.5:1 on the tile\", \"a box name over a floating card holds 4.5:1\"",
    "Noise": "Review (AI 2 s13): a principle judged on the screen, no one measure",
    "Related to the answers": "Review (AI 2 s13): a principle about content, no one measure",
    "arrow 36": "probe: \"a founder's fold arrow keeps the standard 36px size\"",
    "XS": "probe: \"control width is a size step\"",
    "Code": "probe: \"control width is a size step\"",
    "Date": "probe: \"control width is a size step\"",
    "S": "probe: \"control width is a size step\"",
    "M": "probe: \"control width is a size step\"",
    "L": "probe: \"control width is a size step\"",
    "Column": "probe: \"control width is a size step\"",
    "Master tile side": "probe: \"a chapter's master tiles are min((the box's width - the gap) / 2, --quad-max-side) a side\"; rule table `master-square`",
    "Page width (the title rule)": "Screens: a computed width; every change shows at the five Screens sizes",
    "Rail room at each end of the rule": "probe: \"a page rail is the dots-only or the named width\"",
    "A frame's padding and edge": "probe: \"a chapter of master tiles hugs them (two sides, the gap, its padding)\"",
    "Between two chapters, between two tiles, under a frame's head": "probe: \"card tiles are 12px apart\", page grid gaps (12)",
    "A frame's head (its title)": "Screens: one token (--section-head-height), checked by tokens:check",
    "The page's head": "probe: \"a card starts 12px under the page heading's underline\"",
    "First tile row's top": "probe: \"a card starts 12px under the page heading's underline\"",
    "A lone chapter": "probe: \"a chapter of master tiles hugs them\"",
    "The type": "Screens: the fluid scale is tokens (tokens:check); every computed size is compared",
    "The footer's band": "probe: \"a card ends 12px above the footer at the lowest\"",
    "Rails and arrows": "probe: \"a page rail's arrow is centred on its rail\"",
    "Arrow level": "rule table `capability-arrows`",
    "A text tile's last line": "probe: \"a tile's list items are one line each (two where a forced break is) and inside the list\"",
    "A tile with too little room": "probe: \"a tile's list shows at least one line\"",
    "The tiers": "rule table `landscape-no-scroll`; probe: \"a page of tiles whose chapters fit above the footer does not scroll\"",
    "A tile's content": "probe: \"a tile's list starts 12px under the title's underline\", \"a tile's symbol stands 12px under its title's rule\"",
    "Titles on a page": "probe: \"a Master Tile's title wraps before it is cut, three lines at most\"",
    "The Workbook and the Handbook": "rule table `band-heights`",
    "A tile under the pointer": "probe: the hover reactions (\"a page tile grows\")",
    "The page's symbol": "Screens: a drawn size from the ink; every change shows",
    "Spacing between list lines": "probe: \"a tile's list items are one line each ... and inside the list\"",
    "A dialog's height": "probe: \"a card ends 12px above the footer at the lowest\"",
    "A card's length (floating cards and dialogs)": "probe: \"a card ends 12px above the footer at the lowest\", \"a card's body does not scroll on its own\"",
    "A dialog's titles that do not fit": "probe: \"a section tile's title is inside its square\"",
    "Window": "Screens: a record of the sizes measured on that screen, not a rule of its own; the five Screens sizes (phones and tablets both ways, the laptop) are compared on every pull request",
    "Phone 390 x 844 (upright)": "Screens: a record of the sizes measured on that screen, not a rule of its own; the five Screens sizes (phones and tablets both ways, the laptop) are compared on every pull request",
    "Phone 412 x 915 (upright)": "Screens: a record of the sizes measured on that screen, not a rule of its own; the five Screens sizes (phones and tablets both ways, the laptop) are compared on every pull request",
    "Phone 844 x 390 (sideways)": "Screens: a record of the sizes measured on that screen, not a rule of its own; the five Screens sizes (phones and tablets both ways, the laptop) are compared on every pull request",
    "Tablet 768 x 1024 (upright)": "Screens: compared at this very size on every pull request (since 2026-12-06); the five Screens sizes (phones and tablets both ways, the laptop) are compared on every pull request",
    "Tablet 820 x 1180 (upright)": "Screens: a record of the sizes measured on that screen, not a rule of its own; the five Screens sizes (phones and tablets both ways, the laptop) are compared on every pull request",
    "Tablet 1024 x 768 (sideways)": "Screens: compared at this very size on every pull request (since 2026-12-06); the five Screens sizes (phones and tablets both ways, the laptop) are compared on every pull request",
    "Laptop 1024 x 768": "Screens: compared at this very size on every pull request (since 2026-12-06); the five Screens sizes (phones and tablets both ways, the laptop) are compared on every pull request",
    "Tablet 1180 x 820 (sideways)": "Screens: a record of the sizes measured on that screen, not a rule of its own; the five Screens sizes (phones and tablets both ways, the laptop) are compared on every pull request",
    "Laptop 1280 x 800": "Screens: a record of the sizes measured on that screen, not a rule of its own; the five Screens sizes (phones and tablets both ways, the laptop) are compared on every pull request",
    "Laptop 1366 x 768": "Screens: a record of the sizes measured on that screen, not a rule of its own; the five Screens sizes (phones and tablets both ways, the laptop) are compared on every pull request",
    "Monitor 1536 x 864": "Screens: a record of the sizes measured on that screen, not a rule of its own; the five Screens sizes (phones and tablets both ways, the laptop) are compared on every pull request",
    "Monitor 1920 x 1080 and wider": "Screens: a record of the sizes measured on that screen, not a rule of its own; the five Screens sizes (phones and tablets both ways, the laptop) are compared on every pull request",
    "Text box (input, textarea)": "rule table `hover-reacts`, `hover-one` (the text box)",
    "Text holder (an image's name and description, one box)": "rule table `hover-reacts` (the text holder)",
    "Picker": "rule table `hover-reacts` (the picker)",
    "Tick box": "rule table `hover-reacts` (the tick box)",
    "Radio (RadioChoice)": "rule table `hover-reacts` (the radio)",
    "Add button": "rule table `hover-reacts` (the add button)",
    "x (remove)": "rule table `hover-one`, `one-x`",
    "\"+\" box (a page tile's, 36px; the Activity card's Add Team, 32px)": "probe: \"a tile's + box is a 32px square\", \"a tile's + box stands at its lower right, 12px from the edges\"",
    "Label arrow (beside a label or a card title)": "probe: \"a title arrow is centred on its title's line\", \"a title arrow's glyph is the title's size\"; rule table `fold-arrow-line`",
    "Fold arrow (FoldArrow, 36px)": "probe: \"a founder's fold arrow keeps the standard 36px size\"",
    "Page tile (its slot: button, list, \"+\")": "probe: \"a page tile's slot is the tile's size\"",
    "A child's name (the link to its parent)": "probe: \"a child's name text starts at the name cell's left edge\", \"the link of a child opens it with its parent\"",
    "Line under a parent's Status (\"Open Activity “...”\", an alarm when the child holds details)": "probe: \"a parent says ONE thing under its Status: Open Activity “...”\""
};
