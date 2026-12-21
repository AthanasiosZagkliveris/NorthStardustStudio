import type { ReactNode } from "react";

import FoldHead from "../controls/FoldHead.tsx";
import TickBox from "../controls/TickBox.tsx";
import TickField from "../controls/TickField.tsx";
import TimeCell from "../controls/TimeCell.tsx";
import CardBody from "../interview/cards/CardBody.tsx";
import Line from "../interview/tiles/Line.tsx";
import CardNameInput from "../interview/cards/CardNameInput.tsx";
import { BusinessAddButton, BusinessGroup, BusinessRemove } from "../interview/cards/BusinessCardFields.tsx";
import DateCellInput from "../interview/fields/DateCellInput.tsx";
import InfoNote from "../interview/fields/InfoNote.tsx";
import { todayIsoDate } from "../../framework/engine/answers/AnswerProcess.ts";
import { holidayHours, newOpeningHours, newSpecialDay, shopHoursLaw, WEEKDAYS, type OpeningHoursValue, type SpecialDayValue, type WeekdayId } from "../../framework/engine/capability/openingHours.ts";
import type { PlannedDay, TaskbookSession } from "../../services/TaskbookService.ts";
import OptionPicker from "../interview/fields/OptionPicker.tsx";
import type { SessionPlacementValue } from "../../framework/engine/capability/activityPlacement.ts";
import { dayWords } from "../../framework/engine/capability/taskbookLog.ts";

/** A From and To, side by side. */
function TimeSpan({ what, from, to, disabled, onChange }: { what: string; from: string; to: string; disabled?: boolean; onChange: (patch: { from?: string; to?: string }) => void }) {
    return (
        <span className="taskbook-times">
            <TimeCell ariaLabel={what + " from"} value={from} disabled={disabled} onChange={(next) => onChange({ from: next })} />
            <TimeCell ariaLabel={what + " to"} value={to} disabled={disabled} onChange={(next) => onChange({ to: next })} />
        </span>
    );
}

/**
 * THE OPENING HOURS (the Taskbook, T6; the Plan's first group, before the sections, owner 2026-12-20: "Opening hours should exist before the plan"; owner, 2026-12-18 09:59 UTC+2: "could be set as default and the change on the idividual day (as part of the operational
 * shedule or as special specific day)"): the Usual Hours for every open weekday, each weekday with its Open tick and its own From and To (the Usual Hours until
 * changed), Open on Public Holidays, then the Special Days (one row each: its open tick, its name, its date and, ticked, its hours). Shown with Monday to Friday, 09:00 to 17:00, until the
 * first change saves them.
 */
export function OpeningHoursCard({ value, onChange, open, onToggle, sessions, country = "", holidays = {} }: {
    value: OpeningHoursValue | undefined;
    onChange: (next: OpeningHoursValue) => void;
    /** Shown or folded (folded at first: set once and rarely changed; the Taskbook review, owner's go 2026-12-18 13:48 UTC+2). */
    open: boolean;
    onToggle: () => void;
    /** The Sessions, under the Opening Hours (`SessionsParts`). */
    sessions?: ReactNode;
    /** The Organisation's country: its shop-hours law in the title's "i". */
    country?: string;
    /** The public holidays of the year ahead, by date (the Organisation Calendar's): listed under Public Holidays, each once. */
    holidays?: Readonly<Record<string, string>>;
}) {
    const hours = value ?? newOpeningHours();
    const setDay = (day: WeekdayId, patch: { open?: boolean; from?: string; to?: string }) => {
        const row = { ...hours.days[day], ...patch };
        // (A weekday's From or To that is the Usual Hours' is the Usual Hours': it follows them when they change.)
        onChange({ ...hours, days: { ...hours.days, [day]: { open: row.open, from: row.from === hours.from ? "" : row.from, to: row.to === hours.to ? "" : row.to } } });
    };
    const setSpecial = (id: string, patch: Partial<SpecialDayValue>) => onChange({ ...hours, special: hours.special.map(row => row.id === id ? { ...row, ...patch } : row) });
    const setHoliday = (name: string, patch: { open?: boolean; from?: string; to?: string }) => {
        const row = { ...holidayHours(hours, name), ...patch };
        onChange({ ...hours, holidays: { ...hours.holidays, [name]: { open: row.open, from: row.from === hours.from ? "" : row.from, to: row.to === hours.to ? "" : row.to } } });
    };
    // (Each holiday once, on its next date: the dates are the law's, never typed.)
    const today = todayIsoDate();
    const holidayRows: { name: string; date: string }[] = [];
    for (const [date, name] of Object.entries(holidays).filter(([date]) => date >= today).sort(([a], [b]) => a.localeCompare(b))) {
        if (!holidayRows.some(row => row.name === name)) holidayRows.push({ name, date });
    }
    const addSpecial = () => onChange({ ...hours, special: [...hours.special, newSpecialDay(todayIsoDate())] });

    return (
        <div className="taskbook-group taskbook-opening-hours" data-anchor="opening-hours">
            <FoldHead open={open} label="Opening Hours" onToggle={onToggle} name={(
                <>
                    Opening Hours
                    {shopHoursLaw(country).length > 0 && <span className="taskbook-head-info" onClick={(event) => event.stopPropagation()}><InfoNote label="Opening Hours" points={shopHoursLaw(country)} fullList /></span>}
                </>
            )} />
            {open && <div className="taskbook-rows" id="taskbook-opening-hours-body">
                {/* (Three parts, a line between each (owner, 2026-12-21: "Add dividing lines between the usual hours, Public holidays, and Special days. Adjust each
                    subsection width"): the week and the Public Holidays side by side where the card holds them (owner, 2026-12-21: "There is enough space, place Public
                    holidays next to the Opening Hours"), each as wide as its rows, a line between them; under each other where it does not. Then a line and the Special
                    Days across the card.) */}
                <div className="taskbook-opening-columns">
                <div className="taskbook-opening-column">
                <CardBody parts={[
                    { field: "Usual Hours", side: true, by: "business", control: <TimeSpan what="Usual Hours" from={hours.from} to={hours.to} onChange={(patch) => onChange({ ...hours, ...patch })} /> },
                    ...WEEKDAYS.map(day => {
                        const row = hours.days[day.id];
                        // (The tick before the day, no "Open" word; only a ticked day has opening hours, the tick brings them; owner, 2026-12-21: "only ticked (active) days should get
                        // opening hours".)
                        return {
                            field: day.label, side: true, by: "business" as const, className: row.open ? undefined : "taskbook-day-off",
                            tick: { on: row.open, onChange: (on: boolean) => setDay(day.id, { open: on }), ariaLabel: day.label + " open" },
                            control: row.open ? <TimeSpan what={day.label} from={row.from || hours.from} to={row.to || hours.to} onChange={(patch) => setDay(day.id, patch)} /> : null
                        };
                    })
                ]} />
                </div>
                {holidayRows.length > 0 && <>
                <Line className="taskbook-opening-rule" />
                <div className="taskbook-opening-column taskbook-opening-holidays">
                    <BusinessGroup title="Public Holidays">
                        <CardBody parts={holidayRows.map(({ name, date }) => {
                            const row = holidayHours(hours, name);
                            return {
                                field: name, side: true, by: "business" as const, className: "taskbook-holiday" + (row.open ? "" : " taskbook-day-off"),
                                tick: { on: row.open, onChange: (on: boolean) => setHoliday(name, { open: on }), ariaLabel: name + " open" },
                                control: (
                                    <span className="taskbook-holiday-hours">
                                        <span className="taskbook-holiday-date">{dayWords(date)}</span>
                                        {row.open && <TimeSpan what={name} from={row.from || hours.from} to={row.to || hours.to} onChange={(patch) => setHoliday(name, patch)} />}
                                    </span>
                                )
                            };
                        })} />
                    </BusinessGroup>
                </div>
                </>}
                </div>
                <Line className="taskbook-opening-rule" />
                {/* (The Special Days under their own title, apart from the Public Holidays: a day of the founder's own, such as Christmas Eve; owner, 2026-12-21: "If christmas eve is not
                    holiday, why is it there?".) */}
                <BusinessGroup title="Special Days">
                {hours.special.map(row => {
                    const name = row.name.trim() || "Special day";
                    // (A Special Day is ONE row, as a public holiday is: its tick in front (open that day; unticked, closed, no "Closed" word: owner, 2026-12-21:
                    // "Closed - no point!"), its name typed in the label's column, its date, and, ticked, its From and To with no second label ("No need to repeat the
                    // same information"); its x at the row's end.)
                    return (
                        <div className={"taskbook-special-row" + (row.closed ? " taskbook-day-off" : "")} key={row.id} data-special={row.id}>
                            <span className="taskbook-special-name">
                                <TickBox aria-label={name + " open"} checked={!row.closed} onChange={(event) => setSpecial(row.id, { closed: !event.target.checked })} />
                                <CardNameInput ariaLabel={name + " name"} placeholder="e.g. Christmas Eve" value={row.name} onChange={(next) => setSpecial(row.id, { name: next })} />
                            </span>
                            <span className="taskbook-holiday-hours">
                                <DateCellInput ariaLabel={name + " date"} value={row.date} onChange={(date) => setSpecial(row.id, { date })} />
                                {!row.closed && <TimeSpan what={name} from={row.from || hours.from} to={row.to || hours.to} onChange={(patch) => setSpecial(row.id, patch)} />}
                            </span>
                            <BusinessRemove cell what={name} onRemove={() => onChange({ ...hours, special: hours.special.filter(entry => entry.id !== row.id) })} />
                        </div>
                    );
                })}
                <BusinessAddButton label="Special Day" disabled={hours.special.length >= 50} onAdd={addSpecial} />
                </BusinessGroup>
                {sessions}
            </div>}
        </div>
    );
}

/**
 * THE SESSIONS, under the Opening Hours in their card (the Taskbook; owner, 2026-12-18 09:59 UTC+2: "Do not forget that there are workshops every Saturday"): each Offering sold as sessions, its day
 * in the week and, with two people or more, By Turn (one of them a week takes the whole session, in the Delivery card's order). A session starts at the day's
 * opening and takes the hours of its Delivery card.
 */
export function SessionsParts({ sessions, plan, onChange }: { sessions: readonly TaskbookSession[]; plan: readonly PlannedDay[]; onChange: (offeringId: string, placement: SessionPlacementValue) => void }) {
    if (!sessions.length) {
        return null;
    }
    const DAY_NONE = "Not placed";
    return (
        <div className="taskbook-rows taskbook-sessions" data-anchor="sessions">
                <FoldHead folds={false} open label="Sessions" name="Sessions" count={sessions.length} onToggle={() => undefined} />
                <CardBody parts={[...sessions.flatMap((session, index) => {
                    const next = plan.find(day => day.activityId === session.id && !day.skipped);
                    const people = Object.keys(session.hours).length;
                    return [
                        ...(index > 0 ? [{ line: true as const }] : []),
                        { field: session.name, side: true, by: "business" as const, control: (
                            <OptionPicker label={session.name + " day"} hug keepWidth options={[DAY_NONE, ...WEEKDAYS.map(day => day.label)]} value={WEEKDAYS.find(day => day.id === session.placement.day)?.label ?? DAY_NONE} onChange={(label) => onChange(session.id, { ...session.placement, day: WEEKDAYS.find(day => day.label === label)?.id ?? "" })} />
                        ) },
                        ...(people > 1 ? [{ shared: (
                            <TickField key={session.id + ":turn"} className="taskbook-turn" checked={session.placement.byTurn} onChange={(event) => onChange(session.id, { ...session.placement, byTurn: event.target.checked })}>
                                <span>By Turn</span>
                            </TickField>
                        ) }] : []),
                        ...(next ? [{ shared: <p className="business-capability-total" key={session.id + ":next"}>{"Next: " + dayWords(next.date) + ", " + next.start + " to " + next.end}</p> }] : [])
                    ];
                })]} />
        </div>
    );
}
