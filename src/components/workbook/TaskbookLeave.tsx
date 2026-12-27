import { useState } from "react";

import { BusinessGroup, BusinessRemove } from "../interview/cards/BusinessCardFields.tsx";
import PeriodCell from "../interview/fields/PeriodCell.tsx";
import Line from "../interview/tiles/Line.tsx";
import OptionPicker from "../interview/fields/OptionPicker.tsx";
import { randomId } from "../../framework/engine/answers/Readers.ts";
import { DATE_AWAY_KINDS, type DateAwayKind, type DateAwayValue } from "../../framework/engine/capability/datesAway.ts";
import type { TaskbookLeave } from "../../services/TaskbookService.ts";
import InfoNote from "../interview/fields/InfoNote.tsx";

/** A count of days: "1 day", "4 days", "2.5 days". */
const daysText = (days: number) => (Math.round(days * 10) / 10) + (days === 1 ? " day" : " days");

/** A row's last day ("" where no date is typed yet). */
const lastDay = (row: DateAwayValue) => row.to || row.from;

/** Whether a row belongs to an earlier year than today's: the Log's, not the Plan's. */
export const earlierYear = (row: DateAwayValue, today: string) => lastDay(row) !== "" && lastDay(row) < today.slice(0, 4) + "-01-01";

/** The years the rows start in, each with its days, earliest first ("Total in 2026: 18 days"). */
export function yearTotals(rows: readonly DateAwayValue[], days: Readonly<Record<string, number>>): { year: string; days: number }[] {
    const totals = new Map<string, number>();
    for (const row of rows.filter(entry => entry.from)) {
        const year = row.from.slice(0, 4);
        totals.set(year, (totals.get(year) ?? 0) + (days[row.id] ?? 0));
    }
    return [...totals.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([year, total]) => ({ year, days: total }));
}

/**
 * ONE KIND OF LEAVE'S ROWS IN A YEAR, NUMBERED UNDER ITS NAME (owner, 2026-12-20: "All the holiday leaves should be numbered under the same category"; 2026-12-21:
 * "a new period calendar control ... similar to the booking apps ... Remove the + control next to each input, instead add a calendar control under the last row,
 * as a waiting"): a row is its number, its period (`PeriodCell`: the calendar button, the days in words), its working days and its x; under the last row a
 * waiting period cell books the next. A row already taken (its last day before today) is frozen: its button off, its words faint, no x.
 */
function KindRows({ who, kind, rows, days, today, year, frozenAll = false, notes = [], onAdd, onSet, onRemove }: {
    who: string;
    /** What this kind of leave means for a member of staff's pay, in the business's country: the "i" beside its name (Questions 19 s4.29). */
    notes?: TaskbookLeave["notes"][DateAwayKind];
    kind: DateAwayKind;
    rows: readonly DateAwayValue[];
    days: Readonly<Record<string, number>>;
    today: string;
    /** The year the rows are booked in: the waiting cell takes its days only. */
    year?: string;
    /** The Log's earlier years: every row read only. */
    frozenAll?: boolean;
    onAdd?: (from: string, to: string) => void;
    onSet?: (id: string, patch: Partial<DateAwayValue>) => void;
    onRemove?: (id: string) => void;
}) {
    const name = DATE_AWAY_KINDS.find(entry => entry.id === kind)?.label ?? "Holiday";
    const first = year ? (year + "-01-01" > today ? year + "-01-01" : today) : undefined;
    return (
        <div className="taskbook-leave-kind" data-kind={kind}>
            <p className="field-label business-foundation-label taskbook-leave-kind-name">
                {name}
                {notes && notes.length > 0 && <InfoNote label={name} points={notes.map(note => note.figure ?? (note.source ? { title: "Source", source: note.source } : note.text!))} />}
            </p>
            {rows.map((row, index) => {
                const label = who + " " + name + " " + (index + 1);
                const frozen = frozenAll || (lastDay(row) !== "" && lastDay(row) < today);
                return (
                    <div className="taskbook-leave-row" key={row.id} data-frozen={frozen ? "true" : undefined}>
                        <span className="business-capability-plan-order">{(index + 1) + "."}</span>
                        <PeriodCell ariaLabel={label} disabled={frozen} from={row.from} to={row.to} min={first} max={year ? year + "-12-31" : undefined} onChange={(from, to) => onSet?.(row.id, { from, to })} />
                        <span className="taskbook-leave-days">{row.from ? daysText(days[row.id] ?? 0) : ""}</span>
                        {!frozen ? <BusinessRemove cell what={label} onRemove={() => onRemove?.(row.id)} /> : <span aria-hidden="true" />}
                    </div>
                );
            })}
            {!frozenAll && onAdd && (
                <div className="taskbook-leave-row taskbook-leave-waiting">
                    <span aria-hidden="true" />
                    <PeriodCell ariaLabel={"Book " + name + " for " + who + (year ? " in " + year : "")} from="" to="" min={first} max={year ? year + "-12-31" : undefined} words="Book the days" onChange={onAdd} />
                </div>
            )}
        </div>
    );
}

/** The kinds a person can request (owner, 2026-12-21: "remove the Other option"; Sick is written in the Log or on the Calendar). */
const REQUESTED: readonly DateAwayKind[] = ["holiday", "parental", "training"];

/**
 * A PERSON'S LEAVE ON THE PLAN (the organisation planner, section 5; owner, 2026-12-20 and 2026-12-21: "The leave section, should present each year separetly,
 * showing the current and following one. Place a hairline under the teammember's name, and next to it the add leave. Rename it to Request Leave, and remove the
 * Other option. If all type of leave are already selected, then there hide the request leave button."): the name, **Request Leave** beside it (a kind not
 * listed yet) and a hairline; then this year and the next, each its kinds' rows (`KindRows`, a waiting cell under each), its total ("Total in 2026: 9 days")
 * and, for staff, the Holiday the law gives and what remains of it that year. Earlier years are the Log's (`EarlierLeave`); a row of a later year is kept
 * as it is, not shown.
 */
export default function TaskbookLeaveRows({ person, today, onChange }: {
    person: TaskbookLeave;
    today: string;
    /** Every row of the person, the rows not shown kept as they are. */
    onChange: (rows: DateAwayValue[]) => void;
}) {
    const [requested, setRequested] = useState<readonly DateAwayKind[]>([]);
    const years = [today.slice(0, 4), String(Number(today.slice(0, 4)) + 1)];
    const yearOf = (row: DateAwayValue) => (row.from || row.to || today).slice(0, 4);
    const kinds = DATE_AWAY_KINDS.filter(kind => requested.includes(kind.id) || person.leave.some(row => row.kind === kind.id && !earlierYear(row, today)));
    const addable = DATE_AWAY_KINDS.filter(kind => REQUESTED.includes(kind.id) && !kinds.some(entry => entry.id === kind.id));
    const totals = yearTotals(person.leave, person.days);
    return (
        <div className="taskbook-leave">
            <div className="taskbook-leave-head">
                <p className="taskbook-person-name">{person.name}</p>
                {addable.length > 0 && (
                    <OptionPicker label={"Request Leave for " + person.name} hug keepWidth placeholder="Request Leave" options={addable.map(kind => kind.label)} value=""
                        onChange={(label) => { const kind = addable.find(entry => entry.label === label); if (kind) setRequested(current => [...current, kind.id]); }} />
                )}
            </div>
            <Line className="taskbook-leave-rule" />
            {years.map((year, at) => {
                const holiday = person.leave.filter(row => row.kind === "holiday" && yearOf(row) === year).reduce((sum, row) => sum + (person.days[row.id] ?? 0), 0);
                return (
                    <div className="taskbook-leave-year" key={year} data-year={year}>
                        {/* (A line between the years; owner, 2026-12-21: "Place dividing lines between the years".) */}
                        {at > 0 && <Line className="taskbook-leave-rule" />}
                        <BusinessGroup title={year}>
                        {kinds.map(kind => (
                            <KindRows
                                key={kind.id}
                                who={person.name}
                                kind={kind.id}
                                year={year}
                                rows={person.leave.filter(row => row.kind === kind.id && yearOf(row) === year).sort((a, b) => a.from.localeCompare(b.from))}
                                days={person.days}
                                today={today}
                                notes={person.notes[kind.id]}
                                onAdd={(from, to) => onChange([...person.leave, { id: randomId("away"), from, to, kind: kind.id }])}
                                onSet={(id, patch) => onChange(person.leave.map(row => row.id === id ? { ...row, ...patch } : row))}
                                onRemove={(id) => onChange(person.leave.filter(row => row.id !== id))}
                            />
                        ))}
                        <p className="business-capability-total">{"Total in " + year + ": " + daysText(totals.find(entry => entry.year === year)?.days ?? 0)}</p>
                        {person.allowance && <p className="business-capability-total">{"Holiday by law: " + daysText(person.allowance.days) + " a year. Remaining in " + year + ": " + daysText(Math.max(0, person.allowance.days - holiday))}</p>}
                        </BusinessGroup>
                    </div>
                );
            })}
        </div>
    );
}

/**
 * A PERSON'S LEAVE OF EARLIER YEARS, IN THE LOG (owner, 2026-12-20: "Holidays from previous years should not be here, but in the log page"): read only, by kind,
 * numbered, each row's days, and each year's total.
 */
export function EarlierLeave({ person, today }: { person: TaskbookLeave; today: string }) {
    const rows = person.leave.filter(row => earlierYear(row, today));
    if (!rows.length) {
        return null;
    }
    return (
        <div className="taskbook-leave">
            <p className="taskbook-person-name">Leave in earlier years</p>
            {DATE_AWAY_KINDS.filter(kind => rows.some(row => row.kind === kind.id)).map(kind => (
                <KindRows key={kind.id} who={person.name} kind={kind.id} rows={rows.filter(row => row.kind === kind.id)} days={person.days} today={today} frozenAll />
            ))}
            {yearTotals(rows, person.days).map(entry => <p className="business-capability-total" key={entry.year}>{"Total in " + entry.year + ": " + daysText(entry.days)}</p>)}
        </div>
    );
}
