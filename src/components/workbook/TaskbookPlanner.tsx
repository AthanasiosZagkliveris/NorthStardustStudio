import { fillsOpening } from "../../framework/engine/capability/productionFill.ts";
import { productionFlags } from "../../framework/engine/capability/production.ts";
import type { BusinessResourceSlotValue } from "../../framework/engine/capability/types.ts";
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";

import FoldHead from "../controls/FoldHead.tsx";
import Line from "../interview/tiles/Line.tsx";
import { responsibleIsOff } from "../../framework/engine/capability/responsibilities.ts";
import HoursCell from "../controls/HoursCell.tsx";
import NumberCell from "../controls/NumberCell.tsx";
import { HOURS_LIMITS } from "../controls/hoursInput.ts";
import PressRow from "../controls/PressRow.tsx";
import TimeCell from "../controls/TimeCell.tsx";
import { useAboveTip } from "../controls/Tooltip.tsx";
import { NUMBER_LIMITS, limitedNumberText } from "../controls/numberInput.ts";
import AddButton from "../controls/AddButton.tsx";
import MilestoneRows from "../interview/cards/MilestoneRows.tsx";
import { BusinessRemove } from "../interview/cards/BusinessCardFields.tsx";
import DateCellInput from "../interview/fields/DateCellInput.tsx";
import PeriodCell, { periodWords } from "../interview/fields/PeriodCell.tsx";
import FoldArrow from "../interview/fields/FoldArrow.tsx";
import InfoNote from "../interview/fields/InfoNote.tsx";
import OptionPicker from "../interview/fields/OptionPicker.tsx";
import TextLink from "../interview/fields/TextLink.tsx";
import { openPlace } from "../interview/tiles/openPlace.ts";
import { land } from "../interview/tiles/jumpTo.ts";
import TaskbookSectionGrid from "./TaskbookSectionGrid.tsx";
import { durationText, type TimeGridSize } from "./TimeGrid.tsx";
import TaskbookLeaveRows, { earlierYear } from "./TaskbookLeave.tsx";
import { PALETTE } from "../../framework/engine/Palette.ts";
import { randomId } from "../../framework/engine/answers/Readers.ts";
import { WEEKDAYS, type OpeningHoursValue, type WeekdayId } from "../../framework/engine/capability/openingHours.ts";
import { addDays, keyDayOptions, leaveDays, QUARTER_MONTHS, YEAR_MONTHS } from "../../framework/engine/capability/activityPlacement.ts";
import { hoursLeft, hrsText, lowerSlot, placedHours, sectionBefore, sectionOf, slotsOf, TASKBOOK_SECTIONS, type PlacementSlot, type PlanBlock, type TaskbookChange, type TaskbookSectionId } from "../../framework/engine/capability/taskbookPlan.ts";
import { dayWords } from "../../framework/engine/capability/taskbookLog.ts";
import type { BusinessActivityValue } from "../../framework/engine/capability/types.ts";
import type { DateAwayValue } from "../../framework/engine/capability/datesAway.ts";
import type { TaskbookActivityPerson, TaskbookLeave } from "../../services/TaskbookService.ts";

const BUSINESS_SYSTEM = 3;

/** A person of the planner with their colour: one of the seven palette hues, in the order founders, staff, partners (Colours s3). */
interface PlannerPerson extends TaskbookActivityPerson {
    hue: number;
}

export const withHues = (people: readonly TaskbookActivityPerson[]): PlannerPerson[] => people.map((person, index) => ({ ...person, hue: PALETTE[index % PALETTE.length].hue }));

function number(text: string | undefined): number {
    const value = Number.parseFloat(text ?? "");
    return Number.isFinite(value) && value > 0 ? value : 0;
}

/** An hours cell of the planner: a day's hours, up to 24, two decimals. */
function HrsCell({ ariaLabel, value, onChange }: { ariaLabel: string; value: string; onChange: (next: string) => void }) {
    return <HoursCell maxHours={HOURS_LIMITS.day} className="taskbook-hours" aria-label={ariaLabel} value={value} onChange={onChange} />;
}

/** The Times cell: how many parts that day. */
function TimesCell({ ariaLabel, value, onChange }: { ariaLabel: string; value: string; onChange: (next: string) => void }) {
    return <NumberCell limits={NUMBER_LIMITS.timesDay} className="taskbook-hours" aria-label={ariaLabel} placeholder="1" value={value} onChange={(event) => onChange(limitedNumberText(event.target.value, value, NUMBER_LIMITS.timesDay))} />;
}

/** The "when" cell of a row: a weekday (Weekly), a key day (Monthly, with the month for Quarterly and Annually), a date (Events & one-time); Daily has none (nothing drawn). */
function WhenCell({ section, label, value, openingHours, onChange }: {
    section: TaskbookSectionId;
    label: string;
    value: { day?: WeekdayId; on?: string; month?: string; date?: string };
    openingHours: OpeningHoursValue | undefined;
    onChange: (patch: { day?: WeekdayId; on?: string; month?: string; date?: string }) => void;
}) {
    if (section === "daily") {
        // (Daily is every open day: no words for it; owner, 2026-12-21: "1. Every open day - Is not necessary".)
        return null;
    }
    if (section === "weekly") {
        return <OptionPicker label={label + " day"} hug keepWidth placeholder="Day" options={WEEKDAYS.map(day => day.label)} value={WEEKDAYS.find(day => day.id === value.day)?.label ?? ""} onChange={(next) => onChange({ day: WEEKDAYS.find(day => day.label === next)?.id })} />;
    }
    if (section === "events") {
        return <DateCellInput ariaLabel={label + " date"} value={value.date ?? ""} onChange={(date) => onChange({ date })} />;
    }
    const options = keyDayOptions(openingHours);
    const months = section === "quarterly" ? QUARTER_MONTHS : section === "annually" ? YEAR_MONTHS : null;
    return (
        <span className="taskbook-when">
            {months && <OptionPicker label={label + " month"} hug keepWidth placeholder="Month" options={months.map(month => month.label)} value={months.find(month => month.id === value.month)?.label ?? ""} onChange={(next) => onChange({ month: months.find(month => month.label === next)?.id })} />}
            <OptionPicker label={label + " key day"} hug keepWidth placeholder="Day" options={options.map(option => option.label)} value={options.find(option => option.id === value.on)?.label ?? ""} onChange={(next) => onChange({ on: options.find(option => option.label === next)?.id })} />
        </span>
    );
}

/** The cells' heads over a person's rows: Total Hrs, Times, Start, over the rows' own columns. */
function RowHeads() {
    return (
        <div className="taskbook-slot-row taskbook-slot-heads" aria-hidden="true">
            <span /><span>Total Hrs</span><span>Times</span><span>Start</span><span />
        </div>
    );
}

/**
 * ONE PERSON'S ROWS OF AN ACTIVITY (section 3): on a ground of their colour, a row each (its "when", then Total Hrs, Times, Start), the "+" and the x, the row
 * below that takes the Hrs a lowered Total gives up, the cap (a section never places more than the card's Hrs); a warning only for time not placed ("00:30 Hrs of the
 * card's 02:30 Hrs not placed yet"), leave, closing or clashes.
 */
function PersonRows({ activity, person, title, section, openingHours, slots, blocks, onSlots }: {
    activity: BusinessActivityValue;
    person: PlannerPerson;
    /** The rows' title: the person's name, or the activity's where the Plan shows by team member. */
    title?: string;
    section: TaskbookSectionId;
    openingHours: OpeningHoursValue | undefined;
    slots: PlacementSlot[];
    /** The person's blocks of this activity in the year ahead (flags). */
    blocks: readonly PlanBlock[];
    onSlots: (slots: PlacementSlot[]) => void;
}) {
    const card = number(activity.hours?.[person.id]);
    const name = activity.name.trim() || "Unnamed activity";
    const what = name + " for " + person.name;
    const rows = slots.length ? slots : [{ id: "new", hours: "", times: "", start: "" } as PlacementSlot];
    const write = (next: PlacementSlot[]) => onSlots(next.filter(slot => slot.id !== "new" || slot.hours || slot.day || slot.on || slot.date || slot.start).map(slot => slot.id === "new" ? { ...slot, id: randomId("slot") } : slot));
    const set = (id: string, patch: Partial<PlacementSlot>) => write(rows.map(slot => slot.id === id ? { ...slot, ...patch } : slot));
    const setHours = (id: string, text: string) => {
        // (The cap: the rows never place more than the card's Hrs; lowering one puts the rest in a row below.)
        const capped = Math.min(number(text), hoursLeft(card, rows, id));
        const value = text === "" ? "" : number(text) > capped ? String(Math.round(capped * 100) / 100) : text;
        write(lowerSlot(rows, id, value, randomId("slot")));
    };
    const placed = placedHours(rows);
    const due = blocks.filter(block => block.due).map(block => dayWords(block.date));
    const late = blocks.filter(block => block.pastClosing);
    const lost = blocks.filter(block => block.notPlaced).reduce((sum, block) => sum + (block.notPlaced ?? 0), 0);
    // (Only what needs the founder is said, each a warning; owner, 2026-12-21: "There is no reason for a Placed 0.5 of 0.5 hrs (1. it should follow the app's time
    // style, 2. only if was missing some time, should be presented as a warning)".)
    const warnings = [
        ...(card - placed > 0.005 ? [durationText(card - placed) + " of the card's " + durationText(card) + " not placed yet"] : []),
        ...(due.length ? ["Due on leave or a closed day: " + due.slice(0, 3).join(", ") + (due.length > 3 ? " and " + (due.length - 3) + " more" : "")] : []),
        ...(late.length ? ["Runs past closing: choose below"] : []),
        ...(blocks.some(block => block.clash) ? ["The Unit is busy with another card then: change a Start"] : []),
        ...(lost > 0 ? [durationText(lost) + " not placed in the year ahead"] : [])
    ];
    const lateIds = new Set(late.map(block => block.slotId));
    // (PRODUCTION FILLS THE OPENING HOURS (productionFill.ts; Questions 19 s4.22): its rows are worked out, never typed, so it shows its week in one line.)
    if (fillsOpening(activity)) {
        return (
            <div className="taskbook-person-rows" style={{ "--tint-hue": person.hue } as CSSProperties} data-person={person.id}>
                <p className="taskbook-person-name">{title ?? person.name}</p>
                <p className="legal-entity-note-line">{"Fills the weekday opening hours the other work and the break leave: " + durationText(card) + " a week"}</p>
            </div>
        );
    }
    // (Daily's one row needs no number: there is nothing to tell apart.)
    const numbered = section !== "daily" || rows.length > 1;
    return (
        <div className="taskbook-person-rows" style={{ "--tint-hue": person.hue } as CSSProperties} data-person={person.id}>
            <p className="taskbook-person-name">{title ?? person.name}</p>
            <RowHeads />
            {rows.map((row, at) => {
                const label = what + " row " + (at + 1);
                return (
                    <div className="taskbook-slot" key={row.id} data-slot={row.id}>
                        {/* (ONE row: its number and When, its Total Hrs, Times and Start, then its "+" (the first) or x, on the cells' line; owner, 2026-12-21: "Place the
                            + contol next to the row with the cells".) */}
                        <div className="taskbook-slot-row">
                            <span className="taskbook-slot-lead">
                                {numbered && <span className="business-capability-plan-order">{(at + 1) + "."}</span>}
                                <WhenCell section={section} label={label} value={row} openingHours={openingHours} onChange={(patch) => set(row.id, patch)} />
                            </span>
                            <HrsCell ariaLabel={label + " Total Hrs"} value={row.hours} onChange={(value) => setHours(row.id, value)} />
                            <TimesCell ariaLabel={label + " Times"} value={row.times} onChange={(times) => set(row.id, { times })} />
                            <TimeCell ariaLabel={label + " Start"} value={row.start} onChange={(start) => set(row.id, { start })} />
                            {at === 0
                                ? <AddButton shape="box" small aria-label={"Add row to " + what} title="Add row" disabled={rows.length >= 14} onClick={() => write([...rows, { id: randomId("slot"), hours: "", times: "", start: "" }])} />
                                : <BusinessRemove cell what={label} onRemove={() => write(rows.filter(slot => slot.id !== row.id))} />}
                        </div>
                        {(lateIds.has(row.id) || row.atClosing) && (
                            <span className="taskbook-closing">
                                <OptionPicker label={label + " at closing"} hug keepWidth placeholder="At closing" options={CLOSING.map(option => option.label)} value={CLOSING.find(option => option.id === row.atClosing)?.label ?? ""} onChange={(next) => set(row.id, { atClosing: CLOSING.find(option => option.label === next)?.id ?? "" })} />
                                {row.atClosing === "move" && <DateCellInput ariaLabel={label + " move to"} value={row.moveTo ?? ""} onChange={(moveTo) => set(row.id, { moveTo })} />}
                            </span>
                        )}
                    </div>
                );
            })}
            {warnings.map(line => <p className="legal-entity-note-line legal-entity-note-warn taskbook-warning" key={line}>{line}</p>)}
        </div>
    );
}

const CLOSING = [
    { id: "earlier", label: "Start earlier" },
    { id: "split", label: "Split it" },
    { id: "drop", label: "Drop the rest" },
    { id: "move", label: "Move the rest" }
] as const;

/** The section head with its list under the pointer: each activity as "Pack and send orders: 2.40 Hrs" (Interface 6, P4: the tip of a few lines). */
function SectionHead({ section, open, rows, onToggle }: { section: { id: string; label: string }; open: boolean; rows: readonly string[]; onToggle: () => void }) {
    const tip = useAboveTip<HTMLDivElement>(rows.join("\n"));
    return (
        <div className="taskbook-section-head" {...tip.props} data-section={section.id}>
            <FoldHead open={open} label={section.label} name={section.label} count={rows.length} onToggle={onToggle} />
            {tip.node}
        </div>
    );
}

/** An activity's total Hrs on its card, all its people. */
const cardHours = (activity: BusinessActivityValue): number => Object.values(activity.hours ?? {}).reduce((sum, text) => sum + number(text), 0);

/**
 * THE CHANGES OF A SECTION to earlier work (section 2): each row names the activity and person, when (a weekday, a key day, or a date in Events & one-time),
 * the new Total Hrs ("0" removes the work that day) and its Start. "Changed since" where the work above changed after the change was made.
 */
function ChangeRows({ section, targets, changes, openingHours, stale, onChanges }: {
    section: Exclude<TaskbookSectionId, "daily">;
    /** The activities and people of earlier sections this section may change. */
    targets: readonly { activity: BusinessActivityValue; person: PlannerPerson; hours: number }[];
    changes: readonly TaskbookChange[];
    openingHours: OpeningHoursValue | undefined;
    stale: ReadonlySet<string>;
    onChanges: (next: TaskbookChange[]) => void;
}) {
    const own = changes.filter(change => change.section === section && !change.date);
    if (!targets.length) {
        return null;
    }
    const nameOf = (target: { activity: BusinessActivityValue; person: PlannerPerson }) => (target.activity.name.trim() || "Unnamed activity") + ": " + target.person.name;
    const set = (id: string, patch: Partial<TaskbookChange>) => onChanges(changes.map(change => change.id === id ? { ...change, ...patch } : change));
    const add = () => onChanges([...changes, { id: randomId("change"), section, activityId: targets[0].activity.id, personId: targets[0].person.id, hours: "", start: "", basis: targets[0].hours }]);
    const label = "Changes to earlier work in " + TASKBOOK_SECTIONS.find(entry => entry.id === section)!.label;
    return (
        <div className="taskbook-changes">
            <p className="taskbook-person-name">Changes to earlier work</p>
            {own.length === 0 ? (
                <AddChange label={label} onAdd={add} />
            ) : (
                <>
                    <MilestoneRows
                        what={label}
                        rows={own.map(change => ({ ...change, title: "" }))}
                        noun="change"
                        placeholder=""
                        addBelow
                        onTitle={() => undefined}
                        onAdd={add}
                        onRemove={(id) => onChanges(changes.filter(change => change.id !== id))}
                        head={(row, cell) => (
                            <OptionPicker label={cell + " activity"} options={targets.map(nameOf)} value={(() => { const hit = targets.find(target => target.activity.id === row.activityId && target.person.id === row.personId); return hit ? nameOf(hit) : ""; })()}
                                onChange={(next) => { const hit = targets.find(target => nameOf(target) === next); if (hit) set(row.id, { activityId: hit.activity.id, personId: hit.person.id, basis: hit.hours }); }} />
                        )}
                        values={(row, cell) => (
                            <div key={row.id + ":values"} className="taskbook-slot-values">
                                <span aria-hidden="true" />
                                <WhenCell section={section} label={cell} value={row} openingHours={openingHours} onChange={(patch) => set(row.id, patch)} />
                                <HrsCell ariaLabel={cell + " Total Hrs"} value={row.hours} onChange={(hours) => set(row.id, { hours })} />
                                <span aria-hidden="true" />
                                <TimeCell ariaLabel={cell + " Start"} value={row.start} onChange={(start) => set(row.id, { start })} />
                            </div>
                        )}
                    />
                    {own.filter(change => stale.has(change.id)).map(change => <p className="business-capability-total" key={change.id + ":stale"}>{"Row " + (own.indexOf(change) + 1) + ": " + TASKBOOK_SECTIONS.find(entry => entry.id === sectionOfTarget(targets, change))?.label + " changed since"}</p>)}
                </>
            )}
        </div>
    );
}

const sectionOfTarget = (targets: readonly { activity: BusinessActivityValue }[], change: TaskbookChange): TaskbookSectionId | undefined =>
    sectionOf(targets.find(target => target.activity.id === change.activityId)?.activity ?? { timing: "", frequency: "" } as BusinessActivityValue) ?? undefined;

function AddChange({ label, onAdd }: { label: string; onAdd: () => void }) {
    return <TextLink aria-label={"Add a change to " + label} onClick={onAdd}>+ Change earlier work</TextLink>;
}

/** The orders of a section's activities (owner, 2026-12-21): the least Hrs first by default, the most first, A to Z, Z to A. */
export const PLANNER_ORDERS = [
    { id: "least", label: "Least Hrs first" },
    { id: "most", label: "Most Hrs first" },
    { id: "az", label: "A to Z" },
    { id: "za", label: "Z to A" }
] as const;

export type PlannerOrder = typeof PLANNER_ORDERS[number]["id"];

/** What each section's rows are (owner, 2026-12-27 00:39 UTC+2: "I want also the option, to team members and each one to carry his activities"): the activities, each with its team, or the team members, each with their activities. */
export const PLANNER_SHOW = [
    { id: "activity", label: "Activity" },
    { id: "person", label: "Team member" }
] as const;

export type PlannerShow = typeof PLANNER_SHOW[number]["id"];

/** A section's activities in the order chosen; equal Hrs by name. */
function ordered(activities: readonly BusinessActivityValue[], order: PlannerOrder): BusinessActivityValue[] {
    const name = (activity: BusinessActivityValue) => activity.name.trim() || "Unnamed activity";
    const byName = (a: BusinessActivityValue, b: BusinessActivityValue) => name(a).localeCompare(name(b));
    return [...activities].sort((a, b) => order === "az" ? byName(a, b) : order === "za" ? byName(b, a)
        : (order === "most" ? cardHours(b) - cardHours(a) : cardHours(a) - cardHours(b)) || byName(a, b));
}

/** "Name: 2.40 Hrs" (owner, 2026-12-19 13:07 UTC+2); a card with no Hrs (a task made a One-off card) is its name alone. */
function withHrs(name: string, hours: number): string {
    return hours > 0 ? name + ": " + hrsText(hours) : name;
}

/**
 * EVENTS & ONE-TIME, THE DAYS CHOSEN (section 2: "Choose the date, click the activity, and adjust it"; owner, 2026-12-21: "Events could be more that one day"):
 * a period booked with the period cell, then each of its days with its work, every section's, a line a person; pressing one opens its Total Hrs, Start and
 * Move to, kept as a change of that date only. Total Hrs 0 removes it; more than it had adds Hrs (costed, section 7).
 */
function PeriodChanges({ from, to, own, blocks, people, changes, onChanges }: {
    from: string;
    /** The section's own one-offs: set in their own rows above, so not listed again under their day (review, 2026-12-22: "The set up is very weird"). */
    own: ReadonlySet<string>;
    to: string;
    blocks: readonly (PlanBlock & { name: string })[];
    people: readonly PlannerPerson[];
    changes: readonly TaskbookChange[];
    onChanges: (next: TaskbookChange[]) => void;
}) {
    const days: string[] = [];
    for (let day = from; day <= to && days.length < 62; day = addDays(day, 1)) days.push(day);
    return (
        <div className="taskbook-changes taskbook-date-changes">
            {days.map(date => (
                <DateChanges key={date} date={date} titled own={own} blocks={blocks} people={people} changes={changes} onChanges={onChanges} />
            ))}
        </div>
    );
}

/** One day of the period: its work, a line a person (above). */
function DateChanges({ date, titled, own, blocks, people, changes, onChanges }: {
    date: string;
    titled: boolean;
    own: ReadonlySet<string>;
    blocks: readonly (PlanBlock & { name: string })[];
    people: readonly PlannerPerson[];
    changes: readonly TaskbookChange[];
    onChanges: (next: TaskbookChange[]) => void;
}) {
    const [open, setOpen] = useState("");
    const all = blocks.filter(block => block.date === date && !block.isBreak);
    const day = all.filter(block => !own.has(block.activityId));
    const keys = [...new Set(day.map(block => block.activityId + "|" + block.personId))];
    const put = (activityId: string, personId: string, patch: Partial<TaskbookChange>, basis: number) => {
        const found = changes.find(change => change.section === "events" && change.date === date && change.activityId === activityId && change.personId === personId);
        onChanges(found
            ? changes.map(change => change === found ? { ...change, ...patch } : change)
            : [...changes, { id: randomId("change"), section: "events", activityId, personId, date, hours: "", start: "", basis, ...patch }]);
    };
    return (
        <div className="taskbook-date-day" data-date={date}>
            {titled && keys.length > 0 && <p className="taskbook-person-name">{dayWords(date)}</p>}
            {date && !all.length && <p className="business-capability-total">No work on {dayWords(date)}.</p>}
            {keys.map(key => {
                const [activityId, personId] = key.split("|");
                const own = day.filter(block => block.activityId === activityId && block.personId === personId);
                const person = people.find(entry => entry.id === personId);
                const change = changes.find(entry => entry.section === "events" && entry.date === date && entry.activityId === activityId && entry.personId === personId);
                const hours = own.reduce((sum, block) => sum + block.hours, 0);
                const basis = change ? change.basis : hours;
                const when = own.filter(block => block.start).map(block => block.start + " to " + block.end).join(", ");
                const shown = (own[0]?.name || "Unnamed activity") + ": " + hrsText(hours) + (when ? ", " + when : "") + (own.some(block => block.skipped) ? ", on leave or a closed day" : "");
                const isOpen = open === key;
                return (
                    // (A day's work is a row as an activity's (review, 2026-12-22: each stood on a coloured box of its own, heavier than the rows above): its
                    // person's dot and name; opened, its cells on the person's ground.)
                    <div className="taskbook-activity taskbook-day-work" key={key} data-activity={activityId} data-person={personId}>
                        <PressRow className="taskbook-activity-row" ownKeysOnly pressed={isOpen} onPress={() => setOpen(isOpen ? "" : key)} aria-label={(isOpen ? "Close " : "Open ") + shown + " for " + (person?.name ?? "")}>
                            {/* (The arrow's press reaches the row, which folds it: folding in both turned it back, owner 2026-12-21.) */}
                            <FoldArrow open={isOpen} label={shown} onToggle={() => undefined} />
                            <span className="taskbook-activity-name">{shown}</span>
                            <span className="taskbook-person-dot" style={{ "--tint-hue": person?.hue ?? 0 } as CSSProperties} aria-hidden="true" />
                            <span className="taskbook-person-tag">{person?.name}</span>
                        </PressRow>
                        {isOpen && (
                            <div className="taskbook-person-rows" style={{ "--tint-hue": person?.hue ?? 0 } as CSSProperties}>
                                {/* (Its cells under their heads, showing what is planned until changed (owner, 2026-12-21: "what is this tab for? the cells does not show
                                    anything"): Total Hrs, Move to (another date) and Start. A change is written only when a cell is changed.) */}
                                <div className="taskbook-change-cells">
                                    <span className="taskbook-change-head" data-cell="hours" aria-hidden="true">Total Hrs</span>
                                    <span className="taskbook-change-head" data-cell="move" aria-hidden="true">Move to</span>
                                    <span className="taskbook-change-head" data-cell="start" aria-hidden="true">Start</span>
                                    <span data-cell="hours"><HrsCell ariaLabel={shown + " Total Hrs"} value={change?.hours || String(Math.round(hours * 100) / 100)} onChange={(next) => put(activityId, personId, { hours: next }, basis)} /></span>
                                    <span data-cell="move"><DateCellInput keepEmpty ariaLabel={shown + " move to"} value={change?.moveTo ?? ""} onChange={(moveTo) => put(activityId, personId, { moveTo }, basis)} /></span>
                                    <span data-cell="start"><TimeCell ariaLabel={shown + " Start"} value={change?.start || own.find(block => block.start)?.start || ""} onChange={(start) => put(activityId, personId, { start }, basis)} /></span>
                                </div>
                                {change && <TextLink aria-label={"Undo the change to " + shown} onClick={() => onChanges(changes.filter(entry => entry.id !== change.id))}>Undo this change</TextLink>}
                            </div>
                        )}
                        {own.some(block => block.changedSince) && <p className="business-capability-total">The work above changed since</p>}
                        {own.some(block => (block.added ?? 0) > 0) && <p className="business-capability-total">{"Added: " + hrsText(own.reduce((sum, block) => sum + (block.added ?? 0), 0))}</p>}
                    </div>
                );
            })}
        </div>
    );
}

/**
 * THE ORGANISATION PLANNER (the Taskbook Plan v4, sections 2, 3 and 8): the Plan page itself (owner, 2026-12-20: "there is a plan card in a plan page, simplify
 * it": no card of its own, under the Opening Hours), the sections in their order (hidden when empty, folded at first, the list under
 * the pointer), an activity a row ("Name: 2.40 Hrs" and a dot in each person's colour), opened into each person's rows; each later section's changes to earlier
 * work; Events & one-time's date; then Leave, the only thing created here.
 */
export default function TaskbookPlanner({ organizationId, sectionNumber, today, people, openingHours, holidays, hidden, order = "least", changes, blocks, typical, leave, sessions, breaks, machines = [], show = "activity", onSlots, onChanges, onLeave }: {
    organizationId: string;
    sectionNumber: number;
    today: string;
    /** The public holidays of the year ahead, by date. */
    holidays: Readonly<Record<string, string>>;
    /** The sections the funnel hides, by label. */
    hidden: ReadonlySet<string>;
    /** The order of each section's activities (the funnel's). */
    order?: PlannerOrder;
    people: readonly PlannerPerson[];
    openingHours: OpeningHoursValue | undefined;
    changes: readonly TaskbookChange[];
    /** The planner's blocks in the year ahead. */
    blocks: readonly (PlanBlock & { name: string; kind?: "activity" | "session" | "break" })[];
    /** The typical plan's blocks, a set a section: the grids of Daily to Annually (TYPICAL_YEAR), each with its own and the earlier sections' work. */
    typical: Readonly<Record<Exclude<TaskbookSectionId, "events">, readonly (PlanBlock & { name: string; kind?: "activity" | "session" | "break" })[]>>;
    leave: readonly TaskbookLeave[];
    /** The session Offerings' rows, shown in Weekly. */
    sessions: ReactNode;
    /** The Breaks part, shown in Weekly after the Sessions. */
    breaks?: ReactNode;
    /** Each section by activity (each with its team) or by team member (each with their activities): the funnel's Show by. */
    show?: PlannerShow;
    /** The Offerings' machines and devices, for the Production cards' flags. */
    machines?: readonly BusinessResourceSlotValue[];
    onSlots: (activityId: string, personId: string, slots: PlacementSlot[] | null) => void;
    onChanges: (next: TaskbookChange[]) => void;
    onLeave: (personId: string, leave: DateAwayValue[]) => void;
}) {
    const navigate = useNavigate();
    const [openSections, setOpenSections] = useState<ReadonlySet<string>>(new Set());
    const [openRows, setOpenRows] = useState<ReadonlySet<string>>(new Set());
    const [period, setPeriod] = useState({ from: today, to: today });
    const [gridSize, setGridSize] = useState<TimeGridSize>("medium");
    // (A block pressed on a grid: its activity's rows opened, then that person's rows brought into view.)
    const [reach, setReach] = useState<{ activity: string; person: string } | null>(null);
    useEffect(() => {
        if (!reach) {
            return;
        }
        const timer = window.setTimeout(() => {
            const place = document.querySelector<HTMLElement>(".taskbook-planner [data-activity=\"" + reach.activity + "\"] [data-person=\"" + reach.person + "\"]")
                ?? document.querySelector<HTMLElement>(".taskbook-planner [data-activity=\"" + reach.activity + "\"]");
            if (place) {
                land(place);
            }
            setReach(null);
        }, 60);
        return () => window.clearTimeout(timer);
    }, [reach]);
    const flip = (set: (update: (current: ReadonlySet<string>) => ReadonlySet<string>) => void, key: string) => set(current => {
        const next = new Set(current);
        if (!next.delete(key)) next.add(key);
        return next;
    });
    const activities = [...new Map(people.flatMap(person => person.activities).map(activity => [activity.id, activity])).values()];
    const context = { openingHours, holidays: new Set(Object.keys(holidays)), holidayNames: new Map(Object.entries(holidays)) };
    // (A person's days of leave: a one-off's Hrs are spread over the days they are there.)
    const awayOf = (personId: string) => leaveDays(leave.find(person => person.id === personId)?.leave);
    const stale = new Set(blocks.filter(block => block.changedSince && block.changeId).map(block => block.changeId!));
    const peopleOf = (activity: BusinessActivityValue) => people.filter(person => activity.performerIds.includes(person.id) && number(activity.hours?.[person.id]) > 0);

    return (
        <div className="taskbook-planner" data-anchor="planner">
            <div className="taskbook-rows">
                {TASKBOOK_SECTIONS.map(section => {
                    const own = ordered(activities.filter(activity => sectionOf(activity) === section.id), order);
                    const targets = section.id === "daily" ? [] : activities
                        .filter(activity => { const of = sectionOf(activity); return of && sectionBefore(of, section.id); })
                        .flatMap(activity => peopleOf(activity).map(person => ({ activity, person, hours: number(activity.hours?.[person.id]) })));
                    const hasChanges = changes.some(change => change.section === section.id);
                    if ((!own.length && !hasChanges && !(section.id === "weekly" && (sessions || breaks))) || hidden.has(section.label)) {
                        return null;
                    }
                    const open = openSections.has(section.id);
                    return (
                        <div className="taskbook-group" data-group={section.id} key={section.id}>
                            <SectionHead section={section} open={open} rows={own.map(activity => withHrs(activity.name.trim() || "Unnamed activity", cardHours(activity)))} onToggle={() => flip(setOpenSections, section.id)} />
                            {open && (
                                <>
                                    {/* (Events & one-time: the Days first, as they decide what its grid and its day's work show (review, 2026-12-22: the cell stood under
                                        the grid it drives); a field label and its cell, as every field.) */}
                                    {section.id === "events" && (
                                        <div className="taskbook-date-pick">
                                            <span className="field-label business-foundation-label">Days</span>
                                            <PeriodCell ariaLabel="Events & one-time days" from={period.from} to={period.to} onChange={(from, to) => setPeriod({ from, to })} />
                                        </div>
                                    )}
                                    <TaskbookSectionGrid
                                        section={section.id}
                                        today={today}
                                        date={period.from}
                                        until={period.to}
                                        blocks={blocks}
                                        typical={section.id === "events" ? [] : typical[section.id]}
                                        people={people}
                                        activities={activities}
                                        changes={changes}
                                        openingHours={openingHours}
                                        holidays={holidays}
                                        awayOf={awayOf}
                                        size={gridSize}
                                        onSize={setGridSize}
                                        onSlots={(activity, person, slots) => onSlots(activity, person, slots)}
                                        onChanges={onChanges}
                                        onOpen={(activity, person) => {
                                            const target = activities.find(entry => entry.id === activity);
                                            const of = target ? sectionOf(target) : null;
                                            // (Earlier work pressed on a later grid opens where it can be changed: Events & one-time's date line, or its own section's rows.)
                                            const place = section.id === "events" || !of ? section.id : of;
                                            setOpenSections(current => new Set([...current, place]));
                                            setOpenRows(current => new Set([...current, place + ":" + activity]));
                                            setReach({ activity, person });
                                        }}
                                    />
                                    {show === "person" && people.filter(person => own.some(activity => peopleOf(activity).includes(person))).map(person => {
                                        const theirs = own.filter(activity => peopleOf(activity).includes(person));
                                        const key = section.id + ":person:" + person.id;
                                        const rowOpen = openRows.has(key);
                                        const total = theirs.reduce((sum, activity) => sum + number(activity.hours?.[person.id]), 0);
                                        return (
                                            <div className="taskbook-activity" key={person.id} data-member={person.id}>
                                                <PressRow className="taskbook-activity-row" ownKeysOnly pressed={rowOpen} onPress={() => flip(setOpenRows, key)} aria-label={(rowOpen ? "Close " : "Open ") + person.name}>
                                                    <FoldArrow open={rowOpen} label={person.name} onToggle={() => undefined} />
                                                    <span className="taskbook-person-dot" style={{ "--tint-hue": person.hue } as CSSProperties} aria-hidden="true" />
                                                    <span className="taskbook-activity-name">{withHrs(person.name, total)}</span>
                                                </PressRow>
                                                {rowOpen && (
                                                    <>
                                                        <div className="taskbook-crew">
                                                            {theirs.map(activity => (
                                                                <PersonRows
                                                                    key={activity.id}
                                                                    activity={activity}
                                                                    person={person}
                                                                    title={withHrs(activity.name.trim() || "Unnamed activity", number(activity.hours?.[person.id]))}
                                                                    section={section.id}
                                                                    openingHours={openingHours}
                                                                    slots={activity.placements?.[person.id]?.slots ?? slotsOf(activity, person.id, context, awayOf(person.id))}
                                                                    blocks={blocks.filter(block => block.activityId === activity.id && block.personId === person.id)}
                                                                    onSlots={(slots) => onSlots(activity.id, person.id, slots)}
                                                                />
                                                            ))}
                                                        </div>
                                                        {theirs.flatMap(activity => productionFlags(activity, activities, machines, blocks)).map(line => (
                                                            <p className="legal-entity-note-line legal-entity-note-warn taskbook-warning" key={line}>{line}</p>
                                                        ))}
                                                        {/* (Each activity's "Open ..." link, last in the part: Layout rules s11.) */}
                                                        {theirs.map(activity => (
                                                            <TextLink key={activity.id} aria-label={"Open " + (activity.name.trim() || "Unnamed activity")} onClick={() => openPlace(navigate, { kind: "card", organizationId, systemNumber: BUSINESS_SYSTEM, sectionNumber, card: activity.id })}>{"Open the " + (activity.name.trim() || "Unnamed activity") + " card"}</TextLink>
                                                        ))}
                                                    </>
                                                )}
                                            </div>
                                        );
                                    })}
                                    {show === "activity" && own.map(activity => {
                                        const name = activity.name.trim() || "Unnamed activity";
                                        const key = section.id + ":" + activity.id;
                                        const rowOpen = openRows.has(key);
                                        const crew = peopleOf(activity);
                                        return (
                                            <div className="taskbook-activity" key={activity.id} data-activity={activity.id}>
                                                <PressRow className="taskbook-activity-row" ownKeysOnly pressed={rowOpen} onPress={() => {
                                                    flip(setOpenRows, key);
                                                    // (A one-off opened shows its days on the grid above and in its day's work below (review, 2026-12-22).)
                                                    if (section.id === "events" && !rowOpen && activity.startDate) setPeriod({ from: activity.startDate, to: activity.endDate && activity.endDate >= activity.startDate ? activity.endDate : activity.startDate });
                                                }} aria-label={(rowOpen ? "Close " : "Open ") + name}>
                                                    {/* (The arrow's press reaches the row, which folds it: folding in both turned it back, owner 2026-12-21.) */}
                                                    <FoldArrow open={rowOpen} label={name} onToggle={() => undefined} />
                                                    <span className="taskbook-activity-name">{withHrs(name, cardHours(activity)) + (section.id === "events" && activity.startDate ? ", " + periodWords(activity.startDate, activity.endDate || activity.startDate) : "")}</span>
                                                    {cardHours(activity) === 0 && !activity.production && (
                                                        <span className="taskbook-head-info" onClick={(event) => event.stopPropagation()}>
                                                            <InfoNote tone="warning" label={name} points={["No Hrs on its Activity card yet: it counts no time and cannot be arranged here. Type its Hrs on the card."]} />
                                                        </span>
                                                    )}
                                                    {crew.map(person => <span key={person.id} className="taskbook-person-dot" style={{ "--tint-hue": person.hue } as CSSProperties} title={person.name} aria-label={person.name} />)}
                                                </PressRow>
                                                {rowOpen && (
                                                    <>
                                                        <div className="taskbook-crew">
                                                        {crew.map(person => (
                                                            <PersonRows
                                                                key={person.id}
                                                                activity={activity}
                                                                person={person}
                                                                section={section.id}
                                                                openingHours={openingHours}
                                                                slots={activity.placements?.[person.id]?.slots ?? slotsOf(activity, person.id, context, awayOf(person.id))}
                                                                blocks={blocks.filter(block => block.activityId === activity.id && block.personId === person.id)}
                                                                onSlots={(slots) => onSlots(activity.id, person.id, slots)}
                                                            />
                                                        ))}
                                                        </div>
                                                        {/* (THE PRODUCTION CARD'S FLAGS (the production plan's rule 13: warnings only in the Taskbook): who works its machine against where
                                                            their hours stand.) */}
                                                        {productionFlags(activity, activities, machines, blocks).map(line => (
                                                            <p className="legal-entity-note-line legal-entity-note-warn taskbook-warning" key={line}>{line}</p>
                                                        ))}
                                                        {/* (Responsible oversees the work: carried as information, never placed or counted (owner, 2026-12-21: "Respnonsible is someone as a
                                                            supervisor, to control and overview. It should not count in the taskbook, but could be carried as an information").) */}
                                                        {!responsibleIsOff(activity) && activity.responsibleId && (
                                                            <p className="business-capability-total taskbook-responsible">{"Responsible: " + (people.find(person => person.id === activity.responsibleId)?.name ?? "Founder") + ", overseeing (no Hrs placed)"}</p>
                                                        )}
                                                        {/* (The "Open ..." link of a part is last in it: Layout rules s11.) */}
                                                        <TextLink aria-label={"Open " + name} onClick={() => openPlace(navigate, { kind: "card", organizationId, systemNumber: BUSINESS_SYSTEM, sectionNumber, card: activity.id })}>Open the Activity card</TextLink>
                                                    </>
                                                )}
                                            </div>
                                        );
                                    })}
                                    {section.id === "weekly" && sessions}
                                    {section.id === "weekly" && breaks}
                                    {/* (A line between the section's one-offs and the chosen days' other work: two parts, Layout rules s11.) */}
                                    {section.id === "events" && own.length > 0 && <Line className="taskbook-part-rule" />}
                                    {section.id === "events" ? (
                                        <PeriodChanges from={period.from} to={period.to} own={new Set(own.map(activity => activity.id))} blocks={blocks} people={people} changes={changes} onChanges={onChanges} />
                                    ) : section.id !== "daily" && (
                                        <ChangeRows section={section.id} targets={targets} changes={changes} openingHours={openingHours} stale={stale} onChanges={onChanges} />
                                    )}
                                </>
                            )}
                        </div>
                    );
                })}
                {leave.length > 0 && (
                    <div className="taskbook-group" data-group="leave">
                        <FoldHead open={openSections.has("leave")} label="Leave" name="Leave" count={leave.reduce((sum, person) => sum + person.leave.filter(row => !earlierYear(row, today)).length, 0)} onToggle={() => flip(setOpenSections, "leave")} />
                        {/* (The people side by side, as many as the card holds, as the sections' team: owner, 2026-12-21: "there is space so that more than 1 team member can
                            sit next to each other".) */}
                        {openSections.has("leave") && (
                            <div className="taskbook-crew taskbook-leave-crew">
                                {leave.map(person => (
                                    <div className="taskbook-person-rows" key={person.id} style={{ "--tint-hue": people.find(entry => entry.id === person.id)?.hue ?? 0 } as CSSProperties} data-anchor={person.id}>
                                        <TaskbookLeaveRows person={person} today={today} onChange={(rows) => onLeave(person.id, rows)} />
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
