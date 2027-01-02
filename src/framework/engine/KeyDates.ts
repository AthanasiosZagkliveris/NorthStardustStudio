/**
 * THE KEY DATES, the milestones of an organization, past and to come (the owner, 2026-10-24: "on Review a section with the Key dates, existing and future, as milestones; the same on the Calendar"):
 * the plan's start, the day the organization was registered, the Opening Date, and the ends of the stages' windows that follow from the opening (Launching 12 months after it, Managing 24, the Growing
 * window 5 years). Each says how long ago it was or how long is left. The Review lists them in time order; the Calendar marks them as "Key dates".
 */
import { readFoundation, type FoundationSessions } from "./BusinessDocuments.ts";
import { asGlobalSettings, stageDurationsOf } from "./GlobalSettings.ts";
import { DEFAULT_STAGE_DURATIONS, addMonthsIso, dayWords, daysBetween, stageEnds, type StageDurations } from "./BusinessStage.ts";
import { figureOn } from "./legal/LegalFigures.ts";
import { paysAnyone } from "./legal/LegalStarts.ts";
import { subdivisionOption } from "./legal/LegalEntityJurisdictions.ts";
import { namedSafetyKinds } from "./legal/ProductSafety.ts";
import { organisationSafety } from "./legal/OfferingSafety.ts";
import type { LegalEntityValue } from "./answers/AnswerLegal.ts";
import { registrationCards, registrationNamesOf } from "./legal/RegistrationCards.ts";
import { nextReturnDue, returnKindOfRule, type ReturnFacts, type ReturnKind } from "./legal/returnDays.ts";
import { yearEndOf } from "./legal/yearEnd.ts";

type KeyDateKind = "plan-start" | "registered" | "opening" | "launching-ends" | "managing-ends" | "growing-ends" | "confirmation-statement" | "minimum-wage-changes" | "small-batch-registration" | "importer-details"
    /** A return's next due day, by the card it stands on ("return:tax-consumption-number"; a UK company's tax paid "return:<GB6 card>:paid"). */
    | `return:${string}`;

interface KeyDate {
    id: KeyDateKind;
    /** ISO "YYYY-MM-DD". */
    date: string;
    /** What the day is: "Opening Date". */
    label: string;
    /** What it means for the business, one short clause. */
    detail: string;
    when: "past" | "today" | "ahead";
}

const ISO = /^\d{4}-\d{2}-\d{2}$/;

function todayIso(today: Date): string {
    return today.getFullYear() + "-" + String(today.getMonth() + 1).padStart(2, "0") + "-" + String(today.getDate()).padStart(2, "0");
}

/** How far a day is from today, in the words the Review and the Calendar use: "today", "12 days ago", "in 3 months", "2 years ago". */
export function relativeDay(iso: string, today: Date = new Date()): string {
    const days = daysBetween(todayIso(today), iso);
    if (days === 0) {
        return "today";
    }
    const size = Math.abs(days);
    const span = size < 60 ? size + (size === 1 ? " day" : " days") : size < 700 ? Math.round(size / 30.4) + " months" : (Math.round(size / 36.5) / 10) + " years";
    return days < 0 ? span + " ago" : "in " + span;
}

/** The milestones the dates give, in time order. A date that is missing is not a milestone. */
export function keyDates(input: { planStart: string; registrationDate: string; openingDate: string; durations?: StageDurations }, today: Date = new Date()): KeyDate[] {
    const durations = input.durations ?? DEFAULT_STAGE_DURATIONS;
    const ends = stageEnds(durations);
    const now = todayIso(today);
    const entries: Omit<KeyDate, "when">[] = [];
    const add = (id: KeyDateKind, date: string, label: string, detail: string) => {
        if (ISO.test(date)) {
            entries.push({ id, date, label, detail });
        }
    };
    add("plan-start", input.planStart, "Plan starts", "month 1 of the financial plan");
    add("registered", input.registrationDate, "Organisation registered", "the registry's day");
    add("opening", input.openingDate, "Opening Date", "the business opens: Launching begins");
    if (ISO.test(input.openingDate)) {
        add("launching-ends", addMonthsIso(input.openingDate, ends.launching), "Launching window ends", "prove the Early Positioning Statement or change it. Managing begins");
        add("managing-ends", addMonthsIso(input.openingDate, ends.managing), "Managing window ends", "Growing begins");
        add("growing-ends", addMonthsIso(input.openingDate, ends.growing), "Growing window ends", "the end of the stage's years");
    }
    return entries
        .sort((one, other) => one.date.localeCompare(other.date))
        .map(entry => ({ ...entry, when: entry.date < now ? "past" as const : entry.date === now ? "today" as const : "ahead" as const }));
}

/** One line for the Review: "Opening Date: 1 Oct 2026 (24 days ago), the business opens: Launching begins". */
export function keyDateText(entry: KeyDate, today: Date = new Date()): string {
    return entry.label + ": " + dayWords(entry.date) + " (" + relativeDay(entry.date, today) + "), " + entry.detail + ".";
}

/**
 * THE KEY DATES THE LAW SETS (Research 25 s6, R2): the next day a UK company's confirmation statement falls due (the anniversary of its registration; filed
 * within 14 days of it, Companies House), and, where the business pays anyone, the next day the minimum wage of its country (or state or province) changes, as
 * the figures register holds it. Each only where its facts are answered.
 */
export function legalKeyDates(input: { country: string; subdivision: string; legalForm: string; registrationDate: string; paysStaff: boolean; activityCodes?: readonly string[]; safety?: { kinds: readonly string[]; making: boolean; trade: boolean } }, today: Date): Omit<KeyDate, "when">[] {
    const now = todayIso(today);
    const out: Omit<KeyDate, "when">[] = [];
    if (input.country === "GB" && /Limited by Shares|Limited by Guarantee|Community Interest Company|\(LLP\)/.test(input.legalForm) && ISO.test(input.registrationDate)) {
        // (Each period and the days to file it are the register's, Research 25 F5.)
        const { months, fileDays } = figureOn<{ months: number; fileDays: number }>("confirmation-statement", "GB", now)!.value;
        let periods = 1;
        while (addMonthsIso(input.registrationDate, months * periods) < now) {
            periods++;
        }
        out.push({ id: "confirmation-statement", date: addMonthsIso(input.registrationDate, months * periods), label: "Confirmation statement due", detail: "send it to Companies House within " + fileDays + " days" });
    }
    if (input.paysStaff) {
        const region = subdivisionOption(input.country, input.subdivision)?.code;
        const regional = region ? figureOn("minimum-wage", input.country + "-" + region, today) : null;
        const next = (regional ?? figureOn("minimum-wage", input.country, today))?.until;
        if (next) {
            out.push({ id: "minimum-wage-changes", date: next, label: "Minimum wage changes", detail: "check the pay of everyone on the payroll" });
        }
    }
    // PRODUCT SAFETY DATES, from the activity codes (the safety document, section 7): a United States maker of children's products registers as a small batch maker
    // every calendar year to keep its testing relief (saferproducts.gov); in Great Britain, a shop's or wholesaler's importer details may stand on the packaging of a
    // toy or protective equipment brought in from the EEA only until the register's day (`importer-details-until`, the Toys (Safety) Regulations guidance).
    const safety = input.safety ?? namedSafetyKinds(input.country, input.activityCodes ?? []);
    if (input.country === "US" && safety.making && safety.kinds.some(kind => kind === "toys" || kind === "children")) {
        out.push({ id: "small-batch-registration", date: (today.getFullYear() + 1) + "-01-01", label: "Small batch registration", detail: "register with the CPSC for the new year to keep the testing relief" });
    }
    const importerUntil = figureOn<string>("importer-details-until", "GB", now)?.value;
    if (input.country === "GB" && importerUntil && safety.trade && safety.kinds.some(kind => kind === "toys" || kind === "protective") && now <= importerUntil) {
        out.push({ id: "importer-details", date: importerUntil, label: "Importer details on the product", detail: "after this day your name and address go on the product itself, not only its packaging" });
    }
    return out;
}

/** The office each country's returns go to, as the Key dates name it. */
const TAX_OFFICE: Record<string, string> = { GB: "HMRC", IE: "Revenue", US: "the IRS", CA: "the CRA", AU: "the ATO", NZ: "Inland Revenue" };
/** The VAT or GST return, as each country names it. */
const VAT_RETURN: Record<string, string> = { GB: "VAT Return", IE: "VAT return", CA: "GST/HST return", AU: "BAS", NZ: "GST return" };

/**
 * THE RETURNS' NEXT DUE DAYS (the bookkeeping proposal, change 4, s5.4): the next day of each return the Organisation's cards hold, from the one function the
 * cards' boxes read (returnDays.ts): the VAT or GST return once registered, and each yearly return card (a UK company's accounts, its Company Tax Return and
 * the Corporation Tax paid). Only the next day of each; none where the day cannot be worked out yet.
 */
export function returnKeyDates(entity: LegalEntityValue, today: Date): Omit<KeyDate, "when">[] {
    const now = todayIso(today);
    const { country, legalForm } = entity.organisation;
    const cards = registrationCards(entity, registrationNamesOf(entity));
    const vat = cards.find(card => card.kind === "vat");
    const facts: ReturnFacts = { country, legalForm, founders: entity.founders.length, registered: entity.formation.date, yearEnd: yearEndOf(entity), vat: { registered: vat?.vat?.registered ?? false, start: vat?.start ?? "" } };
    const office = TAX_OFFICE[country] ?? "the tax office";
    const out: Omit<KeyDate, "when">[] = [];
    const add = (id: string, kind: ReturnKind, label: string, detail: string) => {
        const due = nextReturnDue(kind, facts, now);
        if (due) {
            out.push({ id: `return:${id}`, date: due.date, label, detail });
        }
    };
    if (vat?.vat?.registered) {
        add(vat.id, "vat", (VAT_RETURN[country] ?? vat.name) + " due", "send it and pay " + office);
    }
    for (const card of cards) {
        const kind = returnKindOfRule(card.rule ?? "");
        if (kind === "accounts") {
            add(card.id, kind, "Annual accounts due", "send them to Companies House");
        } else if (kind) {
            add(card.id, kind, (card.name.trim() || "Tax return") + " due", "send it to " + office);
            if (card.rule === "GB6") {
                add(card.id + ":paid", "company-tax-paid", "Corporation Tax due", "pay " + office);
            }
        }
    }
    return out;
}

/** The key dates of an organization, read from its saved Foundation answers. */
export function keyDatesOfSessions(sessions: FoundationSessions, today: Date = new Date()): KeyDate[] {
    const foundation = readFoundation(sessions);
    const start = foundation.financial.planStart;
    const planStart = start.year && start.month ? start.year + "-" + String(start.month).padStart(2, "0") + "-01" : "";
    const formation = foundation.legalEntity.formation;
    const { country, subdivision, legalForm } = foundation.legalEntity.organisation;
    const now = todayIso(today);
    const legal = [...legalKeyDates({ country, subdivision, legalForm, registrationDate: formation.date, paysStaff: paysAnyone(foundation.capability), activityCodes: foundation.legalEntity.organisation.activities.map(activity => activity.code), safety: organisationSafety(foundation) }, today), ...returnKeyDates(foundation.legalEntity, today)]
        .map(entry => ({ ...entry, when: entry.date < now ? "past" as const : entry.date === now ? "today" as const : "ahead" as const }));
    return [...keyDates({
        planStart,
        registrationDate: formation.date,
        openingDate: sessions.globalSettings === undefined ? "" : asGlobalSettings(sessions.globalSettings).openingDate,
        durations: sessions.globalSettings === undefined ? undefined : stageDurationsOf(asGlobalSettings(sessions.globalSettings))
    }, today), ...legal].sort((one, other) => one.date.localeCompare(other.date));
}
