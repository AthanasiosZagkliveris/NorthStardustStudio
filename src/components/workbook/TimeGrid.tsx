import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";

import CellRemoveButton from "../controls/CellRemoveButton.tsx";
import NavArrow from "../controls/NavArrow.tsx";
import CardBody from "../interview/cards/CardBody.tsx";
import OptionPicker from "../interview/fields/OptionPicker.tsx";
import { usePhoneLayer } from "../../hooks/useVerticalLayout.ts";

/**
 * THE TIME GRID (the organisation planner, section 8, "The screen"; owner's go 2026-12-19 15:45 UTC+2; Shared components, "TimeGrid"): days side by side, the
 * hours of the day down the side, and in each day a LANE for each person, side by side, so two people never block each other. A block is a piece of work: its
 * name, the person's initials and its Hrs, on the person's colour (Colours s3, "A person's colour"); work that comes down from an earlier section stands faded,
 * a staff break grey, a part outside the opening hours or past a member of staff's Working Hours highlighted. Closed hours and closed days are shaded; untimed
 * work stands in a strip at the top of its day.
 *
 * ADJUSTING: drag a block to move it in 15-minute steps (to another day only where its `across` allows), drag its lower edge to change its Hrs, press its x to
 * remove it; each change goes back through `onMove`, `onResize`, `onRemove`, which write the rows' cells (still the keyboard way). A click, or a tap, opens the
 * block's rows (`onOpen`; WCAG 2.5.7, a way without dragging). On a touch screen a block is picked up by touching and holding about half a second; moving the
 * finger before then scrolls the page. Near the window's edge a drag scrolls it. ZOOM: the zoom picker or Ctrl and the mouse wheel, from 15-minute marks to
 * whole days (a day's blocks in a list). A phone shows one day at a time, with its own day arrows.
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

/** The zoom steps: an hour's height and the marks down the side, from 15 minutes to whole days. */
const TIME_GRID_ZOOMS = [
    { id: "15", label: "15 minutes", hour: 128, mark: 15 },
    { id: "30", label: "30 minutes", hour: 96, mark: 30 },
    { id: "60", label: "1 hour", hour: 64, mark: 60 },
    { id: "120", label: "2 hours", hour: 48, mark: 120 },
    { id: "day", label: "Whole day", hour: 0, mark: 0 }
] as const;

export type TimeGridZoom = typeof TIME_GRID_ZOOMS[number]["id"];

/** Work is moved and stretched in 15-minute steps. */
const STEP = 15;
/** A finger held this long picks a block up (about half a second). */
const HOLD_MS = 500;
/** Before it is picked up, a finger that travels this far is scrolling. */
const SLOP = 8;
/** A pinch or Ctrl and the mouse wheel add up to this much travel for one zoom step (the Overview's and the Strategic Roadmap's step). */
const WHEEL_STEP = 50;
/** A block's heights for two lines of caption text and for one (the captions' line, 12 to 14px, and the block's 2px room). */
const TWO_LINES = 36;
const ONE_LINE = 18;
/** A drag this near the window's edge scrolls it. */
const EDGE = 48;

const snap = (value: number) => Math.round(value / STEP) * STEP;

export function clockText(total: number): string {
    const minutes = ((Math.round(total) % 1440) + 1440) % 1440;
    return String(Math.floor(minutes / 60)).padStart(2, "0") + ":" + String(minutes % 60).padStart(2, "0");
}

const hrs = (hours: number) => {
    const text = (Math.round(hours * 100) / 100).toFixed(2);
    return text + (text === "1.00" ? " Hr" : " Hrs");
};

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

export default function TimeGrid({ label, columns, lanes, blocks, from, to, zoom, tools, lines, away, onZoom, onMove, onResize, onRemove, onOpen }: {
    /** The grid's name for a screen reader ("Weekly, 4 to 10 January"). */
    label: string;
    columns: readonly TimeGridColumn[];
    lanes: readonly TimeGridLane[];
    blocks: readonly TimeGridBlock[];
    /** The hours down the side, in minutes from midnight. */
    from: number;
    to: number;
    zoom: TimeGridZoom;
    /** The section's own arrows and pickers, before the zoom. */
    tools?: ReactNode;
    /** Lines under the grid: "39 of 37.50 Hrs this week". */
    lines?: readonly string[];
    /** The person and day pairs on leave ("column|lane"): the lane shaded. */
    away?: ReadonlySet<string>;
    onZoom: (zoom: TimeGridZoom) => void;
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
    const travel = useRef(0);
    const step = TIME_GRID_ZOOMS.find(entry => entry.id === zoom) ?? TIME_GRID_ZOOMS[3];
    const hour = step.hour;
    const shown = phone && columns.length > 1 ? [columns[Math.min(day, columns.length - 1)]] : columns;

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
        // (Ctrl and the wheel zoom the grid, not the page: a listener that may stop the page's own zoom.)
        const zoomWheel = (event: globalThis.WheelEvent) => {
            if (event.ctrlKey) {
                event.preventDefault();
                wheelRef.current(event.deltaY);
            }
        };
        element.addEventListener("touchmove", hold, { passive: false });
        element.addEventListener("wheel", zoomWheel, { passive: false });
        return () => {
            element.removeEventListener("touchmove", hold);
            element.removeEventListener("wheel", zoomWheel);
        };
    }, []);

    useEffect(() => {
        if (day > columns.length - 1) {
            setDay(0);
        }
    }, [columns.length, day]);

    const wheel = (delta: number) => {
        travel.current += delta;
        if (Math.abs(travel.current) < WHEEL_STEP) {
            return;
        }
        const index = TIME_GRID_ZOOMS.findIndex(entry => entry.id === zoom);
        const next = TIME_GRID_ZOOMS[index + (travel.current < 0 ? -1 : 1)];
        travel.current = 0;
        if (next) {
            onZoom(next.id);
        }
    };
    const wheelRef = useRef(wheel);
    wheelRef.current = wheel;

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
        return body && hour ? from + (y - body.getBoundingClientRect().top) / hour * 60 : from;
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

    const marks: number[] = [];
    if (hour) {
        for (let at = from; at <= to; at += step.mark) marks.push(at);
    }
    const height = hour ? (to - from) / 60 * hour : 0;
    const style = { "--time-grid-lanes": Math.max(1, lanes.length), "--time-grid-hour": hour + "px", gridTemplateColumns: "var(--time-grid-side) repeat(" + shown.length + ", minmax(var(--time-grid-day), 1fr))" } as CSSProperties;

    return (
        <div className="time-grid" ref={root} data-zoom={zoom} aria-label={label} role="group">
            <div className="time-grid-tools">
                {tools}
                {phone && columns.length > 1 && (
                    <span className="org-calendar-month-nav time-grid-day-nav">
                        <NavArrow className="page-arrow org-calendar-month-arrow" direction="previous" label="Previous day" disabled={day <= 0} onClick={() => setDay(current => Math.max(0, current - 1))} />
                        <span className="org-calendar-month-label">{shown[0]?.label}</span>
                        <NavArrow className="page-arrow org-calendar-month-arrow" direction="next" label="Next day" disabled={day >= columns.length - 1} onClick={() => setDay(current => Math.min(columns.length - 1, current + 1))} />
                    </span>
                )}
            </div>
            <CardBody parts={[{ field: "Zoom", side: true, by: "business", control: (
                <OptionPicker label={"Zoom, " + label} hug keepWidth placeholder="Zoom" options={TIME_GRID_ZOOMS.map(entry => entry.label)} value={step.label} onChange={(next) => {
                    const picked = TIME_GRID_ZOOMS.find(entry => entry.label === next);
                    if (picked) onZoom(picked.id);
                }} />
            ) }]} />
            <div className="time-grid-scroll">
                <div className="time-grid-table" style={style}>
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
                    {(!hour || blocks.some(block => block.start === null && shown.some(column => column.id === block.column))) && <span className="time-grid-side time-grid-strip-side" />}
                    {(!hour || blocks.some(block => block.start === null && shown.some(column => column.id === block.column))) && shown.map(column => {
                        const own = blocks.filter(block => block.column === column.id && (!hour || block.start === null));
                        return (
                            <div className="time-grid-strip" key={column.id} data-closed={column.open ? undefined : "true"}>
                                {own.map(block => blockView(block, false))}
                            </div>
                        );
                    })}
                    {hour > 0 && (
                        <>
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
                        </>
                    )}
                </div>
            </div>
            {lines?.map(line => <p className="business-capability-total" key={line}>{line}</p>)}
        </div>
    );
}
