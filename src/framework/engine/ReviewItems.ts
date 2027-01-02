import type { AnswerDefinition } from "../model";
import { legalSuggestions } from "./legal/LegalSuggestions.ts";
import type { InterviewSession } from "../interview";
import { AnswerType } from "../enums/AnswerType.ts";
import { businessPlan, readFoundation, type FoundationSessions } from "./BusinessDocuments.ts";
import { fieldKey, type FieldKey } from "./fields/FieldKeys.ts";
import { pageRailItems } from "../../components/interview/rails/railItems.ts";
import { openItemsOf } from "./OpenItems.ts";
import { pageStatuses } from "./status/PageStatus.ts";
import { stageMessages, stageOf } from "./BusinessStage.ts";
import { positioningName } from "./ActivityClassification.ts";
import { keyDateText, keyDatesOfSessions } from "./KeyDates.ts";
import { figuresInForce } from "./legal/FiguresInForce.ts";
import { asGlobalSettings, stageDurationsOf } from "./GlobalSettings.ts";
import { clearOpenings, valueInSentence } from "./choices/CompetitorQuestions.ts";
import { BUSINESS_FOUNDATION_SUBSECTIONS } from "./answers/AnswerBusinessFoundation.ts";
import { sectionSegment } from "./fields/FieldKeys.ts";
import { BUSINESS_CAPABILITY_SECTIONS, asBusinessCapabilityValue } from "./answers/AnswerBusinessCapability.ts";
import { leadDaysOf } from "./capability/types.ts";
import { BOOKKEEPING } from "./channels/channelActivities.ts";
import { asFoundersProfileValue } from "./answers/AnswerFounders.ts";
import { neededSkills } from "./capability/skills.ts";
import { KIND_WORDS, kindFitsCodes, offeringKindOf } from "./legal/OfferingActivities.ts";
import { segmentIdentityOf } from "./SegmentContext.ts";
import { effectiveOfferingAnswers, effectiveSegmentAnswers, segmentMarketplaceOptions } from "./answers/EffectiveAnswers.ts";
import { demandResult, directCompetitors, equalShare, marketShareOf } from "./DemandCapacity.ts";
import { MARKETPLACES } from "./choices/Marketplaces.ts";
import { offeringFormOf } from "./choices/OfferingQuestions.ts";
import { SEGMENT_QUESTIONS, ticksUsed } from "./choices/SegmentQuestions.ts";
import { PROFILE_QUESTIONS, PROFILE_USER_QUESTIONS, profileOutcomeLimit, profileWho } from "./choices/ProfileQuestions.ts";
import { AUDIENCE_IDS, RELATION_IDS_B2B, RELATION_IDS_B2C, USER_AGE_IDS, choiceLimit } from "./PositioningIds.ts";
import { countWords, floorFit, productionDateFaults } from "./capability/production.ts";
import { madeCardOrderFaults } from "./capability/madeCardDates.ts";
import { stockWarning, stockYear } from "./financial/stockLine.ts";
import { offeringName } from "./export/ExportRenderers.ts";

/** A page as the rail names it: "4. Revenue & Pricing". */
function pageName(section: { number: number; title: string }): string {
    return pageRailItems([section])[0].label;
}

/*
    WHAT IS LEFT TO LOOK AT, across the four Foundation Systems -- the
    Review page (Review.tsx), in four groups:

      open         Still open: the cards (or sections) with required
                   information missing, and activities with no
                   responsible founder where there are several
                   (OpenItems.ts).
      second-look  Worth a second look: what the financial pages
                   signal (a funding gap, a short runway).
      missing      Missing from the documents: what the Business Plan
                   says the Foundation answers do not cover, where an
                   answer in the Foundation would cover it.
      key-dates    Key dates: the milestones of the organization, past and
                   to come (KeyDates.ts); not counted among what is left
                   to look at.
      figures      Figures in force: the figures the law sets for the
                   Organisation's country and state or province, from the
                   register (FiguresInForce.ts, Research 25 s6 R5); not
                   counted either.

    Only what can be acted on in the app, each item one sentence and
    the place to go and answer it. Worked out from the saved answers
    every time.
*/

export type ReviewGroup = "open" | "second-look" | "key-dates" | "figures" | "missing";

export interface ReviewPlace {
    systemNumber: number;
    /** The page (a Section number). */
    sectionNumber: number;
    /** The section, card or field to open on it (FieldKeys.ts). */
    key?: FieldKey;
    anchors?: string[];
    /** The card to open on it, floating, as a press on its box opens it (openPlace; the bookkeeping proposal, changes 4 and 6). */
    card?: string;
}

export interface ReviewItem {
    group: ReviewGroup;
    text: string;
    /** Where to go and answer it; absent when there is nowhere to go. */
    place?: ReviewPlace;
    /** The Capability of the System it is in ("foundation"), for grouping. */
    capability?: string;
    /** A key date: whether it is behind, today or ahead (the Review draws a past one quieter). */
    when?: "past" | "today" | "ahead";
    /** Its official page, drawn as a "Source" link after the sentence, never as a bare address in it (owner, 2026-11-30, round 16). */
    source?: string;
    /** A figure in force: the register row's country key ("GB", "US-NY"), so the Total review shows each once. */
    figure?: string;
}

interface ReviewInput {
    /**
     * The Systems' saved sessions, by System number: the four
     * Foundation Systems always (null where not started), any other
     * System where it has been worked on.
     */
    sessions: Record<number, InterviewSession | null>;
    /** The Systems' titles, by number: "1. Identity System". */
    titles: Record<number, string>;
    /** Each System's Capability, by number (the Foundation's four when absent). */
    capabilities?: Record<number, string>;
    /** The Systems in the app's order: by Capability, then number (1 to 4 when absent). */
    order?: number[];
    /** Reads the value behind a Shared Answer (see PageStatus.pageStatuses). */
    resolveSharedValue?: (answer: AnswerDefinition) => unknown;
    organisationName: string;
    /** The organization's Global Settings (the Opening Date), as saved. */
    globalSettings?: unknown;
    /** The day the stage's time is counted at (today). */
    today?: Date;
}

function pageOf(session: InterviewSession | null, type: AnswerType) {
    return session?.getSections().find(section => section.answer?.type === type);
}

const FOUNDATION_SYSTEMS = [1, 2, 3, 4];

/**
 * Still open, across the whole app: what is missing, by card or
 * section (OpenItems.ts), in every System worked on -- the four
 * Foundation Systems always, and a Foundation System not started yet
 * as one item; any other System once it holds an answer, so one never
 * opened is not a list of everything it asks. A Resource whose Status
 * is Needs Investigation is a complete answer (its work is its
 * activity), so it is not here.
 */
function stillOpen(input: ReviewInput): ReviewItem[] {

    const items: ReviewItem[] = [];
    const order = input.order ?? FOUNDATION_SYSTEMS;

    for (const systemNumber of order) {
        const session = input.sessions[systemNumber];
        const system = input.titles[systemNumber];
        const capability = input.capabilities?.[systemNumber] ?? "foundation";
        const foundation = FOUNDATION_SYSTEMS.includes(systemNumber);
        if (!session) {
            if (foundation) {
                items.push({ group: "open", text: system + " is not started yet.", place: { systemNumber, sectionNumber: 1 }, capability });
            }
            continue;
        }
        if (!foundation && ![...pageStatuses(session, input.resolveSharedValue).values()].some(status => status !== "not-started")) {
            continue;
        }
        const settings = input.globalSettings === undefined ? undefined : asGlobalSettings(input.globalSettings);
        const stage = stageOf(settings?.openingDate ?? "", input.today ?? new Date(), settings ? stageDurationsOf(settings) : undefined);
        for (const item of openItemsOf(systemNumber, session, section => system + " → " + pageName(section), input.resolveSharedValue, positioningName(stage))) {
            items.push({ group: "open", text: item.text, place: item.place, capability });
        }
    }

    return items;

}

function foundationSessions(input: ReviewInput): FoundationSessions {
    return {
        identity: input.sessions[1],
        brand: input.sessions[2],
        business: input.sessions[3],
        strategy: input.sessions[4],
        organisationName: input.organisationName,
        globalSettings: input.globalSettings
    };
}

/** What the financial pages signal: risks and cautions, each a sentence. */
function secondLook(input: ReviewInput): ReviewItem[] {

    const session = input.sessions[3];
    if (!session) {
        return [];
    }

    const f = readFoundation(foundationSessions(input));
    const foundation = pageOf(session, AnswerType.FinancialFoundation);
    const sustainability = pageOf(session, AnswerType.FinancialSustainability);
    const title = input.titles[3];

    const items: ReviewItem[] = [];
    const add = (signals: { tone: string; title: string; text: string }[], page: typeof foundation) => {
        for (const signal of signals) {
            if ((signal.tone === "risk" || signal.tone === "caution") && page) {
                items.push({
                    group: "second-look",
                    text: title + " → " + pageName(page) + ": " + signal.title + ". " + signal.text,
                    place: { systemNumber: 3, sectionNumber: page.number },
                    capability: "foundation"
                });
            }
        }
    };

    add(f.position.signals, foundation);
    add(f.outlook.signals, sustainability);

    // A clear opening (owner, 2026-11-06): a value every Competitor of a Segment is weak on, which a Profile of it rates Essential.
    const page = pageOf(session, AnswerType.BusinessFoundation);
    if (page) {
        f.segments.forEach((segment, at) => {
            const name = segment.name.trim() || "Segment " + (at + 1);
            for (const value of clearOpenings(segment.profiles.map(profile => profile.questions ?? {}), segment.competitors.map(competitor => competitor.questions ?? {}))) {
                const words = valueInSentence(value);
                items.push({
                    group: "second-look",
                    text: title + " → " + pageName(page) + ": every Competitor in " + name + " is weak on " + words + ", which your Profiles rate Essential. It could be your clearest way to stand out.",
                    place: { systemNumber: 3, sectionNumber: page.number, key: fieldKey({ systemNumber: 3, sectionNumber: page.number, path: [sectionSegment(BUSINESS_FOUNDATION_SUBSECTIONS[1])] }) },
                    capability: "foundation"
                });
            }
        });
    }

    // THE LEGAL SUGGESTIONS (Questions 10, stage 2: LegalSuggestions.ts): a threshold the forecast crosses, a duty an exemption may lift, a state the app holds no rules
    // for yet, a fee checked over a year ago -- each with its official page, at the Legal Entity.
    const identity = input.sessions[1];
    const legal = pageOf(identity, AnswerType.LegalEntity);
    if (legal) {
        const books = bookkeepingPlace(input);
        for (const suggestion of legalSuggestions(f, input.today)) {
            items.push({
                group: "second-look",
                text: input.titles[1] + " → " + pageName(legal) + ": " + suggestion.text,
                ...(suggestion.source ? { source: suggestion.source } : {}),
                place: suggestion.opensBookkeeping && books ? books : { systemNumber: 1, sectionNumber: legal.number },
                capability: "foundation"
            });
        }
    }

    return items;

}

/**
 * HOW MUCH OF THE STAGE'S TIME IS LEFT (the owner: the timings are indicators, written on the Review): the stage comes from the Opening Date, and the Review says how far into its window the
 * business is and what is left of it (BusinessStage.ts). The plan's first day is the earlier of the Opening Date and the earliest cost (derivedPlanStart).
 */
function timing(input: ReviewInput): ReviewItem[] {
    // (An organization with nothing started has no stage's time to look at.)
    if (!input.sessions[1] && !input.sessions[3]) {
        return [];
    }
    const openingDate = input.globalSettings === undefined ? "" : asGlobalSettings(input.globalSettings).openingDate;
    let planStart = "";
    if (input.sessions[3]) {
        const start = readFoundation(foundationSessions(input)).financial.planStart;
        planStart = start.year && start.month ? start.year + "-" + String(start.month).padStart(2, "0") + "-01" : "";
    }
    const durations = input.globalSettings === undefined ? undefined : stageDurationsOf(asGlobalSettings(input.globalSettings));
    return stageMessages(openingDate, planStart, input.today, durations).map(text => ({ group: "second-look" as const, text, capability: "foundation" }));
}

/** The Bookkeeping card on Infrastructure & Capability, as a place Go there opens; null where there is none. */
function bookkeepingPlace(input: ReviewInput): ReviewPlace | null {
    const business = input.sessions[3];
    const page = business ? pageOf(business, AnswerType.BusinessCapability) : null;
    if (!business || !page) {
        return null;
    }
    const capability = asBusinessCapabilityValue(business.getResponse(page.number));
    const card = [...capability.activities.flatMap(category => category.activities), ...capability.offering.activities].find(activity => activity.channelActivity === BOOKKEEPING);
    return card ? { systemNumber: 3, sectionNumber: page.number, card: card.id } : null;
}

/** THE KEY DATES, the organization's milestones, past and to come, in time order (KeyDates.ts): the plan's start, the registration, the opening and the ends of the stages' windows.
 *  A return's due day goes there to its card (the bookkeeping proposal, s5.4). */
function keyDateItems(input: ReviewInput): ReviewItem[] {
    if (!input.sessions[1] && !input.sessions[3]) {
        return [];
    }
    const legal = input.sessions[1] ? pageOf(input.sessions[1], AnswerType.LegalEntity) : null;
    return keyDatesOfSessions(foundationSessions(input), input.today).map(entry => ({
        group: "key-dates" as const,
        text: keyDateText(entry, input.today),
        capability: "foundation",
        when: entry.when,
        ...(legal && entry.id.startsWith("return:") ? { place: { systemNumber: 1, sectionNumber: legal.number, card: entry.id.slice("return:".length).replace(/:paid$/, "") } } : {})
    }));
}

/** THE FIGURES IN FORCE for the Organisation's country (and state or province), once the Legal Entity names the country. */
function figureItems(input: ReviewInput): ReviewItem[] {
    if (!input.sessions[1]) {
        return [];
    }
    const { country, subdivision } = readFoundation(foundationSessions(input)).legalEntity.organisation;
    return country ? figuresInForce(country, subdivision, input.today ?? new Date()).map(figure => ({ group: "figures" as const, text: figure.text, source: figure.source, capability: "foundation", figure: figure.key })) : [];
}

/**
 * The Total review shows each figure once (owner, 2026-12-14 10:17 UTC+2: Organisations "in the same country could share the same"): a later
 * Organisation leaves out the figures an earlier one shown already lists.
 */
export function figuresOnceEach<T extends { items: ReviewItem[] }>(sections: readonly T[]): T[] {
    const listed = new Set<string>();
    return sections.map(section => {
        const items = section.items.filter(item => !item.figure || !listed.has(item.figure));
        section.items.forEach(item => item.figure && listed.add(item.figure));
        return { ...section, items };
    });
}

/** Where the Business Plan says the Foundation answers do not cover something, and where to answer it. */
const MISSING_PLACES: Record<string, { systemNumber: number; type: AnswerType; section?: string }> = {
    "Market Size and Industry Outlook": { systemNumber: 3, type: AnswerType.BusinessFoundation, section: "customer-segment-and-profile" },
    "Experience and CVs": { systemNumber: 1, type: AnswerType.FoundersProfile, section: "founders" },
    // (Asked on Capacity & Delivery, 3. Infrastructure & Capability: owner, 2026-11-16 20:25.)
    "Skills and Cover": { systemNumber: 3, type: AnswerType.BusinessCapability, section: sectionSegment(BUSINESS_CAPABILITY_SECTIONS[1]) }
};

/** Each skill the business still needs that no one covers yet (LC1): an item linking to Capacity & Delivery, where its cover is found. */
function uncoveredSkills(input: ReviewInput): ReviewItem[] {
    const page = pageOf(input.sessions[3], AnswerType.BusinessCapability);
    if (!page) {
        return [];
    }
    const f = readFoundation(foundationSessions(input));
    const founderNames = Object.fromEntries(f.legalEntity.founders.map(founder => [founder.id, founder.name.trim()]));
    return neededSkills(f.capability, asFoundersProfileValue(f.foundersProfile), founderNames)
        .filter(skill => skill.cover.length === 0)
        .map(skill => ({
            group: "missing" as const,
            capability: "foundation",
            text: skill.label + " is not covered yet: " + input.titles[3] + " → " + pageName(page) + " → Capacity & Delivery.",
            place: {
                systemNumber: 3,
                sectionNumber: page.number,
                key: fieldKey({ systemNumber: 3, sectionNumber: page.number, path: [sectionSegment(BUSINESS_CAPABILITY_SECTIONS[1])] }),
                anchors: ["section-offering-delivery"]
            }
        }));
}

/**
 * AN ACTIVITY WITH NO HRS (owner, 2026-12-20: "There are activities without hrs. Actually, that should be a warning already"): a running Activity card with a
 * Team and no Hrs for anyone (a task made a One-off card, a card left half filled) counts no time and cannot be arranged in the Taskbook: a warning, as the
 * Taskbook's "!" beside it says.
 */
function activitiesWithoutHrs(input: ReviewInput): ReviewItem[] {
    const page = pageOf(input.sessions[3], AnswerType.BusinessCapability);
    if (!page) {
        return [];
    }
    const { capability } = readFoundation(foundationSessions(input));
    return [...capability.activities.flatMap(category => category.activities), ...capability.offering.activities]
        .filter(activity => !activity.completed && activity.name.trim() && activity.performerIds.length > 0 && !activity.production
            && !Object.values(activity.hours ?? {}).some(text => (Number.parseFloat(text) || 0) > 0))
        .map(activity => ({
            group: "second-look" as const,
            capability: "foundation",
            text: input.titles[3] + " → " + pageName(page) + ": " + activity.name.trim() + " has no Hrs yet, so it counts no time and the Taskbook cannot arrange it.",
            place: { systemNumber: 3, sectionNumber: page.number, anchors: [activity.id] }
        }));
}

/**
 * MACHINES THAT DO NOT FIT (the production plan's task 11): the machines' Floor space, with a quarter more for walkways, past the floor of the Workspaces and
 * Workshop & Storage cards: a second look, as the space's card says.
 */
function floorItems(input: ReviewInput): ReviewItem[] {
    const page = pageOf(input.sessions[3], AnswerType.BusinessCapability);
    if (!page) {
        return [];
    }
    const fit = floorFit(readFoundation(foundationSessions(input)).capability);
    return fit && fit.machines > fit.area ? [{
        group: "second-look" as const,
        capability: "foundation",
        text: input.titles[3] + " → " + pageName(page) + ": the machines take " + countWords(fit.machines) + " m² with their walkways, more than the " + countWords(fit.area) + " m² of the spaces.",
        place: { systemNumber: 3, sectionNumber: page.number, anchors: ["section-offering-resources"] }
    }] : [];
}

/**
 * THE STOCK RUNS OUT OR KEEPS GROWING (the stock line's S4; owner's go 2026-12-28 13:47 UTC+2, "start the stock line"): a Physical product whose expected
 * sales need more than its stock in a month of its first year, or whose stock grows in nearly every month of it; each opens Capacity & Delivery.
 */
function stockItems(input: ReviewInput): ReviewItem[] {
    const page = pageOf(input.sessions[3], AnswerType.BusinessCapability);
    if (!page) {
        return [];
    }
    const f = readFoundation(foundationSessions(input));
    return Object.values(f.stock).flatMap(line => {
        const warning = stockWarning(stockYear(line), f.financial.planStart);
        return warning ? [{
            group: "second-look" as const,
            capability: "foundation",
            text: input.titles[3] + " → " + pageName(page) + " → Capacity & Delivery: " + (offeringName(f.foundationValue, line.offeringId) || "An Offering") + ". " + warning,
            place: {
                systemNumber: 3,
                sectionNumber: page.number,
                key: fieldKey({ systemNumber: 3, sectionNumber: page.number, path: [sectionSegment(BUSINESS_CAPABILITY_SECTIONS[1])] }),
                anchors: ["section-offering-delivery"]
            }
        }] : [];
    });
}

/**
 * MORE THAN AN EQUAL SHARE (the proposal "Busy & quiet periods in the forecast", B9; Mundy and Bullen, 2008): an Offering whose expected customers a year pass
 * an equal share of its Segment's market with the direct competitors; each opens its Expected Sales. A check, never a cap.
 */
function shareItems(input: ReviewInput): ReviewItem[] {
    const page = pageOf(input.sessions[3], AnswerType.BusinessEngagement);
    if (!page) {
        return [];
    }
    const f = readFoundation(foundationSessions(input));
    const identity = segmentIdentityOf(f.legalEntity.organisation, f.stage);
    return f.segments.flatMap(segment => segment.offerings.flatMap(offering => {
        const demand = f.engagement.demand[offering.id];
        const share = demand ? marketShareOf(demandResult(demand, f.engagement.demand), effectiveSegmentAnswers(segment, identity).tam?.[0]) : null;
        const direct = directCompetitors(segment.competitors);
        return share !== null && share > equalShare(direct) ? [{
            group: "second-look" as const,
            capability: "foundation",
            text: input.titles[3] + " → " + pageName(page) + " → Expected Sales: " + (offering.name.trim() || "An Offering") + ". Its expected customers are about "
                + Math.round(share) + "% of the market, more than an equal share with " + (direct === 1 ? "the one direct competitor" : direct + " direct competitors") + " (about " + Math.round(equalShare(direct)) + "%).",
            place: { systemNumber: 3, sectionNumber: page.number, anchors: ["demand-" + offering.id] }
        }] : [];
    }));
}

/**
 * DATES THAT CANNOT WORK (owner's go 2026-12-21 13:45 UTC+2, "Plan: opening stock in Tiles" C7): a Production card that starts before what it uses, or stock
 * that its supplier's lead time has arrive too late (productionDateFaults); each opens the card to change.
 */
function productionDateItems(input: ReviewInput): ReviewItem[] {
    const page = pageOf(input.sessions[3], AnswerType.BusinessCapability);
    if (!page) {
        return [];
    }
    const { capability } = readFoundation(foundationSessions(input));
    const settings = input.globalSettings === undefined ? undefined : asGlobalSettings(input.globalSettings);
    // (And an Offering-made card that starts before the one it waits for has ended: madeCardOrderFaults, the Offering-made cards plan, step 5.)
    return [...productionDateFaults(capability, settings?.openingDate ?? ""), ...madeCardOrderFaults(capability)].map(fault => ({
        group: "second-look" as const,
        capability: "foundation",
        text: input.titles[3] + " → " + pageName(page) + ": " + fault.text,
        place: { systemNumber: 3, sectionNumber: page.number, anchors: [fault.id] }
    }));
}

function missing(input: ReviewInput): ReviewItem[] {

    const plan = businessPlan(foundationSessions(input), { gaps: true });
    const items: ReviewItem[] = [];

    for (const section of plan.sections ?? []) {
        section.blocks.forEach((block, index) => {
            const next = section.blocks[index + 1];
            if (block.kind !== "subheading" || next?.kind !== "paragraph" || next.text !== "Not covered by the Foundation answers.") {
                return;
            }
            const target = MISSING_PLACES[block.text];
            const page = target ? pageOf(input.sessions[target.systemNumber], target.type) : undefined;
            if (!target || !page) {
                return;
            }
            items.push({
                group: "missing",
                capability: "foundation",
                text: "The Business Plan's " + block.text + " is not covered yet: " + input.titles[target.systemNumber] + " → " + pageName(page) + ".",
                place: {
                    systemNumber: target.systemNumber,
                    sectionNumber: page.number,
                    ...(target.section ? { key: fieldKey({ systemNumber: target.systemNumber, sectionNumber: page.number, path: [target.section] }) } : {})
                }
            });
        });
    }

    return items;

}

/**
 * THE OFFERINGS' OWN ITEMS (2026-12-18, the Offering card proposal): an Offering whose Type or group none of the activity codes covers is still open (G8: "detect and
 * require changes"); one saved as a Hybrid asks for an Offering for the other part, until its Segment has one or its Type is chosen again; one that was food or drink
 * says Tiles does not cover food (Questions 4 s17).
 */
/** How long until they have it?, as the most weeks it allows and its words (Longer allows any). */
const MAKER_WEEKS_TOLD: Readonly<Record<string, { weeks: number; words: string }>> = {
    now: { weeks: 0, words: "straight away" },
    week: { weeks: 1, words: "within a week" },
    weeks: { weeks: 4, words: "one to four weeks" },
    months: { weeks: 13, words: "one to three months" }
};

function offeringItems(input: ReviewInput): ReviewItem[] {
    const page = pageOf(input.sessions[3], AnswerType.BusinessFoundation);
    if (!page) {
        return [];
    }
    const f = readFoundation(foundationSessions(input));
    const organisation = f.legalEntity.organisation;
    const identity = segmentIdentityOf(organisation, f.stage);
    const codes = organisation.activities.map(activity => activity.code);
    const where = input.titles[3] + " → " + pageName(page) + ": ";
    const capabilityPage = pageOf(input.sessions[3], AnswerType.BusinessCapability);
    const saved = asBusinessCapabilityValue(capabilityPage ? input.sessions[3]?.getResponse(capabilityPage.number) : undefined);
    const items: ReviewItem[] = [];
    for (const segment of f.segments) {
        // (A DIRECT COMPETITOR OF ANOTHER TYPE (the competitor cards proposal, C3; owner's go 2026-12-31 19:04 UTC+2; Questions 14, K1): a direct competitor sells the
        // same kind of offering, so one whose K1 is a Type none of the Segment's Offerings has reads as an indirect one. Asked only, the Type stays as chosen.)
        const segmentName = segment.name.trim() || "Segment " + (f.segments.indexOf(segment) + 1);
        const types = [...new Set(segment.offerings.map(offering => offering.category ?? "").filter(type => OFFER_TYPE_WORDS[type] !== undefined))];
        segment.competitors.forEach((competitor, at) => {
            const offer = competitor.questions?.k1?.[0] ?? "";
            if ((competitor.type || "direct") !== "direct" || !OFFER_TYPE_WORDS[offer] || types.length === 0 || types.includes(offer)) {
                return;
            }
            const name = competitor.name.trim() || "Competitor " + (at + 1);
            const theirs = types.map(type => OFFER_TYPE_WORDS[type]);
            const list = theirs.length === 1 ? theirs[0] : theirs.slice(0, -1).join(", ") + " and " + theirs[theirs.length - 1];
            items.push({
                group: "second-look", capability: "foundation",
                place: { systemNumber: 3, sectionNumber: page.number, key: fieldKey({ systemNumber: 3, sectionNumber: page.number, path: [sectionSegment(BUSINESS_FOUNDATION_SUBSECTIONS[1])] }), anchors: [competitor.id] },
                text: where + name + " sells " + OFFER_TYPE_WORDS[offer] + ", and " + (segment.offerings.length === 1 ? "your Offering for " + segmentName + " is " + list
                    : "your Offerings for " + segmentName + " are " + (theirs.length === 1 ? "all " + OFFER_TYPES_PLURAL[types[0]] : list)) + ". Is it an indirect competitor?"
            });
        });
        segment.offerings.forEach((offering, at) => {
            const name = offering.name.trim() || "Offering " + (at + 1);
            const place = { systemNumber: 3, sectionNumber: page.number, key: fieldKey({ systemNumber: 3, sectionNumber: page.number, path: [sectionSegment(BUSINESS_FOUNDATION_SUBSECTIONS[2])] }), anchors: [offering.id] };
            const group = offeringFormOf({ category: offering.category, questions: effectiveOfferingAnswers(offering, segment, identity) }) === "classes" ? "classes" : undefined;
            const kind = offeringKindOf(offering.category, group);
            if (kind && !kindFitsCodes(organisation.country, codes, offering.category, group)) {
                items.push({ group: "open", capability: "foundation", place, text: where + name + " is " + KIND_WORDS[kind].is + ", and your activities have no " + KIND_WORDS[kind].code + " code: add one on its Offering card." });
            }
            const product = offering.category === "Physical product" || offering.category === "Digital product";
            const otherPart = segment.offerings.some(other => other.id !== offering.id && (product ? other.category === "Service" : other.category === "Physical product" || other.category === "Digital product"));
            if (offering.wasHybrid && !otherPart) {
                items.push({ group: "second-look", capability: "foundation", place, text: where + name + " was a product and a service: add an Offering for the other part." });
            }
            // (THE MAKER SENDS IN TIME (D2, owner's go 2026-12-28 13:24 UTC+2, the delivery and supplier terms proposal): where the maker sends each order, its card's
            // Days to deliver hold the making and the sending, so they fit in How long until they have it?)
            const answers = effectiveOfferingAnswers(offering, segment, identity);
            const told = MAKER_WEEKS_TOLD[answers.o15?.[0] ?? ""];
            // (Every Maker card the founder keeps, used yet or not: the capability as saved.)
            if (answers.o26s?.[0] === "maker" && told !== undefined) {
                [...saved.offering.providers, ...saved.offering.professionals]
                    .filter(partner => partner.group === "producers-wholesalers" && partner.offeringIds.includes(offering.id))
                    .forEach(maker => {
                        const days = leadDaysOf(maker);
                        if (days > 0 && days / 7 > told.weeks) {
                            items.push({ group: "second-look", capability: "foundation", place, text: where + name + ": " + (maker.name.trim() || "its maker") + " takes " + countWords(days) + (days === 1 ? " day" : " days") + " to deliver, longer than customers are told (" + told.words + ")." });
                        }
                    });
            }
            if (offering.wasFood) {
                items.push({ group: "second-look", capability: "foundation", place, text: where + name + " was food or drink, which Tiles does not cover: its rules and its waste are left out of the plan." });
            }
        });
    }
    return items;
}

/** An Offering's Type, or a competitor's K1, inside a sentence. */
const OFFER_TYPE_WORDS: Readonly<Record<string, string>> = { "Physical product": "a physical product", "Digital product": "a digital product", Service: "a service" };
const OFFER_TYPES_PLURAL: Readonly<Record<string, string>> = { "Physical product": "physical products", "Digital product": "digital products", Service: "services" };

/**
 * ANSWERS OVER THEIR LIMIT (I10, the channels plan, 2026-12-19): a saved answer that holds more than its question now allows stays as it is until it is
 * changed, and is listed here so the founder keeps the main ones. Each name written under Other counts as one (ticksUsed).
 */
function limitItems(input: ReviewInput): ReviewItem[] {
    const page = pageOf(input.sessions[3], AnswerType.BusinessFoundation);
    if (!page) {
        return [];
    }
    const f = readFoundation(foundationSessions(input));
    const where = input.titles[3] + " → " + pageName(page) + ": ";
    const key = fieldKey({ systemNumber: 3, sectionNumber: page.number, path: [sectionSegment(BUSINESS_FOUNDATION_SUBSECTIONS[0])] });
    const items: ReviewItem[] = [];
    // (A question that left Positioning takes the stage's limit, Positioning's outcome limit: an answer over it stays after a stage change and is listed here (Plan A of the
    // "max" limits, owner's go 2026-12-25 00:45 UTC+2).)
    const stageMax = choiceLimit(f.stage, "outcome");
    const over = (answers: Readonly<Record<string, readonly string[] | undefined>>, questions: readonly { id: string; label: string; many: boolean; max?: number; fromPositioning?: boolean }[], whose: string, anchor: string) => {
        questions.forEach(question => {
            const max = question.max ?? (question.fromPositioning ? stageMax ?? undefined : undefined);
            if (!question.many || max === undefined) {
                return;
            }
            const used = ticksUsed(answers, question.id);
            if (used > max) {
                items.push({ group: "second-look", capability: "foundation", place: { systemNumber: 3, sectionNumber: page.number, key, anchors: [anchor] },
                    text: where + whose + ": “" + profileWho(question.label) + "” has " + used + ", more than " + max + ": " + keepWords(max) });
            }
        });
    };
    const identity = segmentIdentityOf(f.legalEntity.organisation, f.stage);
    f.segments.forEach((segment, at) => {
        const name = segment.name.trim() || "Segment " + (at + 1);
        over(segment.questions, SEGMENT_QUESTIONS, name, segment.id);
        // (A SAVED MARKETPLACE THE RULES NO LONGER OFFER (K1, the plan "Segment card & Business System unlock", 2.5): it stays ticked on the card until the
        // founder changes it, and is listed here, as Identity's codes or Positioning can hide it from elsewhere.)
        const saved = (segment.questions.setting ?? []).includes("marketplace") ? segment.questions.marketplaces ?? [] : [];
        const offered = saved.length > 0 ? segmentMarketplaceOptions(segment, identity).map(option => option.id) : [];
        const hidden = saved.filter(id => id !== "other" && !offered.includes(id)).map(id => MARKETPLACES.find(entry => entry.id === id)?.label ?? id);
        if (hidden.length > 0) {
            items.push({ group: "second-look", capability: "foundation", place: { systemNumber: 3, sectionNumber: page.number, key, anchors: [segment.id] },
                text: where + name + ": " + hidden.join(" and ") + (hidden.length === 1 ? " no longer fits" : " no longer fit") + " this Segment's answers: choose the marketplaces they shop on again." });
        }
        segment.profiles.forEach((profile, index) => {
            const who = name + ", " + (profile.name.trim() || "Profile " + (index + 1));
            over(profile.questions ?? {}, PROFILE_QUESTIONS, who, profile.id);
            // (The end user's outcome takes the stage's limit too.)
            const outcomeMax = profileOutcomeLimit({ stage: f.stage });
            over(profile.user?.questions ?? {}, PROFILE_USER_QUESTIONS.filter(question => question.id === "outcome").map(question => ({ ...question, max: outcomeMax ?? undefined })), who, profile.id);
        });
    });
    return [...positioningLimitItems(input, f), ...items];
}

/** "keep the main one." for a limit of one, "keep the main ones." for more. */
function keepWords(max: number): string {
    return max === 1 ? "keep the main one." : "keep the main ones.";
}

/**
 * POSITIONING'S ANSWERS OVER THE STAGE'S LIMIT (Plan A of the "max" limits, owner's go 2026-12-25 00:45 UTC+2): when the stage changes, an answer that holds more than the new
 * stage allows stays as it is (fitPositioningToStage) and is listed here, at Identity's Positioning, so the founder keeps the main ones: the relationship, each relationship's
 * audience, the buyer and end user relationships, the end user's life stage and the purpose (choiceLimit).
 */
function positioningLimitItems(input: ReviewInput, f: ReturnType<typeof readFoundation>): ReviewItem[] {
    const identity = input.sessions[1];
    const legal = pageOf(identity, AnswerType.LegalEntity);
    if (!legal) {
        return [];
    }
    const organisation = f.legalEntity.organisation;
    const where = input.titles[1] + " → " + pageName(legal) + ": " + positioningName(f.stage) + ": ";
    const place = { systemNumber: 1, sectionNumber: legal.number, key: fieldKey({ systemNumber: 1, sectionNumber: legal.number, path: ["positioning"] }) };
    const audience = choiceLimit(f.stage, "audience");
    const among = (ids: readonly string[], within: readonly string[]) => ids.filter(id => within.includes(id)).length;
    const questions: [string, number, number | null][] = [
        ["Seller & Buyer Relationship", organisation.customerType.length, choiceLimit(f.stage, "relationship")],
        ["Life-Stage / Scale", among(organisation.audience, AUDIENCE_IDS.slice(0, 4)), audience],
        ["Life-Stage / Scale", among(organisation.audience, AUDIENCE_IDS.slice(4)), audience],
        ["Buyer & End User relationship", among(organisation.endUser ?? [], RELATION_IDS_B2C), audience],
        ["Buyer & End User relationship", among(organisation.endUser ?? [], RELATION_IDS_B2B), audience],
        ["End User's Life-Stage", among(organisation.endUser ?? [], USER_AGE_IDS), audience],
        ["Purpose", (organisation.purpose ?? []).length, choiceLimit(f.stage, "outcome")]
    ];
    return questions.filter(([, used, max]) => max !== null && used > max).map(([label, used, max]) => ({
        group: "second-look" as const, capability: "foundation", place,
        text: where + "“" + label + "” has " + used + ", more than " + max + ": " + keepWords(max!)
    }));
}

/** Everything left to look at, in the Review page's order. */
export function reviewItems(input: ReviewInput): ReviewItem[] {
    return [...stillOpen(input), ...offeringItems(input), ...limitItems(input), ...secondLook(input), ...activitiesWithoutHrs(input), ...floorItems(input), ...stockItems(input), ...shareItems(input), ...productionDateItems(input), ...timing(input), ...keyDateItems(input), ...figureItems(input), ...missing(input), ...uncoveredSkills(input)];
}

/** Whether nothing is left to answer: nothing still open or missing from the documents. */
export function nothingOpen(items: readonly ReviewItem[]): boolean {
    return !items.some(item => item.group === "open" || item.group === "missing");
}

