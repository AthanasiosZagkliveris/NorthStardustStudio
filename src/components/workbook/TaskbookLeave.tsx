import AddButton from "../controls/AddButton.tsx";
import { BusinessRemove } from "../interview/cards/BusinessCardFields.tsx";
import DateCellInput from "../interview/fields/DateCellInput.tsx";
import OptionPicker from "../interview/fields/OptionPicker.tsx";
import { randomId } from "../../framework/engine/answers/Readers.ts";
import { DATE_AWAY_KINDS, type DateAwayKind, type DateAwayValue } from "../../framework/engine/capability/datesAway.ts";
import type { TaskbookLeave } from "../../services/TaskbookService.ts";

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
 * ONE KIND OF LEAVE'S ROWS, NUMBERED UNDER ITS NAME (owner, 2026-12-20: "All the holiday leaves should be numbered under the same category, no need to repeat
 * every time the type of leave. Place a + and x buttons next to the relative rows. Also, next to the dates should exist the sum of that leave"): a row is its
 * number, From, To, its working days, then the "+" (a row of the same kind under it) and the x. A row already taken (its last day before today) is frozen:
 * its cells disabled and greyed, its x gone (it is the Log's record of what happened).
 */
function KindRows({ who, kind, rows, days, today, frozenAll = false, onAdd, onSet, onRemove }: {
    who: string;
    kind: DateAwayKind;
    rows: readonly DateAwayValue[];
    days: Readonly<Record<string, number>>;
    today: string;
    /** The Log's earlier years: every row read only. */
    frozenAll?: boolean;
    onAdd?: (afterId: string) => void;
    onSet?: (id: string, patch: Partial<DateAwayValue>) => void;
    onRemove?: (id: string) => void;
}) {
    const name = DATE_AWAY_KINDS.find(entry => entry.id === kind)?.label ?? "Holiday";
    return (
        <div className="taskbook-leave-kind" data-kind={kind}>
            <p className="taskbook-leave-kind-name">{name}</p>
            {rows.map((row, index) => {
                const label = who + " " + name + " " + (index + 1);
                const frozen = frozenAll || (lastDay(row) !== "" && lastDay(row) < today);
                return (
                    <div className="taskbook-leave-row" key={row.id} data-frozen={frozen ? "true" : undefined}>
                        <span className="business-capability-plan-order">{(index + 1) + "."}</span>
                        <DateCellInput ariaLabel={label + " from"} disabled={frozen} value={row.from} onChange={(from) => onSet?.(row.id, { from })} />
                        <DateCellInput ariaLabel={label + " to"} disabled={frozen} value={row.to} min={row.from || undefined} onChange={(to) => onSet?.(row.id, { to })} />
                        <span className="taskbook-leave-days">{row.from ? daysText(days[row.id] ?? 0) : ""}</span>
                        {!frozenAll && <AddButton shape="box" small className="taskbook-leave-add" aria-label={"Add " + name + " for " + who + " under row " + (index + 1)} title={"Add " + name} onClick={() => onAdd?.(row.id)} />}
                        {!frozen && <BusinessRemove cell what={label} onRemove={() => onRemove?.(row.id)} />}
                    </div>
                );
            })}
        </div>
    );
}

/**
 * A PERSON'S LEAVE ON THE PLAN (the organisation planner, section 5; owner, 2026-12-20): this year's and later rows, by kind (Holiday, Parental, Training,
 * Other; a Sick row kept from before stays under Sick), each kind's rows numbered under its name; then the days a year ("Total in 2026: 18 days") and, for a
 * member of staff, the Holiday the law gives and what remains. Earlier years' rows are the Log's (`EarlierLeave`). "Add leave" opens a kind not listed yet.
 */
export default function TaskbookLeaveRows({ person, today, onChange }: {
    person: TaskbookLeave;
    today: string;
    /** Every row of the person, the earlier years' kept as they are. */
    onChange: (rows: DateAwayValue[]) => void;
}) {
    const year = today.slice(0, 4);
    const earlier = person.leave.filter(row => earlierYear(row, today));
    const shown = person.leave.filter(row => !earlierYear(row, today));
    const write = (rows: DateAwayValue[]) => onChange([...earlier, ...rows]);
    const blank = (kind: DateAwayKind): DateAwayValue => ({ id: randomId("away"), from: "", to: "", kind });
    const kinds = DATE_AWAY_KINDS.filter(kind => shown.some(row => row.kind === kind.id));
    const addable = DATE_AWAY_KINDS.filter(kind => kind.id !== "sick" && !kinds.some(entry => entry.id === kind.id));
    const totals = yearTotals(shown, person.days);
    const thisYear = totals.find(entry => entry.year === year)?.days ?? 0;
    return (
        <div className="taskbook-leave">
            {kinds.map(kind => (
                <KindRows
                    key={kind.id}
                    who={person.name}
                    kind={kind.id}
                    rows={shown.filter(row => row.kind === kind.id)}
                    days={person.days}
                    today={today}
                    onAdd={(afterId) => {
                        const at = shown.findIndex(row => row.id === afterId);
                        write([...shown.slice(0, at + 1), blank(kind.id), ...shown.slice(at + 1)]);
                    }}
                    onSet={(id, patch) => write(shown.map(row => row.id === id ? { ...row, ...patch } : row))}
                    onRemove={(id) => write(shown.filter(row => row.id !== id))}
                />
            ))}
            {addable.length > 0 && (
                <OptionPicker label={"Add leave for " + person.name} hug keepWidth placeholder="Add leave" options={addable.map(kind => kind.label)} value=""
                    onChange={(label) => { const kind = addable.find(entry => entry.label === label); if (kind) write([...shown, blank(kind.id)]); }} />
            )}
            {(shown.length > 0 || person.allowance) && <p className="business-capability-total">{"Total in " + year + ": " + daysText(thisYear)}</p>}
            {totals.filter(entry => entry.year > year).map(entry => <p className="business-capability-total" key={entry.year}>{"Total in " + entry.year + ": " + daysText(entry.days)}</p>)}
            {person.allowance && <p className="business-capability-total">{"Holiday by law: " + daysText(person.allowance.days) + " a year. Remaining in " + year + ": " + daysText(Math.max(0, person.allowance.days - person.allowance.used))}</p>}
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
