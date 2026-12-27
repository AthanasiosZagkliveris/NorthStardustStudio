import { currencyMark } from "../financial/Currencies.ts";
import { countryCurrency, subdivisionOption } from "./LegalEntityJurisdictions.ts";
import { figureChecked, figureExpectedOn, figureNote, figurePeriods, legalFigure, type FigurePeriod } from "./LegalFigures.ts";

/*
    THE FIGURES IN FORCE FOR AN ORGANISATION (Research 25 s6, R5; owner, 2026-12-14 10:17 UTC+2: "In Workbook, as for every country
    (organisation) is different. If more than 1 organisation are in the same country could share the same"): the register's rows for the
    Organisation's country and, where it has one, its state or province, each one sentence for the Workbook's Review: the figure and its value on
    the day, then the register's own "i" sentence (when it came into force, the next or expected value, when it was checked) and its Source.
    Read from the register every time, so Organisations in one country show the same rows; nothing is typed or kept per Organisation.
*/

interface FigureInForce {
    /** The row's country key ("GB", "US-NY"): the Handbook's Total review shows each once. */
    key: string;
    text: string;
    /** The same figure laid out for an "i" (Interface 9 s8.9): its name, each dated part with one value a row, the register's note, the day it was checked. */
    table: { title: string; periods: FigurePeriod[]; note: string; checked: string };
    source: string;
}

/** Each band with its words, oldest first: "21 and over", "18 to 20", then "apprentices". No words where one band covers every age and there is no special rate. */
function bandWords(bands: Record<string, number>): [string, string][] {
    const ages = Object.keys(bands).filter(key => /^\d+$/.test(key)).map(Number).sort((a, b) => b - a);
    // (One age band beside a special rate is named, so each row says whom it is for: "standard rate", then "under 20, first 90 days".)
    const special = ["apprentice", "starting-out", "youth"].some(band => band in bands);
    const words: [string, string][] = ages.map((age, index) => [
        String(age),
        ages.length === 1 ? (special ? "standard rate" : "") : index === 0 ? age + " and over" : age === 0 ? "under " + ages[index - 1]
            // (One year is the year alone: Ireland's "19", never "19 to 19".)
            : ages[index - 1] - 1 === age ? String(age) : age + " to " + (ages[index - 1] - 1)
    ]);
    if ("apprentice" in bands) {
        words.push(["apprentice", "apprentices"]);
    }
    if ("starting-out" in bands) {
        words.push(["starting-out", "starting-out and training"]);
    }
    if ("youth" in bands) {
        words.push(["youth", "under 20, first 90 days"]);
    }
    return words;
}

/** One figure's value as rows, whom each is for first: "21 and over" £12.71, then "18 to 20" £10.85; amounts to two decimals where any has pence. */
function valueRows(id: string, value: Record<string, number>, mark: string): { label: string; value: string }[] {
    const money = (amount: number) => mark + (Number.isInteger(amount) && id !== "minimum-wage" ? amount.toLocaleString("en-GB") : amount.toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
    if (id === "company-fees") {
        return [
            ...(value.formation !== undefined ? [{ label: "To register", value: money(value.formation) }] : []),
            ...(value.annual !== undefined ? [{ label: "Each year", value: money(value.annual) }] : [])
        ];
    }
    if (id === "consumption-tax-threshold") {
        return "services" in value || "goods" in value
            ? [
                ...(value.services !== undefined ? [{ label: "For services", value: money(value.services) }] : []),
                ...(value.goods !== undefined ? [{ label: "For goods", value: money(value.goods) }] : [])
            ]
            : [{ label: "", value: money(value["0"]) }];
    }
    return bandWords(value).map(([band, words]) => ({ label: words ? words.charAt(0).toUpperCase() + words.slice(1) : "", value: money(value[band]) }));
}

/** One figure's value in one line, for the Review: "£12.71 (21 and over), £10.85 (18 to 20)". */
function valueWords(id: string, value: Record<string, number>, mark: string): string {
    return valueRows(id, value, mark).map(row => row.value + (row.label ? " (" + row.label.charAt(0).toLowerCase() + row.label.slice(1) + ")" : "")).join(", ");
}

/** The registration threshold's name by country (Questions 10, section 2). */
const TAX_NAMES: Readonly<Record<string, string>> = { GB: "VAT", IE: "VAT", CA: "GST/HST", AU: "GST", NZ: "GST" };

/** The figures in force on a day for an Organisation in a country (and state or province, by name as the Legal Entity holds it). */
export function figuresInForce(country: string, subdivision: string, today: Date | string): FigureInForce[] {
    const mark = currencyMark(countryCurrency(country));
    const region = subdivisionOption(country, subdivision)?.code;
    const rows: { id: string; key: string }[] = [
        { id: "minimum-wage", key: country },
        ...(region ? [{ id: "minimum-wage", key: country + "-" + region }] : []),
        { id: "consumption-tax-threshold", key: country },
        { id: "company-fees", key: country },
        { id: "activity-codes", key: country }
    ];
    const out: FigureInForce[] = [];
    for (const { id, key } of rows) {
        const figure = legalFigure(id, key);
        const value = figureExpectedOn<Record<string, number> | string>(id, key, today);
        if (!figure || !value) {
            continue;
        }
        const label = id === "consumption-tax-threshold" ? TAX_NAMES[country] + " registration threshold" : figure.label;
        // (An edition is a name, said as it is.)
        const said = (shown: Record<string, number> | string) => typeof shown === "string" ? shown : valueWords(id, shown, mark);
        // (The row's unit says what one value is, "per hour", "per 12 months"; the fees and the edition say it in their own words.)
        const per = id === "company-fees" || id === "activity-codes" ? "" : ", " + figure.unit;
        const rows = (shown: Record<string, number> | string) => typeof shown === "string" ? [{ label: "", value: shown }] : valueRows(id, shown, mark);
        const note = figure.note ? figure.note.charAt(0).toUpperCase() + figure.note.slice(1).replace(/\.?$/, ".") : "";
        out.push({
            key,
            text: label + per + ": " + said(value.value) + ". " + (note ? note + " " : "") + figureNote(id, key, today, said),
            table: { title: label + per, periods: figurePeriods(id, key, today, rows), note, checked: figureChecked(id, key) },
            source: figure.source.url
        });
    }
    return out;
}
