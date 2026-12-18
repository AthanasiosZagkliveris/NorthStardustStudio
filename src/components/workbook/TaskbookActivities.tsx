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
import type { TaskbookActivityPerson } from "../../services/TaskbookService.ts";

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

/**
 * A PERSON'S ACTIVITIES (the Taskbook, T7 and T9; owner, 2026-12-18 09:39 UTC+2: "In the taskbook I need to able to see and select each activity with its
 * hours", "set them all the same hr, or each having its own"): their Usual Start, then each activity of theirs still running, its Frequency and their hours
 * (a link that opens the Activity card) and its own Start Time (the Usual Start where none is set).
 */
export function PersonActivities({ organizationId, sectionNumber, person, onUsualStart, onStartTime }: {
    organizationId: string;
    sectionNumber: number;
    person: TaskbookActivityPerson;
    onUsualStart: (time: string) => void;
    onStartTime: (activityId: string, time: string) => void;
}) {
    const navigate = useNavigate();
    return (
        <CardBody parts={[
            { field: "Usual Start", side: true, by: "business", control: <TimeCell ariaLabel={person.name + " usual start"} value={person.usualStart} onChange={onUsualStart} /> },
            ...person.activities.map(activity => ({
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
            }))
        ]} />
    );
}
