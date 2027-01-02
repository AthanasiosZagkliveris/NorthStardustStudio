import { employerPlaceOf } from "../../../framework/engine/financial/EmployerCosts.ts";
import { stockLines, unitsProduced, withSalesHeld } from "../../../framework/engine/financial/stockLine.ts";
import { segmentIsBusiness } from "../../../framework/engine/SegmentContext.ts";
import { figureNote, figureOn, legalFigure, minimumWageRange } from "../../../framework/engine/legal/LegalFigures.ts";
import { subdivisionOption } from "../../../framework/engine/legal/LegalEntityJurisdictions.ts";
import { costGroups } from "../../../framework/engine/financial/costShares.ts";
import { competitorsPriceRange, marketPosition, offeringCompetitors, valueNoun } from "../../../framework/engine/choices/CompetitorQuestions.ts";
import { priceFloorOf, priceRange, raisedStream } from "../../../framework/engine/financial/priceRange.ts";
import CardBody from "../cards/CardBody.tsx";
import { giftsOf, offeringShareWeights, readyAfterOpening } from "../../../framework/engine/DemandCapacity.ts";
import { countedCapability } from "../../../framework/engine/cards/CardCompleteness.ts";
import TextBox from "../../controls/TextBox.tsx";
import NumberCell from "../../controls/NumberCell.tsx";
import { type CSSProperties, type ReactNode, useEffect, useState, useSyncExternalStore } from "react";
import FoldList from "../fields/FoldList.tsx";
import { toggledIn } from "../fields/toggledIn.ts";
import { JOINED_CHAPTER_KEY, useJoinedChapter } from "../tiles/joinedChapter.ts";
import CardShell from "../cards/CardShell.tsx";
import SectionTiles, { DialogHeading, stackedFace, type FaceRow, type SectionTile } from "../tiles/SectionTiles.tsx";
import { type LegalEntityValue, asBusinessCapabilityValue, asBusinessEngagementValue, asLegalEntityValue, businessFoundationSegments, withLegalEntityFounders } from "../../../framework/engine/answers/AnswerUtils.ts";
import { offeringStartsById } from "../../../framework/engine/answers/EffectiveAnswers.ts";
import { calculatedLines } from "../../../framework/engine/financial/CalculatedLines.ts";
import { ownersTakeDrawings } from "../../../framework/engine/financial/FinancialForecast.ts";
import { type GlobalSettingsValue } from "../../../framework/engine/GlobalSettings.ts";
import { rankedByEarnedAnHour } from "../../../framework/engine/financial/offeringEconomics.ts";
import { mostSales, timeContext, timeThereIs } from "../../../framework/engine/capability/timeThereIs.ts";
import { salesToSurvive, survivalSaving } from "../../../framework/engine/financial/salesLevels.ts";
import { chargeOf, priceShown, chargesAllowed, costStartDates, derivedPlanStart, incomeTaxRate, legalExpenseDates, PAYMENT_TIMINGS, REVENUE_DEVELOPMENTS, REVENUE_CHARGES, revenueUnitsFor, asFinancialFoundationValue, asFinancialSustainabilityValue, consolidateCosts, offeringEconomicsOf, createDetailedVolume, createPriceOption, createRevenueStream, MAX_PRICE_OPTIONS, optionsAverage, type PriceOption, formatUnits, isRecurringRevenue, moneyFormatter, parseAmount, sustainability, fairPayTopUp, foundersMonthsOf, openingStockInputOf, planLength, planMonthLabel, withPlanStart, withDemand, salesPlaceOf, type FinancialSustainabilityValue, type RevenueStreamValue } from "../../../framework/engine/financial/FinancialModel.ts";
import { costSourcesFor } from "../../../framework/engine/export/ExportRenderers.ts";
import { deliveryAllocation, demandResult, staffWithHours } from "../../../framework/engine/DemandCapacity.ts";
import { peopleASession } from "../../../framework/engine/capability/activityHours.ts";
import { BusinessAddButton, BusinessCard, BusinessEmpty, BusinessRemove, uniqueChoices } from "../cards/BusinessCardFields.tsx";
import { type FinancialSection, FigureTiles, ShareTable } from "./FinancialParts.tsx";
import { summaryText } from "../cards/cardSummary.ts";
import CardBoxes, { type CardBox } from "../cards/CardBoxes.tsx";
import InfoNote, { type InfoPoint, InfoText } from "../fields/InfoNote.tsx";
import MonthYearPicker from "../fields/MonthYearPicker.tsx";
import { NUMBER_LIMITS, type NumberLimit, limitedNumberText } from "../fields/numberInput.ts";
import OneLabelColumn from "../cards/OneLabelColumn.tsx";
import MilestoneRows, { MilestoneValues } from "../cards/MilestoneRows.tsx";
import { PlanPercentCell, PlanTotalRow } from "../cards/PlanParts.tsx";

import { OfferingInfo } from "./OfferingInfo.tsx";
import OptionPicker from "../fields/OptionPicker.tsx";
import { type OpenPage } from "../tiles/jumpTo.ts";
import { railId } from "../rails/railItems.ts";
import { FINANCIAL_SUSTAINABILITY_SECTIONS } from "../../../framework/engine/financial/revenueStored.ts";
import { useItemFolds } from "../fields/useItemFolds.ts";
import { labelWithCurrency, nameWithCurrency } from "../../../framework/engine/financial/Currencies.ts";
import TextLink from "../fields/TextLink.tsx";
import { ASSUMPTIONS_HELP, ORDERS_HELP, SECTIONS, SECTION_HUES, STREAM_HELP } from "./financialSustainabilityTexts.ts";
import { workPlaceOf } from "../../../framework/engine/legal/PlaceOfWork.ts";
import { eventRuns } from "../../../framework/engine/financial/eventSales.ts";

/** A Revenue Stream card's side labels, each with its "i" (OneLabelColumn): the card's label column is the widest of them. */
/** A month's short name, for Begins: "Apr 2025". */
const BEGINS_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] as const;
const STREAM_LABELS = ".financial-stream-grid .business-field-inline > :first-child";

/* The "i" of the blocks that are a Break Even or Revenue tile's whole subject: the tile's dialog heading carries it (Questions 20, section 2). */

interface FinancialSustainabilityEditorProps {
    value: unknown;
    onChange: (value: FinancialSustainabilityValue) => void;
    disabled?: boolean;
    showInstructions?: boolean;
    columnsDivider?: ReactNode;
    /** The frame's heading the page hands in (the page's one chapter, "Financial Foundation": PageGroups.ts, `oneChapter`). */
    frameTitle?: string;
    /** Page 1, for its Offerings. */
    foundation?: unknown;
    /** Page 3, for the costs Page 4 consolidates. */
    capability?: unknown;
    /** Page 4. */
    financialFoundation?: unknown;
    legalEntity?: LegalEntityValue;
    currency?: string;
    onOpenFoundation?: OpenPage;
    onOpenFinancialFoundation?: OpenPage;
    /** Customer Engagement: its Sales Forecast gives expected sales. */
    engagement?: unknown;
    onOpenEngagement?: OpenPage;
    onOpenCapability?: OpenPage;
    /** The Global Settings and the Opening Date: the calculated lines (fees, on-costs, tax) the break-even counts, as Page 4 and the forecast do. */
    globalSettings?: GlobalSettingsValue;
    openingDate?: string;
}

/**
 * The Business System's Sustainability page (see
 * AnswerType.FinancialSustainability, and FinancialModel.ts for every
 * calculation it shows).
 *
 * Two sections: Revenue, answered against Page 1's Offerings, and
 * Break Even, calculated against the costs and the financial
 * position Page 4 establishes.
 */
export default function FinancialSustainabilityEditor({

    value,

    onChange,

    disabled = false,

    frameTitle = "Financial Foundation",

    foundation,

    capability: capabilityValue,

    financialFoundation,

    legalEntity: legalEntityValue,

    currency = "",

    onOpenFoundation,


    engagement,

    onOpenEngagement,


    globalSettings,

    openingDate = ""

}: FinancialSustainabilityEditorProps) {

    // (The streams whose Volume from Each Month the founder folded or unfolded: kept while the page is open, never saved.)
    const [volumeFolds, setVolumeFolds] = useState<ReadonlySet<string>>(() => new Set());

    // (On Financials, one chapter: the tiles Costs, Funding & Position hands it, drawn again when they change; joinedChapter.ts.)
    const joined = useJoinedChapter();
    useSyncExternalStore(joined?.subscribe ?? noJoined, joined?.version ?? noVersion);

    const page = asFinancialSustainabilityValue(value);

    const legalEntity = legalEntityValue ?? asLegalEntityValue(undefined);

    const capability = withLegalEntityFounders(asBusinessCapabilityValue(capabilityValue), legalEntity.founders);

    /* Page 4, exactly as Page 4 calculates it: its first month worked out the same way, the earlier of the Opening Date's month and the earliest cost. */
    const stored = asFinancialFoundationValue(financialFoundation);
    const financial = withPlanStart(stored, undefined, derivedPlanStart(openingDate, [...costStartDates(capability), ...legalExpenseDates(legalEntity)], withPlanStart(stored).planStart));
    const start = financial.planStart;

    // (A shared cost split by hours or by revenue: what each Offering uses a month.)
    const lines = consolidateCosts(financial, costSourcesFor(legalEntity, countedCapability(capability), currency, offeringShareWeights(capability.delivery, asBusinessEngagementValue(engagement).demand, page.streams, (id, places) => peopleASession(capability, id, places))));

    // Whole units everywhere on this read-only page: an amount
    // someone can edit shows the string they typed, never this
    // formatter, so nobody's own pence are ever hidden by it.
    const format = moneyFormatter(currency, { wholeOnly: true });

    /* Where an Offering's Sales Forecast gives expected sales,
       every figure uses them (withDemand); the page shows them, and
       keeps asking only where there is none. */
    const demand = asBusinessEngagementValue(engagement).demand;
    // (Each Physical product's sales held to what its stock serves (D3), as the documents read them.)
    const stockInput = { capability, revenuePage: withDemand(page, demand, foundation, openingDate, start, eventRuns(capability), salesPlaceOf(legalEntity.organisation, engagement, capability)), planStart: start, length: planLength(financial), opening: openingStockInputOf(foundation, openingDate, legalEntity.organisation), gifts: giftsOf(demand) };
    const effective = withSalesHeld(stockInput);

    // (THE SAME COSTS AS PAGE 4: the calculated lines, where the Global Settings are given.)
    const calculated = globalSettings
        ? calculatedLines({ foundation: financial, revenuePage: effective, lines, capability: countedCapability(capability), settings: globalSettings, openingDate, drawings: ownersTakeDrawings(legalEntity.organisation.legalForm), country: legalEntity.organisation.country, ...employerPlaceOf(legalEntity.organisation), notTaxRegistered: legalEntity.tax.consumptionTaxStatus !== "yes", taxPlace: workPlaceOf(legalEntity.organisation), engagement: asBusinessEngagementValue(engagement), openingStock: openingStockInputOf(foundation, openingDate, legalEntity.organisation) }, incomeTaxRate(financial))
        : undefined;
    const result = sustainability(effective, financial, lines, legalEntity, format, calculated);
    // (Each Offering's sale against its costs, as Cost of each Offering shows it: Questions 20, 15.4.)
    const economics = offeringEconomicsOf(result, lines, unitsProduced(stockLines(stockInput)), capability);


    const offerings = uniqueChoices(
        businessFoundationSegments(foundation).flatMap(segment => segment.offerings),
        "Unnamed offering"
    );

    /** Which Revenue Stream cards are open (see useItemFolds). */
    const folds = useItemFolds(true);

    /*
        ONE STREAM PER OFFERING, WITHOUT ASKING. Every Offering on the
        Foundation page has its card here; its stream is stored the
        first time something is written in it, under an id taken from
        the Offering's. A stream whose Offering is gone is shown after
        them, so its figures are not counted unseen. Not stored yet, its
        Charged starts from the Offering's O3 on Page 1 and its Payment
        Timing from O3's second row (offeringStarts), saved with the first
        thing written; what is stored wins.
    */
    function streamStarts(offeringId: string): Partial<RevenueStreamValue> {
        const starts = offeringStartsById(businessFoundationSegments(foundation), offeringId);
        // (Its Per too, from the Offering's terms and form: OfferingStarts.unit; owner, 2026-11-19 21:44 UTC+2.)
        return { ...(starts.charged ? { frequency: starts.charged } : {}), ...(starts.paymentTiming ? { paymentTiming: starts.paymentTiming } : {}), ...(starts.unit ? { unit: starts.unit } : {}) };
    }
    const shownStreams: { stream: RevenueStreamValue; orphan: boolean }[] = [
        ...offerings.flatMap(offering => {
            const saved = page.streams.filter(stream => stream.offeringId === offering.id);
            return saved.length > 0
                ? saved.map(stream => ({ stream, orphan: false }))
                : [{ stream: { ...createRevenueStream(), ...streamStarts(offering.id), id: "stream-" + offering.id, offeringId: offering.id }, orphan: false }];
        }),
        ...page.streams
            .filter(stream => !offerings.some(offering => offering.id === stream.offeringId))
            .map(stream => ({ stream, orphan: true }))
    ];

    /** A stream's floor (priceFloorOf: the same floor the documents read). */
    function priceFloor(streamId: string): number | null {
        return priceFloorOf(economics.rows.find(entry => entry.streamId === streamId));
    }

    /** The costs the full cost of an Offering leaves out (P4, Questions 20 s12.5): its own and the shared ones with no amount yet, or in another currency. */
    function costsLeftOut(offeringId: string): number {
        return lines.filter(line => (!line.counted || line.amount === null) && (line.offeringIds.length === 0 || line.offeringIds.includes(offeringId))).length;
    }

    // (A PRICE CHANGES WITH ITS COST (owner, 2026-12-15 11:02 UTC+2: "price cannot be lower that its cost, it should change automatically"): when a cost moves the
    // full cost over a price -- a hire, a dearer material --, the price rises to it, as it does when one is typed under it. Only where the running costs are
    // shared by delivery hours: shared by revenue, the full cost moves with the price itself, so it is raised only where typed.)
    const raises = disabled ? [] : shownStreams
        .filter(entry => !entry.orphan && ["hours", "produced"].includes(economics.rows.find(row => row.streamId === entry.stream.id)?.sharedBy ?? ""))
        .map(entry => ({ id: entry.stream.id, known: page.streams.some(stream => stream.id === entry.stream.id), patch: raisedStream(entry.stream, priceFloor(entry.stream.id)) }))
        .filter(entry => entry.known && entry.patch !== null);
    const raisesKey = JSON.stringify(raises);
    useEffect(() => {
        if (raises.length > 0) {
            onChange({ ...page, streams: page.streams.map(stream => ({ ...stream, ...(raises.find(entry => entry.id === stream.id)?.patch ?? {}) })) });
        }
        // (Run once for each set of raises: the write clears them.)
    }, [raisesKey]);

    function changeStream(id: string, patch: Partial<RevenueStreamValue>) {
        const known = page.streams.some(stream => stream.id === id);
        const shown = shownStreams.find(entry => entry.stream.id === id)?.stream;
        onChange({
            ...page,
            streams: known
                ? page.streams.map(stream => stream.id === id ? { ...stream, ...patch } : stream)
                : shown ? [...page.streams, { ...shown, ...patch }] : page.streams
        });
    }

    /* ---------- Small controls ---------- */

    function listPicker(
        label: string,
        ariaLabel: string,
        options: readonly string[],
        current: string,
        onNext: (next: string) => void,
        placeholder: string,
        info?: InfoPoint[],
        inline = false
    ) {
        return (
            <CardBody parts={[{ field: label, info: info, inline: inline, by: "business", control: <>
                <OptionPicker
                    label={ariaLabel}
                    placeholder={placeholder}
                    options={options}
                    disabled={disabled}
                    value={current}
                    onChange={onNext}
                />
            </> }]} />
        );
    }

    function textInput(
        label: string,
        ariaLabel: string,
        current: string,
        onNext: (next: string) => void,
        placeholder?: string,
        info?: InfoPoint[],
        inline = false,
        /** A number box: what it accepts. */
        limits?: NumberLimit
    ) {
        return (
            <CardBody parts={[{ field: label, info: info, inline: inline, by: "business", control: <>
                {limits
                    ? (
                        <NumberCell
                            limits={limits}
                            aria-label={ariaLabel}
                            placeholder={placeholder}
                            disabled={disabled}
                            value={current}
                            onChange={(event) => onNext(limits
                                ? limitedNumberText(event.target.value, current, limits)
                                : event.target.value)}
                        />
                    )
                    : (
                        <TextBox
                            className="interview-input"
                            aria-label={ariaLabel}
                            placeholder={placeholder}
                            disabled={disabled}
                            value={current}
                            onChange={(event) => onNext(limits
                                ? limitedNumberText(event.target.value, current, limits)
                                : event.target.value)}
                        />
                    )}
            </> }]} />
        );
    }

    /** An amount, with its currency beside it: a number is not a price until it says of what. */
    function moneyInput(
        label: string,
        ariaLabel: string,
        current: string,
        onNext: (next: string) => void,
        placeholder?: string,
        info?: InfoPoint[],
        readOnly?: boolean,
        onBlur?: () => void
    ) {
        return (
            <CardBody parts={[{ field: labelWithCurrency(label, currency), info: info, inline: true, by: "business", control: <>
                <div className="business-capability-price">
                    <NumberCell
                        limits={NUMBER_LIMITS.cardMoney}
                        aria-label={nameWithCurrency(ariaLabel, currency)}
                        placeholder={placeholder}
                        disabled={disabled}
                        readOnly={readOnly}
                        value={current}
                        onChange={(event) => onNext(limitedNumberText(event.target.value, current, NUMBER_LIMITS.cardMoney))}
                        onBlur={onBlur}
                    />
                </div>
            </> }]} />
        );
    }

    function unitName(stream: RevenueStreamValue): string {
        const unit = stream.unit === "Other" ? stream.unitOther.trim() : stream.unit;
        return (unit || "unit").toLowerCase();
    }

    function plural(word: string, count: number): string {
        return Math.abs(count - 1) < 0.05 ? word : word.endsWith("s") ? word : word + "s";
    }


    /**
     * The price on a folded card's summary line: "£1,200 / Client",
     * or just "£80" while no unit is chosen. A price that does not
     * parse is shown as typed.
     */
    function summaryPrice(stream: RevenueStreamValue): string {
        const price = parseAmount(stream.price);
        const unit = (stream.unit === "Other" ? stream.unitOther : stream.unit).trim();
        // (The price as typed, its pence kept, as the cards and documents print it: owner, 2026-12-13, "Values, and texts should be the same"; the tile read
        // £58 beside the card's £58.33, owner's go 2026-12-28.)
        const amount = price === null ? stream.price.trim() : moneyFormatter(currency)(price);
        return amount && (unit ? amount + " / " + unit : amount);
    }


    /** Where an Offering's Sales Forecast is, as a jump path (see jumpTo.ts). */
    function demandPath(offeringId: string): string[] {
        const segment = businessFoundationSegments(foundation)
            .find(entry => entry.offerings.some(offering => offering.id === offeringId));
        return [
            "demand-" + offeringId,
            "relationship-offering-" + offeringId,
            ...(segment ? ["engagement-section-" + segment.id + "-relationships", "engagement-segment-" + segment.id] : [])
        ];
    }

    function capitalized(word: string): string {
        return word.charAt(0).toUpperCase() + word.slice(1);
    }

    function offeringName(stream: RevenueStreamValue): string {
        return offerings.find(offering => offering.id === stream.offeringId)?.label ?? "Unlinked stream";
    }


    /* ---------- 1. Revenue ---------- */

    /** A group's title within a stream card, with how to estimate it behind the "i". */
    function groupHead(title: string, info?: InfoPoint[]) {
        return (
            <div className="financial-stream-subhead-row">
                <h4 className="field-group-title financial-stream-subhead">
                    <InfoText text={title}>
                        {info && <InfoNote label={title} points={info} fullList />}
                    </InfoText>
                </h4>
            </div>
        );
    }

    function streamCard(entry: { stream: RevenueStreamValue; orphan: boolean }, index: number, floating = false) {

        const { orphan } = entry;
        // (THE STREAM AS THE FIGURES READ IT: the charge the Offering's terms allow, and its Per and invoice delay where the stream leaves them empty (chargeOf, withDemand;
        // owner, 2026-11-22 20:35 UTC+2, the Revenue Streams analysis, Questions 20, 15.5).)
        const offeringSays = offeringStartsById(businessFoundationSegments(foundation), entry.stream.offeringId);
        const stream: RevenueStreamValue = {
            ...entry.stream,
            frequency: chargeOf(entry.stream.frequency, offeringSays.charged) as RevenueStreamValue["frequency"],
            // (Per: one the Offering's answers leave (O3, O1), the saved one where it is among them, else their first: withDemand reads it so.)
            unit: offeringSays.units && !offeringSays.units.includes(entry.stream.unit) ? offeringSays.units[0] : entry.stream.unit || offeringSays.unit || "",
            paymentDelay: entry.stream.paymentDelay || offeringSays.paymentDelay || ""
        };
        const charges = chargesAllowed(offeringSays.charged);
        const unitsFor = offeringSays.units ?? revenueUnitsFor(stream.frequency);
        const fromDemand = demandResult(demand[stream.offeringId], demand, [], eventRuns(capability).perYear);
        // (A session's hours shared by the people the plan counts in it: the places sold over the sessions the Taskbook dates, else the average.)
        const places = result.streams.filter(item => item.stream.offeringId === stream.offeringId).reduce((sum, item) => sum + item.volume, 0);
        const allocation = deliveryAllocation(capability.delivery[stream.offeringId], peopleASession(capability, stream.offeringId, places));
        const founderIds = new Set(capability.founders.map(founder => founder.id));
        const founderEffort = Object.entries(allocation)
            .filter(([personId]) => personId === "" || founderIds.has(personId))
            .reduce((sum, [, hours]) => sum + hours, 0);
        const externalEffort = Object.entries(allocation)
            .filter(([personId]) => personId !== "" && !founderIds.has(personId))
            .reduce((sum, [, hours]) => sum + hours, 0);
        const analysis = result.streams.find(item => item.stream.id === stream.id);
        const what = "Revenue Stream " + (index + 1);
        const unit = unitName(stream);
        const perOrder = result.inputs.perOrderByOffering[stream.offeringId] ?? 0;
        const recurring = isRecurringRevenue(stream.frequency);
        // (The timing the figures use: the Offering's O3t where it is answered, else the stream's own.)
        const starts = offeringStartsById(businessFoundationSegments(foundation), stream.offeringId);
        const timingAnswered = !!starts.paymentTimingAnswered;
        const timing = timingAnswered ? (starts.paymentTiming ?? "") : stream.paymentTiming;
        const splitPayment = timing === "split" || timing === "milestone";
        const delayedPayment = splitPayment || timing === "completion";

        // (THE COMPETITORS' RANGE BESIDE THE PRICE (P7, owner, 2026-11-18 03:01 and 03:08; on the card since 2026-11-20, owner 12:49 UTC+2, "proceed"): what the
        // Segment's competitors charge for a similar offer, from their K15 ranges, a line under the price; nothing is written into the price, and it is never
        // compared with it (Questions 20, section 12.2).)
        const competitorsSegment = businessFoundationSegments(foundation).find(entry => entry.offerings.some(offering => offering.id === stream.offeringId));
        // (BY THE NEEDS MET (Questions 20, 15.3; owner, 2026-11-20 23:44 UTC+2): the competitors that meet at least one need this Offering meets (their K16), each named in
        // the line's "i"; while none ticks K16, every competitor of the Segment, said there.)
        // (THE OFFERING'S OWN COMPETITORS (owner, 2026-12-14 07:28 UTC+2: found automatically, "Without adding any extra question"; Questions 20 s12): of the
        // Segment's, those of its kind that meet its needs, each with the Offering of the Segment it is closest to (offeringCompetitors).)
        const matched = competitorsSegment ? offeringCompetitors(competitorsSegment.competitors, competitorsSegment.offerings, stream.offeringId) : { competitors: [], byNeeds: false };
        // (LIKE FOR LIKE (the price proposal's P2 and P5; owner's pick 2026-12-15 09:32 UTC+2): per the same unit and period as this price; where the plan's prices
        // are without VAT and the Segment is of people, the tax taken off the competitors' prices, which customers see with it.)
        const taxOff = stored.vatBasis === "excluding" && competitorsSegment && !segmentIsBusiness(competitorsSegment)
            ? figureOn<number>("consumption-tax-rate", legalEntity.organisation.country, new Date())?.value ?? 0
            : 0;
        const ranged = competitorsPriceRange(matched.competitors, undefined, { unit: stream.unit, unitOther: stream.unitOther, frequency: stream.frequency, taxOff });
        const competitorsRange = ranged ? { ...ranged, byNeeds: matched.byNeeds } : null;
        const strengths = competitorsSegment?.offerings.find(offering => offering.id === stream.offeringId)?.questions?.o4 ?? [];
        // (THE OTHER PRICE FACTORS THE ANSWERS HOLD (owner, 2026-12-14 07:34 UTC+2: "Check, if there are other extra factors that could influence the offering's
        // price"; OpenStax, the five Cs of pricing; Questions 20 s12.4): customers' ability to pay keeps a low-income Segment out of the market's upper third; the
        // rest are said in the suggested price's "i", never counted.)
        const valued = marketPosition(matched.competitors, strengths);
        const segmentIncome = Number.parseInt((competitorsSegment?.questions?.income ?? [])[0] ?? "", 10);
        const lowIncome = Number.isFinite(segmentIncome) && segmentIncome <= 2;
        const position = lowIncome && valued.position === "upper" ? { position: "middle" as const, criteria: valued.criteria } : valued;
        // (Not on sale yet: its Ready From on Sales Forecast is after the Opening Date, the plan's section 5.8.)
        const readyLater = readyAfterOpening(demand, stream.offeringId, openingDate) !== null;
        const priceFactors = [
            ...(lowIncome ? ["Its customers' household income is " + (segmentIncome === 1 ? "low" : "lower-middle") + " (the Segment), so the range keeps out of the market's upper third: the price must fit what they can pay."] : []),
            ...(offeringSays.recurring ? ["It is charged again and again: compare it with what competitors charge for the same period."] : []),
            ...(readyLater ? ["It is not on sale yet: an introductory price still has to reach the sustainable price."] : []),
            ...(matched.competitors.some(competitor => Number.parseFloat((competitor.questions?.k4 ?? [])[0] ?? "") >= 4) ? ["Some of its competitors are growing (Competitors): expect them to compete on price or offer."] : []),
            ...(matched.competitors.some(competitor => (competitor.questions?.["k9-rating"] ?? []).some(entry => entry === "economy:1" || entry === "economy:2")) ? ["The economy is rated a threat to its competitors (Competitors): customers may watch prices more closely."] : []),
            ...(stored.vatBasis === "excluding" ? ["Its prices here are without VAT. Competitors usually show consumers prices with VAT."] : [])
        ];
        const options = stream.options ?? [];
        const floor = priceFloor(stream.id);
        // (An option's change keeps the stream's price their average; down to one option, the options go and its price is the price: one price, as before.)
        const setOptions = (next: PriceOption[]) => {
            if (next.length < 2) {
                changeStream(stream.id, { options: undefined, price: next[0]?.price ?? stream.price });
                return;
            }
            const average = optionsAverage(next);
            changeStream(stream.id, { options: next, price: average === null ? stream.price : String(average) });
        };
        // (AN OPTION'S OWN COMPETITOR LINE (P4): where its price stands against what competitors charge per the same unit.)
        const optionLines = competitorsRange ? options.filter(option => parseAmount(option.price) !== null).map(option => {
            const price = parseAmount(option.price) ?? 0;
            const where = price < competitorsRange.low ? "below what competitors charge" : price > competitorsRange.high ? "above what competitors charge" : "within what competitors charge";
            return (option.name.trim() || "An option") + ", " + format(price) + ": " + where + ".";
        }) : [];
        const groups: { key: string; title: string; info?: InfoPoint[]; body: ReactNode }[] = [
            {
                key: "price", title: "Price", info: STREAM_HELP.price,
                body: (
                    <>
                <div className="financial-inline-grid financial-stream-grid">

                    {listPicker("Charged", what + " charged", REVENUE_CHARGES.filter(item => !charges || charges.includes(item.id)).map(item => item.label),
                        REVENUE_CHARGES.find(item => item.id === stream.frequency)?.label ?? "",
                        (next) => {
                            // (A Per the new charge has no place for is cleared, U1.)
                            const frequency = REVENUE_CHARGES.find(item => item.label === next)?.id ?? "";
                            changeStream(stream.id, { frequency, ...(stream.unit && !revenueUnitsFor(frequency).includes(stream.unit) ? { unit: "" } : {}) });
                        },
                        "Select",
                        [
                            "Per sale: paid once for each unit sold (a product, a session, an hour).",
                            "Per project: paid once for each project or contract.",
                            "Monthly, quarterly or annually: paid every period by each client subscribed or on a retainer.",
                            "Use Monthly, Quarterly or Annually when customers buy every month under Sales Forecast on Foundation & Engagement.",
                            ...(charges ? ["It follows the Offering's On what terms do they pay for it? on Foundation & Engagement."] : [])
                        ],
                        true)}

                    {/* (THE LABELS ON ONE ROW (owner, 2026-12-10: "The labels should fit in a single row"): the card's label column is its widest label and "i".) */}
                    <OneLabelColumn labels={STREAM_LABELS} />
                    {/* (PRICE OPTIONS (the price proposal's P4; owner's pick 2026-12-15 09:32 UTC+2): with options, the Price is their average by share, worked
                        out, never typed; its "i" says so.) */}
                    {moneyInput("Price", what + " price", stream.price,
                        (next) => changeStream(stream.id, { price: next }), "0",
                        [
                            ...(options.length > 0 ? ["The average of its price options, each by its share of the sales: every figure of the plan reads this one price."] : []),
                            ...(floor !== null ? ["Never under its full cost, " + format(floor) + (options.length > 0 ? " each" : "") + ": a price typed under it is raised to it, and it rises when a cost does."] : [])
                        ],
                        options.length > 0,
                        () => { const patch = raisedStream(stream, priceFloor(stream.id)); if (patch) changeStream(stream.id, patch); })}
                    {/* (PER FOLLOWS CHARGED, U1: only the units a price charged this way can be per; and FOLLOWS THE OFFERING (owner, 2026-12-16 17:12 UTC: "the revenue
                        stream cards requires already given information"): only those its terms and form leave, one a record.) */}
                    {listPicker("Per", what + " unit", unitsFor, unitsFor.includes(stream.unit) ? stream.unit : "",
                        (next) => changeStream(stream.id, { unit: next }), "Unit", undefined, true)}

                    {stream.unit === "Other" && textInput("Unit Name", what + " unit, named", stream.unitOther,
                        (next) => changeStream(stream.id, { unitOther: next }), undefined, undefined, true)}

                </div>

                {options.length > 0
                    ? (
                        <div className="financial-funding-wide">
                            <div className="financial-schedule">
                                {/* THE OPTIONS ON THE PAYMENT PLAN'S MILESTONE ROWS (owner, 2026-12-09: "milestones have already a layout"): its name with the "+"
                                    or the x, then its price and its share of the sales in the plan's amount and percent columns; the Total under the shares. */}
                                <MilestoneRows
                                    what={what}
                                    noun="price option"
                                    rows={options.map(option => ({ ...option, title: option.name }))}
                                    placeholder="An option, e.g. Starter"
                                    disabled={disabled}
                                    maxRows={MAX_PRICE_OPTIONS}
                                    onTitle={(id, name) => setOptions(options.map(option => option.id === id ? { ...option, name: name.slice(0, 40) } : option))}
                                    onAdd={() => setOptions([...options, createPriceOption()])}
                                    onRemove={(id) => setOptions(options.filter(option => option.id !== id))}
                                    values={(option, label) => (
                                        <MilestoneValues key={option.id + ":values"}>
                                            <NumberCell
                                                limits={NUMBER_LIMITS.cardMoney}
                                                className="business-capability-plan-amount"
                                                aria-label={nameWithCurrency(label + " price", currency)}
                                                placeholder="0"
                                                disabled={disabled}
                                                value={option.price}
                                                onChange={(event) => setOptions(options.map(entry => entry.id === option.id
                                                    ? { ...entry, price: limitedNumberText(event.target.value, option.price, NUMBER_LIMITS.cardMoney) } : entry))}
                                                onBlur={() => { const patch = raisedStream(stream, priceFloor(stream.id)); if (patch) changeStream(stream.id, patch); }}
                                            />
                                            <PlanPercentCell
                                                label={label + " share of the sales"}
                                                value={option.share}
                                                disabled={disabled}
                                                onPercent={(share) => setOptions(options.map(entry => entry.id === option.id ? { ...entry, share } : entry))}
                                            />
                                            <span aria-hidden="true" />
                                        </MilestoneValues>
                                    )}
                                />
                                <PlanTotalRow sum={options.reduce((sum, option) => sum + (Number.parseFloat(option.share) || 0), 0)} numbered />
                            </div>
                        </div>
                    )
                    : (
                        <BusinessAddButton
                            label="Price Option"
                            disabled={disabled}
                            onAdd={() => setOptions([{ ...createPriceOption(), price: stream.price, share: "100" }, createPriceOption()])}
                        />
                    )}

                {/* (SAID ONCE (owner, 2026-12-15: "Review the revenue floated cards, their price part. Already existing information should not be repeated."; Design 2
                    s16, "Reading for everyone"): the competitors' prices stand here only while This Offering's Economics is not shown (no price yet); with a price,
                    its Price figure's "Market" line says them, their names in its "i".) */}
                {competitorsRange && economics.rows.find(row => row.streamId === stream.id)?.price == null && (
                    <p className="financial-muted financial-inline-note">
                        <InfoText text={(competitorsRange.byNeeds ? "Competitors meeting the same needs charge about " : "Your competitors charge about ") + format(competitorsRange.low) + (competitorsRange.high > competitorsRange.low ? " to " + format(competitorsRange.high) : "") + " for a similar offer."}>
                            <InfoNote label="The price customers already pay" points={[
                                competitorsRange.byNeeds
                                    ? "From the competitors that meet at least one need this Offering meets (" + competitorsRange.names.join(", ") + "): their prices, lowest to highest."
                                    : "From every competitor of the Segment with a price (" + competitorsRange.names.join(", ") + "). Tick which needs each one meets, on its card, and this counts only those that meet this Offering's needs.",
                                "What customers already pay for these needs: a guide for your price, never a price the app sets.",
                                ...(competitorsRange.turned ? ["A price a month or a year is turned into this price's period: a year divided by 12, a quarter is 3 months."] : []),
                                ...(taxOff > 0 ? ["Customers see these prices with VAT. This price is without it, so " + taxOff + "% is taken off theirs to compare like for like."] : []),
                                ...competitorsRange.left.map(entry => (entry.name || "A competitor") + " is left out: its price is " + entry.why + "."),
                                "Based on: value-based pricing {icaewValuePricing}. {valuePropositionDesign}."
                            ]} />
                        </InfoText>
                    </p>
                )}
                {optionLines.map(line => (
                    <p className="financial-muted financial-inline-note" key={line}>{line}</p>
                ))}

                {/* How customers buy is said once, on Customer
                    Engagement; a charge that disagrees counts the
                    expected sales as the wrong thing. */}
                {(demand[stream.offeringId]?.sources.length ?? 0) > 0 && stream.frequency !== "" &&
                    demand[stream.offeringId].recurring !== recurring && (
                    // (ONE CLICK TO MATCH (owner, 2026-11-20 12:49 UTC+2, "proceed"): the note says how customers buy, and its link charges the stream to match.)
                    <p className="financial-muted financial-mismatch" role="note">
                        {recurring
                            ? "On Customer Engagement, customers buy this Offering one sale at a time. Charged per sale, its expected sales count as sales. "
                            : "On Customer Engagement, customers buy this Offering every month. Charged monthly, its active clients count as clients each month. "}
                        <TextLink
                            type="button"
                            className="business-engagement-link"
                            disabled={disabled}
                            onClick={() => changeStream(stream.id, { frequency: recurring ? "per-sale" : "monthly" })}
                        >
                            {recurring ? "Charge it per sale" : "Charge it monthly"}
                        </TextLink>
                    </p>
                )}
                    </>
                )
            },
            {
                key: "volume", title: "Sales Volume", info: STREAM_HELP.volume,
                body: (
                    <>
                <div className="financial-inline-grid financial-stream-grid">

                    {fromDemand.expected !== null
                        ? (
                            /* Taken from Sales Forecast: shown, and
                               changed there, never entered twice. */
                            <CardBody parts={[{ field: recurring ? "Active " + capitalized(plural(unit, 2)) : "Expected Sales", info: ["From this Offering's Sales Forecast on Foundation & Engagement: " + fromDemand.working, "Shown in whole units, rounded up. The money counts the exact " + formatUnits(fromDemand.expected) + "."], inline: true, by: "business", control: <>
                                <span className="financial-derived">
                                    <strong className="business-demand-pill">{formatUnits(fromDemand.whole ?? fromDemand.expected)}</strong>
                                    {recurring ? "" : " a month"}
                                    {onOpenEngagement && (
                                        <TextLink
                                            type="button"
                                            className="business-engagement-link financial-cost-link"
                                            onClick={() => onOpenEngagement(demandPath(stream.offeringId))}
                                        >
                                            from Sales Forecast
                                        </TextLink>
                                    )}
                                </span>
                            </> }]} />
                        )
                        : textInput(
                            recurring ? "Active " + capitalized(plural(unit, 2)) : "Expected Sales",
                            what + " expected volume", stream.volume,
                            (next) => changeStream(stream.id, { volume: next }),
                            "a month",
                            [
                                recurring
                                    ? "How many " + plural(unit, 2) + " are paying at the normal operating level. The price is spread evenly over the months it covers."
                                    : "How many " + plural(unit, 2) + " are sold in a month at the normal operating level.",
                                "To work it out from where customers come from (referrals, a sales funnel, repeat customers and more), fill in Sales Forecast for this Offering on Foundation & Engagement: it then fills this in."
                            ],
                            true,
                            NUMBER_LIMITS.volume
                        )}
                    {/* (ONE OWNER FOR THE BUILD-UP (Questions 20, 15.1): where Sales Forecast works it out -- a recurring Offering's clients joining and
                        cancelling --, it is shown here and changed there; the stream's own Build-up is asked only where it is silent.) */}
                    {fromDemand.monthsToNormal !== null && fromDemand.joining !== null && fromDemand.expected !== null && stream.development !== "detailed" ? (
                        <CardBody parts={[{ field: "Build-up", info: ["From this Offering's Sales Forecast on Foundation & Engagement: " + fromDemand.working], inline: true, by: "business", control: <>
                            <span className="financial-derived">
                                From <strong className="business-demand-pill">{formatUnits(Math.min(fromDemand.joining, fromDemand.expected))}</strong> in the first month
                                to <strong className="business-demand-pill">{formatUnits(fromDemand.whole ?? fromDemand.expected)}</strong> in about {fromDemand.monthsToNormal} months
                                {onOpenEngagement && (
                                    <TextLink
                                        type="button"
                                        className="business-engagement-link financial-cost-link"
                                        onClick={() => onOpenEngagement(demandPath(stream.offeringId))}
                                    >
                                        from Sales Forecast
                                    </TextLink>
                                )}
                            </span>
                        </> }]} />
                    ) : (<>
                    {listPicker("Build-up", what + " revenue development",
                        REVENUE_DEVELOPMENTS.map(item => item.label),
                        REVENUE_DEVELOPMENTS.find(item => item.id === stream.development)?.label ?? "",
                        (next) => changeStream(stream.id, {
                            development: REVENUE_DEVELOPMENTS.find(item => item.label === next)?.id ?? "steady"
                        }),
                        "Select",
                        REVENUE_DEVELOPMENTS.map(item => ({ title: item.label, text: item.explanation })),
                        true)}

                    {stream.development === "gradual" && (
                        <>
                            {textInput("First Month", what + " first month volume", stream.initialVolume,
                                (next) => changeStream(stream.id, { initialVolume: next }), "e.g. 1",
                                ["How many " + plural(unit, 2) + " in the month revenue begins."], true, NUMBER_LIMITS.volume)}
                            {textInput("Months to Normal", what + " months to reach normal", stream.rampMonths,
                                (next) => changeStream(stream.id, { rampMonths: next }), "e.g. 6",
                                ["How many months it takes to grow evenly to the normal level."], true, NUMBER_LIMITS.months)}
                        </>
                    )}

                    </>)}

                </div>
                {/* (VOLUME FROM EACH MONTH FOLDS (owner, 2026-11-20 12:49 UTC+2, "proceed"): under Sales Volume, the one fold of a card's lists (FoldList), its count
                    beside it; open while it holds no month yet, so its "+ Month" shows.) */}
                {stream.development === "detailed" && (
                    <FoldList
                        label="Volume from Each Month"
                        name={"Volume from Each Month of " + what}
                        count={stream.detailed.length}
                        open={(stream.detailed.length === 0) !== volumeFolds.has(stream.id)}
                        onToggle={() => setVolumeFolds(current => toggledIn(current, stream.id))}
                    >
                        <div className="financial-schedule">
                            {stream.detailed.map((item, position) => (
                                <div className="financial-schedule-row" key={item.id}>
                                    <MonthYearPicker
                                        hideLabel
                                        label={what + " volume change " + (position + 1) + " month"}
                                        value={item.month}
                                        disabled={disabled}
                                        firstYear={Number(start.year)}
                                        isAllowed={() => true}
                                        onChange={(next) => changeStream(stream.id, {
                                            detailed: stream.detailed.map(other => other.id === item.id ? { ...other, month: next } : other)
                                        })}
                                    />
                                    <NumberCell
                                        limits={NUMBER_LIMITS.volume}
                                        aria-label={what + " volume change " + (position + 1) + " volume"}
                                        placeholder={plural(unit, 2) + " per month"}
                                        disabled={disabled}
                                        value={item.volume}
                                        onChange={(event) => changeStream(stream.id, {
                                            detailed: stream.detailed.map(other => other.id === item.id
                                                ? { ...other, volume: limitedNumberText(event.target.value, item.volume, NUMBER_LIMITS.volume) } : other)
                                        })}
                                    />
                                    <BusinessRemove
                                        cell
                                        what={what + " volume change " + (position + 1)}
                                        disabled={disabled}
                                        onRemove={() => changeStream(stream.id, {
                                            detailed: stream.detailed.filter(other => other.id !== item.id)
                                        })}
                                    />
                                </div>
                            ))}
                            <BusinessAddButton
                                label="Month"
                                disabled={disabled}
                                onAdd={() => changeStream(stream.id, { detailed: [...stream.detailed, createDetailedVolume()] })}
                            />
                            <span className="financial-muted">Each volume holds until the next month listed.</span>
                        </div>
                    </FoldList>
                )}

                    </>
                )
            },
            {
                key: "payment", title: "Begins & Payment", info: STREAM_HELP.timing,
                body: (
                    <>
                <div className="financial-inline-grid financial-stream-grid">

                    {/* (BEGINS IS A RECORD (Questions 20, 15.7; owner, 2026-12-16 17:30 UTC, his card "Record, Ready From sets later starts"): the plan's first month
                        for an Offering on sale now, else its Ready From on Sales Forecast, changed there.) */}
                    {(() => {
                        const begins = effective.streams.find(other => other.id === stream.id)?.start;
                        const at = begins && begins.month && begins.year ? begins : start;
                        const shown = BEGINS_MONTHS[Number(at.month) - 1] + " " + at.year;
                        // (A record as Customer Pays is: the one option, read only.)
                        return listPicker("Begins", what + " begins", [shown], shown, () => undefined, "", [
                            "The month its sales begin, never typed here: the Opening Date's month, or its Ready From on Sales Forecast (Foundation & Engagement) where that is later.",
                            ...(offeringSays.trialDays ? ["Paying customers come once the free trial on its Offering card ends."] : [])
                        ], true);
                    })()}

                    {/* (WHEN THEY PAY HAS ONE OWNER, the Offering's O3t: where it is answered this is its record, one option, read only; owner, 2026-11-16.) */}
                    {listPicker("Customer Pays", what + " payment timing",
                        timingAnswered
                            ? [PAYMENT_TIMINGS.find(item => item.id === timing)?.label ?? "When earned"]
                            : PAYMENT_TIMINGS.map(item => item.label),
                        PAYMENT_TIMINGS.find(item => item.id === timing)?.label ?? (timingAnswered ? "When earned" : ""),
                        (next) => changeStream(stream.id, {
                            paymentTiming: PAYMENT_TIMINGS.find(item => item.label === next)?.id ?? ""
                        }),
                        "When earned",
                        [
                            "When the money is actually received, if not when the sale is made.",
                            ...(timingAnswered ? ["It follows the Offering's When do they pay? on Foundation & Engagement."] : []),
                            { title: "Upfront", text: "Paid in full when the sale is made." },
                            { title: "On completion", text: "Paid in full the months given after the sale." },
                            { title: "Split", text: "A share when the sale is made, the rest the months given after." },
                            { title: "Milestones", text: "As Split: a share at the start, the rest the months given after, at the milestone." },
                            { title: "Other", text: "Counted when the sale is made. Say how under Assumptions." }
                        ],
                        true)}

                    {splitPayment && textInput("Upfront (%)", what + " percent paid at start", stream.firstPercent,
                        (next) => changeStream(stream.id, { firstPercent: next }), "e.g. 50",
                        ["The share of the price paid when the sale is made. The rest arrives the months after given beside it."],
                        true, NUMBER_LIMITS.percent)}
                    {delayedPayment && textInput(
                        timing === "completion" ? "Paid After" : "Rest After",
                        what + " payment delay", stream.paymentDelay,
                        (next) => changeStream(stream.id, { paymentDelay: next }), "months",
                        ["Months after the sale."], true, NUMBER_LIMITS.months)}

                </div>
                    </>
                )
            },
            // (Asked only when this Offering has a cost per order, such as delivery.)
            ...(perOrder > 0 ? [{
                key: "orders", title: "Orders & Delivery", info: ORDERS_HELP,
                body: (
                    <>
                    <div className="financial-inline-grid financial-stream-grid">
                            {textInput(
                                "Items per Order",
                                what + " items per order",
                                stream.itemsPerOrder,
                                (next) => changeStream(stream.id, { itemsPerOrder: next }),
                                "1",
                                ["How many " + plural(unit, 2) + " an average order holds. A cost per order, " + format(perOrder) +
                                    " here, is shared by them."],
                                true,
                                NUMBER_LIMITS.itemsPerOrder
                            )}
                            {moneyInput(
                                "Delivery Charge",
                                what + " delivery charged per order",
                                stream.deliveryCharge,
                                (next) => changeStream(stream.id, { deliveryCharge: next }),
                                "0 if free",
                                ["What the customer pays towards delivery, per order. It is counted as revenue, shared by the " + plural(unit, 2) + " in the order."]
                            )}
                            {moneyInput(
                                "Free Over",
                                what + " delivery free over an order value",
                                stream.freeOver ?? "",
                                (next) => changeStream(stream.id, { freeOver: next }),
                                "Always charged",
                                ["The order value from which delivery is free.", "An average order, the Price times Items per Order, at or above it pays no Delivery Charge."]
                            )}
                    </div>
                    </>
                )
            }] : []),
            // THIS OFFERING'S ECONOMICS (Questions 20, 15.4; owner, 2026-11-21 00:56 UTC+2: "we could calculate better the revenue of each offering, and the user could take
            // the best decisions"): one sale's price against the market's and its costs, and its sales a month, as Cost of each Offering counts them.
            ...((() => {
                const own = economics.rows.find(row => row.streamId === stream.id);
                if (!own || own.price === null) {
                    return [];
                }
                const below = own.contribution !== null && own.contribution < 0;
                // (PRICING LINES (owner, 2026-12-13 22:16 UTC+2, "Start working on the costs and pricing"; documents plan part 3, P1): where the price stands against
                // the full cost, and what one delivery hour of this Offering earns against what an hour of the shared running costs takes.)
                const short = own.price < own.full - 0.005 ? own.full - own.price : 0;
                const hourly = own.contribution !== null && own.hours !== null && own.hours > 0 ? own.contribution / own.hours : null;
                // (THE THREE PRICING LINES, ALWAYS (owner, 2026-12-13 23:29 UTC+2: beside each price the full cost, the competitors' range and what an hour earns): each
                // line says where its figure is still missing rather than being left out.)
                const pricingLines = [
                    short > 0 ? format(short) + " below the full cost of " + format(own.full) : "Full cost " + format(own.full),
                    competitorsRange ? "Market " + format(competitorsRange.low) + (competitorsRange.high > competitorsRange.low ? " to " + format(competitorsRange.high) : "") : "Market: no competitor prices yet",
                    hourly !== null
                        ? "Earns " + format(hourly) + " a delivery hour" + (economics.rate !== null ? ", running costs " + format(economics.rate) : "")
                        : "Earned an hour: no delivery hours yet"
                ];
                const range = priceRange(own, economics.rows, economics.shared, economics.hoursAvailable, competitorsRange, position.position);
                const bookedUp = economics.hoursAvailable !== null && economics.rows.reduce((sum, entry) => sum + (entry.hours ?? 0) * entry.sales, 0) >= economics.hoursAvailable - 0.005;
                // (WHICH OFFERING GETS THE SCARCE HOURS (owner, 2026-12-14 07:40 UTC+2, point 3; CIMA BA2, limiting factor analysis): with the founders' delivery
                // hours full, the Offerings by what one hour of each earns, the most first.)
                const ranked = rankedByEarnedAnHour(economics.rows).map(entry => {
                    const stream = result.streams.find(item => item.stream.id === entry.streamId)?.stream;
                    return format(entry.perHour) + " on " + (stream ? offeringName(stream) : "an Offering");
                });
                const leftOut = costsLeftOut(stream.offeringId);
                const advice = [
                    // (THE FLOOR SAYS WHEN IT IS INCOMPLETE (P4): first, as every figure above reads it.)
                    ...(leftOut > 0 ? ["The full cost leaves out " + leftOut + " cost" + (leftOut === 1 ? "" : "s") + " not counted yet: give " + (leftOut === 1 ? "it" : "each") + " a price in the Costs tile."] : []),
                    ...(bookedUp && ranked.length > 1 ? ["The delivery hours are full. One delivery hour earns " + ranked.join(", ") + ": give the hours to the first, and add hours as its sales are confirmed."] : []),
                    ...(range.hoursShort > 0.5 ? ["The expected sales of every Offering need " + formatUnits(Math.ceil(range.hoursShort)) + " more delivery hours a month than the founders have: add hours, someone paid by the hour, or raise the price so fewer sales are needed."] : []),
                    ...(range.salesNeeded !== null && range.salesNeeded > own.sales + 0.005 && range.sustainable !== null ? ["It expects fewer sales than it needs: a price of " + format(range.sustainable) + " carries its costs at the Expected Sales, or lower the largest costs on Costs."] : []),
                    ...(range.aboveMarket && competitorsRange ? ["Its sustainable price, " + format(range.sustainable ?? 0) + ", is above what its competitors charge, up to " + format(competitorsRange.high) + ": lower the largest costs on Costs, sell more, or set it apart so customers pay more."] : [])
                ].slice(0, 3);
                const positionWords = position.position === "lower" ? "Lower part of the market" : position.position === "upper" ? "Upper part of the market" : "Middle of the market";
                return [{
                    key: "economics", title: "This Offering's Economics",
                    info: ["One sale of this Offering, as the Costs tile on Financials counts it: its price beside what customers already pay, its own costs, and what is left.", "Based on: time-driven activity-based costing {gilbertTimeDrivenAbc}. Value-based pricing {icaewValuePricing}."] as InfoPoint[],
                    body: (
                        <>
                        <FigureTiles tiles={[
                            {
                                label: "Price", value: priceShown(own.price, own.delivery, format),
                                info: [
                                    "Full cost: the floor, what one sale costs with its share of the running costs. A price below it loses money on every sale.",
                                    competitorsRange
                                        ? "Market: what " + (competitorsRange.byNeeds ? "the competitors meeting the same needs" : "the Segment's competitors") + " charge for a similar offer (" + competitorsRange.names.join(", ") + "), from their prices on Competitors: a guide, never a price the app sets."
                                        : "Market: what the competitors charge for a like offering, from their prices on Competitors.",
                                    "Earns a delivery hour: what is left of one sale after its own costs, for each founders' hour it takes, beside what an hour of the running costs takes. Below it, each hour spent on this Offering costs more than it brings."
                                ],
                                ...(short > 0 || (hourly !== null && economics.rate !== null && hourly < economics.rate) ? { tone: "risk" as const } : {}),
                                detail: pricingLines
                            },
                            // (WHAT IS LEFT OF ONE SALE (A5, owner's yes 2026-12-15 10:03 UTC): the price less its full cost, and its share of the price; moved here from the Costs
                            // tile's Offering card, which now gives what one sale costs only.)
                            ((left: number) => ({
                                label: left < 0 ? "Lost on each sale" : "Left from one sale",
                                value: format(Math.abs(left)),
                                detail: own.margin !== null ? Math.round(own.margin * 100) + "% of the price" : undefined,
                                ...(left < 0 ? { tone: "risk" as const } : {}),
                                info: ["The price less the full cost of one sale: its variable costs and its share of the fixed costs, as the Costs tile counts them (Cost of each Offering)."] as InfoPoint[]
                            }))(Math.round(own.price) - Math.round(own.full)),
                            {
                                label: "Suggested price",
                                value: range.high !== null ? format(range.low) + (range.high > range.low + 0.005 ? " to " + format(range.high) : "") : "From " + format(range.low),
                                detail: [
                                    ...(competitorsRange ? [positionWords] : []),
                                    // (The sustainable price only where it is not the figure above already: Design 2 s16, item 2.)
                                    ...(range.sustainable !== null && format(range.sustainable) !== format(range.low) && (range.high === null || format(range.sustainable) !== format(range.high)) ? ["Sustainable at " + formatUnits(Math.round(own.sales * 10) / 10) + " a month: " + format(range.sustainable)] : [])
                                ],
                                info: [
                                    "Never under the full cost, " + format(range.floor) + ", nor under the sustainable price: what one sale must bring for the expected sales to carry this Offering's own costs and its share of all the running costs, hours left over too.",
                                    competitorsRange
                                        ? "Then the " + position.position + " third of what its competitors charge (" + competitorsRange.names.join(", ") + "): " + (position.position === "lower" ? "a lower price sets it apart." : position.position === "upper" ? "it is strong on " + position.criteria.map(valueNoun).join(" and ") + ", where they rate weak (1 or 2 of 5)." : "it is rated much as they are on what it does well.") + (range.hoursShort > 0.005 || bookedUp ? " The delivery hours are fully booked at the expected sales, so it moves up a third." : "")
                                        : "No competitor of its kind with a price meets its needs yet: give their prices on Competitors to see where it stands.",
                                    ...priceFactors,
                                    "A guide for the price you type, never a price the app sets.",
                                    "Based on: pricing from costs, competitors and value {startUpLoansPricing}. The breakeven selling price {breakevenPricing}."
                                ]
                            },
                            ...(range.salesNeeded !== null ? [((survive: number | null, most: number | null) => ({
                                label: "Sales needed",
                                value: formatUnits(Math.ceil(range.salesNeeded!)) + " a month",
                                // (THE FOUR LEVELS (Questions 19 s4.33): to survive, to break even (the figure above), expected and the most the time allows, whole sales.)
                                detail: [
                                    ...(survive !== null ? ["To survive " + formatUnits(Math.ceil(survive - 1e-9))] : []),
                                    "Expected " + formatUnits(Math.round(own.sales * 10) / 10),
                                    ...(most !== null ? ["The time allows " + formatUnits(most)] : [])
                                ],
                                ...(range.salesNeeded! > own.sales + 0.005 || (most !== null && own.sales > most + 0.005) ? { tone: "risk" as const } : {}),
                                info: [
                                    "The sales a month at this price that carry this Offering's own costs and its share of the running costs: its share ÷ what one sale gives towards them (break-even quantity).",
                                    ...(survive !== null ? ["To survive: the same with each owner paid the Minimum Pay of their " + (legalEntity.organisation.country === "GB" ? "Survival" : "Personal") + " Budget in place of the salary typed."] : []),
                                    ...(most !== null ? ["The time allows: the Opening Hours less the break, closed days and each person's Dates Away, less the rest of their month, over the hours one sale needs. Information only: the plan keeps the expected sales as typed."] : []),
                                    "Based on: the breakeven concept {breakevenPricing}."
                                ]
                            }))(
                                salesToSurvive(own, range.salesNeeded, economics.shared, survivalSaving(financial, capability.founders, legalEntity.organisation.country)),
                                (() => {
                                    const { context, from } = timeContext(capability, legalEntity.organisation, financial.planStart, staffWithHours(capability).length > 0);
                                    return mostSales(capability, stream.offeringId, Object.fromEntries(economics.rows.map(row => [row.offeringId, row.sales])), people => timeThereIs(people, context, from));
                                })()
                            )] : []),
                            // (No Direct cost, Contribution, Full cost, Margin or Sales a month here (owner, 2026-12-14: "They are in a mess, optimise them"; Design 2
                            // s16, "Reading for everyone", item 2): one sale's costs are the Offering's sum on the Costs tile, its sales the Expected Sales above.)
                            ...(below ? [{ label: "Each sale", value: "Costs more than its price", tone: "risk" as const, info: ["Its own costs of one sale are more than its price, before any share of the running costs: one sale on the Costs tile."] as InfoPoint[] }] : [])
                        ]} />
                        {/* WHAT TO CHANGE (owner, 2026-12-14 07:34 UTC+2: "maybe we could recommend some changes too. For example if it is required more working hours
                            to cover the demand, and be sustainable"; Questions 20 s12): at most three, each with its figure; never blocking. */}
                        {advice.map(line => <p key={line} className="financial-muted financial-inline-note" role="note">{line}</p>)}
                        </>
                    )
                }];
            })())
        ];
        const outcome = analysis && analysis.price !== null && (
                    <p className="financial-stream-result">
                        <span>At the normal level: <strong>{format(analysis.revenue)} a month</strong></span>
                        {/* (What one sale gives towards the running costs, said so: "Left from each product after its costs" read as the Costs tile's "Left from one
                            sale", a different figure after the running costs too (Design 2 s16, "Reading for everyone", item 2).) */}
                        <span>Each {unit} gives towards the running costs: <strong>{format(analysis.contribution ?? 0)}</strong></span>
                        {founderEffort + externalEffort > 0 && (
                            <span>
                                Delivery: <strong>about {formatUnits(Math.round(analysis.volume * founderEffort))} founders' hours a month</strong>
                                {externalEffort > 0 && <> and about {formatUnits(Math.round(analysis.volume * externalEffort))} external</>}
                            </span>
                        )}
                    </p>
        );
        const notes = (
            <CardBody parts={[{ note: "Assumptions", info: ASSUMPTIONS_HELP, ariaLabel: what + " assumptions", disabled: disabled, value: stream.description, onChange: (next) => changeStream(stream.id, { description: next }), bare: true }]} />
        );

        return (
            <BusinessCard
                key={stream.id}
                kind="Revenue Stream"
                number={index + 1}
                name={orphan ? "Offering removed from the Foundation page" : offeringName(stream)}
                nameInfo={!orphan && <OfferingInfo name={offeringName(stream)} offering={businessFoundationSegments(foundation).flatMap(segment => segment.offerings).find(entry => entry.id === stream.offeringId)} />}
                open={floating || folds.isOpen(stream.id)}
                onToggle={floating ? undefined : () => folds.toggle(stream.id)}
                disabled={disabled}
                anchor={"stream-" + stream.offeringId}
                summary={summaryText(
                    summaryPrice(stream),
                    REVENUE_CHARGES.find(item => item.id === stream.frequency)?.label ?? stream.frequency
                )}
                actions={orphan && (
                    <BusinessRemove
                        what={what}
                        disabled={disabled}
                        onRemove={() => onChange({ ...page, streams: page.streams.filter(item => item.id !== stream.id) })}
                    />
                )}
            >

                {/* FOUR SHORT GROUPS, each under its own heading: what it costs the customer, how much sells, when the money arrives, and (only where it
                    applies) orders. On the page every group shares four columns, labels above, so they line up. FLOATING, from its tile in the Revenue Streams
                    dialog, as a Customer Engagement card (owner, 2026-11-18 10:38: "fix the style of the dialogue and the floated cards to fit the other"): each
                    group a box of the shared bands -- its title band, its questions --, then the results and the Assumptions. Shared components only. */}
                {floating
                    ? (
                        <CardBody parts={[{ column: true, boxes: [
                            ...groups.map((group, at) => ({ key: group.key, title: group.title, info: group.info, bands: [group.body, ...(!outcome && at === groups.length - 1 ? [notes] : [])] })),
                            ...(outcome ? [{ key: "results", title: "Results", bands: [outcome, notes] }] : [])
                        ] }]} />
                    )
                    : (
                        <>
                            {groups.slice(0, 2).map(group => (
                                <section className="financial-stream-group" key={group.key}>
                                    {groupHead(group.title, group.info)}
                                    {group.body}
                                </section>
                            ))}
                            {/* When the money arrives, and its orders: side by side on one band while payment takes two fields and orders apply, each group in
                                two of the four columns, so every field stays on the grid above; otherwise, or where the grid is narrower, one under the other. */}
                            <div className={"financial-stream-band" + (perOrder > 0 && !delayedPayment ? " financial-stream-band-paired" : "")}>
                                {groups.slice(2).map(group => (
                                    <section className="financial-stream-group" key={group.key}>
                                        {groupHead(group.title, group.info)}
                                        {group.body}
                                    </section>
                                ))}
                            </div>
                            {outcome}
                            {notes}
                        </>
                    )}

            </BusinessCard>
        );

    }


    /** REVENUE (Questions 20, sections 2 and 14): the Revenue Streams tile, its face and its dialog; the Delivery Check and the Revenue Summary are records of the Workbook's Financial Plan. */
    function revenueParts() {


        const streams = (
            <>
                {offerings.length === 0
                    ? (
                        <BusinessEmpty>
                            Each Offering on Foundation & Engagement gets its revenue stream here. Define an Offering first
                            {onOpenFoundation && (
                                <>
                                    {": "}
                                    <TextLink type="button" className="business-engagement-link" onClick={() => onOpenFoundation()}>
                                        open it
                                    </TextLink>
                                </>
                            )}
                            .
                        </BusinessEmpty>
                    )
                    : (<>
                        {/* One stream a row, its answers three to a line.
                            Their "Expand all" sits in the section's title
                            row (see sectionCard). */}
                        <div className="financial-stream-list">
                            {shownStreams.map((entry, at) => streamCard(entry, at))}
                        </div>
                    </>)}
            </>
        );

        const pair = (name: string, figure: string): FaceRow => ({ name, under: figure });
        return {
            // (NOT PRICED YET (Questions 20, section 13, step 1; owner, 2026-11-20 12:49 UTC+2, "proceed to changes"): an Offering with no price says so on the face; the founder sets the price.)
            streams: { body: streams, face: shownStreams.map(entry => pair(offeringName(entry.stream), summaryPrice(entry.stream) || "Not priced yet")) }
        };

    }

    /* ---------- The chapters (Questions 20, sections 2 and 11; owner, 2026-11-17 07:36) ---------- */

    /** A chapter's tiles, each opening its blocks in a dialog with the chapter's heading and "i", as Financial Foundation's are. */
    function chapterTiles(prefix: string, section: FinancialSection, entries: readonly { id: string; title: string; body: ReactNode; face: readonly FaceRow[]; extra?: ReactNode; info?: InfoPoint[] }[]): SectionTile[] {
        return entries.map(entry => ({
            id: prefix + "-" + entry.id,
            title: entry.title,
            // (MASTER TILES KEEP THEIR SIZE AND THE 2 x 2 (owner's rule): a chapter of one or two tiles has them at the size of four, in its top row.)
            large: true,
            anchor: prefix + "-" + entry.id,
            rail: railId(entry.title),
            // (The page's own sections, Revenue and Break Even, are what Revenue Streams holds: a link to either lands on it; Design 2 s10.)
            also: entry.id === "streams" ? FINANCIAL_SUSTAINABILITY_SECTIONS.map(title => railId(title)) : undefined,
            items: stackedFace(entry.face),
            content: () => (
                <div className="column-tile-content" data-anchor={prefix + "-" + entry.id} data-rail={railId(entry.title)} role="group" aria-label={entry.title}>
                    <DialogHeading title={entry.title} info={entry.info ?? [...section.instructions, ...section.info]} band>
                        {entry.extra}
                    </DialogHeading>
                    {/* (The page's chart colours, which the Financial pages define, hold in the dialog too.) */}
                    <div className="financial-page"><div className="financial-section-body">{entry.body}</div></div>
                </div>
            )
        }));
    }

    /** One chapter: its title band and its tiles, in the page's chapter frame. */
    function chapter(title: string, hue: number, tiles: SectionTile[]) {
        return (
            <CardShell data-anchor={"column-tiles-" + title.toLowerCase().replace(/[^a-z]+/g, "-")} style={{ "--strategy-theme-hue": hue } as CSSProperties}>
                <div className="card-scroll">
                    <div className="business-capability-section business-capability-tiles-section">
                        <div className="business-engagement-section-head tiles-frame-head"><span className="field-group-title business-foundation-subhead">{title}</span></div>
                        <SectionTiles label={tiles.map(tile => tile.title).join(", ")} hue={hue} tiles={tiles} />
                    </div>
                </div>
            </CardShell>
        );
    }

    // (BREAK-EVEN & SUSTAINABILITY AND CASH FLOW ARE RECORDS: they ask nothing, and the Workbook says them -- the Business Plan's "2. Break Even" with its Stress
    // Test, the Financial Forecast's Cash-Flow Forecast with its two charts (Questions 20, section 14; owner, 2026-11-20 18:35 UTC+2). The page keeps what asks.)

    // (REVENUE STREAMS (owner, 2026-11-18 10:38: "Revenue streams should be tiles"): its tile opens a dialog of a tile for each stream (the dialog's card list,
    // three in a row, each opening its stream's card floating). No settings box: the plan's months are in the page title, and the currency beside every amount.)
    /*
        THE WHOLE OF THE REVENUE STREAMS (A3 and A4 of the Financials proposal, approved 2026-12-15 10:03 UTC: a dialog carries the whole of its subject; break even
        compares revenue with costs, so it stands where the revenue is): under the streams' tiles, the revenue a month at the normal level, the planned break even
        and the break even with a fair pay (Questions 20 s20; it stood in the Costs dialog), then each stream's share of the revenue. With one Offering its card is
        the whole, so none of it shows (R4).
    */
    function fairBreakEven(): { fair: number | null; rate: number | null } | null {
        const organisation = legalEntity.organisation;
        const region = subdivisionOption(organisation.country, organisation.subdivision)?.code;
        // (Each founder's hours, from their work: Questions 19 s4.19.)
        const months = foundersMonthsOf(effective, financial, capability, openingStockInputOf(foundation, openingDate, legalEntity.organisation));
        if (!Object.values(months).some(entries => entries.some(month => month.total > 0))) {
            return null;
        }
        const topUp = fairPayTopUp(capability.founders, months, lines, organisation.country, financial.planStart, region);
        const fair = sustainability(effective, financial, lines, legalEntity, format, calculated, topUp);
        return { fair: fair.fairBreakEvenMonth, rate: minimumWageRange(organisation.country, new Date(), region)?.adult ?? null };
    }

    function revenueWhole(): ReactNode {
        const counted = result.streams.filter(entry => entry.revenue > 0.005);
        if (shownStreams.length < 2 || counted.length === 0) {
            return null;
        }
        const monthText = (month: number | null) => month === null ? "Not in the plan" : planMonthLabel(financial.planStart, month);
        const fair = fairBreakEven();
        const country = legalEntity.organisation.country;
        const source = legalFigure("minimum-wage", country);
        const shares = costGroups(counted.map(entry => ({ name: offeringName(entry.stream), group: offeringName(entry.stream), amount: entry.revenue })));
        return (
            <>
                <FigureTiles tiles={[
                    {
                        label: "Revenue a month",
                        value: format(result.expectedRevenue),
                        info: ["Every stream's revenue a month once its sales reach their normal level, as each Revenue Stream gives it."]
                    },
                    {
                        label: "Break even",
                        value: monthText(result.breakEvenMonth),
                        info: ["The first month the revenue pays for all the costs, the founders' pay as typed."]
                    },
                    ...(fair ? [{
                        label: "Break even with a fair pay",
                        value: monthText(fair.fair),
                        ...(fair.fair !== result.breakEvenMonth ? { tone: "risk" as const } : {}),
                        info: [
                            "The month the business would break even if each founder were paid at least the adult minimum wage for the hours they give. Break even counts the pay as typed.",
                            ...(fair.rate !== null ? ["The adult minimum wage today: " + format(fair.rate) + " an hour."] : []),
                            ...[figureNote<Record<string, number>>("minimum-wage", country, new Date(), bands => format(Math.max(...Object.values(bands))))].filter(text => text !== ""),
                            ...(source ? [{ title: "Source", source: source.source }] : [])
                        ] as InfoPoint[]
                    }] : [])
                ]} />
                <ShareTable
                    anchor="financial-revenue-shares"
                    title="Revenue by stream"
                    info={["Each stream's revenue a month at its normal level, as a share of the whole. The largest first.", "Based on: each figure as a share of the total, as a common-size statement reads {commonSizeStatements}."]}
                    nameHeading="Revenue Stream"
                    amountHeading="A month"
                    table={shares}
                    format={format}
                />
            </>
        );
    }

    const revenue = revenueParts();
    const streamCardId = (stream: RevenueStreamValue) => "revenue-stream:" + stream.id;
    const revenueTile: SectionTile = {
        ...chapterTiles("sustainability-revenue", SECTIONS.revenue, [{
            id: "streams", title: "Revenue Streams", face: revenue.streams.face,
            body: (
                <>
                    {offerings.length === 0
                        ? revenue.streams.body
                        : (
                            <CardBoxes
                                label="Revenue Streams"
                                what="Revenue Stream"
                                autoStart={false}
                                items={shownStreams.map((entry, at): CardBox => ({
                                    id: streamCardId(entry.stream),
                                    number: at + 1,
                                    name: entry.orphan ? "Offering removed from the Foundation page" : offeringName(entry.stream),
                                    unnamed: "Revenue Stream " + (at + 1),
                                    own: true,
                                    // (Its price, how it is charged and its margin (A5): the Costs tile's Offering tiles give the full cost only.)
                                    lines: [summaryPrice(entry.stream), REVENUE_CHARGES.find(item => item.id === entry.stream.frequency)?.label ?? "", ((margin) => margin !== null && margin !== undefined ? "Margin " + Math.round(margin * 100) + "%" : "")(economics.rows.find(row => row.streamId === entry.stream.id)?.margin)].filter(Boolean),
                                    content: () => null
                                }))}
                            />
                        )}
                    {revenueWhole()}
                </>
            )
        }])[0],
        // (A dialog of its own, whatever the number of streams; the Delivery Check and the Revenue Summary are the Business Plan's, Questions 20, section 14.)
        view: true,
        holds: shownStreams.map(entry => streamCardId(entry.stream)),
        cardFor: (id: string) => {
            const at = shownStreams.findIndex(entry => streamCardId(entry.stream) === id);
            return at < 0 ? null : <div className="column-tile-content financial-page financial-stream-floating">{streamCard(shownStreams[at], at, true)}</div>;
        }
    };
    // (THE ONE CHAPTER OF FINANCIALS, THREE MASTER TILES THAT ASK (Questions 20, section 14), in the 2 x 2, its fourth place empty (layout rules section 23):
    // Cost of each Offering first, then Revenue Streams, then Funding (owner, 2026-12-13 22:16 UTC+2, "Start working on the costs and pricing"; documents plan
    // part 3: a price is set knowing its cost; replaces the order of 2026-11-12, Revenue Streams first).)
    const [costTile, ...laterTiles] = joined ? joined.get(JOINED_CHAPTER_KEY) : [];
    const chapterTilesShown = costTile ? [costTile, revenueTile, ...laterTiles] : [revenueTile];
    return (
        <div className="answer-columns business-foundation business-engagement business-capability column-tiles-page" style={{ "--answer-column-count": 1 } as CSSProperties}>
            {chapter(frameTitle, SECTION_HUES["sustainability-revenue"] ?? 0, chapterTilesShown)}
        </div>
    );

}

const noJoined = () => () => {};
const noVersion = () => 0;
