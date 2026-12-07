import { ReactNode } from "react";

import RemoveButton from "./RemoveButton.tsx";

/**
 * THE TITLE ROW OF A CARD THAT IS REMOVED (owner, 2026-12-07 07:28 and 07:30 UTC+2: "Nowhere the x button, exists at the bottom part of a card! Be consistent!",
 * "The x button, should automatically get at the top-right corner of the card"): what the card's title line holds, then its x, which this component always
 * draws LAST and at the RIGHT END of the line (card-title-row.css), so no card can put it anywhere else. A folding card's head is `CardHead`, whose actions
 * stand at the same place; this row is for a card that has no fold, number or name cell (a Calendar note). With no `onRemove` there is no x.
 */
export default function CardTitleRow({ className, onRemove, removeLabel, children }: {
    className?: string;
    onRemove?: () => void;
    /** The x's name: "Remove <what>". */
    removeLabel?: string;
    children: ReactNode;
}) {
    return (
        <div className={"card-title-row" + (className ? " " + className : "")} data-part="card-title">
            {children}
            {onRemove && <RemoveButton className="card-title-remove" aria-label={removeLabel} title={removeLabel} onClick={onRemove} />}
        </div>
    );
}
