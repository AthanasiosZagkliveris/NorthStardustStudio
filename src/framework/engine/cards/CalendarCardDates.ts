import { publicHolidaysBetween } from "../legal/PublicHolidays.ts";
import { DATE_AWAY_KINDS, type DateAwayValue } from "../capability/datesAway.ts";

const nextDay = (iso: string) => new Date(Date.parse(iso + "T00:00:00Z") + 86_400_000).toISOString().slice(0, 10);
import {
    BusinessCapabilityValue,
    LegalEntityValue,
    paymentPlanLines
} from "../answers/AnswerUtils.ts";

/**
 * THE DATES OF THE CARDS, for the Organization Calendar: every date a card holds, with what it is and whose it is. The Calendar shows them all, and filters them by the
 * KIND of the date (a funnel): the recommended ones are those that call for something to be done on or by the day -- a launch, a contract that ends, a warranty that
 * runs out, an instalment that falls due, a registration fee that comes again.
 */
export type CardDateKind =
    | "key-date"
    | "legal-expense"
    | "start"
    | "end"
    | "warranty"
    | "payment"
    | "activity-start"
    | "activity-end"
    | "founder-start"
    | "public-holiday"
    | "date-away";

/** The kinds, in the order the funnel lists them, each with the words it is known by and whether it is among the recommended ones. */
export const CARD_DATE_KINDS: readonly { id: CardDateKind; label: string; recommended: boolean }[] = [
    { id: "key-date", label: "Key dates", recommended: true },
    { id: "warranty", label: "Warranty ends", recommended: true },
    { id: "payment", label: "Payment due", recommended: true },
    { id: "end", label: "Contract or supply ends", recommended: true },
    { id: "activity-end", label: "Activity deadline", recommended: true },
    { id: "legal-expense", label: "Legal fee", recommended: true },
    { id: "start", label: "Starts (resources, partners, suppliers)", recommended: true },
    { id: "activity-start", label: "Activity starts", recommended: false },
    { id: "founder-start", label: "Founder starts", recommended: false },
    { id: "public-holiday", label: "Public holidays", recommended: true },
    { id: "date-away", label: "Dates away", recommended: true }
];

export interface CardDate {
    /** Stable: the card's id and the kind. */
    key: string;
    /** ISO "YYYY-MM-DD". */
    date: string;
    kind: CardDateKind;
    /** "Resource", "Activity", "Partner", "Supplier", "Workspace", "Founder", "Expense", "Organization". */
    noun: string;
    /** The card's name. */
    name: string;
    /** What the date is: "Starts", "Ends", "Warranty until", "Payment 2". */
    label: string;
    /** The card that holds the date (its id), and the field of the card the date is in (the end of its key: "end-date"); a link opens them (Design 2 s10). */
    card?: string;
    field?: string;
}

/** The field of a card each kind of date is in. */
const FIELD_OF: Partial<Record<CardDateKind, string>> = {
    "legal-expense": "date",
    start: "start-date",
    end: "end-date",
    warranty: "warranty",
    payment: "payment-plan",
    "activity-start": "start-date",
    "activity-end": "end-date",
    "founder-start": "start-date",
    "date-away": "dates-away"
};

const named = (name: string, fallback: string) => name.trim() || fallback;

/** Every date of the Infrastructure & Capability page's cards. */
export function capabilityCardDates(capability: BusinessCapabilityValue, legalExpenses: LegalEntityValue["expenses"] = []): CardDate[] {
    const dates: CardDate[] = [];
    const add = (id: string, date: string, kind: CardDateKind, noun: string, name: string, label: string) => {
        if (date && /^\d{4}-\d{2}-\d{2}$/.test(date)) {
            dates.push({ key: id + ":" + kind + ":" + label, date, kind, noun, name, label, card: id, field: FIELD_OF[kind] });
        }
    };

    const resources = [
        ...Object.values(capability.resources).flat().flatMap(subsection => subsection.slots),
        ...capability.offering.resources
    ];
    for (const slot of resources) {
        const name = named(slot.name, "Unnamed resource");
        add(slot.id, slot.startDate, "start", "Resource", name, "Starts");
        add(slot.id, slot.endDate, "end", "Resource", name, "Ends");
        add(slot.id, slot.warrantyUntil, "warranty", "Resource", name, "Warranty until");
        if (slot.paymentPlan.on) {
            paymentPlanLines(slot.paymentPlan, slot.startDate, slot.endDate).forEach((line, at) => add(slot.id, line.date, "payment", "Resource", name, "Payment " + (at + 1)));
        }
    }
    const partners = [...capability.professionals, ...capability.providers, ...capability.offering.professionals, ...capability.offering.providers];
    for (const partner of partners) {
        const noun = partner.category === "suppliers" ? "Supplier" : "Partner";
        const name = named(partner.name, "Unnamed " + noun.toLowerCase());
        add(partner.id, partner.startDate, "start", noun, name, "Starts");
        add(partner.id, partner.endDate, "end", noun, name, "Ends");
        if (partner.paymentPlan.on) {
            paymentPlanLines(partner.paymentPlan, partner.startDate, partner.endDate).forEach((line, at) => add(partner.id, line.date, "payment", noun, name, "Payment " + (at + 1)));
        }
    }

    const activities = [...capability.activities.flatMap(category => category.activities), ...capability.offering.activities];
    for (const activity of activities) {
        const name = named(activity.name, "Unnamed activity");
        add(activity.id, activity.startDate, "activity-start", "Activity", name, "Starts");
        add(activity.id, activity.endDate, "activity-end", "Activity", name, "Deadline");
    }

    for (const founder of capability.founders) {
        add(founder.id, founder.startDate, "founder-start", "Founder", named(founder.name, "Founder"), "Starts");
    }

    // (DATES AWAY (holidays 4; Questions 19 s4.17): each row's days, From to To, every kind -- Sick, Parental, Training and Other stand here alone.)
    const away = (id: string, noun: string, name: string, rows: readonly DateAwayValue[] | undefined) => (rows ?? []).forEach(row => {
        const label = "Away (" + (DATE_AWAY_KINDS.find(entry => entry.id === row.kind)?.label ?? "Holiday") + ")";
        const last = row.to && row.to >= row.from ? row.to : row.from;
        for (let day = row.from, guard = 0; day && day <= last && guard < 366; day = nextDay(day), guard++) {
            dates.push({ key: id + ":date-away:" + row.id + ":" + day, date: day, kind: "date-away", noun, name, label, card: id, field: FIELD_OF["date-away"] });
        }
    });
    capability.founders.forEach(founder => away(founder.id, "Founder", named(founder.name, "Founder"), founder.datesAway));
    resources.forEach(slot => away(slot.id, "Resource", named(slot.name, "Unnamed resource"), slot.datesAway));

    for (const expense of legalExpenses) {
        add(expense.id, expense.date, "legal-expense", "Expense", named(expense.name, "Unnamed expense"), "Fee due");
    }

    return dates;
}

/** The dates of the Legal Entity section: each expense (the registration is one of the key dates). */
export function legalEntityCardDates(entity: LegalEntityValue): CardDate[] {
    const dates: CardDate[] = [];
    for (const expense of entity.expenses) {
        if (expense.date && /^\d{4}-\d{2}-\d{2}$/.test(expense.date)) {
            dates.push({ key: expense.id + ":legal-expense:Fee due", date: expense.date, kind: "legal-expense", noun: "Expense", name: named(expense.name, "Unnamed expense"), label: "Fee due", card: expense.id, field: FIELD_OF["legal-expense"] });
        }
    }
    return dates;
}

/** The key dates (KeyDates.ts) as the Calendar's dates: the milestones of the organization, past and to come. */
export function keyCardDates(entries: readonly { id: string; date: string; label: string; detail: string }[], organisationName: string): CardDate[] {
    return entries.map(entry => ({ key: "key:" + entry.id, date: entry.date, kind: "key-date" as const, noun: "Key date", name: entry.label, label: entry.detail || organisationName }));
}

/**
 * THE PUBLIC HOLIDAYS ON THE CALENDAR (the merged time plan, holidays 3; Questions 19 s4.16): every holiday of a place's lists (PublicHolidays.ts) from last
 * year to three years on, the years a plan runs, each a day of its own; a weekend holiday's weekday off is its substitute day (GOV.UK's words).
 */
export function publicHolidayCardDates(lists: readonly string[], today: string): CardDate[] {
    const year = Number(today.slice(0, 4));
    return publicHolidaysBetween(lists, (year - 1) + "-01-01", (year + 3) + "-12-31").map(holiday => ({
        key: "holiday:" + holiday.date + ":" + holiday.name,
        date: holiday.date,
        kind: "public-holiday" as const,
        noun: "Organisation",
        name: holiday.name,
        label: holiday.substitute ? "Public holiday (substitute day)" : "Public holiday"
    }));
}
