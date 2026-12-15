import { useState } from "react";

import type { CashMonth } from "../../../framework/engine/financial/FinancialModel.ts";
import TextLink from "../fields/TextLink.tsx";
import { FigureTable } from "./FinancialParts.tsx";

/*
    THE ONE CHART PART OF THE FINANCIAL PAGES AND DOCUMENTS (owner, 2026-12-14 12:08 UTC+2, "Charts - go on": the charts proposal, "One chart style for
    all"). Every money chart is drawn here: one scale, round gridlines, money ticks, a label each quarter, markers, a hover target the full height of every
    month, a "Show as table" view carrying the same figures, and a sentence that says what the chart shows. A chart only chooses its series. Interface 1 s
    "Charts"; layout check "chart-labels-inside".
*/

/** One series a month: bars stand on the zero line (up for a gain, down for a cost); a line joins the months. */
interface ChartSeries {
    label: string;
    /** The app's chart colour it takes: money in, money out, the balance line, or the good and risk hues. */
    tone: "in" | "out" | "balance" | "good" | "risk";
    form: "bar" | "line";
    /** Signed, one a month. */
    values: number[];
    /** A bar's tone where its value is under zero (a loss in the risk hue beside a profit in the good one). */
    negativeTone?: ChartSeries["tone"];
    /** A line under the series' figure in the hover, where a month has one ("incl. loan repayments £400"). */
    note?: (index: number) => string | null;
}

/** A month the chart marks with a dashed line and its words ("Break even", "Funds run out"). */
interface ChartMarker {
    /** 1-based. */
    month: number;
    label: string;
    tone: "good" | "risk";
}

const CHART = {
    width: 960,
    height: 280,
    right: 16,
    top: 16,
    bottom: 36
};

/* The font .financial-axis-text draws the tick labels in: 400 weight, --font-small (14px), Inter. One literal string (the SVG has not been laid out yet the
   first time this runs). */
const AXIS_TICK_FONT = "400 14px Inter, sans-serif";

let axisMeasureCanvas: HTMLCanvasElement | null = null;

/** The widest tick label, so the left margin is exactly what it needs ("$100,000" needs more than "£500"). */
function widestLabel(labels: string[]): number {
    if (!axisMeasureCanvas) {
        axisMeasureCanvas = document.createElement("canvas");
    }
    const context = axisMeasureCanvas.getContext("2d");
    if (!context) {
        return 0;
    }
    context.font = AXIS_TICK_FONT;
    return labels.reduce((max, label) => Math.max(max, context.measureText(label).width), 0);
}

/** Gridlines at round amounts, about four across the range, never finer than one whole unit. */
export function chartTicks(low: number, high: number): number[] {
    const rough = (high - low) / 4;
    const magnitude = Math.pow(10, Math.floor(Math.log10(rough)));
    const step = Math.max(1, [1, 2, 2.5, 5, 10].map(m => m * magnitude).find(s => s >= rough) ?? rough);
    const ticks: number[] = [];
    for (let tick = Math.ceil(low / step) * step; tick <= high + 1e-9; tick += step) {
        ticks.push(Math.abs(tick) < 1e-9 ? 0 : tick);
    }
    return ticks;
}

/** The months that carry a label: one each quarter, or each half year on a plan over three years; the last always, the regular one before it only with room. */
export function labelledMonths(count: number): number[] {
    const step = count > 36 ? 6 : 3;
    return Array.from({ length: count }, (_, index) => index).filter(index => index === count - 1 || (index % step === 0 && count - 1 - index >= step));
}

export default function FinancialChart({ name, months, series, format, markers = [], summary }: {
    /** What the chart is, read out with its summary: "Cash timeline". */
    name: string;
    /** Each month's label ("Feb '25"), one per value. */
    months: string[];
    series: ChartSeries[];
    format: (amount: number) => string;
    markers?: ChartMarker[];
    /** One sentence of what the chart shows, under it and read out with it ("Cash is lowest in Aug 2025 at -£4,200."). */
    summary: string;
}) {

    const [hovered, setHovered] = useState<number | null>(null);
    const [asTable, setAsTable] = useState(false);

    const count = Math.max(1, months.length);
    const all = series.flatMap(entry => entry.values);
    const high = Math.max(1, ...all);
    const low = Math.min(0, ...all);
    const ticks = chartTicks(low, high);
    const chartLeft = Math.max(40, Math.ceil(widestLabel(ticks.map(format))) + 16);
    const plotWidth = CHART.width - chartLeft - CHART.right;
    const plotHeight = CHART.height - CHART.top - CHART.bottom;
    const y = (amount: number) => CHART.top + (high - amount) / (high - low) * plotHeight;
    const slot = plotWidth / count;
    const x = (index: number) => chartLeft + index * slot;
    const centre = (index: number) => x(index) + slot / 2;
    const labelled = new Set(labelledMonths(count));

    // (The bars of one month stand side by side, 2px apart, centred in its slot.)
    const bars = series.filter(entry => entry.form === "bar");
    const lines = series.filter(entry => entry.form === "line");
    const barWidth = Math.max(4, Math.min(14, slot / Math.max(2, bars.length) - 3));
    const barsWidth = bars.length * barWidth + (bars.length - 1) * 2;

    return (
        <figure className="financial-chart">

            <div className="financial-chart-bar">
                <ul className="financial-chart-legend">
                    {series.map(entry => (
                        <li key={entry.label}><span className={"financial-swatch financial-swatch-" + entry.tone + (entry.form === "line" ? " financial-swatch-line" : "")} />{entry.label}</li>
                    ))}
                </ul>
                <TextLink type="button" className="business-engagement-link" onClick={() => setAsTable(current => !current)}>
                    {asTable ? "Show as chart" : "Show as table"}
                </TextLink>
            </div>

            {asTable
                ? (
                    <div className="financial-table-scroll">
                        <FigureTable>
                            <thead>
                                <tr>
                                    <th scope="col">Month</th>
                                    {series.map(entry => <th key={entry.label} scope="col">{entry.label}</th>)}
                                </tr>
                            </thead>
                            <tbody>
                                {months.map((month, index) => (
                                    <tr key={month + index} className={lines.some(entry => entry.tone === "balance" && entry.values[index] < 0) ? "financial-row-negative" : undefined}>
                                        <th scope="row">{month}</th>
                                        {series.map(entry => <td key={entry.label}>{format(entry.values[index] ?? 0)}</td>)}
                                    </tr>
                                ))}
                            </tbody>
                        </FigureTable>
                    </div>
                )
                : (
                    <div className="financial-chart-plot" onMouseLeave={() => setHovered(null)}>

                        <svg viewBox={"0 0 " + CHART.width + " " + CHART.height} role="img" aria-label={name + " over " + count + " months. " + summary}>

                            {ticks.map(tick => (
                                <g key={tick}>
                                    <line className={tick === 0 ? "financial-axis-zero" : "financial-grid"} x1={chartLeft} x2={CHART.width - CHART.right} y1={y(tick)} y2={y(tick)} />
                                    <text className="financial-axis-text" x={chartLeft - 8} y={y(tick) + 4} textAnchor="end">{format(tick)}</text>
                                </g>
                            ))}

                            {months.map((month, index) => (
                                <g key={month + index}>
                                    {bars.map((entry, at) => {
                                        const value = entry.values[index] ?? 0;
                                        if (value === 0) {
                                            return null;
                                        }
                                        const left = centre(index) - barsWidth / 2 + at * (barWidth + 2);
                                        return (
                                            <rect key={entry.label} className={"financial-bar-" + (value < 0 && entry.negativeTone ? entry.negativeTone : entry.tone)} x={left} width={barWidth}
                                                y={Math.min(y(value), y(0))} height={Math.max(1, Math.abs(y(0) - y(value)))} rx={2} />
                                        );
                                    })}
                                    {labelled.has(index) && (
                                        // (The last month's label ends on the plot's right edge, so it is never cut by the drawing's edge.)
                                        index === count - 1 && count > 1
                                            ? <text className="financial-axis-text" x={x(index) + slot} y={CHART.height - 12} textAnchor="end">{month}</text>
                                            : <text className="financial-axis-text" x={centre(index)} y={CHART.height - 12} textAnchor="middle">{month}</text>
                                    )}
                                </g>
                            ))}

                            {lines.map(entry => (
                                <g key={entry.label}>
                                    <path className={"financial-line financial-line-" + entry.tone}
                                        d={entry.values.map((value, index) => (index === 0 ? "M" : "L") + centre(index).toFixed(1) + " " + y(value).toFixed(1)).join(" ")} />
                                    {/* (A month a line falls under zero is marked in the risk hue: cash pressure, even where the totals add up.) */}
                                    {entry.values.map((value, index) => value < 0 && (
                                        <circle key={index} className="financial-balance-negative" cx={centre(index)} cy={y(value)} r={4} />
                                    ))}
                                </g>
                            ))}

                            {markers.map(marker => {
                                const at = centre(marker.month - 1);
                                return (
                                    <g key={marker.label} className={"financial-marker financial-marker-" + marker.tone}>
                                        <line x1={at} x2={at} y1={CHART.top} y2={CHART.height - CHART.bottom} />
                                        <text x={at + 4} y={CHART.top + 10}>{marker.label}</text>
                                    </g>
                                );
                            })}

                            {hovered !== null && <rect className="financial-hover" x={x(hovered)} width={slot} y={CHART.top} height={plotHeight} />}

                            {months.map((_, index) => (
                                <rect key={"hit-" + index} className="financial-hit" x={x(index)} width={slot} y={CHART.top} height={plotHeight} onMouseEnter={() => setHovered(index)} />
                            ))}

                        </svg>

                        {hovered !== null && (
                            <div className="financial-tooltip" style={{
                                left: (centre(hovered) / CHART.width * 100) + "%",
                                transform: hovered > count / 2 ? "translateX(calc(-100% - 12px))" : "translateX(12px)"
                            }}>
                                <strong>{months[hovered]}</strong>
                                {series.map(entry => {
                                    const note = entry.note?.(hovered) ?? null;
                                    return (
                                        <span key={entry.label} className="financial-tooltip-series">
                                            <span><i className={"financial-swatch financial-swatch-" + entry.tone + (entry.form === "line" ? " financial-swatch-line" : "")} />{entry.label}: {format(entry.values[hovered] ?? 0)}</span>
                                            {note && <span className="financial-tooltip-note">{note}</span>}
                                        </span>
                                    );
                                })}
                            </div>
                        )}

                    </div>
                )}

            <figcaption className="financial-chart-summary">{summary}</figcaption>

        </figure>
    );

}

/**
 * MONEY IN AND MONEY OUT, MONTH BY MONTH, AND THE BALANCE THEY LEAVE (the Financial Forecast's Funding Timeline and Revenue-Adjusted Financial Position): in
 * rises above the zero line and out falls below it, on one scale, the balance a line over both.
 */
export function CashTimelineChart({ timeline, format, markers = [], inLabel = "Money in", outLabel = "Money out", without }: {
    timeline: CashMonth[];
    /** The balance with no funding at all, a second line beside the balance (Questions 20 s28). */
    without?: CashMonth[];
    format: (amount: number) => string;
    markers?: ChartMarker[];
    inLabel?: string;
    outLabel?: string;
}) {
    return (
        <FinancialChart
            name="Cash timeline"
            months={timeline.map(month => month.label)}
            format={format}
            markers={markers}
            summary={cashSummary(timeline, format, markers)}
            series={[
                { label: inLabel, tone: "in", form: "bar", values: timeline.map(month => month.inflow) },
                { label: outLabel, tone: "out", form: "bar", values: timeline.map(month => -month.outflow),
                    note: index => timeline[index].loanRepayment > 0 ? "incl. loan repayments " + format(timeline[index].loanRepayment) : null },
                { label: "Balance", tone: "balance", form: "line", values: timeline.map(month => month.balance) },
                ...(without ? [{ label: "Balance without the funding", tone: "risk" as const, form: "line" as const, values: without.map(month => month.balance) }] : [])
            ]}
        />
    );
}

/** The cash chart's sentence: its lowest month, then its markers in order ("Cash is lowest in Aug 2025, at -£4,200. Break even in Jan 2026."). */
export function cashSummary(timeline: readonly CashMonth[], format: (amount: number) => string, markers: readonly ChartMarker[] = []): string {
    if (timeline.length === 0) {
        return "No months to show yet.";
    }
    const lowest = timeline.reduce((low, month) => month.balance < low.balance ? month : low, timeline[0]);
    const marked = [...markers].sort((a, b) => a.month - b.month)
        .map(marker => " " + marker.label + " in " + (timeline[marker.month - 1]?.label ?? "month " + marker.month) + ".");
    return "Cash is lowest in " + lowest.label + ", at " + format(lowest.balance) + "." + marked.join("");
}

/** One row of a forecast table by its label: its monthly values, or none. */
function rowOf(table: { rows: readonly { label: string; values: readonly number[] }[] }, label: string): number[] {
    return [...(table.rows.find(row => row.label === label)?.values ?? [])];
}

/**
 * THE BREAK-EVEN SERIES (the charts proposal, chart 2, "When do sales pay for the costs?"): the revenue and the costs of each month as the Profit & Loss counts
 * them (the cost of sales and the operating expenses: revenue less the operating profit), and the first month the revenue covers them, 1-based, or null.
 */
export function breakEvenSeries(profitAndLoss: { rows: readonly { label: string; values: readonly number[] }[] }): { revenue: number[]; costs: number[]; month: number | null } {
    const revenue = rowOf(profitAndLoss, "Revenue");
    const operating = rowOf(profitAndLoss, "Operating profit");
    const costs = revenue.map((amount, index) => Math.round((amount - (operating[index] ?? 0)) * 100) / 100);
    const at = revenue.findIndex((amount, index) => amount > 0 && amount >= costs[index] - 0.005);
    return { revenue, costs, month: at < 0 ? null : at + 1 };
}

/** Revenue and costs, month by month, two lines; the first month revenue covers the costs marked "Break even". */
export function BreakEvenChart({ months, profitAndLoss, format }: { months: string[]; profitAndLoss: { rows: readonly { label: string; values: readonly number[] }[] }; format: (amount: number) => string }) {
    const { revenue, costs, month } = breakEvenSeries(profitAndLoss);
    return (
        <FinancialChart
            name="Break-even"
            months={months}
            format={format}
            markers={month !== null ? [{ month, label: "Break even", tone: "good" }] : []}
            summary={month !== null
                ? "Revenue covers the costs from " + months[month - 1] + ": " + format(revenue[month - 1]) + " against " + format(costs[month - 1]) + "."
                : "Revenue does not cover the costs within the plan."}
            series={[
                { label: "Revenue", tone: "in", form: "line", values: revenue },
                { label: "Costs", tone: "out", form: "line", values: costs }
            ]}
        />
    );
}

/** The profit (or loss) before tax of each month, a bar about zero: a profit in the good hue, a loss in the risk hue. */
export function ProfitChart({ months, profitAndLoss, format }: { months: string[]; profitAndLoss: { rows: readonly { label: string; values: readonly number[] }[] }; format: (amount: number) => string }) {
    const profit = rowOf(profitAndLoss, "Profit before tax");
    return (
        <FinancialChart
            name="Profit or loss"
            months={months}
            format={format}
            summary={profitSummary(months, profit, format)}
            series={[{ label: "Profit or loss before tax", tone: "good", negativeTone: "risk", form: "bar", values: profit }]}
        />
    );
}

/** The profit chart's sentence: the deepest loss, and the first month of profit from which it stays in profit. */
export function profitSummary(months: readonly string[], profit: readonly number[], format: (amount: number) => string): string {
    if (profit.length === 0) {
        return "No months to show yet.";
    }
    const deepest = profit.reduce((low, amount, index) => amount < profit[low] ? index : low, 0);
    const lastLoss = profit.reduce((last, amount, index) => amount < 0 ? index : last, -1);
    const loss = profit[deepest] < 0 ? "The deepest loss is " + format(profit[deepest]) + " in " + months[deepest] + ". " : "";
    const turn = lastLoss < 0 ? "Every month is in profit." : lastLoss === profit.length - 1 ? "The plan ends in a loss." : "In profit every month from " + months[lastLoss + 1] + ".";
    return loss + turn;
}
