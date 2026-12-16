/*
    BREAK EVEN WITH A FAIR PAY (Questions 20 s20; owner, 2026-12-13 21:23 UTC+2: "Break even with a fair pay" beside the planned break even).

    A founder may plan to take little or nothing at first. The planned break even counts the pay as typed; this one counts each founder paid at least the
    adult minimum wage for the hours their work takes that month (their activities and the delivery the expected sales need: founderMonths, Questions 19
    s4.19), from the month their pay starts (the plan's first month where none is set). What a founder's pay falls short
    of that is added to the month's costs: the top-up. The rates come from the figures register (LegalFigures.ts), dated to each month.
*/

import { founderMonthlySalary } from "../DemandCapacity.ts";
import { minimumWageRange } from "../legal/LegalFigures.ts";
import { type CostLine } from "./costs.ts";
import { MODEL_MONTHS, monthOrdinal } from "./period.ts";
import { type BusinessFounderValue, type StrategyMonthValue } from "../answers/AnswerUtils.ts";

/** The first day of a plan month (1 = the Plan Start's month), "YYYY-MM-01". */
function monthDay(start: StrategyMonthValue, month: number): string | null {
    const first = monthOrdinal(start);
    if (first === null) {
        return null;
    }
    const at = first + month - 1;
    return Math.floor(at / 12) + "-" + String((at % 12) + 1).padStart(2, "0") + "-01";
}

/** The plan month a date falls in (1 for one before the plan, or none). */
function monthOf(start: StrategyMonthValue, date: string): number {
    const first = monthOrdinal(start);
    const match = /^(\d{4})-(\d{2})/.exec(date);
    return first === null || !match ? 1 : Math.max(1, Number(match[1]) * 12 + Number(match[2]) - 1 - first + 1);
}

/**
 * The top-up a month: for each founder, what their pay a month falls short of the adult minimum wage for the hours their work takes that month
 * (`hoursByFounder`, a plan month each), from the month their pay starts. Their pay is the salary typed, or else the owner's minimum pay counted in Costs
 * (the line "owner-pay-<id>"), or nothing.
 */
export function fairPayTopUp(founders: readonly BusinessFounderValue[], hoursByFounder: Readonly<Record<string, readonly { total: number }[]>>, lines: readonly CostLine[], country: string, start: StrategyMonthValue, region?: string): number[] {
    const topUp = new Array<number>(MODEL_MONTHS).fill(0);
    founders.forEach(founder => {
        const months = hoursByFounder[founder.id] ?? [];
        if (!months.some(month => month.total > 0)) {
            return;
        }
        const ownerPay = lines.find(line => line.id === "owner-pay-" + founder.id);
        const paid = founderMonthlySalary(founder) ?? (ownerPay?.amount ?? 0);
        const from = monthOf(start, founder.startDate);
        for (let month = from; month <= MODEL_MONTHS; month++) {
            const day = monthDay(start, month);
            const rate = day ? minimumWageRange(country, day, region)?.adult ?? null : null;
            // (After the plan's months the hours are read no further: the plan's last month stands for them.)
            const hours = months[Math.min(month, months.length) - 1]?.total ?? 0;
            if (rate !== null && hours > 0) {
                topUp[month - 1] += Math.max(0, rate * hours - paid);
            }
        }
    });
    return topUp.map(amount => Math.round(amount * 100) / 100);
}
