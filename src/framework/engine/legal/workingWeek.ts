import { figureChecked, figureOn, figurePeriods, legalFigure, legalFigureWhere, staffPayPeriods, type FigurePeriod, type FigurePoint } from "./LegalFigures.ts";
import type { Source } from "../Sources.ts";

/*
    WORKING HOURS A WEEK OR A MONTH, AND THE LAW'S WEEK (Questions 19 s4.32; plan "Staff cards", PR 4 S5). No field is added:

    - A Staff card's Working Hours read a week where its pay is weekly, or where the country pays by the week (Ireland, the US, Canada, Australia, New
      Zealand) and the pay is not Monthly; else a month (Great Britain, or a Monthly pay). The answer kept is always the hours a month, so a week is x 52 / 12.
    - A hard limit holds the box: Ireland's 48 hours a week on average, the Northwest Territories' and Nunavut's 60. Elsewhere the law's week is named in the
      "i" only, with the country's paid sick leave (Sick is kept in the Log, never planned).
*/

const WEEKS_A_MONTH = 52 / 12;

/** Whether a Staff card's Working Hours read a week (else a month), from its pay's period and the country's. */
export function workingHoursWeekly(country: string, payFrequency: string): boolean {
    return payFrequency === "weekly" || (payFrequency !== "monthly" && staffPayPeriods(country).includes("weekly"));
}

/** A kept answer of hours a month as hours a week ("162.5" is "37.5"), to 4 places; empty stays empty. */
export function weekOfMonth(month: string): string {
    const hours = Number.parseFloat(month);
    return month.trim() === "" || !Number.isFinite(hours) ? month : String(Math.round(hours / WEEKS_A_MONTH * 10_000) / 10_000);
}

/** Hours a week as the kept answer of hours a month ("37.5" is "162.5"), to 4 places; empty stays empty. */
export function monthOfWeek(week: string): string {
    const hours = Number.parseFloat(week);
    return week.trim() === "" || !Number.isFinite(hours) ? week : String(Math.round(hours * WEEKS_A_MONTH * 10_000) / 10_000);
}

interface WeekRule { hours: number; hard: boolean; averaged?: string; day?: number }

/** The law's week for the place (a province's or territory's first, "CA-NT"), with its figure; null where none is held. */
function weeklyHoursRule(country: string, place: string, day: string): { rule: WeekRule; key: string; label: string; note?: string; source: Source } | null {
    for (const key of place ? [country + "-" + place, country] : [country]) {
        const figure = legalFigure("weekly-hours", key);
        if (figure) {
            const rule = figureOn<WeekRule>("weekly-hours", key, day)?.value ?? (figure.values[0].value as WeekRule);
            return { rule, key, label: figure.label, note: figure.note, source: figure.source };
        }
    }
    return null;
}

/** The most hours a Staff card's Working Hours box takes in the period it reads: a hard limit's, else null (the box's own most). */
export function workingHoursMost(country: string, place: string, day: string, weekly: boolean): number | null {
    const law = weeklyHoursRule(country, place, day);
    return law?.rule.hard ? (weekly ? law.rule.hours : Math.floor(law.rule.hours * WEEKS_A_MONTH)) : null;
}

type Point = string | { title: string; source: Source } | FigurePoint;

/** A figure's dated parts on a day, or from its first value where the day is earlier (the law held then is not in the register). */
function periodsOn<T>(id: string, key: string, day: string, rows: (value: T) => { label: string; value: string }[]): FigurePeriod[] {
    const first = legalFigure(id, key)?.values[0]?.from ?? day;
    return figurePeriods<T>(id, key, day < first ? first : day, rows);
}

/** A register note and the app's own line after it, as one note: each a sentence of its own. */
function noteWith(note: string | undefined, line: string): string {
    return [note ?? "", line].filter(Boolean).join(" ");
}

/** The Working Hours "i" for the law's week and paid sick leave, in the country's own words and figures (every "i" by country), each figure laid out by date. */
export function workingWeekInfo(country: string, place: string, day: string, money: (amount: number) => string): Point[] {
    const points: Point[] = [];
    const law = weeklyHoursRule(country, place, day);
    if (law) {
        points.push({
            title: law.label,
            figure: {
                periods: periodsOn<WeekRule>("weekly-hours", law.key, day, rule => [{ label: rule.day ? "A week" : "", value: rule.hours + " hours" + (rule.day ? "" : " a week") }, ...(rule.day ? [{ label: "A day", value: rule.day + " hours" }] : [])]),
                note: noteWith(law.note, law.rule.hard ? "The box takes no more." : ""),
                checked: figureChecked("weekly-hours", law.key)
            }
        });
        points.push({ title: "Source", source: law.source });
    } else if (country === "US") {
        points.push("Federal law sets no limit on the hours a week. Each hour past 40 is overtime.");
    } else if (country === "CA") {
        points.push("Each province and territory sets its own hours of work.");
    }
    // (A state's or province's own paid sick leave first, "US-CA", "CA-BC": the law by place proposal, 2026-12-27. Laid out as every law's figure is,
    // Interface 9 s8.9: the amount and how it is earned each on its own row.)
    const sick = legalFigureWhere("sick-pay", country, place);
    if (sick) {
        points.push({
            title: sick.label,
            figure: {
                periods: periodsOn<Record<string, number>>("sick-pay", sick.country, day, value => [
                    value.weekly !== undefined ? { label: "Up to", value: money(value.weekly) + " a week" }
                        : value.days !== undefined ? { label: "", value: value.days + " days a year" }
                        : value.hours !== undefined ? { label: "Up to", value: value.hours + " hours a year" }
                        : { label: "", value: "No yearly limit" },
                    ...(value.per !== undefined ? [{ label: "Earned", value: "1 hour for each " + value.per + " hours worked" }] : [])
                ]),
                note: sick.note,
                checked: figureChecked("sick-pay", sick.country)
            }
        });
        points.push("Sick days are kept in the Log, so they are not planned or costed.");
        points.push({ title: "Source", source: sick.source });
    } else if (country === "US") {
        points.push("Federal law sets no paid sick leave. Some states and cities set their own.");
    }
    return points;
}
