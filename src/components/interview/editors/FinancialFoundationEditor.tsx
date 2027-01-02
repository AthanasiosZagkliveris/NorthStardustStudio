import { employerPlaceOf } from "../../../framework/engine/financial/EmployerCosts.ts";
import { stockLines, unitsProduced, withSalesHeld } from "../../../framework/engine/financial/stockLine.ts";
import { giftsOf, offeringShareWeights } from "../../../framework/engine/DemandCapacity.ts";
import { peopleASession } from "../../../framework/engine/capability/activityHours.ts";
import CardBody from "../cards/CardBody.tsx";
import { randomId } from "../../../framework/engine/answers/Readers.ts";
import { labelWithCurrency } from "../../../framework/engine/financial/Currencies.ts";
import { countedCapability } from "../../../framework/engine/cards/CardCompleteness.ts";
import TextBox from "../../controls/TextBox.tsx";
import NumberCell from "../../controls/NumberCell.tsx";
import { calculatedLines, openingStockMonths } from "../../../framework/engine/financial/CalculatedLines.ts";
import { staffCardIds, staffCheck, withoutStaff } from "../../../framework/engine/financial/staffCheck.ts";
import { staffContract } from "../../../framework/engine/financial/taskbookCosts.ts";
import { contingencyFunds, launchNeedOf } from "../../../framework/engine/financial/ContingencyFunds.ts";
import { expenseNature, ownersTakeDrawings } from "../../../framework/engine/financial/FinancialForecast.ts";
import { COST_NATURE_LABELS } from "../../../framework/engine/financial/natures.ts";
import { capitalisationLimitOf, createGlobalSettings, type GlobalSettingsValue } from "../../../framework/engine/GlobalSettings.ts";
import { type CSSProperties, type ReactNode, useEffect, useLayoutEffect, useRef, useState } from "react";
import { JOINED_CHAPTER_KEY, useJoinedChapter } from "../tiles/joinedChapter.ts";
import { type LegalEntityValue, type StrategyMonthValue, asBusinessCapabilityValue, asBusinessEngagementValue, asLegalEntityValue, businessFoundationSegments, withLegalEntityFounders } from "../../../framework/engine/answers/AnswerUtils.ts";
import { assetUnitCostsOf, incomeTaxRate, openingStockInputOf, COST_FREQUENCIES, natureSplitOf, offeringEconomicsOf, sustainability, FINANCIAL_FOUNDATION_SECTIONS, FUNDING_CATEGORIES, FUNDING_SCHEDULES, FUNDING_STATUSES, FUNDING_TYPES, LOAN_METHODS, PERIOD_FREQUENCIES, planLength, asFinancialFoundationValue, consolidateCosts, createFundingSource, createMilestone, financialPosition, founderCapitalSources, fundingNeeds, fundingStanding, fundingType, isNonCash, loanSchedule, moneyFormatter, monthlyEquivalent, planMonthLabel, withPlanStart, derivedPlanStart, legalExpenseDates, costStartDates, type CostLine, type FinancialFoundationValue, asFinancialSustainabilityValue, withDemand, salesPlaceOf, monthOrdinal, parseAmount, type FundingSourceValue, type FundingInstalment, type SurvivalBudgetValue, survivalDay, whatItWouldTake, hasLoan, loanCover, matchFunding, allFunding, fundingYouCanApplyFor, loanConditions, paidPeople, tradingMonthsAt } from "../../../framework/engine/financial/FinancialModel.ts";
import { costGroups, shareText, type CostGroupShare } from "../../../framework/engine/financial/costShares.ts";
import { costSourcesFor } from "../../../framework/engine/export/ExportRenderers.ts";
import { BusinessAddButton, BusinessCard, BusinessEmpty, BusinessRemove, BusinessTicks, uniqueChoices } from "../cards/BusinessCardFields.tsx";
import { FigureTable, FigureTiles, PlanMonthField, ShareTable } from "./FinancialParts.tsx";
import CardShell from "../cards/CardShell.tsx";
import MilestoneRows, { MilestoneValues } from "../cards/MilestoneRows.tsx";
import { PlanCount, PlanPercentCell, PlanTotalRow } from "../cards/PlanParts.tsx";
import CardBoxes, { type CardBox } from "../cards/CardBoxes.tsx";
import DialogSectionBand from "../tiles/DialogSectionBand.tsx";
import SumSteps from "../cards/SumSteps.tsx";
import SectionTiles, { DialogHeading, stackedFace, type FaceRow, type SectionTile } from "../tiles/SectionTiles.tsx";
import { workHue } from "../../../framework/engine/WorkColours.ts";
import { summaryText } from "../cards/cardSummary.ts";
import InfoNote, { type InfoPoint, InfoText } from "../fields/InfoNote.tsx";
import MonthYearPicker from "../fields/MonthYearPicker.tsx";
import { isoToDisplay } from "../fields/DateCellInput.tsx";
import { PreferencesService } from "../../../services/PreferencesService.ts";
import { NUMBER_LIMITS, type NumberLimit, limitedNumberText } from "../fields/numberInput.ts";
import OneLabelColumn from "../cards/OneLabelColumn.tsx";

import OptionPicker from "../fields/OptionPicker.tsx";
import { focusCard, jumpTo, type OpenPage } from "../tiles/jumpTo.ts";
import { railId } from "../rails/railItems.ts";
import { SurvivalCard, SurvivalSection, minimumPayOf, type SurvivalOwner } from "./SurvivalBudget.tsx";
import { periodMonths } from "../../../framework/engine/financial/lists.ts";
import { toggledIn } from "../fields/toggledIn.ts";
import TextLink from "../fields/TextLink.tsx";
import { CATEGORY_INFO, FUNDING_STATUS_NOTE, LOAN_PAYMENT_HELP, LOAN_PRE_INTEREST_HELP, SECTIONS, explain } from "./financialFoundationTexts.ts";
import { SOURCES } from "../../../framework/engine/Sources.ts";
import { OfferingInfo } from "./OfferingInfo.tsx";
import { workPlaceOf } from "../../../framework/engine/legal/PlaceOfWork.ts";
import { eventRuns } from "../../../framework/engine/financial/eventSales.ts";

/** A funding source card's side labels, each with its "i" (OneLabelColumn): the card's label column is the widest of them. */
const FUNDING_LABELS = ".business-foundation-field:not(:has(textarea, > .tick-field), .financial-funding-wide, .financial-funding-wide *) > :first-child";

/* ==========================================================
   The editor
========================================================== */

interface FinancialFoundationEditorProps {
    value: unknown;
    onChange: (value: FinancialFoundationValue) => void;
    disabled?: boolean;
    showInstructions?: boolean;
    columnsDivider?: ReactNode;
    /** The frame's heading the page hands in ("2. Financial Foundation": PageGroups.ts, layout rules section 13, "A page's name in the pages rail"). */
    frameTitle?: string;
    /** Page 1's answer, for its Offerings. */
    foundation?: unknown;
    /** Page 3's answer, for the costs recorded there. */
    capability?: unknown;
    /** 1. Identity System → 3. Legal Entity. */
    legalEntity?: LegalEntityValue;
    /** Sustainability's answer: the revenue the operating need is net of. */
    sustainability?: unknown;
    /** Customer Engagement's answer: expected sales from its Sales Forecast. */
    engagement?: unknown;
    /** The organisation's currency, from the Legal Entity's country. */
    currency?: string;
    /** The Opening Date (an ISO date), kept in the Global Settings; "" until it is given. */
    openingDate?: string;
    onChangeOpeningDate?: (iso: string) => void;
    /** The Global Settings: the contingency rates, the target reserve, the capitalisation limit. */
    globalSettings?: GlobalSettingsValue;
    onOpenFoundation?: OpenPage;
    onOpenCapability?: OpenPage;
    /** 1. Identity System → 3. Legal Entity, where its expenses are. */
    onOpenLegalEntity?: OpenPage;
}

/**
 * The Business System's Financial Foundation page (see
 * AnswerType.FinancialFoundation, and FinancialModel.ts for every
 * calculation it shows).
 *
 * Two tiles, Costs and Funding (Questions 20, section 14): the Funding Need and the
 * Financial Position it works out are records in the Workbook's Financial
 * Documents (the Funding Request, the Financial Plan).
 */
export default function FinancialFoundationEditor({

    value,

    onChange,

    disabled = false,

    frameTitle = "Financial Foundation",

    foundation,

    capability: capabilityValue,

    legalEntity: legalEntityValue,

    sustainability: sustainabilityValue,

    engagement: engagementValue,

    currency = "",

    openingDate = "",

    globalSettings,

    onOpenFoundation,

    onOpenCapability,

    onOpenLegalEntity

}: FinancialFoundationEditorProps) {

    // (On Financials, one chapter: this section's tiles are handed to it, and the chapter is told once this editor has drawn; joinedChapter.ts.)
    const joined = useJoinedChapter();
    useLayoutEffect(() => {
        joined?.changed();
    });

    const stored = asFinancialFoundationValue(value);

    const legalEntity = legalEntityValue ?? asLegalEntityValue(undefined);

    const capability = withLegalEntityFounders(
        asBusinessCapabilityValue(capabilityValue),
        legalEntity.founders
    );

    /* The plan's first month is worked out, never typed: the earlier of the Opening Date's month and the earliest card's cost. */
    const derivedStart = derivedPlanStart(openingDate, [...costStartDates(capability), ...legalExpenseDates(legalEntity)], withPlanStart(stored).planStart);
    const page = withPlanStart(stored, undefined, derivedStart);
    const start = page.planStart;
    const months = planLength(page);
    // (Each Physical product's sales held to what its stock serves (D3), as the documents read them.)
    const stockInput = { capability, revenuePage: withDemand(
        asFinancialSustainabilityValue(sustainabilityValue),
        asBusinessEngagementValue(engagementValue).demand,
        foundation,
        openingDate,
        start,
        eventRuns(capability),
        salesPlaceOf(legalEntity.organisation, engagementValue, capability)
    ), planStart: start, length: months, opening: openingStockInputOf(foundation, openingDate, legalEntity.organisation), gifts: giftsOf(asBusinessEngagementValue(engagementValue).demand) };
    const revenuePage = withSalesHeld(stockInput);
    // (Each produced Offering's units produced a month: its share of the fixed costs is shared over them, Questions 20 s15.2.)
    const produced = unitsProduced(stockLines(stockInput));

    // (Kept in the answer too, so that the documents and the Sustainability page read the same month.)
    useEffect(() => {
        if (!disabled && (stored.planStart.year !== derivedStart.year || stored.planStart.month !== derivedStart.month)) {
            onChange({ ...stored, planStart: derivedStart });
        }
    });

    // (A shared cost split by hours or by revenue: what each Offering uses a month.)
    const lines = consolidateCosts(page, costSourcesFor(legalEntity, countedCapability(capability), currency, offeringShareWeights(capability.delivery, asBusinessEngagementValue(engagementValue).demand, asFinancialSustainabilityValue(sustainabilityValue).streams, (id, places) => peopleASession(capability, id, places))));

    // Whole units everywhere on this read-only page: an amount
    // someone can edit shows the string they typed, never this
    // formatter, so nobody's own pence are ever hidden by it.
    const format = moneyFormatter(currency, { wholeOnly: true });

    /* The funds (rules F1 to F6): the budget before the opening, the Startup Contingency, the cash to raise; and the Operational Contingency. */
    const settings = globalSettings ?? createGlobalSettings();
    const countedCards = countedCapability(capability);
    const natureContext = { openingDate, capitalisationLimit: capitalisationLimitOf(settings, legalEntity.organisation.country), assetUnitCosts: assetUnitCostsOf(countedCards) };
    const chosenNatures = Object.fromEntries(Object.entries(page.classified).map(([id, entry]) => [id, entry.nature || undefined]));
    const calculatedFor = (costLines: CostLine[]) => calculatedLines(
        { foundation: page, revenuePage, lines: costLines, capability: countedCards, settings, openingDate, drawings: ownersTakeDrawings(legalEntity.organisation.legalForm), country: legalEntity.organisation.country, ...employerPlaceOf(legalEntity.organisation), notTaxRegistered: legalEntity.tax.consumptionTaxStatus !== "yes", taxPlace: workPlaceOf(legalEntity.organisation), engagement: asBusinessEngagementValue(engagementValue), openingStock: openingStockInputOf(foundation, openingDate, legalEntity.organisation) },
        incomeTaxRate(page)
    );
    const calculated = calculatedFor(lines);
    const funds = contingencyFunds(lines, natureContext, settings, chosenNatures, calculated);
    // With an Opening Date, the Establishment need is the cash to raise before it.
    const launched = launchNeedOf(lines, natureContext, settings, chosenNatures, calculated);

    /* The Funding Need, calculated once: its section and every
       funding card's "Linked Funding Need" read the same list. */
    const calculatedNeeds = fundingNeeds(page, lines, legalEntity, revenuePage, format, launched?.launch, calculated);

    const offerings = uniqueChoices(
        businessFoundationSegments(foundation).flatMap(segment => segment.offerings),
        "Unnamed offering"
    );


    /* The Costs table's filters (by group, by Offering, by nature) and its order. */

    const [schedulesOpen, setSchedulesOpen] = useState<ReadonlySet<string>>(new Set());
    // (A funding payment's percent while it is typed: its amount is the figure kept, the percent shown from it.)
    const [percentDraft, setPercentDraft] = useState<{ id: string; text: string } | null>(null);

    /* Writes go to what is STORED, so an unchosen plan start stays unchosen. */
    function update(patch: Partial<FinancialFoundationValue>) {
        onChange({ ...stored, ...patch });
    }
    /* (What is stored as this render sees it, for the funding tiles' add and clean-up.) */
    const live = useRef(stored);
    live.current = stored;
    /** A funding source still as it was made: nothing written in it (its tile's Add leaves none behind). */
    const fundingBlank = (source: FundingSourceValue | undefined) => !!source && JSON.stringify({ ...source, id: "" }) === JSON.stringify({ ...createFundingSource(source.category), id: "" });

    /* ---------- Small controls ---------- */

    /* (True while a funding source's card is drawn: its dropdowns hug their longest option.) */
    let pickersAlone = false;
    function picker(
        label: string,
        ariaLabel: string,
        options: readonly { id: string; label: string }[],
        current: string,
        onNext: (next: string) => void,
        placeholder: string,
        info?: InfoPoint[],
        /** The list in groups: a heading before the option it is keyed by (a funding type's family, never in brackets; owner, 2026-11-20 18:35 UTC+2). */
        headings?: Readonly<Record<string, string>>
    ) {
        return (
            <CardBody parts={[{ field: label, info: info, by: "business", control: <>
                <OptionPicker
                    label={ariaLabel}
                    placeholder={placeholder}
                    hug={pickersAlone}
                    headings={headings}
                    options={options.map(option => option.label)}
                    disabled={disabled}
                    value={options.find(option => option.id === current)?.label ?? ""}
                    onChange={(next) => onNext(options.find(option => option.label === next)?.id ?? "")}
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
        /** A number box: what it accepts. */
        limits?: NumberLimit
    ) {
        return (
            <CardBody parts={[{ field: label, info: info, by: "business", control: <>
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

    function monthField(
        label: string,
        current: StrategyMonthValue,
        onNext: (next: StrategyMonthValue) => void,
        info?: InfoPoint[]
    ) {
        return (
            <PlanMonthField
                label={label}
                value={current}
                planStart={start}
                disabled={disabled}
                onChange={onNext}
                info={info}
            />
        );
    }

    const amountPlaceholder = "Amount";

    /* ---------- The four sections ---------- */

    /* ---------- 1. Costs ---------- */

    /** One part of a cost: where it stands in the Costs table, what it comes to, and what kind of cost it is. */
    interface CostRow { key: string; line: CostLine; bucket: "launch" | "running" | "sale" | "later"; amount: number; text: string; when: string; nature: string }


    function costRows(): { rows: CostRow[]; uncounted: CostLine[] } {
        const rows: CostRow[] = [];
        const uncounted: CostLine[] = [];
        const frequencyLabel = (line: CostLine) => COST_FREQUENCIES.find(entry => entry.id === line.frequency)?.label ?? line.frequency;
        for (const line of lines) {
            if (!line.counted || line.amount === null) {
                uncounted.push(line);
                continue;
            }
            const split = natureSplitOf(line, natureContext, chosenNatures[line.id] ?? "");
            if (split.before) {
                rows.push({ key: line.id + ":launch", line, bucket: "launch", amount: split.before.amount, text: format(split.before.amount), when: line.startDate ? line.startDate : "Before the opening", nature: split.before.nature });
            }
            if (split.after) {
                const nature = split.after;
                if (nature === "cogs" || line.behaviour === "variable") {
                    const percent = line.frequency === "usage-based";
                    rows.push({ key: line.id + ":sale", line, bucket: "sale", amount: line.amount, text: percent ? line.amountText + "% of revenue" : format(line.variablePerUnit ?? line.amount) + " " + frequencyLabel(line).toLowerCase(), when: percent ? "With revenue" : frequencyLabel(line), nature });
                } else if (line.frequency === "one-time" || line.frequency === "per-project" || nature === "capex" || nature === "startup" || nature === "pre-operating" || nature === "inventory") {
                    rows.push({ key: line.id + ":later", line, bucket: "later", amount: line.amount, text: format(line.amount), when: line.startDate ? line.startDate : frequencyLabel(line), nature });
                } else {
                    const monthly = monthlyEquivalent(line.amount, line.frequency);
                    rows.push({ key: line.id + ":running", line, bucket: "running", amount: monthly, text: format(monthly) + " / month", when: frequencyLabel(line), nature });
                }
            }
        }
        return { rows, uncounted };
    }

    /*
        THE MONEY CHECK (Questions 19 s4.31; plan "Staff cards", PR 4 S8): each Staff card's full cost a month, and break even and the lowest cash with the
        Staff cards and without them, month by month; when they move break even later or take the cash below zero, what lowers their cost.
    */
    function staffMoneyCheck(): ReactNode {
        if (staffCardIds(lines).size === 0) {
            return null;
        }
        const outlook = sustainability(revenuePage, page, lines, legalEntity, format, calculated);
        const rest = withoutStaff(lines);
        const check = staffCheck(lines, calculated, page.planStart, planLength(page), outlook, sustainability(revenuePage, page, rest, legalEntity, format, calculatedFor(rest)));
        if (!check) {
            return null;
        }
        const monthText = (month: number | null) => month === null ? "not in the plan" : planMonthLabel(page.planStart, month);
        const country = legalEntity.organisation.country;
        const planDay = page.planStart.year + "-" + String(page.planStart.month).padStart(2, "0") + "-01";
        const casual = country === "AU" && check.cards.some(card => staffContract(countedCards, card.id, country, new Set(), planDay).contract === "irregular");
        const line = lines.find(entry => entry.id === check.cards[0].id);
        return (
            <div className="financial-total" data-anchor="financial-staff-check">
                <strong>
                    <InfoText text="Staff cards">
                        <InfoNote
                            label="Staff cards"
                            points={[
                                "Each Staff card's full cost a month: its pay with its extra hours and overtime, and the employer's own costs on it, averaged over the months it is paid.",
                                "Break even and the cash read each card's full cost month by month, from its Start date. Without them is the same plan with no Staff card.",
                                "Open a card to change its Start date, Working Hours or pay where it was recorded."
                            ]}
                            fullList
                        />
                    </InfoText>
                </strong>
                <ul className="financial-list">
                    {check.cards.map(card => {
                        const source = lines.find(entry => entry.id === card.id) ?? line;
                        const open = source ? openCostSource(source) : null;
                        return (
                            <li key={card.id}>
                                {open ? <TextLink type="button" className="business-engagement-link" onClick={open}>{card.name}</TextLink> : card.name}
                                {": " + format(card.pay + card.employer) + " a month in full (pay " + format(card.pay) + ", employer's costs " + format(card.employer) + "), from " + planMonthLabel(page.planStart, card.from)}
                            </li>
                        );
                    })}
                    <li>{"Break even: " + monthText(check.breakEven) + " with the Staff cards, " + monthText(check.breakEvenWithout) + " without them"}</li>
                    {check.lowest && <li>{"Lowest cash: " + planMonthLabel(page.planStart, check.lowest.month) + ", " + format(check.lowest.balance)}</li>}
                </ul>
                {check.short && (
                    <p className="financial-muted financial-inline-note" role="note">
                        {"A later Start date or fewer Working Hours lowers a Staff card's cost. More sales or funding covers it." +
                            (casual ? " A part-time Permanent contract carries no 25% casual loading." : "")}
                    </p>
                )}
            </div>
        );
    }

    /** Each Offering's sale against its costs (Questions 20, 15.2): the outlook break even reads, the founders' delivery hours available, and the hours one sale takes. */
    function offeringEconomicsHere() {
        return offeringEconomicsOf(sustainability(revenuePage, page, lines, legalEntity, format, calculated), lines, produced, capability);
    }

    /** A produced Offering's share of the fixed costs, in words (Questions 20 s15.2): the fixed costs it carries a month over its units produced a month. */
    function producedShare(row: ReturnType<typeof offeringEconomicsHere>["rows"][number]): string {
        const units = (row.produced ?? 0).toLocaleString("en-GB", { maximumFractionDigits: 2 });
        return "Its share: the fixed costs it carries, " + format(Math.round((row.carried ?? 0) + row.ownMonthly)) + " a month, over its " + units + " units produced a month.";
    }

    /** A session's share of the fixed costs, one class first (Questions 20 s15.2): the fixed costs it carries over its classes, then a class over its places. */
    function sessionShare(row: ReturnType<typeof offeringEconomicsHere>["rows"][number]): string {
        const monthly = (row.carried ?? 0) + row.ownMonthly;
        const places = peopleASession(capability, row.offeringId, row.sales);
        const classes = places > 0 ? row.sales / places : 0;
        if (classes <= 0) {
            return "Its share: the fixed costs it carries, " + format(Math.round(monthly)) + " a month, over its " + row.sales.toLocaleString("en-GB", { maximumFractionDigits: 2 }) + " sales a month.";
        }
        return "Its share: the fixed costs it carries, " + format(Math.round(monthly)) + " a month, over " + classes.toLocaleString("en-GB", { maximumFractionDigits: 2 }) + " classes a month: " +
            format(Math.round(monthly / classes)) + " a class, over its " + places.toLocaleString("en-GB", { maximumFractionDigits: 2 }) + " places.";
    }

    /** The id of an Offering's tile in Cost of each Offering (its Revenue Stream's). */
    function offeringCostId(streamId: string): string {
        return "offering-cost:" + streamId;
    }

    /** ONE OFFERING'S COST, floating from its tile (owner, 2026-11-22 18:58 UTC+2): the figures of one sale, read, never typed (Questions 20, 15.2). */
    function offeringCostCard(id: string): ReactNode {
        const economics = offeringEconomicsHere();
        const at = economics.rows.findIndex(entry => offeringCostId(entry.streamId) === id);
        const row = economics.rows[at];
        if (!row) {
            return null;
        }
        return (
            <div className="column-tile-content financial-page financial-funding-floating">
                <BusinessCard
                    className="financial-funding-card"
                    kind="Offering"
                    anchor={id}
                    number={at + 1}
                    name={offerings.find(entry => entry.id === row.offeringId)?.label ?? "Unnamed Offering"}
                    nameInfo={<OfferingInfo name={offerings.find(entry => entry.id === row.offeringId)?.label ?? "Unnamed Offering"} offering={businessFoundationSegments(foundation).flatMap(segment => segment.offerings).find(entry => entry.id === row.offeringId)} />}
                    open
                    disabled={disabled}
                >
                    {/* (WHAT ONE SALE COSTS, AND ONLY THAT (A5, owner's yes 2026-12-15 10:03 UTC: a dialog carries the whole, a floated card one item, each figure in its
                        subject's place): its own costs, then its share of the running costs, one step a line, and the full cost as the one result (Interface 9 s5;
                        Design 2 s16). The price and what is left of it stand on its Revenue Stream's Economics, never here as well.) */}
                    <CardBody parts={[{ shared: (() => {
                        const whole = (amount: number) => Math.round(amount);
                        const direct = whole(row.direct);
                        const running = whole(row.runningOfOne);
                        return (
                            <SumSteps
                                caption="One sale costs"
                                start={{ words: "Its variable costs", value: format(direct), info: ["The costs that follow each sale: materials, per-order and per-project costs, and the fees of the channels it sells through, as the break even counts them."] as InfoPoint[] }}
                                steps={running > 0 ? [{
                                    words: "Add its share of the fixed costs",
                                    value: format(running),
                                    info: [
                                        row.sharedBy === "produced" && row.produced !== undefined
                                            ? producedShare(row)
                                            : row.sharedBy === "hours" && row.hours !== null && row.carried !== undefined
                                            ? sessionShare(row)
                                            : row.sharedBy === "hours" && row.hours !== null
                                            ? "Its share: " + row.hours.toLocaleString("en-GB", { maximumFractionDigits: 2 }) + " delivery hours a sale at the rate of Running costs shared" + (row.ownMonthly > 0.005 ? ", and its own " + format(row.ownMonthly) + " a month over its sales." : ".")
                                            : "Its share by its revenue: no delivery hours a sale are given for it on Capacity & Delivery" + (row.ownMonthly > 0.005 ? ", and its own " + format(row.ownMonthly) + " a month over its sales." : "."),
                                        // (A6: the rate it is shared at, one link away in the same dialog.)
                                        { title: "Running costs shared", text: "(Cost of each Offering)", onOpen: () => jumpTo(["financial-offering-rate"]) },
                                        "How they are shared changes each Offering's cost, never the total profit."
                                    ] as InfoPoint[]
                                }] : []}
                                result={{ words: "Full cost of one sale", value: format(direct + running) }}
                                note={row.price === null ? "Not priced yet: give its price on Revenue Streams." : undefined}
                            />
                        );
                    })()
                    }]} />
                </BusinessCard>
            </div>
        );
    }

    /**
     * Opens where a cost was recorded, at its card (Design 2 s10, "Every internal link opens the exact card"): its page first -- the Legal Entity's on Identity, the
     * rest on Infrastructure & Capability --, then the card its source path names, floated as a press on its box floats it (focusCard); none where no link is given.
     */
    function openCostSource(line: CostLine): (() => void) | null {
        const open = line.origin === "legal-entity" || line.sourcePath.includes("legal-entity-founders") ? onOpenLegalEntity : line.origin === "own" ? undefined : onOpenCapability;
        // (A Registrations & Compliance fee opens its card at the Price.)
        const field = line.origin === "legal-entity" && line.sourcePath.includes("legal-entity-registrations") ? "price" : undefined;
        return open && line.sourcePath.length > 0 ? () => { open(); focusCard(line.sourcePath, field); } : null;
    }

    /**
     * A TABLE OF COSTS BY GROUP (Questions 20, s1): each group a row with its fold arrow (the label arrow, as the Activities' rows), its total and its share; opened,
     * its own costs under it, each with its share of the same total; then the Total at 100%. Nothing to show: nothing drawn.
     */
    function costGroupTable(kind: "launch" | "running", title: string, amountHeading: string, table: { groups: CostGroupShare[]; total: number }, info: InfoPoint[]) {
        return <ShareTable anchor={"financial-" + kind + "-groups"} title={title} info={info} nameHeading="Cost" amountHeading={amountHeading} table={table} format={format} />;
    }

    /** The month the business's cash stops falling: the last month of the running costs' need (its span "Apr 2025 – Jan 2026" ends there); "" when revenue covers the costs from the start. */
    function cashBreakEvenUntil(): string {
        const operating = position.needs.find(need => need.id === "initial-operating");
        const when = operating && operating.amount > 0.005 ? operating.when : "";
        return when.split(" \u2013 ").pop() ?? "";
    }

    /**
     * WHAT TO DO WHEN THE CASH RUNS OUT (owner, 2026-12-14 07:59 UTC+2; Questions 20 s1, "Cash runs out"): where the money recorded falls short of the cash to break even,
     * up to three notes, never blocking: the amount still to find and where it is recorded; the smallest single change that would hold the cash at zero or above
     * (whatItWouldTake, each lever on its own); the largest launch cost besides the founders' pay (not bought from anyone), spent later or for less, where it is at least a tenth of the shortfall (a £279 fee is no lever on £14,183).
     */
    function cashLevers(largestLaunch: { name: string; amount: number } | undefined) {
        if (position.gap <= 0.005) {
            return null;
        }
        const take = whatItWouldTake(revenuePage, page, lines, legalEntity, format, calculated);
        const levers = take.holds ? [] : [
            ...(take.prices !== null ? ["prices up " + take.prices + "%"] : []),
            ...(take.sales !== null ? ["sales up " + take.sales + "%"] : []),
            ...(take.costs !== null ? ["costs down " + take.costs + "%"] : []),
            ...(take.earlier !== null && take.earlier > 0 ? ["the first sales " + take.earlier + (take.earlier === 1 ? " month" : " months") + " earlier"] : [])
        ];
        const notes = [
            // (The shortfall itself is the Cash to break even tile's line; the note says what to do, not the figure again: Design 2 s16, "Reading for everyone", item 2.)
            take.holds && take.sought > 0.005
                ? "The funding you are seeking covers what is not covered yet, once it is confirmed."
                // (A loan sought leaves the cash short once its own repayments are counted: the amount not covered is then too little to ask for. Owner's go
                // 2026-12-28, "Correct the financial cards", the wording: the Funding Request's "Still short after repayments" says the same figure.)
                : take.sought > 0.005
                    ? "With the funding you are seeking, the cash still falls short from " + take.shortBy + ", " + format(take.shortfall) + " at the lowest, its repayments counted. Ask for more, or on longer terms."
                    : "Ask for at least the amount not covered yet, and record it below.",
            ...(levers.length > 0 ? ["Or any one of these keeps the cash above zero: " + levers.join(", ") + "."] : []),
            // (ONE COMBINED CHANGE (the funding doc, section 6): where no single change is enough, the same step on prices, sales and costs together.)
            ...(levers.length === 0 && take.together !== null ? ["No single change is enough. Together these keep the cash above zero: prices up " + take.together + "%, sales up " + take.together + "% and costs down " + take.together + "%."] : []),
            ...(largestLaunch && largestLaunch.amount >= position.gap * 0.1 ? ["The largest launch cost is " + largestLaunch.name + ", " + format(largestLaunch.amount) + ": spending less on it, or later, lowers the cash needed."] : [])
        ];
        return notes.map(note => <p key={note} className="financial-muted financial-inline-note" role="note">{note}</p>);
    }

    function costsSection() {

        const setting = (text: string, empty = "not set") => text.trim() !== "" ? text.trim() : empty;
        const { rows, uncounted } = costRows();

        // (WHAT THE MONEY IS FOR (owner, 2026-12-14 10:17 UTC+2: "is the grouping the proper one according to your research?"): a launch cost by its nature, as
        // the Launch budget counts it (Startup Expense, Pre-Operating Expense, CapEx); a running cost by its expense line, the same lines the profit and loss
        // lists (expenseNature: HMRC's SA103F headings, boxes 17 to 30; owner, 2026-12-15), so the dialog and the documents name every group alike. Not where the cost was recorded.)
        const groupOf = (row: CostRow) => row.bucket === "launch"
            ? COST_NATURE_LABELS[row.nature as keyof typeof COST_NATURE_LABELS] ?? "Other expenses"
            : expenseNature(row.line);
        const grouped = (bucket: CostRow["bucket"]) => costGroups(rows.filter(row => row.bucket === bucket && row.nature !== "inventory" && row.nature !== "deposit").map(row => ({ name: row.line.name.trim() || "A cost", group: groupOf(row), amount: row.amount })));
        const launchGroups = grouped("launch");
        const runningGroups = grouped("running");
        // (THE LARGEST EXPENSES (owner, 2026-12-13 22:35 and 22:55 UTC+2: "point out the highest expenses so the founder can look for cheaper alternatives"): the three
        // largest running costs besides the founders' pay, which is not bought from anyone; each opens where it was recorded.)
        const founderPay = (row: CostRow) => row.line.sourcePath.includes("resource-group-founders") || row.line.id.startsWith("owner-pay-");
        const largest = rows.filter(row => row.bucket === "running" && row.amount > 0.005 && !founderPay(row))
            .sort((a, b) => b.amount - a.amount).slice(0, 3);
        const largestBought = rows.filter(row => row.bucket === "launch" && row.nature === "capex" && row.amount > 0.005)
            .sort((a, b) => b.amount - a.amount)[0];
        const stockMonths = openingStockMonths(calculated.inventory);

        // THE COST OF EACH OFFERING (Questions 20, 15.2; owner, 2026-11-21 00:56 UTC+2: "I do not want the cost to present the same information with the inventory. It
        // would have been better to define the costs of each offering"): a row for each Offering sold, its direct cost, its share of the running costs and its full cost
        // against its price; the full list of costs is the Inventory's and the Financial Plan's (Costs in Full).
        const economics = offeringEconomicsHere();
        const nameOfStream = (offeringId: string) => offerings.find(entry => entry.id === offeringId)?.label ?? "Unnamed Offering";

        return (
            <div className="financial-section-body">

                {planNotesOf()}

                <p className="financial-lead">
                    A summary of the costs recorded on the Legal Entity, the Founders and Infrastructure & Capability. Nothing is typed here: a cost is
                    changed where it was recorded.
                </p>

                {/* THE THREE TOTALS: what launching takes, what a month costs, what each sale costs. */}
                <FigureTiles tiles={[
                    // (THE LAUNCH BUDGET, the Total Pre-operational Budget: one figure, said once (Design 2 s16, "Reading for everyone", item 2; it stood again as a line
                    // under the tables). Its parts in its "i"; what it leaves out, and the cash to raise with the contingency, its lines.)
                    {
                        label: "Launch budget",
                        value: format(funds.schedule.total),
                        anchor: "financial-pre-operational-budget",
                        ...(openingDate !== "" && (funds.schedule.openingInventory > 0 || funds.schedule.deposits > 0 || funds.schedule.paidAhead > 0.005 || funds.cashToRaise > 0) ? { detail: [
                            ...(funds.schedule.openingInventory > 0 ? ["Opening stock " + format(funds.schedule.openingInventory) + " is apart"] : []),
                            // (A deposit is returned later: an asset, never a launch expense; the opening stock plan, X1.)
                            ...(funds.schedule.deposits > 0 ? ["Deposits " + format(funds.schedule.deposits) + " are apart"] : []),
                            ...(funds.schedule.paidAhead > 0.005 ? ["Prepaid expenses " + format(funds.schedule.paidAhead) + " are apart"] : []),
                            ...(funds.cashToRaise > 0 ? [format(funds.cashToRaise) + " to raise before the opening, with the contingency"] : [])
                        ] } : {}),
                        info: [
                            "What is spent before the opening, the Total Pre-operational Budget. Opening stock and deposits are apart: a deposit is returned later.",
                            "- Capital expenditure, the assets: " + format(funds.schedule.capex) + ".",
                            "- Startup expenses: " + format(funds.schedule.startup) + ".",
                            "- Pre-operating expenses: " + format(funds.schedule.preOperating) + ".",
                            "Capital expenditure is an asset, depreciated. Startup and pre-operating expenses are expensed."
                        ]
                    },
                    {
                        label: "Running costs a month",
                        value: format(funds.monthlyOpEx),
                        info: ["The fixed costs of a month of operation, from the opening (OpEx). They set the cash buffer: the launch budget plus months of running costs."]
                    },
                ]} />

                {/* THE COSTS BY GROUP (owner, 2026-12-13 22:16 UTC+2: "a table with % of total costs"; 23:29 UTC+2: grouped as Brixx groups them, a group drilled to
                    its lines, each line a % of the total; Questions 20, s1): what launching takes, then what a month costs, each by the group where it was recorded,
                    the largest first, so the founder sees which few costs to work on. */}
                {costGroupTable("launch", "Launch costs by group", "Amount", launchGroups, [
                    "What is spent before the opening, by its nature: Startup Expense (one-time, written off), Pre-Operating Expense (time-dependent before the opening, written off) and CapEx (assets kept, depreciated). The largest first. Open a group to see its costs. Each share is of the whole launch budget. Opening stock is apart.",
                    "Based on: each cost as a share of the whole, as a common-size statement reads {commonSizeStatements}."
                ])}
                {costGroupTable("running", "Running costs by group", "A month", runningGroups, [
                    "Each running cost a month, under the heading HMRC's self-employment tax return gives it (boxes 17 to 30), the same headings the profit and loss uses. The largest first. Open a group to see its costs. Each share is of all the running costs a month.",
                    "Loan interest and depreciation are not running costs here: the profit and loss counts them on their own lines.",
                    "The few largest are where a change of supplier, hours or plan saves most.",
                    { title: "Source", source: SOURCES.hmrcSa103fNotes }
                ])}
                {/* (THE LARGEST EXPENSES as a list, one cost a line: Design 2 s16, "Reading for everyone", item 3; they ran on one line joined by "·".) */}
                {largest.length > 0 && runningGroups.total > 0.005 && (
                    <div className="financial-total" data-anchor="financial-largest-expenses">
                        <strong>
                            <InfoText text="Largest expenses">
                                <InfoNote
                                    label="Largest expenses"
                                    points={[
                                        "The " + (largest.length === 1 ? "largest running cost" : largest.length + " largest running costs") + " besides the founders' pay: " + shareText(largest.reduce((sum, row) => sum + row.amount, 0) / runningGroups.total) + " of the running costs a month.",
                                        "Look for cheaper options here first: another supplier, plan or quantity. A saving on these lowers the full cost of every Offering the most.",
                                        "Open one to change it where it was recorded."
                                    ]}
                                    fullList
                                />
                            </InfoText>
                        </strong>
                        <ul className="financial-list">
                            {largest.map(row => (
                                <li key={row.key}>
                                    {openCostSource(row.line)
                                        ? <TextLink type="button" className="business-engagement-link" onClick={openCostSource(row.line)!}>{row.line.name.trim() || "A cost"}</TextLink>
                                        : (row.line.name.trim() || "A cost")}
                                    {": " + format(row.amount) + " a month"}
                                </li>
                            ))}
                        </ul>
                    </div>
                )}

                {staffMoneyCheck()}

                {/* ENOUGH, WITHOUT FINANCIAL RISK (owner, 2026-12-14 07:40 UTC+2, point 4; Questions 20 s1, "Less risk while sales are unproven"): the largest asset bought
                    outright, and how long the opening stock lasts at the expected sales, each one note, never blocking. */}
                {largestBought && (
                    <p className="financial-muted financial-inline-note" role="note">
                        {(largestBought.line.name.trim() || "An asset") + ", " + format(largestBought.amount) + ", is bought outright. Renting, leasing or paying per use until the sales are proven lowers the first payments and the fixed costs."}
                    </p>
                )}
                {funds.schedule.openingInventory > 0.005 && (
                    <p className="financial-muted financial-inline-note" role="note">
                        {"Opening stock, " + format(funds.schedule.openingInventory) + ", " + (stockMonths === null ? "is not used up within the plan at the expected sales" : "lasts about " + stockMonths + (stockMonths === 1 ? " month" : " months") + " of the expected sales") + ". Buying it closer to when it is needed keeps the cash free."}
                    </p>
                )}

                {/* THE OFFERINGS' COSTS, a titled section of the Costs dialog (owner, 2026-12-13 23:29 UTC+2: rename the tile "Costs" and give the Offerings' costs
                    a section band; DialogSectionBand, the Themes' pattern): the running-cost rate, then a tile for each Offering sold. */}
                <DialogSectionBand title="Cost of each Offering" tiles>
                    {/* How the running costs are shared: what serves one Offering alone is its own; the rest at a rate for each of the founders' delivery hours available. */}
                    {economics.rows.length > 0 && (
                        <p className="financial-total" data-anchor="financial-offering-rate">
                            <strong>
                                <InfoText text="Running costs shared">
                                    <InfoNote
                                        label="Running costs shared"
                                        points={[
                                            "The fixed costs a month, " + format(economics.running) + ", as Break Even counts them: the running costs, the equipment's wear and the loan interest. " + format(economics.own) + " serve one Offering alone and are its own. The other " + format(economics.shared) + " are shared.",
                                            economics.rate !== null
                                                ? "Shared at " + format(economics.rate) + " for each of the " + Math.round(economics.hoursAvailable ?? 0) + " delivery hours the founders and staff have a month: each Offering carries the hours one sale takes. Hours left over are capacity still free."
                                                : "Shared by each Offering's revenue: give the founders' and staff's delivery hours on Infrastructure & Capability to share them by the time each sale takes.",
                                            "How they are shared changes each Offering's cost, never the total profit.",
                                            "Based on: time-driven activity-based costing {gilbertTimeDrivenAbc}. Each cost as a share of the total {commonSizeStatements}."
                                        ]}
                                        fullList
                                    />
                                </InfoText>
                            </strong>
                            {economics.rate !== null ? ": " + format(economics.rate) + " a delivery hour" : ": by revenue"}
                        </p>
                    )}

                    {/* A TILE FOR EACH OFFERING SOLD (Questions 20, 15.2; owner, 2026-11-22 18:58 UTC+2: "For the Offerings Costs make a tile for each offering with its cost"):
                        its number and name, its full cost of one sale, its price and margin, as Revenue Streams' tiles are; pressed, its card floats with the figures of one sale
                        (offeringCostCard, the master tile's cardFor). */}
                    <div className="financial-offering-costs" data-anchor="financial-offering-costs">
                        {economics.rows.length > 0 && (
                            <CardBoxes
                                label="Cost of each Offering"
                                what="Offering"
                                autoStart={false}
                                items={economics.rows.map((row, at): CardBox => ({
                                    id: offeringCostId(row.streamId),
                                    number: at + 1,
                                    name: nameOfStream(row.offeringId),
                                    unnamed: "Offering " + (at + 1),
                                    own: true,
                                    // (Its cost only (A5): the price and margin are its Revenue Stream's tile's.)
                                    lines: ["Full cost " + format(row.full)],
                                    content: () => null
                                }))}
                            />
                        )}
                        {economics.rows.length === 0 && (
                            <p className="financial-muted">No Revenue Stream yet: each Offering's cost shows once it is sold on Revenue Streams.</p>
                        )}
                    </div>
                </DialogSectionBand>

                {/* The costs not counted yet, each with where it was recorded. */}
                {uncounted.length > 0 && (
                <table className="financial-costs-ledger">
                        <tbody data-anchor="cost-bucket-uncounted">
                            <tr className="financial-cost-bucket">
                                <th scope="rowgroup" colSpan={2}>
                                    <InfoText text={"Not counted yet (" + uncounted.length + ")"}>
                                        <InfoNote label="Not counted yet" points={["A cost with no price, or in another currency than the organisation's, or on a card that lacks a detail, is listed here and left out of every total until it is complete."]} />
                                    </InfoText>
                                </th>
                            </tr>
                            {uncounted.map(line => (
                                <tr key={line.id}>
                                    <th scope="row">
                                        <span>{line.name || "Unnamed cost"}</span>
                                        <span className="financial-muted financial-ledger-source">{line.sourceLabel}</span>
                                    </th>
                                    <td className="financial-ledger-amount">{line.amountText !== "" ? line.amountText + (line.currency !== "" && line.currency !== currency ? " " + line.currency : "") : "no price"}</td>
                                </tr>
                            ))}
                        </tbody>
                </table>
                )}

                {/* What the Global Settings say that shapes these figures: a list, one setting a line, the date in the reader's format and the limit in money
                    (Design 2 s16, "Reading for everyone", item 3; they ran on one line joined by "·", the date as 2025-04-01 and the limit as a bare 500). */}
                <div className="financial-muted financial-cost-note">
                    From Settings:
                    <ul className="financial-list">
                        <li>{"Opening Date: " + (openingDate.trim() ? isoToDisplay(openingDate.trim(), PreferencesService.getDateFormat()) : "not set")}</li>
                        <li>{"Capitalisation limit: " + ((limit => limit === null ? setting(settings.capitalisationLimit) : format(limit))(capitalisationLimitOf(settings, legalEntity.organisation.country)))}</li>
                        <li>{"Startup contingency: " + setting(settings.startupContingencyRate) + (settings.startupContingencyRate.trim() ? "%" : "")}</li>
                        <li>{"Operational contingency: " + setting(settings.operationalContingencyRate) + (settings.operationalContingencyRate.trim() ? "%" : "")}</li>
                        <li>{"Target reserve: " + setting(settings.targetReserveMonths) + (settings.targetReserveMonths.trim() ? " months" : "")}</li>
                    </ul>
                </div>

                {/* While there is no Opening Date, where it is given (the funds it opens are in the Workbook's Funding Request: Questions 20, section 14). */}
                {openingDate === "" && (
                    <p className="financial-muted">Give the Opening Date, on the Organization tile (Identity System), to see the cash to raise before the opening and the contingency funds in the Workbook's Funding Request.</p>
                )}

            </div>
        );

    }

    /* ---------- 3. Capital & Funding ---------- */

    function changeSource(id: string, patch: Partial<FundingSourceValue>) {
        update({ funding: stored.funding.map(source => source.id === id ? { ...source, ...patch } : source) });
    }

    function standingLine(source: FundingSourceValue) {
        const standing = fundingStanding(source, start);
        if (standing.total <= 0) {
            return null;
        }
        if (isNonCash(source)) {
            return (
                <p className="financial-standing">
                    In-kind, worth {format(standing.total)}: recorded, but not counted as cash.
                </p>
            );
        }
        // Each figure on a line of its own (Design 2 s16, "Reading for everyone", item 3): a list of figures is never one line joined by "·".
        const parts = [
            "Received: " + format(standing.received),
            standing.confirmedFuture > 0 ? "Confirmed future: " + format(standing.confirmedFuture) : "",
            standing.pending > 0 ? "Pending: " + format(standing.pending) : ""
        ].filter(Boolean);
        return parts.length === 1
            ? <p className="financial-standing">{parts[0]}</p>
            : <ul className="financial-list financial-standing">{parts.map(part => <li key={part}>{part}</li>)}</ul>;
    }

    function scheduleFields(source: FundingSourceValue, what: string) {

        const schedule = source.schedule;
        const setSchedule = (patch: Partial<FundingSourceValue["schedule"]>) =>
            changeSource(source.id, { schedule: { ...schedule, ...patch } });
        // (The source's amount: what the percents are of. Without it the amounts are typed and the percents wait.)
        const total = parseAmount(source.amount);
        const percentOf = (amount: string) => {
            const value = parseAmount(amount);
            return total === null || total <= 0 || value === null ? "" : String(Math.round(value / total * 10000) / 100);
        };
        const amountOf = (percent: string) => {
            const value = parseAmount(percent);
            return total === null || value === null ? "" : String(Math.round(total * value) / 100);
        };
        const rows = schedule.kind === "instalments" ? schedule.instalments : schedule.kind === "milestone" ? schedule.milestones : [];
        const sum = total === null || total <= 0 ? 0 : Math.round(rows.reduce((all, row) => all + (parseAmount(row.amount) ?? 0), 0) / total * 10000) / 100;

        // INSTALMENTS, as the Payment Plan's (Design 2 s11, "The payment plan"): the number makes that many equal rows, the first in the first month chosen (else the
        // plan's first), the last in the last chosen (else a month apart each); the months between follow the first and the last, evenly.
        const between = (first: StrategyMonthValue, last: StrategyMonthValue, count: number): StrategyMonthValue[] => {
            const from = monthOrdinal(first);
            const to = monthOrdinal(last);
            return Array.from({ length: count }, (_, at) => {
                if (from === null) {
                    return { month: "", year: "" };
                }
                const ordinal = to === null || to < from ? from + at : count === 1 ? from : from + Math.round((to - from) * at / (count - 1));
                return { month: String(ordinal % 12 + 1).padStart(2, "0"), year: String(Math.floor(ordinal / 12)) };
            });
        };
        const setCount = (count: string) => {
            const n = Number(count);
            if (count === schedule.count) {
                return;
            }
            if (!(n >= 1)) {
                setSchedule({ count: "", instalments: [] });
                return;
            }
            const first = monthOrdinal(schedule.instalments[0]?.month ?? { month: "", year: "" }) !== null ? schedule.instalments[0].month : start;
            const last = schedule.instalments.length > 1 ? schedule.instalments[schedule.instalments.length - 1].month : { month: "", year: "" };
            const months = between(first, last, n);
            const each = total === null ? null : Math.floor(total / n * 100) / 100;
            setSchedule({
                count,
                instalments: months.map((month, at) => ({
                    id: randomId("instalment"),
                    amount: each === null || total === null ? "" : String(at === n - 1 ? Math.round((total - each * (n - 1)) * 100) / 100 : each),
                    month
                }))
            });
        };
        const setInstalment = (id: string, patch: Partial<FundingInstalment>) => {
            const next = schedule.instalments.map(row => row.id === id ? { ...row, ...patch } : row);
            if (patch.month && next.length > 2) {
                // (The months between follow the first and the last.)
                const months = between(next[0].month, next[next.length - 1].month, next.length);
                setSchedule({ instalments: next.map((row, at) => ({ ...row, month: months[at] })) });
            } else {
                setSchedule({ instalments: next });
            }
        };
        const setMilestone = (id: string, patch: Partial<FundingSourceValue["schedule"]["milestones"][number]>) =>
            setSchedule({ milestones: schedule.milestones.map(row => row.id === id ? { ...row, ...patch } : row) });

        // A payment on the plan's columns: its amount, its percent (one figure with the amount: typing either sets the other) and its month.
        const valueCells = (row: { id: string; amount: string; month: StrategyMonthValue }, label: string, onAmount: (amount: string) => void,
            onMonth: (month: StrategyMonthValue) => void, monthDisabled = false) => {
            const draft = percentDraft?.id === row.id ? percentDraft.text : null;
            return (
                <>
                    <NumberCell
                        limits={NUMBER_LIMITS.money}
                        className="business-capability-plan-amount"
                        aria-label={label + " amount"}
                        placeholder={amountPlaceholder}
                        disabled={disabled}
                        value={row.amount}
                        onChange={(event) => onAmount(limitedNumberText(event.target.value, row.amount, NUMBER_LIMITS.money))}
                    />
                    <PlanPercentCell
                        label={label}
                        value={draft ?? percentOf(row.amount)}
                        disabled={disabled || total === null || total <= 0}
                        onPercent={(percent) => {
                            setPercentDraft({ id: row.id, text: percent });
                            onAmount(amountOf(percent));
                        }}
                        onBlur={() => setPercentDraft(null)}
                    />
                    <MonthYearPicker
                        hideLabel
                        label={label + " month"}
                        value={row.month}
                        disabled={disabled || monthDisabled}
                        firstYear={Number(start.year)}
                        isAllowed={() => true}
                        onChange={onMonth}
                    />
                </>
            );
        };

        // The schedule as the Payment Plan's type, on its label's row as the Payment Plan's: the Instalments' number over the percents, the dropdown over the months.
        return (
            <>
                    <CardBody parts={[{ field: "Funding Schedule", info: explain(FUNDING_SCHEDULES), by: "business", inline: true, control: <>
                        <div className="business-capability-plan-type">
                            {schedule.kind === "instalments" && <PlanCount what={what} value={schedule.count} disabled={disabled} onCount={setCount} />}
                            <OptionPicker
                                label={what + " funding schedule"}
                                placeholder="Select"
                                fill="fit"
                                options={FUNDING_SCHEDULES.map(option => option.label)}
                                disabled={disabled}
                                value={FUNDING_SCHEDULES.find(option => option.id === schedule.kind)?.label ?? ""}
                                onChange={(next) => {
                                    const kind = FUNDING_SCHEDULES.find(option => option.label === next)?.id ?? "one-time";
                                    // (Milestones start as two, as the Payment Plan's: a plan of one milestone is not a plan.)
                                    setSchedule(kind === "milestone" && schedule.milestones.length === 0
                                        ? { kind, milestones: [createMilestone(), createMilestone()] }
                                        : { kind });
                                }}
                            />
                        </div>
                    </> }]} />

                {schedule.kind === "one-time" && monthField(
                    "Expected", schedule.month, (next) => setSchedule({ month: next }))}

                {schedule.kind === "instalments" && schedule.instalments.length > 0 && (
                    <div className="financial-funding-wide">
                        <div className="financial-schedule">
                            {/* INSTALMENTS: a row each, numbered; the first and the last month chosen, the ones between following them. */}
                            {schedule.instalments.map((row, at) => (
                                <div className="business-capability-plan-row business-capability-plan-row-numbered" key={row.id}>
                                    <span className="business-capability-plan-order">{(at + 1) + "."}</span>
                                    {valueCells(row, what + " instalment " + (at + 1),
                                        (amount) => setInstalment(row.id, { amount }),
                                        (month) => setInstalment(row.id, { month }),
                                        at !== 0 && at !== schedule.instalments.length - 1)}
                                </div>
                            ))}
                            <PlanTotalRow sum={sum} numbered />
                        </div>
                    </div>
                )}

                {schedule.kind === "milestone" && (
                    <div className="financial-funding-wide">
                        <div className="financial-schedule">
                            {/* MILESTONES, as the Payment Plan's (owner, 2026-12-09: "milestones have already a layout at the payment plan field, and that one should be
                                used"): two rows each -- the order number and the condition, with the "+" (the first) or the x (any other) -- then its amount, percent
                                and month, in the Instalments' columns; the Total under the percents. */}
                            <MilestoneRows
                                what={what}
                                rows={schedule.milestones.map(milestone => ({ ...milestone, title: milestone.condition }))}
                                placeholder="A milestone or condition, e.g. Product launch"
                                disabled={disabled}
                                onTitle={(id, condition) => setMilestone(id, { condition })}
                                onAdd={() => setSchedule({ milestones: [...schedule.milestones, createMilestone()] })}
                                onRemove={(id) => setSchedule({ milestones: schedule.milestones.filter(entry => entry.id !== id) })}
                                values={(milestone, label) => (
                                    <MilestoneValues key={milestone.id + ":values"}>
                                        {valueCells(milestone, label, (amount) => setMilestone(milestone.id, { amount }), (month) => setMilestone(milestone.id, { month }))}
                                    </MilestoneValues>
                                )}
                            />
                            {schedule.milestones.length === 0
                                ? (
                                    <BusinessAddButton
                                        label="Milestone"
                                        disabled={disabled}
                                        onAdd={() => setSchedule({ milestones: [createMilestone(), createMilestone()] })}
                                    />
                                )
                                : <PlanTotalRow sum={sum} numbered />}
                        </div>
                    </div>
                )}
            </>
        );

    }

    /** A loan's terms: cells of the card's own grid, paired left then right. */
    function loanTermFields(source: FundingSourceValue, what: string) {

        const loan = source.loan;
        const setLoan = (patch: Partial<FundingSourceValue["loan"]>) =>
            changeSource(source.id, { loan: { ...loan, ...patch } });

        return (
            <>
                <div className="business-capability-row">
                    {textInput("Interest Rate (% a year)", what + " interest rate", loan.rate,
                        (next) => setLoan({ rate: next }), "e.g. 6", undefined, NUMBER_LIMITS.percent)}
                    {picker("Interest Type", what + " interest type",
                        [{ id: "fixed", label: "Fixed" }, { id: "variable", label: "Variable" }],
                        loan.interestType,
                        (next) => setLoan({ interestType: next as FundingSourceValue["loan"]["interestType"] }),
                        "Select")}
                </div>
                <div className="business-capability-row">
                    {monthField("Loan Start", loan.start, (next) => setLoan({ start: next }),
                        ["When the loan is paid out."])}
                    {monthField("Repayment Start", loan.repaymentStart, (next) => setLoan({ repaymentStart: next }))}
                </div>
                <div className="business-capability-row">
                    {picker("Repayment Frequency", what + " repayment frequency", PERIOD_FREQUENCIES,
                        loan.frequency,
                        (next) => setLoan({ frequency: (next || "monthly") as FundingSourceValue["loan"]["frequency"] }),
                        "Select")}
                    {textInput("Number of Payments", what + " number of payments", loan.payments,
                        (next) => setLoan({ payments: next }), "e.g. 24", undefined, NUMBER_LIMITS.payments)}
                    {picker("Repayment Method", what + " repayment method", LOAN_METHODS, loan.method,
                        (next) => setLoan({ method: (next || "annuity") as FundingSourceValue["loan"]["method"] }),
                        "Select", explain(LOAN_METHODS))}
                </div>
            </>
        );

    }

    /** A loan's repayment summary, and its schedule on request, under the card's grid. */
    /*
        THE SCHEME'S TERMS ON ITS LOAN CARD (Questions 20 s27.1): a loan named after one of the country's schemes lists each of its Loan Terms the scheme sets,
        one a line, and says in words whether the card fits it (Design 2 s16, "Reading for everyone", items 3 and 4), in the repayment summary's panel. What the
        application sends closes the list; who may borrow stays in Funding You Can Apply For.
    */
    function loanTermsCheck(source: FundingSourceValue) {
        const found = loanConditions(source, legalEntity.organisation.country, format);
        if (!found) {
            return null;
        }
        const word = { met: "Fits", check: "Check", "not-met": "Does not fit" } as const;
        return (
            <div className="financial-loan-summary" data-anchor="financial-loan-terms-check">
                <p>
                    <InfoText text={found.scheme + " rules"}>
                        <InfoNote label={found.scheme + " rules"} points={[
                            "The rules the scheme sets for every loan, held against this card's Loan Terms.",
                            "Who may borrow is in Funding You Can Apply For.",
                            { title: "Source", source: SOURCES[found.source] }
                        ] as InfoPoint[]} />
                    </InfoText>
                </p>
                <ul className="financial-list">
                    {found.conditions.map(condition => (
                        <li key={condition.label}>{condition.label}: {condition.text}. <strong>{word[condition.standing]}</strong></li>
                    ))}
                    <li>To send: {found.send.join(", ").replace(/^./, letter => letter.toUpperCase())}</li>
                </ul>
            </div>
        );
    }

    function loanSummary(source: FundingSourceValue) {

        const loan = source.loan;
        const schedule = loanSchedule(source, start);
        const showing = schedulesOpen.has(source.id);
        const frequency = PERIOD_FREQUENCIES.find(entry => entry.id === loan.frequency)?.label.toLowerCase() ?? "";
        // (A repayment to the penny, as the lender's schedule and the Survival Budget's Loan repayments give it: one figure, one form; A7, approved 2026-12-15.)
        const pence = moneyFormatter(currency);

        return (
            <>
                {schedule
                    ? (
                        <div className="financial-loan-summary">
                            <p>
                                <strong>{pence(schedule.firstPayment)}</strong>{" "}
                                <InfoText text={frequency}>
                                    <InfoNote label="Loan repayment" points={LOAN_PAYMENT_HELP} />
                                </InfoText>
                            </p>
                            {/* One fact a line, signs in words (Design 2 s16, "Reading for everyone", items 3 and 4). */}
                            <ul className="financial-list">
                                <li>Pays back {pence((schedule.firstRepayment ?? schedule.payments[0]).principal)} of the loan and {pence((schedule.firstRepayment ?? schedule.payments[0]).interest)} of interest</li>
                                <li>Total interest: {pence(schedule.totalInterest)}</li>
                                <li>Last payment: {planMonthLabel(start, schedule.payments[schedule.payments.length - 1].month)}</li>
                            </ul>
                            <p className="financial-muted">
                                Principal repayments are a financing outflow, not an operating cost. The interest is the cost of borrowing.
                            </p>
                            {schedule.payments.some(payment => payment.principal === 0) && (
                                <p className="financial-muted">
                                    <InfoText text="Interest accrues on the whole principal from the month it is drawn until repayments begin.">
                                        <InfoNote label="Interest before repayment starts" points={LOAN_PRE_INTEREST_HELP} />
                                    </InfoText>
                                </p>
                            )}
                            <TextLink
                                type="button"
                                className="business-engagement-link"
                                aria-expanded={showing}
                                onClick={() => setSchedulesOpen(current => toggledIn(current, source.id))}
                            >
                                {showing ? "Hide repayment schedule" : "Show repayment schedule"}
                            </TextLink>
                            {showing && (
                                <div className="financial-table-scroll">
                                    <FigureTable>
                                        <thead>
                                            <tr>
                                                <th scope="col">Date</th>
                                                <th scope="col">Payment</th>
                                                <th scope="col">Principal</th>
                                                <th scope="col">Interest</th>
                                                <th scope="col">Remaining</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {schedule.payments.map(payment => (
                                                <tr key={payment.month}>
                                                    <th scope="row">{planMonthLabel(start, payment.month)}</th>
                                                    <td>{pence(payment.payment)}</td>
                                                    <td>{pence(payment.principal)}</td>
                                                    <td>{pence(payment.interest)}</td>
                                                    <td>{pence(payment.remaining)}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </FigureTable>
                                </div>
                            )}
                        </div>
                    )
                    : (
                        <BusinessEmpty>
                            Enter the principal, the number of payments and when repayments start to
                            calculate the repayment schedule.
                        </BusinessEmpty>
                    )}
            </>
        );

    }

    function fundingCard(source: FundingSourceValue, index: number) {

        const type = fundingType(source.type);
        const nature = type?.nature;
        const what = source.name.trim() || type?.label || "Funding Source " + (index + 1);
        const confirmedStatus = source.status === "approved" || source.status === "received" || source.status === "closed";

        // (THE FOUNDERS' CAPITAL IS READ, NEVER ADDED (Questions 20, section 13, step 3; one owner per fact): it comes from Founders & Ownership, so a new source does not
        // offer it; a source saved with it keeps it.)
        // (Reinvested revenue is the forecast's own cash, never a source to add (Questions 20, section 14): a source saved with it keeps it, as the founders' capital.)
        const typeEntries = FUNDING_TYPES
            .filter(entry => entry.category === source.category && ((entry.id !== "founder-capital" && entry.id !== "reinvested-revenue") || source.type === entry.id));
        const types = typeEntries.map(entry => ({ id: entry.id, label: entry.label }));
        // (Each family -- Non-repayable, Equity, Debt -- a heading of the list, never a bracket after every type: owner, 2026-11-20 18:35 UTC+2.)
        const typeHeadings: Record<string, string> = {};
        typeEntries.forEach((entry, at) => {
            if (entry.family && entry.family !== typeEntries[at - 1]?.family) {
                typeHeadings[entry.label] = entry.family;
            }
        });

        const formattedAmount = source.amount.trim() ? format(fundingStanding(source, start).total) : "";

        // (Each dropdown of a source's card as wide as its longest option, never stretched across the card: OptionPicker `hug`.)
        pickersAlone = true;
        try {
        return (
            <BusinessCard
                key={source.id}
                className="financial-funding-card"
                kind="Source"
                anchor={source.id}
                number={index + 1}
                name={source.name}
                onName={(next) => changeSource(source.id, { name: next })}
                // (THE CARD'S NAME IS WHO FUNDS IT (owner, 2026-12-13, his choice "Name is who funds it" on "How should the Funding card be simplified?"): the
                // provider, investor or lender, so no second box asks it (the Provider field removed); its box says which by the type.)
                placeholder={nature === "debt" ? "Lender" : nature === "equity" ? "Investor" : "Who funds it"}
                open
                disabled={disabled}
                summary={summaryText(
                    FUNDING_TYPES.find(t => t.id === source.type)?.label,
                    formattedAmount,
                    FUNDING_STATUSES.find(s => s.id === source.status)?.label
                )}
                actions={
                    <BusinessRemove
                        what={what}
                        disabled={disabled}
                        onRemove={() => update({ funding: stored.funding.filter(entry => entry.id !== source.id) })}
                    />
                }
            >

                {/* (A FUNDING SOURCE'S CARD, floating from its tile (owner, 2026-11-18 12:41: "make the Funding Sources into tiles"): three boxes of the shared bands,
                    as a Customer Engagement card -- the source and its amount, when it arrives (or a loan's terms), and what it is for.) */}
                <CardBody parts={[{ column: true, boxes: [
                        { key: "source", title: "Source & Amount", bands: [
                                        <div className="business-capability-row">
                                            {picker("Funding Type", what + " type", types, source.type,
                                                (next) => changeSource(source.id, { type: next }), "Select a type", undefined, typeHeadings)}
                                        </div>
                        ,
                                        <div className="business-capability-row">
                                            {textInput(labelWithCurrency(nature === "debt" ? "Principal Amount" : "Total Amount", currency), what + " amount",
                                                source.amount, (next) => changeSource(source.id, { amount: next }), amountPlaceholder,
                                                undefined, NUMBER_LIMITS.cardMoney)}
                                            {picker("Status", what + " status", FUNDING_STATUSES, source.status,
                                                (next) => changeSource(source.id, { status: next as FundingSourceValue["status"] }),
                                                "Select a status", [...explain(FUNDING_STATUSES), FUNDING_STATUS_NOTE])}
                                            {confirmedStatus && textInput(
                                                labelWithCurrency("Received So Far", currency), what + " received so far", source.received,
                                                (next) => changeSource(source.id, { received: next }),
                                                source.status === "approved" ? amountPlaceholder : "All of it, unless less",
                                                ["How much has actually arrived. The rest counts as confirmed future money."],
                                                NUMBER_LIMITS.cardMoney
                                            )}
                                            {/* (FEES (Questions 20 s22): what raising it costs, paid when its money arrives -- asked of a loan and of crowdfunding only, where a fee
                                                is charged; empty is none.) */}
                                            {(nature === "debt" || source.type === "reward-crowdfunding" || source.type === "equity-crowdfunding") && textInput(
                                                labelWithCurrency("Fees", currency), what + " fees", source.fees,
                                                (next) => changeSource(source.id, { fees: next }), "None",
                                                [nature === "debt"
                                                    ? "What the lender charges to set up the loan, paid when the money arrives. It is a finance cost in the profit and loss."
                                                    : "What the platform keeps and the card payments cost, paid when the money arrives. It is a finance cost in the profit and loss.",
                                                    // (REWARD CROWDFUNDING IS PRE-SALES (Questions 20 s27): the backers buy a reward.)
                                                    ...(source.type === "reward-crowdfunding" ? [
                                                        "Backers pay for a reward, so the money is pre-sales: income in the profit and loss, not the owners' capital. Making and sending the rewards is a cost to record with the others.",
                                                        "Where the business is VAT registered, a reward is a sale for VAT: type the amount before VAT.",
                                                        { title: "Source", source: SOURCES.hmrcCrowdfunding }
                                                    ] : [])] as InfoPoint[],
                                                NUMBER_LIMITS.cardMoney
                                            )}
                                            {/* (A GRANT'S SHARE OF THE COSTS (Questions 20 s23): its intervention rate; empty is all of them.) */}
                                            {nature === "non-repayable" && textInput(
                                                "Share of the Costs (%)", what + " share of the costs", source.share,
                                                (next) => changeSource(source.id, { share: next }), "100",
                                                ["The share of the costs it pays. The rest is the business's own, its match funding: a grant paying 70% of £10,000 leaves £3,000 to find.",
                                                    "Empty: it pays all of them.",
                                                    { title: "Source", source: SOURCES.grantsGlossary }] as InfoPoint[],
                                                NUMBER_LIMITS.percent
                                            )}
                                            {/* (THE LABELS ON ONE ROW (owner, 2026-12-10: "on funding cards I want all the labels to fit in a single row"): the card's label
                                                column is its widest label and "i".) */}
                                            <OneLabelColumn labels={FUNDING_LABELS} />
                                        </div>
                        ,
                            standingLine(source)
                        ] },
                        { key: "when", title: nature === "debt" ? "Loan Terms" : "When It Arrives", bands: [
                            nature === "debt" ? loanTermFields(source, what) : scheduleFields(source, what),
                            nature === "equity" && textInput(
                    "Ownership / Equity (%)", what + " equity", source.equity,
                    (next) => changeSource(source.id, { equity: next }), "e.g. 10",
                    ["The share given in exchange. The Legal Entity remains where legal ownership is recorded."],
                    NUMBER_LIMITS.percent
                ),
                            nature === "debt" && loanSummary(source),
                            nature === "debt" && loanTermsCheck(source)
                        ] },
                        { key: "for", title: "What It Is For", bands: [
                                        <CardBody parts={[{ note: "Purpose", ariaLabel: what + " purpose", placeholder: "What it supports", disabled: disabled, value: source.purpose, onChange: (next) => changeSource(source.id, { purpose: next }), bare: true }]} />
                        ,
                                        <CardBody parts={[{ note: "Conditions", ariaLabel: what + " conditions", disabled: disabled, value: source.conditions, onChange: (next) => changeSource(source.id, { conditions: next }), bare: true }]} />
                        ,
                                        <CardBody parts={[{ field: "Linked Funding Need", by: "business", control: <>
                                            {calculatedNeeds.every(need => need.amount <= 0.005)
                                                ? <BusinessEmpty>No Funding Need yet: it is calculated from the costs.</BusinessEmpty>
                                                : (
                                                    <BusinessTicks
                                                        name={what + " funding needs"}
                                                        options={calculatedNeeds
                                                            .filter(need => need.amount > 0.005 || source.needIds.includes(need.id))
                                                            // (Which need this source pays for, its name only: the needs' amounts stand once, in the Total Funding Need at the dialog's head; A2, approved 2026-12-15.)
                                                            .map(need => ({ id: need.id, label: need.label }))}
                                                        chosen={source.needIds}
                                                        disabled={disabled}
                                                        onChange={(next) => changeSource(source.id, { needIds: next })}
                                                    />
                                                )}
                                        </> }]} />
                        
                        ] }
                    ] }]} />

            </BusinessCard>
        );
        } finally {
            pickersAlone = false;
        }

    }

    /**
     * FOUNDERS' CAPITAL AS A CARD (owner, 2026-11-18 16:55: "Do all 8", proposal 8): read only -- answered on the Legal Entity's Founders & Ownership --, each founder's
     * capital and the total under one band, as a source's card, and the way to where it is answered.
     */
    function founderCapitalCard() {
        return (
            <BusinessCard key="founders-capital" kind="Source" anchor="founders-capital" number={1} name="Founders' Capital" open disabled={disabled}>
                <CardBody parts={[{ column: true, boxes: [{ key: "capital", title: "Each Founder", bands: founderCapitalBands() }] }]} />
            </BusinessCard>
        );
    }

    /** Each founder's capital and the total, and the way to where it is answered: the founders' capital section's content (and its card's). */
    function founderCapitalBands() {
        const capital = founderCapitalSources(stored, legalEntity);
        const total = capital.reduce((sum, source) => sum + fundingStanding(source, start).total, 0);
        return [
                            <ul className="financial-cost-inputs" key="list">
                                {capital.map(source => (
                                    <li key={source.id}>
                                        <span>{source.provider.trim() || "Unnamed founder"}</span>
                                        <span>{format(fundingStanding(source, start).total)}</span>
                                    </li>
                                ))}
                                <li className="financial-cost-inputs-total">
                                    <span>Total</span><span>{format(total)}</span>
                                </li>
                            </ul>,
                            onOpenLegalEntity && (
                                <p className="financial-muted" key="where">
                                    Answered on{" "}
                                    <TextLink type="button" className="business-engagement-link" onClick={() => onOpenLegalEntity(["legal-section-1"])}>
                                        1. Identity System → Definition & Purpose → Founders & Ownership
                                    </TextLink>
                                </p>
                            )
        ];
    }

    /**
     * CAPITAL & FUNDING, ONE DIALOG CARD (owner, 2026-11-19 21:44 UTC+2: "Create it as a dialogue card with the founders' capital as a section, and the other cards as tiles"):
     * the founders' capital first, a section of its own -- each founder's capital and the total, read only, answered on Founders & Ownership --, then each category's
     * sources, Internal, External and Other, a titled section of tiles each (DialogSectionBand, the Registrations' and the Themes' pattern), each tile opening its
     * card floating. The ids stay: a jump to "founders-capital" lands on its section.
     */
    /*
        THE FUNDING DIALOG'S HEAD (A1 of the Financials proposal, approved 2026-12-15 10:03 UTC: a dialog carries the whole of its subject, and what is missing and how
        it is covered is Funding's): the Total Funding Need -- the cash to break even, until its month --, what of it is not covered yet, then what to do about it
        (cashLevers). They stood in the Costs dialog until then.
    */
    function fundingHead() {
        if (position.need <= 0.005) {
            return null;
        }
        const { rows } = costRows();
        const founderPay = (row: CostRow) => row.line.sourcePath.includes("resource-group-founders") || row.line.id.startsWith("owner-pay-");
        const largestLaunch = rows.filter(row => row.bucket === "launch" && row.nature !== "inventory" && row.amount > 0.005 && !founderPay(row))
            .sort((a, b) => b.amount - a.amount)[0];
        return (
            <>
                <FigureTiles tiles={[
                    // (CASH TO BREAK EVEN (owner, 2026-12-13 22:35 UTC+2: "show the money an organisation needs to be sustainable", to survive until profit without
                    // extra money; 22:55 UTC+2: a short label, the detail in its "i"): the Total Funding Need, the same figure as the Funding tile's, its parts named.)
                    ...(position.need > 0.005 ? [{
                        label: "Total Funding Need",
                        value: format(position.need),
                        // (CASH RUNS OUT (owner, 2026-12-14 07:59 UTC+2, "what can I do for the last 2 warnings"): the money recorded falls short of it -- the risk tone and
                        // the shortfall beside the figure, the levers under the tiles.)
                        ...(position.gap > 0.005 ? { tone: "risk" as const } : {}),
                        // (LEFT OVER (the founders' capital proposal F1): once the money in hand and confirmed covers the need, what is beyond it, the gap's other side.)
                        ...(cashBreakEvenUntil() || position.gap > 0.005 || position.surplus > 0.005 ? { detail: [
                            ...(cashBreakEvenUntil() ? ["Until " + cashBreakEvenUntil()] : []),
                            ...(position.gap > 0.005 ? [format(position.gap) + " not covered yet"] : []),
                            ...(position.surplus > 0.005 ? [format(position.surplus) + " left over"] : [])
                        ] } : {}),
                        info: [
                            "The money the business needs until its revenue pays for its costs, with no extra money: the lowest point its cash reaches.",
                            ...position.needs.filter(need => need.amount > 0.005).map(need => need.label + ": " + format(need.amount) + (need.when ? ", " + need.when : "") + "."),
                            "The money that covers it is recorded below, by where it comes from."
                        ]
                    }] : []),
                ]} />
                {cashLevers(largestLaunch ? { name: largestLaunch.line.name.trim() || "A cost", amount: largestLaunch.amount } : undefined)}
            </>
        );
    }

    function fundingSection() {

        const capital = founderCapitalSources(stored, legalEntity);

        return (
            <div className="financial-section-body">
                {fundingHead()}
                {capital.length > 0 && (
                    <div data-anchor="founders-capital">
                        <DialogSectionBand title="Founders' Capital" info={[
                            // (WHAT THE CAPITAL DOES (owner, 2026-12-28 21:51 UTC+2, "Improve the i"; Questions 20 s14): in hand from the plan's first month and spent like any
                            // money (founderCapitalSources), the owners' equity, never revenue, and outside the break even (Specification 3.6 s25).)
                            "The money the founders put into the business themselves. It is in hand from the plan's first month and pays the costs like any other money: none is set aside.",
                            "It is the owners' share of the business: no repayments, no interest, never revenue.",
                            "It pays towards the Total Funding Need and makes the cash last longer. The break even stays where the sales and costs set it."
                        ]}>
                            {founderCapitalBands()}
                        </DialogSectionBand>
                    </div>
                )}
                {/* (NO INTERNAL SECTION (Questions 20, section 14; owner, 2026-11-20 18:35 UTC+2): the founders' money is their capital, above; a source saved under Internal
                    is read under Other, its type and figures kept.) */}
                {FUNDING_CATEGORIES.map(category => {

                    const of = stored.funding.filter(source => source.category === category.id);

                    return (
                        <DialogSectionBand key={category.id} title={category.label} tiles info={[...CATEGORY_INFO[category.id]]}>
                            {/* (THE SOURCES AS TILES (owner, 2026-11-18 12:41: "make the Funding Sources into tiles"): each its type, amount and status, opening its card
                                floating; the Add tile after them makes a blank one and opens it.) */}
                            <CardBoxes
                                label={category.label + " funding sources"}
                                what="Funding Source"
                                autoStart={false}
                                items={of.map((source, index): CardBox => ({
                                    id: source.id,
                                    number: index + 1,
                                    name: source.name,
                                    unnamed: "Funding Source " + (index + 1),
                                    own: true,
                                    lines: [
                                        FUNDING_TYPES.find(entry => entry.id === source.type)?.label ?? "",
                                        source.amount.trim() ? format(fundingStanding(source, start).total) : "",
                                        FUNDING_STATUSES.find(entry => entry.id === source.status)?.label ?? ""
                                    ].filter(Boolean),
                                    content: () => null
                                }))}
                                add={{
                                    label: "Funding Source",
                                    disabled,
                                    onAdd: () => {
                                        const source = createFundingSource(category.id);
                                        update({ funding: [...live.current.funding, source] });
                                        return source.id;
                                    },
                                    isBlank: (id) => fundingBlank(live.current.funding.find(entry => entry.id === id)),
                                    onRemove: (ids) => update({ funding: live.current.funding.filter(entry => !ids.includes(entry.id)) })
                                }}
                            />
                        </DialogSectionBand>
                    );

                })}
                {funderChecks()}
                {fundingOpen()}
            </div>
        );

    }

    /**
     * WHAT FUNDERS CHECK (owner, 2026-12-14 21:58 UTC+2, "focus on completing the costs and funding"; the funding doc, section 5; Questions 20 s21): a titled section
     * after the sources, a figure tile for each check that a recorded source asks, its source in its "i". Nothing shows without such a source. A loan: a year at a time
     * from the break even month, the business's own cash covers the repayments (loanCover).
     */
    function funderChecks() {
        const planned = sustainability(revenuePage, page, lines, legalEntity, format, calculated);
        const cover = loanCover(page, planned.months, planned.breakEvenMonth);
        const match = matchFunding(allFunding(page, legalEntity), start);
        if (!cover && !match) {
            return null;
        }
        const value = !cover ? "" : cover.noBreakEven ? "Not covered" : cover.year === null ? "Covered" : format(cover.short) + " short";
        const matchShort = match ? match.needed - match.found : 0;
        return (
            <div data-anchor="financial-funder-checks">
                <DialogSectionBand title="What Funders Check" tiles>
                    <FigureTiles tiles={[...(match ? [{
                        label: "Match funding",
                        value: matchShort > 0.5 ? format(matchShort) + " short" : "Covered",
                        ...(matchShort > 0.5 ? { tone: "risk" as const } : {}),
                        detail: ["The business's share " + format(match.needed)],
                        info: [
                            "A grant that pays a share of the costs leaves the rest to the business: its match funding. This adds each grant's own share and sets it against the other money recorded, the founders' capital among it.",
                            "To cover it: more of the founders' own money, a loan or an investor for the rest, or a grant that pays a larger share.",
                            { title: "Source", source: SOURCES.grantsGlossary }
                        ] as InfoPoint[]
                    }] : []), ...(cover ? [{
                        label: "Loan repayments",
                        value,
                        ...(cover.noBreakEven || cover.year !== null ? {
                            tone: "risk" as const,
                            detail: [cover.noBreakEven ? "No break even in the plan" : "In " + cover.span]
                        } : {}),
                        info: [
                            "A lender checks that the business's own cash can repay the loan. This counts a year at a time from the break even month: the year's revenue, less its costs, against the repayments that year, every loan counted.",
                            "The repayments before break even come from the money raised, which the Total Funding Need counts.",
                            "To cover them: more sales or a higher price, lower running costs, or a smaller loan over more years.",
                            { title: "Source", source: SOURCES.sbaLendingCriteria },
                            { title: "Source", source: SOURCES.startUpLoansApplication }
                        ] as InfoPoint[]
                    }] : [])]} />
                </DialogSectionBand>
            </div>
        );
    }

    /**
     * FUNDING YOU CAN APPLY FOR (owner, 2026-12-15 08:25 UTC+2: "a filter on what funding the app user is able to apply for, according the information, or what he
     * has to change to be able to apply"; Questions 20 s27): only when the plan seeks money (a need, or a source recorded), the country's national schemes, a
     * figure tile each: "You can apply" with what to make sure of, or "Not yet" with what to change. Its rules and source in its "i".
     */
    function fundingOpen() {
        if (position.need <= 0.005 && stored.funding.length === 0) {
            return null;
        }
        const planned = sustainability(revenuePage, page, lines, legalEntity, format, calculated);
        const results = fundingYouCanApplyFor({
            country: legalEntity.organisation.country,
            legalForm: legalEntity.organisation.legalForm,
            tradingMonths: tradingMonthsAt(openingDate, start),
            people: paidPeople(legalEntity.founders.length, lines),
            firstYearRevenue: planned.months.slice(0, 12).reduce((sum, month) => sum + month.revenue, 0)
        });
        if (results.length === 0) {
            return null;
        }
        return (
            <div data-anchor="financial-funding-open">
                <DialogSectionBand title="Funding You Can Apply For" tiles>
                    <FigureTiles tiles={results.map(result => ({
                        label: result.name,
                        value: result.standing === "open" ? "You can apply" : "Not yet",
                        ...(result.standing === "not-yet" ? { tone: "risk" as const } : {}),
                        detail: result.standing === "open" ? [result.gives] : result.changes,
                        info: [
                            result.gives + ".",
                            ...result.rules,
                            ...result.changes.map(change => "To apply: " + change + "."),
                            ...result.checks.map(item => "The app cannot tell, so check: " + item + "."),
                            { title: "Source", source: SOURCES[result.source] }
                        ] as InfoPoint[]
                    }))} />
                </DialogSectionBand>
            </div>
        );
    }

    /* ---------- 4. Financial Position ---------- */

    /* Worked out once: its section and its tile's headline read the same figures. */
    const position = financialPosition(page, lines, legalEntity, currency, format, revenuePage, launched?.launch, calculated);

    const runway = !position.hasOutflows
        ? "n/a"
        : position.runwayMonths === null
            ? months + "+ months"
            : position.runwayMonths + " month" + (position.runwayMonths === 1 ? "" : "s");

    const covered = position.need > 0 && position.gap <= 0.005;


    /* ---------- The page: one chapter of four Master Tiles (Questions 20, section 1), each opening its section in a dialog ---------- */

    /* What each tile says of its section (Questions 20, section 1): each name, its figure in bold under it -- the tile list's one face (stackedFace; owner, 2026-11-18
       23:08 UTC+2: "Financial tiles' lists should follow the shared tile list"). */
    const pair = (name: string, figure: string): FaceRow => ({ name, under: figure });
    // (THE FACE OF COST OF EACH OFFERING (Questions 20, 15.2): each Offering sold, its full cost of one; with none sold yet, the running costs a month.)
    const faceEconomics = offeringEconomicsHere();
    const costFace = faceEconomics.rows.length > 0
        ? faceEconomics.rows.map(row => pair(offerings.find(entry => entry.id === row.offeringId)?.label ?? "Unnamed Offering", format(row.full)))
        : [pair("Running costs a month", format(funds.monthlyOpEx))];
    const positionFace: FaceRow[] = position.gap > 0.005
        ? [pair("Funding Gap", format(position.gap))]
        : covered
            ? [pair("Funding", "Covered"), pair("Financial Runway", runway)]
            : [];

    /* (The Survival Budget's owners, its figures' date and the loans' repayments a month.) */
    const owners: SurvivalOwner[] = legalEntity.founders.map((founder, index) => ({ id: founder.id || "owner-" + index, name: founder.name.trim() || "Owner " + (index + 1) }));
    const survivalDate = survivalDay(start);
    const loans = stored.funding.filter(source => fundingType(source.type)?.nature === "debt");
    const loanRepayments = loans.reduce((sum, source) => sum + (loanSchedule(source, start)?.firstPayment ?? 0) / periodMonths(source.loan.frequency), 0);
    // (Every country with a loan (owner, 2026-12-14 14:12 UTC+2: "required only in the UK, but should work for all the countries"): the UK names it a
    // Survival Budget, as its lenders do; elsewhere a Personal Budget.)
    const survivalShown = hasLoan(stored);
    const survivalCountry = legalEntity.organisation.country;
    const exact = moneyFormatter(currency);
    const survivalProps = {
        budgets: stored.survival, date: survivalDate, country: survivalCountry, currency, format: exact, disabled,
        onBudget: (id: string, next: SurvivalBudgetValue) => update({ survival: { ...live.current.survival, [id]: next } })
    };

    const sections = [
        { id: "financial-costs", section: SECTIONS.costs, title: undefined as string | undefined, body: costsSection, items: stackedFace(costFace), anchor: "financial-costs financial-pre-operational-budget" },
        // (STEP 3, FUNDING: CAPITAL & FUNDING AND FINANCIAL POSITION, ONE TILE (Questions 20, section 13; owner, 2026-11-20 12:49 UTC+2, "proceed to changes"): the money in --
        // the founders' capital, then each source -- and, under it, the position it gives: the headline and figures, then the Funding Need, what the money is for.
        // The tile keeps Capital & Funding's id and sources; the position's anchors answer every jump, note and link made to it, and to the need.)
        {
            id: "financial-funding", section: SECTIONS.funding, title: "Funding",
            body: () => (
                <>
                    {/* (THE SOURCES, WHAT THE FUNDING TILE ASKS (Questions 20, section 14; owner, 2026-11-20 18:35 UTC+2): the founders' capital, then External and Other, a titled section
                        each. The Uses and the Financial Position are records: the Business Plan's Funding Request says them.) */}
                    {fundingSection()}
                </>
            ),
            items: stackedFace([...positionFace, ...(position.need > 0.005 ? [pair("Total Funding Need", format(position.need))] : [])]),
            anchor: "financial-funding financial-position financial-need"
        },
        // (THE SURVIVAL BUDGET (Questions 20 s18): only with a loan, as the funding doc set it (owner, 2026-12-13 21:55 UTC+2: no work for the founder without a
        // reason), in every country.)
        ...(survivalShown ? [{
            id: "financial-survival", section: SECTIONS.survival, title: survivalCountry === "GB" ? undefined as string | undefined : "Personal Budget",
            body: () => <SurvivalSection owners={owners} loanRepayments={loanRepayments} {...survivalProps} />,
            items: stackedFace(owners.map(owner => pair(owner.name, exact(minimumPayOf(stored.survival, owner.id, survivalDate, survivalCountry)) + " a month"))),
            anchor: "financial-survival"
        }] : [])
    ];

    const hue = workHue("build");

    const tiles: SectionTile[] = sections.map((entry, index) => ({
        id: entry.id,
        title: entry.title ?? entry.section.title,
        // (MASTER TILES KEEP THEIR SIZE AND THE 2 x 2 (owner's rule): three tiles fill three places of the four.)
        large: true,
        anchor: entry.anchor,
        rail: railId(entry.id === "financial-survival" ? SECTIONS.survival.title : FINANCIAL_FOUNDATION_SECTIONS[index]),
        // (The Financial Position is drawn in the Funding tile's dialog: a link to it lands there; Design 2 s10.)
        also: entry.id === "financial-funding" ? [railId(FINANCIAL_FOUNDATION_SECTIONS[2])] : undefined,
        items: entry.items,
        // (Capital & Funding's sources float from their tiles: owner, 2026-11-18 12:41.)
        // (Cost of each Offering's Offerings float from their tiles, as the funding sources do: owner, 2026-11-22 18:58 UTC+2.)
        ...(entry.id === "financial-costs" ? {
            holds: faceEconomics.rows.map(row => offeringCostId(row.streamId)),
            cardFor: (id: string) => offeringCostCard(id)
        } : {}),
        // (Several owners: each one's card floats from its box, as the funding sources' do. A sole owner: the tile opens that one card, no dialog (one floated
        // card = no dialog).)
        ...(entry.id === "financial-survival" ? {
            view: owners.length > 1,
            holds: owners.map(owner => "survival-" + owner.id),
            cardFor: (id: string) => {
                const at = owners.findIndex(owner => "survival-" + owner.id === id);
                return at < 0 ? null : <SurvivalCard owner={owners[at]} number={at + 1} {...survivalProps} />;
            }
        } : {}),
        ...(entry.id === "financial-funding" ? {
            // (Its dialog opens however many sources it holds: the founders' capital and each category's tiles are in it.)
            view: true,
            holds: stored.funding.map(source => source.id),
            cardFor: (id: string) => {
                if (id === "founders-capital") {
                    return <div className="column-tile-content financial-page financial-funding-floating">{founderCapitalCard()}</div>;
                }
                const of = stored.funding.find(source => source.id === id);
                const index = of ? stored.funding.filter(source => source.category === of.category).indexOf(of) : -1;
                return of ? <div className="column-tile-content financial-page financial-funding-floating">{fundingCard(of, index)}</div> : null;
            }
        } : {}),
        content: () => (
            <div className="column-tile-content" data-anchor={entry.id} data-rail={railId(entry.id === "financial-survival" ? SECTIONS.survival.title : FINANCIAL_FOUNDATION_SECTIONS[index])} role="group" aria-label={entry.title ?? entry.section.title}>
                <DialogHeading title={entry.title ?? entry.section.title} info={[...entry.section.instructions, ...entry.section.info]} band />
                {/* (The page's chart colours, which the Financial pages define, hold in the dialog too.) */}
                <div className="financial-page">{entry.body()}</div>
            </div>
        )
    }));

    /** The plan's own notes, at the head of the Costs dialog. (The plan's settings -- Plan Start, Opening Date, Plan Length, Amounts, Income Tax, the VAT basis -- are on the Global Settings screen; its months and currency are in the page title.) */
    function planNotesOf(): ReactNode {
        return (!currency || (offerings.length === 0 && onOpenFoundation)) ? (
            <div className="financial-plan-bar">
                {!currency && (
                    <span className="financial-plan-meta">
                        Choose a country on 1. Identity System → Definition & Purpose → Organisation to set the currency.
                    </span>
                )}
                {offerings.length === 0 && onOpenFoundation && (
                    <span className="financial-plan-meta">
                        No Offerings yet:{" "}
                        <TextLink type="button" className="business-engagement-link" onClick={() => onOpenFoundation()}>
                            define them on Foundation & Engagement
                        </TextLink>
                    </span>
                )}
            </div>
        ) : null;
    }

    // (ONE CHAPTER (PageGroups.ts, `oneChapter`; owner, 2026-11-20 02:11 UTC+2): this section draws no frame; it hands its two tiles, Costs and Funding, to the page's one
    // chapter, which Revenue & Pricing draws, and stays drawn, so what it does when it opens is done as before. Drawn alone, its own frame.)
    if (joined) {
        joined.set(JOINED_CHAPTER_KEY, tiles);
        return null;
    }
    return (
        <div className="answer-columns business-foundation business-engagement business-capability column-tiles-page" style={{ "--answer-column-count": 1 } as CSSProperties}>
            <CardShell
                data-anchor="column-tiles"
                style={{ "--strategy-theme-hue": hue } as CSSProperties}
            >
                <div className="card-scroll">
                    <div className="business-capability-section business-capability-tiles-section">
                        <div className="business-engagement-section-head tiles-frame-head"><span className="field-group-title business-foundation-subhead">{frameTitle}</span></div>
                        <SectionTiles label={FINANCIAL_FOUNDATION_SECTIONS.join(", ")} hue={hue} tiles={tiles} />
                    </div>
                </div>
            </CardShell>
        </div>
    );

}

