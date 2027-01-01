/* Part of BusinessDocuments.ts (split by its sections, 2026-11-10: the same code, in files of one topic each; BusinessDocuments.ts re-exports every part). */

import { currencyMark } from "../financial/Currencies.ts";
import { unitsProduced } from "../financial/stockLine.ts";
import { ambassadorShown, asAmbassadorChoices, brandVoiceLine } from "../choices/AmbassadorChoices.ts";
import { OFFERING_QUESTIONS, offeringAnswerLines, offeringOptions } from "../choices/OfferingQuestions.ts";
import { workspacesOf, WORKSPACE_GROUP_ID, COST_FREQUENCY_COLUMN } from "../answers/AnswerUtils.ts";
import { offeringRelationshipsFor } from "../JourneySuggestions.ts";
import { activitiesLine, positioningDocumentTitle } from "../ActivityClassification.ts";
import { SEGMENT_QUESTIONS, segmentDocumentLines, segmentBoxAnswered } from "../choices/SegmentQuestions.ts";
import { segmentContextFor, segmentIdentityOf, segmentIsBusiness, settledSegmentAnswers } from "../SegmentContext.ts";
import { effectiveOfferingAnswers, effectiveProfileAnswers, offeringContextOf } from "../answers/EffectiveAnswers.ts";
import { profilePersona } from "../choices/ProfileQuestions.ts";
import { AnswerType } from "../../enums/AnswerType.ts";
import { WEEKS_PER_MONTH, demandResult, founderMonthlySalary, hasDemand } from "../DemandCapacity.ts";
import { addressCity, businessProfileNeedItems, BUSINESS_ACTIVITY_CATEGORIES, BUSINESS_CHANNEL_ALL_OFFERINGS, BUSINESS_JOURNEY_STAGES, BUSINESS_COMPETITOR_TYPES, relationshipTypeLabel, BUSINESS_RESOURCE_GROUPS, BUSINESS_RESOURCE_STATUSES, BUSINESS_WORKSPACE_KINDS, isCostingStatus, type BusinessPartnerValue, type ExportBlock, type LegalEntityValue, type StrategyMonthValue, asFoundersProfileValue, type StrategyMetricValue, founderProfileHasText, founderProfileOf, founderProfiles, founderSkillLines, strategyObjectiveOwnerId, workspaceCardName } from "../answers/AnswerUtils.ts";
import { type ExportContent } from "../export/ExportContentBuilder.ts";
import { financialForecast, forecastView, type ForecastViewTable } from "../financial/FinancialForecast.ts";
import { details, financialFoundationBlocks, financialSustainabilityBlocks, heading, labelled, labelledList, list, offeringName, offeringNames, capacityBlocks, brandStyleBlocks, paragraph, table, titled , offeringSplitText } from "../export/ExportRenderers.ts";
import { whatItWouldTake, COST_FREQUENCIES, COST_GROUPS, FUNDING_STATUSES, planLength, revenueModelLabel, planYears, salesCapacity, busiestFounderMonth, allFunding, asFinancialFoundationValue, fundingStanding, fundingType, isLoan, isNonCash, loanSchedule, loanCover, matchFunding, isScheduled, monthlyEquivalent, parseAmount, moneyFormatter, planMonthLabel, spentBeforePlan, type CostLine, costAmountShown, offeringEconomicsOf, priceShown, deliveryShare, optionsSentence } from "../financial/FinancialModel.ts";
import { monthsToTargetText } from "../financial/ContingencyFunds.ts";
import { COUNTRIES, jurisdictionProfile } from "../legal/LegalEntityJurisdictions.ts";
import { brandGuidePictures, brandPictures, costName, coverLines, listItems, monthName, payWord, priceText, readFoundation, section, shortMonth, swotStartsOf, text, type Foundation, type FoundationSessions } from "./reading.ts";
import { neededSkillLine, neededSkills, skillsOf } from "../capability/skills.ts";
import { dateText, productionMakesText } from "../capability/production.ts";
import { openingStockReady } from "../capability/openingStock.ts";
import { stockMonthWords, wholeUnits } from "../financial/stockLine.ts";
import { strategySwotShown } from "../answers/AnswerStrategy.ts";
import { withRatedLines } from "../choices/StrategyChoices.ts";
import { competitorTable } from "../choices/CompetitorQuestions.ts";

/* ==========================================================
   The Business Plan
========================================================== */

function executiveSummary(f: Foundation): ExportBlock[] {

    const organisation = f.legalEntity.organisation;
    const country = COUNTRIES.find(entry => entry.code === organisation.country)?.name ?? "";
    const place = [addressCity(organisation.addressLine1), country].filter(Boolean).join(", ");
    const founders = f.legalEntity.founders.filter(founder => founder.name.trim()).map(founder => founder.name.trim());
    const offerings = f.segments.flatMap(segment => segment.offerings.map(offering => offering.name.trim())).filter(Boolean);
    const segments = f.segments.map(segment => segment.name.trim()).filter(Boolean);
    const { format, position, outlook } = f;

    const form = legalFormOf(f.legalEntity) ? legalFormPhrase(legalFormOf(f.legalEntity)) : "";

    // "X, a private company, based in London, was founded by A and B."
    // or, with no founders named, "X is a private company based in London."
    const opening = founders.length
        ? f.name + (form ? ", " + form : "") + (place ? ", based in " + place : "") + (form || place ? "," : "") +
            " was founded by " + joinNames(founders) + "."
        : form || place
            ? f.name + " is " + (form ? form + (place ? " based in " + place : "") : "based in " + place) + "."
            : "";

    const offer = offerings.length
        ? (opening ? "It" : f.name) + " offers " + joinNames(offerings) + (segments.length ? " to " + joinNames(segments) : "") + "."
        : "";

    const money = position.need > 0
        ? "The plan needs " + format(position.need) + " of funding, " + format(position.availableNow + position.confirmedFuture) +
            " is available or confirmed" + (position.gap > 0.005 ? ", leaving a gap of " + format(position.gap) + "." : ", covering the requirement.")
        : "";

    const revenue = outlook.expectedRevenue > 0
        ? "Revenue is expected to reach " + format(outlook.expectedRevenue) + " a month against fixed costs of " +
            format(outlook.inputs.fixed) + " a month" +
            (outlook.breakEvenMonth !== null ? ", breaking even in " + planMonthLabel(f.financial.planStart, outlook.breakEvenMonth) + "." : ".")
        : "";

    // THE SUMMARY OPENS WITH THE PROBLEM (Questions 20, section 9; owner, 2026-12-13: documents cover what real ones require): each Segment's customers'
    // challenges, as typed on its Profiles (the pains of the Value Proposition Canvas), then who the business is and what it offers.
    return [
        ...problemBlocks(f),
        ...paragraph([opening, offer].filter(Boolean).join(" ")),
        ...labelled("Mission", text(f.definition.mission)),
        ...labelled("Vision", text(f.definition.vision)),
        ...labelled("Financial outlook", [money, revenue].filter(Boolean).join(" ")),
        ...(outlook.signals[0] ? labelled(outlook.signals[0].title, outlook.signals[0].text) : []),
        ...labelled("Direction", f.strategyFoundation.compass)
    ];

}

/** The problem: each Segment's customers' challenges, as typed on its Profiles (the Executive Summary and the One-Page Summary open with it). */
function problemBlocks(f: Foundation, titled = true): ExportBlock[] {
    const problems = f.segments.map(segment => ({
        name: segment.name.trim(),
        challenges: segment.profiles.map(profile => text(profile.challenges)).filter(Boolean).join(" ")
    })).filter(entry => entry.challenges);
    const lines = problems.map(entry => (entry.name ? entry.name + ": " : "") + entry.challenges);
    // (Under its own heading, "The Problem", the One-Page Summary gives the lines without the label.)
    if (!titled) {
        return problems.length === 1 ? paragraph(problems[0].challenges) : list(lines);
    }
    return problems.length === 1 ? labelled("The problem", problems[0].challenges) : labelledList("The problem", lines);
}

/** The legal form as chosen, or as typed when it is not listed. */
function legalFormOf(legalEntity: LegalEntityValue): string {
    const organisation = legalEntity.organisation;
    return text(organisation.legalForm === "Other (not listed)" ? organisation.legalFormOther : organisation.legalForm);
}

/** "Dedicated Workspace (Costs)", or whichever of the two is there. */
function withNote(main: string, note: string): string {
    return main && note ? main + " (" + note + ")" : main || note;
}

/**
 * A legal form as it reads mid-sentence, with its article: "a private
 * company limited by shares", "an LLC", "a GmbH". Words that are
 * capitalized only because the form is a title are lowercased;
 * abbreviations keep their capitals.
 */
function legalFormPhrase(legalForm: string): string {
    const form = legalForm.replace(/\s*\(.*\)$/, "")
        .replace(/\b([A-Z])([a-z]+)\b/g, (_, first: string, rest: string) => first.toLowerCase() + rest);
    const abbreviation = /^[A-Z]{2,}\b/.test(form);
    const vowelSound = abbreviation ? /^[AEFHILMNORSX]/.test(form) : /^[aeiou]/i.test(form);
    return (vowelSound ? "an " : "a ") + form;
}

export function joinNames(names: string[]): string {
    return names.length <= 1 ? names.join("") : names.slice(0, -1).join(", ") + " and " + names[names.length - 1];
}

/** Several items in one table cell: one a line, each with its bullet. */
function bulletCell(items: string[] | undefined): string {
    return (items ?? []).map(text).filter(Boolean).map(item => "• " + item).join("\n");
}

/** A level-2 heading and what is under it, or nothing when nothing is. */
function titled2(title: string, blocks: ExportBlock[]): ExportBlock[] {
    return blocks.length === 0 ? [] : [heading(title, 2), ...blocks];
}

/** Prose that may run to several paragraphs, one block each. */
function paragraphs(value: unknown): ExportBlock[] {
    return text(value).split(/\r?\n\s*\n?/).flatMap(part => paragraph(part));
}

/** The whole address, state and country included. */
function fullAddress(f: Foundation): string {
    const organisation = f.legalEntity.organisation;
    const country = COUNTRIES.find(entry => entry.code === organisation.country)?.name ?? organisation.country;
    // The address's lines (street, city, postal code), then the state
    // or region and the country, one part each.
    return [...organisation.addressLine1.split("\n"), organisation.subdivision, country]
        .map(text).filter(Boolean).join(", ");
}

/** "2026-08-17" as "Aug 2026", as every date in the documents is written. */
function isoMonth(value: string): string {
    const match = /^(\d{4})-(\d{2})/.exec(text(value));
    return match ? shortMonth(Number(match[2])) + " " + match[1] : text(value);
}

/** The licences and registrations the Legal Entity records: tax, sales tax, registration, requirements. */
function licenceItems(f: Foundation): string[] {
    const entity = f.legalEntity;
    const profile = jurisdictionProfile(entity.organisation.country);
    const taxName = profile.consumptionTax || "Consumption tax";
    return [
        text(entity.tax.identificationNumber)
            ? "Tax identification number" + (profile.taxIdName ? " (" + profile.taxIdName + ")" : "") + ": " + text(entity.tax.identificationNumber)
            : "",
        entity.tax.consumptionTaxStatus === "yes"
            ? taxName + ": registered" + (text(entity.tax.consumptionTaxNumber) ? " (" + text(entity.tax.consumptionTaxNumber) + ")" : "")
            : entity.tax.consumptionTaxStatus === "no" ? taxName + ": not registered" : "",
        text(entity.formation.registrationNumber)
            ? "Registration number: " + text(entity.formation.registrationNumber) +
                (text(entity.formation.authority) ? " (" + text(entity.formation.authority) + ")" : "")
            : "",
        ...entity.formation.additionalNumbers.map(entry => text(entry.number) ? (text(entry.label) || "Number") + ": " + text(entry.number) : ""),
        ...entity.tax.additionalRegistrations.map(entry => text(entry.number) ? (text(entry.label) || "Registration") + ": " + text(entry.number) : ""),
        ...entity.requirements.map(requirement => text(requirement.name)
            ? text(requirement.name) + (text(requirement.reference) ? ": " + text(requirement.reference) : "")
            : "")
    ].filter(Boolean);
}

function companyBlocks(f: Foundation): ExportBlock[] {
    return [
        ...paragraph(text(f.definition.description)),
        ...titled("Manifesto", paragraphs(f.ethics.manifesto)),
        ...titled("Values and Principles", [
            ...labelled("Philosophy", text(f.ethics.philosophy)),
            ...titled2("Values", list(listItems(f.ethics.values))),
            ...titled2("Principles", list(listItems(f.ethics.principles), true))
        ])
    ];
}

/**
 * PAYMENTS TAKEN, from the Offerings (How do you take payments?, O38, on each Offering since 2026-12-23): the ways its Offerings take, in the option order, after
 * the Segment's last Purchasing answer, where the plan printed the Segment's own until then.
 */
function withPaymentsTaken(lines: { label: string; value: string }[], segment: Foundation["segments"][number], identity: ReturnType<typeof segmentIdentityOf>): { label: string; value: string }[] {
    const taken = new Map<string, string>();
    segment.offerings.forEach(offering => {
        const answers = effectiveOfferingAnswers(offering, segment, identity);
        const options = offeringOptions("o38", offeringContextOf(offering, segment, identity), answers);
        options.filter(option => (answers.o38 ?? []).includes(option.id)).forEach(option => taken.set(option.id, option.label));
    });
    if (taken.size === 0) {
        return lines;
    }
    const order = offeringOptions("o38", { type: "Service", frame: "business" }, {}).map(option => option.id);
    const value = [...taken.entries()].sort(([a], [b]) => order.indexOf(a) - order.indexOf(b)).map(([, label]) => label).join(", ");
    const purchasing = new Set(SEGMENT_QUESTIONS.filter(question => question.box === "purchasing").map(question => question.name));
    const after = lines.reduce((last, line, at) => purchasing.has(line.label) ? at + 1 : last, 0);
    return [...lines.slice(0, after), { label: "Payments taken", value }, ...lines.slice(after)];
}

function marketBlocks(f: Foundation): ExportBlock[] {
    return [
        ...labelled(positioningDocumentTitle(f.stage), text(f.definition.positioning)),
        ...f.segments.flatMap((segment, index) => [
            heading("Segment " + (index + 1) + ": " + (segment.name.trim() || "Unnamed segment")),
            ...titled2("What we know of them", details(withPaymentsTaken(segmentDocumentLines(settledSegmentAnswers(segment, f.legalEntity.organisation), segmentContextFor(segmentIdentityOf(f.legalEntity.organisation, f.stage), segmentIsBusiness(segment))), segment, segmentIdentityOf(f.legalEntity.organisation, f.stage)).map(line => [line.label, line.value]))),
            // A Segment with an end user (Proxy or Dual-Intent): the goals, challenges and needs are the end user's (Questions 13, 2.1).
            // (Each Profile in a sentence first, its persona: profilePersona; owner, 2026-11-17.)
            ...titled2("Customer Profiles", [...list(segment.profiles.map(profile => profilePersona(profile.name, effectiveProfileAnswers(profile, segment, segmentIdentityOf(f.legalEntity.organisation, f.stage)))).filter(Boolean)), ...table(segmentContextFor(segmentIdentityOf(f.legalEntity.organisation), segmentIsBusiness(segment)).endsUser ? ["Profile", "End user's goals", "End user's challenges", "End user's needs"] : ["Profile", "Goals", "Challenges", "Needs"], segment.profiles.map(profile => [
                profile.name,
                profile.goals,
                profile.challenges,
                bulletCell(profile.needs.functional)
            ]))]),
            ...titled2("Competitors", [
                ...table(["Competitor", "Type", "Strengths and weaknesses", "Insights"], segment.competitors.map(competitor => [
                    competitor.name,
                    BUSINESS_COMPETITOR_TYPES.find(type => type.id === competitor.type)?.label ?? "",
                    // One note since 2026-11-05 (owner): what no rating says about them.
                    competitor.strengths,
                    competitor.insights
                ])),
                // (K1 to K10 side by side, a column per competitor, the openings chosen last: competitorTable; owner, 2026-11-17.)
                ...(() => {
                    const compared = competitorTable(segment.competitors, { profiles: segment.profiles.map(profile => profile.questions ?? {}), reach: segment.questions.reach?.[0], needs: businessProfileNeedItems(segment), currencySymbol: currencyMark(f.currency), offerings: segment.offerings });
                    return compared.rows.length > 0 ? table(compared.head, compared.rows) : [];
                })()
            ])
        ]),
        // Each segment's market size and outlook is under it; said to
        // be missing only when no segment has one.
        ...(f.segments.some(segment => segmentBoxAnswered(settledSegmentAnswers(segment, f.legalEntity.organisation), "market-size"))
            ? []
            : notCovered("Market Size and Industry Outlook"))
    ];
}

/** The Function box's questions, as their lines are labelled: "What it does" prints the first one answered. */
/** What the Offering is, as its tile says it: Which?, else What kind is it?, else What do they have at the end? (a kept answer too: the card works it out). */
const whatItIs = (answers: Record<string, string[]>, context: Parameters<typeof offeringOptions>[1]) => (["o32", "o31", "o34"] as const)
    .map(id => offeringOptions(id, context, answers).find(option => option.id === answers[id]?.[0])?.label ?? "").find(Boolean) ?? "";

function offeringBlocks(f: Foundation): ExportBlock[] {
    return [
        ...f.segments.flatMap(segment => [
            heading("For " + (segment.name.trim() || "an unnamed segment")),
            ...labelled("Value proposition", segment.valueProposition),
            ...table(["Offering", "Type", "What it does", "Customer benefit", "Price", "Pricing model"], segment.offerings.map(offering => {
                const stream = f.revenuePage.streams.find(entry => entry.offeringId === offering.id);
                // The answers as the card shows them, starting values included (EffectiveAnswers.ts).
                const identity = segmentIdentityOf(f.legalEntity.organisation, f.stage);
                const lines = offeringAnswerLines(effectiveOfferingAnswers(offering, segment, identity), offeringContextOf(offering, segment, identity));
                return [
                    // What it does and its benefit: the Notes, else the answers (owner, 2026-11-07: the Notes are optional), the Function box's (Which?, What kind is it?,
                    // What do they have at the end?) and O4's values.
                    offering.name, offering.category,
                    (offering.description.function ?? "").trim() || whatItIs(effectiveOfferingAnswers(offering, segment, identity), offeringContextOf(offering, segment, identity)),
                    (offering.description.benefit ?? "").trim() || lines.find(line => line.label === OFFERING_QUESTIONS.find(question => question.id === "o4")?.label)?.value || "",
                    priceText(stream, f.formatPrice), stream ? revenueModelLabel(stream) : ""
                ];
            }))
            // (The conditions of sale (O18) left on 2026-12-22 with the Requirements box: a seller's terms go in the Notes, the plan "Offering cards", section 5.7.)
        ]),
        // Intellectual property and where each Offering is in its life: not asked for.
        ...notCovered("Intellectual Property and Product Lifecycle")
    ];
}

/** The Journey stages by their names ("Discover", "Support & Follow Up"), as the page says them. */
function stageNames(stages: readonly string[]): string {
    return stages.map(stage => BUSINESS_JOURNEY_STAGES.find(candidate => candidate.id === stage)?.label ?? stage).join(", ");
}

/** A Segment's channels by category, in the order the categories first appear: the channels' names, and every stage any of them serves, in the Journey's order. */
function channelKinds(channels: readonly { name: string; category: string; stages: readonly string[] }[]): string[][] {
    const kinds = [...new Set(channels.map(channel => channel.category))];
    return kinds.map(kind => {
        const of = channels.filter(channel => channel.category === kind);
        const stages = new Set(of.flatMap(channel => channel.stages));
        return [kind, of.map(channel => channel.name).join(", "), stageNames(BUSINESS_JOURNEY_STAGES.map(stage => stage.id).filter(id => stages.has(id)))];
    });
}

/** Each Segment's channels in full: the channel, its category, the Offerings it carries and the stages it serves (the Business Plan's Appendix). */
function channelsInFull(f: Foundation): ExportBlock[] {
    return f.engagement.segments.flatMap(entry => {
        const segment = f.segments.find(candidate => candidate.id === entry.segmentId);
        const offering = (id: string) => segment?.offerings.find(candidate => candidate.id === id)?.name.trim() ?? "";
        const rows = entry.channels.filter(channel => channel.name.trim()).map(channel => [
            channel.name,
            channel.category,
            channel.offerings.includes(BUSINESS_CHANNEL_ALL_OFFERINGS) ? "All Offerings" : channel.offerings.map(offering).filter(Boolean).join(", "),
            stageNames(channel.stages)
        ]);
        return rows.length > 0 ? [heading(segment?.name.trim() || "Segment", 2), ...table(["Channel", "Category", "Carries", "Used for"], rows)] : [];
    });
}

function marketingBlocks(f: Foundation): ExportBlock[] {
    const bySegment = f.engagement.segments.flatMap(entry => {
        const segment = f.segments.find(candidate => candidate.id === entry.segmentId);
        const offering = (id: string) => segment?.offerings.find(candidate => candidate.id === id)?.name.trim() ?? "";
        return [
            heading(segment?.name.trim() || "Segment"),
            // CHANNELS BY KIND IN THE BODY (Questions 20, section 9; owner, 2026-12-13: documents cover what real ones require): a row a channel category,
            // its channels named in it and the stages they serve together; each channel in full is in the Appendix.
            ...table(["Kind", "Channels", "Used for"], channelKinds(entry.channels.filter(channel => channel.name.trim()))),
            // (The list the page shows: offeringRelationshipsFor.)
            ...list((segment ? offeringRelationshipsFor(entry, segment, segmentIdentityOf(f.legalEntity.organisation)) : []).flatMap(relationship => relationship.types.map(typeId => {
                const type = relationshipTypeLabel(typeId) || typeId;
                const purpose = text(relationship.typeDetail[typeId]?.purpose);
                return purpose
                    ? offering(relationship.offeringId) + " (" + type + "): " + purpose
                    : offering(relationship.offeringId) + ": " + type;
            })))
        ];
    });

    /*
     * EXPECTED SALES AS A TABLE (Questions 20, section 9; owner, 2026-12-13: documents cover what real ones require): each Offering's sales a month at the
     * normal level, its price and its revenue a month, the figures Sustainability and Each Offering's Economics hold; then how each Offering's sales are worked
     * out, its customer sources that bring none left out.
     */
    const salesRows = f.outlook.streams.filter(entry => entry.price !== null && entry.volume > 0).map(entry => [
        offeringName(f.foundationValue, entry.stream.offeringId) || "Unnamed Offering",
        String(Math.round(entry.volume * 10) / 10),
        priceShown(entry.price ?? 0, deliveryShare(entry.stream), f.formatPrice),
        f.format(entry.revenue)
    ]);
    // WHERE THE SALES COME FROM, A ROW EACH (owner, 2026-12-14, the documents compared with real published plans: Start Up Loans' template asks each key
    // promotional activity with its expected results): each Offering's customer sources that bring sales, the sales a month each brings, and what it is
    // based on (the founder's note, else the working); the Offering's own assumptions under the table.
    const sourceRows = Object.entries(f.engagement.demand).filter(([, entry]) => hasDemand(entry)).flatMap(([offeringId, entry]) => {
        const result = demandResult(entry, f.engagement.demand);
        const name = offeringName(f.foundationValue, offeringId) || "An Offering";
        return result.expected === null
            ? [[name, "Not yet estimated", "", ""]]
            : result.sources.filter(source => source.expected !== null && source.expected > 0).map(source => [
                name, source.label, String(Math.round((source.expected ?? 0) * 10) / 10), text(source.basis) || source.working
            ]);
    });
    const assumptions = Object.entries(f.engagement.demand).filter(([, entry]) => hasDemand(entry) && text(entry.assumptions))
        .map(([offeringId, entry]) => (offeringName(f.foundationValue, offeringId) || "An Offering") + ": " + text(entry.assumptions));
    const forecast = sourceRows.length > 0 ? [...table(["Offering", "Where the sales come from", "Sales a month", "Based on"], sourceRows), ...list(assumptions)] : [];
    return [
        ...bySegment,
        ...(salesRows.length > 0 || forecast.length > 0 ? [heading("Expected Sales")] : []),
        ...table(["Offering", "Sales a month", "Price", "Revenue a month"], salesRows),
        // (PRICE OPTIONS (P4): an Offering's price with options is their average; the options are listed under the table, as the app holds them.)
        ...list(f.outlook.streams.filter(entry => entry.price !== null && entry.volume > 0 && optionsSentence(entry.stream.options, f.format) !== "")
            .map(entry => (offeringName(f.foundationValue, entry.stream.offeringId) || "An Offering") + "'s price is the average of its options: " + optionsSentence(entry.stream.options, f.format) + ".")),
        ...(forecast.length > 0 ? [heading("Where the Sales Come From", 2), ...forecast] : []),
        ...brandVoiceBlocks(f)
    ];
}

/** The Brand Ambassador: how the brand looks, carries itself and speaks, and what it leaves behind. */
function brandVoiceBlocks(f: Foundation): ExportBlock[] {
    // The answers are free text that may carry labels of their own
    // ("First impression: …"), so each goes under a heading.
    const parts = ([
        ["Aesthetics", f.ambassador.aesthetics],
        ["Body Language", f.ambassador["attitude-body-language"]],
        ["Communication & Voice", f.ambassador["communication-voice"]],
        ["Imprint", f.ambassador.imprint]
    ] as [string, unknown][]).flatMap(([title, value]) => text(value) ? [heading(title, 2), ...paragraphs(value)] : []);
    // (The opening line above the four texts, from the character and the tone (Questions 11, section 3: BA1, BA6).)
    const identity = segmentIdentityOf(f.legalEntity.organisation, f.stage);
    const opening = brandVoiceLine(ambassadorShown(asAmbassadorChoices(f.ambassador), { segments: f.segments, engagement: f.engagement.segments, identity }));
    return parts.length > 0 || opening ? [heading("Brand & Voice"), ...(opening ? paragraph(opening) : []), ...parts] : [];
}

/**
 * A partner the founder has actually taken on: named, and described,
 * priced or linked to an Offering. The template's named but untouched
 * cards (Accountant, Lawyer) are suggestions, not partners.
 */
export function isEngaged(person: BusinessPartnerValue): boolean {
    return person.name.trim().length > 0 && (
        text(person.description).length > 0 ||
        parseAmount(person.cost.price) !== null ||
        person.offeringIds.length > 0
    );
}

/** The starting inventory at cost, in one sentence, where there is one: what was bought and the production costs it carries. */
function startingInventoryNote(f: Foundation, format: (amount: number) => string): ExportBlock[] {
    const inventory = f.calculated?.inventory;
    const bought = inventory ? inventory.purchased.reduce((sum, amount) => sum + amount, 0) : 0;
    const carried = inventory ? inventory.absorbed.reduce((sum, amount) => sum + amount, 0) : 0;
    if (bought + carried <= 0.005) {
        return [];
    }
    return paragraph("Starting inventory at cost: " + format(bought + carried) + (carried > 0.005
        ? ", the stock bought (" + format(bought) + ") and the production costs before the opening it carries (" + format(carried) + "), moved from the Pre-Operating Expenses."
        : ", the stock bought before the opening."));
}

/** STOCK, YEAR BY YEAR (S3): the Business Plan's table; "Given away" only where samples are given. */
function stockTable(f: Foundation): ExportBlock[] {
    const rows = Object.values(f.stock).flatMap(line => {
            const rows: string[][] = [];
            for (let from = line.openingIndex; from < line.months.length; from += 12) {
                const months = line.months.slice(from, from + 12);
                const start = from === line.openingIndex ? line.opening : wholeUnits(line.months[from - 1].end);
                const made = wholeUnits(months.reduce((sum, month) => sum + month.made, 0));
                const given = wholeUnits(months.reduce((sum, month) => sum + month.given, 0));
                const end = wholeUnits(months[months.length - 1].end);
                rows.push([offeringName(f.foundationValue, line.offeringId) || "An Offering", stockMonthWords(f.financial.planStart, from + months.length - 1),
                    String(made), String(Math.max(0, start + made - given - end)), String(given), String(end)]);
            }
            return rows;
    });
    const gifts = rows.some(row => row[4] !== "0");
    const pick = (row: string[]) => gifts ? row : [...row.slice(0, 4), row[5]];
    return titled("Stock", table(pick(["Offering", "Year to", "Made", "Sold", "Given away", "In stock at the end"]), rows.map(pick)));
}

function operationsBlocks(f: Foundation): ExportBlock[] {
    const { capability } = f;
    const people = [...capability.professionals, ...capability.providers, ...capability.offering.professionals, ...capability.offering.providers];
    // Once, here: the Financial Plan leaves it out.
    const capacity = capacityBlocks(salesCapacity(f.revenuePage, f.financial, capability, f.openingStock), f.financial.planStart, 1);
    return [
        ...workspacesOf(capability).flatMap((workspace, index) => titled(workspaceCardName(index), paragraph(withNote(
            BUSINESS_WORKSPACE_KINDS.find(kind => kind.id === workspace.kind)?.label ?? "",
            BUSINESS_RESOURCE_STATUSES.find(status => status.id === workspace.status)?.label ?? ""
        )))),
        ...titled("Key Resources", list(BUSINESS_RESOURCE_GROUPS.filter(group => group.id !== WORKSPACE_GROUP_ID).flatMap(group => (capability.resources[group.id] ?? [])
            .flatMap(subsection => subsection.slots.filter(slot => slot.name.trim()).map(slot =>
                slot.name.trim() + (isCostingStatus(slot.status) && slot.quantity && slot.quantity !== "1" ? " × " + slot.quantity : "") + " (" +
                (BUSINESS_RESOURCE_STATUSES.find(status => status.id === slot.status)?.label ?? "status not set") + ")"))))),
        // PRODUCTION (owner's go 2026-12-20 03:58 UTC+2, "Resources that run by themselves" s7, P5): each running Production card with its Unit, what it makes
        // in the card's words (Questions 19 s4.24), as a plan's operations section names the equipment and the output it gives.
        ...titled("Production", table(["Activity", "Unit", "Makes"], capability.offering.activities
            .filter(activity => !activity.completed && activity.name.trim() && activity.offeringIds.length === 1)
            .flatMap(activity => {
                const unit = capability.offering.resources.find(slot => slot.id === activity.production?.unitId);
                const makes = productionMakesText(activity, unit, offeringNames(f.foundationValue, activity.offeringIds), capability.openingHours);
                return unit && makes ? [[activity.name.trim(), unit.name.trim() + (unit.quantity && unit.quantity !== "1" ? " × " + unit.quantity : ""), makes.replace(/^Makes /, "").replace(/\.$/, "")]] : [];
            }))),
        // READY AT THE OPENING (owner's go 2026-12-21 13:45 UTC+2, "Plan: opening stock in Tiles" C4): each Physical product's opening stock, as a plan's
        // operations say what is ready on day one (Questions 19 s4.25), made by its Production cards or bought before the opening.
        ...titled("Ready at the Opening", table(["Offering", "Units", "From"], Object.entries(f.openingStock ? openingStockReady(capability, f.openingStock.physical, f.openingStock.date, f.openingStock.place) : {})
            // (A made unit still finishing on the opening day is stock from the day it is ready: a row of its own (H3).)
            .flatMap(([offeringId, stock]) => stock.ready.map(entry => [
                offeringName(f.foundationValue, offeringId) || "An Offering",
                String(entry.units),
                stock.made ? dateText(entry.from) : "Bought before the opening"
            ])))),
        // STOCK, YEAR BY YEAR (the stock line's S3, owner's go 2026-12-28 13:47 UTC+2): each Physical product its Production cards make, every twelve months
        // from the opening: made, sold and given away, and the stock at the year's end, whole units, as the Capacity & Delivery card sums the first year.
        ...stockTable(f),
        ...titled("Launch and Setup Tasks", table(["Task", "Category", "State"], [
            ...capability.activities.flatMap(category => category.activities
                .filter(activity => activity.name.trim())
                .map(activity => [
                    activity.name,
                    BUSINESS_ACTIVITY_CATEGORIES.find(entry => entry.id === category.id)?.label ?? "Other",
                    activity.completed ? "Completed" : "Planned"
                ])),
            ...capability.offering.activities
                .filter(activity => activity.name.trim())
                .map(activity => [
                    activity.name,
                    "For " + (offeringNames(f.foundationValue, activity.offeringIds) || "an Offering"),
                    activity.completed ? "Completed" : "Planned"
                ])
        ])),
        ...titled("Partners and Suppliers", list(people.filter(isEngaged)
            .map(person => person.name.trim() + (text(person.description) ? ": " + text(person.description) : "")))),
        // Tax and legal registrations: part of operating, as Start Up Loans has it.
        ...titled("Licences and Registrations", list(licenceItems(f))),
        // INSURANCE, its cost and how often (Start Up Loans' template asks each policy and its cost; owner, 2026-12-14, the documents compared with real
        // published plans): each insurance card, as the costs hold it.
        ...titled("Insurance", list(f.lines.filter(line => line.groupId === "insurances" && line.name.trim()).map(line =>
            costName(f, line) + ": " + costAmountShown(line, f.format) + " " + (COST_FREQUENCIES.find(entry => entry.id === line.frequency)?.label ?? line.frequency).toLowerCase()))),
        ...capacity
    ];
}

/**
 * Management and Organization: the legal structure (SBA puts it here),
 * the founders and what each is responsible for, and each founder's
 * profile -- experience, management, achievements, skills, expertise
 * and qualifications -- with the capabilities the team lacks and how
 * they are covered.
 */
function teamBlocks(f: Foundation): ExportBlock[] {
    const organisation = f.legalEntity.organisation;
    const profiled = founderProfiles(f.legalEntity.founders, f.foundersProfile).filter(founderProfileHasText);
    // (Skills and Cover, from Capacity & Delivery: each skill the business still needs with who covers it; owner, 2026-11-16 20:25.)
    const legacy = asFoundersProfileValue(f.foundersProfile);
    const skills = neededSkills(f.capability, legacy, Object.fromEntries(f.legalEntity.founders.map(founder => [founder.id, founder.name.trim()])));
    const skillNotes = skillsOf(f.capability, legacy).notes.trim();
    return [
        ...titled("Legal Structure", details([
            ["Legal name", organisation.name],
            ["Legal form", legalFormOf(f.legalEntity)],
            ["Formation date", isoMonth(f.legalEntity.formation.date)],
            // Registered once a number or a date says so; the authority
            // alone is only where it would be registered.
            ["Registered", text(f.legalEntity.formation.registrationNumber) || text(f.legalEntity.formation.date)
                ? [f.legalEntity.formation.authority, f.legalEntity.formation.registrationNumber].filter(Boolean).join(" ")
                : ""],
            ["Registration", f.legalEntity.formation.status === "planned"
                ? "Not yet registered" + (text(f.legalEntity.formation.authority) ? ". To be registered with " + text(f.legalEntity.formation.authority) : "")
                : ""],
            ["Address", fullAddress(f)],
            ["Activities", activitiesLine(organisation.country, organisation.activities) || organisation.mainActivity]
        ])),
        ...titled("Founders", founderTable(f)),
        // Each founder's profile, where the Founders Profile page has
        // one; said to be missing only when no founder has.
        ...(profiled.length > 0
            ? titled("Founder Profiles", profiled.flatMap(founder => [
                heading(founder.name, 2),
                ...labelled("Relevant industry experience", text(founder.industryExperience)),
                ...labelled("Management experience", founder.managementExperience),
                ...labelledList("Key achievements", founder.achievements),
                ...labelledList("Skills, expertise and qualifications", founderSkillLines(founder.skills))
            ]))
            : notCovered("Experience and CVs")),
        ...(skills.length > 0 || skillNotes
            ? titled("Skills and Cover", [...list(skills.map(neededSkillLine)), ...paragraph(skillNotes)])
            : notCovered("Skills and Cover"))
    ];
}

/*
 * How much of their time a founder gives, from the hours their work takes in their busiest month (their activities and the delivery the expected sales
 * need: Questions 19 s4.19): "Full-time (about 37 hours a week)" from 35 hours a week, "Part-time (about 20 hours a week)" below it, or nothing where
 * their work takes no hours.
 */
const FULL_TIME_HOURS_A_WEEK = 35;

function founderCommitment(hoursAMonth: number | null): string {
    if (hoursAMonth === null || hoursAMonth <= 0) {
        return "";
    }
    const week = Math.max(1, Math.round(hoursAMonth / WEEKS_PER_MONTH));
    return (week >= FULL_TIME_HOURS_A_WEEK ? "Full-time" : "Part-time") +
        " (about " + week + (week === 1 ? " hour" : " hours") + " a week)";
}

function founderTable(f: Foundation): ExportBlock[] {
    const { capability, format } = f;
    const withCapital = f.legalEntity.founders.some(founder => parseAmount(founder.capital) !== null);
    // A month's pay, whatever the founder's Frequency.
    const payOf = (id: string) => {
        const founder = capability.founders.find(entry => entry.id === id);
        return founder ? founderMonthlySalary(founder) : null;
    };
    const withPay = f.legalEntity.founders.some(founder => payOf(founder.id) !== null);
    return table(["Founder", "Ownership", ...(withCapital ? ["Capital"] : []), "Roles", "Commitment", ...(withPay ? ["Pay"] : [])], f.legalEntity.founders
        .filter(founder => founder.name.trim())
        .map(founder => {
            const busiest = busiestFounderMonth(f.founderHours[founder.id] ?? []);
            const pay = payOf(founder.id);
            return [
                founder.name,
                founder.ownership ? founder.ownership + "%" : "",
                ...(withCapital ? [parseAmount(founder.capital) !== null ? format(parseAmount(founder.capital) ?? 0) : ""] : []),
                founderProfileOf(founder, f.foundersProfile).roles.filter(Boolean).join(", "),
                founderCommitment(busiest ? busiest.month.total : null),
                // "$4,500 a month (owner's drawings)": the pay, then what the forecast counts it as.
                ...(withPay ? [pay !== null ? format(pay) + " a month (" + payWord(f).toLowerCase() + ")" : ""] : [])
            ];
        }));
}

/** A Metric's figure in its unit: "$15,000", "40%", "12 clients". */
function metricValue(metric: StrategyMetricValue, value: string, format: (amount: number) => string): string {
    const amount = parseAmount(value);
    if (!text(value)) {
        return "";
    }
    if (metric.unit === "Currency" && amount !== null) {
        return format(amount);
    }
    if (metric.unit === "Percentage") {
        return text(value) + "%";
    }
    return text(value);
}

function strategyBlocks(f: Foundation): ExportBlock[] {
    const foundation = f.strategyFoundation;
    const period = foundation.period;
    const founderIds = f.legalEntity.founders.map(founder => founder.id);
    // The one founder of a one-founder organisation is responsible without being chosen.
    const owner = (objective: { ownerId: string }) =>
        f.legalEntity.founders.find(founder => founder.id === strategyObjectiveOwnerId(objective, founderIds))?.name ?? "";
    const range = (value: { start: StrategyMonthValue; end: StrategyMonthValue }) =>
        [monthName(value.start), monthName(value.end)].filter(Boolean).join(" – ");
    // THE TERM OF AN OBJECTIVE (Start Up Loans' template: short term this year, medium term 1 to 2 years, long term 3 years or more; owner, 2026-12-14, the
    // documents compared with real published plans): from the plan's first month to the month it is due by.
    const startYear = Number(f.financial.planStart.year), startMonth = Number(f.financial.planStart.month);
    const term = (value: { start: StrategyMonthValue; end: StrategyMonthValue }) => {
        const due = value.end.year ? value.end : value.start;
        const months = (Number(due.year) - startYear) * 12 + (Number(due.month) - startMonth) + 1;
        return !due.year || !Number.isFinite(months) ? "" : months <= 12 ? "Short term" : months <= 24 ? "Medium term" : "Long term";
    };
    const bullets = bulletCell;
    // (Opportunities and Threats as the Strategy page shows them: the market's starts while a quadrant was never edited; swotStartsOf.)
    const shown = swotShownOf(f);
    const swot = (id: "strengths" | "weaknesses" | "opportunities" | "threats") => shown[id];

    /* Every Objective, numbered as the Strategy System numbers them. */
    const objectives = foundation.themes.flatMap((theme, themeIndex) =>
        (f.strategicPeriod.goalsByTheme[theme.id] ?? []).flatMap((goal, goalIndex) => goal.objectives.map((objective, objectiveIndex) => ({
            theme, goal, objective,
            number: (themeIndex + 1) + "." + (goalIndex + 1) + "." + (objectiveIndex + 1)
        }))));

    return [
        ...titled("Current Situation", paragraphs(foundation.situation)),
        ...labelled("Strategic period", range(period)),
        ...labelled("Strategic compass", foundation.compass),
        ...titled("SWOT Analysis", table(["", "Helpful", "Harmful"], [
            ["Internal", bullets(swot("strengths")), bullets(swot("weaknesses"))],
            ["External", bullets(swot("opportunities")), bullets(swot("threats"))]
        ].filter(row => row[1] || row[2]))),
        ...titled("Strategic Themes", table(["Theme", "Description"], foundation.themes.map((theme, index) => [
            (index + 1) + ". " + theme.name, theme.description
        ]))),
        ...titled("Goals and Objectives", foundation.themes.flatMap((theme, themeIndex) => {
            const goals = f.strategicPeriod.goalsByTheme[theme.id] ?? [];
            return goals.length === 0 ? [] : [
                heading((themeIndex + 1) + ". " + (theme.name || "Unnamed theme"), 2),
                ...goals.flatMap((goal, goalIndex) => [
                    ...(text(goal.description)
                        ? labelled((themeIndex + 1) + "." + (goalIndex + 1) + " " + (goal.name || "Unnamed goal"), goal.description)
                        : paragraph((themeIndex + 1) + "." + (goalIndex + 1) + " " + (goal.name || "Unnamed goal"))),
                    ...table(["Objective", "When", "Responsible", "Description", "Initiatives"], goal.objectives.map((objective, objectiveIndex) => [
                        (themeIndex + 1) + "." + (goalIndex + 1) + "." + (objectiveIndex + 1) + " " + objective.name,
                        [range(objective.period), term(objective.period)].filter(Boolean).join(", "),
                        owner(objective),
                        objective.description,
                        bullets(objective.initiatives)
                    ]))
                ])
            ];
        })),
        ...titled("Key Performance Indicators", table(["Metric", "Baseline", "Target", "Frequency", "Responsible"],
            objectives.flatMap(({ objective }) => objective.metrics.map(metric => [
                metric.name,
                metricValue(metric, metric.baseline, f.format),
                metricValue(metric, metric.target, f.format),
                metric.frequency,
                owner(objective)
            ])))),
        // Each Theme's Objectives, numbered from 1 in each Theme as the
        // Roadmap page numbers them, with when each runs.
        ...titled("Roadmap", table(["Theme", "Objectives"], foundation.themes.map((theme, themeIndex) => [
            (themeIndex + 1) + ". " + theme.name,
            objectives.filter(entry => entry.theme.id === theme.id)
                .map((entry, index) => (index + 1) + ". " + entry.objective.name +
                    (range(entry.objective.period) ? " (" + range(entry.objective.period) + ")" : ""))
                .join("\n")
        ])))
    ];
}

/** The SWOT as the Strategy page shows it: the market's starts while a quadrant was never edited (swotStartsOf), its rated lines. */
function swotShownOf(f: Foundation) {
    return withRatedLines(strategySwotShown(f.strategyFoundation, swotStartsOf(f)), f.strategyFoundation.changeEffects);
}

function riskBlocks(f: Foundation): ExportBlock[] {
    // Both Financial pages raise some of the same signals ("Funding
    // Dependency"): each is said once, here.
    const byTitle = new Map<string, { title: string; text: string }>();
    [...f.position.signals, ...f.outlook.signals]
        .filter(signal => signal.tone === "risk" || signal.tone === "caution")
        .forEach(signal => {
            if (!byTitle.has(signal.title)) {
                byTitle.set(signal.title, signal);
            }
        });
    const signals = [...byTitle.values()];
    // A real plan's risks are named, not pointed to (Questions 20, section 9): the SWOT's Weaknesses and Threats, as the Strategy page shows them.
    const shown = swotShownOf(f);
    return [
        ...titled("Internal Weaknesses", list((shown.weaknesses ?? []).map(text).filter(Boolean))),
        ...titled("External Threats", list((shown.threats ?? []).map(text).filter(Boolean))),
        ...titled("Financial Signals", list(signals.map(signal => signal.title + ": " + signal.text))),
        ...titled("Back-up Plan", backUpLines(f))
    ];
}

/**
 * THE BACK-UP PLAN IN WORDS (Start Up Loans' template asks how the repayments are met if something goes wrong; owner, 2026-12-14, the documents compared
 * with real published plans): what the plan can take, or the smallest single change that keeps the cash above zero, from the same search as the Costs
 * dialog (whatItWouldTake, the funding sought counted). The cases themselves are the Financial Plan's Stress Test.
 */
function backUpLines(f: Foundation): ExportBlock[] {
    const take = whatItWouldTake(f.revenuePage, f.financial, f.lines, f.legalEntity, f.format, f.calculated);
    const months = (count: number) => count + (count === 1 ? " month" : " months");
    if (take.holds && take.room) {
        return list([
            ...(take.room.sales > 0 ? ["The cash stays above zero with sales up to " + take.room.sales + "% lower."] : []),
            ...(take.room.later > 0 ? ["Or with the first sales up to " + months(take.room.later) + " later."] : []),
            ...(take.room.costs > 0 ? ["Or with costs up to " + take.room.costs + "% higher."] : [])
        ]);
    }
    const levers = [
        ...(take.prices !== null ? ["prices " + take.prices + "% higher"] : []),
        ...(take.sales !== null ? ["sales " + take.sales + "% higher"] : []),
        ...(take.costs !== null ? ["costs " + take.costs + "% lower"] : []),
        ...(take.earlier !== null ? ["the first sales " + months(take.earlier) + " earlier"] : [])
    ];
    return levers.length === 0 ? [] : [
        ...paragraph("The cash falls " + f.format(take.shortfall) + " short in " + take.shortBy + ", the funding sought counted. Any one of these keeps it above zero:"),
        ...list(levers.map(lever => lever.charAt(0).toUpperCase() + lever.slice(1) + "."))
    ];
}

/** Use of Funds: each need, its amount, its share of the funding need and when (the Funding Request and the One-Page Summary). */
function useOfFundsTable(f: Foundation): ExportBlock[] {
    const { format, position } = f;
    return table(["Need", "Amount", "Share", "When"], [
        ...position.needs.map(need => [need.label, format(need.amount), shareOf(need.amount, position.need), need.when]),
        ["Total", format(position.need), position.need > 0.005 ? "100%" : "", ""]
    ]);
}

/** The milestones the money reaches, from the plan's own months (the Funding Request and the One-Page Summary). */
function milestonesTable(f: Foundation): ExportBlock[] {
    const { position } = f;
    return table(["Milestone", "Month"], [
        ["The opening, the Establishment need paid", position.needs.find(need => need.id === "establishment")?.when.replace(/^(By|Before) /, "") ?? ""],
        ["Break even", f.outlook.breakEvenMonth !== null ? planMonthLabel(f.financial.planStart, f.outlook.breakEvenMonth) : ""],
        ["Break even with a fair pay", fairBreakEvenText(f)],
        ["The lowest cash, with the funding sought", position.sought && position.gap > 0.005 ? position.sought.lowestLabel : ""]
    ].filter(row => row[1]));
}

/**
 * The Funding Request, as one account: what the plan needs and has,
 * the gap, what is being sought and what would still be short once it
 * is repaid; then what the money is for, and where it comes from.
 */
function fundingRequestBlocks(f: Foundation): ExportBlock[] {
    const { format, position } = f;
    const start = f.financial.planStart;
    const cash = allFunding(f.financial, f.legalEntity)
        .filter(source => !isNonCash(source))
        .map(source => ({ source, standing: fundingStanding(source, start) }));
    const received = cash.reduce((sum, entry) => sum + entry.standing.received, 0);
    const spentBefore = spentBeforePlan(f.lines, start);
    const sought = cash.filter(entry => entry.standing.pending > 0.005);
    // Only a loan is repaid: with no loan among the funding sought (a
    // grant, equity), the line speaks of the funding, not repayments.
    const soughtRepaid = sought.some(entry => isLoan(entry.source));
    const soughtNames = joinNames(sought.map(entry => entry.source.name.trim() || fundingType(entry.source.type)?.label || "funding"));

    return [
        ...paragraph(position.gap > 0.005
            ? f.name + " is seeking " + format(position.pending > 0.005 ? position.pending : position.gap) +
                " of additional funding towards a funding gap of " + format(position.gap) + "."
            : "The identified funding requirement of " + format(position.need) + " is covered by available and confirmed funding."),
        ...details([
            ["Funding need", format(position.need)],
            ["Available now", format(position.availableNow) + (spentBefore > 0.005
                ? " (" + format(received) + " received, less " + format(spentBefore) + " of costs paid before the plan)"
                : "")],
            ["Confirmed, still to arrive", position.confirmedFuture > 0.005 ? format(position.confirmedFuture) : ""],
            ["Funding gap", format(position.gap)],
            ["Amount sought", position.pending > 0.005 ? format(position.pending) + (soughtNames ? " (" + soughtNames + ")" : "") : ""],
            [soughtRepaid ? "Still short after repayments" : "Still short with the funding sought", position.sought && position.gap > 0.005
                ? position.sought.shortfall > 0.005
                    ? format(position.sought.shortfall) + " at the lowest point, in " + position.sought.lowestLabel +
                        (soughtRepaid ? ", once the funding sought is repaid" : ", even with the funding sought")
                    : "Nothing: with the funding sought, cash stays above zero" + (soughtRepaid ? ", its repayments included" : "")
                : ""]
        ]),
        // EACH USE WITH ITS SHARE, AND THE MILESTONES THE MONEY REACHES (Questions 20, section 9; owner, 2026-12-13: documents cover what real ones require):
        // the shares of the funding need, then the opening, the break even and the lowest cash with the funding sought, all from the plan's own months.
        ...titled("Use of Funds", useOfFundsTable(f)),
        ...titled("Milestones", milestonesTable(f)),
        // Before the opening and after it: the contingency funds, worked out from the Global Settings' rates and target (Questions 20, section 14).
        ...(f.funds ? [
            ...titled("Cash to Raise Before the Opening", table(["Part", "Amount"], [
                ["Capital Expenditure", format(f.funds.schedule.capex)],
                ["Startup Expenses", format(f.funds.schedule.startup)],
                ["Pre-Operating Expenses", format(f.funds.schedule.preOperating)],
                ["Total Pre-operational Budget", format(f.funds.schedule.total)],
                ["Startup Contingency Fund", format(f.funds.startupFund)],
                ["Opening inventory", format(f.funds.schedule.openingInventory)],
                // (A deposit is returned later: an asset, never an expense; shown only where one is paid. The opening stock plan, X1.)
                ...(f.funds.schedule.deposits > 0.005 ? [["Deposits", format(f.funds.schedule.deposits)]] : []),
                // (Paid before the opening for the time after it, shown only where there is some: error 3, owner's go 2026-12-28.)
                ...(f.funds.schedule.paidAhead > 0.005 ? [["Prepaid expenses", format(f.funds.schedule.paidAhead)]] : []),
                ["Total", format(f.funds.cashToRaise)]
            ])),
            // (STARTING INVENTORY AT COST (the opening stock plan, C4): the stock bought and the production costs before the opening that it carries (C3), as
            // a plan's start-up assets name the starting inventory apart from the start-up expenses.)
            ...startingInventoryNote(f, format),
            // (What this table counts, beside the Establishment need above it: the need adds the one-time costs paid at or after the opening, which this
            // table leaves out, so the two figures say why they differ; Questions 20 s9, "The documents print what the app holds", 2026-12-13.)
            ...establishmentNote(f, position.needs.find(need => need.id === "establishment")?.amount ?? 0, format),
            ...titled("Operational Contingency Fund", details([
                ["Target", format(f.funds.target) + ", " + f.funds.targetMonths + (f.funds.targetMonths === 1 ? " month" : " months") + " of running costs"],
                ["Running costs a month", format(f.funds.monthlyOpEx)],
                ["Set aside each month", format(f.funds.monthlyOpEx * f.funds.operationalRate / 100)],
                ["Held at the opening", format(f.funds.startupFund)],
                ["Months to reach the target", monthsToTargetText(f.funds, planLength(f.financial), format)]
            ]))
        ] : []),
        ...titled("Sources of Funds", [
            ...table(["Source", "Type", "Amount", "Status", "Received", "Terms"], cash.map(entry => [
                entry.source.name || entry.source.provider,
                fundingType(entry.source.type)?.label ?? "",
                format(entry.standing.total),
                FUNDING_STATUSES.find(status => status.id === entry.source.status)?.label ?? entry.source.status,
                format(entry.standing.received),
                fundingTerms(f, entry.source)
            ])),
            ...labelled("Debt and equity", financingMix(f, cash.map(entry => entry.source))),
            ...labelled("Period covered", "The plan's " + planLength(f.financial) + " months, " +
                planMonthLabel(start, 1) + " – " + planMonthLabel(start, planLength(f.financial)) + "."),
            ...labelled("Repayment", joinSentences(cash.map(entry => repaymentPlan(f, entry.source))))
        ]),
        ...funderCheckBlocks(f),
        ...otherDocumentBlocks(f)
    ];
}

/**
 * WHAT FUNDERS CHECK, AS THE FUNDING DIALOG SAYS IT (Questions 20 s21, s23; the funding doc, section 9): each check a recorded source asks, its result in the
 * same words as its tile, and the source it rests on.
 */
function funderCheckBlocks(f: Foundation): ExportBlock[] {
    const cover = loanCover(f.financial, f.outlook.months, f.outlook.breakEvenMonth);
    const match = matchFunding(allFunding(f.financial, f.legalEntity), f.financial.planStart);
    const short = match ? match.needed - match.found : 0;
    return titled("What Funders Check", table(["Check", "Result", "Based on"], [
        ...(cover ? [["Loan repayments, from the business's own cash", cover.noBreakEven
            ? "Not covered: no break even in the plan"
            : cover.year === null ? "Covered" : f.format(cover.short) + " short, in " + cover.span,
            "SBA, 13 CFR 120.150 and Start Up Loans"]] : []),
        ...(match ? [["Match funding, the business's share " + f.format(match.needed), short > 0.5 ? f.format(short) + " short" : "Covered",
            "GOV.UK, Grants glossary"]] : [])
    ]));
}

/**
 * WHAT ELSE A LENDER ASKS FOR (the funding doc, section 9, "What the lender asks for besides the plan"; owner, 2026-12-13: the app never collects documents, it
 * reminds): with a loan, the documents to gather besides these. The UK's Start Up Loans and the US SBA's loan programmes only, where an official page says so.
 */
function otherDocumentBlocks(f: Foundation): ExportBlock[] {
    if (!f.financial.funding.some(source => isLoan(source))) {
        return [];
    }
    const country = f.legalEntity.organisation.country;
    const items = country === "GB"
        ? [
            "The business plan and the cash flow forecast, on Start Up Loans' own templates: these documents hold what they ask.",
            "Each owner's personal survival budget, from the Survival Budget on Financials.",
            "Three months of personal bank statements, proof of identity and proof of address."
        ]
        : country === "US"
            ? ["For an SBA 7(a) or 504 loan, each owner's Personal Financial Statement, SBA Form 413: what they own and what they owe."]
            : [];
    return items.length === 0 ? [] : [
        ...titled("Other Documents to Gather", list(items)),
        ...paragraph(country === "GB" ? "Based on: Start Up Loans, The application process." : "Based on: SBA, Information Notice 5000-813332, SBA Form 413.")
    ];
}

type FundingSource = ReturnType<typeof allFunding>[number];

/**
 * What a source asks in return, from the figures the Financial
 * Foundation page records: a loan's rate and repayments, an investor's
 * share. "" when none is recorded.
 */
/** An amount's share of a total, as a whole percent; "" with no total. */
function shareOf(amount: number, total: number): string {
    return total > 0.005 ? Math.round(amount / total * 100) + "%" : "";
}

/** Why the Establishment need is more than the cash to raise before the opening: the one-time costs paid at or after it. */
function establishmentNote(f: Foundation, establishment: number, format: (amount: number) => string): ExportBlock[] {
    const later = establishment - (f.funds?.cashToRaise ?? 0);
    return f.funds && later > 0.005
        ? paragraph("This table counts what is paid before the opening. The Establishment need, " + format(establishment) + ", adds " + format(later) +
            " of one-time costs paid at or after the opening.")
        : [];
}

function fundingTerms(f: Foundation, source: FundingSource): string {
    const nature = fundingType(source.type)?.nature;
    const parts: string[] = [];
    if (nature === "debt") {
        const rate = text(source.loan.rate);
        if (rate) {
            parts.push(rate.replace(/%?$/, "%") + " a year" + (source.loan.interestType ? ", " + source.loan.interestType : ""));
        }
        const schedule = loanSchedule(source, f.financial.planStart);
        const repayments = schedule?.payments.filter(payment => payment.principal > 0) ?? [];
        if (schedule && repayments.length > 0) {
            const every = source.loan.frequency === "annually" ? "annual" : source.loan.frequency;
            parts.push(repayments.length + " " + every + " repayments of " + f.format(schedule.firstPayment) +
                " from " + planMonthLabel(f.financial.planStart, repayments[0].month));
        }
    }
    if (nature === "equity" && text(source.equity)) {
        parts.push(text(source.equity).replace(/%?$/, "%") + " of the business");
    }
    // (A grant's share of the costs and a source's fees, as its card holds them: Questions 20 s22, s23.)
    if (nature === "non-repayable" && text(source.share)) {
        parts.push("pays " + text(source.share).replace(/%?$/, "%") + " of the costs");
    }
    const fees = parseAmount(source.fees ?? "");
    if (fees !== null && fees > 0.005) {
        parts.push("fees " + f.format(fees));
    }
    return parts.join(", ");
}

/** "Debt: $15,000; equity and owner's capital: $12,000", over every cash source. */
function financingMix(f: Foundation, sources: FundingSource[]): string {
    const total = (natures: string[]) => sources
        .filter(source => natures.includes(fundingType(source.type)?.nature ?? "other"))
        .reduce((sum, source) => sum + (parseAmount(source.amount) ?? 0), 0);
    return ([
        ["Debt", total(["debt"])],
        [f.drawings ? "Equity and owner's capital" : "Equity and share capital", total(["equity", "capital"])],
        ["Grants", total(["non-repayable"])],
        ["Other", total(["other"])]
    ] as [string, number][])
        .filter(([, amount]) => amount > 0.005)
        .map(([label, amount], index) => (index === 0 ? label : label.toLowerCase()) + ": " + f.format(amount))
        .join(", ");
}

/** How a loan is paid off: "SBA Microloan: repaid from the business's cash over 36 monthly repayments, the last in Feb 2030." */
function repaymentPlan(f: Foundation, source: FundingSource): string {
    if (fundingType(source.type)?.nature !== "debt") {
        return "";
    }
    const repayments = loanSchedule(source, f.financial.planStart)?.payments.filter(payment => payment.principal > 0) ?? [];
    if (repayments.length === 0) {
        return "";
    }
    return (text(source.name) || fundingType(source.type)?.label || "The loan") + ": repaid from the business's cash over " +
        repayments.length + " repayments, the last in " + planMonthLabel(f.financial.planStart, repayments[repayments.length - 1].month) + ".";
}

function joinSentences(parts: string[]): string {
    return parts.filter(Boolean).join(" ");
}

/** The forecast's tables as document tables, in whole amounts. */
export function forecastTableBlocks(table: ForecastViewTable, format: (amount: number) => string, currency: string): ExportBlock[] {
    return [{
        kind: "table",
        headers: [currency || "Amount", ...table.columns],
        rows: table.rows.map(row => row.heading
            ? [row.label, ...table.columns.map(() => "")]
            : row.text !== undefined
                // Words in place of figures: said once, in the first column.
                ? [row.label, row.text, ...table.columns.slice(1).map(() => "")]
                : [row.label, ...row.values.map(format)])
    }];
}

/**
 * The plan's financial projections, in the order the statements are
 * read: the first plan year by quarter, as lenders ask for it, then
 * each plan year; the capital-expenditure budget; and the assumptions
 * they rest on.
 */
function projectionBlocks(f: Foundation): ExportBlock[] {
    const forecast = financialForecast(f.financial, f.revenuePage, f.lines, f.legalEntity, f.format, f.calculated);
    const years = planYears(f.financial);
    const full = forecastView(forecast, "quarterly", years, { quarterlyYears: 1 });
    // Short column heads ("Q1", "Year 2") so the tables fit a page's
    // width; the months each covers are said once, above them.
    const periodOf = /^((?:Q[0-9]+)|(?:Year [0-9]+)) \((.+)\)$/;
    const periods = full.columns.map(column => periodOf.exec(column)).filter((match): match is RegExpExecArray => !!match)
        .map(match => match[1] + ": " + match[2]);
    const short = (table: ForecastViewTable): ForecastViewTable =>
        ({ ...table, columns: table.columns.map(column => column.replace(periodOf, "$1")) });
    const view = { ...full, tables: full.tables.map(short) };
    const whole = moneyFormatter(f.currency, { wholeOnly: true });
    const titles: Record<string, string> = {
        "Profit & Loss Forecast": "Profit & Loss",
        "Cash-Flow Forecast": "Cash Flow"
    };
    const capex = short(forecastView(forecast, "quarterly", years, { quarterlyYears: 1, tables: [forecast.capitalExpenditure] }).tables[0]);
    const anyCapex = capex.rows.some(row => !row.total && row.values.some(amount => Math.abs(amount) > 0.005));
    return [
        ...paragraph("Year 1 by quarter, then by plan year, from the Financial Forecast. Amounts are estimates" +
            (f.currency ? ", in " + f.currency : "") + "."),
        ...labelled("Periods", periods.join(", ") + "."),
        // Only the plan's own length: never extended beyond what was planned.
        ...(years < 5
            ? paragraph("The projections cover the plan's " + years + (years === 1 ? " year" : " years") +
                ", as set in Settings. They are not extended to five years.")
            : []),
        ...view.tables.flatMap(entry => [
            heading(titles[entry.title] ?? entry.title),
            ...(entry.note ? paragraph(entry.note) : []),
            ...forecastTableBlocks(entry, whole, f.currency)
        ]),
        heading("Capital Expenditure"),
        ...(anyCapex
            ? forecastTableBlocks(capex, whole, f.currency)
            : paragraph("No equipment purchases or deposits are planned.")),
        ...titled("Assumptions", list(forecast.notes))
    ];
}

/** What a standard plan section asks for and the Foundation answers do not collect: said, never made up. */
const NOT_COVERED = "Not covered by the Foundation answers.";
function notCovered(title: string): ExportBlock[] {
    return [heading(title), ...paragraph(NOT_COVERED)];
}

/**
 * A PART WITH NOTHING TO SAY IS LEFT OUT (Questions 20, section 9; owner, 2026-12-13: documents cover what real ones require, efficiently): a heading whose
 * only words are "Not covered by the Foundation answers." is dropped from the document. The Review still lists each one, from businessPlan(..., { gaps: true }).
 */
function withoutGaps(blocks: ExportBlock[]): ExportBlock[] {
    return blocks.filter((block, index) => {
        const next = blocks[index + 1];
        const gapHeading = block.kind === "subheading" && next?.kind === "paragraph" && next.text === NOT_COVERED;
        const gapText = block.kind === "paragraph" && block.text === NOT_COVERED && blocks[index - 1]?.kind === "subheading";
        return !gapHeading && !gapText;
    });
}

/** The Appendix: the costs in full, and the brand's style guide -- its colours, type and hierarchy, then its pictures. */
/** Blocks without the parts headed by the given titles (a heading, and what stands under it up to the next heading). */
function withoutParts(blocks: ExportBlock[], titles: ReadonlySet<string>): ExportBlock[] {
    let skipping = false;
    return blocks.filter(block => {
        if (block.kind === "subheading") {
            skipping = titles.has(block.text);
        }
        return !skipping;
    });
}

function appendixBlocks(f: Foundation): ExportBlock[] {
    const demote = (blocks: ExportBlock[]) => blocks.map(block => block.kind === "subheading" ? { ...block, level: 2 as const } : block);
    const pictures = brandGuidePictures(f);
    // (The logo, the icon and the brand images shown once: where their pictures follow, with their names and descriptions, the style guide's table of
    // their file names is left out (owner, 2026-12-13: each item once, as real plans do).)
    const shown = new Set(pictures.filter(block => block.kind === "subheading").map(block => block.text === "Logo & Icon" ? "Icon & Logo" : block.text));
    const style = [...demote(withoutParts(brandStyleBlocks(f.brandStyleValue), shown)), ...pictures];
    // (The costs in full are the Financial Plan's, a Financial Document: Questions 20, section 14.)
    return [...titled("Channels in Full", channelsInFull(f)), ...titled("Brand Style Guide", style)];
}

/**
 * EACH OFFERING'S ECONOMICS (Questions 20, 15.4): a row an Offering sold, one sale's price, direct cost, contribution, full cost and margin, and its sales a month,
 * as Cost of each Offering counts them (time-driven activity-based costing by the founders' delivery hours).
 */
function economicsBlocks(f: Foundation): ExportBlock[] {
    const economics = offeringEconomicsOf(f.outlook, f.lines, unitsProduced(f.stock), f.capability);
    const rows = economics.rows.filter(row => row.price !== null);
    if (rows.length === 0) {
        return [];
    }
    const percent = (share: number | null) => share === null ? "" : Math.round(share * 100) + "%";
    return [
        ...paragraph(economics.rate !== null
            ? "The fixed costs, " + f.format(economics.running) + " a month as Break Even counts them, are each Offering's own where they serve it alone (" + f.format(economics.own) + "). The rest are shared at " + f.format(economics.rate) + " for each of the " + Math.round(economics.hoursAvailable ?? 0) + " delivery hours the founders and staff have a month, by the hours one sale takes."
            : "The fixed costs, " + f.format(economics.running) + " a month as Break Even counts them, are each Offering's own where they serve it alone. The rest are shared by each Offering's revenue."),
        ...table(["Offering", "Price", "Direct cost", "Contribution", "Full cost", "Margin", "Sales a month"], rows.map(row => [
            offeringName(f.foundationValue, row.offeringId) || "Unnamed Offering",
            priceShown(row.price ?? 0, row.delivery, f.formatPrice),
            f.format(row.direct),
            row.contribution === null ? "" : f.format(row.contribution),
            f.format(row.full),
            percent(row.margin),
            String(Math.round(row.sales * 10) / 10)
        ]))
    ];
}

/** The costs in full, by group: the Financial Plan's last part (Questions 20, section 14). */
function costsBlocks(f: Foundation): ExportBlock[] {
    const frequencyOf = (line: CostLine) => line.frequency === "other"
        ? (line.frequencyOther || "Other")
        : COST_FREQUENCIES.find(entry => entry.id === line.frequency)?.label ?? line.frequency;
    return [
        ...titled("Costs", [
            ...paragraph("Subtotals count one-time costs once and recurring costs a month at a time. Costs paid per unit or per project are in each Offering's cost of sales, not the totals."),
            ...COST_GROUPS.flatMap(group => {
                const lines = f.lines.filter(line => line.group === group.id);
                if (lines.length === 0) {
                    return [];
                }
                const sums = costSums(lines);
                return [
                    heading(group.label, 2),
                    ...table(["Cost", "Amount", COST_FREQUENCY_COLUMN, "Offering"], [
                        ...lines.map(line => [
                            costName(f, line),
                            line.amount === null ? line.amountText : line.counted ? costAmountShown(line, f.format) : line.amountText + " " + line.currency + " (not counted)",
                            frequencyOf(line),
                            offeringSplitText(f.foundationValue, line.offeringIds, line.offeringShares)
                        ]),
                        ["Subtotal", sumText(f, sums), "", ""]
                    ])
                ];
            }),
            ...labelled("Total", sumText(f, costSums(f.lines)))
        ])
    ];
}

/** What some costs add up to: once, and a month. */
function costSums(lines: CostLine[]): { oneTime: number; monthly: number } {
    const counted = lines.filter(line => line.counted && line.amount !== null && isScheduled(line));
    return {
        oneTime: counted.filter(line => line.frequency === "one-time").reduce((sum, line) => sum + (line.amount ?? 0), 0),
        monthly: counted.filter(line => line.frequency !== "one-time")
            .reduce((sum, line) => sum + monthlyEquivalent(line.amount ?? 0, line.frequency), 0)
    };
}

/** "$3,150 one-time; $5,396 a month". */
function sumText(f: Foundation, sums: { oneTime: number; monthly: number }): string {
    return [
        sums.oneTime > 0.005 ? f.format(sums.oneTime) + " one-time" : "",
        sums.monthly > 0.005 ? f.format(sums.monthly) + " a month" : ""
    ].filter(Boolean).join(", ") || f.format(0);
}

/** Where the organization can be found online: the first web address in its website channel's Notes, if it has one. */
export function websiteOf(f: Foundation): string {
    const channels = f.engagement.segments.flatMap(entry => entry.channels);
    const site = channels.find(channel => /website/i.test(channel.category));
    const link = site?.notes.split(/\s+/).find(word => /^(https?:\/\/)?[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(word)) ?? "";
    return link.replace(/^https?:\/\//, "").replace(/\/$/, "");
}

/** Today, as the documents write a month: "Sep 2026". */
export function preparedMonth(today: Date = new Date()): string {
    return shortMonth(today.getMonth() + 1) + " " + today.getFullYear();
}

/**
 * The pages' numbered headings ("1. Funding Need", "2. Break Even") without their numbers: inside a numbered part of a document they read as a
 * second "1." under "1. Financial Plan" (owner, 2026-12-13); the document numbers its parts, their headings stand plain as the Business Plan's do.
 */
function unnumbered(blocks: ExportBlock[]): ExportBlock[] {
    return blocks.map(block => block.kind === "subheading" && block.level !== 2 ? { ...block, text: block.text.replace(/^\d+\. /, "") } : block);
}

/** A Financial Document as the documents' content: its title, its cover and its numbered parts (Questions 20, section 14). */
function financialDocument(f: Foundation, title: string, parts: [string, ExportBlock[]][]): ExportContent {
    return {
        systemNumber: "",
        systemName: title + " " + f.name,
        capability: "Foundation",
        documentTitle: title + ": " + f.name,
        documentSubtitle: "Figures are estimates over a " + planLength(f.financial) + "-month plan from " + planMonthLabel(f.financial.planStart, 1) + ".",
        documentMeta: coverLines(f),
        documentLogo: brandPictures(f.brandInventoryValue).logo,
        sections: parts.filter(([, blocks]) => blocks.length > 0).map(([heading, blocks], index) => section(index + 1, heading, blocks))
    };
}

/** THE FUNDING REQUEST, a Financial Document: what the plan needs and has, the gap, Use of Funds, Sources of Funds (Questions 20, section 14). */
export function fundingRequest(sessions: FoundationSessions): ExportContent {
    const f = readFoundation(sessions, { wholeOnly: true });
    return financialDocument(f, "Funding Request", [["Funding Request", fundingRequestBlocks(f)], ["Financial Projections", projectionBlocks(f)]]);
}

/** THE FINANCIAL PLAN, a Financial Document: the costs and the funding, the revenue, the break even with its Stress Test, each Offering's economics, then the costs in full (the capacity is the Business Plan's, in its Operations). */
export function financialPlan(sessions: FoundationSessions): ExportContent {
    const f = readFoundation(sessions, { wholeOnly: true });
    const asDocument = { costName: (line: CostLine) => costName(f, line), omitCosts: true };
    const financialFoundation = financialFoundationBlocks({ ...asFinancialFoundationValue(f.business.responseOf?.(AnswerType.FinancialFoundation)), planStart: f.financial.planStart }, f.business, asDocument);
    return financialDocument(f, "Financial Plan", [
        ["Financial Plan", [
            ...unnumbered(financialFoundation),
            ...unnumbered(financialSustainabilityBlocks(f.business.responseOf?.(AnswerType.FinancialSustainability), f.business, asDocument))
        ]],
        ...(economicsBlocks(f).length > 0 ? [["Each Offering's Economics", economicsBlocks(f)] as [string, ExportBlock[]]] : []),
        ["Costs in Full", costsBlocks(f)]
    ]);
}

/**
 * THE PLAN'S FINANCIAL SUMMARY (Questions 20, section 9; owner, 2026-12-13: documents cover what real ones require, each figure the same in every document):
 * one table of the figures a reader looks for first, each as the Funding Request and the Financial Plan state it, then where each is set out in full.
 */
function financialSummaryBlocks(f: Foundation): ExportBlock[] {
    return [
        ...keyFiguresTable(f),
        ...paragraph("The Funding Request, the Financial Plan and the Financial Forecast are the Financial Documents of the Workbook, each written from the same answers as this plan.")
    ];
}

/** The figures a reader looks for first, each as the Funding Request and the Financial Plan state it (the Business Plan and the One-Page Summary). */
function keyFiguresTable(f: Foundation): ExportBlock[] {
    const { format, position, outlook } = f;
    return [
        ...table(["Figure", "Amount"], [
            ["Funding need", position.need > 0.005 ? format(position.need) : ""],
            ["Available or confirmed", position.need > 0.005 ? format(position.availableNow + position.confirmedFuture) : ""],
            ["Funding gap", position.gap > 0.005 ? format(position.gap) : ""],
            ["Amount sought", position.pending > 0.005 ? format(position.pending) : ""],
            ["Expected revenue a month, at the normal level", outlook.expectedRevenue > 0 ? format(outlook.expectedRevenue) : ""],
            ["Fixed costs a month", outlook.inputs.fixed > 0 ? format(outlook.inputs.fixed) : ""],
            ["Break even", outlook.breakEvenMonth !== null ? planMonthLabel(f.financial.planStart, outlook.breakEvenMonth) : ""],
            ["Break even with a fair pay", fairBreakEvenText(f)]
        ].filter(row => row[1]))
    ];
}

export function businessPlan(sessions: FoundationSessions, options: { gaps?: boolean } = {}): ExportContent {

    const f = readFoundation(sessions, { wholeOnly: true });

    const parts: [string, ExportBlock[]][] = [
        ["Executive Summary", executiveSummary(f)],
        ["Company Description", companyBlocks(f)],
        ["Market Analysis", marketBlocks(f)],
        ["Products and Services", offeringBlocks(f)],
        ["Marketing and Sales", marketingBlocks(f)],
        ["Operations", operationsBlocks(f)],
        ["Management and Organisation", teamBlocks(f)],
        ["Strategy and Milestones", strategyBlocks(f)],
        ["Risks", riskBlocks(f)],
        // (THE FINANCIALS ARE THE FINANCIAL DOCUMENTS (Questions 20, section 14; owner, 2026-11-20 20:46 UTC+2): the plan names where they are, one owner per fact.)
        ["Financial Documents", financialSummaryBlocks(f)],
        ["Appendix", appendixBlocks(f)]
    ];

    return {
        systemNumber: "",
        // Also the download's file name, so no colon.
        systemName: "Business Plan " + f.name,
        capability: "Foundation",
        documentTitle: "Business Plan: " + f.name,
        documentSubtitle: "Drawn from the Foundation capability: Identity, Brand, Business and Strategy. " +
            "Figures are estimates over a " + planLength(f.financial) + "-month plan from " + planMonthLabel(f.financial.planStart, 1) + ".",
        documentMeta: coverLines(f),
        documentLogo: brandPictures(f.brandInventoryValue).logo,
        sections: parts
            .map(([title, blocks]) => [title, options.gaps ? blocks : withoutGaps(blocks)] as const)
            .filter(([, blocks]) => blocks.length > 0)
            .map(([title, blocks], index) => section(index + 1, title, [...blocks]))
    };

}

/**
 * THE ONE-PAGE SUMMARY, a Business Document (Questions 20, section 26; owner, 2026-12-14: "focus on completing the costs and funding, and updating the
 * examples, documents and code"): what an investor reads first, before the plan, in the order of SETsquared's executive summary guidelines (2022: one page,
 * the pitch deck's story) and what the SBA asks of a summary when financing is sought. Nothing of its own: each part is the Business Plan's or the Funding
 * Request's, in their words and figures. The lean, one-page plan the SBA describes is the Business Model Canvas.
 */
export function onePageSummary(sessions: FoundationSessions): ExportContent {
    const f = readFoundation(sessions, { wholeOnly: true });
    const { format, position } = f;
    const offerings = f.segments.flatMap(segment => segment.offerings.filter(offering => offering.name.trim()).map(offering => {
        const stream = f.revenuePage.streams.find(entry => entry.offeringId === offering.id);
        return [offering.name, segment.name.trim(), priceText(stream, f.formatPrice), stream ? revenueModelLabel(stream) : ""];
    }));
    const competitors = f.segments
        .map(segment => ({ name: segment.name.trim(), competitors: segment.competitors.map(competitor => competitor.name.trim()).filter(Boolean) }))
        .filter(entry => entry.competitors.length > 0);
    const seeking = position.gap > 0.005 ? position.pending > 0.005 ? position.pending : position.gap : 0;
    const parts: [string, ExportBlock[]][] = [
        ["The Problem", problemBlocks(f, false)],
        ["The Offer", [
            ...labelled("Mission", text(f.definition.mission)),
            ...table(["Offering", "For", "Price", "Pricing model"], offerings)
        ]],
        ["Competition", competitors.length === 1
            ? paragraph(joinNames(competitors[0].competitors) + ".")
            : list(competitors.map(entry => (entry.name ? entry.name + ": " : "") + joinNames(entry.competitors) + "."))],
        ["Milestones", milestonesTable(f)],
        ["Team", founderTable(f)],
        ["Key Figures", keyFiguresTable(f)],
        ["The Ask", seeking > 0
            ? [...paragraph(f.name + " is seeking " + format(seeking) + " of additional funding towards a funding gap of " + format(position.gap) + "."), ...titled("Use of Funds", useOfFundsTable(f))]
            : []]
    ];
    return {
        systemNumber: "",
        systemName: "One-Page Summary " + f.name,
        capability: "Foundation",
        documentTitle: "One-Page Summary: " + f.name,
        documentSubtitle: "What a funder reads first, drawn from the Business Plan and the Funding Request. " +
            "Figures are estimates over a " + planLength(f.financial) + "-month plan from " + planMonthLabel(f.financial.planStart, 1) + ".",
        documentMeta: coverLines(f),
        documentLogo: brandPictures(f.brandInventoryValue).logo,
        sections: parts
            .map(([title, blocks]) => [title, withoutGaps(blocks)] as const)
            .filter(([, blocks]) => blocks.length > 0)
            .map(([title, blocks], index) => section(index + 1, title, [...blocks]))
    };
}

/**
 * THE BUSINESS PLAN'S EXPORT CARRIES THE FINANCIAL DOCUMENTS AS ITS APPENDIX (owner, 2026-11-20 20:47 UTC+2, "the appendix"; Questions 20, section 14): on screen
 * the plan names where they are; its Markdown and PDF end with the Funding Request, the Financial Plan and the Financial Forecast, written by their own code
 * (no second copy). Off, the plan exports alone and each Financial Document exports on its own.
 */
export const PLAN_EXPORT_WITH_FINANCIAL_APPENDIX = true;

export function businessPlanForExport(plan: ExportContent, financialDocuments: readonly ExportContent[], withAppendix = PLAN_EXPORT_WITH_FINANCIAL_APPENDIX): ExportContent {
    if (!withAppendix) {
        return plan;
    }
    const letters = "ABCDEFGH";
    const appendix = financialDocuments.flatMap((document, at) => {
        const name = "Financial Appendix " + letters[at] + ": " + (document.documentTitle ?? document.systemName).split(":")[0];
        const nested = document.sections.some(part => part.blocks.some(block => block.kind === "subheading"));
        // A document whose parts carry their own headings: one appendix section per part, so every heading keeps its level.
        return nested
            ? document.sections.map((part, index) => [index === 0 ? name : name + ", " + part.title, part.blocks] as const)
            : [[name, document.sections.flatMap(part => [heading(part.title), ...part.blocks])] as const];
    });
    return {
        ...plan,
        sections: [...plan.sections, ...appendix.map(([title, blocks], at) => section(plan.sections.length + at + 1, title, [...blocks]))]
    };
}

/** "Break even with a fair pay" as the Revenue Streams dialog says it: its month, or "Not in the plan"; nothing where no founder's work takes hours (Questions 20 s20). */
function fairBreakEvenText(f: Foundation): string {
    if (!Object.values(f.founderHours).some(months => months.some(month => month.total > 0))) {
        return "";
    }
    return f.outlook.fairBreakEvenMonth !== null ? planMonthLabel(f.financial.planStart, f.outlook.fairBreakEvenMonth) : "Not in the plan";
}
