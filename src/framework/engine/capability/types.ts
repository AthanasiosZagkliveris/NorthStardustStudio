/**
 * Split out of AnswerBusinessCapability.ts (2026-11-11, the folder report's item 6); that file re-exports what is exported here.
 */
import type { DateAwayValue } from "./datesAway.ts";
import type { TaskValue } from "./tasks.ts";
import type { OpeningHoursValue } from "./openingHours.ts";
import type { TaskbookBreaksValue } from "./taskbookBreaks.ts";
import type { TaskbookChange } from "./taskbookPlan.ts";
import type { ActivityPlacementValue, SessionPlacementValue } from "./activityPlacement.ts";
import { type DeliveryValue, type FounderPeriod } from "../DemandCapacity.ts";

export interface BusinessResourceKind { id: string; label: string; help: string }

/**
 * A resource linked to an activity: the card, and the number of units of it the activity uses when the card has units (a Per unit price: 3 hours, 40 km).
 */
export interface BusinessActivityResource {
    id: string;
    units: string;
}

export interface BusinessPaymentLine {
    id: string;
    /** A stage's name (Milestones); "" for the others. */
    title: string;
    percent: string;
    /** An ISO date; "" is the card's Start date for the first line of Deposit & Balance, its End date for the second. */
    date: string;
}

export interface BusinessPaymentPlan {
    on: boolean;
    /** One of BUSINESS_PAYMENT_PLANS' ids, or "". */
    type: string;
    /** The number of Instalments, as typed. */
    count: string;
    lines: BusinessPaymentLine[];
}

/**
 * THE EXTRAS: optional lines that depend on one card (the card structure's "Extras", cost model section 8). Each is ticked on and typed; none is required.
 * `kind` is what the figure is -- money (in the card's currency), a percent, or a quantity -- and `frequency` how often it is paid.
 */
export const BUSINESS_EXTRAS = {
    "allowance": { label: "Allowance", kind: "money", frequency: "monthly" },
    "commission": { label: "Commission", kind: "percent", frequency: "percent-revenue" },
    "bonus": { label: "Bonus", kind: "money", frequency: "annually" },
    "property-tax": { label: "Commercial property tax", kind: "money", frequency: "annually" },
    "service-charge": { label: "Service charge", kind: "money", frequency: "monthly" },
    "deposit": { label: "Deposit", kind: "money", frequency: "one-time" },
    "handling-pallet": { label: "Handling per pallet", kind: "money", frequency: "per-unit" },
    "road-tax": { label: "Road tax", kind: "money", frequency: "annually" },
    "minimum-order": { label: "Minimum order", kind: "quantity", frequency: "per-unit" },
    // (DUTIES ON IMPORT (change 4): one percent of the goods' cost, where Customs duty and Other duties were two that the forecast added together; a saved pair
    // reads as their sum, asBusinessExtras.)
    "import-duty": { label: "Duties on import", kind: "percent", frequency: "percent-cost" },
    "clearance-handling": { label: "Clearance & handling", kind: "money", frequency: "per-project" },
    "sending-to-customers": { label: "Sending to customers", kind: "money", frequency: "per-unit" },
    // (A SUPPLIER'S DELIVERY CHARGE (S2, owner's pick 2026-12-29 00:26 UTC+2): charged on each order the stock line places with it, unless the order's value
    // reaches its Free over. Neither is a cost line of its own: materialOrders reads both.)
    "delivery-charge": { label: "Delivery charge", kind: "money", frequency: "per-unit" },
    "free-over": { label: "Free over", kind: "money", frequency: "one-time" }
} as const;

export type BusinessExtraKey = keyof typeof BUSINESS_EXTRAS;

/** THE PROPERTY TAX BY ITS COUNTRY'S NAME (owner's go 2027-01-02 17:40 UTC+2, change 3; Research 25): Business rates (GOV.UK), Commercial rates (Ireland's local
 *  authorities), Property tax (US, CA), Council rates (AU, NZ). */
const PROPERTY_TAX_NAMES: Readonly<Record<string, string>> = { GB: "Business rates", IE: "Commercial rates", US: "Property tax", CA: "Property tax", AU: "Council rates", NZ: "Council rates" };

/** An extra's name in the business's country. */
export const extraLabelOf = (key: BusinessExtraKey, country: string): string =>
    key === "property-tax" ? PROPERTY_TAX_NAMES[country] ?? BUSINESS_EXTRAS[key].label : BUSINESS_EXTRAS[key].label;

/**
 * WHEN A SUPPLIER IS PAID (S1, owner's go 2026-12-28 13:24 UTC+2; BY COUNTRY, owner 2027-01-01 17:17 UTC+2 "Then adjusted per country", and a Custom number of
 * days, owner 2027-01-02 17:32 and 17:39 UTC+2): the terms a producer, wholesaler, maker or contractor sets. Each country lists On order, On delivery and the terms
 * an official page names (paidTermsFor; Research 25, "When suppliers are paid"), then Custom, where the founder types the days. On order is paid when ordered, its
 * Days to deliver ahead. `days` moves the payment from the month the cost falls: negative is earlier. The 20th of the following month falls 35 days after an
 * invoice of the middle of a month, the average.
 */
export const PAID_TERMS: readonly { id: string; label: string; days: number | "order" | "custom" }[] = [
    { id: "order", label: "On order", days: "order" },
    { id: "", label: "On delivery", days: 0 },
    { id: "after-7", label: "7 days after delivery", days: 7 },
    { id: "after-14", label: "14 days after delivery", days: 14 },
    { id: "after-21", label: "21 days after delivery", days: 21 },
    { id: "after-30", label: "30 days after delivery", days: 30 },
    { id: "after-60", label: "60 days after delivery", days: 60 },
    { id: "next-20", label: "20th of the following month", days: 35 },
    { id: "custom", label: "Custom", days: "custom" }
];

/** The terms each country lists, in order (Research 25, "When suppliers are paid"): GB and IE the law's 30 days and the usual longest 60, AU the government guide's 7,
 *  14 and 30, NZ the 20th of the following month (MBIE), US and CA 30 days by custom; every list ends with Custom. A country not set yet lists On delivery's
 *  neighbours and 30 days. */
const PAID_TERMS_BY_COUNTRY: Record<string, readonly string[]> = {
    GB: ["order", "", "after-30", "after-60", "custom"],
    IE: ["order", "", "after-30", "after-60", "custom"],
    AU: ["order", "", "after-7", "after-14", "after-30", "custom"],
    NZ: ["order", "", "next-20", "custom"],
    US: ["order", "", "after-30", "custom"],
    CA: ["order", "", "after-30", "custom"]
};

/** The Paid terms a business of this country is offered. */
export function paidTermsFor(country: string): readonly { id: string; label: string; days: number | "order" | "custom" }[] {
    const ids = PAID_TERMS_BY_COUNTRY[country] ?? ["order", "", "after-30", "custom"];
    return ids.map(id => PAID_TERMS.find(term => term.id === id)!);
}

/** The most days a Custom term may type: four months, past the 60 days the law of GB and IE treats as the usual longest. */
export const PAID_CUSTOM_MAX_DAYS = 120;

/** A saved term the country does not list shows as Custom with its own days (Questions 2 s3.1, behaviour 6): the days it counts, or null for one that has none. */
export function paidAsCustomDays(card: { paid?: string; paidCustom?: string }, country: string): string | null {
    const id = card.paid ?? "";
    if (id === "custom") {
        return card.paidCustom ?? "";
    }
    if (paidTermsFor(country).some(term => term.id === id)) {
        return null;
    }
    const term = PAID_TERMS.find(entry => entry.id === id);
    return term && typeof term.days === "number" ? String(term.days) : null;
}

/** The groups whose cards ask when they are paid (S1): the Offering's producers, wholesalers and makers, and its contractors. */
export const PAID_TERMS_GROUPS: readonly string[] = ["producers-wholesalers", "contractors-advisers"];

/** A supplier's Days to deliver as a number (0 when empty): the delivery times are typed in days (owner, 2027-01-02 19:50 UTC+2). */
export function leadDaysOf(card: { leadDays?: string } | undefined): number {
    const days = Number.parseFloat(card?.leadDays ?? "");
    return Number.isFinite(days) && days > 0 ? days : 0;
}

/** The same in weeks, for the plans that count in weeks (the Calendar, the stock orders). */
export const leadWeeksOf = (card: { leadDays?: string } | undefined): number => leadDaysOf(card) / 7;

/** The days a card's payment moves (negative: earlier): On order its Days to deliver ahead, else the term's days. */
export function paidDays(card: { paid?: string; paidCustom?: string; leadDays?: string }): number {
    const term = PAID_TERMS.find(entry => entry.id === (card.paid ?? ""));
    if (!term) {
        return 0;
    }
    if (term.days === "custom") {
        const days = Number.parseInt(card.paidCustom ?? "", 10);
        return Number.isFinite(days) && days > 0 ? Math.min(days, PAID_CUSTOM_MAX_DAYS) : 0;
    }
    if (term.days === "order") {
        const days = leadDaysOf(card);
        return days > 0 ? -days : 0;
    }
    return term.days;
}

/** The extras kept on a card: a figure for each one ticked (an extra with nothing typed is not ticked). */
export type BusinessExtrasValue = Partial<Record<BusinessExtraKey, string>>;

/** What a landlord or leasing supplier's card is connected to: the rented spaces and vehicles that name it. */
export interface SupplierConnections {
    space: boolean;
    workshop: boolean;
    vehicle: boolean;
}

/**
 * THE COST OPTIONS AND BILLING TYPES (cost model, section 5). A card in Platforms & Payments, Revenue Partners, Royalties, Insurances or Licences asks for
 * a ready-made option: the option sets the billing type, the billing type sets the driver, and the financial engine routes the cost. (A courier and a
 * campaign are priced one way a card, by an option of their own; they have no billing type.)
 *
 * - Percentage: a rate of the revenue it follows. The driver is locked to % of Rev (a calculated COGS line).
 * - Fixed amount: an amount a month or a year. The driver is Monthly or Annually (an OpEx line).
 * - Lump sum: one amount at the start. The driver is One-time (a Start-up expense, or an intangible asset amortised automatically).
 */
export type BillingType = "percentage" | "fixed" | "lump-sum" | "";

export interface BusinessCostOption {
    id: string;
    label: string;
    billing: BillingType;
    /** The drivers the option allows, where its billing type does not say (a courier's, a campaign's). */
    frequencies?: readonly string[];
    /** The unit of a Per unit option. */
    unit?: string;
    /** A calculated line for each employee (key-person or health cover): the price is a month's for one. */
    perEmployee?: boolean;
}

/** A price and how often it is paid. */
export interface BusinessCostValue {
    price: string;
    /** One of BUSINESS_COST_FREQUENCIES' ids, or "". */
    frequency: string;
    /** Named when the frequency is "other" (no longer offered: an older answer's is moved to the card's description). */
    frequencyOther: string;
    /** What a Per unit price is for ("unit", "order", "hour", "kg"...), or "" for none. */
    unit: string;
    /**
     * An ISO currency code, or "" for the organisation's own -- the
     * currency of the country it is registered in on the Identity
     * System's Legal Entity section.
     *
     * "" rather than that code written in, so a price nobody has
     * changed follows the registration if it changes; only a price
     * the founder has set to something else keeps its own.
     */
    currency: string;
}

export interface BusinessFounderValue {
    id: string;
    name: string;
    /** One line per role: a founder is often several things. */
    roles: string[];
    /** The salary for the founder's period (see founderMonthlySalary). */
    salary: string;
    // (No hours and no Weeks Off: a founder's month is the hours their work takes, read from their activities and the expected sales (founderMonths;
    // owner's pick 2026-12-16 14:10 UTC+2, "From their Activities and sales"; Questions 19 s4.19). Saved ones are left behind on reading.)
    /** Their Leave (holidays 4; Questions 19 s4.17), kept in the Workbook's Taskbook: the days away, each with its kind; absent where none. */
    datesAway?: DateAwayValue[];
    /** Their tasks (the Taskbook, T3; Workbook spec, "The section: Taskbook"); absent where none. */
    tasks?: TaskValue[];
    /** The day the founder starts (an ISO date): a founder has a start date only. */
    startDate: string;
    /** The founder's optional Allowance, Commission and Bonus. */
    extras: BusinessExtrasValue;
    /**
     * The founder's Frequency: whether the salary and the hours above
     * are a week's, a month's or a year's; "" is a month. Every
     * calculation converts them to a month.
     */
    period: FounderPeriod;
}

/**
 * One recorded resource.
 *
 * `providerId` and `activityId` are the two ends of this page's
 * cross-references: the first points into 3. Partners & Suppliers (at Partners
 * & Suppliers or Rent), the second at an activity of 2. Activities (at Activity).
 */
export interface BusinessResourceSlotValue {
    id: string;
    name: string;
    quantity: string;
    /** A Staff (Human Resources) card's hours a month they can give (Questions 19, 14): their own row and bar in Capacity & Delivery; "" where not said. */
    hoursAvailable: string;
    /** A Staff card's Leave (holidays 4; Questions 19 s4.17), kept in the Workbook's Taskbook; absent where none. */
    datesAway?: DateAwayValue[];
    /** A Staff card's tasks (the Taskbook, T3); absent where none. */
    tasks?: TaskValue[];
    /** LF3 (Questions 10, stage 4): "Is this person part of your family?" -- "yes", "no", or "" unasked; asked on a paid Staff card of a business that is not a company. */
    family?: "" | "yes" | "no";
    description: string;
    /** One of BUSINESS_RESOURCE_STATUSES' ids, or "". */
    status: string;
    cost: BusinessCostValue;
    /**
     * A provider when the status is "provided"; an External
     * Professional or Partner when it is "professional".
     */
    providerId: string;
    /**
     * The Page 1 Offerings it serves -- Offering's Capability only. One
     * resource, activity or partner can serve several (the same yarn
     * in two collections).
     */
    offeringIds: string[];
    /** A Workspace card (the Workspace category): its type (BUSINESS_WORKSPACE_KINDS' id), the name of an "Other" one, and its optional deposit. */
    workspaceKind: string;
    workspaceKindOther: string;
    deposit: string;
    /**
     * An OFFERING card's category and group (BUSINESS_OFFERING_RESOURCE_GROUPS' ids); "" while it is in "No category" / "No group". An Infrastructure
     * card has neither: the subsection that holds it is its group.
     */
    category: string;
    group: string;
    /** The day the resource starts (an ISO date, "YYYY-MM-DD"); "" while it is not given. Asked on every card. */
    startDate: string;
    /** The day it ends (an ISO date); optional. */
    endDate: string;
    /** The activity chosen at the status Activity (an id of an activity of its place), "" for none. */
    activityId: string;
    /** Years the asset stays useful to the business (it feeds the depreciation line); "" for the group's default. Asked of an asset bought. */
    usefulLife: string;
    /** The equipment has a warranty (information only), and the day it lasts until (an ISO date). */
    warranty: boolean;
    warrantyUntil: string;
    /** The ready-made cost option of its group (costOptionsOf), which sets the billing type and locks the driver; "" until chosen. */
    costOption: string;
    /** Years an intangible asset (an upfront franchise fee) is amortised over; "" until given. */
    amortisationYears: string;
    /** The optional extras of the card (slotExtraKeys). */
    extras: BusinessExtrasValue;
    /** The payment plan of a Per project price. */
    paymentPlan: BusinessPaymentPlan;
    /** The share of the card each linked Offering carries, by Offering id, when several are linked (they total 100%). */
    offeringShares: Record<string, string>;
    /**
     * The statuses added beside the first with the "+": a further supplier of the same resource (the installer, the insurer...), or a further activity.
     * Each is a row of its own.
     */
    extraStatuses: BusinessStatusRow[];
    /** The Insurances card generated for this card when it was made ("" until then; kept when that card is removed, so it is not made again). */
    insuranceId: string;
    /** On a generated Insurances card: the card it insures ("" for any other). */
    insuresId: string;
    /**
     * HOW THE MACHINE WORKS (owner, 2026-12-21/22, "Production activity cards: improvement plan" rules 1 to 5): a Production Machinery or Devices & Tools
     * card only, absent until one of its fields is answered (production.ts reads it).
     */
    machine?: BusinessMachineValue;
    /** A Workspace's or a Workshop & Storage card's floor, in m² (the plan's task 11): what the machines' Floor space is measured against. */
    floorArea?: string;
}

/** The ways a machine is worked ("Who works it?"): one person at a time, a crew together, shared by several each making their own, or by itself. */
export type BusinessMachineWorks = "" | "one" | "crew" | "shared" | "self";

/** The time a Production rate is given in: no Years (a 5-year cask is "300 in 60 Months"). */
export type BusinessRateTime = "mins" | "hrs" | "days" | "weeks" | "months";

/**
 * A machine's own facts (the plan's rules 1 to 5): what it uses for an hour of running, who works it, its Production rate for each Offering it is linked to
 * and the floor it takes.
 */
export interface BusinessMachineValue {
    /** "Needs electricity, gas or fuel to work": ticked, its Hrs are typed on the Production card and its people go in the Production section's Team. */
    powered: boolean;
    /** What one hour of running uses: a Process Utility card's id and the amount in that card's unit, one a row ("" is a row waiting for its card). */
    uses: { id: string; amount: string }[];
    works: BusinessMachineWorks;
    /** A crew together: the people a run needs. */
    crew: string;
    /** Shared by several: the most people at it at once. */
    upTo: string;
    /** Runs by itself with two or more Offerings: can one run hold several of them ("yes"), or one a run ("no"). */
    mixed: "" | "yes" | "no";
    /** The Production rate tick: clear for a helper that makes nothing itself (a kiln vent). */
    rated: boolean;
    /** By Offering id: the good units one run makes, and how long the run takes. */
    rates: Record<string, { units: string; time: string; per: BusinessRateTime }>;
    /** The floor one machine takes with its working room, in m² (× its Qty). */
    floor: string;
}

/** A status row added with the "+" of a card's Status: its own status and the supplier or activity it names. */
export interface BusinessStatusRow {
    id: string;
    /** One of BUSINESS_EXTRA_STATUS_IDS, or "". */
    status: string;
    providerId: string;
    activityId: string;
}

/**
 * One subsection of a resource group: a fixed kind, or a named
 * addition.
 *
 * A fixed kind's id IS the kind's id, never a generated one. The
 * editor has to find a kind's slots while rendering, and a
 * generated id would be a new id on every render -- which is a new
 * card, losing the caret out of whatever was being typed into.
 */
export interface BusinessResourceSubsectionValue {
    id: string;
    /** Only an addition carries one; a fixed kind has its own. */
    name: string;
    slots: BusinessResourceSlotValue[];
}

export type ActivityTiming = "" | "routine" | "one-off";

/** A routine activity's Frequency: its id, its word, the word of its hours' period, and how many times it comes round in an average month. */
export const ACTIVITY_FREQUENCIES = [
    // (Daily: each working day, Monday to Friday -- 5 a week.)
    { id: "daily", label: "Daily", period: "day", perMonth: 5 * 52 / 12 },
    { id: "weekly", label: "Weekly", period: "week", perMonth: 52 / 12 },
    { id: "monthly", label: "Monthly", period: "month", perMonth: 1 },
    { id: "quarterly", label: "Quarterly", period: "quarter", perMonth: 1 / 3 },
    { id: "annually", label: "Annually", period: "year", perMonth: 1 / 12 }
] as const;

/**
 * WHAT A CARD STARTS WITH (the Offering-made cards plan, step 5; owner, 2026-12-27 01:54 UTC+2: the Plan Start leaves the list): Before Opening Date, the date
 * Tiles works out (madeCardDates.ts: worked back from the card it waits for, else the plan's first month); the Opening Date; or On a date, its own Start date.
 */
export const ACTIVITY_STARTS = [{ id: "before", label: "Before Opening Date" }, { id: "opening", label: "Opening Date" }, { id: "date", label: "On a date" }] as const;
/** WHEN A ROUTINE ENDS (step 6): Ongoing; the day before the Opening Date; or On a date, its own End date. */
export const ACTIVITY_ENDS = [{ id: "ongoing", label: "Ongoing" }, { id: "opening", label: "Opening Date" }, { id: "date", label: "On a date" }] as const;
export const ACTIVITY_TIMINGS = [
    { id: "routine", label: "Routine" },
    { id: "one-off", label: "One-off" }
] as const;

export interface BusinessActivityValue {
    id: string;
    /**
     * Its category: "operational", "production", "marketing", "sales" or one the user made (BusinessCapabilityValue.activityCategories). An
     * Infrastructure activity is filed in the category it stands in (that is its truth); an Offering's carries it here. A saved Offering activity without
     * one is read as Production (Operational when a resource of Infrastructure made it).
     */
    category: string;
    name: string;
    description: string;
    /**
     * Founder, partner or provider ids: an activity can take more
     * than one person.
     */
    performerIds: string[];
    /**
     * A founder id -- one responsible person, as specified. The one
     * CHOSEN; where the choice is not the founder's to make (see
     * businessAutoResponsibleId) that rule wins, and this is kept
     * for when it stops applying.
     */
    responsibleId: string;
    /**
     * The Responsible tick, unticked: no responsible by choice (the field
     * is removed for this card, responsibleId is cleared). Absent means
     * ticked, the default. See responsibleIsOff.
     */
    responsibleOff?: boolean;
    completed: boolean;
    /**
     * The Page 1 Offerings it serves -- Offering's Capability only. One
     * resource, activity or partner can serve several (the same yarn
     * in two collections).
     */
    offeringIds: string[];
    /** A Pre-Operational activity's type (BUSINESS_PREOPERATIONAL_TYPES' id), "" for any other. */
    type: string;
    /** The card whose Activity status made it with "+ Add" (its name is written there, and the activity's name is a link back to it); "" for one made on its own. */
    madeBy: string;
    /**
     * ROUTINE OR ONE-OFF (owner, 2026-12-18 09:18 UTC+2: "instead of start and end date let's create routine or event"): a routine repeats at its
     * Frequency from its Start date; a one-off runs from its Start date to its End date. "" until chosen. A card saved before is a one-off when it has
     * an End date, else a monthly routine (what "no End date" meant), so no figure moves.
     */
    timing: ActivityTiming;
    /** A routine's rhythm (ACTIVITY_FREQUENCIES' id), "" until chosen and on a one-off. */
    frequency: string;
    /**
     * WHAT A ROUTINE STARTS WITH (owner, 2026-12-18 10:27 UTC+2: "Routine activities could start as the Plan starts, or the Opening or a specific date"): the
     * Plan Start or the Opening Date, its Start date following that date; absent: On a date, its own Start date. Never on a one-off.
     */
    startsOn?: "before" | "opening";
    /**
     * WHEN A ROUTINE ENDS (ACTIVITY_ENDS; the Offering-made cards plan, step 6): "opening", the day before the Opening Date, its End date following it; "date",
     * its own End date; absent: Ongoing. Never on a one-off.
     */
    endsOn?: "opening" | "date";
    /** The day it starts (an ISO date); asked on every card. */
    startDate: string;
    /** The day a one-off ends (an ISO date); on a routine, the day it ends (endsOn) or Ended on (Completed), else "". */
    endDate: string;
    /** The share of the card each linked Offering carries, by Offering id, when several are linked (they total 100%). */
    offeringShares: Record<string, string>;
    /** The resources the activity uses (the Resources tick), each with the units of it the activity takes when it has units. */
    resources: BusinessActivityResource[];
    /** How many people each performer is, by performer id ("" is one). */
    performerPeople: Record<string, string>;
    /**
     * THE HOURS IT TAKES, by performer id (the time budget, T1; owner, 2026-12-15 13:10 UTC+2): a routine's hours each time its Frequency comes round (a
     * day, a week, a month, a quarter, a year); a one-off's in all, spread over its months. Absent or "" is not given. Read by activityHoursByPerson.
     */
    hours?: Record<string, string>;
    /**
     * WHEN IT STARTS, by person id (the Taskbook, T9; owner, 2026-12-18 09:39 UTC+2: "the user should be able to set when each activity start (set them all the
     * same hr, or each having its own)"): "HH:MM", set on the person's row of the Taskbook's Activities; absent or "" follows the person's Usual Start.
     */
    startTimes?: Record<string, string>;
    /**
     * WHERE ITS HOURS GO, by person id (the Taskbook, T8; activityPlacement.ts): a weekly routine's hours by weekday, a key day and its month, a one-off's
     * hours by date. Set in the Taskbook's Activities; absent until placed (a weekly routine is then spread over the open weekdays, a one-off over its days).
     */
    placements?: Record<string, ActivityPlacementValue>;
    /**
     * THE WORK A CUSTOMER CHANNEL NEEDS (the channels plan, Part B; owner, 2026-12-19 00:27 UTC+2: channels make only the ten activity cards): the id of the
     * one it stands for ("A1" to "A10", CHANNEL_ACTIVITIES in channelActivities.ts), on the card the channels made or on the founder's own card used
     * instead. Absent on every other card.
     */
    channelActivity?: string;
    /**
     * THE WORK AN OFFERING NEEDS (the Offering-made cards plan; owner's go 2026-12-27 06:33 UTC+2): the card it stands for and the Offering it was made for,
     * "make:offering-1" (OFFERING_ACTIVITIES in offeringActivities.ts), on the card the Offering's answers made or on the founder's own card used instead.
     * Absent on every other card.
     */
    offeringActivity?: string;
    /**
     * PRODUCTION (owner, 2026-12-20 03:58 UTC+2, the Production section of a Production activity; "Resources that run by themselves" s7): the machine,
     * device, booked room or space the run takes (the Unit), its hours for the card's period, its Rate (units made in hours) and the inputs a run uses.
     * Absent while the Production tick is off. Offering's Capability only, with one linked Offering (production.ts).
     */
    production?: BusinessActivityProduction;
}

/**
 * The Production section of an activity card. The materials' amounts a unit are not kept here: they are the linked Offering's Delivery card `needs`
 * (DV17), one place for the amount every cost reads.
 */
export interface BusinessActivityProduction {
    /** The Unit's card id (an Offering's Production Machinery, Devices & Tools, Site Hire or Workshop & Storage card); "" until chosen. */
    unitId: string;
    /** The Unit's hours for the card's period (a day, a week ... or in all), as typed. */
    hours: string;
    /** The Rate: units made ... */
    rateUnits: string;
    /** ... in these hours (set-up, warm-up and cooling included; good units only). */
    rateHours: string;
    /** The inputs a run uses: Materials & Stock, Platforms & APIs and Licences card ids, one a row ("" is a row waiting for its card). */
    inputs: string[];
    /**
     * THE FURTHER UNIT ROWS (the plan's rule 6): another of the same Unit, up to its card's Qty, each with its own Hrs; or a helper machine whose Production
     * rate is clear (a kiln vent), whose Hrs follow the first row's while `linked` is on.
     */
    more?: { id: string; hours: string; linked?: boolean }[];
    /**
     * HOW MANY OF THE UNIT THE CARD RUNS (owner, 2026-12-22: "place a Qty in front of the cell, if the machine card has more than 1. Its amount cannot go
     * above the available numbers of the machines"): each runs the Unit's Hrs; empty is one. Asked only where the Unit's card has a Qty over 1.
     */
    qty?: string;
}

export interface BusinessActivityCategoryValue {
    id: string;
    /** Only an added category carries one. */
    name: string;
    activities: BusinessActivityValue[];
}

/**
 * A CATEGORY the user keeps (Partners & Suppliers': "Legal", "Couriers" ...): an id and the name he typed under "Other". The built-in categories
 * (Partners, Providers) are not stored here.
 */
export interface BusinessCategoryValue {
    id: string;
    name: string;
}

export interface BusinessPartnerValue {
    id: string;
    /**
     * Its category: "partners", "providers" or a category the user made (BusinessCapabilityValue.partnerCategories). A saved card without one is read
     * as the list it is in (professionals: Partners, providers: Providers), so nothing is lost.
     */
    category: string;
    name: string;
    description: string;
    /** Its group within the type (BUSINESS_PARTNER_GROUPS' id), "" while it is in "No group". */
    group: string;
    /** The ready-made cost option of its group (costOptionsOf), which sets the billing type and locks the driver; "" until chosen. */
    costOption: string;
    /** A supplier connected to a rented vehicle: how many vehicles its price is for ("" is one). */
    quantity: string;
    /** A Partner's or Supplier's hours a month they can give (Questions 19, 14): their own row and bar in Capacity & Delivery; "" where not said. */
    hoursAvailable: string;
    /** A Supplier's lead time in weeks (DV13): added to the Calendar Time of an Offering it can hold up; "" where not said. */
    leadDays: string;
    /** When the supplier is paid (S1, PAID_TERMS' id): absent is On delivery, the month the cost falls; kept only once chosen. */
    paid?: string;
    /** The days a Custom Paid term types (paidDays), whole days up to PAID_CUSTOM_MAX_DAYS; kept only with "custom". */
    paidCustom?: string;
    /** A producer's goods come from abroad (change 4): its Duties on import and Clearance & handling are asked; kept only once ticked. */
    imported?: boolean;
    /** The optional extras of the card (partnerExtraKeys). */
    extras: BusinessExtrasValue;
    /** The payment plan of a Per project price. */
    paymentPlan: BusinessPaymentPlan;
    /** The share of the card each linked Offering carries, by Offering id, when several are linked (they total 100%). */
    offeringShares: Record<string, string>;
    /** The card whose Status made it with "Other…" (made for that card's Offerings and start); "" for one made on its own. */
    madeBy: string;
    /** The day it starts (an ISO date); asked on every card. */
    startDate: string;
    /** The day it ends (an ISO date); optional. */
    endDate: string;
    /** A founder id: who contacts and coordinates them. */
    responsibleId: string;
    /** The Responsible tick, unticked: no responsible by choice. Absent means ticked. */
    responsibleOff?: boolean;
    cost: BusinessCostValue;
    /**
     * The Page 1 Offerings it serves -- Offering's Capability only. One
     * resource, activity or partner can serve several (the same yarn
     * in two collections).
     */
    offeringIds: string[];
}

/**
 * The whole page.
 *
 * Founders and the Workspace belong to Infrastructure alone -- they
 * are A and B of its Resources, and an Offering does not have its
 * own founders -- so they sit at the top rather than inside a
 * section.
 *
 * Infrastructure's Resources and Activities are grouped (C-F, A-E);
 * Offering's Capability's are flat lists, as its own part of the
 * specification writes them. Both split their Partnerships into
 * professionals and providers, because both sections' status lists
 * send the reader to "A. External Professionals & Partners or
 * B. Providers".
 */
/**
 * A Workspace as the cost model, the exports and the tiles read it: a RESOURCE CARD of the built-in "Workspace" category (resources.workspace), seen through
 * `workspacesOf`. It is not stored apart: a card whose Category is Workspace is the one Resource card with the Workspace form's fields in it (its type, its
 * deposit), and it keeps its id when its Category is changed.
 */
export interface BusinessWorkspaceValue {
    id: string;
    /** The card's name: its type's label ("Dedicated Workspace"), or what the founder wrote. */
    name: string;
    /** One of BUSINESS_WORKSPACE_KINDS' ids, or "". */
    kind: string;
    kindOther: string;
    status: string;
    cost: BusinessCostValue;
    providerId: string;
    /**
     * An optional deposit on the Workspace (an amount, in the cost's
     * currency), meaningful at Costs only. "" = none. The Financial
     * Foundation gathers it as a one-time Deposit asset.
     */
    deposit: string;
}

export interface BusinessCapabilityValue {

    /** BUSINESS_CAPABILITY_FORMAT_VERSION once read; an answer saved before it is moved to the current categories when it is read. */
    formatVersion?: number;

    founders: BusinessFounderValue[];

    /** The Opening Hours (the Taskbook, T6; openingHours.ts); absent until set in the Taskbook. */
    openingHours?: OpeningHoursValue;

    /** Each person's Usual Start ("HH:MM"), by founder, staff or partner id (the Taskbook, T9): when their activities start where a row has no Start Time. */
    usualStarts?: Record<string, string>;

    /** The Taskbook's break, one time for everyone (taskbookBreaks.ts); absent until set in the Taskbook. */
    breaks?: TaskbookBreaksValue;

    /** Each session Offering's day in the week and whether its people take it by turn, by Offering id (the Taskbook; activityPlacement.ts). */
    sessions?: Record<string, SessionPlacementValue>;

    /** The Taskbook's changes to work that comes down from an earlier section, or to one date's work (the organisation planner, taskbookPlan.ts). */
    taskbookChanges?: TaskbookChange[];

    /** C-F, by group id (and the Workspace category: its cards are read through `workspacesOf`). */
    resources: Record<string, BusinessResourceSubsectionValue[]>;

    activities: BusinessActivityCategoryValue[];

    professionals: BusinessPartnerValue[];

    providers: BusinessPartnerValue[];

    /** The categories of Partners & Suppliers the user has made (under "Other"), shared by Infrastructure's and Offering's cards. */
    partnerCategories: BusinessCategoryValue[];

    /** The categories of activities the user has made (under "Other"), shared by Infrastructure's and Offering's activities. */
    activityCategories: BusinessCategoryValue[];

    offering: {
        resources: BusinessResourceSlotValue[];
        activities: BusinessActivityValue[];
        professionals: BusinessPartnerValue[];
        providers: BusinessPartnerValue[];
    };

    /**
     * How each Offering is delivered, by Offering id: the effort one
     * unit takes, how long, and by whom (see DemandCapacity.ts).
     */
    delivery: Record<string, DeliveryValue>;

    /**
     * LC1, "Which skills does the business still need?" (Capacity & Delivery; owner, 2026-11-16 20:39): the SKILLS ids ticked (capability/skills.ts); absent
     * until first saved, when the Legal Entity's Gaps and Cover are read into it (skillsOf).
     */
    skillsNeeded?: string[];
    /** The skills written under Other, one a row. */
    skillsOther?: string[];
    /** The Skills band's Notes (the Legal Entity's Cover text, read once). */
    skillsNotes?: string;

    /** The channel activities ("A1" to "A10") the channels have made, so one the founder deletes is not made again (withChannelActivities). */
    channelActivitiesMade?: string[];
    /** The Offering-made activities ("make:offering-1") made so far, so one the founder deletes is not made again for that Offering (withOfferingActivities). */
    offeringActivitiesMade?: string[];

}

/**
 * What one founder is responsible for: the name of every activity
 * assigned to them, in page order, and whether it is completed.
 *
 * "This list is developed automatically" -- so it is derived here
 * and shown read-only under the founder, never typed. An activity
 * names its responsible founder; the founder does not name their
 * activities, or the same fact would be recorded twice and be free
 * to disagree with itself.
 */
/** One thing a founder is responsible for: where it stands (Infrastructure, Offering, the Legal Entity) and what it is. */
export interface FounderResponsibility {
    id: string;
    name: string;
    completed: boolean;
    scope: "infrastructure" | "offering" | "legal";
    kind: "activity" | "partner" | "supplier" | "legal";
    /** Whether the founder is Responsible for it (an activity the founder only works on, in its Team, is not: the founder card's one list; owner, 2026-11-19 00:04). */
    responsible: boolean;
}
