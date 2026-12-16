import { useAboveTip } from "../../controls/Tooltip.tsx";

import { markTint } from "../../../framework/engine/ActionOrder.ts";
import { consumeKey } from "../fields/consumeKey.ts";

/*
    ACTION MARKERS (Customer Channel table). An action line says what it
    is tied to with up to two small symbols under its x:

      - SHARED (placed in more than one row): a link symbol.
      - LINKED TO A RESOURCE: the Finance System's $ (owner, 2026-12-15).

    The SHAPE says the kind of tie, the COLOUR says which one: each shared
    action has a colour of its own (a cool palette) and each resource one
    (a warm palette), the same on its symbol, on the 4px line at the edge
    of its action cell (right for shared, left for a resource) and, for a
    resource, on its card. Colour is never the only signal: the shapes
    differ, and each symbol has a name for assistive technology.

    Pointing at a symbol (or focusing it) shows the app's tooltip above its
    ACTION CELL (the line's box), its right edge on the cell's right edge,
    hugging its one line of words; Escape closes it. A click ISOLATES the
    related rows (the editor collapses the others away); a second click,
    Escape or the note in the section's title row puts them back.
*/

/** What is lit by pointing at something: an action's twins, or a resource's actions (by link id). */
export type ActionLit =
    | { kind: "action"; id: string }
    | { kind: "resources"; ids: readonly string[] }
    | null;

/**
 * What the table is isolating (view state, never saved): one action's
 * rows, or the rows of some resources (and the action the click came
 * from, when it came from an action).
 */
export type ActionIsolation =
    | { kind: "action"; segmentId: string; actionId: string }
    | { kind: "resource"; segmentId: string; resourceIds: readonly string[]; fromActionId?: string }
    | null;

/* THE $ IS SOLID (owner's screenshot 2026-12-16 16:04 UTC, the Journey table's $ boxed beside the link marks: almost invisible; 16:13 UTC, "Make it solid", with
   the Finance System's bold $ as its picture): the drawing is a filled outline about half a unit wide at this size; a stroke of 8 of its own units (scaled
   0.2387, about 1.9 units of the 24) round it makes it a solid $, its line a little heavier than the link's 2px. Foundation 1, "The mark icons". */
export const MONEY_STROKE = 8;

/* Tabler's "link" (24px, 2px strokes) and the Finance System's $, drawn inline: the
   app has no icon library, and its x is drawn the same way (Foundation 1, "The mark icons"). */
export function MarkIcon({ kind, size = 16 }: { kind: "link" | "money"; size?: number }) {
    return (
        <svg
            className="action-mark-icon"
            viewBox="0 0 24 24"
            width={size}
            height={size}
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            focusable="false"
        >
            {kind === "link"
                ? (
                    <>
                        <path d="M9 15l6 -6" />
                        <path d="M11 6l.463 -.536a5 5 0 0 1 7.071 7.072l-.534 .464" />
                        <path d="M13 18l-.397 .534a5.068 5.068 0 0 1 -7.127 0a4.972 4.972 0 0 1 0 -7.071l.524 -.463" />
                    </>
                )
                : (
                    /* (The Finance System's $, its small drawing (src/assets/system-icons/17-finance.svg, the 20px group) in place of the tag: owner,
                       2026-12-15, "replace this symbol with the $ one (use the one from the finance system)".) */
                    <path d="M63.097 32.42v.015a6.5 6.5 0 0 1-1.495 4.24 6.55 6.55 0 0 1-3.805 2.252C43.86 41.629 43.286 58.422 54.693 62.75c.583.216 1.879.406 4.288.555 2.083.128 4.92.225 7.466.529 2.5.298 5.557.87 8.088 2.37 2.904 1.722 5.049 4.665 5.028 8.798l.002.001c-.01 2.816-.786 5.38-2.464 7.454-1.632 2.016-3.758 3.13-5.7 3.76-3.621 1.176-7.91 1.036-10.36 1.013-2.732-.013-5.357-.686-7.675-2.195-1.79-1.165-3.214-2.711-4.33-4.495l-1.114.015c.643 1.38 1.428 2.519 2.326 3.46 1.71 1.791 4.118 3.167 7.515 3.948l.015.004c1.315.306 2.838 1.013 3.976 2.477 1.064 1.37 1.402 2.902 1.422 4.192v.263l-.001.01-.038 1.918.898-.009-.015-.87c-.03-1.405.274-2.969 1.216-4.403.954-1.452 2.29-2.355 3.6-2.883l.004-.002c5.257-2.113 9.03-5.3 10.758-8.639 1.559-3.012 1.758-6.674-1.19-11.141v-.001c-3.891-5.883-9.535-6.187-19.28-6h-.01a11.02 11.02 0 0 1-10.636-7.51v-.002c-1.432-4.251-1.038-8.558 2.023-11.748 2.679-2.792 6.539-3.761 9.828-4.005h.005c2.039-.15 5.49-.494 8.628-.006 3.224.503 7.291 2.086 9.25 6.57l1.168-.011c-.759-1.62-1.7-2.917-2.79-3.955-1.713-1.633-4.048-2.873-7.246-3.56l-.012-.004-.01-.002c-1.221-.268-2.7-.915-3.818-2.329-1.12-1.416-1.409-3.008-1.384-4.265v-.02l.052-2.239-1.125-.008z" transform="translate(-3.2 -3.11) scale(0.2387)" fill="currentColor" stroke="currentColor" strokeWidth={MONEY_STROKE} />
                )}
        </svg>
    );
}

/**
 * One symbol: a 24 x 24 button around a 16px glyph. Pointing at it or
 * focusing it shows the tooltip (above it, one line); Escape closes it;
 * a click toggles `onToggle` (isolating the related rows), `pressed`
 * says whether it is the one isolating. `colour` is its place in its
 * kind's palette (ActionOrder.ts: past six the hues come round with a
 * pattern).
 */
function ActionSymbol({
    kind, colour, label, text, pressed, onToggle, onHover
}: {
    kind: "shared" | "resource";
    colour: number;
    label: string;
    /** The tooltip: one short line. */
    text: string;
    pressed: boolean;
    onToggle: (symbol: HTMLButtonElement) => void;
    /** Pointing at it lights what it is tied to. */
    onHover?: (on: boolean) => void;
}) {

    /* ABOVE the symbol's action cell (its line's box), the tooltip's right edge on the cell's right edge, kept inside the window; below the cell only where there is no room above. */
    const tip = useAboveTip<HTMLButtonElement>(text, { box: (symbol) => symbol.closest<HTMLElement>(".numbered-list-row") ?? symbol, alignRight: true });

    return (
        <>
            <button
                type="button"
                {...tip.props}
                className={"action-symbol action-symbol-" + kind + " " + markTint(kind, colour)}
                aria-label={label}
                aria-pressed={pressed}
                onMouseEnter={() => { tip.props.onMouseEnter(); onHover?.(true); }}
                onMouseLeave={() => { tip.props.onMouseLeave(); onHover?.(false); }}
                onFocus={() => { tip.props.onFocus(); onHover?.(true); }}
                onBlur={() => { tip.props.onBlur(); onHover?.(false); }}
                onClick={(event) => onToggle(event.currentTarget)}
                onKeyDown={(event) => {
                    if (event.key === "Escape" && tip.props["aria-describedby"]) {
                        consumeKey(event);
                    }
                    tip.props.onKeyDown(event);
                }}
            >
                <MarkIcon kind={kind === "shared" ? "link" : "money"} />
            </button>
            {tip.node}
        </>
    );

}

/**
 * The link symbol, on every row of an action placed in more than one
 * row: "Shared in 3 places".
 */
export function SharedSymbol({
    places, colour, pressed, onToggle, onHover
}: {
    places: number;
    colour: number;
    pressed: boolean;
    onToggle: (symbol: HTMLButtonElement) => void;
    onHover?: (on: boolean) => void;
}) {
    const text = "Shared in " + places + " places";
    return <ActionSymbol kind="shared" colour={colour} label={text} text={text} pressed={pressed} onToggle={onToggle} onHover={onHover} />;
}

/**
 * The $ symbol, on every action linked to a resource ("Linked to
 * Shopify Basic", or "Linked to 2 resources"). A resource's own card
 * has none: its summary line says "N actions" in words.
 */
export function ResourceSymbol({
    names, colour, pressed, onToggle, onHover
}: {
    names: readonly string[];
    colour: number;
    pressed: boolean;
    onToggle: (symbol: HTMLButtonElement) => void;
    onHover?: (on: boolean) => void;
}) {
    const text = names.length === 1 ? "Linked to " + names[0] : "Linked to " + names.length + " resources";
    return <ActionSymbol kind="resource" colour={colour} label={text} text={text} pressed={pressed} onToggle={onToggle} onHover={onHover} />;
}

/**
 * "Shared: Instagram, Pinterest x" or "Linked: Shopify Basic x", in the
 * section's title row while the table isolates something: the channels
 * that hold the action, or the resources. Every name, wrapping where it
 * must. A click puts every row back.
 */
export function IsolationNote({ kind, names, onClear }: { kind: "shared" | "linked"; names: readonly string[]; onClear: () => void }) {
    const label = (kind === "shared" ? "Shared: " : "Linked: ") + names.join(", ");
    return (
        <button
            type="button"
            className="fold-all-toggle action-isolation-note"
            aria-label={"Show every action again (" + label + ")"}
            onClick={onClear}
        >
            <span className="action-isolation-label">{label}</span>
            <span aria-hidden="true">{" ×"}</span>
        </button>
    );
}
