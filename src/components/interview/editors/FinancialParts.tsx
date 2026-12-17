import CardBody from "../cards/CardBody.tsx";
import { ReactNode, useLayoutEffect, useRef, useState } from "react";

import type { StrategyMonthValue } from "../../../framework/engine/answers/AnswerUtils.ts";
import {
    withinPlan
} from "../../../framework/engine/financial/FinancialModel.ts";
import { SOURCES } from "../../../framework/engine/Sources.ts";

import InfoNote, { InfoPoint, InfoText } from "../fields/InfoNote.tsx";
import MonthYearPicker from "../fields/MonthYearPicker.tsx";
import FoldArrow from "../fields/FoldArrow.tsx";
import { toggledIn } from "../fields/toggledIn.ts";
import { shareText, type CostGroupShare } from "../../../framework/engine/financial/costShares.ts";
import { fontsReady, fontsSettled } from "../../../hooks/fontsReady.ts";

/*
    The pieces the two Financial pages share: a month within the
    plan, a row of headline figures, the cash timeline, and the list
    of decision signals.
*/

/**
 * A month inside the plan -- when a cost falls, a grant arrives, a
 * loan starts. Months outside the plan are shown but not offered.
 */
export function PlanMonthField({

    label,

    value,

    planStart,

    planMonths,

    onChange,

    disabled = false,

    info,

    inline = false

}: {

    label: string;
    value: StrategyMonthValue;
    planStart: StrategyMonthValue;
    /** The plan's length: a month after it cannot be picked. */
    planMonths?: number;
    onChange: (next: StrategyMonthValue) => void;
    disabled?: boolean;
    info?: InfoPoint[];
    /** The label beside the picker rather than above it. */
    inline?: boolean;

}) {

    return (
        <CardBody parts={[{ field: label, info: info, inline: inline, by: "business", control: <>
            <MonthYearPicker
                hideLabel
                label={label}
                value={value}
                disabled={disabled}
                firstYear={Number(planStart.year) || new Date().getFullYear()}
                isAllowed={(month, year) => withinPlan(planStart, month, year, planMonths)}
                onChange={onChange}
            />
        
        </> }]} />
    );

}

/**
 * Utilisation -- demand hours against capacity -- its "i" beside the
 * percent on Sustainability and (the same content) on
 * Infrastructure & Capability's own budget lines.
 */
export const CAPACITY_UTILISATION_HELP: InfoPoint[] = [
    { title: "Formula", text: "Utilisation = Demand hours ÷ Available hours" },
    "How much of the available time the planned work needs. Above 100% means more work than capacity.",
    { title: "Based on", source: SOURCES.capacityUtilisation }
];

/**
 * EVERY NUMERIC TABLE: a label column (Month, Date, Item) as wide as
 * its widest label, and every column of figures one equal share of
 * the rest -- so the gap from one column's figures to the next is the
 * same across the table (`.financial-figure-table`, conversation.css).
 * The label column's width is measured here, from its cells' own
 * text, and handed to the stylesheet; the table lays out fixed on it.
 */
export function FigureTable({ className, fit = false, children }: { className?: string; fit?: boolean; children: ReactNode }) {

    const ref = useRef<HTMLTableElement | null>(null);

    useLayoutEffect(() => {

        const table = ref.current;

        if (!table) {
            return;
        }

        let live = true;

        const measure = () => {
            if (!live) {
                return;
            }
            let widest = 0;
            // (A fitted table's names may wrap: they are measured on one line each, so the column never narrows on its own last measure.)
            if (fit) {
                table.classList.add("is-measuring");
            }
            for (const row of Array.from(table.rows)) {
                const cell = row.cells[0];
                if (!cell || cell.colSpan > 1) {
                    continue;
                }
                const range = document.createRange();
                range.selectNodeContents(cell);
                const style = getComputedStyle(cell);
                const text = typeof range.getBoundingClientRect === "function" ? range.getBoundingClientRect().width : 0;
                widest = Math.max(widest, text +
                    (parseFloat(style.paddingLeft) || 0) + (parseFloat(style.paddingRight) || 0));
            }
            // (A TABLE THAT FITS ITS BOX (`fit`, the share tables): the label column gives way where the names and the figure columns, 5em each, do not fit
            // the box; its names then wrap between their words, and nothing scrolls out of sight.)
            if (fit) {
                table.classList.remove("is-measuring");
            }
            if (fit && table.parentElement) {
                const columns = Math.max(1, (table.rows[0]?.cells.length ?? 2) - 1);
                const room = table.parentElement.clientWidth - columns * 5 * (parseFloat(getComputedStyle(table).fontSize) || 16);
                if (room > 0) {
                    widest = Math.min(widest, room);
                }
            }
            table.style.setProperty("--figure-label-width", Math.ceil(widest + 1) + "px");
        };

        measure();
        if (!fontsSettled()) {
            void fontsReady().then(measure);
        }

        return () => { live = false; };

    });

    return (
        <table ref={ref} className={"financial-table financial-figure-table" + (className ? " " + className : "")}>
            {children}
        </table>
    );

}

/** One headline figure, with what it means. */
interface FigureTile {
    label: string;
    value: string;
    /** A second line under the value; several, one under the other (the pricing lines). */
    detail?: string | string[];
    info?: InfoPoint[];
    tone?: "risk" | "good" | "neutral";
    /** The place an internal link opens (openPlace): a figure that was a line of its own keeps its anchor on its tile. */
    anchor?: string;
}

export function FigureTiles({ tiles }: { tiles: FigureTile[] }) {
    return (
        <div className="financial-tiles">
            {tiles.map(tile => (
                <div
                    className={"financial-tile" + (tile.tone ? " financial-tile-" + tile.tone : "")}
                    key={tile.label}
                    data-anchor={tile.anchor}
                >
                    <span className="financial-tile-label">
                        <InfoText text={tile.label}>
                            {tile.info && <InfoNote label={tile.label} points={tile.info} fullList />}
                        </InfoText>
                    </span>
                    <span className="financial-tile-value">{tile.value}</span>
                    {(Array.isArray(tile.detail) ? tile.detail : tile.detail ? [tile.detail] : []).map(line => <span key={line} className="financial-tile-detail">{line}</span>)}
                </div>
            ))}
        </div>
    );
}




/* ==========================================================
   The cash timeline
========================================================== */

/** A month to call out on the chart: break even, money running out. */
/** What each Financial page says about one of its sections. */
export interface FinancialSection {
    title: string;
    instructions: string[];
    info: InfoPoint[];
}



/**
 * A WHOLE BY ITS PARTS, EACH A SHARE (owner, 2026-12-13 22:16 and 23:29 UTC+2, the Costs dialog's groups; the Revenue Streams dialog's streams since A4, approved
 * 2026-12-15): its title with an "i", then a table of Name | Amount | Share, the largest first, a group of several lines folded with its arrow and drilled to
 * them, and the Total at 100%. One part for every such table, so they read alike.
 */
export function ShareTable({ anchor, title, info, nameHeading, amountHeading, table, format }: {
    anchor: string;
    title: string;
    info: InfoPoint[];
    nameHeading: string;
    amountHeading: string;
    table: { groups: CostGroupShare[]; total: number };
    format: (amount: number) => string;
}) {
    const [open, setOpen] = useState<ReadonlySet<string>>(new Set());
    if (table.groups.length === 0) {
        return null;
    }
    return (
        <div className="financial-table-scroll financial-share-table" data-anchor={anchor}>
            <p className="financial-total">
                <strong>
                    <InfoText text={title}>
                        <InfoNote label={title} points={info} fullList />
                    </InfoText>
                </strong>
            </p>
            <FigureTable className="financial-cost-groups" fit>
                <thead>
                    <tr>
                        <th scope="col">{nameHeading}</th>
                        <th scope="col">{amountHeading}</th>
                        <th scope="col">Share</th>
                    </tr>
                </thead>
                <tbody>
                    {table.groups.map(group => {
                        // (A group of one line, named as its group, is a row of its own with no fold: nothing to drill to.)
                        const drills = !(group.lines.length === 1 && group.lines[0].name === group.name);
                        const shown = drills && open.has(group.name);
                        return [
                            <tr key={group.name} className="financial-cost-group">
                                <th scope="row">
                                    {drills && <FoldArrow variant="label" open={shown} label={group.name} onToggle={() => setOpen(current => toggledIn(current, group.name))} />}
                                    {group.name}
                                </th>
                                <td>{format(group.amount)}</td>
                                <td>{shareText(group.share)}</td>
                            </tr>,
                            ...(shown ? group.lines.map((line, at) => (
                                <tr key={group.name + ":" + at} className="financial-cost-group-line">
                                    <th scope="row">{line.name}</th>
                                    <td>{format(line.amount)}</td>
                                    <td>{shareText(line.share)}</td>
                                </tr>
                            )) : [])
                        ];
                    })}
                    <tr>
                        <th scope="row">Total</th>
                        <td>{format(table.total)}</td>
                        <td>100%</td>
                    </tr>
                </tbody>
            </FigureTable>
        </div>
    );
}
