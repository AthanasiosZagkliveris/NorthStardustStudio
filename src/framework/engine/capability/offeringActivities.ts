/**
 * THE ACTIVITY CARDS AN OFFERING'S ANSWERS MAKE (the Offering-made cards plan, "Cards the Offering card suggests"; owner's go 2026-12-27 06:33 UTC+2, "Let's build
 * the offering generated activity cards"). Shaped like the channel cards (channelActivities.ts):
 *
 * - Each Offering makes its own cards, named for it ("Make the products: Handwoven Throws") and dated from its own start (owner, 2026-12-27 05:10 UTC+2: "each
 *   offering creates its own cards. Because even the same workspace may need changes"). The resource cards they use (Workshop & Storage, Supplier, Maker,
 *   materials) are the founder's, shared by every Offering ticked on them.
 * - A card is made once its answers are given, remembered in capability.offeringActivitiesMade (card id and Offering id), so one the founder deletes is not made
 *   again for that Offering; it is kept in step while untouched, and goes with its answer unless edited.
 * - No amount is invented: no price, rate or hours. The founder types them.
 * - The founder's own card can stand in its place ("Use an existing activity": usedOfferingInstead).
 */
import type { BusinessActivityValue, BusinessCapabilityValue } from "./types.ts";
import { createBusinessActivity } from "../answers/AnswerBusinessCapability.ts";
import { effectiveOfferingAnswers } from "../answers/EffectiveAnswers.ts";
import { segmentIsBusiness, type SegmentIdentity } from "../SegmentContext.ts";
import type { BusinessCustomerSegmentValue } from "../businessFoundation/foundationPage.ts";
import type { OfferingAnswers } from "../choices/OfferingQuestions.ts";
import { madeCardDates, type MadeCardDatesInput } from "./madeCardDates.ts";

/** Where an Offering-made card stands: Infrastructure's Pre-Operational activities (with its type), or one of the Offering's Capability categories. */
type OfferingActivityPlace =
    | { scope: "infrastructure"; category: "pre-operational"; type: "capex" | "startup" }
    | { scope: "offering"; category: "production" | "sales" };

/** What an Offering is, for its cards: its id, name, Type, its answers as its card shows them, and whether its Segment is of businesses. */
export interface OfferingWork {
    id: string;
    name: string;
    type: string;
    answers: OfferingAnswers;
    business: boolean;
    /** Whether a Materials & Stock card is ticked for it (a Service's kits, products or supplies): withOfferingActivities reads it from the cards. */
    materials?: boolean;
    /** Duration (hr) of one session or course, as typed on the Offering card (its Delivery's sessionHours): withOfferingActivities reads it from the page. */
    sessionHours?: string;
}

interface OfferingActivity {
    id: string;
    /** The work, before ": [Offering]". */
    name: string;
    /** The work in the Offering card's own words, by its answers (Prepare the service: "Prepare the session", "Prepare the course"); absent is name. */
    named?: (offering: OfferingWork) => string;
    place: OfferingActivityPlace;
    timing: "routine" | "one-off";
    /** What a routine starts with, and a one-off's Start: Before Opening Date (worked out, madeCardDates.ts) or the Opening Date. */
    startsOn: "before" | "opening";
    /** Whether a routine ends the day before the Opening Date (its Ends: Opening Date), by the Offering's answers; absent runs on. */
    endsAtOpening?: (offering: OfferingWork) => boolean;
    /** Whether the Offering's answers make it. */
    makes: (offering: OfferingWork) => boolean;
    /** Its one-line description, by the Offering's answers. */
    work: (offering: OfferingWork) => string;
}

const first = (answers: OfferingAnswers, id: string) => answers[id]?.[0] ?? "";
const physical = (offering: OfferingWork) => offering.type === "Physical product";
const digital = (offering: OfferingWork) => offering.type === "Digital product";
const service = (offering: OfferingWork) => offering.type === "Service";
/** A Physical product your organisation makes (What is your role? You make it; Who makes it? Your organisation). */
const youMake = (offering: OfferingWork) => physical(offering) && first(offering.answers, "o26") === "make" && first(offering.answers, "o26m") !== "other";
/** A Physical product another business makes for you, or one you resell. */
const otherMakes = (offering: OfferingWork) => physical(offering) && (first(offering.answers, "o26") === "resell" || first(offering.answers, "o26m") === "other");
/** A Service your organisation does (Who does the work? Your organisation). */
const youDo = (offering: OfferingWork) => service(offering) && first(offering.answers, "o35") !== "other";
const onSubscription = (offering: OfferingWork) => first(offering.answers, "o28") === "subscription";
/** The Service sales whose terms are agreed client by client. */
const QUOTED_SALES: readonly string[] = ["project", "words", "retainer", "share"];

/** Prepare the service's work line, by What do they have at the end? (owner, 2026-12-27 06:51 UTC+2: "The idea is the preparation... he should have equipment!"). */
const PREPARE_WORK: Readonly<Record<string, string>> = {
    skill: "Get your equipment ready, plan the lessons, make the kits and handouts, and try a session out.",
    experience: "Get your equipment ready, plan its steps and kit, and try it out.",
    work: "Get your equipment ready, and set up your method, templates and tools.",
    advice: "Get your equipment ready, and write your method, questions and report templates.",
    task: "Get your equipment ready, and write the checklist and set up the kit."
};
/** The sales given as a session or a course (Questions 16, O25), each with its Duration (hr) on the Offering card. */
const SESSION_SALES: readonly string[] = ["session", "course"];
/** Deliver the service's name by What is one sale?: the Offering card's own word. */
const DELIVER_NAME: Readonly<Record<string, string>> = {
    session: "Deliver the session",
    course: "Deliver the course"
};
/** Hours as a clock reads them ("04:00", "01:30"). */
/** A session's length in words, as people say it: "4 hours", "1 hour 30 minutes", "45 minutes" (never a clock time such as 04:00). */
const duration = (hours: number) => {
    const minutes = Math.round(hours * 60);
    const whole = Math.floor(minutes / 60);
    const rest = minutes % 60;
    const parts = [
        ...(whole > 0 ? [whole + (whole === 1 ? " hour" : " hours")] : []),
        ...(rest > 0 ? [rest + (rest === 1 ? " minute" : " minutes")] : [])
    ];
    return parts.join(" ");
};
/** Prepare the service's name by What is one sale? (Questions 16, O25): the Offering card's own word. */
const PREPARE_NAME: Readonly<Record<string, string>> = {
    session: "Prepare the session",
    course: "Prepare the course"
};
const WRITE_WORK: Readonly<Record<string, string>> = {
    book: "Write, edit and design it.",
    course: "Plan, record and edit the lessons.",
    newsletter: "Write each issue.",
    music: "Record, mix and master it.",
    video: "Film and edit it."
};

const CAPEX: OfferingActivityPlace = { scope: "infrastructure", category: "pre-operational", type: "capex" };
const STARTUP: OfferingActivityPlace = { scope: "infrastructure", category: "pre-operational", type: "startup" };
const PRODUCTION: OfferingActivityPlace = { scope: "offering", category: "production" };
const SALES: OfferingActivityPlace = { scope: "offering", category: "sales" };

/** The cards (the doc's sections 3 to 6), in the order an Offering's work comes. */
export const OFFERING_ACTIVITIES: readonly OfferingActivity[] = [
    {
        id: "workshop", name: "Set up the workshop", place: CAPEX, timing: "one-off", startsOn: "before",
        // (A Physical product you make; a Service's getting ready, its equipment included, is Prepare the service, wherever it is given.)
        makes: youMake,
        work: () => "Install and test the machines and tools, and arrange the space for making."
    },
    {
        id: "suppliers", name: "Find suppliers & agree terms", place: STARTUP, timing: "one-off", startsOn: "before",
        // (Also a Service with materials (owner's go 2026-12-28, S3 of the delivery and supplier terms proposal): its materials' suppliers are found before
        // its Suppliers & stock starts.)
        makes: offering => physical(offering) || (service(offering) && (first(offering.answers, "o35") === "other" || offering.materials === true)),
        work: offering => service(offering) && first(offering.answers, "o35") === "other" ? "Compare contractors, agree prices and terms, and approve a first job."
            : service(offering) ? "Compare the suppliers of your materials, agree prices and terms, and approve a first order."
            : youMake(offering) ? "Compare the suppliers of your materials, agree prices and terms, and approve a sample or a first order."
            : "Compare makers, suppliers or contractors, agree prices and terms, and approve a sample or a first order."
    },
    {
        id: "stock", name: "Suppliers & stock", place: PRODUCTION, timing: "routine", startsOn: "before",
        // (Where the maker or supplier sends each order, the stock is theirs: no card. A Service with materials orders them too.)
        makes: offering => youMake(offering) || (otherMakes(offering) && first(offering.answers, "o26s") !== "maker") || (service(offering) && offering.materials === true),
        work: offering => service(offering) ? "Count stock, order materials, check each delivery, and sort out late or faulty orders."
            : youMake(offering) ? "Count stock, order materials and stock, check each delivery, and sort out late or faulty orders and price changes with your suppliers."
            : first(offering.answers, "o26") === "resell" ? "Count stock, order from the supplier, check each delivery, and sort out late or faulty orders and price changes."
            : "Count stock, order each batch, check each delivery, and sort out late or faulty orders and price changes with the maker."
    },
    {
        id: "make", name: "Make the products", place: PRODUCTION, timing: "routine", startsOn: "before",
        makes: youMake,
        work: () => "Make what you sell, by the batch or to order, with your tools and materials."
    },
    {
        id: "build", name: "Build the software", place: PRODUCTION, timing: "routine", startsOn: "before", endsAtOpening: () => true,
        makes: offering => digital(offering) && first(offering.answers, "o31") === "software",
        work: () => "Design, build and test the software or app until it is ready to sell."
    },
    {
        id: "update", name: "Keep the software up to date", place: PRODUCTION, timing: "routine", startsOn: "opening",
        makes: offering => digital(offering) && first(offering.answers, "o31") === "software",
        work: () => "Fix faults, release updates and keep it working on new devices and systems."
    },
    {
        id: "write", name: "Write, record & edit", place: PRODUCTION, timing: "routine", startsOn: "before",
        // (A newsletter or articles, and anything On a subscription, go on being written after the opening.)
        endsAtOpening: offering => first(offering.answers, "o32") !== "newsletter" && !onSubscription(offering),
        makes: offering => digital(offering) && first(offering.answers, "o31") === "read",
        work: offering => WRITE_WORK[first(offering.answers, "o32")] ?? "Write, record and edit what they read, watch or listen to."
    },
    {
        id: "design", name: "Design the files", place: PRODUCTION, timing: "routine", startsOn: "before",
        endsAtOpening: offering => !onSubscription(offering),
        makes: offering => digital(offering) && first(offering.answers, "o31") === "files",
        work: () => "Design, test and package the files, and write how to use them and what the licence allows."
    },
    {
        // (One-off work before the opening, with a Start and an End (owner, 2026-12-27 15:33 UTC+2: "Then it is not a routine but one off"), named in the
        // Offering card's words by What is one sale? (15:27 UTC+2: "Use words from the offering card").)
        id: "prepare", name: "Prepare the service", place: PRODUCTION, timing: "one-off", startsOn: "before",
        named: offering => PREPARE_NAME[first(offering.answers, "o25")] ?? "Prepare the service",
        makes: youDo,
        work: offering => PREPARE_WORK[first(offering.answers, "o34")] ?? "Get your equipment ready, and the method, kit and tools you give the service with."
    },
    {
        // (The session or course itself, with its setting up and clearing away inside it, so no hour is counted twice (owner, 2026-12-27 15:46 UTC+2: "the
        // activity includes the session, the Delivery and Capacity what it requires in general"). Its Team's hours are each person's a week, typed. Every
        // Service your organisation does has one, so each person who delivers it has their week planned (owner, 2026-12-27 20:13 UTC+2, his go on the doc
        // "Capacity & Delivery: what the hours should say": the people come from the activity cards).)
        id: "deliver", name: "Deliver the service", place: PRODUCTION, timing: "routine", startsOn: "opening",
        named: offering => DELIVER_NAME[first(offering.answers, "o25")] ?? "Deliver the service",
        makes: youDo,
        work: offering => {
            if (!SESSION_SALES.includes(first(offering.answers, "o25"))) {
                return "Do the work each client has bought, from the first day to the hand-over.";
            }
            const hours = Number.parseFloat(offering.sessionHours ?? "");
            const each = first(offering.answers, "o25") === "course" ? "course" : "session";
            return "Give each " + each + (hours > 0 ? " of " + duration(hours) : "") + ", set up before it, clear away after, and restock the materials.";
        }
    },
    {
        id: "quote", name: "Quote & agree the work", place: SALES, timing: "routine", startsOn: "opening",
        makes: offering => offering.business || (service(offering) && QUOTED_SALES.includes(first(offering.answers, "o25"))),
        work: () => "Talk through what each client needs, price the work, send the quote or proposal, then agree and sign the terms."
    }
];

const offeringActivityById = (id: string): OfferingActivity | undefined => OFFERING_ACTIVITIES.find(entry => entry.id === id);

/** The card and the Offering an Offering-made card stands for ("make:offering-1"), undefined on any other card. */
export function offeringActivityOf(activity: Pick<BusinessActivityValue, "offeringActivity">): { made: OfferingActivity; offeringId: string } | undefined {
    const key = activity.offeringActivity ?? "";
    const at = key.indexOf(":");
    const made = at > 0 ? offeringActivityById(key.slice(0, at)) : undefined;
    return made ? { made, offeringId: key.slice(at + 1) } : undefined;
}

/** The card's name for an Offering: the work, in the Offering card's words, then the Offering's name. */
const offeringActivityName = (made: OfferingActivity, offering: OfferingWork) => (made.named?.(offering) ?? made.name) + ": " + (offering.name.trim() || "Unnamed Offering");

/** Every name the card's work has had or may have (Prepare the service's by each sale), each before ": [Offering]". */
const workNames = (made: OfferingActivity): string[] => [made.name, ...Object.values(made.id === "prepare" ? PREPARE_NAME : made.id === "deliver" ? DELIVER_NAME : {})];

/** Whether the card still carries the name its Offering gave it (not the founder's own card standing in its place, "Use an existing activity"). */
export function underMadeName(activity: Pick<BusinessActivityValue, "name" | "offeringActivity">): boolean {
    const of = offeringActivityOf(activity);
    return of !== undefined && (activity.name.trim() === "" || workNames(of.made).some(work => activity.name.startsWith(work + ": ")));
}

/** Each Offering on Page 1 with its answers as its card shows them, in page order. */
export function offeringWorkOf(segments: readonly BusinessCustomerSegmentValue[], identity: SegmentIdentity | undefined): OfferingWork[] {
    return segments.flatMap(segment => segment.offerings.map(offering => ({
        id: offering.id,
        name: offering.name,
        type: offering.category,
        answers: effectiveOfferingAnswers(offering, segment, identity),
        business: segmentIsBusiness(segment)
    })));
}

/** The ids of the cards an Offering's answers make, in card order. */
export function offeringActivitiesFor(offering: OfferingWork): string[] {
    return OFFERING_ACTIVITIES.filter(made => made.makes(offering)).map(made => made.id);
}

/** Every activity card of the page, in both places. */
const allActivities = (capability: BusinessCapabilityValue): BusinessActivityValue[] =>
    [...capability.activities.flatMap(category => category.activities), ...capability.offering.activities];

/** A card the Offering made that the founder has not touched: no hours, no Team, no Resources, no Production section, not completed. */
export function untouchedOfferingActivity(activity: BusinessActivityValue): boolean {
    return offeringActivityOf(activity) !== undefined
        && Object.values(activity.hours ?? {}).every(hours => hours.trim() === "")
        && activity.performerIds.every(id => id === "")
        && activity.resources.length === 0
        && activity.production === undefined
        && !activity.completed;
}

/** The capability with one activity changed wherever it is (undefined removes it). */
function withActivityChanged(capability: BusinessCapabilityValue, id: string, change: (activity: BusinessActivityValue) => BusinessActivityValue | undefined): BusinessCapabilityValue {
    const apply = (list: BusinessActivityValue[]) => list.flatMap(activity => {
        if (activity.id !== id) {
            return [activity];
        }
        const next = change(activity);
        return next ? [next] : [];
    });
    return {
        ...capability,
        activities: capability.activities.map(category => ({ ...category, activities: apply(category.activities) })),
        offering: { ...capability.offering, activities: apply(capability.offering.activities) }
    };
}

/** The capability with an activity in Infrastructure's Pre-Operational activities (the category made when it is not there yet). */
function withPreOperationalActivity(capability: BusinessCapabilityValue, activity: BusinessActivityValue): BusinessCapabilityValue {
    const has = capability.activities.some(category => category.id === "pre-operational");
    return {
        ...capability,
        activities: has
            ? capability.activities.map(category => category.id === "pre-operational" ? { ...category, activities: [...category.activities, activity] } : category)
            : [{ id: "pre-operational", name: "", activities: [activity] }, ...capability.activities]
    };
}

/**
 * THE CARDS THE OFFERINGS MAKE, kept in step with their answers. For each Offering and each card its answers make:
 * - no card holds it: made once (and remembered), with its name, group, Timing, Starts, Ends and the Offering linked; dated by madeCardDates;
 * - one made before that the founder deleted is not made again for that Offering;
 * - while it stands: its name and its Offering follow the Offering's (neither edited on the card, as a channel card's); its description, Timing and Ends while
 *   it is untouched;
 * - its answer gone, or the Offering gone: an untouched card goes, an edited one stays.
 * The founder's own card standing in its place keeps its own name. The capability is returned as it was where nothing changes.
 */
export function withOfferingActivities(
    capability: BusinessCapabilityValue,
    given: readonly OfferingWork[],
    dates: MadeCardDatesInput
): BusinessCapabilityValue {
    // (A Service's materials: a Materials & Stock card ticked for it.)
    // (A session's Duration (hr): the Offering card's, kept on its Delivery.)
    const offerings = given.map(offering => ({ ...offering, materials: capability.offering.resources.some(slot => slot.group === "materials-stock" && slot.offeringIds.includes(offering.id)),
        sessionHours: offering.sessionHours ?? capability.delivery[offering.id]?.sessionHours ?? "" }));
    const madeBefore = capability.offeringActivitiesMade ?? [];
    const madeNext = [...madeBefore];
    const fresh = new Set<string>();
    let next = capability;
    const wanted = new Map(offerings.flatMap(offering => offeringActivitiesFor(offering).map(id => [id + ":" + offering.id, offering] as const)));
    // (Gone: an untouched card whose answer, or whose Offering, is gone.)
    allActivities(next).filter(activity => activity.offeringActivity && !wanted.has(activity.offeringActivity) && untouchedOfferingActivity(activity)).forEach(card => {
        next = withActivityChanged(next, card.id, () => undefined);
    });
    for (const offering of offerings) {
        for (const made of OFFERING_ACTIVITIES) {
            const key = made.id + ":" + offering.id;
            if (!wanted.has(key)) {
                continue;
            }
            const card = allActivities(next).find(activity => activity.offeringActivity === key);
            const name = offeringActivityName(made, offering);
            const description = made.work(offering);
            const ends = made.timing === "routine" && made.endsAtOpening?.(offering) === true;
            // (Made after the order: the making starts with the Opening Date, with no opening stock.)
            const startsOn = made.id === "make" && first(offering.answers, "o27") === "after" ? "opening" as const : made.startsOn;
            if (!card) {
                if (madeBefore.includes(key)) {
                    continue;
                }
                const activity: BusinessActivityValue = {
                    ...createBusinessActivity(made.place.category),
                    name,
                    description,
                    timing: made.timing,
                    frequency: made.timing === "routine" ? "weekly" : "",
                    startsOn,
                    ...(ends ? { endsOn: "opening" as const } : {}),
                    startDate: "",
                    endDate: "",
                    offeringIds: [offering.id],
                    ...(made.place.scope === "infrastructure" ? { type: made.place.type } : {}),
                    offeringActivity: key
                };
                next = made.place.scope === "offering"
                    ? { ...next, offering: { ...next.offering, activities: [...next.offering.activities, activity] } }
                    : withPreOperationalActivity(next, activity);
                madeNext.push(key);
                fresh.add(activity.id);
                continue;
            }
            // (Kept in step: the made card's name and its Offering always follow the Offering (owner, 2026-12-27 14:45 UTC+2, 8: "if they were created for a
            // specific offering then deactivate or hide the other/s"); its description, Timing and Ends while it is untouched. The founder's own card standing
            // in its place keeps its own name and Offerings.)
            const own = !underMadeName(card);
            const untouched = untouchedOfferingActivity(card);
            const patch: Partial<BusinessActivityValue> = {
                ...(!own && card.name !== name ? { name } : {}),
                ...(untouched && card.description !== description ? { description } : {}),
                ...(!own && (card.offeringIds.length !== 1 || card.offeringIds[0] !== offering.id) ? { offeringIds: [offering.id], offeringShares: {} } : {}),
                ...(untouched && card.timing !== made.timing ? { timing: made.timing, frequency: made.timing === "routine" ? "weekly" : "", ...(made.timing === "one-off" ? { endsOn: undefined } : {}) } : {}),
                ...(untouched && made.id === "make" && card.startsOn !== undefined && card.startsOn !== startsOn ? { startsOn } : {}),
                ...(untouched && made.timing === "routine" && card.timing === "routine" && (card.endsOn === "opening") !== ends ? { endsOn: ends ? "opening" as const : undefined, ...(ends ? {} : { endDate: "" }) } : {})
            };
            if (Object.keys(patch).length > 0) {
                next = withActivityChanged(next, card.id, activity => ({ ...activity, ...patch }));
            }
        }
    }
    if (madeNext.length !== madeBefore.length) {
        next = { ...next, offeringActivitiesMade: madeNext };
    }
    // (A card just made is dated here; the Capability page keeps every worked-out date in step, with the Sales Forecast's first month: madeCardDates.)
    return fresh.size > 0 ? madeCardDates(next, dates, fresh) : next;
}

/**
 * "USE AN EXISTING ACTIVITY": the founder's own card stands in the place of the card the Offering made. The made card goes, the founder's card takes its key,
 * and the card is not made again (its key stays in offeringActivitiesMade).
 */
export function usedOfferingInstead(capability: BusinessCapabilityValue, madeId: string, ownId: string): BusinessCapabilityValue {
    const made = allActivities(capability).find(activity => activity.id === madeId);
    if (!made?.offeringActivity || madeId === ownId) {
        return capability;
    }
    const key = made.offeringActivity;
    const without = withActivityChanged(capability, madeId, () => undefined);
    const swapped = withActivityChanged(without, ownId, activity => ({ ...activity, offeringActivity: key }));
    const remembered = swapped.offeringActivitiesMade ?? [];
    return remembered.includes(key) ? swapped : { ...swapped, offeringActivitiesMade: [...remembered, key] };
}

/** The founder's cards that may stand in a made card's place: of the same place, made by neither the Offerings nor the channels, not completed. */
export function cardsToUseForOffering(capability: BusinessCapabilityValue, made: BusinessActivityValue): BusinessActivityValue[] {
    const inOffering = capability.offering.activities.some(activity => activity.id === made.id);
    const pool = inOffering ? capability.offering.activities : capability.activities.flatMap(category => category.activities);
    return pool.filter(activity => activity.id !== made.id && activity.category === made.category && !activity.offeringActivity && !activity.channelActivity
        && !activity.completed && activity.name.trim() !== "");
}
