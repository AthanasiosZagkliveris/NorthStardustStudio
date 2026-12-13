import NumberCell from "../../controls/NumberCell.tsx";
import { NUMBER_LIMITS, limitedNumberText } from "../fields/numberInput.ts";

/**
 * THE PAYMENT PLAN'S PARTS, SHARED (owner, 2026-12-11 10:19 UTC+2: "so, you can built it, similarly to the payment plan"; Research 24 s8): a cost's Payment Plan
 * and a funding source's schedule draw their count, their percent cells and their Total with these, on the plan's columns (Design 2 s11, "The payment plan";
 * 08-card-costs-and-payment-plans.css, "PAYMENT PLAN ROWS"). A payment row is `.business-capability-plan-row`: [amount] [percent] [date or month].
 */

/** The Instalments' number (two digits, 1 to 99), beside the type, over the percents: a number makes that many rows; the arrows and the wheel count. */
export function PlanCount({ what, value, disabled, onCount }: {
    what: string;
    value: string;
    disabled?: boolean;
    onCount: (count: string) => void;
}) {
    const step = (by: number) => onCount(String(Math.min(99, Math.max(1, (Number(value) || 0) + by))));
    return (
        <NumberCell
            limits={{ max: 99, decimals: 0 }}
            className="business-capability-plan-count business-capability-years"
            aria-label={what + " number of instalments"}
            title="Number of instalments, from 1 to 99"
            placeholder="No."
            disabled={disabled}
            value={value}
            onChange={(event) => onCount(event.target.value.replace(/\D/g, "").slice(0, 2))}
            onKeyDown={(event) => {
                if (event.key === "ArrowUp" || event.key === "ArrowDown") {
                    event.preventDefault();
                    step(event.key === "ArrowUp" ? 1 : -1);
                }
            }}
            onWheel={(event) => {
                // (The wheel too, while the box has the cursor.)
                if (document.activeElement === event.currentTarget && event.deltaY !== 0) {
                    step(event.deltaY < 0 ? 1 : -1);
                }
            }}
        />
    );
}

/** A payment's percent: the XS cell, its "%" sign inside it after the figure, under the Instalments' number. */
export function PlanPercentCell({ label, value, disabled, readOnly, onPercent, onBlur }: {
    label: string;
    value: string;
    disabled?: boolean;
    readOnly?: boolean;
    onPercent: (percent: string) => void;
    onBlur?: () => void;
}) {
    return (
        <span className="business-capability-plan-percent-cell">
            <NumberCell
                limits={NUMBER_LIMITS.percent}
                className="business-capability-plan-percent business-capability-years"
                aria-label={label + " percent"}
                placeholder="0"
                disabled={disabled}
                readOnly={readOnly}
                value={value}
                onChange={(event) => onPercent(limitedNumberText(event.target.value, value, NUMBER_LIMITS.percent))}
                onBlur={onBlur}
            />
            <span className="business-capability-plan-percent-sign" aria-hidden="true">%</span>
        </span>
    );
}

/**
 * THE TOTAL ON THE PLAN'S COLUMNS (owner, 2026-12-09 18:35 UTC+2: "at the total the number 100 should be under the % column"): "Total" in the amount's column,
 * its figure where a percent's figure stands, its sign where theirs is; the alarm's colour while the payments do not make 100% (no message: owner, 2026-12-10).
 * Walk row "plan-total-under-percent".
 */
export function PlanTotalRow({ sum, numbered }: { sum: number; numbered: boolean }) {
    return (
        <div className={"business-capability-plan-row business-capability-plan-total-row" + (numbered ? " business-capability-plan-row-numbered" : "") + (sum === 100 ? "" : " business-capability-alarm")}>
            {numbered && <span aria-hidden="true" />}
            <span className="business-capability-plan-total-label">Total</span>
            <span className="business-capability-plan-percent-cell business-capability-plan-total-figure">
                <span className="business-capability-plan-total-value">{Number.isInteger(sum) ? sum : sum.toFixed(2)}</span>
                <span className="business-capability-plan-percent-sign">%</span>
            </span>
        </div>
    );
}
