import { publicHolidaysBetween } from "../legal/PublicHolidays.ts";
import { DATE_AWAY_KINDS, type DateAwayValue } from "../capability/datesAway.ts";
import type { TaskValue } from "../capability/tasks.ts";

const nextDay = (iso: string) => new Date(Date.parse(iso + "T00:00:00Z") + 86_400_000).toISOString().slice(0, 10);
import {
    BusinessCapabilityValue,
    LegalEntityValue,
    paymentPlanLines,
    resourceUnitCount
} from "../answers/AnswerUtils.ts";
import { parseAmount } from "../financial/Amounts.ts";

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
    | "date-away"
    | "task"
    | "activity";

/** The kinds, in the order the funnel lists them, each with the words it is known by and whether it is among the recommended ones. */
export const CARD_DATE_KINDS: readonly { id: CardDateKind; label: string; recommended: boolean }[] = [
    { id: "key-date", label: "Key dates", recommended: true },
    { id: "task", label: "Tasks", recommended: true },
    { id: "activity", label: "Activities", recommended: true },
    { id: "warranty", label: "Warranty ends", recommended: true },
    { id: "payment", label: "Payment due", recommended: true },
    { id: "end", label: "Contract or supply ends", recommended: true },
    { id: "activity-end", label: "Activity deadline", recommended: true },
    { id: "legal-expense", label: "Legal fee", recommended: true },
    { id: "start", label: "Starts (resources, partners, suppliers)", recommended: true },
    { id: "activity-start", label: "Activity starts", recommended: false },
    { id: "founder-start", label: "Founder starts", recommended: false },
    { id: "public-holiday", label: "Public holidays", recommended: true },
    { id: "date-away", label: "Leave", recommended: true }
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
    /** A task's or a day of leave's row in the Workbook's Taskbook, where its link lands (the Taskbook, T4): the tab and the row's id; `card` is the person. */
    taskbook?: { tab: "tasks" | "leave" | "activities" | "log"; row: string };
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
    "founder-start": "start-date"
};

const named = (name: string, fallback: string) => name.trim() || fallback;

/** "Payment due £1,250": the amount that falls due, the price times the card's Qty, where it is known and a formatter is given. */
function withAmount(label: string, price: number | null, count: number | null, format?: (amount: number) => string): string {
    if (!format || price === null || !Number.isFinite(price) || price <= 0) {
        return label;
    }
    return label + " " + format(Math.round(price * (count ?? 1) * 100) / 100);
}

/** The months between two payments of a cost that comes again (the cards' frequencies, and the Legal Entity's expenses' words). */
const MONTHS_APART: Record<string, number> = {
    monthly: 1, quarterly: 3, annually: 12, biennially: 24,
    Monthly: 1, Annually: 12, "Every two years": 24
};

/**
 * THE PAYMENTS OF A COST THAT COMES AGAIN (owner, 2026-12-16 18:55 UTC+2: "Why the monthly expenses are not shown on the calendar?"): a monthly,
 * quarterly, yearly or two-yearly price falls due on its Start date's day of the month (the month's last day where it is shorter), from its Start
 * to its End, over the years the public holidays cover (last year to three years on). A cost with a payment plan keeps its plan's own dates.
 */
export function recurringPaymentDates(start: string, end: string, frequency: string, today: string = new Date().toISOString().slice(0, 10)): string[] {
    const step = MONTHS_APART[frequency];
    if (!step || !/^\d{4}-\d{2}-\d{2}$/.test(start)) {
        return [];
    }
    const year = Number(today.slice(0, 4));
    const from = (year - 1) + "-01-01";
    const until = [(year + 3) + "-12-31", /^\d{4}-\d{2}-\d{2}$/.test(end) ? end : ""].filter(Boolean).sort()[0];
    const [startYear, startMonth, startDay] = [Number(start.slice(0, 4)), Number(start.slice(5, 7)) - 1, Number(start.slice(8, 10))];
    const dates: string[] = [];
    for (let at = 0; ; at += step) {
        const monthIndex = startMonth + at;
        const y = startYear + Math.floor(monthIndex / 12);
        const m = monthIndex % 12;
        const day = Math.min(startDay, new Date(Date.UTC(y, m + 1, 0)).getUTCDate());
        const iso = y + "-" + String(m + 1).padStart(2, "0") + "-" + String(day).padStart(2, "0");
        if (iso > until) {
            break;
        }
        if (iso >= from) {
            dates.push(iso);
        }
    }
    return dates;
}

/** Every date of the Infrastructure & Capability page's cards. */
export function capabilityCardDates(capability: BusinessCapabilityValue, legalExpenses: LegalEntityValue["expenses"] = [], today?: string, format?: (amount: number) => string): CardDate[] {
    const dates: CardDate[] = [];
    const add = (id: string, date: string, kind: CardDateKind, noun: string, name: string, label: string) => {
        if (date && /^\d{4}-\d{2}-\d{2}$/.test(date)) {
            dates.push({ key: id + ":" + kind + ":" + label + (/ due/.test(label) ? ":" + date : ""), date, kind, noun, name, label, card: id, field: FIELD_OF[kind] });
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
        } else if (slot.status === "costs" && slot.cost.price.trim()) {
            const due = withAmount("Payment due", parseAmount(slot.cost.price), resourceUnitCount(slot.quantity, slot.cost.frequency), format);
            recurringPaymentDates(slot.startDate, slot.endDate, slot.cost.frequency, today).forEach(date => add(slot.id, date, "payment", "Resource", name, due));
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
        } else if (partner.cost.price.trim()) {
            const due = withAmount("Payment due", parseAmount(partner.cost.price), null, format);
            recurringPaymentDates(partner.startDate, partner.endDate, partner.cost.frequency, today).forEach(date => add(partner.id, date, "payment", noun, name, due));
            // (A partner's money extras that come again -- a landlord's service charge, a month's -- fall due with its price.)
            const charge = parseAmount(partner.extras?.["service-charge"] ?? "");
            if (charge !== null && charge > 0 && partner.cost.frequency === "monthly") {
                const label = withAmount("Service charge due", charge, null, format);
                recurringPaymentDates(partner.startDate, partner.endDate, "monthly", today).forEach(date => add(partner.id, date, "payment", noun, name, label));
            }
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

    // (LEAVE (holidays 4; Questions 19 s4.17; kept in the Workbook's Taskbook since 2026-12-17): each row's days, From to To, every kind -- Sick, Parental,
    // Training and Other stand here alone. Its link opens the person's Leave in the Taskbook.)
    const away = (id: string, noun: string, name: string, rows: readonly DateAwayValue[] | undefined) => (rows ?? []).forEach(row => {
        const label = "Leave (" + (DATE_AWAY_KINDS.find(entry => entry.id === row.kind)?.label ?? "Holiday") + ")";
        const last = row.to && row.to >= row.from ? row.to : row.from;
        for (let day = row.from, guard = 0; day && day <= last && guard < 366; day = nextDay(day), guard++) {
            dates.push({ key: id + ":date-away:" + row.id + ":" + day, date: day, kind: "date-away", noun, name, label, card: id, taskbook: { tab: "leave", row: row.id } });
        }
    });
    // (TASKS (the Taskbook, T4): each on its Due day, "Task" or "Task done", then whose and the task ("Maya Chen: Order the linen yarn"); its link opens the
    // row in the Taskbook.)
    const tasksOf = (id: string, noun: string, person: string, rows: readonly TaskValue[] | undefined) => (rows ?? []).forEach(row => {
        if (row.due) {
            dates.push({ key: id + ":task:" + row.id, date: row.due, kind: "task", noun, name: person + ": " + named(row.name, "Unnamed task"), label: row.done ? "Task done" : "Task", card: id, taskbook: { tab: "tasks", row: row.id } });
        }
    });
    capability.founders.forEach(founder => away(founder.id, "Founder", named(founder.name, "Founder"), founder.datesAway));
    resources.forEach(slot => away(slot.id, "Resource", named(slot.name, "Unnamed resource"), slot.datesAway));
    capability.founders.forEach(founder => tasksOf(founder.id, "Founder", named(founder.name, "Founder"), founder.tasks));
    resources.forEach(slot => tasksOf(slot.id, "Resource", named(slot.name, "Unnamed resource"), slot.tasks));

    for (const expense of legalExpenses) {
        add(expense.id, expense.date, "legal-expense", "Expense", named(expense.name, "Unnamed expense"), "Fee due");
    }

    return dates;
}

/** The dates of the Legal Entity section: each expense (the registration is one of the key dates). */
export function legalEntityCardDates(entity: LegalEntityValue, today?: string, format?: (amount: number) => string): CardDate[] {
    const dates: CardDate[] = [];
    for (const expense of entity.expenses) {
        if (expense.date && /^\d{4}-\d{2}-\d{2}$/.test(expense.date)) {
            // (A fee that comes again -- a confirmation statement, a data-protection fee -- falls due on its date's day each time; the first is its date.)
            const again = recurringPaymentDates(expense.date, "", expense.frequency, today).filter(date => date !== expense.date);
            [expense.date, ...again].forEach(date => dates.push({ key: expense.id + ":legal-expense:Fee due" + (date === expense.date ? "" : ":" + date), date, kind: "legal-expense", noun: "Expense", name: named(expense.name, "Unnamed expense"), label: withAmount("Fee due", parseAmount(expense.cost), null, format), card: expense.id, field: FIELD_OF["legal-expense"] }));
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
