import type { AnswerDefinition, Section } from "../model";
import type { InterviewSession } from "../interview";
import { incompleteCards } from "./cards/CardCompleteness.ts";
import { AnswerType } from "../enums/AnswerType.ts";
import {
    asBrandInventoryValue,
    asBrandStyleValue,
    asBusinessCapabilityValue,
    asBusinessEngagementValue,
    asBusinessFoundationValue,
    asLegalEntityValue,
    asStrategicPeriodValue,
    asStrategyFoundationValue,
    brandMarkFile,
    BRAND_COLOUR_SLOTS,
    BRAND_HIERARCHY_LEVELS,
    BRAND_IMAGE_MIN,
    BRAND_INVENTORY_SECTIONS,
    BRAND_STYLE_SECTIONS,
    BRAND_TYPEFACE_SLOTS,
    BUSINESS_CAPABILITY_SECTIONS,
    BUSINESS_ENGAGEMENT_SECTIONS,
    BUSINESS_FOUNDATION_SUBSECTIONS,
    businessResponsibleId,
    responsibleIsOff,
    isAnswerEmpty,
    isRangeSet,
    LEGAL_ENTITY_SECTIONS,
    normalizeHex,
    STRATEGY_FOUNDATION_SECTIONS,
    STRATEGY_SWOT_QUADRANTS,
    strategyGoalsForTheme
} from "./answers/AnswerUtils.ts";
import {
    asFinancialFoundationValue,
    asFinancialSustainabilityValue,
    FINANCIAL_FOUNDATION_SECTIONS,
    FINANCIAL_SUSTAINABILITY_SECTIONS,
    incomeTaxMissing
} from "./financial/FinancialModel.ts";
import { fieldKey, sectionSegment } from "./fields/FieldKeys.ts";
import { registrationDateApplies } from "./legal/LegalEntityJurisdictions.ts";
import { InterviewValidator } from "./InterviewValidator.ts";
import { monthOrdinal } from "./financial/FinancialModel.ts";
import { parseAmount } from "./financial/Amounts.ts";
import { pageStatus } from "./status/PageStatus.ts";
import { asVisionAmbitions, asVisionReach } from "./choices/VisionChoices.ts";
import { asAmbassadorChoices } from "./choices/AmbassadorChoices.ts";

/** The Ambassador's four texts, by their saved keys (Questions 11). */
const AMBASSADOR_TEXTS = ["aesthetics", "attitude-body-language", "communication-voice", "imprint"] as const;
import { effectiveOfferingAnswers } from "./answers/EffectiveAnswers.ts";

/*
    STILL OPEN: what is missing, by the CARD (or, where a page has no
    cards, the section) it is missing from -- "Warp & Weft Throw: value
    proposition" -- by the same rules the validator applies, so a page
    the rail calls defined has nothing here. Plus every activity with
    no responsible founder where there are several to choose from.

    Each item names where to go: the card (its anchor, and its key) or
    the section.
*/

interface OpenPlace {
    systemNumber: number;
    sectionNumber: number;
    key?: string;
    anchors?: string[];
}

export interface OpenItem {
    /** "<Card or section>: <what is missing>." */
    text: string;
    place: OpenPlace;
}

const validator = new InterviewValidator();

/**
 * What the Positioning tile still lacks: each of its questions with no choice (the audience and the buyer's category are asked for each relationship chosen). The differentiation and the
 * outcomes are not Positioning's since 2026-11-08 (owner): the Business System asks them.
 */
export function positioningLacks(organisation: { customerType: string[]; audience: string[]; buyerCategory: string[]; purpose: string[] }): string[] {
    const scales = ["solo", "smb", "mid", "enterprise"];
    const stages = ["young", "adult", "senior"];
    const models = organisation.customerType;
    return [
        models.length === 0 && "the seller and buyer relationship",
        models.some(model => !organisation.audience.some(id => (model === "b2b" ? scales : stages).includes(id))) && "the audience",
        models.some(model => !organisation.buyerCategory.some(id => id.startsWith(model + ":"))) && "the buyer's category",
        organisation.purpose.length === 0 && "the purpose"
    ].filter((word): word is string => !!word);
}

/** "a, b and c". */
function list(words: string[]): string {
    return words.length <= 1 ? words.join("") : words.slice(0, -1).join(", ") + " and " + words[words.length - 1];
}

function blank(value: unknown): boolean {
    return typeof value !== "string" || value.trim().length === 0;
}

/**
 * What is missing on one page of a System, by card or section, each
 * sentence led by where it is ("3. Business System → 1. Foundation").
 */
export function openItemsOf(
    systemNumber: number,
    session: InterviewSession,
    where: (section: Section) => string,
    resolveSharedValue?: (answer: AnswerDefinition) => unknown,
    /** The name of the Positioning tile at the business stage ("Early Positioning"), for the item that says what it still lacks. */
    positioningTile = "Early Positioning"
): OpenItem[] {

    const items: OpenItem[] = [];

    for (const section of session.getSections()) {

        const answer = section.answer;
        const value = session.getResponse(section.number);
        const at = where(section);
        // (The Identity System's Definition, by its id in the saved answer, said as the caller says every place: the page's name and its place in the rail.)
        const definitionAt = (() => { const definition = session.getSections().find(candidate => candidate.number === 1); return definition ? where(definition) : at; })();
        const key = (...path: string[]) => fieldKey({ systemNumber, sectionNumber: section.number, path });
        const add = (text: string, place: Partial<OpenPlace> = {}) =>
            items.push({ text: at + ": " + text, place: { systemNumber, sectionNumber: section.number, ...place } });
        const sectionItem = (title: string, what: string, anchors?: string[]) =>
            add(title + ": " + what + ".", { key: key(sectionSegment(title)), ...(anchors ? { anchors } : {}) });

        if (!answer || answer.type === AnswerType.StrategicRoadmap) {
            continue;
        }

        // A page of columns: each column left empty.
        const columns = answer.type === AnswerType.SharedAnswer ? validator.mirroredAnswer(answer) : answer;
        if (columns?.type === AnswerType.MultiPart && columns.columns && columns.parts) {
            const shown = answer.type === AnswerType.SharedAnswer ? resolveSharedValue?.(answer) : value;
            if (answer.type === AnswerType.SharedAnswer && shown === undefined) {
                continue;
            }
            const values = shown && typeof shown === "object" && !Array.isArray(shown) ? shown as Record<string, unknown> : {};
            // (On the Identity System's Definition the Organization's and the Positioning's free texts are their optional Notes: an empty one is no open item. What each tile still lacks is said from the Legal Entity answer, below.)
            const noted = systemNumber === 1 && columns.parts.some(part => part.id === "description") && columns.parts.some(part => part.id === "positioning");
            for (const part of columns.parts) {
                if (noted && (part.id === "description" || part.id === "positioning")) {
                    if (part.id === "positioning") {
                        const legal = session.getSections().find(candidate => candidate.answer?.type === AnswerType.LegalEntity);
                        if (legal) {
                            const missing = positioningLacks(asLegalEntityValue(session.getResponse(legal.number)).organisation);
                            if (missing.length > 0) {
                                add(positioningTile + ": " + list(missing) + " not chosen yet.", { key: key(part.id) });
                            }
                        }
                    }
                    continue;
                }
                if (isAnswerEmpty(part.answer, values[part.id])) {
                    // (On the Identity System the Mission and the Vision are saved in Definition and drawn in Purpose, Mission & Vision (Questions 9): the item says where they are drawn; its key is the saved one.)
                    const drawnIn = noted && (part.id === "mission" || part.id === "vision")
                        ? session.getSections().find(candidate => candidate.answer?.parts?.some(other => other.id === "philosophy"))
                        : undefined;
                    if (drawnIn) {
                        items.push({ text: where(drawnIn) + ": " + part.label + ": not answered yet.", place: { systemNumber, sectionNumber: section.number, key: key(part.id) } });
                        continue;
                    }
                    add(part.label + ": not answered yet.", { key: key(part.id) });
                }
            }
            // (THE VISION'S FUTURE (Questions 9, 3.8, PB7 and PB8): once the Vision has text and either choice is empty, an item where the Mission & Vision is drawn.)
            if (noted && columns.parts.some(part => part.id === "vision") && !isAnswerEmpty(columns.parts.find(part => part.id === "vision")!.answer, values.vision)
                && (asVisionAmbitions(values.visionAmbitions).length === 0 || !asVisionReach(values.visionReach))) {
                const drawnIn = session.getSections().find(candidate => candidate.answer?.parts?.some(other => other.id === "philosophy"));
                items.push({ text: (drawnIn ? where(drawnIn) : at) + ": Your Vision's future: not chosen yet.", place: { systemNumber, sectionNumber: section.number, key: key("vision") } });
            }
            // (THE AMBASSADOR'S CHARACTER (Questions 11, section 5, BA1): once any of its four texts is written and no character is chosen, at its Aesthetics tile.)
            if (AMBASSADOR_TEXTS.every(id => columns.parts!.some(part => part.id === id)) && AMBASSADOR_TEXTS.some(id => typeof values[id] === "string" && (values[id] as string).trim() !== "")
                && (asAmbassadorChoices(values).character ?? []).length === 0) {
                add("Your Ambassador's character: not chosen yet.", { key: key("aesthetics") });
            }
            continue;
        }

        switch (answer.type) {

            case AnswerType.LegalEntity: {
                const entity = asLegalEntityValue(value);
                const organisation = entity.organisation;
                const missing = [
                    blank(organisation.name) && "name",
                    blank(organisation.country) && "country",
                    blank(organisation.addressLine1) && "address",
                    blank(organisation.legalForm) && blank(organisation.legalFormOther) && "legal form"
                ].filter((word): word is string => !!word);
                if (missing.length > 0) {
                    // (The Organization is a tile of the Identity System's Definition: its key is the tile's. The page is said by its name, from the page list by its section's id.)
                    items.push({ text: definitionAt + ": Organisation: " + list(missing) + ".", place: { systemNumber, sectionNumber: 1, key: fieldKey({ systemNumber, sectionNumber: 1, path: ["description"] }) } });
                }
                if (!entity.founders.some(founder => !blank(founder.name))) {
                    // (Founders & Ownership is a tile of the Identity System's Definition since 2026-11-09: the item says it there and opens that page.)
                    items.push({ text: definitionAt + ": " + LEGAL_ENTITY_SECTIONS[1] + ": a founder's name.", place: { systemNumber, sectionNumber: 1, anchors: ["legal-section-1"] } });
                }
                const planned = entity.formation.status === "planned";
                const formation = [
                    // Not asked, required or checked for a sole trader / sole proprietorship (Questions 7, Registration Date; owner, 2026-11-01).
                    !planned && blank(entity.formation.date) && registrationDateApplies(entity.organisation.country, entity.organisation.subdivision, entity.organisation.legalForm) && "formation date",
                    blank(entity.formation.authority) && "registration authority",
                    !planned && blank(entity.formation.registrationNumber) && "registration number"
                ].filter((word): word is string => !!word);
                if (formation.length > 0) {
                    sectionItem(LEGAL_ENTITY_SECTIONS[2], list(formation), ["legal-section-2"]);
                }
                const tax = [
                    !planned && blank(entity.tax.identificationNumber) && "tax identification number",
                    !planned && entity.tax.consumptionTaxStatus === "yes" && blank(entity.tax.consumptionTaxNumber) && "sales-tax registration number"
                ].filter((word): word is string => !!word);
                if (tax.length > 0) {
                    sectionItem(LEGAL_ENTITY_SECTIONS[3], list(tax), ["legal-section-3"]);
                }
                break;
            }

            case AnswerType.BrandStyle: {
                const style = asBrandStyleValue(value);
                const colours = style.colours.map((colour, index) => ({ colour, label: colour.name.trim() || BRAND_COLOUR_SLOTS[index]?.label || "Colour " + (index + 1) }))
                    .filter(entry => entry.colour.enabled);
                if (colours.length === 0) {
                    sectionItem(BRAND_STYLE_SECTIONS[0], "a colour");
                }
                colours.filter(entry => normalizeHex(entry.colour.hex) === undefined)
                    .forEach(entry => sectionItem(BRAND_STYLE_SECTIONS[0], entry.label + "'s HEX"));
                const typefaces = style.typefaces.map((typeface, index) => ({ typeface, label: BRAND_TYPEFACE_SLOTS[index]?.label ?? "Typeface " + (index + 1) }))
                    .filter(entry => entry.typeface.enabled);
                if (typefaces.length === 0) {
                    sectionItem(BRAND_STYLE_SECTIONS[1], "a typeface");
                }
                typefaces.filter(entry => blank(entry.typeface.font))
                    .forEach(entry => sectionItem(BRAND_STYLE_SECTIONS[1], entry.label + " font"));
                const levels = BRAND_HIERARCHY_LEVELS.map(level => ({ level: style.hierarchy[level.id], label: level.label }))
                    .filter(entry => entry.level?.enabled);
                if (levels.length === 0) {
                    sectionItem(BRAND_STYLE_SECTIONS[2], "a text level");
                }
                levels.filter(entry => !(/^\d+$/.test(entry.level.size.trim()) && Number(entry.level.size.trim()) >= 8))
                    .forEach(entry => sectionItem(BRAND_STYLE_SECTIONS[2], entry.label + " size"));
                const marks = [!brandMarkFile(style.inventory.icon) && "icon", !brandMarkFile(style.inventory.logo) && "logo"]
                    .filter((word): word is string => !!word);
                if (marks.length > 0) {
                    sectionItem(BRAND_INVENTORY_SECTIONS[0], list(marks));
                }
                const images = style.inventory.images.filter(image => !!image.dataUrl).length;
                if (images < BRAND_IMAGE_MIN) {
                    sectionItem(BRAND_INVENTORY_SECTIONS[1], "at least " + BRAND_IMAGE_MIN + " images (" + images + " so far)");
                }
                break;
            }

            case AnswerType.BrandInventory: {
                const inventory = asBrandInventoryValue(value);
                const marks = [!brandMarkFile(inventory.icon) && "icon", !brandMarkFile(inventory.logo) && "logo"]
                    .filter((word): word is string => !!word);
                if (marks.length > 0) {
                    sectionItem(BRAND_INVENTORY_SECTIONS[0], list(marks));
                }
                const images = inventory.images.filter(image => !!image.dataUrl).length;
                if (images < BRAND_IMAGE_MIN) {
                    sectionItem(BRAND_INVENTORY_SECTIONS[1], "at least " + BRAND_IMAGE_MIN + " images (" + images + " so far)");
                }
                break;
            }

            case AnswerType.BusinessFoundation: {
                const foundation = asBusinessFoundationValue(value);
                const named = foundation.segments.filter(segment => !blank(segment.name));
                if (!named.some(segment => segment.profiles.some(profile => !blank(profile.name)))) {
                    sectionItem(BUSINESS_FOUNDATION_SUBSECTIONS[0], named.length === 0 ? "a named Segment with a named Profile" : "a named Profile");
                }
                if (!foundation.segments.some(segment => segment.competitors.some(competitor => !blank(competitor.name)))) {
                    sectionItem(BUSINESS_FOUNDATION_SUBSECTIONS[1], "a named competitor or alternative");
                }
                if (!foundation.segments.some(segment => segment.offerings.some(offering => !blank(offering.name)))) {
                    sectionItem(BUSINESS_FOUNDATION_SUBSECTIONS[2], "a named Offering");
                } else {
                    // A second Segment reaches the later pages with nothing of its own (phase 5f, 2026-11-09): named, with no named Offering and no named competitor.
                    named.filter(segment => !segment.offerings.some(offering => !blank(offering.name)) && !segment.competitors.some(competitor => !blank(competitor.name))).forEach(segment =>
                        add(segment.name.trim() + ": a named Offering and a named competitor or alternative.", { key: key(sectionSegment(BUSINESS_FOUNDATION_SUBSECTIONS[0])), anchors: [segment.id] }));
                }
                // What the later pages read of each Offering (specifications/03-business-system/README.md): its Type (Page 3 hides stock for a service) and what one sale is (Pages 2, 3 and 5 start from it).
                foundation.segments.forEach(segment => segment.offerings.forEach((offering, at) => {
                    const name = offering.name.trim() || "Offering " + (at + 1);
                    const place = { key: key(sectionSegment(BUSINESS_FOUNDATION_SUBSECTIONS[2])), anchors: [offering.id] };
                    if (blank(offering.category)) {
                        add(name + ": Type: not chosen yet.", place);
                    }
                    if (!blank(offering.category) && (effectiveOfferingAnswers(offering, segment, undefined).o25 ?? []).length === 0) {
                        add(name + ": what one sale is: not chosen yet.", place);
                    }
                }));
                named.filter(segment => blank(segment.valueProposition)).forEach(segment =>
                    add(segment.name.trim() + ": value proposition.", { key: key(sectionSegment(BUSINESS_FOUNDATION_SUBSECTIONS[3])), anchors: [segment.id] }));
                break;
            }

            case AnswerType.BusinessEngagement: {
                const engagement = asBusinessEngagementValue(value);
                if (!engagement.segments.some(segment => segment.channels.some(channel => !blank(channel.name)))) {
                    sectionItem(BUSINESS_ENGAGEMENT_SECTIONS[0], "a named channel");
                }
                if (!engagement.segments.some(segment => segment.offerings.some(offering =>
                    offering.types.some(type => !blank(offering.typeDetail[type]?.purpose))))) {
                    sectionItem(BUSINESS_ENGAGEMENT_SECTIONS[1], "a relationship type with its purpose");
                }
                break;
            }

            case AnswerType.BusinessCapability: {
                const capability = asBusinessCapabilityValue(value);
                const [infrastructure, offering] = BUSINESS_CAPABILITY_SECTIONS.map(sectionSegment);
                const founderIds = capability.founders.filter(founder => !blank(founder.name)).map(founder => founder.id);
                if (founderIds.length === 0) {
                    sectionItem(BUSINESS_CAPABILITY_SECTIONS[0], "a founder (named on the Legal Entity)");
                }
                const withOffering = (entry: { name: string; offeringIds: string[] }) => !blank(entry.name) && entry.offeringIds.length > 0;
                if (!(capability.offering.resources.some(withOffering) || capability.offering.activities.some(withOffering) ||
                    capability.offering.professionals.some(withOffering) || capability.offering.providers.some(withOffering))) {
                    sectionItem(BUSINESS_CAPABILITY_SECTIONS[1], "a named resource, activity or partner linked to an Offering");
                }
                // A card that lacks a required answer is stored, flagged, and counted nowhere: each is an open item (CardCompleteness.ts).
                const missing = incompleteCards(capability);
                const cards: { id: string; name: string; rail: ReturnType<typeof sectionSegment> }[] = [
                    ...Object.values(capability.resources).flat().flatMap(subsection => subsection.slots).map(card => ({ id: card.id, name: card.name || "A resource", rail: infrastructure })),
                    ...capability.activities.flatMap(category => category.activities).map(card => ({ id: card.id, name: card.name || "An activity", rail: infrastructure })),
                    ...[...capability.professionals, ...capability.providers].map(card => ({ id: card.id, name: card.name || "A partner or provider", rail: infrastructure })),
                    ...capability.offering.resources.map(card => ({ id: card.id, name: card.name || "A resource", rail: offering })),
                    ...capability.offering.activities.map(card => ({ id: card.id, name: card.name || "An activity", rail: offering })),
                    ...[...capability.offering.professionals, ...capability.offering.providers].map(card => ({ id: card.id, name: card.name || "A partner or provider", rail: offering })),
                    ...capability.founders.map(card => ({ id: card.id, name: card.name || "A founder", rail: infrastructure }))
                ];
                cards.forEach(card => {
                    const fields = missing.get(card.id);
                    if (fields) {
                        add(card.name.trim() + ": " + list(fields.map(field => field.toLowerCase())) + " missing; it is not counted yet.", { key: key(card.rail, card.id), anchors: [card.id] });
                    }
                });
                // Several founders: every activity needs one of them responsible.
                if (founderIds.length > 1) {
                    const activities = [
                        ...capability.activities.flatMap(category => category.activities).map(activity => ({ activity, rail: infrastructure })),
                        ...capability.offering.activities.map(activity => ({ activity, rail: offering }))
                    ];
                    activities.forEach(({ activity, rail }, index) => {
                        if (!activity.completed && !blank(activity.name) && !responsibleIsOff(activity) && !businessResponsibleId(activity, founderIds)) {
                            add((activity.name.trim() || "Activity " + (index + 1)) + ": responsible founder.",
                                { key: key(rail, activity.id), anchors: [activity.id] });
                        }
                    });
                }
                break;
            }

            case AnswerType.FinancialFoundation: {
                const financial = asFinancialFoundationValue(value);
                if (monthOrdinal(financial.planStart) === null) {
                    add("Plan Start: not chosen yet.", { key: key("plan-start") });
                }
                if (incomeTaxMissing(financial)) {
                    add("Income Tax: " + (financial.incomeTax === "rate" ? "rate not given yet." : "not chosen yet."), { key: key("income-tax") });
                }
                if (financial.funding.every(source => (parseAmount(source.amount) ?? 0) === 0) && Object.keys(financial.founderCapital).length === 0) {
                    sectionItem(FINANCIAL_FOUNDATION_SECTIONS[1], "a funding source with its amount, or the founders' capital");
                }
                break;
            }

            case AnswerType.FinancialSustainability: {
                if (asFinancialSustainabilityValue(value).streams.length === 0) {
                    sectionItem(FINANCIAL_SUSTAINABILITY_SECTIONS[0], "a revenue stream");
                }
                break;
            }

            case AnswerType.StrategyFoundation: {
                const foundation = asStrategyFoundationValue(value);
                if (blank(foundation.situation)) {
                    sectionItem(STRATEGY_FOUNDATION_SECTIONS[0], "not answered yet");
                }
                const quadrants = STRATEGY_SWOT_QUADRANTS.filter(quadrant => !(foundation.swot[quadrant.id] ?? []).some(entry => !blank(entry)))
                    .map(quadrant => quadrant.label.toLowerCase());
                if (quadrants.length > 0) {
                    sectionItem(STRATEGY_FOUNDATION_SECTIONS[1], list(quadrants));
                }
                if (blank(foundation.compass)) {
                    sectionItem(STRATEGY_FOUNDATION_SECTIONS[2], "not answered yet");
                }
                if (!isRangeSet(foundation.period)) {
                    sectionItem(STRATEGY_FOUNDATION_SECTIONS[3], "its start and end");
                }
                break;
            }

            case AnswerType.StrategicPeriod: {
                const strategy = session.getSections().find(candidate => candidate.answer?.type === AnswerType.StrategyFoundation);
                if (!strategy) {
                    break;
                }
                const themes = asStrategyFoundationValue(session.getResponse(strategy.number)).themes;
                const period = asStrategicPeriodValue(value);
                themes.filter(theme => !blank(theme.name)).forEach(theme => {
                    strategyGoalsForTheme(period, theme.id).forEach((goal, goalIndex) => {
                        if (blank(goal.name)) {
                            add(theme.name.trim() + ", Goal " + (goalIndex + 1) + ": name.", { key: key(theme.id, goal.id), anchors: [goal.id] });
                            return;
                        }
                        goal.objectives.forEach((objective, objectiveIndex) => {
                            const missing = [
                                blank(objective.name) && "name",
                                !isRangeSet(objective.period) && "period",
                                !objective.initiatives.some(entry => !blank(entry)) && "an initiative",
                                !objective.metrics.some(metric => !blank(metric.name)) && "a metric"
                            ].filter((word): word is string => !!word);
                            if (missing.length > 0) {
                                add((objective.name.trim() || goal.name.trim() + ", Objective " + (objectiveIndex + 1)) + ": " + list(missing) + ".",
                                    { key: key(theme.id, objective.id), anchors: [objective.id, goal.id] });
                            }
                        });
                    });
                });
                break;
            }

            default:
                // Any other page (a System's own editors): answered or
                // not, as the validator judges it.
                if (!validator.isPageComplete(session, section, resolveSharedValue)) {
                    add(pageStatus(session, section, resolveSharedValue) === "not-started" ? "not answered yet." : "not finished.");
                }

        }

    }

    return items;

}
