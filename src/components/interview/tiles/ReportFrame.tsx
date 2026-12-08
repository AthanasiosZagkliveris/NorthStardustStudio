import { CSSProperties, ReactNode, useEffect, useState } from "react";
import RadioChoice from "../../controls/RadioChoice.tsx";
import BoxActions from "../fields/ReorderControls.tsx";
import { TABLE_SIZES } from "./CapabilityOverview.tsx";
import { LAYER_TOP_BACK_QUERY } from "./CarouselArrows.tsx";

/** Whether the window is a phone's, upright or sideways (LAYER_TOP_BACK_QUERY), kept up to date as it turns. */
export function usePhoneWindow(): boolean {
    const query = () => typeof window !== "undefined" && typeof window.matchMedia === "function" ? window.matchMedia(LAYER_TOP_BACK_QUERY) : null;
    const [phone, setPhone] = useState(() => query()?.matches ?? false);
    useEffect(() => {
        const list = query();
        if (!list) {
            return;
        }
        const update = () => setPhone(list.matches);
        list.addEventListener?.("change", update);
        update();
        return () => list.removeEventListener?.("change", update);
    }, []);
    return phone;
}

/**
 * A REPORT'S FRAME, one for every report the app draws (the Inventory, its Channel Costs set-up among them): the bar -- how many lines are shown of how many,
 * what the report adds (a legend, a chip), Tiles or Table,
 * the table's three text sizes, and the funnel's window -- over the report's own body, which scrolls. The body is given the view and, for a table, the style of
 * its text size (`--table-font`, `--table-pad`, `data-size`).
 */
export default function ReportFrame({ count, extra, legend, chip, label, menu, children }: {
    /** "12 of 30". */
    count: string;
    /** What the report adds to its bar, after the count (the Inventory's incomplete line and chip). */
    extra?: ReactNode;
    /** The report's legend: in its bar, or on a phone in the funnel's window with the other controls. */
    legend?: ReactNode;
    /** What stands after the legend in the bar on every screen (the Inventory's "Connected to" chip). */
    chip?: ReactNode;
    /** What the funnel's window is for, for assistive technology ("all tiles"). */
    label: string;
    /** The funnel's window: the report's own blocks, or blocks that follow the view (a table's Columns only in the Table view). */
    menu: ReactNode | ((view: "tiles" | "table") => ReactNode);
    children: (view: "tiles" | "table", table: { "data-size": string; style: CSSProperties }) => ReactNode;
}) {
    const [view, setView] = useState<"tiles" | "table">("tiles");
    // (The table's text: the small size below 1900px of window, the body size above; kept while the report stays open.)
    const [tableSize, setTableSize] = useState(() => typeof window !== "undefined" && window.innerWidth < 1900 ? 0 : 1);
    // (ON A PHONE, UPRIGHT OR SIDEWAYS, THE BAR'S CONTROLS IN THE FUNNEL'S WINDOW (owner, 2026-12-02 21:23 UTC+2, the preview on his phone: "On mobile, any controls out
    // of the filter button, place them in it, to save space"): Tiles or Table, the table's text sizes and the legend stand at the window's top, under "View"; the
    // bar keeps the count, the incomplete line and the chip. Tablets and laptops keep them in the bar.)
    const phone = usePhoneWindow();
    const views = (
        <RadioChoice
            className="capability-overview-views"
            label="View"
            group="capability-overview-view"
            options={[{ id: "tiles", label: "Tiles" }, { id: "table", label: "Table" }]}
            value={view}
            onChange={setView}
        />
    );
    const sizes = view === "table" && (
        <RadioChoice
            className="capability-overview-sizes"
            label="Table text size"
            group="capability-overview-size"
            options={TABLE_SIZES.map((size, at) => ({ id: size.id, label: <span className="capability-overview-size-aa" data-size={size.id}>Aa</span>, name: ["Smaller text", "Standard text", "Larger text"][at] }))}
            value={TABLE_SIZES[tableSize].id}
            onChange={(next) => { const at = TABLE_SIZES.findIndex(size => size.id === next); if (at >= 0) { setTableSize(at); } }}
        />
    );
    const body = typeof menu === "function" ? menu(view) : menu;
    return (
        <div className={"capability-overview" + (view === "table" ? " capability-overview-table-mode" : "")}>
            <div className="capability-overview-bar" data-part="dialog-title">
                <span className="capability-overview-count">{count}</span>
                {extra}
                {!phone && legend}
                {chip}
                {!phone && views}
                {!phone && sizes}
                <BoxActions label={label} menuContent={phone ? (
                    <>
                        <div className="capability-overview-menu capability-overview-menu-controls">
                            <div className="capability-overview-menu-section" role="group" aria-label="View">
                                <p className="capability-overview-menu-section-title">View</p>
                                {views}
                                {sizes}
                                {legend}
                            </div>
                        </div>
                        {body}
                    </>
                ) : body} keepOpen />
            </div>
            <div className="capability-overview-scroll">
                {children(view, { "data-size": TABLE_SIZES[tableSize].id, style: { "--table-font": TABLE_SIZES[tableSize].font, "--table-pad": TABLE_SIZES[tableSize].pad } as CSSProperties })}
            </div>
        </div>
    );
}
