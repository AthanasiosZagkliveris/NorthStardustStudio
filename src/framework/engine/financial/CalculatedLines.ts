import { isPartnered, supplierIdOf } from "../answers/AnswerBusinessCapability.ts";
import { staffContract } from "./taskbookCosts.ts";
import { employerCosts, type EmployerLine, type PayStream } from "./EmployerCosts.ts";
import { parseAmount, parseDecimal } from "./Amounts.ts";
import {
    type BusinessCapabilityValue,
    BUSINESS_PEOPLE_GROUP_IDS,
    type StrategyMonthValue
} from "../answers/AnswerUtils.ts";
import {
    assetUnitCostsOf,
    costSchedule,
    isPerUnitFrequency,
    MODEL_MONTHS,
    monthlyEquivalent,
    natureSplitOf,
    streamRevenue,
    streamVolumes,
    type CostLine,
    type FinancialFoundationValue,
    type FinancialSustainabilityValue,
    type NatureContext
} from "./FinancialModel.ts";
import {
    capitalisationLimitOf,
    settingNumber,
    type ChannelFeeRow,
    type GlobalSettingsValue,
    usefulLifeOf,
    amortisationOfCostOption
} from "../GlobalSettings.ts";
import { giftsOf, MARKETPLACE_CHANNEL_CATEGORY, offeringChannelRevenue, offeringShareWeights, referralOnly, offeringMonthlyRevenue, offeringPayingSplit } from "../DemandCapacity.ts";
import { eventRuns } from "./eventSales.ts";
import { planMonth } from "./period.ts";
import { sentShare } from "./revenue.ts";
import { productionLimit, PRODUCTION_UNIT_GROUPS } from "../capability/production.ts";
import { peopleASession } from "../capability/activityHours.ts";
import { openingStock } from "../capability/openingStock.ts";
import { stockLines } from "./stockLine.ts";
import { planLength } from "./period.ts";
import type { OpeningStockInput } from "./expectedSales.ts";
import type { BusinessEngagementValue } from "../businessFoundation/engagementReaders.ts";
import { BUSINESS_CHANNEL_CATEGORIES, BUSINESS_CHANNEL_OTHER } from "../businessFoundation/channelCategories.ts";
import { FEE_CHANNEL_CATEGORIES, marketplacePlan } from "../channels/ChannelFeeData.ts";
import { feeTaxFactor, feeTaxNote, foreignFeeNote, foreignFixedFee } from "../GlobalSettings.ts";
import { countryCurrency } from "../legal/LegalEntityJurisdictions.ts";

/*
    THE CALCULATED LINES of the Financial Foundation (cost model, section 7; automatic rules X1 to X5, X11, X12): lines nobody types, worked out from the
    cards, the sales and the Global Settings -- employer on-costs, key-person and health cover, channel fees, royalties and partner commissions, depreciation and
    amortisation, the opening inventory released to COGS as it is sold, the accumulated start-up row, and the rate of income tax.

    Everything here is a month-by-month series over the model's months (index 0 is the plan's first month), and a series is zero where its rule does not apply.
    The forecast (FinancialForecast.ts) draws them into the statements; the Page 4 screens will list them.
*/

/** A calculated line: a series with the label it is shown under. */
interface CalculatedLine {
    id: string;
    label: string;
    values: number[];
}

/** An asset the rules capitalise: what it costs altogether (with its linked services), when it is paid and when it starts to wear. */
interface CapitalisedAsset {
    /** The id of the card. */
    id: string;
    name: string;
    kind: "physical" | "intangible";
    /** The cost of the asset and the services bundled into it. */
    cost: number;
    /** The plan month (0-based) it is paid in; the first month when it has no date. */
    paidIndex: number;
    /** Years it lasts (useful life) or is amortised over; null while unknown. */
    years: number | null;
    /** Whether it helps to make or deliver the offering (COGS) or does not (OpEx). */
    toCogs: boolean;
}

export interface CalculatedResult {
    /** The plan month the business opens in (0-based; negative when it opens before the plan, null with no Opening Date). */
    openingIndex: number | null;
    /** The employer's own costs on the pay, all of them each month (OpEx). */
    onCosts: CalculatedLine;
    /** Each card's employer costs, one line a rule (Questions 19 s4.28). */
    employerLines: EmployerLine[];
    /** Key-person or health insurance for each employee (OpEx). */
    employeeInsurance: CalculatedLine;
    /**
     * Channel fees, royalties and partner commissions: Percentage costs, each a calculated COGS line; `byOffering`, the same values by the Offering whose
     * sales pay them, so each Offering's direct cost holds its own fees (Questions 20 s15.2).
     */
    percentageLines: (CalculatedLine & { kind: "channel-fee" | "royalty" | "commission"; byOffering: Record<string, number[]> })[];
    /** The assets capitalised, each paid once. */
    assets: CapitalisedAsset[];
    /** Depreciation of the physical assets (non-cash), to OpEx and to COGS. */
    depreciation: { opex: number[]; cogs: number[] };
    /** Amortisation of the intangible assets (non-cash), to OpEx and to COGS. */
    amortisation: { opex: number[]; cogs: number[] };
    /**
     * The cash paid for opening stock, by month; what of it reaches COGS as it is sold; the production overhead moved into it from the Pre-Operating
     * Expenses on the opening month; and the materials drawn from it, taken off the sales' variable costs (C3).
     */
    inventory: {
        purchased: number[]; released: number[]; absorbed: number[]; covered: number[];
        /** MONEY FOLLOWS STOCK (S2): the materials bought for what is made after the opening, in the month they are ordered (Lead weeks ahead, never below
         * the Min order). */
        bought: number[];
        /** The materials of the units sold after the opening that were not in the opening stock: they leave the stock, where today's variable cost pays for them. */
        used: number[];
        /** The materials of the units given away (S8): a cost when given. */
        given: number[];
        /** Each order, by stock card (its supplier) and plan month (from 0), in money and in units: what the supplier terms read. */
        orders: MaterialOrder[];
        /** A SUPPLIER'S DELIVERY CHARGE (S2, owner's pick 2026-12-29 00:26 UTC+2): one for each supplier's orders delivered in a month, unless together they reach
         * its Free over; a cost of sales in the month delivered. */
        deliveries: SupplierDelivery[];
        /** The stock cards whose orders these are: the minimum order rule (X6) leaves them to this. */
        orderedLineIds: string[];
    };
    /** The ids of the lines whose cost before the opening is a Startup or Pre-Operating Expense: written off in the first operating month. */
    startupLineIds: string[];
    /** By line id, the part of a Startup or Pre-Operating line's payments before the opening month that covers days from the opening on: expensed then (C3). */
    prepaidAtOpening: Record<string, number>;
    /** The ids of the lines that are opening stock: their cash is inventory, not an expense. */
    inventoryLineIds: string[];
    /** The ids of the lines the calculated lines replace (a key-person insurance card, whose price is worked out per employee). */
    replaced: string[];
    /** The income tax rate (0 to 1), from the Global Settings, else the Financial Foundation's; null while none is given. */
    incomeTaxRate: number | null;
    /** What could not be worked out (no useful life, no coefficient). */
    notes: string[];
}

const zeros = () => new Array<number>(MODEL_MONTHS).fill(0);
const round = (value: number) => Math.round(value * 100) / 100;

/** The plan month (0-based) an ISO date falls in; null for no date. */
export function monthIndexOf(iso: string, start: StrategyMonthValue): number | null {
    const date = /^(\d{4})-(\d{2})/.exec(iso);
    const first = /^\d+$/.test(start.year) && /^\d+$/.test(start.month) ? Number(start.year) * 12 + Number(start.month) : null;
    return date && first !== null ? Number(date[1]) * 12 + Number(date[2]) - first : null;
}

/** The months a card is active in (from its Start date to its End date; whole plan where it gives none). */
function activeMonths(line: CostLine, start: StrategyMonthValue): boolean[] {
    const from = monthIndexOf(line.startDate ?? "", start);
    const to = monthIndexOf(line.endDate ?? "", start);
    return Array.from({ length: MODEL_MONTHS }, (_, index) => (from === null || index >= from) && (to === null || index <= to));
}

/** What a card's Percentage price means: its own rate, else the default of its option in the Global Settings. */
function rateOf(line: CostLine, settings: GlobalSettingsValue): number | null {
    const typed = parseAmount(line.amountText);
    if (typed !== null && typed > 0) {
        return typed;
    }
    switch (line.costOption) {
        case "royalty-on-sales": return settingNumber(settings.royaltyRate);
        case "affiliate-commission": return settingNumber(settings.affiliateRate);
        case "sales-agents": return settingNumber(settings.agentRate);
        default: return null;
    }
}

/**
 * The row of the Channel Fee Table a card is for: the one whose channel the card's name contains (or is contained by), in the Legal Entity's country (owner,
 * 2026-11-15 15:10; while no country is chosen, the UK's, the table's first). A row with no rate -- not checked yet, or not available there -- is never charged.
 */
/**
 * A SHARE OF REVENUE AS THE FORECAST CHARGES IT, for the places that show it (the Inventory, the Channel Costs): the fee row a card's name takes -- commission and
 * chargebacks, and the fixed fee per order (left out where it is in another currency, with its note) --; null where no row takes the name.
 */
export function chargedFeeFor(name: string, settings: GlobalSettingsValue, country: string, organisationCurrency: string, notTaxRegistered = false, taxPlace = ""): { percent: number; perOrder: number; text: string; note: string | null } | null {
    const row = channelFeeRowFor(name, settings.channelFees, country);
    if (!row) {
        return null;
    }
    // (The tax a marketplace adds to its fee, for a business not registered for it: feeTaxFactor.)
    const taxed = feeTaxFactor(row, notTaxRegistered, new Date(), taxPlace);
    const percent = Math.round(((settingNumber(row.commission) ?? 0) + (settingNumber(row.chargeback) ?? 0)) * taxed * 100) / 100;
    const fixed = Math.round((settingNumber(row.fixedFee) ?? 0) * taxed * 100) / 100;
    const foreign = foreignFixedFee(row, organisationCurrency);
    const figure = (amount: number) => amount.toLocaleString(undefined, Number.isInteger(amount) ? { maximumFractionDigits: 2 } : { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const text = percent.toLocaleString(undefined, { maximumFractionDigits: 2 }) + "%" + (fixed > 0 ? " and " + (foreign ? row.currency.trim().toUpperCase() + " " : "") + figure(fixed) + " an order" : "");
    const notes = [foreignFeeNote(row, organisationCurrency), feeTaxNote(row, notTaxRegistered, new Date(), taxPlace)].filter((entry): entry is string => entry !== null);
    return { percent, perOrder: foreign ? 0 : fixed, text, note: notes.length > 0 ? notes.join(" ") : null };
}

export function channelFeeRowFor(name: string, table: readonly ChannelFeeRow[], country = ""): ChannelFeeRow | undefined {
    const wanted = name.trim().toLowerCase();
    const where = country.trim() || "GB";
    if (wanted === "") {
        return undefined;
    }
    const matching = table.filter(row => {
        if ((row.country || "GB") !== where || row.status === "not-available" || (row.commission.trim() === "" && row.fixedFee.trim() === "")) {
            return false;
        }
        const channel = row.channel.trim().toLowerCase();
        return channel !== "" && (wanted.includes(channel) || channel.split(/[,/]\s*/).some(part => part !== "" && wanted.includes(part)));
    });
    // (THE MORE PARTICULAR NAME WINS, wherever its row stands (K1, 2026-12-23): "Amazon KDP" takes its own row before Amazon's, also in a table saved before its
    // row was added at the end; between names of one length, the table's order.)
    return matching.reduce<ChannelFeeRow | undefined>((best, row) => !best || row.channel.trim().length > best.channel.trim().length ? row : best, undefined);
}

/**
 * THE SUBCHANNELS THE USER NAMED WHERE A FEE IS TAKEN (owner, 2026-11-15 15:54: "According to the channel/question, it should create also an input for fees, in the
 * global settings"): a subchannel of a paying category (FEE_CHANNEL_CATEGORIES) whose name is none its category lists -- one chosen as "Other" and typed --, each
 * name once. The Global Settings give each a row of its own to fill, where none of the country's rows takes its name.
 */
export function ownFeeChannelNames(engagement: BusinessEngagementValue): string[] {
    const names = engagement.segments.flatMap(segment => segment.channels)
        .filter(channel => FEE_CHANNEL_CATEGORIES.includes(channel.category.trim()))
        .filter(channel => {
            const name = channel.name.trim();
            const listed = BUSINESS_CHANNEL_CATEGORIES.find(category => category.label === channel.category.trim())?.channels.map(entry => entry.label.toLocaleLowerCase()) ?? [];
            return name !== "" && name !== BUSINESS_CHANNEL_OTHER && !listed.includes(name.toLocaleLowerCase());
        })
        .map(channel => channel.name.trim());
    return names.filter((name, at) => names.findIndex(other => other.toLocaleLowerCase() === name.toLocaleLowerCase()) === at);
}

/**
 * THE CHANNEL FEE TABLE RESET (owner, 2026-11-15 15:54: "Create a reset button on the channel fees"): the country's rows from the app's fee data back as the data
 * gives them (a rate changed is restored, a row removed is back); every row the user made, and every other country's row, kept as it is.
 */
export function resetChannelFees(table: readonly ChannelFeeRow[], country: string, data: readonly ChannelFeeRow[]): ChannelFeeRow[] {
    const where = country.trim() || "GB";
    return [...table.filter(row => (row.country || "GB") !== where || row.status === ""), ...data.filter(row => row.country === where)];
}

/**
 * THE ROWS THE GLOBAL SETTINGS SHOW (owner, 2026-11-15 15:10: "only information that is related to the answers should be presented"): the country's rows
 * (the UK's while none is chosen); of those from the app's fee data, the ones a used name takes -- whatever their status, so a provider not checked yet or not
 * available there says so --; and every row the user made.
 */
export function shownChannelFees(table: readonly ChannelFeeRow[], country: string, usedNames: readonly string[]): ChannelFeeRow[] {
    const where = country.trim() || "GB";
    // (Owner, 2026-11-15 16:37: the rows appear by themselves, from the user's own channels; a row whose channel goes, leaves -- a row made by hand too.)
    return table.filter(row => (row.country || "GB") === where &&
        usedNames.some(name => channelFeeRowFor(name, [{ ...row, status: "checked", commission: row.commission || "0" }], where) !== undefined));
}

interface CalculationInput {
    foundation: FinancialFoundationValue;
    revenuePage: FinancialSustainabilityValue;
    lines: readonly CostLine[];
    capability: BusinessCapabilityValue;
    settings: GlobalSettingsValue;
    /** The Opening Date (an ISO date); "" while none is given. */
    openingDate: string;
    /** Whether the owners take drawings rather than a salary (no on-costs then). */
    drawings: boolean;
    /** The Legal Entity's country (ISO code): the Channel Fee Table's rows are read for it. */
    country?: string;
    /** The state's or province's code ("QC"): a place's employer costs (EmployerCosts.ts). */
    place?: string;
    /** The Legal Entity's legal form, as it reads ("Private Limited by Shares"): Great Britain's Employment Allowance. */
    legalForm?: string;
    /** The organisation's main activity code (New Zealand's ACC work levy reads it). */
    activity?: string;
    /** Customer Engagement: which subchannels hold an expense, and each Offering's Customer Sources through them (a channel's share of revenue). */
    engagement?: BusinessEngagementValue;
    /** Whether the Legal Entity is not registered for VAT or GST: a marketplace's fee then carries the tax it adds (feeTaxFactor). */
    notTaxRegistered?: boolean;
    /** Where the business works (PlaceOfWork.ts workPlaceOf): an HST province's rate on that tax. */
    taxPlace?: string;
    /** The Offerings whose Type is Physical product and where the Taskbook plans: only they have opening stock in units (openingStock, Questions 19 s4.25). */
    openingStock?: OpeningStockInput;
}

/** The Infrastructure groups whose recurring costs are the space's: rent, service charge and the premises' utilities (production overhead, C3). */
const OVERHEAD_GROUPS: readonly string[] = ["property-vehicles-facilities", "premises-utilities"];

/**
 * THE PART OF EACH OFFERING'S REVENUE A SHARE OF REVENUE IS CHARGED ON (owner, 2026-11-14 23:30: "A SHARE OF REVENUE IS A RATE, NOT A SPLIT"; 20:25: a
 * channel's by what each Offering sells through the expense's own subchannels; 2026-11-15 15:32, the forecast as the Inventory): 1 -- the whole of its own
 * revenue, at the full rate, whatever shares the card holds --, or, for an expense a subchannel holds, the part of the Offering's expected sales that its
 * Customer Sources make through those subchannels (0 where it sells nothing there). Where no Customer Source names them, the whole revenue.
 * A FEE FOLLOWS WHERE THEY PAY (owner, 2026-11-17 09:09, option (a)): given the subchannels a fee of their own covers (`paying`), the part is what the Offering's
 * customers pay at those subchannels (offeringPayingRevenue) -- a commission keeps the part its Customer Sources make there.
 */
export function revenueFractions(lineId: string, offeringIds: readonly string[], engagement: BusinessEngagementValue | undefined, revenuePage: FinancialSustainabilityValue, paying?: ReadonlySet<string>, eventsAYear = 1): Record<string, number> {
    const parts = revenueParts(lineId, offeringIds, engagement, revenuePage, paying, eventsAYear);
    return Object.fromEntries(Object.entries(parts).map(([id, part]) => [id, part.ordinary * (1 - part.eventShare) + part.event * part.eventShare]));
}

/** The part of each Offering's revenue a cost is charged on (revenueFractions), in an ordinary month's sales and in an event's (D9). */
export function revenueParts(
    lineId: string,
    offeringIds: readonly string[],
    engagement: BusinessEngagementValue | undefined,
    revenuePage: FinancialSustainabilityValue,
    paying?: ReadonlySet<string>,
    /** The events' runs in a year (eventRuns' perYear). */
    eventsAYear = 1
): Record<string, MonthShare> {
    const whole: Record<string, MonthShare> = Object.fromEntries(offeringIds.map(id => [id, { ordinary: 1, event: 1, eventShare: 0 }]));
    if (!engagement) {
        return whole;
    }
    const channels = engagement.segments.flatMap(segment => segment.channels);
    const keys = [...new Set(engagement.channelResources
        .filter(link => link.resourceId === lineId)
        .map(link => channels.find(channel => channel.id === link.channelId))
        .filter((channel): channel is NonNullable<typeof channel> => channel !== undefined)
        .map(channel => channel.category.trim() + "\u0001" + channel.name.trim()))];
    if (keys.length === 0) {
        return whole;
    }
    if (paying) {
        // (EACH SALE PAYS WHERE IT IS MADE (D9): the part paid at the fee's subchannels, in an ordinary month and in an event's.)
        const split = offeringPayingSplit(engagement.demand, offeringIds, engagement.segments, paying, eventsAYear);
        const part = (shares: Record<string, number> | undefined) => Math.min(1, keys.reduce((sum, key) => sum + (shares?.[key] ?? 0), 0));
        if (!offeringIds.some(id => part(split[id]?.ordinary) > 0 || part(split[id]?.event) > 0)) {
            return whole;
        }
        return Object.fromEntries(offeringIds.map(id => [id, { ordinary: part(split[id]?.ordinary), event: part(split[id]?.event), eventShare: split[id]?.eventShare ?? 0 }]));
    }
    const byChannel = offeringChannelRevenue(engagement.demand, revenuePage.streams, channels);
    const total = offeringMonthlyRevenue(engagement.demand, revenuePage.streams);
    const through = Object.fromEntries(offeringIds.map(id => [id, keys.reduce((sum, key) => sum + (byChannel[id]?.[key] ?? 0), 0)]));
    if (!offeringIds.some(id => through[id] > 0)) {
        return whole;
    }
    return Object.fromEntries(offeringIds.map(id => {
        const share = (total[id] ?? 0) > 0 ? Math.min(1, through[id] / total[id]) : 0;
        return [id, { ordinary: share, event: share, eventShare: 0 }];
    }));
}

/** The part of an Offering's revenue a cost is charged on (revenueFractions): in an ordinary month's sales, and in an event's. */
interface MonthShare {
    ordinary: number;
    event: number;
    /** The events' part of an average month's sales. */
    eventShare: number;
}

/** A month's part (MonthShare): the event's sales that month at the event's part, the rest at the ordinary part. */
export function monthPart(share: MonthShare | undefined, flow: { units: number[]; eventUnits: number[] }, index: number): number {
    if (!share) {
        return 0;
    }
    const units = flow.units[index] ?? 0;
    const atEvent = units > 0 ? Math.min(1, (flow.eventUnits[index] ?? 0) / units) : 0;
    return share.ordinary * (1 - atEvent) + share.event * atEvent;
}

/** An offering's revenue, units and orders, month by month, from its revenue streams. */
function offeringFlows(page: FinancialSustainabilityValue, start: StrategyMonthValue) {
    const flows = new Map<string, { revenue: number[]; units: number[]; orders: number[]; eventUnits: number[] }>();
    page.streams.forEach(stream => {
        const flow = flows.get(stream.offeringId) ?? { revenue: zeros(), units: zeros(), orders: zeros(), eventUnits: zeros() };
        // (An event's units in the months it runs (S7): the sales its place makes, which pay that place's fees (D9).)
        (stream.dated ?? []).forEach(entry => {
            const index = (planMonth(start, entry.month) ?? 0) - 1;
            if (index >= 0 && index < MODEL_MONTHS) {
                flow.eventUnits[index] += entry.volume;
            }
        });
        const earned = streamRevenue(stream, start).earned;
        const volumes = streamVolumes(stream, start);
        const perOrder = Math.max(1, parseDecimal(stream.itemsPerOrder) ?? 1);
        for (let index = 0; index < MODEL_MONTHS; index++) {
            flow.revenue[index] += earned[index];
            flow.units[index] += volumes[index];
            flow.orders[index] += volumes[index] / perOrder;
        }
        flows.set(stream.offeringId, flow);
    });
    return flows;
}

export function calculatedLines(input: CalculationInput, fromFoundationRate: number | null = null): CalculatedResult {

    const { foundation, lines, capability, settings, openingDate } = input;
    const start = foundation.planStart;
    const notes: string[] = [];
    const flows = offeringFlows(input.revenuePage, start);
    const eventsAYear = eventRuns(capability).perYear;
    const context: NatureContext = {
        openingDate,
        capitalisationLimit: capitalisationLimitOf(settings, input.country ?? ""),
        assetUnitCosts: assetUnitCostsOf(capability)
    };
    const natureOf = (line: CostLine) => natureSplitOf(line, context, foundation.classified[line.id]?.nature ?? "");
    const openingIndex = monthIndexOf(openingDate, start);
    const counted = lines.filter(line => line.counted && line.amount !== null);

    /* Employer on-costs (X3): the gross salaries x the coefficient; and the headcount that key-person or health cover is for. */
    const isPay = (line: CostLine) =>
        (line.id.startsWith("salary-") && !input.drawings) ||
        (line.place !== undefined && (BUSINESS_PEOPLE_GROUP_IDS as readonly string[]).includes(line.groupId ?? "") && line.frequency === "monthly") ||
        // (The Taskbook's extra staff hours and holiday hours are pay too: taskbookCosts.)
        line.id.includes(":taskbook-staff-");
    const salaries = zeros();
    const headcount = zeros();
    // (Each card's pay as one stream, its extra hours and overtime with it, for the employer's own costs: EmployerCosts.ts.)
    const streams = new Map<string, PayStream>();
    counted.filter(isPay).forEach(line => {
        const paid = costSchedule(line, start);
        // (A Staff card's overtime is more of its pay, never another person: holidays 9, Questions 19 s4.20.)
        const extra = line.id.endsWith(":overtime") || line.id.includes(":taskbook-staff-");
        const people = extra ? 0 : line.id.startsWith("salary-") ? 1 : Math.max(1, line.quantity ?? 1);
        paid.forEach((amount, index) => {
            salaries[index] += amount;
            headcount[index] += amount > 0 ? people : 0;
        });
        const cardId = line.id.startsWith("salary-") ? line.id : line.id.split(":")[0];
        const stream = streams.get(cardId) ?? { id: cardId, name: "", people: 0, director: line.id.startsWith("salary-"), months: zeros() };
        streams.set(cardId, {
            ...stream,
            name: extra ? stream.name : line.name,
            people: Math.max(stream.people, people),
            months: stream.months.map((amount, index) => amount + (paid[index] ?? 0))
        });
    });
    /* THE EMPLOYER'S OWN COSTS, BY COUNTRY (Questions 19 s4.28): each card's employer tax, a line of its own; on-costs are their total. */
    // (Each Staff card's contract, read from the Taskbook: holiday pay follows it, Questions 19 s4.29. Public holidays only lower one week, so none are read.)
    const planDay = start.year + "-" + String(start.month).padStart(2, "0") + "-01";
    for (const [cardId, stream] of streams) {
        if (!stream.director) {
            streams.set(cardId, { ...stream, ...staffContract(capability, cardId, input.country ?? "", new Set(), planDay) });
        }
    }
    const employerLines = employerCosts([...streams.values()], { country: input.country ?? "", place: input.place ?? "", legalForm: input.legalForm ?? "", activity: input.activity ?? "", start });
    const onCosts: CalculatedLine = { id: "on-costs", label: "Employer on-costs", values: salaries.map((_, index) => round(employerLines.reduce((sum, line) => sum + (line.values[index] ?? 0), 0))) };

    const keyPersonCards = counted.filter(line => line.costOption === "key-person-health");
    // (The card's own price for each person: no Settings figure repeats it, owner 2026-12-14, "optimise".)
    const perEmployee = keyPersonCards.length > 0 ? parseAmount(keyPersonCards[0].amountText) : null;
    const employeeInsurance: CalculatedLine = {
        id: "employee-insurance",
        label: "Key-person & health insurance",
        values: keyPersonCards.length > 0 ? headcount.map(people => round(people * (perEmployee ?? 0))) : zeros()
    };

    /* Channel fees, royalties and partner commissions (X4, X5): a Percentage cost is a rate of the revenue it follows, a calculated COGS line. */
    const organisationCurrency = countryCurrency(input.country ?? "");
    const percentageLines: CalculatedResult["percentageLines"] = [];
    const kindOf = (line: CostLine) => line.costOption === "royalty-on-sales" ? "royalty"
        : line.costOption === "affiliate-commission" || line.costOption === "sales-agents" ? "commission"
            : "channel-fee";
    // (A FEE FOLLOWS WHERE THEY PAY, A COMMISSION ITS SOURCE (owner, 2026-11-17 09:09, option (a)): a fee -- a marketplace's, a payment service's -- is charged on
    // what is paid at its subchannels; a commission, a royalty, or a cost held by referral and affiliate subchannels only, on what the Customer Sources naming them make.)
    const links = input.engagement?.channelResources ?? [];
    const allChannels = (input.engagement?.segments ?? []).flatMap(segment => segment.channels);
    const heldByReferrals = (id: string) => referralOnly(links.filter(link => link.resourceId === id).map(link => allChannels.find(channel => channel.id === link.channelId)?.category ?? "").filter(Boolean));
    const percentCounted = counted.filter(line => line.billing === "percentage" || line.frequency === "usage-based");
    const noPriceFees = [...capability.offering.providers, ...capability.providers, ...capability.offering.professionals, ...capability.professionals]
        .filter(card => card.cost.frequency === "percent-revenue" && parseAmount(card.cost.price) === null && !counted.some(line => line.id === card.id))
        .filter(card => channelFeeRowFor(card.name, settings.channelFees, input.country ?? "") !== undefined);
    const feeIds = new Set([...percentCounted.filter(line => kindOf(line) === "channel-fee").map(line => line.id), ...noPriceFees.map(card => card.id)].filter(id => !heldByReferrals(id)));
    const paying = new Set(links.filter(link => feeIds.has(link.resourceId)).map(link => link.channelId));
    percentCounted.forEach(line => {
        const ids = line.offeringIds.length > 0 && !line.offeringIds.includes("*") ? line.offeringIds : [...flows.keys()];
        // (A rate of each Offering's own revenue: never shared out between them, owner, 2026-11-15 15:32.)
        const shares = revenueParts(line.id, ids, input.engagement, input.revenuePage, feeIds.has(line.id) ? paying : undefined, eventsAYear);
        const active = activeMonths(line, start);
        const table = channelFeeRowFor(line.name, settings.channelFees, input.country ?? "");
        // (The tax a marketplace adds to its fee, for a business not registered for it: feeTaxFactor.)
        const taxed = table ? feeTaxFactor(table, input.notTaxRegistered === true, new Date(), input.taxPlace) : 1;
        // (A FEE'S RATE (%) COUNTS (owner's go 2027-01-02 17:40 UTC+2, change 10): a rate typed on the card is the founder's own deal and replaces the table's rate;
        // the table's fixed fee each order still counts. An empty cell takes the table's rate, which the cell shows grey.)
        const typed = parseAmount(line.amountText);
        const percent = typed !== null && typed > 0 ? typed : table ? ((settingNumber(table.commission) ?? 0) + (settingNumber(table.chargeback) ?? 0)) * taxed : rateOf(line, settings);
        // (A fixed fee in another currency is left out of the totals, and said so: foreignFixedFee.)
        const fixed = table && !foreignFixedFee(table, organisationCurrency) ? (settingNumber(table.fixedFee) ?? 0) * taxed : 0;
        const foreign = table ? foreignFeeNote(table, organisationCurrency) : null;
        if (foreign && !notes.includes(line.name + ": " + foreign)) {
            notes.push(line.name + ": " + foreign);
        }
        const tax = table ? feeTaxNote(table, input.notTaxRegistered === true, new Date(), input.taxPlace) : null;
        if (tax && !notes.includes(line.name + ": " + tax)) {
            notes.push(line.name + ": " + tax);
        }
        if (percent === null) {
            notes.push(line.name + ": no rate is given, and Settings have none for its option.");
            return;
        }
        const values = zeros();
        const byOffering: Record<string, number[]> = {};
        ids.forEach(id => {
            const flow = flows.get(id);
            if (flow) {
                const own = byOffering[id] ??= zeros();
                for (let index = 0; index < MODEL_MONTHS; index++) {
                    if (active[index]) {
                        const amount = (flow.revenue[index] * percent / 100 + flow.orders[index] * fixed) * monthPart(shares[id], flow, index);
                        values[index] += amount;
                        own[index] += amount;
                    }
                }
            }
        });
        percentageLines.push({ id: line.id, label: line.name, kind: kindOf(line), values: values.map(round), byOffering });
    });

    /* A PAYMENT SERVICE'S OR A MARKETPLACE'S CARD WITH NO PRICE (owner, 2026-11-15 16:37: "a payment service's fee should reach the forecast through its fee row"): a
       "% of revenue" partner or supplier card whose name takes the country's row of the Channel Fee Table is charged from that row -- the cards the answers make
       carry no price --, on its Offerings' revenue through its subchannels, from its Start to its End. A card with a price is a line of its own above, so it is never
       charged twice. */
    noPriceFees
        .forEach(card => {
            const row = channelFeeRowFor(card.name, settings.channelFees, input.country ?? "")!;
            const ids = card.offeringIds.length > 0 && !card.offeringIds.includes("*") ? card.offeringIds : [...flows.keys()];
            const shares = revenueParts(card.id, ids, input.engagement, input.revenuePage, feeIds.has(card.id) ? paying : undefined, eventsAYear);
            const active = activeMonths({ startDate: card.startDate, endDate: card.endDate } as CostLine, start);
            const taxed = feeTaxFactor(row, input.notTaxRegistered === true, new Date(), input.taxPlace);
            const percent = ((settingNumber(row.commission) ?? 0) + (settingNumber(row.chargeback) ?? 0)) * taxed;
            const fixed = foreignFixedFee(row, organisationCurrency) ? 0 : (settingNumber(row.fixedFee) ?? 0) * taxed;
            const foreign = foreignFeeNote(row, organisationCurrency);
            if (foreign && !notes.includes(card.name + ": " + foreign)) {
                notes.push(card.name + ": " + foreign);
            }
            const tax = feeTaxNote(row, input.notTaxRegistered === true, new Date(), input.taxPlace);
            if (tax && !notes.includes(card.name + ": " + tax)) {
                notes.push(card.name + ": " + tax);
            }
            const values = zeros();
            const byOffering: Record<string, number[]> = {};
            ids.forEach(id => {
                const flow = flows.get(id);
                if (flow) {
                    const own = byOffering[id] ??= zeros();
                    for (let index = 0; index < MODEL_MONTHS; index++) {
                        if (active[index]) {
                            const amount = (flow.revenue[index] * percent / 100 + flow.orders[index] * fixed) * monthPart(shares[id], flow, index);
                            values[index] += amount;
                            own[index] += amount;
                        }
                    }
                }
            });
            percentageLines.push({ id: card.id, label: card.name, kind: "channel-fee", values: values.map(round), byOffering });
        });

    /* A MARKETPLACE WITH NO FEE CARD (owner, 2026-12-14 10:27 UTC+2: "we need to find a way to calculate the fees per marketplace"): a Marketplace subchannel
       named after a row of the Channel Fee Table (Etsy, eBay, Amazon) that holds no fee card of its own takes its fee all the same -- the marketplace keeps it
       from every sale --, charged from that row on what is paid there (offeringPayingRevenue), each marketplace once, from the first month. A fee card on the
       subchannel is charged above instead, so never twice.
       ITS SELLING PLAN AND JOINING FEE (marketplacePlan): with a fee card or without, a marketplace sold through pays its plan each month -- the amount per item
       sold or the monthly plan, whichever is less that month -- and its joining fee in the first month it sells, with the tax a business not registered pays. */
    if (input.engagement) {
        const engagement = input.engagement;
        const marketplaces = engagement.segments.flatMap(segment => segment.channels)
            .filter(channel => channel.category.trim() === MARKETPLACE_CHANNEL_CATEGORY && channel.name.trim() !== "");
        const names = [...new Set(marketplaces.map(channel => channel.name.trim()))];
        // (EACH SALE PAYS WHERE IT IS MADE (D9): the marketplace's part of an ordinary month's sales and of an event's, offeringPayingSplit.)
        const split = names.length > 0 ? offeringPayingSplit(engagement.demand, [...flows.keys()], engagement.segments, paying, eventsAYear) : {};
        names.forEach(name => {
            const row = channelFeeRowFor(name, settings.channelFees, input.country ?? "");
            if (!row) {
                return;
            }
            const key = MARKETPLACE_CHANNEL_CATEGORY + "\u0001" + name;
            const shareOf = (offeringId: string): MonthShare | undefined => {
                const entry = split[offeringId];
                return entry ? { ordinary: entry.ordinary[key] ?? 0, event: entry.event[key] ?? 0, eventShare: entry.eventShare } : undefined;
            };
            const taxed = feeTaxFactor(row, input.notTaxRegistered === true, new Date(), input.taxPlace);
            const taxNote = feeTaxNote(row, input.notTaxRegistered === true, new Date(), input.taxPlace);
            const note = (text: string | null) => {
                if (text && !notes.includes(name + ": " + text)) {
                    notes.push(name + ": " + text);
                }
            };
            const coveredByCard = marketplaces.some(channel => channel.name.trim() === name && paying.has(channel.id));
            if (!coveredByCard) {
                const percent = ((settingNumber(row.commission) ?? 0) + (settingNumber(row.chargeback) ?? 0)) * taxed;
                const fixed = foreignFixedFee(row, organisationCurrency) ? 0 : (settingNumber(row.fixedFee) ?? 0) * taxed;
                note(foreignFeeNote(row, organisationCurrency));
                note(taxNote);
                const values = zeros();
                const byOffering: Record<string, number[]> = {};
                flows.forEach((flow, offeringId) => {
                    const share = shareOf(offeringId);
                    if (share && (share.ordinary > 0 || share.event > 0)) {
                        const own = byOffering[offeringId] ??= zeros();
                        for (let index = 0; index < MODEL_MONTHS; index++) {
                            const amount = (flow.revenue[index] * percent / 100 + flow.orders[index] * fixed) * monthPart(share, flow, index);
                            values[index] += amount;
                            own[index] += amount;
                        }
                    }
                });
                if (values.some(value => value > 0)) {
                    percentageLines.push({ id: "marketplace-fee:" + name.toLowerCase(), label: name + " fees", kind: "channel-fee", values: values.map(round), byOffering });
                }
            }
            const plan = marketplacePlan(row.channel, row.country || "GB");
            if (!plan) {
                return;
            }
            const items = zeros();
            const itemsBy: Record<string, number[]> = {};
            flows.forEach((flow, offeringId) => {
                const share = shareOf(offeringId);
                const own = itemsBy[offeringId] = zeros();
                for (let index = 0; index < MODEL_MONTHS; index++) {
                    items[index] += flow.units[index] * monthPart(share, flow, index);
                    own[index] += flow.units[index] * monthPart(share, flow, index);
                }
            });
            const first = items.findIndex(count => count > 0.0001);
            if (first < 0) {
                return;
            }
            const values = items.map((count, index) => {
                const monthly = count > 0.0001 ? Math.min(plan.perItem !== undefined ? plan.perItem * count : Infinity, plan.monthly ?? Infinity) : 0;
                return ((Number.isFinite(monthly) ? monthly : 0) + (index === first ? plan.joining ?? 0 : 0)) * taxed;
            });
            note(plan.note);
            // (The plan's cost by the Offerings' items sold there that month; the joining fee by the items of its first month.)
            const byOffering = Object.fromEntries(Object.entries(itemsBy).map(([id, own]) =>
                [id, values.map((amount, index) => items[index] > 0.0001 ? amount * own[index] / items[index] : index === first ? amount * own[first] / items[first] : 0)]));
            percentageLines.push({ id: "marketplace-plan:" + name.toLowerCase(), label: name + (plan.joining !== undefined && plan.perItem === undefined && plan.monthly === undefined ? " joining fee" : " selling plan"), kind: "channel-fee", values: values.map(round), byOffering });
        });
    }

    /* Assets (X1, X2): what the rules capitalise, with the services bundled into it. */
    const assets: CapitalisedAsset[] = [];
    counted.filter(line => !line.capitalisedInto).forEach(line => {
        const split = natureOf(line);
        const capitalised = split.before?.nature === "capex" || split.after === "capex";
        if (!capitalised || line.amount === null) {
            return;
        }
        const services = counted.filter(entry => entry.capitalisedInto === line.id).reduce((sum, entry) => sum + (entry.amount ?? 0), 0);
        const intangible = line.billing === "lump-sum";
        const years = intangible
            ? settingNumber(line.amortisationYears ?? "") ?? amortisationOfCostOption(settings, line.costOption ?? "")
            : settingNumber(line.usefulLife ?? "") ?? usefulLifeOf(settings, line.groupId ?? "", input.country ?? "");
        if (years === null || years <= 0) {
            notes.push((line.name || "An asset") + ": no " + (intangible ? "amortisation period" : "useful life") + " is given, and Settings have none for its group: no " + (intangible ? "amortisation" : "depreciation") + ".");
        }
        assets.push({
            id: line.id,
            name: line.name,
            kind: intangible ? "intangible" : "physical",
            cost: round(line.amount + services),
            paidIndex: Math.max(0, monthIndexOf(line.startDate ?? "", start) ?? 0),
            years: years !== null && years > 0 ? years : null,
            toCogs: line.place === "offering"
        });
    });

    /* Depreciation and amortisation: cost / life, from the Opening Date for an asset bought before it and from the month it is ready for one bought after it. */
    const depreciation = { opex: zeros(), cogs: zeros() };
    const amortisation = { opex: zeros(), cogs: zeros() };
    const assetLine = (asset: CapitalisedAsset) => lines.find(line => line.id === asset.id) as CostLine;
    assets.forEach(asset => {
        if (asset.years === null) {
            return;
        }
        const line = assetLine(asset);
        const opening = openingIndex ?? 0;
        const first = Math.max(asset.paidIndex, opening);
        const ends = monthIndexOf(line.endDate ?? "", start);
        const into = asset.kind === "intangible" ? amortisation : depreciation;
        const target = asset.toCogs ? into.cogs : into.opex;
        const monthly = asset.cost / (asset.years * 12);
        for (let index = Math.max(0, first); index < MODEL_MONTHS && index < first + Math.round(asset.years * 12) && (ends === null || index <= ends); index++) {
            target[index] += monthly;
        }
    });

    /*
        OPENING STOCK AT COST (C14, X11; owner's go 2026-12-21 13:45 UTC+2, "Plan: opening stock in Tiles" C3). The cash of the stock cards dated before the
        opening is bought on their Start dates. Each Offering's stock reaches COGS by its own unit cost, never an average of every stock card:
        - Materials: what one sale uses of each stock card linked to it (the line's own cost a sale, DV17), drawn from what was bought until it runs out.
        - Made units (openingStock, C1) also carry the production overhead of the weeks before the opening at normal capacity: the space and the Unit's
          monthly costs, the Offering's share by delivery hours, over what its routine Production cards make in an average month. It is moved out of the
          Pre-Operating Expenses into the stock on the opening month (`absorbed`), never more than was paid before the opening.
        - The materials drawn from the stock are taken off the sales' variable costs (`covered`), so a unit sold from stock never pays for its materials twice.
    */
    const purchased = zeros();
    const released = zeros();
    const absorbed = zeros();
    const covered = zeros();
    const stockLines = counted.filter(line => natureOf(line).before?.nature === "inventory");
    stockLines.forEach(line => {
        const at = Math.max(0, monthIndexOf(line.startDate ?? "", start) ?? 0);
        purchased[at] += natureOf(line).before?.amount ?? 0;
    });
    const firstSale = Math.max(0, openingIndex ?? 0);
    const units = input.openingStock ? openingStock(capability, input.openingStock.physical, openingDate, input.openingStock.place) : {};
    const weights = input.engagement ? offeringShareWeights(capability.delivery, input.engagement.demand, input.revenuePage.streams, (id, places) => peopleASession(capability, id, places)).hours : {};
    const totalWeight = Object.values(weights).reduce((sum, hours) => sum + hours, 0);
    // (The production overhead: the space and the Unit cards' recurring costs paid before the opening, written off as Pre-Operating Expenses.)
    const overheadLines = counted.filter(line => natureOf(line).before?.nature === "pre-operating" && (
        (line.place === "infrastructure" && OVERHEAD_GROUPS.includes(line.groupId ?? "")) ||
        (line.place === "offering" && PRODUCTION_UNIT_GROUPS.includes(line.groupId ?? ""))));
    const overheadMonth = overheadLines.reduce((sum, line) => sum + monthlyEquivalent(line.amount ?? 0, line.frequency), 0);
    const overheadBefore = overheadLines.reduce((sum, line) => sum + (natureOf(line).before?.amount ?? 0), 0);
    const offeringIds = new Set<string>([...stockLines.flatMap(line => line.offeringIds.filter(id => id !== "*")), ...Object.keys(units)]);
    let absorbedTotal = 0;
    const coveredBy: Record<string, number[]> = {};
    offeringIds.forEach(offeringId => {
        const own = stockLines.filter(line => line.offeringIds.includes(offeringId));
        // (A stock card's cash is shared by the Offerings it is linked to; what one sale uses of it is each Offering's in full, as the forecast's own.)
        let materialsHeld = own.reduce((sum, line) => sum + (natureOf(line).before?.amount ?? 0) / Math.max(1, line.offeringIds.length), 0);
        // (A card priced a unit costs each sale its own cost a sale, which the sales' variable costs also carry; a card bought whole, its card price.)
        const perSale = (line: CostLine) => (isPerUnitFrequency(line.frequency) ? line.amount ?? 0 : line.unitAmount ?? line.amount ?? 0) * fallingFactor(line, offeringId, input.revenuePage);
        const materialsPerUnit = own.reduce((sum, line) => sum + perSale(line), 0);
        const runningPast = own.filter(line => isPerUnitFrequency(line.frequency)).reduce((sum, line) => sum + perSale(line), 0);
        let stock = units[offeringId] ?? 0;
        const share = totalWeight > 0 ? (weights[offeringId] ?? 0) / totalWeight : 1;
        const normal = productionLimit(capability, offeringId)?.sales ?? 0;
        const made = capability.offering.activities.some(activity => activity.category === "production" && activity.offeringIds.length === 1 && activity.offeringIds[0] === offeringId);
        const overheadPerUnit = made && stock > 0 && normal > 0 ? overheadMonth * share / normal : 0;
        // (Moved on the opening month, which must be inside the plan and after its first month: the Pre-Operating Expenses are written off then.)
        const opens = openingIndex !== null && openingIndex > 0 && openingIndex < MODEL_MONTHS ? openingIndex : null;
        let overheadHeld = opens === null ? 0 : Math.min(stock * overheadPerUnit, Math.max(0, overheadBefore * share - absorbedTotal));
        if (opens !== null && overheadHeld > 0.005) {
            absorbedTotal += overheadHeld;
            absorbed[opens] += overheadHeld;
        } else {
            overheadHeld = 0;
        }
        const sold = flows.get(offeringId)?.units ?? zeros();
        for (let index = firstSale; index < MODEL_MONTHS; index++) {
            const unitsSold = sold[index];
            if (unitsSold <= 0 || (materialsHeld <= 0.005 && overheadHeld <= 0.005)) {
                continue;
            }
            const fromStock = Math.min(stock, unitsSold);
            stock -= fromStock;
            const materials = Math.min(materialsHeld, unitsSold * materialsPerUnit);
            const overhead = Math.min(overheadHeld, fromStock * overheadPerUnit);
            materialsHeld -= materials;
            overheadHeld -= overhead;
            released[index] += materials + overhead;
            covered[index] += materialsPerUnit > 0 ? materials * runningPast / materialsPerUnit : 0;
            coveredBy[offeringId] = coveredBy[offeringId] ?? zeros();
            coveredBy[offeringId][index] += materialsPerUnit > 0 ? materials * runningPast / materialsPerUnit : 0;
        }
    });
    for (let index = 0; index < MODEL_MONTHS; index++) {
        released[index] = round(released[index]);
        absorbed[index] = round(absorbed[index]);
        covered[index] = round(covered[index]);
    }

    const stock = materialOrders(input, counted, natureOf, coveredBy);

    /* The Startup and Pre-Operating Expenses written off in the first operating month (X12). */
    const startupLineIds = counted.filter(line => {
        const before = natureOf(line).before;
        return before !== null && (before.nature === "startup" || before.nature === "pre-operating");
    }).map(line => line.id);

    // (C3, BY DAYS: the part of a Startup or Pre-Operating line paid before the opening month that covers days from the opening on -- rent paid on 17 March
    // for 17 March to 16 April -- is the first trading month's cost, not written off with the rest.)
    const prepaidAtOpening: Record<string, number> = {};
    if (openingIndex !== null && openingIndex > 0) {
        counted.filter(line => startupLineIds.includes(line.id) && line.frequency === "monthly").forEach(line => {
            const paidBefore = costSchedule(line, start).slice(0, openingIndex).reduce((sum, amount) => sum + amount, 0);
            const prepaid = round(paidBefore - (natureOf(line).before?.amount ?? paidBefore));
            if (prepaid > 0.005) {
                prepaidAtOpening[line.id] = prepaid;
            }
        });
    }

    const replaced = keyPersonCards.map(line => line.id);
    // (Wholly before the opening: a stock line that runs on after it is a cost like any other from then.)
    const inventoryLineIds = stockLines.filter(line => natureOf(line).after === null).map(line => line.id);

    return {
        openingIndex,
        onCosts,
        employerLines,
        employeeInsurance,
        percentageLines,
        assets,
        depreciation: { opex: depreciation.opex.map(round), cogs: depreciation.cogs.map(round) },
        amortisation: { opex: amortisation.opex.map(round), cogs: amortisation.cogs.map(round) },
        inventory: { purchased, released, absorbed, covered, ...stock },
        startupLineIds,
        prepaidAtOpening,
        inventoryLineIds,
        replaced,
        // (Page 4's Plan Settings own the rate: Records 2, section 5.5.6.)
        incomeTaxRate: fromFoundationRate,
        notes
    };

}

/**
 * HOW LONG THE OPENING STOCK LASTS (owner, 2026-12-14 07:40 UTC+2, point 4, "keep stock small"): the months from the first sale until the stock bought before
 * the opening has all reached the cost of sales at the expected sales; null where none is bought, or where it is not used up within the plan.
 */
export function openingStockMonths(inventory: { purchased: readonly number[]; released: readonly number[]; absorbed?: readonly number[] }): number | null {
    const bought = inventory.purchased.reduce((sum, amount) => sum + amount, 0) + (inventory.absorbed ?? []).reduce((sum, amount) => sum + amount, 0);
    if (bought <= 0.005) {
        return null;
    }
    const first = inventory.released.findIndex(amount => amount > 0);
    if (first < 0) {
        return null;
    }
    let used = 0;
    for (let index = first; index < inventory.released.length; index++) {
        used += inventory.released[index];
        if (used >= bought - 0.01) {
            return index - first + 1;
        }
    }
    return null;
}

/** One order of a stock card's materials (S2). */
interface SupplierDelivery {
    supplierId: string;
    /** The plan month (from 0) the orders are placed. */
    month: number;
    /** The plan month (from 0) they are delivered. */
    arrives: number;
    amount: number;
}

interface MaterialOrder {
    lineId: string;
    /** The Supplier card the stock card names, if any. */
    supplierId: string | null;
    /** The plan month (from 0) the order is placed. */
    month: number;
    /** The plan month (from 0) it is delivered, its Lead weeks later: On delivery pays it then, a supplier's Paid terms move it from there (S1). */
    arrives: number;
    units: number;
    amount: number;
}

/** About a month's days, for Lead weeks in months. */
const DAYS_A_MONTH = 365.25 / 12;

/**
 * A SUPPLIER'S DELIVERY CHARGE (S2 of the delivery and supplier terms proposal, owner's pick 2026-12-29 00:26 UTC+2): a Producers & Wholesalers card's Delivery
 * charge is charged once for its orders placed in the same month, unless their value together reaches its Free over (suppliers often deliver free above an order
 * value: NI Business Info, "Negotiating supplier contracts"). An empty Free over always charges.
 */
function supplierDeliveries(orders: readonly MaterialOrder[], suppliers: readonly { id: string; extras: Partial<Record<string, string>> }[]): SupplierDelivery[] {
    const out: SupplierDelivery[] = [];
    const groups = new Map<string, { supplierId: string; month: number; arrives: number; value: number }>();
    orders.forEach(order => {
        if (order.supplierId === null) {
            return;
        }
        const key = order.supplierId + ":" + order.month;
        const group = groups.get(key) ?? { supplierId: order.supplierId, month: order.month, arrives: order.arrives, value: 0 };
        group.value += order.amount;
        group.arrives = Math.max(group.arrives, order.arrives);
        groups.set(key, group);
    });
    groups.forEach(group => {
        const supplier = suppliers.find(entry => entry.id === group.supplierId);
        const charge = Number.parseFloat(supplier?.extras["delivery-charge"] ?? "");
        const freeOver = Number.parseFloat(supplier?.extras["free-over"] ?? "");
        if (!Number.isFinite(charge) || charge <= 0 || (Number.isFinite(freeOver) && freeOver > 0 && group.value >= freeOver - 1e-9)) {
            return;
        }
        out.push({ supplierId: group.supplierId, month: group.month, arrives: group.arrives, amount: round(charge) });
    });
    return out;
}

/**
 * MONEY FOLLOWS STOCK (S2; owner's go 2026-12-28 13:47 UTC+2, "start the stock line", the doc "Stock in Tiles"): the materials of what is made after the
 * opening are bought for the making, not for the sales.
 * - Each Physical product's stock line (stockLines) gives the units made each month. Each stock card priced a unit and linked to it (Materials & Stock,
 *   per unit) is ordered for them its Supplier's Lead weeks ahead (rounded to whole months), never less than the card's Min order; what an order leaves
 *   over serves the next months. What the opening stock's cards bought beyond the opening stock is used first.
 * - The units sold from the making take their materials out of the stock (`used`, the part the opening stock does not cover); the units given away take
 *   theirs too, as a cost when given (`given`).
 * So the cost of sales stays the units sold at their cost, while the cash pays for the orders and the balance sheet holds the materials not yet sold.
 */
function materialOrders(
    input: CalculationInput,
    counted: readonly CostLine[],
    natureOf: (line: CostLine) => ReturnType<typeof natureSplitOf>,
    coveredBy: Readonly<Record<string, number[]>>
): Pick<CalculatedResult["inventory"], "bought" | "used" | "given" | "orders" | "deliveries" | "orderedLineIds"> {
    const bought = zeros();
    const used = zeros();
    const given = zeros();
    const orders: MaterialOrder[] = [];
    const orderedLineIds: string[] = [];
    const { capability, foundation } = input;
    const start = foundation.planStart;
    const opening = input.openingStock ? { date: input.openingStock.date, physical: input.openingStock.physical, place: input.openingStock.place } : undefined;
    if (!opening || !input.openingDate) {
        return { bought, used, given, orders, deliveries: [], orderedLineIds };
    }
    const length = Math.min(MODEL_MONTHS, planLength(foundation));
    const lines = stockLines({ capability, revenuePage: input.revenuePage, planStart: start, length, opening, gifts: giftsOf(input.engagement?.demand) });
    const suppliers = [...capability.providers, ...capability.offering.providers];
    Object.values(lines).forEach(line => {
        // (A stock card with its own price, or one whose main status is Partners & Suppliers: its price is then its supplier's card, per unit.)
        const partnered = capability.offering.resources.filter(slot => slot.group === "materials-stock" && isPartnered(slot.status) && slot.providerId
            && slot.offeringIds.includes(line.offeringId));
        const slotOf = (cost: CostLine) => capability.offering.resources.find(entry => entry.id === cost.id)
            ?? partnered.find(slot => slot.providerId === cost.id.split(":")[0]);
        const cards = counted.filter(cost => cost.place === "offering" && isPerUnitFrequency(cost.frequency) && cost.offeringIds.includes(line.offeringId)
            && (cost.groupId === "materials-stock" || partnered.some(slot => slot.providerId === cost.id.split(":")[0])));
        if (cards.length === 0) {
            return;
        }
        const perUnit = cards.reduce((sum, cost) => sum + (cost.amount ?? 0) * fallingFactor(cost, line.offeringId, input.revenuePage), 0);
        cards.forEach(cost => {
            orderedLineIds.push(cost.id);
            // (A box bought only for the throws sent, a bag only for those handed over: Questions 18 s3, S1.)
            const amount = (cost.amount ?? 0) * fallingFactor(cost, line.offeringId, input.revenuePage);
            const slot = slotOf(cost);
            // (Its supplier: the card's own, or the one a second status names, "Partners & Suppliers" beside its cost.)
            const supplierId = supplierIdOf(slot);
            const supplier = suppliers.find(entry => entry.id === supplierId);
            const weeks = Number.parseFloat(supplier?.leadWeeks ?? "");
            const ahead = Number.isFinite(weeks) && weeks > 0 ? Math.round(weeks * 7 / DAYS_A_MONTH) : 0;
            // (What the card bought before the opening beyond what the opening stock used: its units left over.)
            const before = natureOf(cost).before?.nature === "inventory" ? (natureOf(cost).before?.amount ?? 0) / Math.max(1, cost.offeringIds.length) : 0;
            let held = amount > 0 ? Math.max(0, before / amount - line.opening) : 0;
            line.months.forEach((month, index) => {
                if (month.made <= 1e-9 || amount <= 0) {
                    return;
                }
                const short = month.made - held;
                const units = short > 1e-9 ? Math.max(short, cost.minimumOrder ?? 0) : 0;
                held += units - month.made;
                if (units > 0) {
                    const at = Math.max(0, index - ahead);
                    bought[at] += units * amount;
                    orders.push({ lineId: cost.id, supplierId: supplier?.id ?? null, month: at, arrives: index, units, amount: round(units * amount) });
                }
            });
        });
        // (The materials of what is sold beyond what the opening stock's materials covered, and of what is given away.)
        line.months.forEach((month, index) => {
            used[index] += Math.max(0, month.sold * perUnit - (coveredBy[line.offeringId]?.[index] ?? 0));
            given[index] += month.given * perUnit;
        });
    });
    return { bought: bought.map(round), used: used.map(round), given: given.map(round), orders, deliveries: supplierDeliveries(orders, suppliers), orderedLineIds };
}

/**
 * THE SHARE OF AN OFFERING'S UNITS A COST FALLS ON (Questions 18 s3, S1): a resource ticked on the posting activity only, the units sent (the stream's `sent`);
 * one ticked only on a studio, fair or visit activity, the rest; any other, every unit.
 */
export function fallingFactor(line: Pick<CostLine, "falls">, offeringId: string, revenuePage: FinancialSustainabilityValue): number {
    if (!line.falls) {
        return 1;
    }
    const stream = revenuePage.streams.find(entry => entry.offeringId === offeringId);
    const sent = stream ? sentShare(stream) : 1;
    return line.falls === "sent" ? sent : 1 - sent;
}
