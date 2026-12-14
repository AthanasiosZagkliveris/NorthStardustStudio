import type { ReactNode } from "react";
import type { ChannelResourceRow, ChannelResourceTable as Table } from "../../../framework/engine/channels/ChannelResourceTable.ts";
import { markTint } from "../../../framework/engine/ActionOrder.ts";
import type { ActionLit } from "./ActionMarkers.tsx";

import TextLink from "../fields/TextLink.tsx";
import { labelWithCurrency } from "../../../framework/engine/financial/Currencies.ts";

/*
    THE CHANNEL RESOURCES TABLE (ChannelResourceTable.ts): a Segment's
    resources in one read-only table under its Customer Channel table.
    Derived live, never stored, never counted. Each resource's name opens
    its Resource card on Infrastructure & Capability; each "#12" goes
    to that action's line in the table above. The Channel cell lists the
    channel the resource was made on first and each other channel it shows
    in through an action after it.

    A cell holding two or more values (channels, offerings, journey stages)
    lists them one under the other as bullets, all styled alike; a single value
    is plain text indented to where the bullets' text starts, so the text of a
    column begins at one x. The Actions cell has no bullets: its "#12" buttons
    sit side by side, wrap between buttons and never inside one.

    Drawn on the Customer Channel table's ground and edges (head, hairlines,
    rounded corners), with a column of its own per fact. The table sizes its
    own cells; text wraps, and only a window too narrow for the columns
    scrolls the table inside its own box.
*/

const DASH = "—";

interface ChannelResourceTableProps {
    table: Table;
    /** "Lumen & Loom": the Segment, for the caption and the controls' names. */
    segmentName: string;
    onOpenCard?: (row: ChannelResourceRow) => void;
    onOpenAction?: (actionId: string) => void;
    /** Pointing at a row lights its actions in the Customer Channel table. */
    onLit?: (lit: ActionLit) => void;
    /** Its summary line under it (left out where the rows are filtered: it adds up every row). */
    summary?: boolean;
}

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

export default function ChannelResourceTable({ table, segmentName, onOpenCard, onOpenAction, onLit, summary: showSummary = true }: ChannelResourceTableProps) {

    const { rows, summaryLines, summary } = table;

    return (
        <div className="channel-resource-block">

            <div className="channel-resource-table-wrap">

                <table className="channel-resource-table">

                    <caption>
                        {"Channel expenses of " + segmentName + ": each resource, what it costs and the actions it serves. Generated from the Channels."}
                    </caption>

                    <thead>
                        <tr>
                            <th scope="col" className="channel-resource-col-resource">Channel Expense</th>
                            <th scope="col" className="channel-resource-col-cost">{labelWithCurrency("Cost", table.currency)}</th>
                            <th scope="col" className="channel-resource-col-frequency">Frequency</th>
                            <th scope="col" className="channel-resource-col-behaviour">Behaviour</th>
                            <th scope="col" className="channel-resource-col-channel">
                                <span className="channel-resource-head-line">Channel</span>
                                <span className="channel-resource-head-rule" aria-hidden="true" />
                                <span className="channel-resource-head-line">Subchannel</span>
                            </th>
                            <th scope="col" className="channel-resource-col-offerings">Offerings</th>
                            <th scope="col" className="channel-resource-col-stages">Journey stages</th>
                            <th scope="col" className="channel-resource-col-actions">Actions</th>
                        </tr>
                    </thead>

                    <tbody>
                        {rows.map(row => (
                            <tr
                                key={row.resourceId}
                                className={"channel-resource-row " + markTint("resource", row.colour)}
                                onMouseEnter={() => onLit?.({ kind: "resources", ids: row.linkIds })}
                                onMouseLeave={() => onLit?.(null)}
                            >

                                <th scope="row" className="channel-resource-name">
                                    <TextLink
                                        type="button"
                                        className="channel-resource-open"
                                        disabled={!onOpenCard}
                                        title={"Open " + row.name + " on Infrastructure & Capability"}
                                        onClick={() => onOpenCard?.(row)}
                                    >
                                        <span className="channel-resource-dot" aria-hidden="true" />
                                        <span>{row.name}</span>
                                    </TextLink>
                                </th>

                                <td className="channel-resource-cost">
                                    <span>{row.amountText}</span>
                                    {row.costDetail && <span className="channel-resource-detail">{" (" + row.costDetail + ")"}</span>}
                                </td>

                                <td className="channel-resource-frequency">{row.frequencyText || DASH}</td>

                                <td className="channel-resource-behaviour">{row.behaviour || DASH}</td>

                                {/* Where it was made first, then each other channel it shows in. */}
                                <td className="channel-resource-places">
                                    {row.placesOf.length === 0
                                        ? DASH
                                        : [...new Set(row.placesOf.map(place => place.channel))].map(channel => {
                                            const subs = row.placesOf.filter(place => place.channel === channel).map(place => place.sub);
                                            return (
                                                <div className="channel-resource-place" key={channel}>
                                                    <span className="channel-resource-place-channel">{channel || DASH}</span>
                                                    <span className="channel-resource-place-rule" aria-hidden="true" />
                                                    {subs.length > 1
                                                        ? <ul className="channel-resource-list channel-resource-lined channel-resource-subs">{subs.map(sub => <li key={sub}>{sub}</li>)}</ul>
                                                        : <span className="channel-resource-place-sub">{subs[0]}</span>}
                                                </div>
                                            );
                                        })}
                                </td>

                                <td>
                                    <Values items={row.offerings.map(name => ({ key: name, node: name }))} />
                                </td>

                                <td>
                                    <Values items={row.stages.map(name => ({ key: name, node: name }))} />
                                </td>

                                <td>
                                    <Chips items={row.actions.map(action => ({
                                        key: action.id,
                                        node: (
                                            <button
                                                type="button"
                                                className="channel-resource-action"
                                                title={"#" + action.order + (action.text ? " " + action.text : "")}
                                                aria-label={"Go to action #" + action.order + (action.text ? ": " + action.text : "")}
                                                onClick={() => onOpenAction?.(action.id)}
                                            >
                                                {"#" + action.order}
                                            </button>
                                        )
                                    }))} />
                                </td>

                            </tr>
                        ))}
                    </tbody>

                </table>

            </div>

            {/* Each figure a line of its own (Design 2 s16, "Reading for everyone", item 3). */}
            {showSummary && <div className="channel-resource-summary">
                <span className="channel-resource-summary-label">{"Summary of the rows above (not a forecast)" + (summaryLines.length === 0 ? ": no cost counted yet" : ":")}</span>
                {(summaryLines.length > 0 || summary.notSummed > 0) && (
                    <ul className="financial-list">
                        {summaryLines.map(line => <li key={line}>{line}</li>)}
                        {summary.notSummed > 0 && <li>{summary.notSummed + (summary.notSummed === 1 ? " resource" : " resources") + " not added up (another currency or frequency)"}</li>}
                    </ul>
                )}
            </div>}

        </div>
    );

}
