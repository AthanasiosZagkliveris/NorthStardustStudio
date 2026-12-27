import { BUSINESS_PEOPLE_GROUP_IDS } from "../answers/AnswerUtils.ts";
import type { CalculatedResult } from "./CalculatedLines.ts";
import { costSchedule, type CostLine } from "./FinancialModel.ts";
import type { CashMonth } from "./position.ts";

/*
    THE MONEY CHECK (Questions 19 s4.31; plan "Staff cards", PR 4 S8): each Staff card's full cost a month -- its pay, its extra hours and overtime, and the
    employer's own costs on them -- set against break even and the cash, month by month, with the Staff cards and without them. Nothing is asked: the Costs
    tile says it under the largest expenses, and when the Staff cards move break even later or take the cash below zero, it names what lowers their cost.
*/

/** The card a cost line belongs to: a Staff card's extra hours and overtime are its own ("<card id>:overtime"). */
const cardOf = (line: CostLine) => line.id.split(":")[0];

/** The ids of the Staff cards among the cost lines (the Admin and Delivery Teams; the founders' pay is not a Staff card). */
export function staffCardIds(lines: readonly CostLine[]): Set<string> {
    return new Set(lines.filter(line => (BUSINESS_PEOPLE_GROUP_IDS as readonly string[]).includes(line.groupId ?? "") && !line.id.startsWith("salary-")).map(cardOf));
}

/** The cost lines with every Staff card taken out: the plan as it would be with no staff. */
export function withoutStaff(lines: readonly CostLine[]): CostLine[] {
    const staff = staffCardIds(lines);
    return lines.filter(line => !staff.has(cardOf(line)));
}

interface StaffCardCost {
    id: string;
    name: string;
    /** A month, averaged over the months it is paid: its pay with its extra hours, and the employer's own costs on it. */
    pay: number;
    employer: number;
    /** The first plan month it is paid in (1-based). */
    from: number;
}

interface StaffCheck {
    cards: StaffCardCost[];
    /** Break even, the first plan month (1-based), with the Staff cards and without them; null when not within the plan. */
    breakEven: number | null;
    breakEvenWithout: number | null;
    /** The lowest cash month with the Staff cards (1-based), and its balance. */
    lowest: { month: number; balance: number } | null;
    /** Whether the Staff cards move break even later, or the cash is below zero in a month a Staff card is paid. */
    short: boolean;
}

/**
 * The money check, from the plan's cost lines and calculated lines and the outlook with the Staff cards and without them (breakEven.ts' sustainability,
 * run twice by the caller). Null when the plan has no Staff card with pay.
 */
export function staffCheck(
    lines: readonly CostLine[],
    calculated: CalculatedResult,
    start: { month: string; year: string },
    planMonths: number,
    outlook: { breakEvenMonth: number | null; revenueTimeline: CashMonth[] },
    without: { breakEvenMonth: number | null }
): StaffCheck | null {
    const staff = staffCardIds(lines);
    const cards: StaffCardCost[] = [];
    for (const id of staff) {
        const own = lines.filter(line => line.counted && line.amount !== null && cardOf(line) === id);
        const pay = new Array<number>(planMonths).fill(0);
        own.forEach(line => costSchedule(line, start).slice(0, planMonths).forEach((amount, index) => { pay[index] += amount; }));
        const employer = new Array<number>(planMonths).fill(0);
        calculated.employerLines.filter(line => line.cardId === id).forEach(line => line.values.slice(0, planMonths).forEach((amount, index) => { employer[index] += amount; }));
        const paid = pay.map((_, index) => index).filter(index => pay[index] > 0.005);
        if (paid.length === 0) {
            continue;
        }
        const main = own.find(line => line.id === id) ?? own[0];
        cards.push({
            id,
            name: main.name.trim() || "Staff",
            pay: paid.reduce((sum, index) => sum + pay[index], 0) / paid.length,
            employer: paid.reduce((sum, index) => sum + employer[index], 0) / paid.length,
            from: paid[0] + 1
        });
    }
    if (cards.length === 0) {
        return null;
    }
    const timeline = outlook.revenueTimeline.slice(0, planMonths);
    const low = timeline.reduce<CashMonth | null>((least, month) => least === null || month.balance < least.balance ? month : least, null);
    const first = Math.min(...cards.map(card => card.from));
    const later = outlook.breakEvenMonth === null ? without.breakEvenMonth !== null : without.breakEvenMonth !== null && outlook.breakEvenMonth > without.breakEvenMonth;
    const belowZero = timeline.some(month => month.month >= first && month.balance < 0);
    return {
        cards: cards.sort((a, b) => b.pay + b.employer - a.pay - a.employer),
        breakEven: outlook.breakEvenMonth,
        breakEvenWithout: without.breakEvenMonth,
        lowest: low ? { month: low.month, balance: low.balance } : null,
        short: later || belowZero
    };
}
