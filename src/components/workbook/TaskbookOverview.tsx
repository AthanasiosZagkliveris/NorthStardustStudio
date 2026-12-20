import { useEffect, useRef, useState, type WheelEvent } from "react";
import { useNavigate } from "react-router-dom";

import AddButton from "../controls/AddButton.tsx";
import CardFrame from "../controls/CardFrame.tsx";
import CardTitleRow from "../controls/CardTitleRow.tsx";
import NavArrow from "../controls/NavArrow.tsx";
import CardBody, { type CardPart } from "../interview/cards/CardBody.tsx";
import DateCellInput from "../interview/fields/DateCellInput.tsx";
import OptionPicker from "../interview/fields/OptionPicker.tsx";
import TextLink from "../interview/fields/TextLink.tsx";
import { openPlace } from "../interview/tiles/openPlace.ts";
import { dayWords, hoursFigure } from "../../framework/engine/capability/taskbookLog.ts";
import { DAY_NUMBERS_UP_TO, stepZoom, timelineColumns, TIMELINE_ZOOMS, windowLabel, type TimelineColumn, type TimelineZoom } from "../../framework/engine/capability/timelineWindow.ts";
import type { OverviewDay, OverviewEntry } from "../../services/TaskbookService.ts";

const BUSINESS_SYSTEM = 3;
/** A pinch or a Ctrl and mouse wheel adds up to this much travel for one zoom step (the Strategic Roadmap's step, roadmapZoom.ts). */
const WHEEL_STEP = 50;

function hoursWords(hours: number): string {
    const text = hoursFigure(hours);
    return text + (text === "1" ? " hour" : " hours");
}

/** An entry's hours: worked where the Log has it (before today), planned from today on. */
const entryHours = (entry: OverviewEntry) => entry.done ?? entry.planned;

/** A cell's shade by its hours: a day's (under 1, 1 to 2, 2 to 4, 4 or more) or a week's (under 5, 5 to 10, 10 to 20, 20 or more). */
function level(hours: number, unit: "day" | "week"): number {
    const [a, b, c] = unit === "day" ? [1, 2, 4] : [5, 10, 20];
    return hours <= 0 ? 0 : hours < a ? 1 : hours < b ? 2 : hours < c ? 3 : 4;
}

/**
 * THE OVERVIEW: A LINEAR TIMELINE (owner, 2026-12-18 14:03 UTC+2: "The taskbook is for the organisation, that owners and maybe other staff included. Use
 * filters. I prefer linear the timeline, and able to focus in months weeks or periods, even by zoom in/out or by selecting"; the doc "Taskbook on one page:
 * review and proposal", section 9). Time runs left to right in one line: the Organisation's row (closed days and public holidays), then a row a person the
 * funnel shows, each cell their hours (worked before today, planned from today), shaded in the Workbook's hue, leave framed, today ringed, and the window's
 * Total last. **Zoom**: Week, Month, Quarter or Year (a column a day; a column a week for a Year or a period past a quarter), chosen, or stepped with Ctrl
 * and the wheel or a pinch; the arrows move the window a step, **Today** brings it back, **From** and **To** choose any period. A day pressed shows its work
 * under the timeline, by person; a week pressed (a Year) zooms to it. Read only: the hours are set on the Plan and kept in the Log.
 */
export default function TaskbookOverview({ organizationId, sectionNumber, zoom, from, to, onZoom, onWindow, onStep, onToday, days, people, shown, kinds, today, chosen = "" }: {
    organizationId: string;
    sectionNumber: number;
    /** The zoom, or "period" where From and To were chosen. */
    zoom: TimelineZoom | "period";
    from: string;
    to: string;
    onZoom: (zoom: TimelineZoom, anchor?: string) => void;
    onWindow: (from: string, to: string) => void;
    onStep: (direction: -1 | 1) => void;
    onToday: () => void;
    days: readonly OverviewDay[];
    /** Every person of the Taskbook: the founders, the staff, the partners in an activity's Team. */
    people: readonly { id: string; name: string }[];
    /** The people the funnel shows, by id. */
    shown: ReadonlySet<string>;
    /** The kinds of work the funnel shows: Activities, Sessions, Leave. */
    kinds: { activities: boolean; sessions: boolean; leave: boolean };
    today: string;
    /** A day chosen on the Year above: shown with its work. */
    chosen?: string;
}) {
    const navigate = useNavigate();
    const [picked, setPicked] = useState(chosen);
    useEffect(() => {
        if (chosen) setPicked(chosen);
    }, [chosen]);
    const travel = useRef(0);
    const { unit, columns } = timelineColumns(from, to);
    const byDate = new Map(days.map(day => [day.date, day]));
    const rows = people.filter(person => shown.has(person.id));
    const counted = (entry: OverviewEntry) => entry.kind === "session" ? kinds.sessions : kinds.activities;
    const daysOf = (column: TimelineColumn) => days.filter(day => day.date >= column.from && day.date <= column.to);
    const hoursIn = (personId: string, column: TimelineColumn) => daysOf(column).reduce((sum, day) => sum + day.entries.filter(entry => entry.personId === personId && counted(entry)).reduce((total, entry) => total + entryHours(entry), 0), 0);
    const span = (column: TimelineColumn) => column.from === column.to ? dayWords(column.from) : dayWords(column.from) + " to " + dayWords(column.to);

    // (Ctrl and the wheel, or a trackpad's pinch, step the zoom: up closer, down wider; the plain wheel scrolls the page.)
    const wheel = (event: WheelEvent<HTMLDivElement>) => {
        if (!event.ctrlKey) {
            return;
        }
        event.preventDefault();
        travel.current += event.deltaY;
        if (Math.abs(travel.current) < WHEEL_STEP) {
            return;
        }
        const next = stepZoom(zoom, travel.current < 0 ? -1 : 1);
        travel.current = 0;
        if (next) {
            onZoom(next, picked || (today >= from && today <= to ? today : from));
        }
    };

    const press = (column: TimelineColumn) => {
        if (unit === "week") {
            onZoom("week", column.from);
            setPicked(column.from);
            return;
        }
        setPicked(column.from);
    };

    const selected = picked >= from && picked <= to ? byDate.get(picked) : undefined;
    const dayParts: CardPart[] = selected ? rows.flatMap(person => {
        const own = selected.entries.filter(entry => entry.personId === person.id && counted(entry));
        const away = kinds.leave && selected.leave.includes(person.id);
        if (!own.length && !away) {
            return [];
        }
        return [
            { shared: <p className="taskbook-timeline-person" key={person.id}>{person.name}</p> },
            ...(away ? [{ field: "Leave", side: true, by: "business" as const, control: <span>On leave</span> }] : []),
            ...own.map((entry, index) => ({
                field: entry.name, side: true, by: "business" as const, control: (
                    <span className="taskbook-activity" key={person.id + index}>
                        <span>{(entry.start ? entry.start + " to " + entry.end + ", " : "") + (entry.done === undefined ? hoursWords(entry.planned) : hoursWords(entry.done) + " done")}</span>
                        {entry.kind === "activity" && entry.ref && (
                            <TextLink aria-label={"Open " + entry.name} onClick={() => openPlace(navigate, { kind: "card", organizationId, systemNumber: BUSINESS_SYSTEM, sectionNumber, card: entry.ref })}>Open card</TextLink>
                        )}
                    </span>
                )
            }))
        ];
    }) : [];

    return (
        <>
            <CardFrame className="taskbook-card taskbook-overview" data-anchor="overview">
                <CardTitleRow className="taskbook-card-title">
                    <h3 className="taskbook-card-name">Timeline</h3>
                </CardTitleRow>
                <div className="taskbook-rows">
                    <div className="taskbook-timeline-tools">
                        <div className="org-calendar-month-nav">
                            <NavArrow className="page-arrow org-calendar-month-arrow" direction="previous" label={"Previous " + (zoom === "period" ? "period" : zoom)} onClick={() => onStep(-1)} />
                            <span className="org-calendar-month-label">{windowLabel(zoom, from, to)}</span>
                            <NavArrow className="page-arrow org-calendar-month-arrow" direction="next" label={"Next " + (zoom === "period" ? "period" : zoom)} onClick={() => onStep(1)} />
                        </div>
                        <AddButton className="taskbook-timeline-today" onClick={onToday}>Today</AddButton>
                    </div>
                    <CardBody parts={[
                        { field: "Zoom", side: true, by: "business", control: (
                            <OptionPicker label="Timeline zoom" hug keepWidth placeholder="Period" options={TIMELINE_ZOOMS.map(entry => entry.label)} value={TIMELINE_ZOOMS.find(entry => entry.id === zoom)?.label ?? ""} onChange={(label) => {
                                const next = TIMELINE_ZOOMS.find(entry => entry.label === label)?.id;
                                if (next) {
                                    onZoom(next, today >= from && today <= to ? today : from);
                                }
                            }} />
                        ) },
                        { field: "From", side: true, by: "business", control: <DateCellInput ariaLabel="Timeline from" value={from} onChange={(date) => date && onWindow(date, date > to ? date : to)} /> },
                        { field: "To", side: true, by: "business", control: <DateCellInput ariaLabel="Timeline to" value={to} min={from} onChange={(date) => date && onWindow(from, date < from ? from : date)} /> }
                    ]} />
                    <div className="taskbook-timeline" data-zoom={zoom} data-unit={unit} data-dense={unit === "day" && columns.length > DAY_NUMBERS_UP_TO ? "true" : undefined} role="grid" aria-label={"Timeline from " + dayWords(from) + " to " + dayWords(to)} onWheel={wheel}
                        style={{ gridTemplateColumns: "var(--taskbook-timeline-label) repeat(" + columns.length + ", var(--taskbook-timeline-column)) var(--taskbook-timeline-total)" }}>
                        <div className="taskbook-timeline-row" role="row">
                            <span className="taskbook-timeline-name" role="columnheader" />
                            {columns.map(column => (
                                <span className="taskbook-timeline-head" role="columnheader" key={column.from} data-today={column.from <= today && today <= column.to ? "true" : undefined}>
                                    <span className="taskbook-timeline-month">{column.month}</span>
                                    <span>{column.label}</span>
                                </span>
                            ))}
                            <span className="taskbook-timeline-head" role="columnheader">Total</span>
                        </div>
                        <div className="taskbook-timeline-row" role="row">
                            <span className="taskbook-timeline-name" role="rowheader">Organisation</span>
                            {columns.map(column => {
                                const own = daysOf(column);
                                const shut = own.length > 0 && own.every(day => day.closed);
                                const holiday = own.find(day => day.holiday)?.holiday ?? "";
                                return (
                                    <span className="taskbook-timeline-cell" role="gridcell" key={column.from} data-closed={shut ? "true" : undefined} title={holiday || (shut ? "Closed" : undefined)} aria-label={span(column) + ": " + (holiday || (shut ? "closed" : "open"))}>
                                        {unit === "day" && zoom === "week" ? holiday || (shut ? "Closed" : "") : ""}
                                    </span>
                                );
                            })}
                            <span className="taskbook-timeline-cell taskbook-timeline-total" role="gridcell" />
                        </div>
                        {rows.map(person => {
                            const total = columns.reduce((sum, column) => sum + hoursIn(person.id, column), 0);
                            return (
                                <div className="taskbook-timeline-row" role="row" key={person.id}>
                                    <span className="taskbook-timeline-name" role="rowheader">{person.name}</span>
                                    {columns.map(column => {
                                        const hours = hoursIn(person.id, column);
                                        const own = daysOf(column);
                                        const away = kinds.leave && own.some(day => day.leave.includes(person.id));
                                        const shut = own.length > 0 && own.every(day => day.closed);
                                        const work = zoom === "week" ? own.flatMap(day => day.entries.filter(entry => entry.personId === person.id && counted(entry))) : [];
                                        const words = person.name + ", " + span(column) + ": " + hoursWords(hours) + (away ? ", on leave" : "") + (shut ? ", closed" : "");
                                        return (
                                            <button
                                                type="button"
                                                className="taskbook-timeline-cell"
                                                role="gridcell"
                                                key={column.from}
                                                data-level={level(hours, unit)}
                                                data-closed={shut ? "true" : undefined}
                                                data-leave={away ? "true" : undefined}
                                                data-today={column.from <= today && today <= column.to ? "true" : undefined}
                                                aria-pressed={unit === "day" && column.from === picked}
                                                aria-label={words}
                                                title={words}
                                                onClick={() => press(column)}
                                            >
                                                {zoom === "week"
                                                    ? work.map((entry, index) => <span className="taskbook-timeline-work" key={index}>{entry.name + " " + hoursFigure(entryHours(entry))}</span>)
                                                    : ""}
                                                {zoom === "week" && away && <span className="taskbook-timeline-work">Leave</span>}
                                            </button>
                                        );
                                    })}
                                    <span className="taskbook-timeline-cell taskbook-timeline-total" role="gridcell">{hoursFigure(total)}</span>
                                </div>
                            );
                        })}
                    </div>
                    <p className="business-capability-total">{unit === "day" ? "Each cell is a day's hours: worked before today, planned from today." : "Each cell is a week's hours: worked before today, planned from today."}</p>
                    <p className="business-capability-total">Darker means more hours. Grey: closed or a public holiday. Framed: leave. Ringed: today.</p>
                </div>
            </CardFrame>
            {selected && (
                <CardFrame className="taskbook-card taskbook-overview-day" data-anchor="overview-day">
                    <CardTitleRow className="taskbook-card-title">
                        <h3 className="taskbook-card-name">{dayWords(selected.date)}</h3>
                    </CardTitleRow>
                    <div className="taskbook-rows">
                        {selected.holiday && <p className="business-capability-total">{selected.holiday}</p>}
                        {dayParts.length ? <CardBody parts={dayParts} /> : <p className="glossary-empty">No work on this day.</p>}
                    </div>
                </CardFrame>
            )}
        </>
    );
}
