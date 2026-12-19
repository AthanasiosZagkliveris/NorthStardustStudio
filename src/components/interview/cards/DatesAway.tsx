import MilestoneRows, { MilestoneValues } from "./MilestoneRows.tsx";
import OptionPicker from "../fields/OptionPicker.tsx";
import DateCellInput from "../fields/DateCellInput.tsx";
import { BusinessAddButton } from "./BusinessCardFields.tsx";
import { randomId } from "../../../framework/engine/answers/Readers.ts";
import { DATE_AWAY_KINDS, type DateAwayKind, type DateAwayValue } from "../../../framework/engine/capability/datesAway.ts";

/**
 * A PERSON'S LEAVE, IN THE TASKBOOK (the merged time plan, holidays 4; Questions 19 s4.17; moved off the Founder and Staff cards into the Workbook's Taskbook,
 * owner 2026-12-17: "No need to have the holidays in the founders card", T2): one part. Drawn on the Payment Plan's milestone rows (`MilestoneRows`; Layout
 * rules, "Milestones"): the order number and the Kind's dropdown with the x (every row's, so the list can be emptied), then the From and To on the plan's last
 * two columns, each taking today when it appears, as every date field; "+ Add Leave" under them, alone with none yet. Information only (s4.21): no figure
 * reads them. The card that holds them has no x of its own, so a row's x stands on the content's edge.
 */
export default function DatesAway({ what, rows, disabled, planned = false, onChange }: {
    /** Whose ("Maya Patel"), for the cells' names. */
    what: string;
    rows: readonly DateAwayValue[] | undefined;
    disabled?: boolean;
    /** The planned kinds only (the organisation planner, section 5: "Planned kinds only"; sickness is recorded in the Log once it has happened): a saved Sick row keeps its kind. */
    planned?: boolean;
    onChange: (next: DateAwayValue[]) => void;
}) {
    const saved = rows ?? [];
    const blank = (): DateAwayValue => ({ id: randomId("away"), from: "", to: "", kind: "holiday" });
    const set = (id: string, patch: Partial<DateAwayValue>) => onChange(saved.map(row => row.id === id ? { ...row, ...patch } : row));
    const label = (id: DateAwayKind) => DATE_AWAY_KINDS.find(kind => kind.id === id)?.label ?? "Holiday";

    const add = <BusinessAddButton label="Leave" disabled={disabled || saved.length >= 20} onAdd={() => onChange([...saved, blank()])} />;
    if (saved.length === 0) {
        return add;
    }

    return (
        <div className="business-dates-away business-dates-away-own-edge">
            <MilestoneRows
                what={what}
                rows={saved.map(row => ({ ...row, title: label(row.kind) }))}
                noun="leave"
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
                        options={DATE_AWAY_KINDS.filter(kind => !planned || kind.id !== "sick" || row.kind === "sick").map(kind => kind.label)}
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
        </div>
    );
}
