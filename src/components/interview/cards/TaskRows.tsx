import MilestoneRows, { MilestoneValues } from "./MilestoneRows.tsx";
import DateCellInput from "../fields/DateCellInput.tsx";
import TickCell from "../../controls/TickCell.tsx";
import { BusinessAddButton } from "./BusinessCardFields.tsx";
import { newTask, tasksByDue, type TaskValue } from "../../../framework/engine/capability/tasks.ts";
import { todayIsoDate } from "../../../framework/engine/answers/AnswerProcess.ts";

/**
 * A PERSON'S TASKS, IN THE TASKBOOK (T3; owner, 2026-12-17 09:50 UTC+2, "Proposal go"; Workbook spec, "The section: Taskbook"): the Leave's own rows
 * (`MilestoneRows`, as `DatesAway`): the order number, the task in the name cell and its x; under it its **Due** day on the plan's date column and its **Done**
 * tick beside it; "+ Add Task" under the rows, alone with none yet. Ordered by Due (layout rules s15). A row ticked Done stays, so the funnel can show it.
 */
export default function TaskRows({ what, rows, shown, disabled, onChange }: {
    /** Whose ("Maya Patel"), for the cells' names. */
    what: string;
    rows: readonly TaskValue[] | undefined;
    /** Which rows the funnel shows (all where not given). */
    shown?: (task: TaskValue) => boolean;
    disabled?: boolean;
    onChange: (next: TaskValue[]) => void;
}) {
    const saved = rows ?? [];
    const set = (id: string, patch: Partial<TaskValue>) => onChange(saved.map(row => row.id === id ? { ...row, ...patch } : row));
    const listed = tasksByDue(saved).filter(row => !shown || shown(row));

    const add = <BusinessAddButton label="Task" disabled={disabled || saved.length >= 100} onAdd={() => onChange([...saved, newTask(todayIsoDate())])} />;

    return (
        <div className="business-dates-away business-dates-away-own-edge taskbook-tasks">
            <MilestoneRows
                what={what}
                rows={listed.map(row => ({ ...row, title: row.name }))}
                noun="task"
                placeholder="A task, e.g. Renew the van insurance"
                maxRows={100}
                disabled={disabled}
                onTitle={(id, name) => set(id, { name })}
                addBelow
                onAdd={() => onChange([...saved, newTask(todayIsoDate())])}
                onRemove={(id) => onChange(saved.filter(row => row.id !== id))}
                values={(row, cellLabel) => (
                    <MilestoneValues dates key={row.id + ":due"}>
                        <DateCellInput ariaLabel={cellLabel + " due"} disabled={disabled} value={row.due} onChange={(due) => set(row.id, { due })} />
                        <TickCell className="taskbook-done" label="Done" on={row.done} onTick={(done) => set(row.id, { done })}>{null}</TickCell>
                    </MilestoneValues>
                )}
            />
            {add}
        </div>
    );
}
