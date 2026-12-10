/**
 * The colour tokens: the one source of src/styles/colors.generated.css,
 * of the contrast report and of the DTCG export. Change a colour here
 * and run `npm run tokens`; the generator fails when a pair of colours
 * that meet misses its contrast in any reading mode.
 *
 * The reading modes are light, dark and sepia. Auto is not a fourth
 * set of colours: ThemeService turns it into light or dark by the
 * system's setting before the first paint, so it draws the dark or the
 * light tokens.
 *
 * Every colour the stylesheets draw with is one of these tokens; no
 * rule names a colour of its own. A token is named for its role and
 * what it colours: text-* is text, bg-* a background, line-* a border,
 * rule or ring, shadow-* a shadow. A colour used both as text and as a
 * line has one token per role, so dark mode can lighten the text and
 * keep the fill.
 *
 * What is authored here, in four parts:
 *   modeSources  every token's value, written out for each mode (dark
 *                and sepia only those that differ from light), in the
 *                groups and with the notes the CSS had;
 *   cardTint     the System colour families: a saturation and a
 *                lightness per role and mode, completed at use with
 *                the hue of the card (hue x role x mode);
 *   seeds        the four anchors of a mode: paper, ink, accent and
 *                the neutral card ground;
 *   pairs        which colours meet and the contrast each pair holds.
 *
 * The values were read from the hand-written colors.css of 2026-10-14
 * and proved equal to it (tools/scripts/tokens/compare.mjs). They are not
 * yet derived from the seeds: that would change values.
 */
import { PALETTE } from "../../framework/engine/Palette.ts";

export const MODES = ["light", "dark", "sepia"] as const;
export type Mode = (typeof MODES)[number];

/** One declaration: the token's name (without the leading --) and its value. */
type TokenEntry = readonly [name: string, value: string];

/** Tokens that sit together in the CSS, under one note. */
interface TokenGroup {
    readonly note?: string;
    readonly tokens: readonly TokenEntry[];
}

/** One reading mode's block of tokens. */
interface ModeSource {
    /** The rule's selector. Light also sits on the Business Documents, which stay on white paper in every mode. */
    readonly selector: string;
    /** The block's title (first line) and description. */
    readonly note: string;
    /** Declarations that are not tokens (color-scheme). */
    readonly properties: readonly (readonly [name: string, value: string])[];
    readonly groups: readonly TokenGroup[];
    /** Light only: tokens declared on :root alone, not on the Business Documents (they inherit the page's value in every mode). */
    readonly rootGroups?: readonly TokenGroup[];
}

/** The seven soft hues a card, Segment or Theme can take (one list with the app's). */
export const hues = PALETTE;

export const modeSources: Record<Mode, ModeSource> = {
    light: {
        selector: ":root, .business-documents-page, .business-documents .tab-list-tab-active, .business-document, .business-canvas, .business-forecast-table-wrap",
        note: "Colours\nEvery colour the stylesheets draw with is one of these tokens;\nno rule names a colour of its own. A token is named for its role\nand what it colours:\n--text-*   text           --line-*    borders, rules, rings\n--bg-*     backgrounds    --shadow-*  shadows\nA colour used both as text and as a line (the blue #0b57d0 is a\nlink, a border and a fill) has one token per role, so dark mode\ncan lighten the text and keep the fill.\n--theme-*-* are the System colour families: \"saturation\nlightness\" pairs that a rule completes with the hue of the card,\nSegment or Theme it sits in:\nhsl(var(--strategy-theme-hue, 0) var(--theme-bg-ground))\nThe hue is always one of the seven soft hues of the palette\n(src/framework/engine/Palette.ts: sky, periwinkle, teal, sage,\nlavender, rose, terracotta), so these families,\nlight and dark, are the palette's ground, tint, bar fill,\nborder and label ink.\nThe same values are declared again on the Business Documents\n\"paper\" (the Plan, the Canvas and the Forecast tables): a\ndocument stays a document, on white, in either theme.",
        properties: [],
        groups: [
            {
                note: "Text: body copy, labels, links and coloured words.",
                tokens: [
                    ["text-add", "#25984d"],
                    ["text-added", "#0f662f"],
                    ["text-black", "#000000"],
                    ["text-body", "#242424"],
                    ["text-button-hover", "#0b57d0"],
                    ["text-caution-ink", "#732406"],
                    ["text-danger", "#b00020"],
                    ["text-danger-alt", "#7f0917"],
                    ["text-danger-deep", "#c2162a"],
                    ["text-deep", "#16181c"],
                    ["text-default", "#1d2431"],
                    ["text-completed-ink", "#3f4249"],
                    ["text-error", "#3f4249"],
                    ["text-error-detail", "#9498a0"],
                    ["text-faint", "#666d7a"],
                    ["text-flag", "#932f07"],
                    ["text-good", "#067e39"],
                    ["text-holds", "#067e39"],
                    ["text-met-ink", "#025122"],
                    ["text-muted", "#52555c"],
                    ["text-navy", "#16181c"],
                    ["text-note", "#5d3a04"],
                    ["text-on-fill", "#ffffff"],
                    ["text-over", "#7f0917"],
                    ["text-primary", "#0b57d0"],
                    ["text-primary-deep", "#023a94"],
                    ["text-primary-ink", "#023a94"],
                    ["text-quiet", "#9498a0"],
                    ["text-readonly", "#3f4249"],
                    ["text-secondary", "#3f4249"],
                    ["text-short-ink", "#732406"],
                    ["text-soft", "#303339"],
                    ["text-strong", "#1d2431"],
                    ["text-subtle", "#5f6672"],
                    ["text-totals-ok", "#0f662f"],
                    ["text-warn", "#732406"],
                ]
            },
            {
                note: "Backgrounds: the page, surfaces and cards, tints, fills and chart series.",
                tokens: [
                    ["bg-add", "#25984d"],
                    ["bg-add-tile", "#eff0f1"],
                    ["bg-add-tint", "#eef8f0"],
                    ["bg-budget", "#4f46e5"],
                    ["bg-button-hover", "#f0f5ff"],
                    ["bg-canvas-highlight", "#eff0f1"],
                    ["bg-capacity-ok", "#eff0f1"],
                    ["bg-capacity-short", "#fbf4ec"],
                    ["bg-caution", "#b13d10"],
                    ["bg-caution-tint", "#fdf9f5"],
                    ["bg-chart", "#eff0f1"],
                    ["bg-danger", "#b00020"],
                    ["bg-danger-alt", "#7f0917"],
                    ["bg-danger-deep", "#c2162a"],
                    ["bg-danger-pressed", "#7f0917"],
                    ["bg-danger-strong", "#c2162a"],
                    ["bg-danger-tint", "#fef2f1"],
                    ["bg-danger-tint-alt", "#ffebe9"],
                    ["bg-completed-card", "#eff0f1"],
                    ["bg-completed-ground", "#eff0f1"],
                    ["bg-completed-hover", "#e3e4e7"],
                    ["bg-faint", "#666d7a"],
                    ["bg-financial-good", "#0ca30c"],
                    ["bg-financial-grid", "#e5e4e0"],
                    ["bg-financial-in", "#2a78d6"],
                    ["bg-financial-out", "#eb6834"],
                    ["bg-financial-risk", "#d03b3b"],
                    ["bg-frost", "rgba(255, 255, 255, 0.55)"],
                    ["bg-frost-60", "rgba(255, 255, 255, 0.6)"],
                    ["bg-good", "#067e39"],
                    ["bg-hairline", "#e3e4e7"],
                    ["bg-help", "#fdf9f5"],
                    ["bg-highlight", "#eef8f0"],
                    ["bg-holds", "#f7fcf7"],
                    ["bg-hover", "#eff0f1"],
                    ["bg-list-hover", "rgba(22, 24, 28, 0.06)"],
                    ["bg-list-selected", "rgba(22, 24, 28, 0.1)"],
                    ["bg-info", "#0b57d0"],
                    ["bg-met", "#0f662f"],
                    ["bg-mark-preview", "#ffffff"],
                    ["bg-met-tint", "#e6f5e8"],
                    ["bg-navy", "#16181c"],
                    ["bg-navy-hover", "#1d2431"],
                    ["bg-neutral", "#f3f4f6"],
                    ["bg-note", "#fbf4ec"],
                    ["bg-over", "#ffebe9"],
                    ["bg-overlay", "rgba(0, 0, 0, 0.35)"],
                    ["bg-pace", "#eff0f1"],
                    ["bg-page", "#ffffff"],
                    ["bg-panel", "#fafafa"],
                ]
            },
            {
                note: "The neutral card ground: white boxes stand out on it; every text\ntoken keeps 4.5:1 on it (the faint one as --text-faint-on-tint).",
                tokens: [
                    ["bg-card-tint", "#f3f4f6"],
                    ["text-faint-on-tint", "#5f6672"],
                    ["bg-primary", "#0b57d0"],
                    ["bg-primary-a35", "rgba(11, 87, 208, 0.35)"],
                    ["bg-primary-faint", "#eff0f1"],
                    ["bg-primary-hover", "#0b4cb6"],
                    ["bg-primary-hover-alt", "#023a94"],
                    ["bg-primary-selected", "#d7e6fe"],
                    ["bg-primary-selected-hover", "#c8dcfd"],
                    ["bg-primary-tint", "#f0f5ff"],
                    ["bg-primary-tint-head", "#e8f1ff"],
                    ["bg-primary-tint-hover", "#e8f1ff"],
                    ["bg-quiet", "#9498a0"],
                    ["bg-rail-bloom", "#d9dbde"],
                    ["bg-rail-dot", "#adccff"],
                    ["bg-rail-dot-hover", "#5995fe"],
                    ["bg-status-ink", "#367aef"],
                    ["bg-status-ink-hover", "#0b57d0"],
                    ["bg-rail-hover-ring", "#d7e6fe"],
                    ["bg-remove", "#c2162a"],
                    ["bg-remove-disabled", "#fe8a85"],
                    ["bg-retention", "#fdf9f5"],
                    ["bg-series-3", "#1baf7a"],
                    ["bg-series-4", "#eda100"],
                    ["bg-series-5", "#e87ba4"],
                    ["bg-short-tint", "#fff2ee"],
                    ["bg-strong", "#1d2431"],
                ]
            },
            {
                note: "THE TOOLTIP (.app-tooltip, the rails' narrow labels, the noted\nfield's notes): a dark slate block on the white page, white\ntext (14.7:1), a soft shadow to lift it.",
                tokens: [
                    ["tooltip-bg", "#1d2431"],
                    ["tooltip-text", "#ffffff"],
                    ["tooltip-border", "#1d2431"],
                    ["tooltip-shadow", "0 4px 14px rgba(17, 24, 39, 0.28)"],
                    ["bg-surface", "#ffffff"],
                    ["bg-table", "#d9dbde"],
                    ["bg-table-expansion", "#eff0f1"],
                    ["bg-table-head", "#eff0f1"],
                    ["bg-total", "#eff0f1"],
                    ["bg-totals-ok", "#e6f5e8"],
                    ["bg-totals-warn", "#ffebe9"],
                    ["bg-track", "#e3e4e7"],
                    ["bg-warm", "#eff0f1"],
                    ["bg-warn", "#fbf4ec"],
                ]
            },
            {
                note: "Lines: card and box borders, rules, grid lines and focus rings.",
                tokens: [
                    ["line-add", "#25984d"],
                    ["line-add-tile", "#c8cbcf"],
                    ["line-box", "#7c818a"],
                    ["line-calendar", "#e3e4e7"],
                    ["line-capacity-ok", "#067e39"],
                    ["line-capacity-short", "#ae7117"],
                    ["line-card", "#c8cbcf"],
                    ["line-caution", "#b13d10"],
                    ["line-chart", "#fafafa"],
                    ["line-danger", "#b00020"],
                ]
            },
            {
                note: "A field or card a note links to (notepad.css): calm orange, 4.6:1 on white.",
                tokens: [
                    ["line-noted", "#d15226"],
                ]
            },
            {
                note: "Its soft outer glow: static, the same orange, faint.",
                tokens: [
                    ["glow-noted", "rgba(209, 82, 38, 0.4)"],
                ]
            },
            {
                note: "Its tint: 8% of the orange in the field's white.",
                tokens: [
                    ["bg-noted", "#eff0f1"],
                    ["line-danger-a18", "rgba(176, 0, 32, 0.18)"],
                    ["line-danger-alt", "#7f0917"],
                    ["line-danger-deep", "#c2162a"],
                    ["line-danger-strong", "#c2162a"],
                    ["line-disabled", "#9498a0"],
                    ["line-capability-input", "#7c818a"],
                    ["line-divider", "#7c818a"],
                    ["line-completed", "#7c818a"],
                    ["line-completed-ink", "#3f4249"],
                    ["line-faint", "#666d7a"],
                    ["line-financial-balance", "#3f3f3c"],
                    ["line-financial-grid", "#e5e4e0"],
                    ["line-good", "#067e39"],
                    ["line-grid", "#d9dbde"],
                    ["line-group", "#9498a0"],
                    ["line-hairline", "#7c818a"],
                    ["line-heading-rule", "#7c818a"],
                    ["line-holds", "#067e39"],
                    ["line-input-soft", "#7c818a"],
                    ["line-met", "#0f662f"],
                    ["line-navy", "#16181c"],
                    ["line-note", "#e8c399"],
                    ["line-pace", "#c8dcfd"],
                    ["line-picker", "#e3e4e7"],
                    ["line-primary", "#0b57d0"],
                    ["line-primary-a18", "rgba(11, 87, 208, 0.18)"],
                    ["line-primary-a22", "rgba(11, 87, 208, 0.22)"],
                    ["line-primary-a25", "rgba(11, 87, 208, 0.25)"],
                    ["line-primary-soft", "#85b1fc"],
                    ["line-quiet", "#9498a0"],
                    ["line-retention", "#f4e1cc"],
                    ["line-rule", "#7c818a"],
                    ["line-sheet", "#d9dbde"],
                    ["line-short", "#b13d10"],
                    ["line-slate", "#9498a0"],
                    ["line-table", "#d9dbde"],
                    ["line-totals", "#c8cbcf"],
                    ["line-warn", "#e8c399"],
                    ["line-warning-units", "#ffcdc9"],
                ]
            },
            {
                note: "Shadows and their tints.",
                tokens: [
                    ["shadow-08", "rgba(0, 0, 0, 0.08)"],
                    ["shadow-12", "rgba(0, 0, 0, 0.12)"],
                    ["shadow-18", "rgba(0, 0, 0, 0.18)"],
                    ["shadow-ink-08", "rgba(22, 24, 28, 0.08)"],
                    ["shadow-ink-12", "rgba(22, 24, 28, 0.12)"],
                    ["shadow-ink-16", "rgba(22, 24, 28, 0.16)"],
                    ["shadow-ink-18", "rgba(22, 24, 28, 0.18)"],
                ]
            },
            {
                note: "The second colour of a striped / cross-hatched action mark (global.css, .tint-pattern-*):\nthe opposite end of the lightness scale from the mark ink, >= 3:1 on the card ground.",
                tokens: [
                    ["pattern-alt", "#1b1d21"],
                ]
            },
            {
                note: "A System ground -- a card, a tint inside it, a Roadmap bar --\nis its hue mixed toward the page's paper by this much:\ncolor-mix(in srgb, hsl(hue var(--theme-bg-ground))\nvar(--theme-ground-weight), var(--theme-ground-paper))\nAll of it in light and dark, so the ground is drawn as it is;\nthe sepia theme takes part of it, so each card sits warm on\nthe paper instead of standing on it as a cold tint.",
                tokens: [
                    ["theme-ground-weight", "100%"],
                    ["theme-ground-paper", "#ffffff"],
                ]
            },
            {
                note: "A Capability or System colour used as text or a thin line is\nmixed toward the base by this much: all of it in light mode,\nso the colour is drawn as it is.",
                tokens: [
                    ["capability-ink-weight", "100%"],
                    ["capability-ink-base", "#ffffff"],
                ]
            },
            {
                note: "The same for a System's TITLE (the interview header's), which\nhas to hold 4.5:1 on the page and read as the page's ink:\nin light, the colour as it is.",
                tokens: [
                    ["capability-title-weight", "100%"],
                    ["capability-title-base", "#ffffff"],
                ]
            },
            {
                note: "A Capability or System row's text, in every list of them (the\nCapability and System lists, the rail's flyouts): its colour\ntaken 15% toward black, which holds all six Capability colours\nat 4.8:1 and more on every ground those rows stand on -- white,\nthe rail's light-blue panel, and the hover and selected grounds\nbelow on either.",
                tokens: [
                    ["capability-list-ink-weight", "85%"],
                    ["capability-list-ink-base", "#000000"],
                ]
            },
        ],
        rootGroups: [
            {
                note: "TITLES AND CAPTIONS THAT TIRE THE EYE LEAST (app-wide): the ink of a title (the page title, a column title, a section heading, a tile or box title,\na dialog title) and of a floating card's caption. Not the extremes of the theme (#111827 on white was 17.7:1, #e6e8eb on the dark page 13.8:1, the\ncaption's white on the dark scrim 20:1): a step softer, each about 10:1 to 12:1 on its ground (not over 13:1), never under 4.5:1. Body text keeps\nits own ink (--text-default). docs/ai/09-layout-rules.md, \"Titles and captions\".",
                tokens: [
                    ["title-ink", "#303339"],
                ]
            },
        ]
    },
    dark: {
        selector: ":root[data-theme=\"dark\"]",
        note: "Dark\nThe same tokens for the dark theme, set when <html> carries\ndata-theme=\"dark\" (ThemeService: the user's choice, or the\nsystem's under Auto). Dark neutrals, not black: the page at\n#121417 and cards a step lighter; text light enough for 4.5:1 on\nthe grounds it sits on. Every System colour keeps its hue: its\ngrounds and tints go dark, its text and lines go light, and a\nfilled bar or button keeps the fill that carries white text.\ncolor-scheme makes the native parts -- selects, date pickers,\ncheckboxes -- dark too.",
        properties: [["color-scheme", "dark"]],
        groups: [
            {
                note: "Text: body copy, labels, links and coloured words.",
                tokens: [
                    ["text-add", "#76c788"],
                    ["text-added", "#a6daaf"],
                    ["text-black", "#e6e8eb"],
                    ["text-body", "#e3e5e8"],
                    ["text-button-hover", "#e6e8eb"],
                    ["text-caution-ink", "#f6bc9d"],
                    ["text-danger", "#ff9b96"],
                    ["text-danger-alt", "#fdb6ac"],
                    ["text-danger-deep", "#fdb6ac"],
                    ["text-deep", "#e3e5e8"],
                    ["text-default", "#e6e8eb"],
                    ["text-completed-ink", "#d9dbdd"],
                    ["text-error", "#c8cbce"],
                    ["text-error-detail", "#94999e"],
                    ["text-faint", "#acafb5"],
                    ["text-flag", "#ff9b96"],
                    ["text-good", "#76c788"],
                    ["text-holds", "#76c788"],
                    ["text-met-ink", "#a6daaf"],
                    ["text-muted", "#c8cbce"],
                    ["text-navy", "#e0ecfe"],
                    ["text-note", "#dac99b"],
                    ["text-on-fill", "#ffffff"],
                    ["text-over", "#fdb6ac"],
                    ["text-primary", "#8ab4f8"],
                    ["text-primary-deep", "#adccff"],
                    ["text-primary-ink", "#adccff"],
                    ["text-quiet", "#94999e"],
                    ["text-readonly", "#c8cbce"],
                    ["text-secondary", "#c8cbce"],
                    ["text-short-ink", "#f6bc9d"],
                    ["text-soft", "#d9dbdd"],
                    ["text-strong", "#d9dbdd"],
                    ["text-subtle", "#acafb5"],
                    ["text-totals-ok", "#76c788"],
                    ["text-warn", "#f6bc9d"],
                ]
            },
            {
                note: "Backgrounds: the page, surfaces and cards, tints, fills and chart series.",
                tokens: [
                    ["bg-add", "#25984d"],
                    ["bg-add-tile", "#2f3338"],
                    ["bg-add-tint", "#2f3338"],
                    ["bg-budget", "#4f46e5"],
                    ["bg-button-hover", "#2f3338"],
                    ["bg-canvas-highlight", "#2f3338"],
                    ["bg-capacity-ok", "#2f3338"],
                    ["bg-capacity-short", "#2f3338"],
                    ["bg-caution", "#a34d0f"],
                    ["bg-caution-tint", "#2f3338"],
                    ["bg-chart", "#2f3338"],
                    ["bg-danger", "#9e1616"],
                    ["bg-danger-alt", "#b6322c"],
                    ["bg-danger-deep", "#b6322c"],
                    ["bg-danger-pressed", "#b6322c"],
                    ["bg-danger-strong", "#b6322c"],
                    ["bg-danger-tint", "#2f3338"],
                    ["bg-danger-tint-alt", "#3f4348"],
                    ["bg-completed-card", "#2f3338"],
                    ["bg-completed-ground", "#2f3338"],
                    ["bg-completed-hover", "#2f3338"],
                    ["bg-faint", "#65696f"],
                    ["bg-financial-good", "#019c03"],
                    ["bg-financial-grid", "#2d2d2c"],
                    ["bg-financial-in", "#2a78d6"],
                    ["bg-financial-out", "#d25117"],
                    ["bg-financial-risk", "#d03b3b"],
                    ["bg-frost", "rgba(18, 20, 23, 0.72)"],
                    ["bg-frost-60", "rgba(26, 29, 33, 0.6)"],
                    ["bg-good", "#077e39"],
                    ["bg-hairline", "#2f3338"],
                    ["bg-help", "#2f3338"],
                    ["bg-highlight", "#2f3338"],
                    ["bg-holds", "#2f3338"],
                    ["bg-hover", "#2f3338"],
                    ["bg-list-hover", "rgba(255, 255, 255, 0.06)"],
                    ["bg-list-selected", "rgba(255, 255, 255, 0.1)"],
                    ["bg-info", "#2563d8"],
                    ["bg-met", "#0f662f"],
                    ["bg-mark-preview", "#f5f5f6"],
                    ["bg-met-tint", "#2f3338"],
                    ["bg-navy", "#3f4348"],
                    ["bg-navy-hover", "#52565b"],
                    ["bg-neutral", "#2f3338"],
                    ["bg-note", "#2f3338"],
                    ["bg-over", "#2f3338"],
                    ["bg-overlay", "rgba(0, 0, 0, 0.6)"],
                    ["bg-pace", "#2f3338"],
                    ["bg-page", "#121417"],
                    ["bg-panel", "#212121"],
                ]
            },
            {
                note: "The neutral card ground: white boxes stand out on it; every text\ntoken keeps 4.5:1 on it (the faint one as --text-faint-on-tint).",
                tokens: [
                    ["bg-card-tint", "#23272c"],
                    ["text-faint-on-tint", "#acafb5"],
                    ["bg-primary", "#2563d8"],
                    ["bg-primary-a35", "rgba(37, 99, 216, 0.35)"],
                    ["bg-primary-faint", "#2f3338"],
                    ["bg-primary-hover", "#337aef"],
                    ["bg-primary-hover-alt", "#337aef"],
                    ["bg-primary-selected", "#2f3338"],
                    ["bg-primary-selected-hover", "#3f4348"],
                    ["bg-primary-tint", "#2f3338"],
                    ["bg-primary-tint-head", "#3f4348"],
                    ["bg-primary-tint-hover", "#3f4348"],
                    ["bg-quiet", "#7a7f87"],
                    ["bg-rail-bloom", "#2f3338"],
                    ["bg-rail-dot", "#2f3338"],
                    ["bg-rail-dot-hover", "#5696fe"],
                    ["bg-status-ink", "#2563d8"],
                    ["bg-status-ink-hover", "#5696fe"],
                    ["bg-rail-hover-ring", "#043c8f"],
                    ["bg-remove", "#b6322c"],
                    ["bg-remove-disabled", "#d24d44"],
                    ["bg-retention", "#2f3338"],
                    ["bg-series-3", "#039868"],
                    ["bg-series-4", "#ab7305"],
                    ["bg-series-5", "#c05781"],
                    ["bg-short-tint", "#2f3338"],
                    ["bg-strong", "#3f4348"],
                ]
            },
            {
                note: "The tooltip in dark: LIGHT on the dark page, so it stands off\nit (a grey block blended in), dark ink on it (14.9:1), a\ndarker shadow under it.",
                tokens: [
                    ["tooltip-bg", "#e6e8eb"],
                    ["tooltip-text", "#16191c"],
                    ["tooltip-border", "#ffffff"],
                    ["tooltip-shadow", "0 6px 18px rgba(0, 0, 0, 0.7)"],
                    ["bg-surface", "#1a1d21"],
                    ["bg-table", "#2f3338"],
                    ["bg-table-expansion", "#2f3338"],
                    ["bg-table-head", "#3f4348"],
                    ["bg-total", "#2f3338"],
                    ["bg-totals-ok", "#2f3338"],
                    ["bg-totals-warn", "#2f3338"],
                    ["bg-track", "#2f3338"],
                    ["bg-warm", "#2f3338"],
                    ["bg-warn", "#2f3338"],
                ]
            },
            {
                note: "Lines: card and box borders, rules, grid lines and focus rings.",
                tokens: [
                    ["line-add", "#45b164"],
                    ["line-add-tile", "#52565b"],
                    ["line-box", "#7a7f87"],
                    ["line-calendar", "#3f4348"],
                    ["line-capacity-ok", "#45b164"],
                    ["line-capacity-short", "#b59532"],
                    ["line-card", "#52565b"],
                    ["line-caution", "#e07839"],
                    ["line-chart", "#212121"],
                    ["line-danger", "#ef675b"],
                    ["line-noted", "#ee996a"],
                    ["glow-noted", "rgba(238, 153, 106, 0.28)"],
                    ["bg-noted", "#2f3338"],
                    ["line-danger-a18", "rgba(239, 103, 91, 0.18)"],
                    ["line-danger-alt", "#ff9b96"],
                    ["line-danger-deep", "#ff9b96"],
                    ["line-danger-strong", "#ff9b96"],
                    ["line-disabled", "#7a7f87"],
                    ["line-capability-input", "#65696f"],
                    ["line-divider", "#7a7f87"],
                    ["line-completed", "#7a7f87"],
                    ["line-completed-ink", "#c8cbce"],
                    ["line-faint", "#94999e"],
                    ["line-financial-balance", "#b6b6b5"],
                    ["line-financial-grid", "#414140"],
                    ["line-good", "#45b164"],
                    ["line-grid", "#3f4348"],
                    ["line-group", "#7a7f87"],
                    ["line-hairline", "#7a7f87"],
                    ["line-heading-rule", "#7a7f87"],
                    ["line-holds", "#45b164"],
                    ["line-input-soft", "#7a7f87"],
                    ["line-met", "#76c788"],
                    ["line-navy", "#c8cbce"],
                    ["line-note", "#52565b"],
                    ["line-pace", "#3f4348"],
                    ["line-picker", "#3f4348"],
                    ["line-primary", "#8ab4f8"],
                    ["line-primary-a18", "rgba(86, 150, 254, 0.18)"],
                    ["line-primary-a22", "rgba(86, 150, 254, 0.22)"],
                    ["line-primary-a25", "rgba(86, 150, 254, 0.25)"],
                    ["line-primary-soft", "#043c8f"],
                    ["line-quiet", "#7a7f87"],
                    ["line-retention", "#3f4348"],
                    ["line-rule", "#7a7f87"],
                    ["line-sheet", "#3f4348"],
                    ["line-short", "#ef675b"],
                    ["line-slate", "#7a7f87"],
                    ["line-table", "#3f4348"],
                    ["line-totals", "#3f4348"],
                    ["line-warn", "#873d06"],
                    ["line-warning-units", "#3f4348"],
                ]
            },
            {
                note: "Shadows and their tints.",
                tokens: [
                    ["shadow-08", "rgba(0, 0, 0, 0.2)"],
                    ["shadow-12", "rgba(0, 0, 0, 0.3)"],
                    ["shadow-18", "rgba(0, 0, 0, 0.45)"],
                    ["shadow-ink-08", "rgba(0, 0, 0, 0.2)"],
                    ["shadow-ink-12", "rgba(0, 0, 0, 0.3)"],
                    ["shadow-ink-16", "rgba(0, 0, 0, 0.4)"],
                    ["shadow-ink-18", "rgba(0, 0, 0, 0.45)"],
                ]
            },
            {
                note: "Borders, rules and rings.",
                tokens: [
                    ["pattern-alt", "#eff0f1"],
                ]
            },
            {
                note: "A Capability's colour (navy, green, brown, blue, orange,\npurple) is dark: as text or a line it is mixed halfway to\nwhite, so it reads on the dark ground and keeps its hue.",
                tokens: [
                    ["capability-ink-weight", "45%"],
                    ["capability-ink-base", "#ffffff"],
                ]
            },
            {
                note: "A System's title: mostly the ink, a fifth of its Capability's\ncolour -- the navy Foundation's came out a mid grey half way to\nwhite. 9.9:1 or more on the page for all six.",
                tokens: [
                    ["capability-title-weight", "20%"],
                    ["capability-title-base", "var(--text-default)"],
                ]
            },
            {
                note: "Taken 65% toward white: the navy Foundation, the darkest, holds\n5.1:1 on the selected ground over the rail's panel.",
                tokens: [
                    ["capability-list-ink-weight", "35%"],
                    ["capability-list-ink-base", "#ffffff"],
                    ["select-chevron", "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='M1 1.5 6 6.5 11 1.5' fill='none' stroke='%23e6e8eb' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E\")"],
                ]
            },
            {
                tokens: [
                    ["title-ink", "#c8cbce"],
                    ["floating-caption-ink", "#c8cbce"],
                ]
            },
        ]
    },
    sepia: {
        selector: ":root[data-theme=\"sepia\"]",
        note: "Sepia\nThe paper theme, set when <html> carries data-theme=\"sepia\" (the\nswitch's Sepia; Auto never picks it). A warm, low-glare reading\nground like natural paper: the page #f4ebdd, cards #fbf5ea, ink\n#3b2f25 and a warm brown for secondary text, every text at 4.5:1\non the grounds it sits on. The app's blue becomes a muted ink blue\n(#3e5f7e, white on it 6.6:1); success, warning and danger go warm\nand muted; neutrals, the completed grey and the highlights take\nthe paper's warmth. Every System colour keeps its hue, its inks\nand lines a little less saturated, and its grounds mixed 38%\ntoward the paper (--theme-ground-weight), so a card sits warm on\nthe page instead of standing on it as a cold pastel. Native\ncontrols stay light.",
        properties: [["color-scheme", "light"]],
        groups: [
            {
                note: "A System's title: four fifths of its Capability's colour, the\nrest the sepia ink -- as drawn, the brown and orange Capability\ncolours fell to 4.3:1 on the paper. 5.2:1 or more for all six.",
                tokens: [
                    ["capability-title-weight", "80%"],
                    ["capability-title-base", "var(--text-default)"],
                ]
            },
            {
                note: "Text: body copy, labels, links and coloured words.",
                tokens: [
                    ["text-add", "#578f63"],
                    ["text-added", "#2a633a"],
                    ["text-black", "#2c251c"],
                    ["text-body", "#3b2f25"],
                    ["text-button-hover", "#3a5a78"],
                    ["text-caution-ink", "#6a2f05"],
                    ["text-danger", "#8d3837"],
                    ["text-danger-alt", "#75201a"],
                    ["text-danger-deep", "#75201a"],
                    ["text-deep", "#2c251c"],
                    ["text-default", "#3b2f25"],
                    ["text-completed-ink", "#5c5448"],
                    ["text-error", "#5c5448"],
                    ["text-error-detail", "#85796a"],
                    ["text-faint", "#7a6653"],
                    ["text-flag", "#8d3837"],
                    ["text-good", "#2a633a"],
                    ["text-holds", "#2a633a"],
                    ["text-met-ink", "#144f27"],
                    ["text-muted", "#5c5448"],
                    ["text-navy", "#494135"],
                    ["text-note", "#494135"],
                    ["text-on-fill", "#ffffff"],
                    ["text-over", "#75201a"],
                    ["text-primary", "#3a5a78"],
                    ["text-primary-deep", "#1a456b"],
                    ["text-primary-ink", "#1a456b"],
                    ["text-quiet", "#85796a"],
                    ["text-readonly", "#5c5448"],
                    ["text-secondary", "#5c5448"],
                    ["text-short-ink", "#75201a"],
                    ["text-soft", "#494135"],
                    ["text-strong", "#3b2f25"],
                    ["text-subtle", "#75614e"],
                    ["text-totals-ok", "#2a633a"],
                    ["text-warn", "#6a2f05"],
                ]
            },
            {
                note: "Backgrounds: the page, surfaces and cards, tints, fills and chart series.",
                tokens: [
                    ["bg-add", "#578f63"],
                    ["bg-add-tile", "#e3d9cb"],
                    ["bg-add-tint", "#e3d9cb"],
                    ["bg-budget", "#4f55ad"],
                    ["bg-button-hover", "#e3d9cb"],
                    ["bg-canvas-highlight", "#e3d9cb"],
                    ["bg-capacity-ok", "#e3d9cb"],
                    ["bg-capacity-short", "#e3d9cb"],
                    ["bg-caution", "#9a5328"],
                    ["bg-caution-tint", "#e3d9cb"],
                    ["bg-chart", "#f8efe0"],
                    ["bg-danger", "#8d3837"],
                    ["bg-danger-alt", "#75201a"],
                    ["bg-danger-deep", "#75201a"],
                    ["bg-danger-pressed", "#75201a"],
                    ["bg-danger-strong", "#a34a40"],
                    ["bg-danger-tint", "#e3d9cb"],
                    ["bg-danger-tint-alt", "#d2c9bb"],
                    ["bg-completed-card", "#e3d9cb"],
                    ["bg-completed-ground", "#e3d9cb"],
                    ["bg-completed-hover", "#d2c9bb"],
                    ["bg-faint", "#7a6653"],
                    ["bg-financial-good", "#50934c"],
                    ["bg-financial-grid", "#dbcebe"],
                    ["bg-financial-in", "#4b75ab"],
                    ["bg-financial-out", "#c6795d"],
                    ["bg-financial-risk", "#ab5651"],
                    ["bg-frost", "rgba(244, 235, 221, 0.6)"],
                    ["bg-frost-60", "rgba(251, 245, 234, 0.6)"],
                    ["bg-good", "#3f774d"],
                    ["bg-hairline", "#e3d9cb"],
                    ["bg-help", "#e3d9cb"],
                    ["bg-highlight", "#e3d9cb"],
                    ["bg-holds", "#e3d9cb"],
                    ["bg-hover", "#e3d9cb"],
                    ["bg-list-hover", "rgba(59, 47, 37, 0.06)"],
                    ["bg-list-selected", "rgba(59, 47, 37, 0.1)"],
                    ["bg-info", "#416d95"],
                    ["bg-met", "#2a633a"],
                    ["bg-mark-preview", "#ffffff"],
                    ["bg-met-tint", "#e3d9cb"],
                    ["bg-navy", "#3b2f25"],
                    ["bg-navy-hover", "#494135"],
                    ["bg-neutral", "#e3d9cb"],
                    ["bg-note", "#e3d9cb"],
                    ["bg-over", "#e3d9cb"],
                    ["bg-overlay", "rgba(33, 28, 20, 0.35)"],
                    ["bg-pace", "#e3d9cb"],
                    ["bg-page", "#f4ebdd"],
                    ["bg-panel", "#f1e4d4"],
                ]
            },
            {
                note: "The neutral card ground: white boxes stand out on it; every text\ntoken keeps 4.5:1 on it (the faint one as --text-faint-on-tint).",
                tokens: [
                    ["bg-card-tint", "#f3e8d8"],
                    ["text-faint-on-tint", "#75614e"],
                    ["bg-primary", "#3e5f7e"],
                    ["bg-primary-a35", "rgba(62, 95, 126, 0.35)"],
                    ["bg-primary-faint", "#e3d9cb"],
                    ["bg-primary-hover", "#3a5a78"],
                    ["bg-primary-hover-alt", "#3a5a78"],
                    ["bg-primary-selected", "#e3d9cb"],
                    ["bg-primary-selected-hover", "#d2c9bb"],
                    ["bg-primary-tint", "#e3d9cb"],
                    ["bg-primary-tint-head", "#e3d9cb"],
                    ["bg-primary-tint-hover", "#d2c9bb"],
                    ["bg-quiet", "#85796a"],
                    ["bg-rail-bloom", "#e3d9cb"],
                    ["bg-rail-dot", "#d2c9bb"],
                    ["bg-rail-dot-hover", "#709dc8"],
                    ["bg-status-ink", "#5885ae"],
                    ["bg-status-ink-hover", "#416d95"],
                    ["bg-rail-hover-ring", "#d2c9bb"],
                    ["bg-remove", "#a34a40"],
                    ["bg-remove-disabled", "#b9b0a2"],
                    ["bg-retention", "#e3d9cb"],
                    ["bg-series-3", "#5c9f7f"],
                    ["bg-series-4", "#d0a364"],
                    ["bg-series-5", "#c9879e"],
                    ["bg-short-tint", "#e3d9cb"],
                    ["bg-strong", "#3b2f25"],
                ]
            },
            {
                note: "The tooltip in sepia: the sepia ink as its ground, the paper\nas its text (12.2:1), a warm shadow.",
                tokens: [
                    ["tooltip-bg", "#3b2f25"],
                    ["tooltip-text", "#fbf5ea"],
                    ["tooltip-border", "#3b2f25"],
                    ["tooltip-shadow", "0 4px 14px rgba(59, 47, 37, 0.32)"],
                    ["bg-surface", "#fbf5ea"],
                    ["bg-table", "#d2c9bb"],
                    ["bg-table-expansion", "#e3d9cb"],
                    ["bg-table-head", "#e3d9cb"],
                    ["bg-total", "#f1e4d4"],
                    ["bg-totals-ok", "#e3d9cb"],
                    ["bg-totals-warn", "#e3d9cb"],
                    ["bg-track", "#d2c9bb"],
                    ["bg-warm", "#e3d9cb"],
                    ["bg-warn", "#e3d9cb"],
                ]
            },
            {
                note: "Lines: card and box borders, rules, grid lines and focus rings.",
                tokens: [
                    ["line-add", "#578f63"],
                    ["line-add-tile", "#b9b0a2"],
                    ["line-box", "#85796a"],
                    ["line-calendar", "#d2c9bb"],
                    ["line-capacity-ok", "#3f774d"],
                    ["line-capacity-short", "#a0774a"],
                    ["line-card", "#b9b0a2"],
                    ["line-caution", "#9a5328"],
                    ["line-chart", "#f8efe0"],
                    ["line-danger", "#8d3837"],
                    ["line-noted", "#9a5328"],
                    ["glow-noted", "rgba(154, 83, 40, 0.4)"],
                    ["bg-noted", "#e3d9cb"],
                    ["line-danger-a18", "rgba(141, 56, 55, 0.18)"],
                    ["line-danger-alt", "#75201a"],
                    ["line-danger-deep", "#75201a"],
                    ["line-danger-strong", "#a34a40"],
                    ["line-disabled", "#85796a"],
                    ["line-capability-input", "#85796a"],
                    ["line-divider", "#85796a"],
                    ["line-completed", "#85796a"],
                    ["line-completed-ink", "#5c5448"],
                    ["line-faint", "#7a6653"],
                    ["line-financial-balance", "#5b4e40"],
                    ["line-financial-grid", "#dbcebe"],
                    ["line-good", "#3f774d"],
                    ["line-grid", "#d2c9bb"],
                    ["line-group", "#85796a"],
                    ["line-hairline", "#85796a"],
                    ["line-heading-rule", "#85796a"],
                    ["line-holds", "#3f774d"],
                    ["line-input-soft", "#85796a"],
                    ["line-met", "#2a633a"],
                    ["line-navy", "#494135"],
                    ["line-note", "#d2c9bb"],
                    ["line-pace", "#d2c9bb"],
                    ["line-picker", "#d2c9bb"],
                    ["line-primary", "#3e5f7e"],
                    ["line-primary-a18", "rgba(62, 95, 126, 0.18)"],
                    ["line-primary-a22", "rgba(62, 95, 126, 0.22)"],
                    ["line-primary-a25", "rgba(62, 95, 126, 0.25)"],
                    ["line-primary-soft", "#91b5d8"],
                    ["line-quiet", "#85796a"],
                    ["line-retention", "#d2c9bb"],
                    ["line-rule", "#85796a"],
                    ["line-sheet", "#d2c9bb"],
                    ["line-short", "#a34a40"],
                    ["line-slate", "#85796a"],
                    ["line-table", "#d2c9bb"],
                    ["line-totals", "#b9b0a2"],
                    ["line-warn", "#b9b0a2"],
                    ["line-warning-units", "#d2c9bb"],
                ]
            },
            {
                note: "Shadows and their tints.",
                tokens: [
                    ["shadow-08", "rgba(38, 33, 24, 0.08)"],
                    ["shadow-12", "rgba(38, 33, 24, 0.12)"],
                    ["shadow-18", "rgba(38, 33, 24, 0.18)"],
                    ["shadow-ink-08", "rgba(73, 65, 53, 0.08)"],
                    ["shadow-ink-12", "rgba(73, 65, 53, 0.12)"],
                    ["shadow-ink-16", "rgba(73, 65, 53, 0.16)"],
                    ["shadow-ink-18", "rgba(73, 65, 53, 0.18)"],
                ]
            },
            {
                note: "Borders, rules and rings.",
                tokens: [
                    ["pattern-alt", "#262118"],
                ]
            },
            {
                note: "A System ground: 62% its hue, the rest the page's paper.",
                tokens: [
                    ["theme-ground-weight", "62%"],
                    ["theme-ground-paper", "#f4ebdd"],
                    ["select-chevron", "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='M1 1.5 6 6.5 11 1.5' fill='none' stroke='%233b2f25' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E\")"],
                ]
            },
            {
                tokens: [
                    ["title-ink", "#3b2f25"],
                ]
            },
        ]
    },
};

/* ladders:begin (written by tools/scripts/colours/ladders.mjs --write) */
/**
 * The colour ladders (Interface 13 s2.1): every opaque token of a mode, outside the card hues and the data colours, is one of
 * these tones. `npm run tokens` fails a value that is not.
 */
export const ladders: Record<Mode, Record<string, readonly string[]>> = {
    light: {
        neutral: [
            "#ffffff",
            "#fafafa",
            "#f3f4f6",
            "#eff0f1",
            "#e3e4e7",
            "#d9dbde",
            "#c8cbcf",
            "#9498a0",
            "#7c818a",
            "#666d7a",
            "#5f6672",
            "#52555c",
            "#3f4249",
            "#303339",
            "#242424",
            "#1d2431",
            "#1b1d21",
            "#16181c",
            "#000000"
        ],
        blue: [
            "#f0f5ff",
            "#e8f1ff",
            "#d7e6fe",
            "#c8dcfd",
            "#adccff",
            "#85b1fc",
            "#5995fe",
            "#367aef",
            "#0b57d0",
            "#0b4cb6",
            "#023a94"
        ],
        red: [
            "#fef2f1",
            "#ffebe9",
            "#ffcdc9",
            "#fe8a85",
            "#c2162a",
            "#b00020",
            "#7f0917"
        ],
        orange: [
            "#fff2ee",
            "#d15226",
            "#b13d10",
            "#932f07",
            "#732406"
        ],
        amber: [
            "#fdf9f5",
            "#fbf4ec",
            "#f4e1cc",
            "#e8c399",
            "#ae7117",
            "#5d3a04"
        ],
        green: [
            "#f7fcf7",
            "#eef8f0",
            "#e6f5e8",
            "#25984d",
            "#067e39",
            "#0f662f",
            "#025122"
        ]
    },
    dark: {
        neutral: [
            "#ffffff",
            "#f5f5f6",
            "#eff0f1",
            "#e6e8eb",
            "#e3e5e8",
            "#d9dbdd",
            "#c8cbce",
            "#acafb5",
            "#94999e",
            "#7a7f87",
            "#65696f",
            "#52565b",
            "#3f4348",
            "#2f3338",
            "#23272c",
            "#212121",
            "#1a1d21",
            "#16191c",
            "#121417",
            "#000000"
        ],
        blue: [
            "#e0ecfe",
            "#adccff",
            "#8ab4f8",
            "#5696fe",
            "#337aef",
            "#2563d8",
            "#043c8f"
        ],
        red: [
            "#fdb6ac",
            "#ff9b96",
            "#ef675b",
            "#d24d44",
            "#b6322c",
            "#9e1616"
        ],
        orange: [
            "#f6bc9d",
            "#ee996a",
            "#e07839",
            "#a34d0f",
            "#873d06"
        ],
        amber: [
            "#dac99b",
            "#b59532"
        ],
        green: [
            "#a6daaf",
            "#76c788",
            "#45b164",
            "#25984d",
            "#077e39",
            "#0f662f"
        ]
    },
    sepia: {
        neutral: [
            "#ffffff",
            "#fbf5ea",
            "#f8efe0",
            "#f4ebdd",
            "#f3e8d8",
            "#f1e4d4",
            "#e3d9cb",
            "#d2c9bb",
            "#b9b0a2",
            "#85796a",
            "#7a6653",
            "#75614e",
            "#5c5448",
            "#494135",
            "#3b2f25",
            "#2c251c",
            "#262118",
            "#211c14",
            "#000000"
        ],
        blue: [
            "#91b5d8",
            "#709dc8",
            "#5885ae",
            "#416d95",
            "#3e5f7e",
            "#3a5a78",
            "#1a456b"
        ],
        red: [
            "#a34a40",
            "#8d3837",
            "#75201a"
        ],
        orange: [
            "#9a5328",
            "#6a2f05"
        ],
        amber: [
            "#a0774a"
        ],
        green: [
            "#578f63",
            "#3f774d",
            "#2a633a",
            "#144f27"
        ]
    }
};
/* ladders:end */

export const cardTint: Record<string, Partial<Record<Mode, readonly [saturation: number, lightness: number]>>> = {
    "theme-text-accent-deeper": { light: [45, 26], dark: [45, 83.1], sepia: [34, 25] },
    "theme-text-bar-ink": { light: [90, 20], dark: [45, 87], sepia: [45, 21] },
    "theme-text-ink": { light: [28, 34], dark: [28, 77.9], sepia: [24, 31] },
    "theme-text-ink-deep": { light: [28, 30], dark: [28, 80.5], sepia: [24, 28] },
    "theme-bg-accent-deep": { light: [45, 30], dark: [45, 30], sepia: [32, 32] },
    "theme-bg-bar": { light: [62, 84], dark: [28, 23.8], sepia: [62, 84] },
    "theme-bg-bar-hover": { light: [62, 76], dark: [28, 28.2], sepia: [62, 76] },
    "theme-bg-bar-open": { light: [62, 20], dark: [62, 20], sepia: [40, 24] },
    "theme-bg-card-wash": { light: [40, 98], dark: [18, 16.1], sepia: [40, 98] },
    "theme-bg-edge": { light: [24, 44], dark: [24, 44], sepia: [20, 42] },
    "theme-bg-ground": { light: [62, 96], dark: [28, 17.2], sepia: [62, 96] },
    "theme-bg-ground-alt": { light: [62, 95], dark: [28, 17.8], sepia: [62, 95] },
    "theme-bg-hover": { light: [62, 88], dark: [28, 21.6], sepia: [62, 88] },
    "theme-bg-initiative": { light: [55, 82], dark: [25, 24.9], sepia: [55, 82] },
    "theme-bg-ink": { light: [28, 34], dark: [28, 34], sepia: [24, 33] },
    "theme-bg-inner": { light: [62, 92], dark: [28, 19.4], sepia: [62, 92] },
    "theme-bg-meter": { light: [30, 84], dark: [14, 23.8], sepia: [30, 84] },
    "theme-bg-pill": { light: [62, 93], dark: [28, 18.9], sepia: [62, 93] },
    "theme-bg-raised": { light: [62, 94], dark: [28, 18.3], sepia: [62, 94] },
    "theme-bg-result-wash": { light: [40, 97], dark: [18, 16.6], sepia: [40, 97] },
    "theme-bg-wash": { light: [62, 98], dark: [28, 16.1], sepia: [62, 98] },
    "theme-line-accent": { light: [45, 34], dark: [40, 67.6], sepia: [34, 34] },
    "theme-line-accent-deep": { light: [45, 30], dark: [40, 70], sepia: [34, 30] },
    "theme-line-accent-deeper": { light: [45, 26], dark: [40, 72.4], sepia: [34, 26] },
    "theme-line-bar-edge": { light: [40, 34], dark: [40, 67.6], sepia: [30, 36] },
    "theme-line-bar-open": { light: [62, 20], dark: [40, 76], sepia: [40, 24] },
    "theme-line-edge": { light: [24, 44], dark: [24, 61.6], sepia: [20, 44] },
    "theme-line-edge-light": { light: [24, 70], dark: [14, 42], sepia: [20, 66] },
    "theme-line-edge-soft": { light: [24, 62], dark: [24, 50.8], sepia: [20, 58] },
    "theme-line-ink": { light: [28, 34], dark: [28, 67.6], sepia: [24, 33] },
    "theme-mark-ink": { light: [62, 35], dark: [62, 64], sepia: [55, 36] },
    "theme-line-meter": { light: [30, 84], dark: [18, 33.6], sepia: [24, 78] },
    "theme-line-result-edge": { light: [40, 44], dark: [40, 61.6], sepia: [30, 44] },
    "theme-line-rule": { light: [24, 40], dark: [14, 52], sepia: [20, 38] },
    "theme-line-rule-light": { light: [24, 42], dark: [14, 50], sepia: [20, 40] },
};

/**
 * The grounds the stylesheets mix toward the page's paper by
 * --theme-ground-weight (all of it in light and dark, 62% in sepia).
 */
export const mixedGrounds: readonly string[] = [
    "theme-bg-wash", "theme-bg-ground", "theme-bg-ground-alt", "theme-bg-raised", "theme-bg-pill", "theme-bg-inner",
    "theme-bg-hover", "theme-bg-card-wash", "theme-bg-result-wash", "theme-bg-meter", "theme-bg-bar", "theme-bg-bar-hover",
    "theme-bg-initiative"
];

/** The four anchors of each mode, by token name. */
export const seeds: Record<Mode, { paper: string; ink: string; accent: string; neutral: string }> = {
    light: { paper: "bg-page", ink: "text-body", accent: "text-primary", neutral: "bg-card-tint" },
    dark: { paper: "bg-page", ink: "text-body", accent: "text-primary", neutral: "bg-card-tint" },
    sepia: { paper: "bg-page", ink: "text-body", accent: "text-primary", neutral: "bg-card-tint" }
};

/** Two colours that meet: ink drawn on ground. 4.5 for text, 3 for marks and borders. */
export interface Pair {
    readonly id: string;
    readonly ink: string;
    readonly ground: string;
    /** A translucent ground lies on this token (the paper by default). */
    readonly under?: string;
    readonly min: 3 | 4.5;
    readonly kind: "text" | "mark" | "border";
    readonly why: string;
}

/** Two card-tint roles that meet, measured for every palette hue. */
export interface TintPair {
    readonly id: string;
    readonly ink: string;
    readonly ground: string;
    readonly min: 3 | 4.5;
    readonly kind: "text" | "mark" | "border";
    readonly why: string;
}



/* Text is 4.5:1 (WCAG 1.4.3); a mark, a box's border or a ring that has to be seen is 3:1 (1.4.11). */
const text = (ink: string, ground: string, why: string): Pair => ({ id: ink + " on " + ground, ink, ground, min: 4.5, kind: "text", why });
const mark = (ink: string, ground: string, why: string): Pair => ({ id: ink + " on " + ground, ink, ground, min: 3, kind: "mark", why });

export const pairs: readonly Pair[] = [
    text("text-body", "bg-page", "body copy on the page"),
    text("text-body", "bg-surface", "body copy on a surface"),
    text("text-body", "bg-card-tint", "body copy on the neutral card ground"),
    text("text-body", "bg-hover", "body copy on a hovered row"),
    text("text-default", "bg-page", "default text on the page"),
    text("title-ink", "bg-page", "titles and captions on the page"),
    text("text-strong", "bg-page", "strong text on the page"),
    text("text-secondary", "bg-page", "secondary text on the page"),
    text("text-muted", "bg-page", "muted text on the page"),
    text("text-muted", "bg-card-tint", "muted text on the neutral card ground"),
    text("text-subtle", "bg-page", "subtle text on the page"),
    text("text-faint", "bg-page", "faint text on the page"),
    text("text-faint-on-tint", "bg-card-tint", "faint text on the neutral card ground (its own token for this ground)"),
    text("text-primary", "bg-page", "links on the page"),
    text("text-primary", "bg-card-tint", "links on the neutral card ground"),
    text("text-primary", "bg-primary-tint", "links on the blue tint"),
    text("text-danger", "bg-page", "error text on the page"),
    text("text-danger", "bg-card-tint", "error text and the remove x on the neutral card ground"),
    text("text-good", "bg-page", "good-news text on the page"),
    text("text-holds", "bg-page", "'holds' text on the page"),
    text("text-warn", "bg-page", "warning text on the page"),
    text("text-flag", "bg-page", "flag text on the page"),
    text("text-note", "bg-note", "a note's text on its ground"),
    text("text-over", "bg-over", "'over' text on its ground"),
    text("text-caution-ink", "bg-caution-tint", "caution text on its tint"),
    text("text-met-ink", "bg-met-tint", "'met' text on its tint"),
    text("text-completed-ink", "bg-completed-card", "text on a completed card"),
    text("text-on-fill", "bg-primary", "white on the primary fill"),
    text("text-on-fill", "bg-danger", "white on the danger fill"),
    text("text-on-fill", "bg-navy", "white on the navy fill"),
    text("text-on-fill", "bg-good", "white on the good fill"),
    text("text-on-fill", "bg-met", "white on the 'met' fill"),
    text("text-on-fill", "bg-caution", "white on the caution fill"),
    text("text-on-fill", "bg-strong", "white on the strong fill"),
    text("text-on-fill", "bg-info", "white on the info fill"),
    text("text-on-fill", "bg-remove", "white on the remove fill"),
    text("tooltip-text", "tooltip-bg", "the tooltip's text on its block"),
    mark("text-on-fill", "bg-add", "the white + on the green add box"),
    mark("line-box", "bg-page", "a box's border on the page"),
    mark("line-box", "bg-card-tint", "a box's border on the neutral card ground"),
    mark("line-capability-input", "bg-page", "a capability input's border on the page"),
    mark("line-input-soft", "bg-page", "a soft input's border on the page"),
    mark("line-noted", "bg-page", "the ring of a field a note links to"),
    mark("line-primary", "bg-page", "the primary line on the page"),
    mark("line-danger", "bg-page", "the danger line on the page"),
    mark("line-good", "bg-page", "the good line on the page"),
    mark("line-faint", "bg-page", "the faint line on the page"),
    mark("line-divider", "bg-page", "the divider line on the page"),
    mark("line-divider", "bg-card-tint", "the divider line on the neutral card ground"),
    mark("line-rule", "bg-page", "a rule on the page"),
    mark("line-rule", "bg-card-tint", "a rule on the neutral card ground"),
    mark("line-hairline", "bg-page", "a hairline on the page"),
    mark("line-heading-rule", "bg-page", "a heading's rule on the page"),
    mark("line-add", "bg-page", "the add box's border on the page"),
    mark("line-completed", "bg-page", "a completed card's border on the page"),
    mark("pattern-alt", "bg-card-tint", "the second colour of a striped mark on the neutral card ground")
];

const tintText = (ink: string, ground: string): TintPair => ({
    id: ink + " on " + ground, ink, ground, min: 4.5, kind: "text",
    why: "a System label ink on its card ground (the palette's own rule: 4.5:1 on every ground of every hue)"
});

export const tintPairs: readonly TintPair[] = [
    ...["theme-bg-ground", "theme-bg-ground-alt", "theme-bg-inner", "theme-bg-hover", "theme-bg-wash", "theme-bg-raised", "theme-bg-pill", "theme-bg-card-wash", "theme-bg-result-wash"].map(ground => tintText("theme-text-ink", ground)),
    tintText("theme-text-ink-deep", "theme-bg-ground"),
    tintText("theme-text-ink-deep", "theme-bg-inner"),
    tintText("theme-text-accent-deeper", "theme-bg-ground"),
    tintText("theme-text-accent-deeper", "theme-bg-inner"),
    tintText("theme-text-bar-ink", "theme-bg-bar"),
    tintText("theme-text-bar-ink", "theme-bg-bar-hover"),
    { id: "theme-mark-ink on theme-bg-ground", ink: "theme-mark-ink", ground: "theme-bg-ground", min: 3, kind: "mark", why: "a System mark on the card ground" },
    ...["theme-bg-ground", "theme-bg-inner"].flatMap(ground => ["theme-line-rule", "theme-line-rule-light"].map(ink => ({ id: ink + " on " + ground, ink, ground, min: 3 as const, kind: "border" as const, why: "a System card's rule on its ground" }))),
    { id: "theme-line-edge on theme-bg-ground", ink: "theme-line-edge", ground: "theme-bg-ground", min: 3, kind: "border", why: "a System card's edge on the card ground" }
];

/* ==========================================================
   Sizes (step 2 of the library automation)

   Three corner steps and one gap scale, generated into
   custom properties (sizes.generated.css), and the
   catalogue of the breakpoints the stylesheets use today.
   A value is only ever added here when a stylesheet already draws
   exactly that value: nothing in this section changes how a page
   looks.
========================================================== */

/** The corner steps, in px. A corner that is not one of these (a circle, a pill, 0, or 1, 2, 3, 10, 12px) keeps its literal until the owner decides. */
export const corners = { "radius-sm": 4, "radius-md": 6, "radius-lg": 8 } as const;

/**
 * THE TINT STEPS (owner, 2026-12-03: "Every colour tint should exist for a reason, and define the app's style, and the part in a card"; 2026-12-05: "Do not
 * forget to apply the proper colour tint on each part of the tile or card"; AI 9 section 8, "Every tint has a reason"): how much of its card's or dialog's
 * ink each kind of part is drawn in, as a percentage. Every part's tint is one of these, written var(--tint-step-<kind>) in the stylesheets (a test
 * fails a literal), and the layout check reads the same steps from here to measure every part on screen.
 */
export const tintSteps = {
    /** A Section band: the ink itself. */
    section: 100,
    /** A title band (tile, card, floating card, dialog, panel) and a box's title with its bar. */
    title: 24,
    /** A part a choice opens inside a card (a Resource's Status part). */
    part: 18,
    /** A field band, alternating with the card's ground question by question (the first under a title band untinted); the Notes the next step of the run. */
    field: 12,
    /** A band that means something in its own hue (the Completed band, hue 150). */
    meaning: 12
} as const;

/**
 * THE RHYTHM TABLE (AI 9 s3, "Card body", the one vertical rhythm; owner, 2026-12-05: "think how the app could use its systems to auto generate its design,
 * using rules, modular parts, and components"): what stands between one part of a card or dialog and the next, in px. One owner: `npm run tokens`
 * writes each as --rhythm-<name>, the stylesheets' by-use names (--space-label, --space-field, --card-padding, --section-band-height) take them from
 * there, and the layout check reads the same custom properties, so a gap is written once.
 */
export const rhythm = {
    /** A label over its cell, and every vertically connected pair (a name over its page over its text). */
    "label-to-cell": 6,
    /** A cell, a list row or an add button over what follows it; a head over its first label or cell. */
    "field-to-next": 12,
    /** A band's content under its top and over its foot (12px, 1px line, 12px between two bands); a card's side margin. */
    "band-inset": 12,
    /** The light line between two bands of different colour. */
    "divider": 1,
    /** The double line that stands before a Section band, its own top edge. */
    "double-line": 4,
    /** A Section band, on every screen. */
    "section-band": 48
} as const;

/** The gap scale, in px: --gap-<n> is n px. Named by value on purpose; the by-use names (--space-label, --space-field ...) stay as they are. */
export const gaps = [2, 4, 6, 8, 12, 16, 24] as const;

/**
 * A place where a layout changes, as the stylesheets write it today.
 * wideFrom is the first whole pixel width (or height) at which the
 * wide side applies: max-width: N ends at N, so wide starts at N + 1;
 * min-width: M starts at M. Queries that differ in spelling but
 * share a wideFrom (max-width: 1000px and min-width: 1001px) are one
 * place. CSS cannot read a variable inside @media or @container, so
 * this is a catalogue, not a token the stylesheets use.
 */
export interface Boundary {
    readonly axis: "width" | "height";
    readonly wideFrom: number;
    /** Each spelling and how many times the stylesheets use it. */
    readonly queries: Readonly<Record<string, number>>;
}

export const viewportBreakpoints: readonly Boundary[] = [
    // (THE TIERS (owner, 2026-11-23 23:21 UTC+2, the responsive layout approved: docs/archive/proposals/responsive-layout-2026-11-23.md, sections 4.1 and 4.5): chapters
    // stand side by side, with no scroll, in a landscape window 900px wide or more and 640px tall or more; any other window stacks them.)
    // (A phone turned to landscape: under 480px tall, the bands shrink; the responsive layout, section 4.5.)
    { axis: "height", wideFrom: 480, queries: { "max-height: 479px": 3, "min-height: 480px": 1 } },
    { axis: "height", wideFrom: 640, queries: { "max-height: 639px": 6, "min-height: 640px": 4 } },
    // (A small laptop, 700px tall or less: the page title in the header, the rails in the footer's band -- owner, 2026-11-24 10:12 UTC+2.)
    { axis: "height", wideFrom: 701, queries: { "max-height: 700px": 1 } },
    { axis: "width", wideFrom: 561, queries: { "max-width: 560px": 2 } },
    { axis: "width", wideFrom: 601, queries: { "max-width: 600px": 4, "min-width: 601px": 3 } },
    { axis: "width", wideFrom: 641, queries: { "max-width: 640px": 2 } },
    { axis: "width", wideFrom: 701, queries: { "max-width: 700px": 2 } },
    { axis: "width", wideFrom: 761, queries: { "max-width: 760px": 2 } },
    { axis: "width", wideFrom: 901, queries: { "max-width: 900px": 18, "min-width: 900.02px": 7 } },
    { axis: "width", wideFrom: 1001, queries: { "max-width: 1000px": 2, "min-width: 1001px": 1 } },
    // (Where chapters stack: the one query, below 1100px or in a portrait window; owner 2026-11-22 09:58 UTC+2, replacing the 1200px line of 2026-11-20; layout rules sections 13 and 23.)
    { axis: "width", wideFrom: 1100, queries: { "max-width: 1099px": 2, "min-width: 1100px": 1 } },
    { axis: "width", wideFrom: 1101, queries: { "max-width: 1100px": 1 } },
    { axis: "width", wideFrom: 1501, queries: { "max-width: 1500px": 4, "min-width: 1501px": 1 } },
    { axis: "width", wideFrom: 1700, queries: { "min-width: 1700px": 4 } },
    // (THE SCREEN GROUPS OF THE TEXT SIZES (owner, 2026-12-08: "use this table as design system"; AI 9 s4, "Text sizes by screen group"): a phone (600px or
    // under, or under 480px tall sideways), a tablet (touch, 601px or more, 480px tall or more), a laptop, and a monitor (a mouse, 1800px or more).)
    // (A tablet held sideways ends where a monitor starts: a dialog's tiles two a row up to 1799px, 07-floating-cards-and-page-layout.css; owner, 2026-12-09 18:18 UTC+2.)
    { axis: "width", wideFrom: 1800, queries: { "min-width: 1800px": 1, "max-width: 1799px": 1 } },
];

export const containerBreakpoints: readonly Boundary[] = [
    { axis: "width", wideFrom: 280, queries: { "min-width: 280px": 1 } },
    { axis: "width", wideFrom: 300, queries: { "max-width: 299.98px": 1 } },
    { axis: "width", wideFrom: 340, queries: { "max-width: 339.98px": 1 } },
    { axis: "width", wideFrom: 358, queries: { "max-width: 357.98px": 1 } },
    { axis: "width", wideFrom: 360, queries: { "max-width: 359.98px": 1 } },
    { axis: "width", wideFrom: 396, queries: { "min-width: 396px": 2, "max-width: 395.98px": 1 } },
    { axis: "width", wideFrom: 464, queries: { "max-width: 463.98px": 1 } },
    { axis: "width", wideFrom: 480, queries: { "max-width: 479px": 1 } },
    { axis: "width", wideFrom: 520, queries: { "max-width: 519.98px": 1 } },
    { axis: "width", wideFrom: 560, queries: { "max-width: 559.98px": 1, "max-width: 559px": 1 } },
    { axis: "width", wideFrom: 600, queries: { "max-width: 599.98px": 2, "max-width: 599px": 2 } },
    { axis: "width", wideFrom: 601, queries: { "max-width: 600px": 2 } },
    { axis: "width", wideFrom: 606, queries: { "max-width: 605.98px": 1 } },
    { axis: "width", wideFrom: 700, queries: { "max-width: 699px": 1 } },
    { axis: "width", wideFrom: 800, queries: { "max-width: 799px": 1 } },
    // (The Inventory's bar short of room: the count and the funnel on its first row -- owner, 2026-11-26, "Priority has the filter button".)
    { axis: "width", wideFrom: 900, queries: { "max-width: 899.98px": 1 } },
    { axis: "width", wideFrom: 915, queries: { "max-width: 914.98px": 1 } },
    { axis: "width", wideFrom: 1000, queries: { "max-width: 999px": 1 } },
    { axis: "width", wideFrom: 1100, queries: { "max-width: 1099.98px": 2, "max-width: 1099px": 1 } },
    { axis: "width", wideFrom: 1224, queries: { "max-width: 1223.98px": 1 } },
    { axis: "width", wideFrom: 1300, queries: { "min-width: 1300px": 2, "max-width: 1299px": 1 } },
];

