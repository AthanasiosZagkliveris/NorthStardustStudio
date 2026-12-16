import CardBody from "./CardBody.tsx";
import MilestoneRows, { MilestoneValues } from "./MilestoneRows.tsx";
import OptionPicker from "../fields/OptionPicker.tsx";
import DateCellInput from "../fields/DateCellInput.tsx";
import SourceNote from "../fields/SourceNote.tsx";
import { BusinessAddButton } from "./BusinessCardFields.tsx";
import { randomId } from "../../../framework/engine/answers/Readers.ts";
import { DATE_AWAY_KINDS, holidayDaysLine, publicHolidaysInsideLeave, type DateAwayKind, type DateAwayValue } from "../../../framework/engine/capability/datesAway.ts";
import { holidayPlaceOfOrganisation, holidayWeekdays } from "../../../framework/engine/legal/PublicHolidays.ts";

/** The "i" of Dates Away (Questions 19 s4.17). */
const DATES_AWAY_INFO = [
    "The days they are away, with what for. A Holiday comes out of their Weeks Off on its own dates; the rest of the Weeks Off spread over the year.",
    "Sick, Parental, Training and Other days stand on the Calendar only."
];

/**
 * DATES AWAY ON A PERSON'S CARD (the merged time plan, holidays 4; Questions 19 s4.17): a Founder's, a Staff card's and an Admin Team card's days away, one
 * part. Drawn on the Payment Plan's milestone rows (`MilestoneRows`; Layout rules, "Milestones"): the order number and the Kind's dropdown with the "+" or
 * the x (every row's, so the list can be emptied), then the From and To on the plan's last two columns, each taking today when it appears, as every date
 * field; "+ Add Dates Away" under them, alone with none yet, as a Revenue Stream's "+ Add Price Option". Under the rows, one muted line: the year's holiday days dated and those spread over the year.
 */
export default function DatesAway({ what, rows, weeksOff, organisation, disabled, ownEdge = false, onChange }: {
    /** Whose ("Maya Patel"), for the cells' names. */
    what: string;
    rows: readonly DateAwayValue[] | undefined;
    weeksOff: string | undefined;
    /** The Legal Entity's organisation: its place's public holidays, and whether the Weeks Off hold them (GB). */
    organisation: { country: string; subdivision: string; addressLine1: string };
    disabled?: boolean;
    /** A card with no x of its own (a Founder's): the rows' x stands on the content's edge, not in an x column. */
    ownEdge?: boolean;
    onChange: (next: DateAwayValue[]) => void;
}) {
    const saved = rows ?? [];
    const blank = (): DateAwayValue => ({ id: randomId("away"), from: "", to: "", kind: "holiday" });
    const set = (id: string, patch: Partial<DateAwayValue>) => onChange(saved.map(row => row.id === id ? { ...row, ...patch } : row));
    // (The year of the first dated Holiday: the line counts that year's days.)
    const first = saved.filter(row => row.kind === "holiday" && row.from).map(row => row.from).sort()[0];
    const year = first ? Number(first.slice(0, 4)) : 0;
    const place = year ? holidayPlaceOfOrganisation(organisation) : null;
    const line = year ? holidayDaysLine(weeksOff, saved, year, place ? holidayWeekdays(place.lists, year + "-01-01", year + "-12-31") : [], publicHolidaysInsideLeave(organisation.country)) : null;
    const label = (id: DateAwayKind) => DATE_AWAY_KINDS.find(kind => kind.id === id)?.label ?? "Holiday";

    const add = <BusinessAddButton label="Dates Away" disabled={disabled || saved.length >= 20} onAdd={() => onChange([...saved, blank()])} />;
    if (saved.length === 0) {
        return add;
    }

    return (
        <div className={"business-dates-away" + (ownEdge ? " business-dates-away-own-edge" : "")}>
            <CardBody parts={[{ field: "Dates Away", info: DATES_AWAY_INFO, keyLabel: "dates-away", by: "business", control: null }]} />
            <MilestoneRows
                what={what}
                rows={saved.map(row => ({ ...row, title: label(row.kind) }))}
                noun="date away"
                placeholder=""
                disabled={disabled}
                onTitle={() => undefined}
                addBelow
                onAdd={() => onChange([...saved, blank()])}
                onRemove={(id) => onChange(saved.filter(row => row.id !== id))}
                head={(row, cellLabel) => (
                    <OptionPicker
                        label={cellLabel + " kind"}
                        placeholder="Select"
                        options={DATE_AWAY_KINDS.map(kind => kind.label)}
                        disabled={disabled}
                        value={label(row.kind)}
                        onChange={(next) => set(row.id, { kind: DATE_AWAY_KINDS.find(kind => kind.label === next)?.id ?? "holiday" })}
                    />
                )}
                values={(row, cellLabel) => (
                    <MilestoneValues dates key={row.id + ":dates"}>
                        <DateCellInput ariaLabel={cellLabel + " from"} disabled={disabled} value={row.from} onChange={(from) => set(row.id, { from })} />
                        <DateCellInput ariaLabel={cellLabel + " to"} disabled={disabled} value={row.to} min={row.from || undefined} onChange={(to) => set(row.id, { to })} />
                    </MilestoneValues>
                )}
            />
            {add}
            {line && <SourceNote className="business-founder-share">{line}</SourceNote>}
        </div>
    );
}
