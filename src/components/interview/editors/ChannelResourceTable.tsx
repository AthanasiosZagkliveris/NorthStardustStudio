import type { ReactNode } from "react";


/* THE VALUES OF A CELL that holds several (Values) and the chips of a cell that holds several actions (Chips): shared by the Customer's Relationship and the
   Capability overview. (The Channel resources table they were made for went with the channel card's Expenses: the channels plan, C1.) */

const DASH = "—";

/** Two or more values as a bullet list, one under the other, all alike; one value
 *  as plain text indented to where the bullets' text starts, so the text of a
 *  column begins at one x. */
export function Values({ items, numbered = false, lined = false }: { items: { key: string; node: ReactNode }[]; /** Numbered from 1, a line between one and the next (a stage's actions). */ numbered?: boolean; /** (Every table's values are lined now: kept for the callers that name it.) */ lined?: boolean }) {
    void lined;
    if (items.length === 0) {
        return <>{DASH}</>;
    }
    if (numbered) {
        return (
            <ol className="channel-resource-list channel-resource-numbered">
                {items.map(item => <li key={item.key}>{item.node}</li>)}
            </ol>
        );
    }
    if (items.length === 1) {
        return <span className="channel-resource-single">{items[0].node}</span>;
    }
    return (
        // (TWO OR MORE VALUES: one under another, a thin line between them, no bullets -- in every table: the Inventory, the channels' tables, a journey stage's;
        // owner, 2026-11-14 18:19 and 19:08: "At the inventory table, remove the bullets and place dividing lines".)
        <ul className="channel-resource-list channel-resource-lined">
            {items.map(item => <li key={item.key}>{item.node}</li>)}
        </ul>
    );
}

/** The action buttons: no bullets, side by side and wrapping, each one line. */
export function Chips({ items }: { items: { key: string; node: ReactNode }[] }) {
    if (items.length === 0) {
        return <>{DASH}</>;
    }
    return (
        <ul className="channel-resource-list channel-resource-chips">
            {items.map(item => <li key={item.key}>{item.node}</li>)}
        </ul>
    );
}
