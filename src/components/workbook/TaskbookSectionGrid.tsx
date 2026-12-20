import { useState } from "react";

import NavArrow from "../controls/NavArrow.tsx";
import TimeGrid, { clockText, durationText, STEP, type TimeGridBlock, type TimeGridColumn } from "./TimeGrid.tsx";
import { randomId } from "../../framework/engine/answers/Readers.ts";
import { addDays, dayHours, minutes, weekdayOf, workingDay, type PlacementSlot, type PlacingContext } from "../../framework/engine/capability/activityPlacement.ts";
import { hoursLeft, lowerSlot, sectionBefore, sectionOf, slotsOf, TASKBOOK_SECTIONS, type PlanBlock, type TaskbookChange, type TaskbookSectionId } from "../../framework/engine/capability/taskbookPlan.ts";
import { dayWords } from "../../framework/engine/capability/taskbookLog.ts";
import type { OpeningHoursValue } from "../../framework/engine/capability/openingHours.ts";
import type { BusinessActivityValue } from "../../framework/engine/capability/types.ts";

/** A planner block, its name and its kind (an activity's work, a session, a staff break). */
type GridPlanBlock = PlanBlock & { name: string; kind?: "activity" | "session" | "break" };

/** A person of the grid: their colour, and a member of staff's Working Hours a week. */
interface GridPerson {
    id: string;
    name: string;
    hue: number;
    weekHours?: number;
}

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

function number(text: string | undefined): number {
    const value = Number.parseFloat(text ?? "");
    return Number.isFinite(value) && value > 0 ? value : 0;
}

/** A time in 10-minute steps (owner, 2026-12-20: "round the activities in the timegrid, and set a min of 10 mins"). */
const toStep = (value: number) => Math.round(value / STEP) * STEP;

/** A person's initials: the first letters of their first two words ("Maya Okafor": MO). */
function initialsOf(name: string): string {
    return name.trim().split(/\s+/).filter(Boolean).slice(0, 2).map(word => word[0]!.toUpperCase()).join("") || "?";
}

/** The Monday of a date's week. */
function mondayOf(date: string): string {
    const day = new Date(date + "T00:00:00Z");
    return addDays(date, -((day.getUTCDay() + 6) % 7));
}

/** A section's window from a date in it: its first and last day. */
function windowOf(section: TaskbookSectionId, anchor: string): { from: string; to: string } {
    const year = Number(anchor.slice(0, 4));
    const month = Number(anchor.slice(5, 7));
    const end = (y: number, m: number) => new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10);
    const start = (y: number, m: number) => y + "-" + String(m).padStart(2, "0") + "-01";
    if (section === "weekly") {
        const monday = mondayOf(anchor);
        return { from: monday, to: addDays(monday, 6) };
    }
    if (section === "monthly") {
        return { from: start(year, month), to: end(year, month) };
    }
    if (section === "quarterly") {
        const first = Math.floor((month - 1) / 3) * 3 + 1;
        return { from: start(year, first), to: end(year, first + 2) };
    }
    if (section === "annually") {
        return { from: start(year, 1), to: end(year, 12) };
    }
    return { from: anchor, to: anchor };
}

/** A step of a section's window: a day, a week, a month, a quarter, a year. */
function stepOf(section: TaskbookSectionId, anchor: string, direction: -1 | 1): string {
    if (section === "weekly") return addDays(mondayOf(anchor), 7 * direction);
    if (section === "daily" || section === "events") return addDays(anchor, direction);
    const months = section === "monthly" ? 1 : section === "quarterly" ? 3 : 12;
    const date = new Date(Date.UTC(Number(anchor.slice(0, 4)), Number(anchor.slice(5, 7)) - 1 + months * direction, 1));
    return date.toISOString().slice(0, 10);
}

/** A window's words: "Week of 4 January 2027", "January 2027", "January to March 2027", "2027", a day's. */
function windowWords(section: TaskbookSectionId, from: string, to: string): string {
    const month = (date: string) => MONTHS[Number(date.slice(5, 7)) - 1];
    if (section === "weekly") return "Week of " + dayWords(from).replace(/^\w+ /, "");
    if (section === "monthly") return month(from) + " " + from.slice(0, 4);
    if (section === "quarterly") return month(from) + " to " + month(to) + " " + to.slice(0, 4);
    if (section === "annually") return from.slice(0, 4);
    return dayWords(from);
}

/** The step's name for the arrows. */
const UNIT: Record<TaskbookSectionId, string> = { daily: "day", weekly: "week", monthly: "month", quarterly: "quarter", annually: "year", events: "day" };

/**
 * A SECTION'S TIME GRID (the organisation planner, section 8): the section's window (a day for Daily, a week for Weekly, the key days in use of a month, a quarter
 * or a year, the date chosen for Events & one-time), with its arrows; its own work and, faded, the work that comes down from the sections before it. What the grid
 * changes is written as the rows' cells (the person's slots) or, for earlier work, as a change of this section (Weekly: that weekday; Events & one-time: that
 * date), so the rows stay the keyboard way to do the same.
 */
export default function TaskbookSectionGrid({ section, today, date, blocks, people, activities, changes, openingHours, holidays, awayOf, onSlots, onChanges, onOpen }: {
    section: TaskbookSectionId;
    today: string;
    /** Events & one-time: the date chosen. */
    date: string;
    blocks: readonly GridPlanBlock[];
    people: readonly GridPerson[];
    /** Every running activity (the cards' Hrs and slots). */
    activities: readonly BusinessActivityValue[];
    changes: readonly TaskbookChange[];
    openingHours: OpeningHoursValue | undefined;
    /** The public holidays, by date, with their names. */
    holidays: Readonly<Record<string, string>>;
    /** A person's days of leave. */
    awayOf: (personId: string) => ReadonlySet<string>;
    onSlots: (activityId: string, personId: string, slots: PlacementSlot[]) => void;
    onChanges: (next: TaskbookChange[]) => void;
    onOpen: (activityId: string, personId: string) => void;
}) {
    const [anchor, setAnchor] = useState(today);
    const context: PlacingContext = { openingHours, holidays: new Set(Object.keys(holidays)) };
    const span = section === "events" ? { from: date || today, to: date || today } : windowOf(section, anchor);
    const last = addDays(today, 365);
    const shownIds = new Set(people.map(person => person.id));

    // (The work this grid shows: its section's own and, faded, the sections' before it; never a later section's, nor what was removed or not worked.)
    const inWindow = blocks.filter(block => block.date >= span.from && block.date <= span.to && shownIds.has(block.personId));
    const counted = inWindow.filter(block => !block.removed && !block.skipped && block.hours > 0 && (block.section === section || sectionBefore(block.section, section) || section === "events"));
    // (The days: Daily and Events one; Weekly its seven; Monthly and later the dates of the key days in use, where the section's own work stands.)
    const dates = section === "weekly"
        ? Array.from({ length: 7 }, (_, index) => addDays(span.from, index))
        : section === "daily" || section === "events" ? [span.from]
            : [...new Set(inWindow.filter(block => block.section === section && !block.removed).map(block => block.date))].sort();
    const columns: TimeGridColumn[] = dates.map(day => {
        const open = workingDay(day, context) ? dayHours(day, openingHours) : null;
        return {
            id: day,
            label: section === "daily" || section === "events" ? dayWords(day) : dayWords(day).split(" ").slice(0, 3).join(" "),
            open: open ? { from: minutes(open.from), to: minutes(open.to) } : null,
            ...(holidays[day] ? { note: holidays[day] } : {})
        };
    });
    const onDates = counted.filter(block => dates.includes(block.date));

    // (The side: 08:00 to 20:00 until the Opening Hours are set, then theirs; wider where work stands outside them.)
    const opens = columns.filter(column => column.open).map(column => column.open!);
    let from = openingHours && opens.length ? Math.min(...opens.map(open => open.from)) : 8 * 60;
    let to = openingHours && opens.length ? Math.max(...opens.map(open => open.to)) : 20 * 60;
    for (const block of onDates.filter(entry => entry.start)) {
        from = Math.min(from, Math.floor(minutes(block.start) / 60) * 60);
        to = Math.max(to, Math.ceil(minutes(block.end || block.start) / 60) * 60);
    }
    if (to <= from) to = from + 60;

    // (A member of staff's week: the hours placed past their Working Hours are extra, "39 of 37.50 Hrs this week".)
    const extra = new Set<GridPlanBlock>();
    const lines: string[] = [];
    if (section === "weekly") {
        for (const person of people.filter(entry => entry.weekHours)) {
            const week = blocks.filter(block => block.personId === person.id && block.date >= span.from && block.date <= span.to && !block.removed && !block.skipped && block.hours > 0 && (!block.isBreak || block.paid))
                .sort((a, b) => a.date.localeCompare(b.date) || a.start.localeCompare(b.start));
            let sum = 0;
            for (const block of week) {
                sum += block.hours;
                if (sum > person.weekHours! + 0.005) extra.add(block);
            }
            lines.push(person.name + ": " + durationText(sum).replace(/ Hrs?$/, "") + " of " + durationText(person.weekHours!) + " this week");
        }
    }

    const lanes = people.filter(person => onDates.some(block => block.personId === person.id) || activities.some(activity => (activity.performerIds.includes(person.id) && number(activity.hours?.[person.id]) > 0) && sectionOf(activity) === section))
        .map(person => ({ id: person.id, name: person.name, initials: initialsOf(person.name), hue: person.hue }));

    // (What can be changed here: this section's own work (its rows), a change this section made, and on Weekly and Events & one-time the earlier work of that
    // weekday or date (as a change of this section). Sessions and breaks are set elsewhere.)
    const changeOf = (block: GridPlanBlock) => block.changeId ? changes.find(change => change.id === block.changeId) : undefined;
    const editable = (block: GridPlanBlock) => {
        if (block.isBreak || block.kind === "session" || block.kind === "break") return false;
        const change = changeOf(block);
        if (change) return change.section === section;
        return block.section === section || section === "weekly" || section === "events";
    };
    const ownSlot = (block: GridPlanBlock) => !block.changeId && block.section === section;
    const keyed = onDates.map((block, index) => ({ key: block.activityId + "|" + block.personId + "|" + block.slotId + "|" + block.date + "|" + index, block }));
    const byKey = new Map(keyed.map(entry => [entry.key, entry.block]));
    // (On the grid, each block's start and length are rounded to 10 minutes, never under 10; in a person's day a block starts where the one before it ends.)
    const shownTime = new Map<string, { start: number | null; end: number | null; hours: number }>();
    const order = [...keyed].sort((a, b) => a.block.date.localeCompare(b.block.date) || a.block.personId.localeCompare(b.block.personId) || (a.block.start ? minutes(a.block.start) : -1) - (b.block.start ? minutes(b.block.start) : -1));
    const ends = new Map<string, number>();
    for (const { key, block } of order) {
        const length = Math.max(STEP, toStep(block.start && block.end ? minutes(block.end) - minutes(block.start) : block.hours * 60));
        if (!block.start) {
            shownTime.set(key, { start: null, end: null, hours: length / 60 });
            continue;
        }
        const lane = block.date + "|" + block.personId;
        const start = Math.max(toStep(minutes(block.start)), ends.get(lane) ?? 0);
        ends.set(lane, start + length);
        shownTime.set(key, { start, end: start + length, hours: length / 60 });
    }
    const gridBlocks: TimeGridBlock[] = keyed.map(({ key, block }) => ({
        key,
        column: block.date,
        lane: block.personId,
        ...shownTime.get(key)!,
        name: block.name,
        faded: block.section !== section && !block.isBreak,
        ...(block.clash ? { flag: "clash" as const } : block.outside || block.pastClosing ? { flag: "outside" as const } : extra.has(block) ? { flag: "extra" as const } : {}),
        ...(block.isBreak ? { isBreak: true } : {}),
        editable: editable(block),
        ...(section === "weekly" && ownSlot(block) ? { across: true } : {})
    }));
    const away = new Set(inWindow.filter(block => block.skipped === "leave").map(block => block.date + "|" + block.personId));

    // (Writing back: the person's rows, or this section's change of that day.)
    const activityOf = (id: string) => activities.find(activity => activity.id === id);
    const sameDay = (block: GridPlanBlock) => onDates.filter(entry => entry.activityId === block.activityId && entry.personId === block.personId && entry.date === block.date && !entry.isBreak);
    const firstStart = (block: GridPlanBlock) => Math.min(...sameDay(block).filter(entry => entry.slotId === block.slotId && entry.start).map(entry => minutes(entry.start)));

    const rowsOf = (block: GridPlanBlock) => {
        const activity = activityOf(block.activityId);
        return activity ? activity.placements?.[block.personId]?.slots ?? slotsOf(activity, block.personId, context, awayOf(block.personId)) : [];
    };
    const writeSlot = (block: GridPlanBlock, patch: (slot: PlacementSlot, rows: PlacementSlot[]) => PlacementSlot[]) => {
        const rows = rowsOf(block);
        const slot = rows.find(entry => entry.id === block.slotId);
        if (slot) onSlots(block.activityId, block.personId, patch(slot, rows));
    };
    const putChange = (block: GridPlanBlock, patch: Partial<TaskbookChange>) => {
        const found = changeOf(block) ?? changes.find(change => change.section === section && change.activityId === block.activityId && change.personId === block.personId
            && (section === "events" ? change.date === block.date : change.day === weekdayOf(block.date)));
        const basis = section === "events" ? sameDay(block).reduce((sum, entry) => sum + entry.hours, 0) : number(activityOf(block.activityId)?.hours?.[block.personId]);
        if (found) {
            onChanges(changes.map(change => change === found ? { ...change, ...patch } : change));
            return;
        }
        const when = section === "events" ? { date: block.date } : { day: weekdayOf(block.date) };
        onChanges([...changes, { id: randomId("change"), section: section as TaskbookChange["section"], activityId: block.activityId, personId: block.personId, hours: "", start: "", basis, ...when, ...patch }]);
    };

    const move = (key: string, column: string, start: number) => {
        const block = byKey.get(key);
        if (!block) return;
        const first = block.start ? firstStart(block) : start;
        const shown = shownTime.get(key)?.start;
        const next = clockText(toStep(Math.max(0, (Number.isFinite(first) ? first : start) + start - (typeof shown === "number" ? shown : start))));
        if (ownSlot(block)) {
            writeSlot(block, (slot, rows) => rows.map(entry => entry.id === slot.id ? { ...entry, start: next, ...(section === "weekly" && column !== block.date ? { day: weekdayOf(column) } : {}) } : entry));
            return;
        }
        // (Earlier work moves only in time on its own day here; to another date it moves on Events & one-time, "Move to".)
        putChange(block, { start: next });
    };
    const resize = (key: string, hours: number) => {
        const block = byKey.get(key);
        if (!block) return;
        const total = sameDay(block).reduce((sum, entry) => sum + entry.hours, 0);
        if (ownSlot(block)) {
            writeSlot(block, (slot, rows) => {
                const times = Math.max(1, Math.round(number(slot.times)) || 1);
                const wanted = times > 1 ? hours * times : number(slot.hours) - block.hours + hours;
                const card = number(activityOf(block.activityId)?.hours?.[block.personId]);
                const capped = Math.min(wanted, hoursLeft(card, rows, slot.id));
                return lowerSlot(rows, slot.id, String(Math.round(capped * 100) / 100), randomId("slot"));
            });
            return;
        }
        putChange(block, { hours: String(Math.round((total - block.hours + hours) * 100) / 100) });
    };
    const remove = (key: string) => {
        const block = byKey.get(key);
        if (!block) return;
        if (ownSlot(block)) {
            writeSlot(block, (slot, rows) => rows.filter(entry => entry.id !== slot.id));
            return;
        }
        putChange(block, { hours: "0" });
    };

    const label = TASKBOOK_SECTIONS.find(entry => entry.id === section)!.label + ", " + windowWords(section, span.from, span.to);
    const before = section !== "events" && span.from <= today;
    const after = section !== "events" && stepOf(section, span.from, 1) > last;
    const tools = section === "events" ? null : (
        <span className="org-calendar-month-nav">
            <NavArrow className="page-arrow org-calendar-month-arrow" direction="previous" label={"Previous " + UNIT[section]} disabled={before} onClick={() => setAnchor(stepOf(section, span.from, -1))} />
            <span className="org-calendar-month-label">{windowWords(section, span.from, span.to)}</span>
            <NavArrow className="page-arrow org-calendar-month-arrow" direction="next" label={"Next " + UNIT[section]} disabled={after} onClick={() => setAnchor(stepOf(section, span.from, 1))} />
        </span>
    );

    return (
        <div className="taskbook-section-grid" data-grid={section}>
            <TimeGrid
                label={label}
                columns={columns}
                lanes={lanes}
                blocks={gridBlocks}
                from={from}
                to={to}
                tools={tools}
                lines={columns.length ? lines : [...lines, "Nothing arranged in " + windowWords(section, span.from, span.to) + " yet: choose a day in the rows below."]}
                away={away}
                onMove={move}
                onResize={resize}
                onRemove={remove}
                onOpen={(key) => { const block = byKey.get(key); if (block) onOpen(block.activityId, block.personId); }}
            />
        </div>
    );
}
