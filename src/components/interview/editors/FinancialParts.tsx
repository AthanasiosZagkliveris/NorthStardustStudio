import CardBody from "../cards/CardBody.tsx";
import { ReactNode, useLayoutEffect, useRef } from "react";

import type { StrategyMonthValue } from "../../../framework/engine/answers/AnswerUtils.ts";
import {
    withinPlan
} from "../../../framework/engine/financial/FinancialModel.ts";
import { SOURCES } from "../../../framework/engine/Sources.ts";

import InfoNote, { InfoPoint, InfoText } from "../fields/InfoNote.tsx";
import MonthYearPicker from "../fields/MonthYearPicker.tsx";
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
export function FigureTable({ className, children }: { className?: string; children: ReactNode }) {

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


