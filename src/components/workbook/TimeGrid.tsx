import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";

import CellRemoveButton from "../controls/CellRemoveButton.tsx";
import OptionPicker from "../interview/fields/OptionPicker.tsx";
import NavArrow from "../controls/NavArrow.tsx";
import { usePhoneLayer } from "../../hooks/useVerticalLayout.ts";

/**
 * THE TIME GRID (the organisation planner, section 8, "The screen"; owner's go 2026-12-19 15:45 UTC+2; Shared components, "TimeGrid"): days side by side, the
 * hours of the day down the side, and in each day a LANE for each person, side by side, so two people never block each other. A block is a piece of work: its
 * name, the person's initials and its Hrs, on the person's colour (Colours s3, "A person's colour"); work that comes down from an earlier section stands faded,
 * a staff break grey, a part outside the opening hours or past a member of staff's Working Hours highlighted. Closed hours and closed days are shaded; untimed
 * work stands in a strip at the top of its day.
 *
 * THE HOURS run down from the earliest at the top to the latest at the bottom, a mark at every hour, as every calendar's day and week views (Google Calendar,
 * Outlook, FullCalendar's time grid). THE GRID FITS THE SCREEN (owner, 2026-12-20): its days share the card's width and its hours the window's height under the
 * app header, so it is never scrolled, sideways or down (the room is the box it scrolls in, the Workbook's dialog, or the window under the header); an hour is never under two lines of captions.
 *
 * ADJUSTING: drag a block to move it in 10-minute steps (to another day only where its `across` allows), drag its lower edge to change its time, never under 10
 * minutes, press its x to remove it; each change goes back through `onMove`, `onResize`, `onRemove`, which write the rows' cells (still the keyboard way). A click,
 * or a tap, opens the block's rows (`onOpen`; WCAG 2.5.7, a way without dragging). On a touch screen a block is picked up by touching and holding about half a
 * second; moving the finger before then scrolls the page. Near the window's edge a drag scrolls it. A phone shows one day at a time, with its own day arrows.
 * Times are hours and minutes, "02:30 Hrs", never decimals.
 */

/** A day of the grid: its open hours in minutes from midnight, or null where it is closed (a closed weekday, a public holiday, a Closed special day). */
export interface TimeGridColumn {
    id: string;
    label: string;
    open: { from: number; to: number } | null;
    /** A word under the day: a public holiday's name. */
    note?: string;
}

/** A person's lane. */
interface TimeGridLane {
    id: string;
    name: string;
    initials: string;
    hue: number;
}

/** A block of work. `start` and `end` are minutes from midnight; null for untimed work. */
export interface TimeGridBlock {
    key: string;
    column: string;
    lane: string;
    start: number | null;
    end: number | null;
    name: string;
    hours: number;
    /** Work that comes down from an earlier section: faded, not moved here. */
    faded?: boolean;
    /** Outside the opening hours, or past a member of staff's Working Hours. */
    flag?: "outside" | "extra" | "clash";
    isBreak?: boolean;
    /** Moved, stretched and removed here: the section's own work. */
    editable?: boolean;
    /** May move to another day (Weekly's own work). */
    across?: boolean;
}

/** Work is moved and stretched in 10-minute steps, and a block is never shorter than one (owner, 2026-12-20). */
export const STEP = 10;
/** A finger held this long picks a block up (about half a second). */
const HOLD_MS = 500;
/** Before it is picked up, a finger that travels this far is scrolling. */
const SLOP = 8;
/** A block's heights for two lines of caption text and for one (the captions' line, 12 to 14px, and the block's 2px room). */
const TWO_LINES = 36;
const ONE_LINE = 18;
/**
 * THE GRID'S SIZE (owner, 2026-12-21: "The time grids look very stretched; check how other timegrids look like, also, create a control to arrange it"): an
 * hour's height. Medium is the calendars' own (Google Calendar's week view, 48px an hour); Small keeps two lines of captions (36px), Large a third more
 * (64px); Fit shares the window's height, as before.
 */
export const TIME_GRID_SIZES = [
    { id: "small", label: "Small", hour: TWO_LINES },
    { id: "medium", label: "Medium", hour: 48 },
    { id: "large", label: "Large", hour: 64 },
    { id: "fit", label: "Fit to the screen", hour: 0 }
] as const;

export type TimeGridSize = typeof TIME_GRID_SIZES[number]["id"];

/** A drag this near the window's edge scrolls it. */
const EDGE = 48;
/** The common gap (12px, Layout rules s3): the room kept over and under the grid when it is fitted to the window. */
const GAP = 12;

const snap = (value: number) => Math.round(value / STEP) * STEP;

export function clockText(total: number): string {
    const minutes = ((Math.round(total) % 1440) + 1440) % 1440;
    return String(Math.floor(minutes / 60)).padStart(2, "0") + ":" + String(minutes % 60).padStart(2, "0");
}

/** A length of time in hours and minutes, to the minute: "02:30 Hrs", "01:00 Hr" (owner, 2026-12-20: "no decimals for the time. Like 00:00"). */
export function durationText(hours: number): string {
    const total = Math.max(0, Math.round(hours * 60));
    const text = String(Math.floor(total / 60)).padStart(2, "0") + ":" + String(total % 60).padStart(2, "0");
    return text + (total === 60 ? " Hr" : " Hrs");
}

const hrs = durationText;

/** A drag under way: the block, what it does, where it started, and where it is now. */
interface Drag {
    key: string;
    mode: "move" | "size";
    pointerId: number;
    x: number;
    y: number;
    touch: boolean;
    picked: boolean;
    timer: number;
    start: number | null;
    end: number | null;
    column: string;
    across: boolean;
}

export default function TimeGrid({ label, columns, lanes, blocks, from, to, tools, lines, away, size = "medium", onSize, onMove, onResize, onRemove, onOpen }: {
    /** The grid's name for a screen reader ("Weekly, 4 to 10 January"). */
    label: string;
    columns: readonly TimeGridColumn[];
    lanes: readonly TimeGridLane[];
    blocks: readonly TimeGridBlock[];
    /** The hours down the side, in minutes from midnight. */
    from: number;
    to: number;
    /** The section's own arrows and pickers, over the grid. */
    tools?: ReactNode;
    /** Lines under the grid: "39 of 37.50 Hrs this week". */
    lines?: readonly string[];
    /** The person and day pairs on leave ("column|lane"): the lane shaded. */
    away?: ReadonlySet<string>;
    /** An hour's height (`TIME_GRID_SIZES`), chosen by the Size picker over the grid where `onSize` is given. */
    size?: TimeGridSize;
    onSize?: (size: TimeGridSize) => void;
    onMove?: (key: string, column: string, start: number) => void;
    onResize?: (key: string, hours: number) => void;
    onRemove?: (key: string) => void;
    onOpen?: (key: string) => void;
}) {
    const phone = usePhoneLayer();
    const [day, setDay] = useState(0);
    const [preview, setShown] = useState<{ key: string; column: string; start: number; end: number } | null>(null);
    const last = useRef<typeof preview>(null);
    const setPreview = (next: typeof preview) => {
        last.current = next;
        setShown(next);
    };
    const drag = useRef<Drag | null>(null);
    const bodies = useRef(new Map<string, HTMLDivElement>());
    const root = useRef<HTMLDivElement | null>(null);
    const table = useRef<HTMLDivElement | null>(null);
    const [fitted, setFitted] = useState(TWO_LINES);
    const shown = phone && columns.length > 1 ? [columns[Math.min(day, columns.length - 1)]] : columns;
    const span = Math.max(1, (to - from) / 60);
    const hour = size === "fit" ? fitted : TIME_GRID_SIZES.find(entry => entry.id === size)?.hour ?? 48;

    // (Fit to the screen: the hours share the window's height under the app header and the grid's own heads, so the grid is seen whole.)
    useLayoutEffect(() => {
        if (size !== "fit") {
            return;
        }
        const fit = () => {
            const element = table.current;
            if (!element) {
                return;
            }
            // (The room: the box the grid scrolls in (the Workbook's dialog), or the window under the app header.)
            let scroller = element.parentElement;
            while (scroller && !/(auto|scroll)/.test(getComputedStyle(scroller).overflowY)) scroller = scroller.parentElement;
            const header = Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--app-header-height")) || 0;
            const seen = scroller && scroller !== document.documentElement && scroller !== document.body ? scroller.clientHeight : window.innerHeight - header;
            // (The days' heads and the strip of untimed work stand over the hours.)
            const body = element.querySelector<HTMLElement>(".time-grid-day");
            const heads = body ? body.getBoundingClientRect().top - element.getBoundingClientRect().top : 0;
            const room = Math.min(seen, window.innerHeight - header) - heads - GAP * 2;
            const next = Math.max(TWO_LINES, Math.floor(room / span));
            setFitted(current => current === next ? current : next);
        };
        fit();
        window.addEventListener("resize", fit);
        return () => window.removeEventListener("resize", fit);
    }, [size, span, shown.length, blocks.length]);

    // (A block's initials and Hrs wrap between their words under its name (Layout rules s4, "The time grid": text is never clipped, nightly 2026-12-28,
    // "MC 04:30 H" cut in two people's lanes); where they still run past the block's height, or a word is wider than its lane, the block keeps its name,
    // as a block shorter than two lines does, its full words its name and tooltip. Read after every drawing and whenever the grid's width changes.)
    useLayoutEffect(() => {
        const element = table.current;
        if (!element) {
            return;
        }
        const fit = () => {
            const all = [...element.querySelectorAll<HTMLElement>(".time-grid-day .time-grid-block")];
            for (const block of all) delete block.dataset.fit;
            const cut = all.filter(block => {
                const meta = block.querySelector<HTMLElement>(".time-grid-block-meta");
                if (block.dataset.size || !meta) return false;
                return meta.scrollWidth > meta.clientWidth + 0.5 || meta.offsetTop + meta.offsetHeight > block.clientHeight + 0.5;
            });
            for (const block of cut) block.dataset.fit = "name";
        };
        fit();
        const watch = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(fit);
        watch?.observe(element);
        return () => watch?.disconnect();
    });

    // (A held finger: once a block is picked up, the page must not scroll under it; touchmove is the only event whose default stops that.)
    useEffect(() => {
        const element = root.current;
        if (!element) {
            return;
        }
        const hold = (event: TouchEvent) => {
            if (drag.current?.picked) {
                event.preventDefault();
            }
        };
        element.addEventListener("touchmove", hold, { passive: false });
        return () => element.removeEventListener("touchmove", hold);
    }, []);

    useEffect(() => {
        if (day > columns.length - 1) {
            setDay(0);
        }
    }, [columns.length, day]);

    // (Where the pointer is: the day under it, and the minutes there.)
    const columnAt = (x: number, fallback: string): string => {
        for (const [id, body] of bodies.current) {
            const box = body.getBoundingClientRect();
            if (x >= box.left && x <= box.right) {
                return id;
            }
        }
        return fallback;
    };
    const minutesAt = (column: string, y: number): number => {
        const body = bodies.current.get(column);
        return body ? from + (y - body.getBoundingClientRect().top) / hour * 60 : from;
    };

    const follow = (event: PointerEvent) => {
        const current = drag.current;
        if (!current || event.pointerId !== current.pointerId) {
            return;
        }
        const dx = event.clientX - current.x;
        const dy = event.clientY - current.y;
        if (!current.picked) {
            if (Math.hypot(dx, dy) < (current.touch ? SLOP : 4)) {
                return;
            }
            if (current.touch) {
                // (The finger moved before it was held long enough: a scroll, not a drag.)
                window.clearTimeout(current.timer);
                drag.current = null;
                stop();
                return;
            }
            current.picked = true;
        }
        // (Near the window's edge the window scrolls, so a block can go where it can't be seen yet.)
        if (event.clientY < EDGE) window.scrollBy(0, -STEP);
        else if (event.clientY > window.innerHeight - EDGE) window.scrollBy(0, STEP);
        const column = current.across ? columnAt(event.clientX, current.column) : current.column;
        if (current.mode === "size" && current.start !== null && current.end !== null) {
            const end = Math.max(current.start + STEP, snap(current.end + dy / hour * 60));
            setPreview({ key: current.key, column: current.column, start: current.start, end: Math.min(end, 24 * 60) });
            return;
        }
        const length = current.start !== null && current.end !== null ? current.end - current.start : 60;
        const start = current.start !== null ? snap(current.start + dy / hour * 60) : snap(minutesAt(column, event.clientY) - length / 2);
        const clamped = Math.max(0, Math.min(24 * 60 - length, start));
        setPreview({ key: current.key, column, start: clamped, end: clamped + length });
    };

    const release = (event: PointerEvent) => {
        const current = drag.current;
        if (!current || event.pointerId !== current.pointerId) {
            return;
        }
        window.clearTimeout(current.timer);
        drag.current = null;
        stop();
        const moved = last.current;
        setPreview(null);
        if (current.picked && moved && moved.key === current.key) {
            if (current.mode === "size") {
                onResize?.(current.key, (moved.end - moved.start) / 60);
            } else {
                onMove?.(current.key, moved.column, moved.start);
            }
        } else if (!current.picked && event.type === "pointerup") {
            onOpen?.(current.key);
        }
    };

    const cancel = (event: PointerEvent) => {
        if (drag.current && event.pointerId === drag.current.pointerId) {
            window.clearTimeout(drag.current.timer);
            drag.current = null;
            stop();
            setPreview(null);
        }
    };

    function stop() {
        window.removeEventListener("pointermove", follow);
        window.removeEventListener("pointerup", release);
        window.removeEventListener("pointercancel", cancel);
    }

    const press = (block: TimeGridBlock, mode: "move" | "size", event: ReactPointerEvent<HTMLElement>) => {
        if (event.button !== 0 || (event.target as HTMLElement).closest(".cell-remove")) {
            return;
        }
        event.stopPropagation();
        if (!block.editable) {
            return;
        }
        const touch = event.pointerType === "touch";
        const current: Drag = { key: block.key, mode, pointerId: event.pointerId, x: event.clientX, y: event.clientY, touch, picked: false, timer: 0, start: block.start, end: block.end, column: block.column, across: !!block.across };
        if (touch) {
            current.timer = window.setTimeout(() => {
                current.picked = true;
                setPreview({ key: block.key, column: block.column, start: block.start ?? from, end: block.end ?? from + 60 });
            }, HOLD_MS);
        }
        drag.current = current;
        window.addEventListener("pointermove", follow);
        window.addEventListener("pointerup", release);
        window.addEventListener("pointercancel", cancel);
    };

    const keys = (block: TimeGridBlock, event: KeyboardEvent<HTMLElement>) => {
        if (event.target !== event.currentTarget) {
            return;
        }
        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            onOpen?.(block.key);
        } else if ((event.key === "Delete" || event.key === "Backspace") && block.editable) {
            event.preventDefault();
            onRemove?.(block.key);
        }
    };

    const laneOf = (id: string) => Math.max(0, lanes.findIndex(lane => lane.id === id));
    const person = (id: string) => lanes.find(lane => lane.id === id);

    const blockView = (block: TimeGridBlock, timed: boolean) => {
        const moved = preview && preview.key === block.key ? preview : null;
        const start = moved ? moved.start : block.start;
        const end = moved ? moved.end : block.end;
        const who = person(block.lane);
        const when = start !== null && end !== null ? clockText(start) + " to " + clockText(end) : "untimed";
        const hours = start !== null && end !== null && moved ? (end - start) / 60 : block.hours;
        const words = block.name + ", " + (who?.name ?? "") + ", " + when + ", " + hrs(hours) + (block.faded ? ", from an earlier section" : "") + (block.flag === "outside" ? ", outside the opening hours" : block.flag === "extra" ? ", extra hours" : block.flag === "clash" ? ", the Unit is busy with another card then" : "");
        const style: CSSProperties & Record<string, string | number> = { "--tint-hue": who?.hue ?? 0 };
        // (A block shorter than two lines of text keeps one: its name and the person's initials and Hrs side by side; under one line, its colour alone.)
        let size: "short" | "tiny" | undefined;
        if (timed && start !== null && end !== null) {
            const tall = (end - start) / 60 * hour;
            style.top = (start - from) / 60 * hour + "px";
            style.height = Math.max(1, tall) + "px";
            style["--time-grid-lane"] = laneOf(block.lane);
            size = tall < TWO_LINES ? (tall < ONE_LINE ? "tiny" : "short") : undefined;
        }
        return (
            <div
                key={block.key}
                className="time-grid-block"
                role="button"
                tabIndex={0}
                aria-label={words}
                title={words}
                data-faded={block.faded ? "true" : undefined}
                data-flag={block.flag}
                data-break={block.isBreak ? "true" : undefined}
                data-editable={block.editable ? "true" : undefined}
                data-moving={moved ? "true" : undefined}
                data-size={size}
                data-block={block.key}
                style={style}
                onPointerDown={(event) => press(block, "move", event)}
                onClick={(event) => {
                    // (A click opens the rows; a block that can't be moved opens them here, one that can on its pointer's release.)
                    if (!block.editable && !(event.target as HTMLElement).closest(".cell-remove")) {
                        onOpen?.(block.key);
                    }
                }}
                onKeyDown={(event) => keys(block, event)}
            >
                <span className="time-grid-block-name">{block.name}</span>
                <span className="time-grid-block-meta">{(who?.initials ?? "") + " " + hrs(hours)}</span>
                {block.editable && onRemove && <CellRemoveButton aria-label={"Remove " + block.name + " for " + (who?.name ?? "")} onClick={(event) => { event.stopPropagation(); onRemove(block.key); }} />}
                {block.editable && timed && onResize && <span className="time-grid-handle" aria-hidden="true" onPointerDown={(event) => press(block, "size", event)} />}
            </div>
        );
    };

    // (A mark at every hour, the earliest at the top.)
    const marks: number[] = [];
    for (let at = Math.ceil(from / 60) * 60; at <= to; at += 60) marks.push(at);
    const height = span * hour;
    const untimed = blocks.some(block => block.start === null && shown.some(column => column.id === block.column));
    const style = { "--time-grid-lanes": Math.max(1, lanes.length), "--time-grid-hour": hour + "px", gridTemplateColumns: "var(--time-grid-side) repeat(" + shown.length + ", minmax(0, 1fr))" } as CSSProperties;

    return (
        <div className="time-grid" ref={root} aria-label={label} role="group">
            <div className="time-grid-tools">
                {tools}
                {onSize && (
                    <OptionPicker label={label + " size"} hug keepWidth options={TIME_GRID_SIZES.map(entry => entry.label)} value={TIME_GRID_SIZES.find(entry => entry.id === size)?.label ?? "Medium"}
                        onChange={(next) => { const found = TIME_GRID_SIZES.find(entry => entry.label === next); if (found) onSize(found.id); }} />
                )}
                {phone && columns.length > 1 && (
                    <span className="org-calendar-month-nav time-grid-day-nav">
                        <NavArrow className="page-arrow org-calendar-month-arrow" direction="previous" label="Previous day" disabled={day <= 0} onClick={() => setDay(current => Math.max(0, current - 1))} />
                        <span className="org-calendar-month-label">{shown[0]?.label}</span>
                        <NavArrow className="page-arrow org-calendar-month-arrow" direction="next" label="Next day" disabled={day >= columns.length - 1} onClick={() => setDay(current => Math.min(columns.length - 1, current + 1))} />
                    </span>
                )}
            </div>
            <div className="time-grid-scroll">
                <div className="time-grid-table" ref={table} style={style}>
                    <span className="time-grid-corner" />
                    {shown.map(column => (
                        <span className="time-grid-head" key={column.id} data-closed={column.open ? undefined : "true"}>
                            <span>{column.label}</span>
                            {column.note && <span className="time-grid-note">{column.note}</span>}
                            <span className="time-grid-lane-heads">
                                {lanes.map(lane => <span key={lane.id} className="time-grid-lane-head" style={{ "--tint-hue": lane.hue } as CSSProperties} title={lane.name}>{lane.initials}</span>)}
                            </span>
                        </span>
                    ))}
                    {untimed && <span className="time-grid-side time-grid-strip-side" />}
                    {untimed && shown.map(column => {
                        const own = blocks.filter(block => block.column === column.id && block.start === null);
                        return (
                            <div className="time-grid-strip" key={column.id} data-closed={column.open ? undefined : "true"}>
                                {own.map(block => blockView(block, false))}
                            </div>
                        );
                    })}
                    <div className="time-grid-side" style={{ height }}>
                        {marks.map(at => <span key={at} className="time-grid-mark" style={{ top: (at - from) / 60 * hour }}>{clockText(at)}</span>)}
                    </div>
                    {shown.map(column => (
                        <div
                            className="time-grid-day"
                            key={column.id}
                            ref={(element) => { if (element) bodies.current.set(column.id, element); else bodies.current.delete(column.id); }}
                            style={{ height }}
                            data-closed={column.open ? undefined : "true"}
                            data-column={column.id}
                        >
                            {marks.map(at => <span key={at} className="time-grid-rule" style={{ top: (at - from) / 60 * hour }} />)}
                            {column.open && column.open.from > from && <span className="time-grid-shut" style={{ top: 0, height: (Math.min(column.open.from, to) - from) / 60 * hour }} />}
                            {column.open && column.open.to < to && <span className="time-grid-shut" style={{ top: (Math.max(column.open.to, from) - from) / 60 * hour, bottom: 0 }} />}
                            {lanes.map((lane, index) => away?.has(column.id + "|" + lane.id) ? <span key={lane.id} className="time-grid-away" style={{ "--time-grid-lane": index } as CSSProperties} title={lane.name + ": leave"} /> : null)}
                            {blocks.filter(block => (preview?.key === block.key ? preview.column : block.column) === column.id && (block.start !== null || preview?.key === block.key)).map(block => blockView(block, true))}
                        </div>
                    ))}
                </div>
            </div>
            {lines?.map(line => <p className="business-capability-total" key={line}>{line}</p>)}
            <TimeGridLegend lanes={lanes} blocks={blocks} columns={shown} away={away} from={from} to={to} />
        </div>
    );
}

/**
 * THE GRID'S LEGEND (owner, 2026-12-21: "Place legends in the time grids"): each person's colour and initials, then what the grid shows of the rest, each with
 * a sample drawn by the grid's own classes: work from an earlier section (faded), a break, work outside the opening hours or past Working Hours (ringed red),
 * closed hours, leave. Only what the grid holds is named.
 */
function TimeGridLegend({ lanes, blocks, columns, away, from, to }: { lanes: readonly TimeGridLane[]; blocks: readonly TimeGridBlock[]; columns: readonly TimeGridColumn[]; away?: ReadonlySet<string>; from: number; to: number }) {
    const hue = lanes[0]?.hue ?? 0;
    const items: { key: string; words: string; sample: ReactNode }[] = [
        ...lanes.map(lane => ({ key: "lane:" + lane.id, words: lane.initials + ": " + lane.name, sample: <span className="time-grid-block time-grid-legend-sample" style={{ "--tint-hue": lane.hue } as CSSProperties} /> })),
        ...(blocks.some(block => block.faded) ? [{ key: "faded", words: "From an earlier section", sample: <span className="time-grid-block time-grid-legend-sample" data-faded="true" style={{ "--tint-hue": hue } as CSSProperties} /> }] : []),
        ...(blocks.some(block => block.isBreak) ? [{ key: "break", words: "Break", sample: <span className="time-grid-block time-grid-legend-sample" data-break="true" /> }] : []),
        ...(blocks.some(block => block.flag) ? [{ key: "flag", words: "Outside the opening hours, extra hours or a busy Unit", sample: <span className="time-grid-block time-grid-legend-sample" data-flag="outside" style={{ "--tint-hue": hue } as CSSProperties} /> }] : []),
        ...(columns.some(column => !column.open || column.open.from > from || column.open.to < to) ? [{ key: "shut", words: "Closed", sample: <span className="time-grid-legend-sample time-grid-legend-shut" /> }] : []),
        ...(away && away.size > 0 ? [{ key: "away", words: "Leave", sample: <span className="time-grid-legend-sample time-grid-legend-away" /> }] : [])
    ];
    return (
        <ul className="time-grid-legend" aria-label="Legend">
            {items.map(item => <li key={item.key}>{item.sample}<span>{item.words}</span></li>)}
        </ul>
    );
}
