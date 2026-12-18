import type { ReactNode } from "react";
import TextField from "../../controls/TextField.tsx";
import AddButton from "../../controls/AddButton.tsx";
import { BusinessRemove } from "./BusinessCardFields.tsx";

/**
 * MILESTONES, ONE LAYOUT (owner, 2026-12-09: "milestones have already a layout at the payment plan field, and that one should be used"): a Payment Plan's
 * Milestones and a Funding Source's are drawn by this one part. Each milestone is two rows on the plan's columns (08-card-costs-and-payment-plans.css,
 * "PAYMENT PLAN ROWS"): its order number and its name, with the "+" (the first) or the x (any other) in the card's x column; then, under the name, its values
 * -- an amount, a percent where the plan has one, and a date -- in the Instalments' columns (`MilestoneValues`). A name is a growing text cell of two rows at most, as a card's
 * name (`TextField`, `card-name-input`): a long one wraps onto a second row rather than being cut (Design 2 s16, rule 5; owner, 2026-12-18: a task's name was cut on a phone).
 */
export interface Milestone {
    id: string;
    title: string;
}

export default function MilestoneRows<Row extends Milestone>({ what, rows, placeholder, disabled, maxRows = 20, noun = "milestone", onTitle, onAdd, onRemove, values, head, addBelow = false }: {
    /** Whose milestones, for the cells' names ("Website build", "Hackney Growth Grant"). */
    what: string;
    rows: readonly Row[];
    placeholder: string;
    disabled?: boolean;
    maxRows?: number;
    /** What one row is, in its cells' names and its "+": "milestone", or "price option" (a Revenue stream's price options). */
    noun?: string;
    onTitle: (id: string, title: string) => void;
    onAdd: () => void;
    onRemove: (id: string) => void;
    /** A milestone's second row: `MilestoneValues` holding its cells. */
    values: (row: Row, label: string, position: number) => ReactNode;
    /** The cell in the name's place where a row is chosen, not typed (a Dates Away row's kind, its dropdown): the title box otherwise. */
    head?: (row: Row, label: string) => ReactNode;
    /** Every row with its x, the "+" under the rows the caller's (a list that can be emptied, Dates Away): the first row's "+" otherwise. */
    addBelow?: boolean;
}) {
    return (
        <>
            {rows.flatMap((row, at) => {
                const label = what + " " + noun + " " + (at + 1);
                return [
                    <div className="business-capability-plan-row business-capability-plan-stage business-capability-plan-row-numbered" key={row.id + ":stage"}>
                        <span className="business-capability-plan-order">{(at + 1) + "."}</span>
                        {head ? head(row, label) : (
                            <TextField
                                className="interview-input card-name-input"
                                ariaLabel={label + " title"}
                                placeholder={placeholder}
                                disabled={disabled}
                                value={row.title}
                                list={false}
                                maxLines={2}
                                onChange={(title) => onTitle(row.id, title.replace(/\r?\n/g, " ").slice(0, 80))}
                                onKeyDown={(event) => {
                                    if (event.key === "Enter") {
                                        event.preventDefault();
                                    }
                                }}
                            />
                        )}
                        {at === 0 && !addBelow
                            ? (
                                <AddButton shape="box" small
                                    aria-label={"Add " + noun + " to " + what}
                                    title={"Add " + noun}
                                    disabled={disabled || rows.length >= maxRows}
                                    onClick={onAdd}
                                />
                            )
                            : (
                                <BusinessRemove
                                    cell
                                    what={label}
                                    disabled={disabled}
                                    onRemove={() => onRemove(row.id)}
                                />
                            )}
                    </div>,
                    values(row, label, at)
                ];
            })}
        </>
    );
}

/**
 * A milestone's values on the plan's columns, under its name: the amount, the percent's column (empty where there is no percent) and the date. `dates`: two
 * dates on the last two columns, From and To (a Dates Away row), each the Date step.
 */
export function MilestoneValues({ children, dates = false }: { children: ReactNode; dates?: boolean }) {
    return (
        <div className={"business-capability-plan-row business-capability-plan-row-numbered" + (dates ? " business-capability-plan-row-dates" : "")}>
            <span aria-hidden="true" />
            {children}
        </div>
    );
}
