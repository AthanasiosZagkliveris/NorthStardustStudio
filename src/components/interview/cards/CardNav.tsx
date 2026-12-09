import NavArrow from "../../controls/NavArrow.tsx";

/**
 * A strategy card's own navigation, as the page system has it: the previous / next arrows (the page arrow's look) and a rail of bullets, one for
 * each card under the same parent (the Goals of a Theme, the Objectives of a Goal, the Metrics of an Objective); this card's bullet is the lit
 * one. All of it stands in the card's rail tag, attached to its right edge (the symbol of four arrows pointing at the centre, which shows the group as tiles,
 * at its top; the previous arrow above the bullets, the next one under them), and stays in view as the card scrolls (sticky). A card alone has none.
 *
 * One card is shown at a time: an arrow or a bullet brings that card forward in the place of this one (groupView.ts).
 */
export default function CardNav({

    kind,

    ids,

    names,

    index,

    onGo,

    onTiles,

    tilesInHead = false

}: {

    /** What the cards are called: "Goal", "Objective", "Metric". */
    kind: string;
    /** The ids of every card under the same parent, in order. */
    ids: readonly string[];
    /** Their names, for the bullets' tooltips ("" where a card has none yet). */
    names?: readonly string[];
    /** This card's place among them. */
    index: number;
    /** Brings a card forward. */
    onGo: (id: string) => void;
    /** Shows the group as tiles. */
    onTiles: () => void;
    /** The symbol that shows the group as tiles stands in the card's head, left of its "+" (CardTilesButton), not at the tag's top (an Objective's and a
        Metric's, owner 2026-12-09: "place the minimise control in their cards, left side of the + button"). */
    tilesInHead?: boolean;

}) {

    if (ids.length < 2 || index < 0) {
        return null;
    }

    const last = ids.length - 1;

    return (
        <div className="strategy-card-nav-lane">
            {/* THE CARD'S RAIL TAG (owner, 2026-12-06: "Create rail tags per nested card, with the previous arrow above the bullets and the next arrow below the
                bullets. The shrinking button is on the top part of the rail tag"): a tag attached to the card's right edge in the card's own ground and edge, as every
                layer's page tab is -- the symbol of four arrows at its top, then the previous arrow, the bullets, the next arrow. (On an upright phone the same parts
                stand in a row at the card's foot, as the page's rail at the footer: 07-strategy.css.) */}
            <nav className="strategy-card-nav" aria-label={kind + " navigation"}>

                {!tilesInHead && <CardTilesButton kind={kind} onTiles={onTiles} />}

                <NavArrow className="page-arrow strategy-card-nav-previous" direction="previous" label={"Previous " + kind} onClick={() => onGo(ids[index === 0 ? last : index - 1])} />

                <ol className="bullet-rail-list">
                    {ids.map((id, at) => (
                        <li key={id}>
                            <button
                                type="button"
                                className={"bullet-rail-item" + (at === index ? " active" : "")}
                                aria-current={at === index ? "true" : undefined}
                                aria-label={kind + " " + (at + 1) + (names?.[at]?.trim() ? ": " + names[at].trim() : "")}
                                // (Its name in the app's one tooltip, as every rail's bullet says it: TitleTooltips, docs/design/interface/08-tooltips.md.)
                                title={(at + 1) + ". " + (names?.[at]?.trim() || "Unnamed " + kind.toLowerCase())}
                                onClick={() => onGo(id)}
                            >
                                <span className="bullet-rail-dot status-shape" aria-hidden="true" />
                            </button>
                        </li>
                    ))}
                </ol>

                <NavArrow className="page-arrow strategy-card-nav-next" direction="next" label={"Next " + kind} onClick={() => onGo(ids[index === last ? 0 : index + 1])} />

            </nav>
        </div>
    );

}


/**
 * THE SYMBOL THAT SHOWS A GROUP AS TILES (four arrows pointing at the centre): at the top of a card's rail tag (a Goal's), or in the card's head, left of its
 * "+" (an Objective's, a Metric's: owner, 2026-12-09). A card alone has none.
 */
export function CardTilesButton({ kind, onTiles }: { kind: string; onTiles: () => void }) {
    return (
        <button
            type="button"
            className="strategy-box-tiles"
            aria-label={"Show the " + kind + "s as tiles"}
            onClick={onTiles}
        >
            {/* Four diagonal arrows pointing at the centre. */}
            <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
                <path d="M2 2 L6.5 6.5 M3 6.5 H6.5 V3 M14 2 L9.5 6.5 M13 6.5 H9.5 V3 M2 14 L6.5 9.5 M3 9.5 H6.5 V13 M14 14 L9.5 9.5 M13 9.5 H9.5 V13" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
        </button>
    );
}
