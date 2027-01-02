import { hoursMinutesText } from "../../controls/hoursInput.ts";
import { DELIVERY_TEAM_GROUP_ID, BUSINESS_ACTIVITY_CATEGORIES, DERIVED_ACTIVITY_CATEGORY, BUSINESS_RESOURCE_GROUPS, frequencyIdsOf, unitsOf, BusinessActivityValue, BusinessCapabilityValue, BusinessCostValue, BusinessPartnerValue, BusinessResourceSlotValue, createBusinessActivity, createBusinessPartner, createBusinessResourceSlot, todayIsoDate, ACTIVITY_FREQUENCIES } from "../../../framework/engine/answers/AnswerUtils.ts";
import { figureChecked, figurePeriods, leastTimeOffWeeks, legalFigureWhere } from "../../../framework/engine/legal/LegalFigures.ts";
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

/**
 * THE PRODUCTION SECTION'S "i" (owner, 2026-12-20 03:58 UTC+2, "i where it is necessary"): its purpose, the Rate's meaning, and what the inputs carry.
 */
export const PRODUCTION_HELP = [
    "The Unit that makes this Offering, its hours and what each unit uses: what the card makes follows from them. A machine makes whole runs, and work by hand carries over to the next period.",
    "Loading, unloading and finishing are their own activity cards."
];
export const PRODUCTION_UNIT_HELP = [
    "The machine, device, booked room or space that makes this Offering, with its Hrs for the card's period.",
    "More of the same machine are rows of their own, each with its Hrs, up to its Qty.",
    "A helper that makes nothing itself, as a fume extractor, runs in the Unit's Hrs or its own.",
    "Its rate, who works it and what it uses are on its own card."
];
export const PRODUCTION_RATE_HELP = [
    "The units one run makes, in the time it takes: 1 in 4 for a print, 40 in 32 for a dryer load.",
    "Count good units only, and include set-up, warm-up and cooling in the hours."
];
export const PRODUCTION_INPUTS_HELP = [
    "What each unit uses up: materials in the unit of their card, the platforms and APIs it runs through, the licences it copies, and work a Supplier does on each unit.",
    "A material's amount includes what failed runs use. It is the same figure as on the Offering's Delivery card, and its cost a sale follows it.",
    "What a machine burns or draws comes from its own card, under the Unit rows."
];

/** The Team of an activity (owner, 2026-11-16 20:22: "Team" for "Performer"), its "i". */
export const TEAM_HELP = ["Who does this work: founders, staff, partners or suppliers."];

/** What an activity's Team can make, and its line at the end of its group in the picker. */
export type TeamKind = "staff" | "partner" | "supplier";
export const NEW_TEAM_CARD: Readonly<Record<TeamKind, string>> = { staff: "+ New staff card", partner: "+ New partner card", supplier: "+ New supplier card" };

/** The "i" of an Activity's Working Hours, by person (the time budget, T1; Questions 19 s4.7). */
export const ACTIVITY_HOURS_HELP = [
    "The hours each person of its Team gives it: for a routine, each time it comes round (a day, a week, a month, a quarter or a year). For a one-off, in all, spread over its months.",
    "A founder's add up to their month with the delivery their sales need. A staff member's come out of their Working Hours before delivery."
];

export const DELIVERY_HELP = {
    section: [
        "How each Offering is delivered: the hours one unit takes, how long it takes, and who delivers it, then each person's month at the expected sales, and the skills the business still needs.",
        "Every Offering has its card here. Leave a card empty if it does not apply."
    ],
    period: ["The period of the salary: a week, a month or a year, whichever you know. Every calculation turns it into a month: a week's at 52 ÷ 12 ≈ 4.33 weeks a month, a year's divided by 12."],
    mode: [
        { title: "Per unit", text: "Done once for each unit sold (a project, a product, a session), over its Calendar Time in weeks." },
        { title: "Every month", text: "Ongoing work for each active client every month (a retainer, a subscription). It has no Calendar Time, and it is served first." },
        "Match how customers buy under Sales Forecast on Foundation & Engagement: an Offering bought every month is delivered every month."
    ],
    recurring: ["A subscription or retainer is served every period. Give each client's hours a week or a month. Weekly hours become monthly at about 4.33 weeks a month."],
    effort: [
        "The working hours one unit of this Offering needs, whoever does them: one product, one project, one session, or each client a month.",
        "Who does them comes from the Team hours of its Make the products, Deliver the service or Production card, which share this total. The card plans the hours, this total says what the sales need: they are compared, never added.",
        "To share the work, add a Staff card under Resources › Human Resources, or a partner or supplier under Partners & Suppliers, and put them in the card's Team."
    ],
    expected: ["The expected sales are the Offering's, from Sales Forecast on Foundation & Engagement."],
    unit: [
        "One unit is one sale: one project, one product, one session.",
        "For a recurring Offering (a subscription or retainer), one unit is each client, each month: the hours one active client takes a month."
    ],
    duration: ["From start to finish, including waiting for the client: approvals, access, feedback. Not working time: it is not added to the hours, and only sets the pace (hours a week) and how many run at once."],
    /** DV12, What can hold up delivery? */
    holdUps: ["Think about what slows you down when orders pick up: a machine or room, or materials arriving. Tick each one that applies."],
    /** DV17. */
    needs: [
        "The materials each customer uses, each in the unit its card is priced by: 100 g of yarn is 0.10 on a card priced a kg.",
        "Each customer's cost is the card's price times this quantity. A card left blank counts one.",
        "To add one, add a card under Resources › Materials & Stock and link it to this Offering."
    ],
    /** DV9 and DV10. */
    batch: [
        "The time one batch takes to set up (warping a loom, firing a kiln, preparing a kitchen) and the units it makes. Bigger batches spread the set-up over more units."
    ],
    /** What one sale uses, and the resource that limits the sales (owner, 2026-12-14 07:40 UTC+2). */
    limit: [
        { title: "Formula", text: "Sales a month it allows = What it can give a month ÷ What one sale uses" },
        "Each resource one sale uses, on its own: a staff member's working hours or a partner's hours a month, and what the machines of its Production activity cards make a month. The smallest is the limit, as if this were the only Offering. A founder sets none: their month is the hours their work takes.",
        "Use the limit for the Offerings that earn most per hour of it first. Add to it (more hours, a second machine) only after that, and in step with confirmed sales.",
        { title: "Based on", source: SOURCES.throughputConstraints }
    ] as InfoPoint[]
};

/** A founder's Frequency: the period of the salary. */
export const FOUNDER_FREQUENCIES = [
    { id: "week", label: "Weekly" },
    { id: "month", label: "Monthly" },
    { id: "year", label: "Annually" }
] as const;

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
 * THE PAID LEAVE THE LAW GIVES, AS INFORMATION ONLY (owner, 2026-12-16 16:09 UTC+2: "the time off should be removed from the human resource cards too ... Keep
 * as information only for now"; Questions 19 s4.21): in a Staff card's Working Hours "i", the country's least paid leave (the figures register,
 * `annual-leave-least`) and its note; no figure takes it out of the hours.
 */
export function paidLeaveInfo(country: string, place = ""): InfoPoint[] {
    // (A province's or territory's own row first, "CA-BC": the law by place proposal, 2026-12-27.)
    const figure = legalFigureWhere("annual-leave-least", country, place);
    const least = leastTimeOffWeeks(country, todayIsoDate(), place);
    if (!figure || least === null) {
        return [];
    }
    // (Laid out as every law's figure is, Interface 9 s8.9: its name, the day it holds from, the value on its own row, the note and the check.)
    const day = todayIsoDate();
    const first = figure.values[0].from;
    return [
        {
            title: figure.label,
            figure: {
                periods: figurePeriods<number>("annual-leave-least", figure.country, day < first ? first : day, weeks => [weeks > 0 ? { label: "At least", value: weeks + " weeks a year" } : { label: "", value: "None in law" }]),
                note: figure.note,
                checked: figureChecked("annual-leave-least", figure.country)
            }
        },
        "For information: it is not taken out of the hours.",
        { title: "Source", source: figure.source }
    ];
}

/**
 * A length of time as the Time cell shows it, hh:mm, with the word (Design 2 s16, "Reading for everyone", item 4; owner, 2026-12-21: the totals under the
 * Time cells in hh:mm as well): "00:30 hours", "13:00 hours".
 */
export function hoursText(hours: number): string {
    return hoursMinutesText(hours * 60) + " hours";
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
        delivery.calendarDays.trim() === "" &&
        delivery.constraints.trim() === "" &&
        [delivery.perSession, delivery.sessionLeast, delivery.sessionHours, delivery.batchSetup, delivery.batchUnits, delivery.supplierId].every(text => text.trim() === "") &&
        Object.keys(delivery.needs).length === 0 &&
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
// (A Delivery Team card's Offering ticks are set for it, never left empty (Questions 19 s4.27): they are not something written either.)
export const blankSlot = (slot: BusinessResourceSlotValue | undefined) => sameAsFresh(slot && { ...slot, category: "", group: "",
    ...(slot.group === DELIVERY_TEAM_GROUP_ID ? { offeringIds: [], offeringShares: {} } : {}) }, createBusinessResourceSlot());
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

/**
 * AN ACTIVITY'S RHYTHM AND HOURS, in a line (the Taskbook review, A3; owner's go 2026-12-18 10:06 UTC+2): its Team's hours added up for the period it is typed
 * for, after its Frequency ("Weekly, 3 hours"), or "12 hours in all" for a one-off; "" while Routine or One-off, the Frequency or the hours are not given. The
 * activity's tile and its row in the Taskbook's Activities say it. A Production card with no Team says its Unit's Hrs (Questions 19 s4.24).
 */
export function activityRhythmText(activity: Pick<BusinessActivityValue, "timing" | "frequency" | "hours" | "performerIds" | "production">): string {
    const team = Object.entries(activity.hours ?? {})
        .filter(([id]) => activity.performerIds.includes(id))
        .reduce((sum, [, text]) => sum + (Number.parseFloat(text) || 0), 0);
    const total = team > 0 ? team : Number.parseFloat(activity.production?.hours ?? "") || 0;
    if (total <= 0 || !activity.timing) {
        return "";
    }
    if (activity.timing === "one-off") {
        return hoursText(total) + " in all";
    }
    const frequency = ACTIVITY_FREQUENCIES.find(entry => entry.id === activity.frequency);
    return frequency ? frequency.label + ", " + hoursText(total) : "";
}
