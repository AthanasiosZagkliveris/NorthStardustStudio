import type { DateAwayValue } from "../capability/datesAway.ts";
import { figureChecked, figureOn, figurePeriods, legalFigure, legalFigureWhere, type FigurePoint } from "../legal/LegalFigures.ts";
import { todayIsoDate } from "../answers/AnswerProcess.ts";
import { SOURCES, type Source } from "../Sources.ts";
import type { DateAwayKind } from "../capability/datesAway.ts";

/**
 * PARENTAL LEAVE ON A STAFF CARD'S PAY (Questions 19 s4.29; plan "Staff cards", PR 3): the Parental dates of the card's Dates Away.
 *   - Ireland, Canada, Australia and New Zealand: the state pays the parent (Maternity Benefit; EI maternity and parental benefits; Parental Leave Pay;
 *     paid parental leave), and the employer need not, so the card's pay stops on those working days.
 *   - Great Britain: the employer pays Statutory Maternity Pay in place of the pay (90% of average weekly earnings for 6 weeks, then the flat rate or 90%
 *     if lower, to 39 weeks) and claims 92% of it back, or 109% under Small Employers' Relief: what is left is its cost.
 *   - The United States: no federal paid leave, and the pay runs on unless the founder changes it.
 * Training and Holiday days stay paid: the pay runs on through them.
 */

export const STATE_PAID_PARENTAL = ["IE", "CA", "AU", "NZ", "GB"] as const;

const DAY = 86_400_000;
const iso = (time: number) => new Date(time).toISOString().slice(0, 10);
const weekday = (date: string) => { const day = new Date(date + "T00:00:00Z").getUTCDay(); return day >= 1 && day <= 5; };

/** Each Parental row's working days (Monday to Friday), from its From day to its To day. */
function parentalDays(rows: readonly DateAwayValue[]): string[][] {
    return rows.filter(row => row.kind === "parental" && /^\d{4}-\d{2}-\d{2}$/.test(row.from)).map(row => {
        const to = /^\d{4}-\d{2}-\d{2}$/.test(row.to) && row.to >= row.from ? row.to : row.from;
        const days: string[] = [];
        for (let time = Date.parse(row.from + "T00:00:00Z"), guard = 0; iso(time) <= to && guard < 800; time += DAY, guard++) {
            days.push(iso(time));
        }
        return days;
    });
}

/** The share of each month's pay not paid ("YYYY-MM" to 0..1): the Parental working days over the month's working days. Empty where there are none. */
export function unpaidShares(rows: readonly DateAwayValue[] | undefined): Record<string, number> {
    const away = new Map<string, number>();
    for (const day of parentalDays(rows ?? []).flat()) {
        if (weekday(day)) {
            away.set(day.slice(0, 7), (away.get(day.slice(0, 7)) ?? 0) + 1);
        }
    }
    const shares: Record<string, number> = {};
    for (const [month, days] of away) {
        const year = Number(month.slice(0, 4)), index = Number(month.slice(5)) - 1;
        let working = 0;
        for (let time = Date.UTC(year, index, 1); new Date(time).getUTCMonth() === index; time += DAY) {
            working += weekday(iso(time)) ? 1 : 0;
        }
        shares[month] = Math.min(1, days / Math.max(1, working));
    }
    return shares;
}

interface MaternityRates { flat: number; share: number; firstWeeks: number; weeks: number; reclaim: number; smallReclaim: number; smallLimit: number }

/**
 * GREAT BRITAIN'S STATUTORY MATERNITY PAY LEFT TO THE EMPLOYER, by month ("YYYY-MM" to the amount, every person on the card): each Parental row's weeks
 * from its From day, to 39, at 90% of the average weekly earnings (a month's pay x 12 / 52) for the first 6 and then the flat rate or 90% if lower; less
 * the share claimed back, 92%, or 109% for a small employer (nothing is then left). Each week falls in the month of its first day.
 */
export function maternityPayLeft(rows: readonly DateAwayValue[] | undefined, monthPay: number, people: number, small: boolean): Record<string, number> {
    const out: Record<string, number> = {};
    const weekly = monthPay * 12 / 52;
    for (const days of parentalDays(rows ?? [])) {
        if (!days.length) continue;
        const rates = (figureOn<MaternityRates>("maternity-pay", "GB", days[0])?.value ?? legalFigure("maternity-pay", "GB")?.values[0]?.value) as MaternityRates | undefined;
        if (!rates) continue;
        const left = 1 - (small ? rates.smallReclaim : rates.reclaim) / 100;
        if (left <= 0) continue;
        const weeks = Math.min(rates.weeks, Math.ceil(days.length / 7));
        for (let week = 0; week < weeks; week++) {
            const pay = week < rates.firstWeeks ? weekly * rates.share / 100 : Math.min(rates.flat, weekly * rates.share / 100);
            const month = days[week * 7].slice(0, 7);
            out[month] = Math.round(((out[month] ?? 0) + pay * left * people) * 100) / 100;
        }
    }
    return out;
}

type Note = { text: string; source?: undefined; figure?: undefined } | { text?: undefined; source: Source; figure?: undefined } | { text?: undefined; source?: undefined; figure: FigurePoint };

/** Great Britain's Statutory Maternity Pay laid out as every law's figure is (Interface 9 s8.9): one part a row, whom it is for first, then what it means. */
function maternityFigure(today: string): FigurePoint | null {
    const figure = legalFigure("maternity-pay", "GB");
    if (!figure) {
        return null;
    }
    const first = figure.values[0].from;
    return {
        title: figure.label,
        figure: {
            periods: figurePeriods<MaternityRates>("maternity-pay", "GB", today < first ? first : today, rates => [
                { label: "First " + rates.firstWeeks + " weeks", value: rates.share + "% of average weekly earnings" },
                { label: "Weeks " + (rates.firstWeeks + 1) + " to " + rates.weeks, value: "£" + rates.flat.toFixed(2) + " a week, or " + rates.share + "% if lower" }
            ]),
            note: "It takes the place of the pay. HMRC pays back " + (figure.values.slice(-1)[0].value as MaternityRates).reclaim + "%, or " + (figure.values.slice(-1)[0].value as MaternityRates).smallReclaim + "% to a small employer.",
            checked: figureChecked("maternity-pay", "GB")
        }
    };
}

/**
 * WHAT A MEMBER OF STAFF'S LEAVE MEANS FOR THE PAY, in the business's own country (Questions 19 s4.29; the "i" beside the kind on the Taskbook's Leave tab):
 * Parental (who pays), Training (paid time) and Holiday (the holiday pay on hours that change). Empty where the country adds nothing.
 */
export function leaveNotes(country: string, kind: DateAwayKind, place = ""): Note[] {
    if (kind === "training") {
        return [{ text: "Training is paid time: the pay runs on through these dates." }];
    }
    if (kind === "holiday" && country === "CA") {
        // (Canada's vacation pay by province and territory: the law by place proposal, 2026-12-27.)
        const row = legalFigureWhere("holiday-pay-rate", country, place);
        const rate = row?.values.slice(-1)[0]?.value as number | undefined;
        return row && rate ? [{ text: "A member of staff on irregular hours is paid " + rate + "% of their pay as vacation pay, a line on the Staff card's costs." }, ...(row.note ? [{ text: row.note }] : []), { source: row.source }] : [];
    }
    if (kind === "holiday") {
        const rate = legalFigure("holiday-pay-rate", country)?.values.slice(-1)[0]?.value as number | undefined;
        const who = country === "NZ" ? "on irregular hours, or on a fixed term under 12 months," : "on irregular hours";
        return rate && ["GB", "IE", "NZ"].includes(country)
            ? [{ text: "A member of staff " + who + " is paid " + rate + "% of their pay as holiday pay, a line on the Staff card's costs." }, { source: legalFigure("holiday-pay-rate", country)!.source }]
            : [];
    }
    if (kind !== "parental") {
        return [];
    }
    const maternity = country === "GB" ? maternityFigure(todayIsoDate()) : null;
    switch (country) {
        case "GB": return [...(maternity ? [{ figure: maternity }] : []), { source: SOURCES.gbMaternityPayEmployers }, { source: SOURCES.gbRecoverStatutoryPayments }];
        case "IE": return [{ text: "The pay stops on these dates: the Department of Social Protection pays Maternity Benefit to the parent." }, { source: SOURCES.ieMaternityBenefit }];
        case "CA": return [{ text: "The pay stops on these dates: Employment Insurance pays maternity and parental benefits (in Québec, the province's own plan)." }, { source: SOURCES.caEiMaternityParental }];
        case "AU": return [{ text: "The pay stops on these dates: Parental Leave Pay is funded by the government." }, { source: SOURCES.auPaymentDuringParentalLeave }];
        case "NZ": return [{ text: "The pay stops on these dates: Inland Revenue pays paid parental leave payments." }, { source: SOURCES.nzPaidParentalLeave }];
        case "US": return [{ text: "No federal law pays parental leave: the pay runs on through these dates unless you change it." }];
        default: return [];
    }
}
