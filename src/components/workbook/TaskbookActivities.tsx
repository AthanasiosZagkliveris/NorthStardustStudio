import { useNavigate } from "react-router-dom";

import CardFrame from "../controls/CardFrame.tsx";
import CardTitleRow from "../controls/CardTitleRow.tsx";
import TickCell from "../controls/TickCell.tsx";
import TickField from "../controls/TickField.tsx";
import { FILL_OFF } from "../controls/fillOff.ts";
import CardBody from "../interview/cards/CardBody.tsx";
import MilestoneRows, { MilestoneValues } from "../interview/cards/MilestoneRows.tsx";
import { BusinessAddButton } from "../interview/cards/BusinessCardFields.tsx";
import DateCellInput from "../interview/fields/DateCellInput.tsx";
import TextLink from "../interview/fields/TextLink.tsx";
import { openPlace } from "../interview/tiles/openPlace.ts";
import { activityRhythmText } from "../interview/editors/BusinessCapabilityModel.ts";
import { todayIsoDate } from "../../framework/engine/answers/AnswerProcess.ts";
import { newOpeningHours, newSpecialDay, WEEKDAYS, type OpeningHoursValue, type SpecialDayValue, type WeekdayId } from "../../framework/engine/capability/openingHours.ts";
import type { PlannedDay, TaskbookActivityPerson, TaskbookSession } from "../../services/TaskbookService.ts";
import type { CardPart } from "../interview/cards/CardBody.tsx";
import NumberCell from "../controls/NumberCell.tsx";
import OptionPicker from "../interview/fields/OptionPicker.tsx";
import { NUMBER_LIMITS, limitedNumberText } from "../controls/numberInput.ts";
import { keyDayOf, keyDayOptions, oneOffDates, QUARTER_MONTHS, weeklyDays, YEAR_MONTHS, type ActivityPlacementValue, type SessionPlacementValue } from "../../framework/engine/capability/activityPlacement.ts";
import { dayWords, hoursFigure, hoursText } from "../../framework/engine/capability/taskbookLog.ts";
import type { BusinessActivityValue } from "../../framework/engine/capability/types.ts";

const BUSINESS_SYSTEM = 3;

/** A time of day cell ("HH:MM"), the Notes' and the Calendar's time cell. */
function TimeCell({ value, ariaLabel, disabled, onChange }: { value: string; ariaLabel: string; disabled?: boolean; onChange: (time: string) => void }) {
    return <input type="time" {...FILL_OFF} className="interview-input tick-cell-time" aria-label={ariaLabel} disabled={disabled} value={value} onChange={(event) => onChange(event.target.value)} />;
}

/** A From and To, side by side. */
function TimeSpan({ what, from, to, onChange }: { what: string; from: string; to: string; onChange: (patch: { from?: string; to?: string }) => void }) {
    return (
        <span className="taskbook-times">
            <TimeCell ariaLabel={what + " from"} value={from} onChange={(next) => onChange({ from: next })} />
            <TimeCell ariaLabel={what + " to"} value={to} onChange={(next) => onChange({ to: next })} />
        </span>
    );
}

/**
 * THE OPENING HOURS (the Taskbook, T6; owner, 2026-12-18 09:59 UTC+2: "could be set as default and the change on the idividual day (as part of the operational
 * shedule or as special specific day)"): the Usual Hours for every open weekday, each weekday with its Open tick and its own From and To (the Usual Hours until
 * changed), Open on Public Holidays, then the Special Days (a date, its name, Closed or its own hours). Shown with Monday to Friday, 09:00 to 17:00, until the
 * first change saves them.
 */
export function OpeningHoursCard({ value, onChange }: { value: OpeningHoursValue | undefined; onChange: (next: OpeningHoursValue) => void }) {
    const hours = value ?? newOpeningHours();
    const setDay = (day: WeekdayId, patch: { open?: boolean; from?: string; to?: string }) => {
        const row = { ...hours.days[day], ...patch };
        // (A weekday's From or To that is the Usual Hours' is the Usual Hours': it follows them when they change.)
        onChange({ ...hours, days: { ...hours.days, [day]: { open: row.open, from: row.from === hours.from ? "" : row.from, to: row.to === hours.to ? "" : row.to } } });
    };
    const setSpecial = (id: string, patch: Partial<SpecialDayValue>) => onChange({ ...hours, special: hours.special.map(row => row.id === id ? { ...row, ...patch } : row) });
    const addSpecial = () => onChange({ ...hours, special: [...hours.special, newSpecialDay(todayIsoDate())] });

    return (
        <CardFrame className="taskbook-card taskbook-opening-hours" data-anchor="opening-hours">
            <CardTitleRow className="taskbook-card-title">
                <h3 className="taskbook-card-name">Opening Hours</h3>
            </CardTitleRow>
            <div className="taskbook-rows">
                <CardBody parts={[
                    { field: "Usual Hours", side: true, by: "business", control: <TimeSpan what="Usual Hours" from={hours.from} to={hours.to} onChange={(patch) => onChange({ ...hours, ...patch })} /> },
                    ...WEEKDAYS.map(day => {
                        const row = hours.days[day.id];
                        return {
                            field: day.label, side: true, by: "business" as const, control: (
                                <TickCell className="taskbook-open" label="Open" on={row.open} onTick={(open) => setDay(day.id, { open })}>
                                    <TimeSpan what={day.label} from={row.from || hours.from} to={row.to || hours.to} onChange={(patch) => setDay(day.id, patch)} />
                                </TickCell>
                            )
                        };
                    })
                ]} />
                <TickField className="taskbook-holidays" checked={hours.openOnHolidays} onChange={(event) => onChange({ ...hours, openOnHolidays: event.target.checked })}>
                    <span>Open on Public Holidays</span>
                </TickField>
                {hours.special.length > 0 && (
                    <div className="business-dates-away business-dates-away-own-edge taskbook-special-days">
                        <MilestoneRows
                            what="Opening Hours"
                            rows={hours.special.map(row => ({ ...row, title: row.name }))}
                            noun="special day"
                            placeholder="A special day, e.g. Christmas Eve"
                            maxRows={50}
                            onTitle={(id, name) => setSpecial(id, { name })}
                            addBelow
                            onAdd={addSpecial}
                            onRemove={(id) => onChange({ ...hours, special: hours.special.filter(row => row.id !== id) })}
                            values={(row, cellLabel) => (
                                <MilestoneValues dates key={row.id + ":day"}>
                                    <DateCellInput ariaLabel={cellLabel + " date"} value={row.date} onChange={(date) => setSpecial(row.id, { date })} />
                                    <TickCell className="taskbook-closed" label="Closed" on={row.closed} onTick={(closed) => setSpecial(row.id, { closed })}>{null}</TickCell>
                                </MilestoneValues>
                            )}
                        />
                        {hours.special.filter(row => !row.closed).map(row => (
                            <CardBody key={row.id + ":hours"} parts={[{ field: (row.name.trim() || "Special day") + " hours", side: true, by: "business", control: (
                                <TimeSpan what={row.name.trim() || "Special day"} from={row.from || hours.from} to={row.to || hours.to} onChange={(patch) => setSpecial(row.id, patch)} />
                            ) }]} />
                        ))}
                    </div>
                )}
                <BusinessAddButton label="Special Day" disabled={hours.special.length >= 50} onAdd={addSpecial} />
            </div>
        </CardFrame>
    );
}

/** Hours in words: "1 hour", "2.5 hours". */
function hoursWords(hours: number): string {
    const text = hoursFigure(hours);
    return text + (text === "1" ? " hour" : " hours");
}

/** An hours cell of the placing: a day's hours, up to 24, two decimals (0.42). */
function DayHoursCell({ ariaLabel, value, onChange }: { ariaLabel: string; value: string; onChange: (next: string) => void }) {
    return <NumberCell limits={NUMBER_LIMITS.hoursDay} className="taskbook-hours" aria-label={ariaLabel} placeholder="0" value={value} onChange={(event) => onChange(limitedNumberText(event.target.value, value, NUMBER_LIMITS.hoursDay))} />;
}

/**
 * WHERE AN ACTIVITY'S HOURS GO (the Taskbook, T8; activityPlacement.ts): a weekly routine's hours on each open weekday (spread evenly until placed), a key day
 * for a monthly, quarterly or annual one (with its month), a one-off's hours on each of its days (spread evenly over its open days until placed). A daily one
 * comes on every open day: nothing to place. Under it, what is placed against its hours, the next day it comes, and the days it skips in the year ahead.
 */
function placingParts(activity: BusinessActivityValue, person: TaskbookActivityPerson, openingHours: OpeningHoursValue | undefined, plan: readonly PlannedDay[], onPlace: (placement: ActivityPlacementValue) => void): CardPart[] {
    const name = activity.name.trim() || "Unnamed activity";
    const what = name + " for " + person.name;
    const hours = Number.parseFloat(activity.hours?.[person.id] ?? "") || 0;
    const placement = activity.placements?.[person.id] ?? {};
    const days = plan.filter(day => day.activityId === activity.id);
    const next = days.find(day => !day.skipped);
    const skipped = days.filter(day => day.skipped).reduce((sum, day) => sum + day.hours, 0);
    const lines: string[] = [];
    const parts: CardPart[] = [];
    const set = (patch: ActivityPlacementValue) => {
        const merged: ActivityPlacementValue = { ...placement, ...patch };
        (Object.keys(merged) as (keyof ActivityPlacementValue)[]).forEach(key => { if (merged[key] === undefined) delete merged[key]; });
        onPlace(merged);
    };
    if (activity.timing === "one-off") {
        const spread = oneOffDates(activity, hours, placement, { openingHours, holidays: new Set(days.filter(day => day.skipped === "holiday").map(day => day.date)) }, new Set());
        const dates = Object.keys(spread).sort();
        const typed = (date: string) => placement.dates ? placement.dates[date] ?? "" : hoursText(spread[date] ?? 0);
        parts.push(...dates.map(date => ({ field: dayWords(date), side: true, by: "business" as const, control: (
            <DayHoursCell ariaLabel={what + " hours on " + dayWords(date)} value={typed(date)} onChange={(value) => set({ dates: { ...Object.fromEntries(dates.map(day => [day, typed(day)])), [date]: value } })} />
        ) })));
        const placed = dates.reduce((sum, date) => sum + (Number.parseFloat(typed(date)) || 0), 0);
        if (!placement.dates) lines.push("Spread evenly over its open days until placed");
        else if (Math.abs(placed - hours) > 0.005) lines.push(hoursFigure(placed) + " of " + hoursWords(hours) + " placed");
    } else if (activity.frequency === "daily") {
        lines.push("Every open day, " + hoursWords(hours));
    } else if (activity.frequency === "weekly") {
        const each = weeklyDays(hours, placement, openingHours);
        const shown = WEEKDAYS.filter(day => (openingHours ? openingHours.days[day.id].open : day.id !== "sat" && day.id !== "sun") || placement.days?.[day.id]);
        const typed = (day: WeekdayId) => placement.days ? placement.days[day] ?? "" : each[day] ? hoursText(each[day]!) : "";
        parts.push({ field: "Hours each day", side: true, by: "business", control: (
            <span className="taskbook-days">
                {shown.map(day => (
                    <span className="taskbook-day" key={day.id}>
                        <span className="taskbook-day-name">{day.label.slice(0, 3)}</span>
                        <DayHoursCell ariaLabel={what + " hours on " + day.label} value={typed(day.id)} onChange={(value) => set({ days: { ...Object.fromEntries(shown.map(entry => [entry.id, typed(entry.id)])), [day.id]: value } })} />
                    </span>
                ))}
            </span>
        ) });
        const placed = Object.values(weeklyDays(hours, placement, openingHours)).reduce((sum, value) => sum + (value ?? 0), 0);
        if (!placement.days) lines.push("Spread evenly over the open days until placed");
        else if (Math.abs(placed - hours) > 0.005) lines.push(hoursFigure(placed) + " of " + hoursWords(hours) + " placed");
        const outside = WEEKDAYS.filter(day => placement.days?.[day.id] && openingHours && !openingHours.days[day.id].open).map(day => day.label);
        if (outside.length) lines.push("Outside opening hours: " + outside.join(", "));
    } else if (["monthly", "quarterly", "annually"].includes(activity.frequency)) {
        const options = keyDayOptions(openingHours);
        const { on, month } = keyDayOf(activity, placement);
        parts.push({ field: "On", side: true, by: "business", control: (
            <OptionPicker label={what + " key day"} fill="fit" options={options.map(option => option.label)} value={options.find(option => option.id === on)?.label ?? ""} onChange={(label) => set({ on: options.find(option => option.label === label)?.id })} />
        ) });
        const months = activity.frequency === "quarterly" ? QUARTER_MONTHS : activity.frequency === "annually" ? YEAR_MONTHS : null;
        if (months) {
            parts.push({ field: "Month", side: true, by: "business", control: (
                <OptionPicker label={what + " month"} fill="fit" options={months.map(option => option.label)} value={months.find(option => option.id === String(month))?.label ?? ""} onChange={(label) => set({ month: months.find(option => option.label === label)?.id })} />
            ) });
        }
    }
    if (next) {
        lines.push("Next: " + dayWords(next.date) + ", " + next.start + " to " + next.end);
    }
    if (skipped > 0) {
        lines.push("Skipped in the year ahead for leave or holidays: " + hoursWords(skipped));
    }
    return [...parts, ...lines.map((line, index) => ({ shared: <p className="business-capability-total" key={activity.id + ":line:" + index}>{line}</p> }))];
}

/**
 * A PERSON'S ACTIVITIES (the Taskbook, T7, T8 and T9; owner, 2026-12-18 09:39 UTC+2: "In the taskbook I need to able to see and select each activity with its
 * hours", "set them all the same hr, or each having its own"): their Usual Start, then each activity of theirs still running, its Frequency and their hours
 * (a link that opens the Activity card) and its own Start Time (the Usual Start where none is set), with its placing under it.
 */
export function PersonActivities({ organizationId, sectionNumber, person, openingHours, plan, onUsualStart, onStartTime, onPlace }: {
    organizationId: string;
    sectionNumber: number;
    person: TaskbookActivityPerson;
    openingHours: OpeningHoursValue | undefined;
    /** The person's days in the year ahead (TaskbookService, taskbookPlanDays). */
    plan: readonly PlannedDay[];
    onUsualStart: (time: string) => void;
    onStartTime: (activityId: string, time: string) => void;
    onPlace: (activityId: string, placement: ActivityPlacementValue) => void;
}) {
    const navigate = useNavigate();
    return (
        <CardBody parts={[
            { field: "Usual Start", side: true, by: "business", control: <TimeCell ariaLabel={person.name + " usual start"} value={person.usualStart} onChange={onUsualStart} /> },
            ...person.activities.flatMap(activity => [
                { line: true as const },
                {
                    field: activity.name.trim() || "Unnamed activity", side: true, by: "business" as const, control: (
                        <span className="taskbook-activity">
                            <TimeCell ariaLabel={(activity.name.trim() || "Unnamed activity") + " start time for " + person.name} value={activity.startTimes?.[person.id] || person.usualStart} onChange={(time) => onStartTime(activity.id, time === person.usualStart ? "" : time)} />
                            <TextLink
                                aria-label={"Open " + (activity.name.trim() || "Unnamed activity")}
                                onClick={() => openPlace(navigate, { kind: "card", organizationId, systemNumber: BUSINESS_SYSTEM, sectionNumber, card: activity.id })}
                            >
                                {activityRhythmText({ ...activity, performerIds: [person.id] }) || "No hours yet"}
                            </TextLink>
                        </span>
                    )
                },
                ...placingParts(activity, person, openingHours, plan, (placement) => onPlace(activity.id, placement))
            ])
        ]} />
    );
}

/**
 * THE SESSIONS (the Taskbook; owner, 2026-12-18 09:59 UTC+2: "Do not forget that there are workshops every Saturday"): each Offering sold as sessions, its day
 * in the week and, with two people or more, By Turn (one of them a week takes the whole session, in the Delivery card's order). A session starts at the day's
 * opening and takes the hours of its Delivery card.
 */
export function SessionsCard({ sessions, plan, onChange }: { sessions: readonly TaskbookSession[]; plan: readonly PlannedDay[]; onChange: (offeringId: string, placement: SessionPlacementValue) => void }) {
    if (!sessions.length) {
        return null;
    }
    const DAY_NONE = "Not placed";
    return (
        <CardFrame className="taskbook-card taskbook-sessions" data-anchor="sessions">
            <CardTitleRow className="taskbook-card-title">
                <h3 className="taskbook-card-name">Sessions</h3>
            </CardTitleRow>
            <div className="taskbook-rows">
                <CardBody parts={sessions.flatMap((session, index) => {
                    const next = plan.find(day => day.activityId === session.id && !day.skipped);
                    const people = Object.keys(session.hours).length;
                    return [
                        ...(index > 0 ? [{ line: true as const }] : []),
                        { field: session.name, side: true, by: "business" as const, control: (
                            <OptionPicker label={session.name + " day"} fill="fit" options={[DAY_NONE, ...WEEKDAYS.map(day => day.label)]} value={WEEKDAYS.find(day => day.id === session.placement.day)?.label ?? DAY_NONE} onChange={(label) => onChange(session.id, { ...session.placement, day: WEEKDAYS.find(day => day.label === label)?.id ?? "" })} />
                        ) },
                        ...(people > 1 ? [{ shared: (
                            <TickField key={session.id + ":turn"} className="taskbook-turn" checked={session.placement.byTurn} onChange={(event) => onChange(session.id, { ...session.placement, byTurn: event.target.checked })}>
                                <span>By Turn</span>
                            </TickField>
                        ) }] : []),
                        ...(next ? [{ shared: <p className="business-capability-total" key={session.id + ":next"}>{"Next: " + dayWords(next.date) + ", " + next.start + " to " + next.end}</p> }] : [])
                    ];
                })} />
            </div>
        </CardFrame>
    );
}
