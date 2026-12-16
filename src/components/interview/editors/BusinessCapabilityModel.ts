import { BUSINESS_ACTIVITY_CATEGORIES, DERIVED_ACTIVITY_CATEGORY, BUSINESS_RESOURCE_GROUPS, frequencyIdsOf, unitsOf, BusinessActivityValue, BusinessCapabilityValue, BusinessCostValue, BusinessPartnerValue, BusinessResourceSlotValue, createBusinessActivity, createBusinessPartner, createBusinessResourceSlot } from "../../../framework/engine/answers/AnswerUtils.ts";
import { DeliveryValue } from "../../../framework/engine/DemandCapacity.ts";
import { parseDecimal } from "../../../framework/engine/financial/Amounts.ts";
import { SOURCES } from "../../../framework/engine/Sources.ts";
import { InfoPoint } from "../fields/InfoNote.tsx";

/** The pure part of the Business Capability page (page 3): its texts, constants and the functions that change its answer; the editor (BusinessCapabilityEditor.tsx) draws it. */

/**
 * The guidance and help this page carries.
 *
 * Every explanation behind an "i" is the specification's own
 * (docs/03-specifications/03-business-system/04-infrastructure-and-capability.md);
 * the guidance above the process line is this page's, as every
 * page writes its own.
 */
/** The last choice of an Activity status's list: it makes a new activity (named in the box that appears). */
export const ADD_ACTIVITY = "+ Add";

export const SECTIONS = {

    infrastructure: {
        instructions: [
            // (Each "i" on the part it explains (owner, 2026-12-16; Interface 9 s3.7): what each resource needs is its Status's "i", an activity's Responsible explains itself.)
            "Record the resources, activities, partners and suppliers the organisation needs to establish, operate and deliver."
        ],
        note: [
            "Existing or planned resources, activities, partners and suppliers the organisation needs to establish, operate, and deliver."
        ],
        resources: ["Physical and digital resources the organisation needs to operate."],
        workspace: ["Where the organisation's work is carried out."],
        responsibilities: ["Every card this founder works on, as a Team member, or answers for, as its Responsible (marked). The list builds itself from those cards."],
        activities: [
            "Add activities directly or create them from resources marked Activity."
        ],
        partnerships: [
            "Add Partners & Suppliers directly or create them from Resources or Activities."
        ],
        professionals: [
            "People or firms engaged for work the founders cannot or should not do."
        ],
        providers: [
            "Businesses or services that supply the organisation with resources."
        ]
    },

    offering: {
        instructions: [
            "Record what each Offering needs on top of the organisation's own infrastructure, and link it to that Offering.",
            "Identify opportunities to eliminate, share, obtain for free, or source them at the best value.",
            "Use the results to compare offering options and make better decisions."
        ],
        note: [
            "What each Offering needs on top of the organisation's own infrastructure: its resources, activities, partners and suppliers, and how it is delivered."
        ]
    }
};

/**
 * What the capacity fields say behind their "i": the founders' hours
 * on each Founder card, and 4. Delivery under Offering's Capability.
 */
/** The "i" of an activity's Resources: where its costs are recorded (moved from the Activities tile's "i", owner, 2026-12-16; Interface 9 s3.7). */
export const ACTIVITY_RESOURCES_HELP = ["Activities do not record costs directly. Any resulting cost is recorded under the relevant Resource, Partner or Supplier."];

/** The Team of an activity (owner, 2026-11-16 20:22: "Team" for "Performer"), its "i". */
export const TEAM_HELP = ["Who does this work: founders, staff, partners or suppliers."];

/** What an activity's Team can make, and its line at the end of its group in the picker. */
export type TeamKind = "staff" | "partner" | "supplier";
export const NEW_TEAM_CARD: Readonly<Record<TeamKind, string>> = { staff: "+ New staff card", partner: "+ New partner card", supplier: "+ New supplier card" };

/** The "i" of an Activity's Working Hours, by person (the time budget, T1; Questions 19 s4.7). */
export const ACTIVITY_HOURS_HELP = [
    "The hours each person of its Team gives it: a month while it has no end date, in all when it has one, spread over its months.",
    "They come out of that person's working hours, before the hours left for delivering Offerings."
];

export const DELIVERY_HELP = {
    section: [
        "The capacity the founders have, the skills the business still needs, and how each Offering is delivered: the hours one unit takes, how long it takes, and who delivers it.",
        "Every Offering has its card here. Leave a card empty if it does not apply."
    ],
    hours: [
        "Working hours available: about 40 a week (about 173 a month) full-time, fewer while employed elsewhere.",
        "The hours for delivering Offerings are worked out from them: less your Weeks Off, less the hours your ongoing activities take."
    ],
    // (The time budget, T2; owner, 2026-12-15 13:10 UTC+2; Questions 19 s4.8. Its first line by country: weeksOffInfo, holidays 5.)
    timeOff: [
        "An employee's paid leave has a legal least, so a staff member's Weeks Off never go under it; a founder sets their own."
    ],
    period: ["The period of the salary and the working hours: a week, a month or a year, whichever you know. Every calculation turns them into a month: a week's at 52 ÷ 12 ≈ 4.33 weeks a month (40 h a week is about 173 h a month), a year's divided by 12."],
    mode: [
        { title: "Per unit", text: "Done once for each unit sold (a project, a product, a session), over its Calendar Time in weeks." },
        { title: "Every month", text: "Ongoing work for each active client every month (a retainer, a subscription). It has no Calendar Time, and it uses founders' hours first." },
        "Match how customers buy under Sales Forecast on Foundation & Engagement: an Offering bought every month is delivered every month."
    ],
    recurring: ["A subscription or retainer is served every period. Give each client's hours a week or a month; weekly hours become monthly at about 4.33 weeks a month."],
    effort: [
        "The working hours one unit of this Offering takes, by each person who works on it.",
        "Founders' hours count against their capacity. The hours of staff, partners and suppliers are delivered, and paid for, outside it: their cost is recorded on their own card.",
        "To share the work, add a Staff card under Resources › Human Resources, or a partner or supplier under Partners & Suppliers, and link it to this Offering."
    ],
    capacity: [
        "The budgets below compare this with the hours each Offering's expected sales need.",
        "Recurring work (subscriptions, retainers) uses founders' hours first; what remains is flexible capacity for the other Offerings."
    ],
    expected: ["The expected sales are the Offering's, from Sales Forecast on Foundation & Engagement."],
    unit: [
        "One unit is one sale: one project, one product, one session.",
        "For a recurring Offering (a subscription or retainer), one unit is each client, each month: the hours one active client takes a month."
    ],
    duration: ["From start to finish, including waiting for the client: approvals, access, feedback. Not working time: it is not added to the hours, and only sets the pace (hours a week) and how many run at once."],
    /** DV12, What can hold up delivery? */
    holdUps: ["Think about what slows you down when orders pick up: a machine or room, or materials arriving. Tick each one that applies."],
    /** DV6. */
    perSession: [
        "The most customers one session serves: a class of 8 in a 3-hour session takes about 23 minutes a customer. Expected sales count customers; the hours count sessions."
    ],
    /** DV9 and DV10. */
    batch: [
        "The time one batch takes to set up (warping a loom, firing a kiln, preparing a kitchen) and the units it makes. Bigger batches spread the set-up over more units."
    ],
    /** DV7 and DV8. */
    equipment: [
        "The equipment or room each unit needs while it runs, and how many units it holds at once. A loom, a kiln or a treatment room often sets the pace while the founders still have hours.",
        "Based on: Little's Law {littlesLaw}; Choo, Project Production Institute (2016)."
    ],
    /** What one sale uses, and the resource that limits the sales (owner, 2026-12-14 07:40 UTC+2). */
    limit: [
        { title: "Formula", text: "Sales a month it allows = What it can give a month ÷ What one sale uses" },
        "Each resource one sale uses, on its own: the founders' delivery hours, a staff member's working hours or a partner's hours a month, and the equipment's places over the weeks each sale holds one. The smallest is the limit, as if this were the only Offering.",
        "Use the limit for the Offerings that earn most per hour of it first. Add to it (more hours, a second machine) only after that, and in step with confirmed sales.",
        { title: "Based on", source: SOURCES.throughputConstraints }
    ] as InfoPoint[]
};

/** A founder's Frequency: the period of the salary and the hours. */
export const FOUNDER_FREQUENCIES = [
    { id: "week", label: "Weekly" },
    { id: "month", label: "Monthly" },
    { id: "year", label: "Annually" }
] as const;

/** The weekly-to-monthly hours conversion, its "i" beside "a month". */
export const HOURS_PER_MONTH_HELP: InfoPoint[] = [
    { title: "Formula", text: "Monthly hours = Weekly hours × 52 ÷ 12" },
    "A year has 52 weeks and 12 months, so an average month has about 4.33 weeks.",
    { title: "Source", source: SOURCES.weeksToMonths }
];


/** Hours as the capacity lines give them: whole from 10, under it whole or a decimal with exactly two digits (Design 2, decimals app-wide: 2.5 reads 2.50). */
export function formatHours(hours: number): string {
    const rounded = hours < 10 ? Math.round(hours * 100) / 100 : Math.round(hours);
    return Number.isInteger(rounded) ? rounded.toLocaleString("en-GB") : rounded.toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

const FULL_MONTHS: Record<string, string> = { Jan: "January", Feb: "February", Mar: "March", Apr: "April", May: "May", Jun: "June", Jul: "July", Aug: "August", Sep: "September", Oct: "October", Nov: "November", Dec: "December" };

/** A plan month's label with its month in full: "Mar 2027" reads "March 2027" (Design 2 s16, "Reading for everyone"). */
export function fullMonthLabel(label: string): string {
    return label.replace(/^[A-Z][a-z]{2}/, short => FULL_MONTHS[short] ?? short);
}

/**
 * THE WEEKS OFF "i", BY COUNTRY (the merged time plan, holidays 5; Questions 19 s4.18): in GB the leave holds the bank holidays (GOV.UK, "Holiday entitlement");
 * in the other five countries public holidays come on top. Then how the weeks fall in the months. `who`: "you" on a Founder card, "they" on a Staff card.
 */
export function weeksOffInfo(country: string, who: "you" | "they"): string[] {
    const away = "The weeks a year " + who + " are away from work";
    const first = country === "GB"
        ? away + ", bank holidays included."
        : ["IE", "US", "CA", "AU", "NZ"].includes(country) ? away + ". Public holidays come on top." : away + ".";
    return [first, "Each month takes its own public holidays and dated Holidays; the rest of the weeks spread over the year. They come out of " + (who === "you" ? "your" : "their") + " working hours before anything else."];
}

/**
 * THE DELIVERY HOURS LINE (the time budget, T7; Questions 19 s4.9), under a Founder card's hours: "About 129 hours a month for delivery: 160 working, less
 * 17 for weeks off, less 14 for activities." Only the parts there are.
 */
export function deliveryHoursLine(working: number, timeOff: string | undefined, activities: number, delivery: number, publicHolidays = false): string {
    const weeks = Number.parseFloat(timeOff ?? "");
    const off = Number.isFinite(weeks) && weeks > 0 ? working * Math.min(52, weeks) / 52 : 0;
    const parts = [
        ...(off > 0 ? ["less " + formatHours(off) + (publicHolidays ? " for weeks off and public holidays" : " for weeks off")] : []),
        ...(activities > 0 ? ["less " + formatHours(activities) + " for activities"] : [])
    ];
    return "About " + formatHours(delivery) + " hours a month for delivery" + (parts.length > 0 ? ": " + formatHours(working) + " working, " + parts.join(", ") : "") + ".";
}

/** Hours said as a word, never "h" (Design 2 s16, "Reading for everyone", item 4): "1 hour", "2.50 hours". */
export function hoursText(hours: number): string {
    const shown = formatHours(hours);
    return shown + (shown === "1" ? " hour" : " hours");
}

/**
 * A number of hours as typed; null when there is none. Read as the
 * engine reads it (see DemandCapacity.ts), so "12,5" saved before the
 * box took only digits is 12.5 here too.
 */
export function readHours(text: string | undefined): number | null {
    return parseDecimal(text ?? "");
}

/** Whether a Delivery holds nothing typed, and need not be stored. */
export function deliveryIsEmpty(delivery: DeliveryValue): boolean {
    return Object.keys(delivery.hours).length === 0 &&
        delivery.effort.trim() === "" &&
        delivery.duration.trim() === "" &&
        delivery.constraints.trim() === "" &&
        [delivery.perSession, delivery.batchSetup, delivery.batchUnits, delivery.equipmentId, delivery.holdsAtOnce, delivery.supplierId].every(text => text.trim() === "") &&
        delivery.holdUps.length === 0 && delivery.holdUpsOther.every(row => row.trim() === "");
}


/** Which activity categories the page opens with, by id. */
export const FIXED_ACTIVITY_IDS: ReadonlySet<string> =
    new Set(BUSINESS_ACTIVITY_CATEGORIES.map(category => category.id));

/**
 * 2. Activities: making and running the thing, then selling it,
 * numbered 1 to 4 and drawn as four tiles, two by two. A category the
 * founder added earlier is drawn as a tile after them while it holds
 * activities.
 */
export const ACTIVITY_CATEGORY_ORDER: readonly string[] =
    ["pre-operational", "operational"];

/** The two sections of this page, as the value stores them. */
export type Scope = "infrastructure" | "offering";

/**
 * A NEW ACTIVITY, made with "Other…" under a card's Activity status: filed in its place's first category (Operational in Infrastructure, Production in the
 * Offering), starting when the card does, for the card's Offerings -- and, with exactly one named founder, theirs (its Team and Responsible). With
 * several founders it is left to be assigned (the Review page lists it until then).
 */
export function newActivityFor(scope: Scope, startDate: string, offeringIds: readonly string[], founderIds: readonly string[] = [], madeBy = ""): BusinessActivityValue {
    const soleFounder = founderIds.length === 1 ? founderIds[0] : "";
    return {
        ...createBusinessActivity(DERIVED_ACTIVITY_CATEGORY[scope]),
        madeBy,
        startDate,
        offeringIds: scope === "offering" ? [...offeringIds] : [],
        ...(soleFounder ? { performerIds: [soleFounder], responsibleId: soleFounder } : {})
    };
}

/** The day a card starts (a resource, an activity), "" where it is not found: what a card MADE from it starts on. */
/** A card that changes its category or its group starts its Frequency again: "Select" (empty), or the one frequency its new group offers (nothing is chosen where nothing is to choose). Its unit and a named "other" frequency go with it; the price stays. */
export function costInGroup(cost: BusinessCostValue, place: Scope, groupId: string): BusinessCostValue {
    const offered = groupId && groupId !== NO_GROUP ? frequencyIdsOf(place, groupId) : [];
    const sole = offered.length === 1 ? offered[0] : "";
    return { ...cost, frequency: sole, frequencyOther: "", unit: sole === "per-unit" ? (unitsOf(place, groupId)[0] ?? "unit") : "" };
}

export function startOfCard(capability: BusinessCapabilityValue, id: string): string {
    const slots = [...Object.values(capability.resources).flatMap(subsections => subsections.flatMap(subsection => subsection.slots)), ...capability.offering.resources];
    const activities = [...capability.activities.flatMap(category => category.activities), ...capability.offering.activities];
    return slots.find(slot => slot.id === id)?.startDate ?? activities.find(activity => activity.id === id)?.startDate ?? "";
}

/** The page with an activity added to its place. */
export function withActivity(capability: BusinessCapabilityValue, scope: Scope, activity: BusinessActivityValue): BusinessCapabilityValue {
    if (scope === "offering") {
        return { ...capability, offering: { ...capability.offering, activities: [...capability.offering.activities, activity] } };
    }
    const known = capability.activities.some(category => category.id === activity.category);
    return {
        ...capability,
        activities: known
            ? capability.activities.map(category => category.id === activity.category ? { ...category, activities: [...category.activities, activity] } : category)
            : [...capability.activities, { id: activity.category, name: "", activities: [activity] }]
    };
}

/** The page with one activity patched, wherever it is. */
export function withActivityPatched(capability: BusinessCapabilityValue, id: string, patch: Partial<BusinessActivityValue>): BusinessCapabilityValue {
    const map = (list: BusinessActivityValue[]) => list.map(entry => entry.id === id ? { ...entry, ...patch } : entry);
    return {
        ...capability,
        activities: capability.activities.map(category => ({ ...category, activities: map(category.activities) })),
        offering: { ...capability.offering, activities: map(capability.offering.activities) }
    };
}

/** A slot patched wherever it is filed. */
export function patchSlot(base: BusinessCapabilityValue, id: string, patch: Partial<BusinessResourceSlotValue>): BusinessCapabilityValue {
    const mapSlots = (slots: BusinessResourceSlotValue[]) => slots.map(slot => slot.id === id ? { ...slot, ...patch } : slot);
    return {
        ...base,
        resources: Object.fromEntries(Object.entries(base.resources).map(([group, subsections]) => [
            group,
            subsections.map(subsection => subsection.slots.some(slot => slot.id === id) ? { ...subsection, slots: mapSlots(subsection.slots) } : subsection)
        ])),
        offering: { ...base.offering, resources: mapSlots(base.offering.resources) }
    };
}

/** A slot removed wherever it is filed. */
export function removeSlot(base: BusinessCapabilityValue, id: string): BusinessCapabilityValue {
    const keep = (slots: BusinessResourceSlotValue[]) => slots.filter(slot => slot.id !== id);
    return {
        ...base,
        resources: Object.fromEntries(Object.entries(base.resources).map(([group, subsections]) => [
            group,
            subsections.map(subsection => subsection.slots.some(slot => slot.id === id) ? { ...subsection, slots: keep(subsection.slots) } : subsection)
        ])),
        offering: { ...base.offering, resources: keep(base.offering.resources) }
    };
}

/**
 * The last option of a provider or partner picker: one not listed
 * yet. The ellipsis keeps it apart from a partner somebody named
 * "Other", and says choosing it asks for more.
 */
export const OTHER_PARTNER = "Other…";

/** The id prefix of a Provided resource's provider that is the Workspace ("workspace:dedicated"). */
export const WORKSPACE_PROVIDER = "workspace:";

/** Where a NEW Resource card is filed until the founder chooses its Category (and then its Group): it is incomplete till then. */
export const NO_CATEGORY = "unassigned";
export const NO_GROUP = "unassigned";

/** The groups whose cards carry a warranty (equipment), and the ones with a contract's own rate. */
export const WARRANTY_GROUPS: readonly string[] = ["devices-tools", "production-machinery"];

/** Every fixed subsection id across all four resource groups. */
export const FIXED_KIND_IDS: ReadonlySet<string> = new Set(
    BUSINESS_RESOURCE_GROUPS.flatMap(group => group.kinds.map(kind => kind.id))
);

/**
 * True while a card holds nothing the user wrote: every field as a fresh card's (only its id
 * differs). A card left like this when its box is closed is removed again (CardBoxes).
 */
function sameAsFresh<T extends { id: string }>(card: T | undefined, fresh: T): boolean {
    return card !== undefined && JSON.stringify({ ...card, id: "" }) === JSON.stringify({ ...fresh, id: "" });
}

// (An Offering card's category and group are where it stands, not something the user wrote.)
export const blankSlot = (slot: BusinessResourceSlotValue | undefined) => sameAsFresh(slot && { ...slot, category: "", group: "" }, createBusinessResourceSlot());
// (Its category, and its group where it was added inside one -- a "+" under Pre-Operational --, are where it stands, not something the user wrote: a card left
// with nothing written is taken away (layout rules section 11, "An empty card is taken away when it is left"; owner, 2026-12-03 11:09 UTC+2: "I have said,
// empty cards, should be deleted!" -- a card added in its group stayed, its name and Responsible marked missing).)
export const blankActivity = (activity: BusinessActivityValue | undefined) => sameAsFresh(activity && { ...activity, category: "", type: "" }, createBusinessActivity());
// (A partner's group is where it stands -- the type's one group, filed on its own -- not something the user wrote.)
export const blankPartner = (partner: BusinessPartnerValue | undefined) => sameAsFresh(partner && { ...partner, group: "" }, createBusinessPartner("", partner?.category ?? ""));

/**
 * The subcategory names drawn on TWO LINES, in the list of their tile and as the title of their box: a forced break after a fixed word
 * ("Conditioning" and "& Communication" start the second line). The stored id is the subcategory's; the label is read as it was.
 */
const SUBCATEGORY_BREAKS: Readonly<Record<string, string>> = {
    "Cooling & Air Conditioning": "Cooling & Air\nConditioning",
    "Online Presence & Communication": "Online Presence\n& Communication"
};

export const withBreak = (label: string): string => SUBCATEGORY_BREAKS[label] ?? label;
