import type { ReactNode } from "react";
import TextBox from "../../controls/TextBox.tsx";
import AddButton from "../../controls/AddButton.tsx";
import { BusinessRemove } from "./BusinessCardFields.tsx";

/**
 * MILESTONES, ONE LAYOUT (owner, 2026-12-09: "milestones have already a layout at the payment plan field, and that one should be used"): a Payment Plan's
 * Milestones and a Funding Source's are drawn by this one part. Each milestone is two rows on the plan's columns (08-card-costs-and-payment-plans.css,
 * "PAYMENT PLAN ROWS"): its order number and its name, with the "+" (the first) or the x (any other) in the card's x column; then, under the name, its values
 * -- an amount, a percent where the plan has one, and a date -- in the Instalments' columns (`MilestoneValues`).
 */
export interface Milestone {
    id: string;
    title: string;
}

export default function MilestoneRows<Row extends Milestone>({ what, rows, placeholder, disabled, maxRows = 20, noun = "milestone", onTitle, onAdd, onRemove, values }: {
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
}) {
    return (
        <>
            {rows.flatMap((row, at) => {
                const label = what + " " + noun + " " + (at + 1);
                return [
                    <div className="business-capability-plan-row business-capability-plan-stage business-capability-plan-row-numbered" key={row.id + ":stage"}>
                        <span className="business-capability-plan-order">{(at + 1) + "."}</span>
                        <TextBox
                            className="interview-input"
                            aria-label={label + " title"}
                            placeholder={placeholder}
                            disabled={disabled}
                            value={row.title}
                            onChange={(event) => onTitle(row.id, event.target.value.slice(0, 80))}
                        />
                        {at === 0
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

/** A milestone's values on the plan's columns, under its name: the amount, the percent's column (empty where there is no percent) and the date. */
export function MilestoneValues({ children }: { children: ReactNode }) {
    return (
        <div className="business-capability-plan-row business-capability-plan-row-numbered">
            <span aria-hidden="true" />
            {children}
        </div>
    );
}
