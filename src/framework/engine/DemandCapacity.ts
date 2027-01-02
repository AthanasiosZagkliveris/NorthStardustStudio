/*
    DEMAND, CAPACITY, AND WHAT THEY SAY ABOUT EXPECTED SALES.

    Three questions the Business System keeps apart, each answered on
    its own page:
    - Sales Forecast (Customer Engagement): can enough customers
      be won, and from which sources? It gives each Offering's
      EXPECTED SALES.
    - Delivery (Infrastructure & Capability): can what is sold be
      delivered? It gives the effort each unit takes, and the founders'
      hours give the DELIVERABLE CAPACITY.
    - Sustainability turns expected sales into revenue, and
      compares the workload they bring with the capacity there is.

    A shortfall of capacity is reported, never "corrected": the sales
    forecast stays what the founder expects to sell, and the report
    says more capacity may be needed.

    Nothing here is required. An organization that enters no demand
    keeps entering its expected sales on Sustainability, and
    one that enters no hours simply sees no capacity check.
*/

import { parseAmount, parseDecimal } from "./financial/Amounts.ts";
import { asObject, asText, randomId } from "./answers/Readers.ts";

/* ==========================================================
   Small readers
========================================================== */

/** A number as typed: "40", "12.5", "12,5"; null when there is none. */
function readNumber(text: string | undefined): number | null {
    if (/[-−]/.test(text ?? "")) {
        return null;
    }
    return parseDecimal(text ?? "");
}

/* ==========================================================
   Sales Forecast
========================================================== */

/*
    THREE THINGS KEPT APART:
    - a CUSTOMER SOURCE is where sales come from: referrals, a sales
      funnel, repeat customers, contracts, a marketplace, or other;
    - its CALCULATION is how the sales from that source are estimated:
      a figure entered directly, or worked out from a few inputs;
    - the EXPECTED SALES are the sources added together: the one
      figure Sustainability uses for the Offering.

    An Offering bought every month until the customer cancels (a
    subscription, a retainer) is not another source: its sources give
    the new clients joining each month, and the share cancelling turns
    them into the active clients served at the normal level.
*/

interface DemandField {
    key: string;
    label: string;
    /** "number" as typed; "percent" of 100; "offering" another Offering of the plan, by its id; "frequency" one of REPEAT_FREQUENCIES, by its id. */
    kind: "number" | "percent" | "offering" | "frequency";
    placeholder: string;
    help: string;
}

interface DemandSourceType {
    id: string;
    label: string;
    /** When to choose it. */
    explanation: string;
    /** Its calculation's inputs; none for "Other", which is always entered directly. */
    fields: DemandField[];
    /** Only for an Offering sold one at a time: repeat purchases. */
    oneOffOnly?: boolean;
    /** Always worked out from its inputs: no figure entered instead (After another Offering). */
    alwaysCalculated?: boolean;
    /** Its short words, where its label is longer than its picker shows (Design 2 s4, "Column": a chosen option shows whole). */
    short?: string;
}

/**
 * HOW OFTEN A REPEAT CUSTOMER COMES BACK (Questions 18, section 3, R1, approved 2026-12-15): the frequency options of a Strategy Metric (Interface 3), each with the
 * purchases it makes in a year. A regular is counted over the first year: repeat sales a month = customers won a month x Buy Again (%) x purchases in a year,
 * the flow of each month's new regulars buying through their year.
 */
export const REPEAT_FREQUENCIES: readonly { id: string; label: string; perYear: number }[] = [
    { id: "weekly", label: "Weekly", perYear: 52 },
    { id: "monthly", label: "Monthly", perYear: 12 },
    { id: "quarterly", label: "Quarterly", perYear: 4 },
    { id: "semiannually", label: "Semiannually", perYear: 2 },
    { id: "annually", label: "Annually", perYear: 1 }
];

/** Where customers come from, each with the calculation that suits it. */
export const DEMAND_SOURCES: DemandSourceType[] = [
    {
        id: "referrals",
        label: "Referrals",
        explanation: "Customers introduced by partners or a network.",
        fields: [
            { key: "referrals", label: "Introductions / Month", kind: "number", placeholder: "e.g. 3", help: "Introductions expected each month." },
            { key: "buy", label: "Buy (%)", kind: "percent", placeholder: "e.g. 40", help: "The share of introductions that become a sale." }
        ]
    },
    {
        id: "funnel",
        label: "Sales funnel",
        explanation: "Customers found through outreach: prospects, some of them qualified, some of those buying.",
        fields: [
            { key: "prospects", label: "Prospects / Month", kind: "number", placeholder: "e.g. 40", help: "People or organisations reached each month who could buy: messages, enquiries, meetings." },
            { key: "qualified", label: "Qualified (%)", kind: "percent", placeholder: "e.g. 15", help: "The share that become a real opportunity: a call, a meeting, a request for a proposal." },
            { key: "buy", label: "Buy (%)", kind: "percent", placeholder: "e.g. 25", help: "The share of those opportunities that become a sale." }
        ]
    },
    {
        id: "repeat",
        label: "Repeat customers",
        explanation: "Customers already won who buy again. Count the repeat purchases only, never the customers a second time. An established business can enter its repeat sales a month directly.",
        oneOffOnly: true,
        fields: [
            { key: "again", label: "Buy Again (%)", kind: "percent", placeholder: "e.g. 30", help: "The share of the customers won through the other sources who buy again." },
            { key: "often", label: "Comes Back", kind: "frequency", placeholder: "Select", help: "How often they buy again, counted over their first year: Annually is once more." }
        ]
    },
    {
        // (RECOMMENDED BY CUSTOMERS (Questions 18, section 3, P2; owner, 2026-12-19 15:35 UTC+2): the people the customers already won recommend, worked out
        // from those customers as Repeat customers are, so they grow with them; introductions by partners or a network stay with Referrals.)
        id: "recommended",
        label: "Recommended by customers",
        short: "Recommended",
        explanation: "New customers your customers recommend you to. They are worked out from the customers the other sources win, so they grow with them. Introductions by partners or your network stay in Referrals.",
        alwaysCalculated: true,
        fields: [
            { key: "recommend", label: "Recommend (%)", kind: "percent", placeholder: "e.g. 10", help: "The share of your customers who recommend you, each to one person." },
            { key: "buy", label: "Buy (%)", kind: "percent", placeholder: "e.g. 30", help: "The share of the people recommended who buy." }
        ]
    },
    {
        id: "contracts",
        label: "Contracts or tenders",
        explanation: "Work won by bidding or proposing: tenders, pitches, framework contracts.",
        fields: [
            { key: "bids", label: "Bids / Year", kind: "number", placeholder: "e.g. 12", help: "Proposals or tenders submitted in a year." },
            { key: "win", label: "Won (%)", kind: "percent", placeholder: "e.g. 25", help: "The share of bids won." },
            { key: "units", label: "Units per Contract", kind: "number", placeholder: "1", help: "How many units of the Offering one contract is worth (1 if a contract is one project)." }
        ]
    },
    {
        id: "marketplace",
        // (Its id kept: "marketplace". Its name says what it counts, the visitors, wherever they come: owner, 2026-11-14 13:54, "Check the wording for each Customer Source".)
        label: "Visitors",
        explanation: "People who come to you and buy: a shop, a stall, a website, a marketplace listing. Use a rate that blends your channels: for example, a shop converts far more visitors than a website.",
        fields: [
            { key: "visitors", label: "Visitors / Month", kind: "number", placeholder: "e.g. 800", help: "People who visit the shop, stall, listing or site in a month." },
            { key: "buy", label: "Buy (%)", kind: "percent", placeholder: "e.g. 2", help: "The share of visitors who buy." }
        ]
    },
    {
        // (AFTER ANOTHER OFFERING (Questions 17, 7.5, approved 2026-12-15, C5): customers who move on from another Offering's sales -- an audit before a build,
        // a build before a retainer. Its sales follow the other Offering's, so they are never typed twice.)
        id: "crosssell",
        label: "After another Offering",
        explanation: "Customers who buy it after buying another of your Offerings: choose that Offering and the share who go on to this one.",
        alwaysCalculated: true,
        fields: [
            { key: "from", label: "After", kind: "offering", placeholder: "Select", help: "The Offering they buy first." },
            { key: "rate", label: "Cross-sell Rate (%)", kind: "percent", placeholder: "e.g. 40", help: "The share of that Offering's customers who go on to buy this one." }
        ]
    },
    {
        // (CAPACITY (Questions 18, section 3, R7, approved 2026-12-15): an Offering limited by places, chairs, tables or hours -- a class, a salon, a cafe --
        // sells the share of its capacity that is filled; the occupancy model of ProjectionHub and IdeaBuddy.)
        id: "capacity",
        label: "Capacity",
        explanation: "Sales limited by the places, chairs, tables or hours you have: the capacity a month and the share of it that is filled.",
        fields: [
            { key: "capacity", label: "Capacity / Month", kind: "number", placeholder: "e.g. 120", help: "The most you can sell in a month: places, seats or appointments." },
            { key: "filled", label: "Filled (%)", kind: "percent", placeholder: "e.g. 60", help: "The share of that capacity sold in a normal month." }
        ]
    },
    {
        id: "other",
        label: "Other",
        explanation: "Any other source: enter the figure and say what it rests on.",
        fields: []
    }
];

/**
 * TYPICAL RANGES IN A RATE'S "i" (Questions 2, rule 6; owner, 2026-11-17 00:10): only where a checked source supports them, each with its reference last, and the
 * placeholder the typical figure. Online shop visitors (a Visitors source through a Website channel), the whole funnel (its Buy (%) "i") and the tenders won. None for landing page enquiries,
 * cancellations, shop footfall, marketplaces, trials or buying again. One rate is filled in (`fill`): the online shop's, 2%, which the
 * founder changes when they know their own (owner, 2026-12-28 14:36 UTC+2, "Yes", for this field only). Every other figure stays empty.
 */
export const TYPICAL: readonly { type: string; key: string; channel?: (channel: { category: string; name: string }) => boolean; text: string; source: string; placeholder?: string; fill?: string }[] = [
    // (ONLINE SHOP VISITS THAT BUY (owner, 2026-12-28 14:36 UTC+2, "Yes": a rate filled in, explained in the "i", the founder can change it; Research 1 s2.1,
    // the journal rule). The Zurich survey leads: 369 shops, May to August 2022, 48% under 3% (9% under 1%, 39% at 1 to 2.9%), furniture and clothing lowest.
    // Studies of shops' own data support it: 1.89% on phones and 3.31% on computers (Yuen, Townsend and Tsiros, 2026, 2018 to 2022), 2.08% (Requena et al.,
    // 2018), 2.32% and 1.80% without a purchasing incentive (Fink and Graf, a shoe and a bed shop, February 2015). 2% is careful: a new shop has no
    // returning customers yet. None of them covers the six countries clearly, so one rate holds for all, and the "i" says so.)
    {
        type: "marketplace", key: "buy", channel: channel => channel.category === "Website" && channel.name.trim() !== "Landing Page",
        text: "About 2 in 100 visits end in a sale. A careful start, from studies of online shops between 2015 and 2022. Change it when you know your own.",
        source: "Based on: a survey of 369 online shops {onlineRetailerSurvey2022}, {mobileConversionGap}, {shopperIntentPrediction}, {inStoreMarketingConversion}.",
        placeholder: "e.g. 2",
        fill: "2"
    },
    {
        // (THE FUNNEL'S START (the proposal "Busy & quiet periods in the forecast", B8): a textbook's rule of thumb for a new business's outreach, named in the
        // "i" only; the placeholder and the figure stay the founder's.)
        type: "funnel", key: "buy",
        text: "Across the whole funnel, about 1 or 2 customers come from 20 prospects.",
        source: "Based on: {prospectsToCustomers}."
    },
    {
        type: "contracts", key: "win",
        text: "Small firms win about 1 tender in 4.",
        source: "Based on: a survey of 2,755 small firms {tenderWinRate}.",
        placeholder: "e.g. 25"
    }
];

/**
 * A source's field as its card shows it: its "i" (its help, then the typical range and its reference where one applies) and its placeholder (the typical
 * figure there). `channels` are the channels the source comes through; a range tied to a channel applies where every one of them fits it.
 */
export function demandFieldShown(type: string, field: { key: string; help: string; placeholder: string }, channels: readonly { category: string; name: string }[]): { help: string[]; placeholder: string } {
    const typical = TYPICAL.find(entry => entry.type === type && entry.key === field.key && (!entry.channel || (channels.length > 0 && channels.every(entry.channel))));
    const own = type === "marketplace" && field.key === "visitors" ? [field.help, VISITORS_OF_SEGMENT] : [field.help];
    return typical
        ? { help: [...own, typical.text, typical.source], placeholder: typical.placeholder ?? field.placeholder }
        : { help: own, placeholder: field.placeholder };
}

/**
 * THE RATES FILLED IN (TYPICAL `fill`; owner, 2026-12-28 14:36 UTC+2): a Visitors source through the founder's own online shop, with no Buy (%) typed, takes the
 * typical rate, read with the answers so the card and every figure show the same. A place of a source by place takes it where the place is the shop. A rate
 * the founder typed stays.
 */
export function withTypicalRates(demand: Readonly<Record<string, DemandValue>>, channels: readonly { id: string; category: string; name: string }[]): Record<string, DemandValue> {
    const filled = TYPICAL.filter(entry => entry.fill !== undefined);
    const channelOf = (id: string) => channels.find(channel => channel.id === id);
    const fits = (entry: (typeof TYPICAL)[number], list: readonly ({ category: string; name: string } | undefined)[]) =>
        !entry.channel || (list.length > 0 && list.every(channel => channel !== undefined && entry.channel!(channel)));
    return Object.fromEntries(Object.entries(demand).map(([offeringId, value]) => [offeringId, {
        ...value,
        sources: value.sources.map(source => {
            const inputs = { ...source.inputs };
            for (const entry of filled.filter(candidate => candidate.type === source.type)) {
                if (source.byPlace) {
                    for (const id of source.channelIds ?? [source.channelId]) {
                        const key = placeKey(entry.key, id);
                        if (inputs[key] === undefined && fits(entry, [channelOf(id)])) inputs[key] = entry.fill!;
                    }
                } else if (inputs[entry.key] === undefined && fits(entry, (source.group ? source.channelIds ?? [] : [source.channelId]).map(channelOf))) {
                    inputs[entry.key] = entry.fill!;
                }
            }
            return { ...source, inputs };
        })
    }]));
}

/** A Visitors figure is the Segment's own (Questions 18, section 3, P4): a place two Segments share is not counted in full twice. */
export const VISITORS_OF_SEGMENT = "Count only this Segment's visitors: a place shared with another Segment splits its visitors between them.";

/**
 * WHETHER AN OFFERING IS READY LATER THAN THE OPENING (the plan "Offering cards", section 5.8, 2026-12-22: "Can your customers buy it today?" left the card, its readers
 * moved to Ready From): its Ready From on Sales Forecast, where it is after the Opening Date's month; null where it is not, or either is not said.
 */
export function readyAfterOpening(demand: Readonly<Record<string, DemandValue>> | undefined, offeringId: string, openingDate: string): { month: string; year: string } | null {
    const ready = demand?.[offeringId]?.readyFrom;
    if (!ready || !/^\d{4}-\d{2}/.test(openingDate) || !Number(ready.year) || !Number(ready.month)) {
        return null;
    }
    return Number(ready.year) * 12 + Number(ready.month) > Number(openingDate.slice(0, 4)) * 12 + Number(openingDate.slice(5, 7)) ? ready : null;
}

/** The upper end of each band of "How many potential customers are there?" (`tam`); the mass market's lower end, its only figure. */
const MARKET_SIZE: Readonly<Record<string, number>> = { micro: 1000, boutique: 50000, mid: 500000, mass: 500000 };

/**
 * THE MARKET-SIZE CHECK (Questions 18, 2.3; owner, 2026-11-17): the customers a year the Expected Sales give (a one-off Offering's sales a month, a recurring one's
 * new clients a month, times 12) as a share of the Segment's market (`tam`, at its band's upper end, so a large share is a real warning). A check, never a
 * cap: nothing is changed by it. Null where either is unknown.
 */
export function marketShareOf(result: Pick<DemandResult, "expected" | "joining" | "recurring">, tam: string | undefined): number | null {
    const market = MARKET_SIZE[tam ?? ""];
    const monthly = result.recurring ? result.joining : result.expected;
    return !market || monthly === null || monthly <= 0 ? null : monthly * 12 / market * 100;
}

/**
 * AN EQUAL SHARE (the proposal "Busy & quiet periods in the forecast", B9; Mundy and Bullen, 2008): the market split equally between the business and its
 * direct competitors, 100% divided by their number plus one. A new business usually starts below it, as the others have their customers already.
 */
export function equalShare(direct: number): number {
    return 100 / (Math.max(0, direct) + 1);
}

/** The direct competitors of a Segment: a competitor card with no type chosen counts as direct, as its questions are asked. */
export function directCompetitors(competitors: readonly { type?: string }[] | undefined): number {
    return (competitors ?? []).filter(competitor => (competitor.type ?? "") === "" || competitor.type === "direct").length;
}

const percentWords = (share: number) => share < 1 ? "under 1%" : Math.round(share) + "%";

export function marketShareLine(result: Pick<DemandResult, "expected" | "joining" | "recurring">, tam: string | undefined,
    rivals?: { direct: number; crowded?: number }): string | null {
    const share = marketShareOf(result, tam);
    if (share === null) {
        return null;
    }
    const crowded = (rivals?.crowded ?? 0) >= 4;
    const line: string[] = [];
    if (rivals && share > equalShare(rivals.direct)) {
        const businesses = rivals.direct + 1;
        line.push("Your expected customers are " + percentWords(share) + " of the market you described, above an equal share among " + businesses + " businesses ("
            + percentWords(equalShare(rivals.direct)) + ").", (crowded ? "In a crowded market a" : "A") + " new business usually wins a smaller share.");
    } else {
        line.push("Your expected customers are " + percentWords(share) + " of the market you described.");
        if (crowded) {
            line.push("In a crowded market a new business usually starts with less than an equal share.");
        }
    }
    return line.join(" ");
}

/** One source of an Offering's customers, and how its sales are estimated. */
export interface DemandSource {
    id: string;
    /** One of DEMAND_SOURCES' ids; "" until chosen. */
    type: string;
    /** Worked out from the source's inputs, rather than entered directly. */
    calculate: boolean;
    /** Entered directly: sales (or new clients) a month. */
    estimate: string;
    /** The calculation's inputs, as typed, by key. */
    inputs: Record<string, string>;
    /** What the figure rests on: a test, an enquiry, past sales. */
    basis: string;
    /** The Page 2 channel (subchannel) this source's customers come through; "" while none is chosen. Each source card's Links are read from these. */
    channelId: string;
    /** An Other source's own name: the Other channel it comes from (owner, 2026-11-16 19:18). */
    name?: string;
    /** Made by the answers (withAnswerSources), as a channel is. A source saved before is kept as it is. */
    fromAnswers?: boolean;
    /**
     * A SOURCE OF A CHANNEL GROUP (owner, 2026-11-16 20:11): a Sales funnel or Referrals source for every Discover channel of one category -- "Social Media" for
     * Instagram, Pinterest and TikTok --, its figures entered once; `channelId` is then "" and its channels are `channelIds`.
     */
    group?: string;
    channelIds?: string[];
    /**
     * A VISITORS SOURCE BY PLACE (Questions 18, section 3, C1/R8, approved 2026-12-15): a line for each place people buy at, its figures in `inputs` keyed
     * "<figure>:<channel id>" -- Visitors / Month and Buy (%), or for a stockist (R6) Stockists, Orders / Month and Units / Order.
     */
    byPlace?: boolean;
}

/** A place's figure in a Visitors source by place: its key in `inputs`. */
export const placeKey = (figure: string, channelId: string) => figure + ":" + channelId;

/**
 * THE FIGURE OF AN EVENT'S PLACE (S7): a fair, a market or a pop-up is visited each time it runs, so its place counts Visitors / Event under this key, in
 * place of Visitors / Month; its sales come in the months its activity runs (eventRuns).
 */
export const EVENT_FIGURE = "event";

/**
 * THE FIGURE OF A FREE SAMPLE'S PLACE (the stock line's S8): the units given away a month, each Offering's own; the share of them who buy is its Buy (%). The
 * gifts leave the stock with no revenue (giftsOf).
 */
export const GIFT_FIGURE = "given";

/**
 * A place's GROWTH / YEAR (%) (owner, 2026-12-29 01:10 UTC+2, "increase them with a rate ... consistent presence on social media, and as physical store";
 * Questions 18 s3, G1): how much its sales grow in a year, typed once for the place; the level sales grow by it month by month (streamVolumes).
 */
export const GROWTH_FIGURE = "growth";

/** The "i" of Growth / Year (%): what it does, and that no study gives one shop's rate (Questions 18 s3, G1). */
export const GROWTH_HELP: readonly string[] = [
    "How much this place's sales grow in a year, as more people find you: a steady social media presence, reviews, the shop known in its street. The sales grow by it month by month from the first sales.",
    "A place people see keeps adding customers while the business is still little known: a shop window works as an advert where the brand is new.",
    "No study gives one shop's rate, so it is your own estimate. Leave it empty for sales that stay level."
];

/** EACH OFFERING'S GIFTS A MONTH (S8): its Visitors sources by place, every Free Sample place's Given Away / Month added up. */
export function giftsOf(demand: Readonly<Record<string, DemandValue | undefined>> | undefined): Record<string, number> {
    return Object.fromEntries(Object.entries(demand ?? {}).flatMap(([offeringId, entry]) => {
        const given = (entry?.sources ?? []).filter(source => source.type === "marketplace" && source.byPlace === true)
            .flatMap(source => Object.entries(source.inputs).filter(([key]) => key.startsWith(GIFT_FIGURE + ":")).map(([, text]) => readNumber(text) ?? 0))
            .reduce((sum, value) => sum + Math.max(0, value), 0);
        return given > 0 ? [[offeringId, given]] : [];
    }));
}

export interface DemandValue {
    sources: DemandSource[];
    /** Bought every month until the customer cancels: a subscription or retainer. */
    recurring: boolean;
    /** For a recurring Offering: the share of active clients cancelling a month, as typed. */
    cancel: string;
    /**
     * SAVED BEFORE 2026-11-12: the channels ticked as bringing these customers. Read, so old answers stay valid, but no longer asked or shown: the channels that
     * bring the customers are worked out from the sources (demandChannelIds; owner, 2026-11-12: "Fill it from the sources").
     */
    channelIds: string[];
    /** What the figures rest on, overall. */
    assumptions: string;
    /**
     * READY FROM (owner, 2026-11-17): for an Offering that is still an idea or still being built (O2), the month it is ready; its sales start then (withDemand
     * moves Sustainability's Begins to it where Begins is earlier). Read only while O2 says so.
     */
    readyFrom?: { month: string; year: string };
}

export function createDemand(): DemandValue {
    return { sources: [], recurring: false, cancel: "", channelIds: [], assumptions: "" };
}

export function createDemandSource(type = "", channelId = ""): DemandSource {
    return {
        id: randomId("source"),
        type,
        calculate: false,
        estimate: "",
        inputs: {},
        basis: "",
        channelId
    };
}

function asInputs(value: unknown): Record<string, string> {
    const inputs: Record<string, string> = {};
    for (const [key, entry] of Object.entries(asObject(value))) {
        const text = asText(entry);
        if (text.length > 0) {
            inputs[key] = text;
        }
    }
    return inputs;
}

function asDemandSource(value: unknown, position: number): DemandSource {
    const source = asObject(value);
    return {
        id: asText(source.id) || "source-" + (position + 1),
        type: DEMAND_SOURCES.some(type => type.id === source.type) ? asText(source.type) : "",
        calculate: source.calculate === true,
        estimate: asText(source.estimate),
        inputs: asInputs(source.inputs),
        basis: asText(source.basis),
        channelId: asText(source.channelId),
        ...(asText(source.name) ? { name: asText(source.name) } : {}),
        ...(source.fromAnswers === true ? { fromAnswers: true } : {}),
        ...(asText(source.group) ? { group: asText(source.group) } : {}),
        ...(Array.isArray(source.channelIds) && source.channelIds.length > 0 ? { channelIds: [...new Set(source.channelIds.map(asText).filter(Boolean))] } : {}),
        ...(source.byPlace === true ? { byPlace: true } : {})
    };
}

/**
 * THE CHANNELS THAT BRING AN OFFERING'S CUSTOMERS: each of its Customer Sources' channels, once, in the sources' order (owner, 2026-11-12: "Fill it from the
 * sources"). The ticks saved before (`channelIds`) are not read: this list wins. It feeds the cost per customer per channel (Questions 17, step two).
 */
export function demandChannelIds(demand: { sources: readonly { channelId: string; channelIds?: readonly string[] }[] }): string[] {
    return [...new Set(demand.sources.flatMap(source => [source.channelId, ...((source as { channelIds?: readonly string[] }).channelIds ?? [])]).filter(id => id !== ""))];
}

/**
 * Saved before an Offering could have several sources: one "model" and
 * its inputs. Each becomes the source it was, so nothing typed is lost:
 * a direct estimate becomes an "Other" figure, a subscription a
 * recurring Offering with its new clients as that figure, and a
 * customer base buying through the year its repeat sales a month.
 */
function legacySources(model: string, inputs: Record<string, string>): Pick<DemandValue, "sources" | "recurring" | "cancel"> {
    const one = (patch: Partial<DemandSource>): DemandSource[] => [{ ...createDemandSource(), id: "source-1", ...patch }];
    switch (model) {
        case "direct":
            return { sources: one({ type: "other", estimate: inputs.sales ?? "" }), recurring: false, cancel: "" };
        case "subscription":
            return { sources: one({ type: "other", estimate: inputs.joining ?? "" }), recurring: true, cancel: inputs.cancel ?? "" };
        case "repeat": {
            const [customers, perYear] = [readNumber(inputs.customers), readNumber(inputs.perYear)];
            const sales = customers !== null && perYear !== null ? String(round(customers * perYear / 12)) : "";
            return {
                sources: one({
                    type: "repeat",
                    estimate: sales,
                    basis: customers !== null && perYear !== null ? customers + " customers buying " + perYear + " times a year." : ""
                }),
                recurring: false,
                cancel: ""
            };
        }
        case "funnel":
        case "referrals":
        case "contracts":
        case "marketplace":
            return { sources: one({ type: model, calculate: true, inputs }), recurring: false, cancel: "" };
        default:
            return { sources: [], recurring: false, cancel: "" };
    }
}

export function asDemandValue(value: unknown): DemandValue {
    const source = asObject(value);
    const shape = Array.isArray(source.sources)
        ? {
            sources: source.sources.map(asDemandSource),
            recurring: source.recurring === true,
            cancel: asText(source.cancel)
        }
        : legacySources(asText(source.model), asInputs(source.inputs));
    return {
        ...shape,
        channelIds: Array.isArray(source.channelIds)
            ? [...new Set(source.channelIds.map(asText).filter(Boolean))]
            : [],
        assumptions: asText(source.assumptions),
        ...(asObject(source.readyFrom).month && asObject(source.readyFrom).year ? { readyFrom: { month: asText(asObject(source.readyFrom).month), year: asText(asObject(source.readyFrom).year) } } : {})
    };
}

/** Demand by Offering id, as stored with Customer Engagement. */
export function asDemandMap(value: unknown): Record<string, DemandValue> {
    const result: Record<string, DemandValue> = {};
    for (const [offeringId, entry] of Object.entries(asObject(value))) {
        if (offeringId.length > 0) {
            result[offeringId] = asDemandValue(entry);
        }
    }
    return result;
}

/** Whether anything has been recorded about how an Offering's customers come. */
export function hasDemand(demand: DemandValue | undefined): boolean {
    return (demand?.sources.length ?? 0) > 0;
}

interface DemandSourceResult {
    id: string;
    label: string;
    /** Sales (or new clients) a month from this source; null until complete. */
    expected: number | null;
    /** Sales at each run of an event (a fair, a market, a pop-up): its places' Visitors / Event x Buy (%), counted apart from the month (S7). */
    perEvent?: number;
    /** In words: how the figure was reached. */
    working: string;
    basis: string;
}

export interface DemandResult {
    /** Expected sales a month, or active customers for a recurring Offering; an event's sales counted at a twelfth of a year's runs. The money counts this. */
    expected: number | null;
    /** The expected figure as the pages show it: whole units, rounded up (wholeUp). */
    whole?: number;
    recurring: boolean;
    /** For a recurring Offering: new clients joining a month, all sources together. */
    joining: number | null;
    /** For a recurring Offering: months to reach nine tenths of the level. */
    monthsToNormal: number | null;
    /** Each source's part, in order. */
    sources: DemandSourceResult[];
    /**
     * EVENT SALES COME IN THE EVENT'S MONTH (the stock line's S7; owner's go 2026-12-28 13:47 UTC+2, "start the stock line"): what each run of an event sells,
     * its places' Visitors / Event x Buy (%), all sources together; 0 where no event place is typed. withDemand puts it in the months its activity runs.
     */
    perEvent: number;
    /** In words, for Assumptions and the documents. */
    working: string;
}

/** The most each of Demand's counts can be, as the page limits them. */
const COUNT_LIMITS: Record<string, number> = {
    prospects: 1_000_000,
    referrals: 1_000_000,
    visitors: 1_000_000,
    bids: 10_000,
    times: 10_000,
    units: 10_000,
    capacity: 1_000_000
};

/* Two decimals: a quarter of a project a month is a real figure. */
const round = (value: number) => Math.round(value * 100) / 100;

/**
 * One source's sales a month. Repeat customers are worked out from
 * the customers the other sources bring ("base"), so they are never
 * counted twice.
 */
function sourceResult(source: DemandSource, recurring: boolean, base: number | null, before: number | null = null): DemandSourceResult {

    const type = DEMAND_SOURCES.find(entry => entry.id === source.type);
    const label = type?.label ?? "Unnamed source";
    const per = recurring ? " new a month" : " a month";
    const done = (expected: number | null, working: string): DemandSourceResult =>
        ({ id: source.id, label, expected, working: expected === null ? "" : working, basis: source.basis.trim() });

    if (!type) {
        return done(null, "");
    }

    if ((!source.calculate && !type.alwaysCalculated) || type.fields.length === 0) {
        const estimate = readNumber(source.estimate);
        return done(estimate, "estimated at " + estimate + per);
    }

    // Within the limits the page types them in, for answers saved
    // before it had any: a count stops at its maximum, a percentage
    // at 0 and 100.
    const n = (key: string) => {
        const value = readNumber(source.inputs[key]);
        return value === null ? null : Math.min(value, COUNT_LIMITS[key] ?? value);
    };
    const pct = (key: string) => {
        const value = readNumber(source.inputs[key]);
        return value === null ? null : Math.min(100, Math.max(0, value)) / 100;
    };
    // Times Each and Units per Contract count from 1: less is not entered.
    const atLeastOne = (key: string) => {
        const value = n(key);
        return value !== null && value >= 1 ? value : 1;
    };
    const all = (...values: (number | null)[]) => values.every(value => value !== null);

    switch (type.id) {
        case "funnel": {
            const [p, q, b] = [n("prospects"), pct("qualified"), pct("buy")];
            if (!all(p, q, b)) return done(null, "");
            const expected = round(p! * q! * b!);
            return done(expected, p + " prospects a month, " + round(q! * 100) + "% qualified, " + round(b! * 100) + "% of those buy: about " + expected + per);
        }
        case "referrals": {
            const [r, b] = [n("referrals"), pct("buy")];
            if (!all(r, b)) return done(null, "");
            const expected = round(r! * b!);
            return done(expected, r + " referrals a month, " + round(b! * 100) + "% buy: about " + expected + per);
        }
        case "repeat": {
            const again = pct("again");
            // (How often they come back (R1); answers saved before it give Repeat Purchases Each.)
            const often = REPEAT_FREQUENCIES.find(entry => entry.id === source.inputs.often);
            const times = often ? often.perYear : atLeastOne("times");
            if (again === null || base === null || base <= 0) return done(null, "");
            const expected = round(base * again * times);
            // (Concise, and the base named once with what it holds (owner, 2026-12-28: "be concise ... Avoid unecessary, repeated information").)
            const comes = often ? (often.perYear === 1 ? " once more" : " again " + often.label.toLowerCase()) + " within their first year" : " again" + (times === 1 ? "" : ", " + times + " times each");
            return done(expected, "of the " + round(base) + " a month won, " + round(again * 100) + "% buy" + comes + ": about " + expected + " a month");
        }
        case "recommended": {
            const [recommend, buy] = [pct("recommend"), pct("buy")];
            if (recommend === null || buy === null || base === null || base <= 0) return done(null, "");
            const expected = round(base * recommend * buy);
            return done(expected, "of the " + round(base) + per + " won, " + round(recommend * 100) + "% recommend you and " +
                round(buy * 100) + "% of those buy: about " + expected + per);
        }
        case "contracts": {
            const [bids, win] = [n("bids"), pct("win")];
            const units = atLeastOne("units");
            if (!all(bids, win)) return done(null, "");
            const expected = round(bids! * win! * units / 12);
            return done(expected, bids + " bids a year, " + round(win! * 100) + "% won, " + units + " per contract: about " + expected + per);
        }
        case "crosssell": {
            const rate = pct("rate");
            if (rate === null || before === null) return done(null, "");
            const expected = round(before * rate);
            return done(expected, "of the " + round(before) + " a month who buy the Offering before, " + round(rate * 100) + "% go on to this one: about " + expected + per);
        }
        case "capacity": {
            const [c, f] = [n("capacity"), pct("filled")];
            if (!all(c, f)) return done(null, "");
            const expected = round(c! * f!);
            return done(expected, c + " a month at full capacity, " + round(f! * 100) + "% filled: about " + expected + per);
        }
        case "marketplace": {
            if (source.byPlace) {
                // (A line for each place: visitors x Buy (%), or stockists x orders x units; a place whose figures are not all typed is left out.)
                const places = [...new Set(Object.keys(source.inputs).filter(key => key.includes(":")).map(key => key.slice(key.indexOf(":") + 1)))];
                const lines = places.flatMap(place => {
                    const read = (figure: string) => readNumber(source.inputs[placeKey(figure, place)]);
                    const [stockists, orders] = [read("stockists"), read("orders")];
                    if (stockists !== null && orders !== null) {
                        const units = read("units") ?? 1;
                        return [{ event: false, sales: stockists * orders * Math.max(1, units), words: stockists + " stockists ordering " + orders + " a month, " + Math.max(1, units) + " each" }];
                    }
                    const buy = read("buy");
                    // (An event's place (EVENT_FIGURE) counts its visitors at each run: its sales come in the months the event runs, not every month.)
                    const [visitors, atEvent] = [read("visitors"), read(EVENT_FIGURE)];
                    const given = read(GIFT_FIGURE);
                    if (given !== null && buy !== null) {
                        return [{ event: false, sales: given * Math.min(100, buy) / 100, words: given + " given away, " + round(Math.min(100, buy)) + "% of them buy" }];
                    }
                    if (atEvent !== null && buy !== null) {
                        return [{ event: true, sales: atEvent * Math.min(100, buy) / 100, words: atEvent.toLocaleString("en-GB") + " visitors at each event, " + round(Math.min(100, buy)) + "% buy" }];
                    }
                    return visitors !== null && buy !== null ? [{ event: false, sales: visitors * Math.min(100, buy) / 100, words: visitors.toLocaleString("en-GB") + " visitors, " + round(Math.min(100, buy)) + "% buy" }] : [];
                });
                if (lines.length === 0) return done(null, "");
                // (Places apart by semicolons, so each place's figures read as one: "1,100 visitors, 0.8% buy; 40 visitors, 10% buy" (2026-12-28).)
                const monthly = lines.filter(line => !line.event);
                const events = lines.filter(line => line.event);
                const expected = round(monthly.reduce((sum, line) => sum + line.sales, 0));
                const perEvent = round(events.reduce((sum, line) => sum + line.sales, 0));
                const words = [
                    ...(monthly.length > 0 ? [monthly.map(line => line.words).join("; ") + ": about " + expected + per] : []),
                    ...(events.length > 0 ? [events.map(line => line.words).join("; ") + ": about " + perEvent + " at each event"] : [])
                ].join(". ");
                return { ...done(expected, words), ...(events.length > 0 ? { perEvent } : {}) };
            }
            const [v, b] = [n("visitors"), pct("buy")];
            if (!all(v, b)) return done(null, "");
            const expected = round(v! * b!);
            return done(expected, v + " visitors a month, " + round(b! * 100) + "% buy: about " + expected + per);
        }
        default:
            return done(null, "");
    }

}

/**
 * EXPECTED SALES SHOWN IN WHOLE UNITS, ROUNDED UP (owner, 2026-12-29 01:01 UTC+2: "better round the number up"; Questions 18 s3, U1): 16.88 throws a month
 * show as 17, 13.8 places as 14. The money, the yearly totals and the funding need count the exact figure, so a rounding never adds customers nobody
 * found. A figure already whole stays (the hundredths are rounded first, so 17.00 is never 18).
 */
export function wholeUp(value: number): number {
    return Math.ceil(round(value) - 1e-9);
}

/** What a demand entry gives: expected sales, and how they were worked out. */
export function demandResult(
    demand: DemandValue | undefined,
    all?: Readonly<Record<string, DemandValue | undefined>>,
    seen: readonly DemandValue[] = [],
    /** The events' runs in a year (eventRuns' perYear): an average month counts a twelfth of their sales. One where not said, a fair a year. */
    eventsAYear = 1
): DemandResult {

    const recurring = demand?.recurring === true;
    const empty: DemandResult = { expected: null, recurring, joining: null, monthsToNormal: null, sources: [], working: "", perEvent: 0 };
    if (!demand || demand.sources.length === 0) {
        return empty;
    }

    // Repeat purchases are not offered for a recurring Offering: its
    // clients stay, rather than buy again.
    const counted = demand.sources.filter(source =>
        !(recurring && DEMAND_SOURCES.find(type => type.id === source.type)?.oneOffOnly)
    );

    // Every source but repeat customers and the recommended first: they are the base both are worked out from. (The recommended join that base for repeat
    // purchases: they are customers won too.)
    const isRepeat = (source: DemandSource) => source.type === "repeat";
    const isRecommended = (source: DemandSource) => source.type === "recommended";
    // (After another Offering: that Offering's sales a month -- its new clients a month where it is bought every month --, read from the plan's other entries;
    // none where it would lead back here.)
    const before = (source: DemandSource): number | null => {
        const other = source.type === "crosssell" && source.inputs.from ? all?.[source.inputs.from] : undefined;
        if (!other || other === demand || seen.includes(other)) {
            return null;
        }
        const result = demandResult(other, all, [...seen, demand], eventsAYear);
        return result.recurring ? result.joining : result.expected;
    };
    const sumOf = (results: readonly DemandSourceResult[]) => {
        const complete = results.filter(result => result.expected !== null);
        return complete.length > 0 ? round(complete.reduce((sum, result) => sum + result.expected!, 0)) : null;
    };
    const firstResults = counted.filter(source => !isRepeat(source) && !isRecommended(source)).map(source => sourceResult(source, recurring, null, before(source)));
    // (An event's buyers are customers won too (S7): a twelfth of a year's events joins the month's, so they recommend and come back like the rest.)
    const eventWon = recurring ? 0 : firstResults.reduce((sum, result) => sum + (result.perEvent ?? 0), 0) * eventsAYear / 12;
    const firstWon = sumOf(firstResults);
    const won = firstWon === null ? null : round(firstWon + eventWon);
    const recommendedResults = counted.filter(isRecommended).map(source => sourceResult(source, recurring, won));
    const base = won === null ? null : round(won + (sumOf(recommendedResults) ?? 0));
    const byId = new Map([...firstResults, ...recommendedResults].map(result => [result.id, result]));
    const sources = counted.map(source => byId.get(source.id) ?? sourceResult(source, recurring, base));

    const counts = sources.filter(result => result.expected !== null);
    if (counts.length === 0) {
        return { ...empty, sources };
    }
    const total = round(counts.reduce((sum, result) => sum + result.expected!, 0));
    const parts = counts.map(result => result.label + ": " + result.working + ".");
    const sum = counts.length > 1 ? " Together about " + total + (recurring ? " new a month." : " a month.") : "";

    if (!recurring) {
        // (What each run of an event sells: an average month counts a twelfth of a year's runs; withDemand puts each run's in the months the event runs.)
        const perEvent = round(sources.reduce((all, result) => all + (result.perEvent ?? 0), 0));
        const expected = round(total + perEvent * eventsAYear / 12);
        return { ...empty, expected, whole: wholeUp(expected), sources, working: parts.join(" ") + sum, perEvent };
    }

    // Joining and leaving balance where active = joining / cancel;
    // nine tenths of the way there after ln(10) / -ln(1 - cancel)
    // months, rounded up so the level is reached.
    const cancelPercent = readNumber(demand.cancel);
    const cancel = cancelPercent === null ? null : cancelPercent / 100;
    if (cancel === null || cancel <= 0 || cancel >= 1) {
        return { ...empty, joining: total, sources, working: parts.join(" ") + sum };
    }
    const expected = round(total / cancel);
    const months = Math.ceil(Math.log(10) / -Math.log(1 - cancel) - 1e-9);
    return {
        expected, whole: wholeUp(expected), recurring, joining: total, monthsToNormal: months, sources, perEvent: 0,
        working: parts.join(" ") + sum + " With " + round(cancel * 100) + "% cancelling a month, they level off at about " +
            expected + " active clients, reached in about " + months + " months."
    };

}

/* ==========================================================
   Delivery and capacity
========================================================== */

/**
 * Weeks in an average month: 52 weeks over 12 months. Hours given a
 * week become hours a month at this rate (40 h a week is about 173 h
 * a month), as payroll and forecasts convert them; four weeks would
 * lose a month's worth every year.
 */
export const WEEKS_PER_MONTH = 52 / 12;

/** "week" or "month": the period a figure of hours was given for. "" is a month. */
type HoursPeriod = "week" | "month" | "";

export function asHoursPeriod(value: unknown): HoursPeriod {
    return value === "week" || value === "month" ? value : "";
}

/** Hours given for a period, as hours a month. */
function monthlyHours(hours: number, period: HoursPeriod): number {
    return period === "week" ? hours * WEEKS_PER_MONTH : hours;
}

/**
 * A founder's Frequency: the one period their salary AND their hours
 * are given for -- a week, a month or a year. "" is a month.
 */
export type FounderPeriod = "week" | "month" | "year" | "";

export function asFounderPeriod(value: unknown): FounderPeriod {
    return value === "week" || value === "month" || value === "year" ? value : "";
}

/**
 * A figure given for a founder's period, as a month's: a week's times
 * 52 / 12 (as the hours always were), a year's divided by 12.
 */
function monthlyFromFounderPeriod(value: number, period: FounderPeriod): number {
    return period === "week" ? value * WEEKS_PER_MONTH : period === "year" ? value / 12 : value;
}

/** A founder's salary a month, from the period it is given for. Null when none is given. */
export function founderMonthlySalary(founder: { salary: string; period?: FounderPeriod }): number | null {
    const salary = parseAmount(founder.salary);
    return salary === null ? null : monthlyFromFounderPeriod(salary, founder.period ?? "");
}

/*
    CAPACITY IS THE FOUNDERS' HOURS. What the organization controls is
    the time its founders give to delivery; that is its capacity, and
    nothing is added to it. An external professional who delivers part
    of an Offering is an external requirement (and a cost of the
    Offering, recorded on Offering's Capability), shown beside the
    capacity, never inside it.

    Effort is recorded by person: each founder's and each linked
    professional's hours for one unit of the Offering. A founder's
    capacity is used first by recurring work (subscriptions and
    retainers), which must be served every month; what remains is the
    flexible capacity the other Offerings draw on.

    Duration is elapsed time, for scheduling: it is never multiplied
    into hours.
*/

/** How one Offering is delivered: who does how many hours of each unit. */
export interface DeliveryValue {
    /**
     * Hours one unit takes, by person (a founder's or a linked
     * professional's id). For a subscription or retainer: each active
     * customer, each month.
     */
    hours: Record<string, string>;
    /** How long one unit takes from start to finish, in weeks: elapsed time. */
    /** Calendar Time: whole days from start to finish (owner, 2027-01-02 19:50 UTC+2, delivery times in days). */
    calendarDays: string;
    /** LEGACY, read only (DV5, retired 2026-11-17, replaced by DV12): the Constraints text, moved once into holdUpsOther (one row a sentence) where it holds text. */
    constraints: string;
    /** DV6: how many customers one session serves (a class, a workshop, an event); "" is one. The hours typed are then a session's. */
    perSession: string;
    /** DV15, Min: the fewest customers a session runs with; DV6 (perSession) is the Max. The plan counts the people a session as customersPerSession says. */
    sessionLeast: string;
    /** Duration (hr), how long one class or event lasts (owner, 2026-12-18 14:36 UTC+2), asked on the Offering card with the participants. */
    sessionHours: string;
    /** Sessions in the course (the plan "Offering cards", section 12): one sale of a course is this many sessions, so each customer carries the hours of all of them. */
    courseSessions?: string;
    /** DV17, what each customer needs (owner, 2026-12-18 07:49 UTC+2: "Each participant needs a loom frame, a hot beverage ... and 100 g of yarn"): a
     *  Materials & Stock card's id and the quantity one customer uses, in the card's own unit; a card left out uses one. */
    needs: Record<string, string>;
    /** DV9 and DV10: the hours one batch takes to set up, and the units it makes; set-up adds DV9 / DV10 to each unit. */
    batchSetup: string;
    batchUnits: string;
    /**
     * DV12, what can hold up delivery: "materials" (DV13 supplierId), "other" (holdUpsOther, one a row). DV7 and DV8 (equipment and how many it holds at
     * once) RETIRED 2026-12-20 (owner's go 03:58 UTC+2, "Resources that run by themselves" s7.3): a machine, device, room or space is the Unit of a
     * Production activity card, and limits the sales by what it makes (production.ts). A saved "equipment" hold-up is read once as an Other row.
     */
    holdUps: string[];
    supplierId: string;
    holdUpsOther: string[];
    /** Before effort was split by person: one total, and who delivered it. */
    effort: string;
    deliverers: string[];
    /**
     * How it is delivered, as the founder chooses on its card: "unit",
     * once per unit sold, over a Calendar Time in days; or "monthly",
     * ongoing work for each active client every month (a retainer, a
     * subscription). "" is per unit.
     */
    mode: "unit" | "monthly" | "";
    /** For monthly work: whether each client's hours are a week's or a month's. */
    period: HoursPeriod;
}

/** An Offering's Calendar Time in days as a number (0 when empty). */
export function calendarDaysOf(delivery: { calendarDays?: string } | undefined): number {
    const days = Number.parseFloat(delivery?.calendarDays ?? "");
    return Number.isFinite(days) && days > 0 ? days : 0;
}

/** The same in weeks, for the plans that count in weeks. */
export const calendarWeeksOf = (delivery: { calendarDays?: string } | undefined): number => calendarDaysOf(delivery) / 7;

/** A delivery time saved in weeks before it was asked in days: whole days, "" when there was none. */
export function weeksTextAsDays(text: string): string {
    const weeks = Number.parseFloat(text);
    return Number.isFinite(weeks) && weeks > 0 ? String(Math.round(weeks * 7)) : "";
}

export function createDelivery(): DeliveryValue {
    return { hours: {}, calendarDays: "", constraints: "", perSession: "", sessionLeast: "", sessionHours: "", needs: {}, batchSetup: "", batchUnits: "", holdUps: [], supplierId: "", holdUpsOther: [], effort: "", deliverers: [], mode: "", period: "" };
}

export function asDeliveryMap(value: unknown): Record<string, DeliveryValue> {
    const result: Record<string, DeliveryValue> = {};
    for (const [offeringId, entry] of Object.entries(asObject(value))) {
        const source = asObject(entry);
        if (offeringId.length === 0) {
            continue;
        }
        const hours: Record<string, string> = {};
        for (const [personId, text] of Object.entries(asObject(source.hours))) {
            const typed = asText(text);
            if (personId.length > 0 && typed.length > 0) {
                hours[personId] = typed;
            }
        }
        result[offeringId] = {
            hours,
            // (Saved in weeks before 2027-01-02: read as its days.)
            calendarDays: asText(source.calendarDays) !== "" ? asText(source.calendarDays) : weeksTextAsDays(asText(source.duration)),
            constraints: asText(source.constraints),
            perSession: asText(source.perSession),
            sessionLeast: asText(source.sessionLeast),
            sessionHours: asText(source.sessionHours),
            ...(asText(source.courseSessions) ? { courseSessions: asText(source.courseSessions) } : {}),
            needs: Object.fromEntries(Object.entries(asObject(source.needs)).map(([id, text]) => [id, asText(text)]).filter(([id, text]) => id.length > 0 && text.length > 0)),
            batchSetup: asText(source.batchSetup),
            batchUnits: asText(source.batchUnits),
            ...(() => {
                // (A saved DV7/DV8, retired: kept as an Other row in the founder's words, "Equipment or a workspace, holds 2 at once".)
                const saved = Array.isArray(source.holdUps) ? source.holdUps.map(asText) : [];
                const other = Array.isArray(source.holdUpsOther) ? source.holdUpsOther.map(asText) : [];
                const equipment = saved.includes("equipment")
                    ? ["Equipment or a workspace" + (asText(source.holdsAtOnce).trim() ? ", holds " + asText(source.holdsAtOnce).trim() + " at once" : "")]
                    : [];
                return {
                    holdUps: [...new Set([...saved.filter(id => HOLD_UP_IDS.includes(id)), ...(equipment.length > 0 ? ["other"] : [])])],
                    supplierId: asText(source.supplierId),
                    holdUpsOther: [...equipment, ...other]
                };
            })(),
            effort: asText(source.effort),
            deliverers: Array.isArray(source.deliverers)
                ? [...new Set(source.deliverers.map(asText).filter(Boolean))]
                : [],
            mode: source.mode === "unit" || source.mode === "monthly" ? source.mode : "",
            period: asHoursPeriod(source.period)
        };
    }
    return result;
}

/** DV12's options, in order (owner, 2026-11-17): partners' time, seasons, skills, licences and money are read elsewhere (the bars, Busy times, Skills, Registrations, Financial Position). */
export const HOLD_UPS = [
    { id: "materials", label: "Materials or stock from a supplier" },
    { id: "other", label: "Other" }
] as const;
const HOLD_UP_IDS: readonly string[] = HOLD_UPS.map(entry => entry.id);

/** What can hold up an Offering's delivery, in words (DV12): the supplier, and the rows written under Other. */
export function holdUpsText(delivery: DeliveryValue, nameOf: (id: string) => string): string {
    return [
        ...(delivery.holdUps.includes("materials") ? [(nameOf(delivery.supplierId) || "Materials or stock from a supplier")] : []),
        ...(delivery.holdUps.includes("other") ? delivery.holdUpsOther.map(row => row.trim()).filter(Boolean) : []),
        // (A card not opened since DV5 retired: its Constraints text, as saved.)
        ...(delivery.constraints.trim() ? [delivery.constraints.trim()] : [])
    ].join(", ");
}

/** The planning ceiling (Questions 19, 4.1): a plan holds best with each person's delivery hours at 85% or less (Choo, 2016, after Kingman). */
export const PLANNING_CEILING = 0.85;

/** DV6 as a number: the most customers one session serves (one where it is not said). */
function mostPerSession(delivery: DeliveryValue | undefined): number {
    const typed = readNumber(delivery?.perSession ?? "");
    return delivery && delivery.mode !== "monthly" && typed !== null && typed > 1 ? typed : 1;
}

/**
 * THE CUSTOMERS THE PLAN COUNTS IN ONE SESSION (owner, 2026-12-18 16:13 UTC+2: "The delivery card would choose the average"; Questions 19 s4.33): where a
 * running Deliver card puts the sessions in the Taskbook, the places sold shared over the sessions it dates (`dated`, from `peopleASession`), never more than
 * the Max; with no dates, the average of the Min (DV15) and the Max (DV6), rounded; with no Min, the Max.
 */
export function customersPerSession(delivery: DeliveryValue | undefined, dated: number | null = null): number {
    const most = mostPerSession(delivery);
    if (delivery && delivery.mode !== "monthly" && most > 1 && dated !== null && dated > 0) {
        return Math.min(most, Math.max(1, dated));
    }
    const usual = sessionMiddle(delivery);
    return delivery && delivery.mode !== "monthly" && usual !== null && usual >= 1 ? (most > 1 ? Math.min(usual, most) : usual) : most;
}

/** The average of the Min (DV15) and the Max (DV6), rounded: the people the plan counts in a session with no dates; null where either is not said. */
function sessionMiddle(delivery: DeliveryValue | undefined): number | null {
    const least = readNumber(delivery?.sessionLeast ?? "");
    const most = readNumber(delivery?.perSession ?? "");
    return least !== null && most !== null && least >= 1 && most >= least ? Math.round((least + most) / 2) : null;
}

/**
 * A CLASS OR EVENT IN ONE LINE (owner, 2026-12-18, the Offering card proposal: "Workshop: 4 to 8 people, 4 hours"): what the Offering card says of it, as the
 * Delivery card shows it; "" where nothing is said.
 */
export function sessionFactsLine(delivery: DeliveryValue | undefined): string {
    if (!delivery) {
        return "";
    }
    const least = readNumber(delivery.sessionLeast);
    const most = readNumber(delivery.perSession);
    const hours = readNumber(delivery.sessionHours);
    const number = (value: number) => String(Math.round(value * 100) / 100);
    const people = least !== null && most !== null ? number(least) + " to " + number(most) + " people"
        : most !== null ? "up to " + number(most) + " people" : least !== null ? "at least " + number(least) + " people" : "";
    const course = readNumber(delivery.courseSessions ?? "");
    const parts = [people, hours !== null && hours > 0 ? number(hours) + (hours === 1 ? " hour" : " hours") : ""].filter(Boolean);
    // (What kind it is -- Class, Workshop, Event or Course -- was removed the same day: it changed only this word (owner, 21:51 UTC+2, "Remove it").)
    const courseWords = course !== null && course >= 1 ? "A course of " + number(course) + (course === 1 ? " session." : " sessions.") : "";
    return [courseWords, parts.length === 0 ? "" : "Each session: " + parts.join(", ")].filter(Boolean).join(" ");
}

/** DV17 as a number: what one customer uses of a Materials & Stock card, in its unit; null where the card does not say (it then counts one). */
export function needQuantity(delivery: DeliveryValue | undefined, cardId: string): number | null {
    const typed = readNumber(delivery?.needs?.[cardId] ?? "");
    return typed !== null && typed > 0 ? typed : null;
}

/** DV9 / DV10: the set-up hours each unit carries ("" where either is not said). */
export function setupPerUnit(delivery: DeliveryValue | undefined): number {
    const setup = readNumber(delivery?.batchSetup ?? "");
    const units = readNumber(delivery?.batchUnits ?? "");
    return delivery && delivery.mode !== "monthly" && setup !== null && setup > 0 && units !== null && units > 0 ? setup / units : 0;
}

/**
 * One unit's hours by person, as numbers. An entry saved before effort
 * was split keeps its total on the first person who delivered it, or
 * unassigned ("") if nobody was named. A session's hours are shared by the
 * customers it serves (DV6); a batch's set-up is spread over its units (DV9,
 * DV10), each person carrying it in proportion to their own hours.
 */
export function deliveryAllocation(delivery: DeliveryValue | undefined, per: number = customersPerSession(delivery)): Record<string, number> {
    const result: Record<string, number> = {};
    if (!delivery) {
        return result;
    }
    // (A course: one sale is all its sessions, each session's hours shared by its customers.)
    const course = readNumber(delivery.courseSessions ?? "");
    const sessions = course !== null && course >= 1 ? course : 1;
    for (const [personId, text] of Object.entries(delivery.hours)) {
        const hours = readNumber(text);
        if (hours !== null && hours > 0) {
            // Monthly work given a week is converted; a unit's hours stand as they are.
            result[personId] = monthlyHours(hours, delivery.mode === "monthly" ? delivery.period : "") * sessions / per;
        }
    }
    if (Object.keys(result).length === 0) {
        const total = readNumber(delivery.effort);
        if (total !== null && total > 0) {
            result[delivery.deliverers[0] ?? ""] = total;
        }
    }
    const setup = setupPerUnit(delivery);
    if (setup > 0) {
        const total = Object.values(result).reduce((sum, hours) => sum + hours, 0);
        if (total > 0) {
            for (const personId of Object.keys(result)) {
                result[personId] += setup * result[personId] / total;
            }
        } else {
            result[""] = setup;
        }
    }
    return result;
}

/** Hours one unit takes in all, whoever does them; null if not said. */
export function deliveryEffort(delivery: DeliveryValue | undefined): number | null {
    const total = Object.values(deliveryAllocation(delivery)).reduce((sum, hours) => sum + hours, 0);
    return total > 0 ? total : null;
}

/** A founder as the delivery reads them: who they are; their month comes from their work (`founderMonths`), never typed. */
interface FounderHours {
    id?: string;
    name: string;
}

/** One thing an Offering's sales a month are limited by, and how many it allows. */
interface OfferingLimit {
    kind: "person" | "equipment";
    /** A person's name, or the equipment's name. */
    name: string;
    /** Sales a month it allows, were this the only Offering. */
    sales: number;
}

/** A limit in words, before "about N a month": "Studio weaver's hours allow", "the looms allow". */
export function limitWords(limit: OfferingLimit): string {
    // (No verb to agree with the name: "Second-hand floor looms allows" read wrong (owner, 2026-12-28, "Check Sales Forecast and Capacity & Delivery").)
    return (limit.kind === "person" ? limit.name + "'s hours" : limit.name) + ": at most about " + limit.sales + " a month of this Offering alone";
}

/**
 * WHAT LIMITS AN OFFERING'S SALES (the limiting factor: CIMA, "Limiting factor analysis"; owner, 2026-12-14 07:40 UTC+2): each resource one sale uses, and
 * the sales a month it allows on its own -- a Staff, Partner or Supplier's hours
 * a month they can give over their hours a unit; what the Units of its Production activity cards make a month (production.ts).
 * Smallest first: the first is the limit. Nothing here is asked anew; a resource whose figures are not given is left out.
 */
export function offeringLimits(
    delivery: DeliveryValue | undefined,
    external: readonly { id: string; name: string; hoursAvailable: number | null }[],
    machine: { name: string; sales: number } | null
): OfferingLimit[] {
    // (No founders' limit: a founder's month is the hours their work takes (owner's pick 2026-12-16 14:10 UTC+2, "From their Activities and sales").)
    const limits: OfferingLimit[] = [];
    const allocation = deliveryAllocation(delivery);
    for (const person of external) {
        const perUnit = allocation[person.id] ?? 0;
        if (perUnit > 0 && person.hoursAvailable !== null && person.hoursAvailable > 0) {
            limits.push({ kind: "person", name: person.name, sales: Math.floor(person.hoursAvailable / perUnit) });
        }
    }
    // (WHAT ITS PRODUCTION CARDS MAKE (owner's go 2026-12-20 03:58 UTC+2; Questions 19 s4.24): the Units of its running Production activities, what they make a month.)
    if (machine !== null && delivery?.mode !== "monthly") {
        limits.push({ kind: "equipment", name: machine.name, sales: machine.sales });
    }
    return limits.sort((a, b) => a.sales - b.sales);
}

/**
 * A SOURCE'S BASIS, DRAFTED FROM ITS OWN FIGURES (P1; owner, 2026-11-18 03:01, "All, P1 to P9"): the working the result shows ("625 visitors a month, 1.6% buy: about 10 a month"), as a
 * sentence; "" while its figures give nothing.
 */
export function demandBasisDraft(demand: DemandValue | undefined, sourceId: string, all?: Readonly<Record<string, DemandValue | undefined>>): string {
    const part = demandResult(demand, all).sources.find(entry => entry.id === sourceId);
    const working = part?.expected !== null && part?.expected !== undefined ? part.working.trim() : "";
    return working ? working.charAt(0).toUpperCase() + working.slice(1).replace(/\.?$/, ".") : "";
}

/**
 * THE STAFF WHO DELIVER (owner, 2026-12-15 11:58 UTC+2; Questions 19 s4.6): the Staff (Human Resources) cards with the hours a month they can give -- the
 * Offering's own and the organisation's --, each with its start date. They are paid for their time as the founders are, so their hours join the delivery
 * hours the running costs are shared over (offeringEconomicsOf); a Partner's or Supplier's time is bought by the job, so it never does.
 */
export function staffWithHours(capability: {
    offering?: { resources: readonly { id: string; category: string; hoursAvailable: string; startDate?: string }[] };
    resources?: Readonly<Record<string, readonly { slots: readonly { id: string; hoursAvailable: string; startDate?: string }[] }[]>>;
    delivery?: Readonly<Record<string, DeliveryValue | undefined>>;
}): { id: string; hours: number; startDate: string }[] {
    const cards = [
        ...(capability.offering?.resources ?? []).filter(slot => slot.category === "hr"),
        ...(capability.resources?.["hr"] ?? []).flatMap(subsection => subsection.slots)
    ];
    // (Only those named on a Delivery card: a receptionist's hours deliver no Offering, so they share no running cost as delivery hours.)
    const delivering = capability.delivery
        ? new Set(Object.values(capability.delivery).flatMap(delivery => Object.keys(deliveryAllocation(delivery))))
        : null;
    return cards.filter(card => delivering === null || delivering.has(card.id)).flatMap(card => {
        // (Their Working Hours as typed: no Weeks Off come out of them (Questions 19 s4.21).)
        const hours = readNumber(card.hoursAvailable);
        return hours !== null && hours > 0 ? [{ id: card.id, hours, startDate: card.startDate ?? "" }] : [];
    });
}

interface FounderLoad {
    id: string;
    name: string;
    /** Month by month: hours for recurring work, then for the other Offerings. */
    recurring: number[];
    other: number[];
    peak: number;
    peakIndex: number;
}

interface ExternalLoad {
    id: string;
    name: string;
    /** Hours a month the expected sales need from this professional. */
    hours: number[];
    peak: number;
    /** The hours a month they can give (their card's "Hours a month they can give"); null where it is not said. */
    available: number | null;
}

export interface CapacityCheck {
    /** Founders' hours the expected sales need, month by month. */
    needed: number[];
    /** Of which recurring work, served first. */
    committed: number[];
    peak: number;
    peakIndex: number;
    founders: FounderLoad[];
    /** Effort recorded without naming who does it: counted against the founders together. */
    unassigned: number[];
    /** Hours needed from external professionals: beside the capacity, not in it. */
    external: ExternalLoad[];
    /** Offerings with sales but no effort recorded: left out. */
    unmeasured: string[];
    /**
     * Of each founder's hours above (and of the unassigned, under ""), those of Offerings a card plans (`plannedOfferings`): the founder's month counts that
     * card's Team hours instead, so these are compared with it, never added (Questions 19 s4.33).
     */
    planned: Record<string, number[]>;
    /** Equipment whose units at once allow fewer sales than the expected sales need (K5): the first month over, by its name. */
    equipment?: { name: string; allows: number; peak: number; firstShort: number }[];
}

/**
 * The hours the expected sales need. Each month, every Offering's volume times each person's hours per unit: each founder's (recurring work first), and
 * a Staff, Partner or Supplier's beside their own hours a month. A founder has no limit: their month is the hours their work takes (owner's pick
 * 2026-12-16 14:10 UTC+2, "From their Activities and sales"; Questions 19 s4.19). Null when no effort is recorded anywhere.
 */
export function capacityCheck(
    founders: readonly FounderHours[],
    volumesByOffering: Record<string, number[]>,
    delivery: Record<string, DeliveryValue>,
    length: number,
    recurringOfferings: ReadonlySet<string> = new Set(),
    names: Record<string, string> = {},
    /** The hours a month a Staff, Partner or Supplier card can give, by its id. */
    externalAvailable: Readonly<Record<string, number>> = {},
    /** The month (from the plan's start) a Staff, Partner or Supplier card starts, by its id, where it starts after the plan does. */
    starts: Readonly<Record<string, number>> = {},
    /** The last month (from the plan's start) a Staff, Partner or Supplier card works, by its id, where it ends within the plan (K1). */
    ends: Readonly<Record<string, number>> = {},
    /** The Offerings whose delivery a card plans, with the people it plans (`plannedOfferings`): their hours are also kept apart in `planned`. */
    plannedBy: ReadonlyMap<string, ReadonlySet<string>> = new Map()
): CapacityCheck | null {

    const withHours = founders.map((founder, index) => ({
        id: founder.id ?? "founder-" + index,
        name: founder.name.trim() || "Founder " + (index + 1)
    }));

    const zeros = () => new Array<number>(length).fill(0);
    const loads = new Map(withHours.map(founder => [founder.id, { recurring: zeros(), other: zeros() }]));
    const external = new Map<string, number[]>();
    const unassigned = zeros();
    const planned: Record<string, number[]> = {};
    const unmeasured: string[] = [];
    let measured = false;

    for (const [offeringId, volumes] of Object.entries(volumesByOffering)) {
        const allocation = deliveryAllocation(delivery[offeringId]);
        if (Object.keys(allocation).length === 0) {
            if (volumes.some(volume => volume > 0)) {
                unmeasured.push(offeringId);
            }
            continue;
        }
        measured = true;
        const recurring = recurringOfferings.has(offeringId);
        const targetOf = (personId: string) => {
            const founder = loads.get(personId);
            return founder
                ? (recurring ? founder.recurring : founder.other)
                : personId === "" || founders.some(entry => entry.id === personId)
                    ? unassigned
                    : external.get(personId) ?? (external.set(personId, zeros()), external.get(personId)!);
        };
        // (A founder's part of an Offering a card plans with their Team hours, also kept apart: `planned`. The unassigned, under "", where a card plans it.)
        const plannedPeople = plannedBy.get(offeringId);
        const add = (personId: string, index: number, hours: number) => {
            targetOf(personId)[index] += hours;
            const key = loads.has(personId) ? personId : personId === "" || founders.some(entry => entry.id === personId) ? "" : null;
            if (plannedPeople && key !== null && (key === "" || plannedPeople.has(key))) {
                (planned[key] ?? (planned[key] = zeros()))[index] += hours;
            }
        };
        // (BEFORE A PERSON STARTS (owner, 2026-12-15 11:58 UTC+2: "Staff hrs is part of the resources. Are they related with any of the offering's capacity and
        // delivery?"; Questions 19 s4.6): a Staff, Partner or Supplier's part of a sale, in the months before their start date, is done by the others who
        // deliver it, each by their own share; with nobody else named, by the founders together.)
        // (AFTER THEY LEAVE (K1, 2026-12-16): the same from the month after a card's End date.)
        const working = (personId: string, index: number) => (starts[personId] ?? 0) <= index && (ends[personId] === undefined || index <= ends[personId]);
        const present = (index: number) => Object.entries(allocation).filter(([personId]) => working(personId, index));
        for (const [personId, perUnit] of Object.entries(allocation)) {
            volumes.slice(0, length).forEach((volume, index) => {
                if (working(personId, index)) {
                    add(personId, index, volume * perUnit);
                    return;
                }
                const others = present(index);
                const otherHours = others.reduce((sum, [, hours]) => sum + hours, 0);
                if (otherHours <= 0) {
                    add("", index, volume * perUnit);
                    return;
                }
                for (const [otherId, hours] of others) {
                    add(otherId, index, volume * perUnit * hours / otherHours);
                }
            });
        }
    }

    if (!measured) {
        return null;
    }

    const peakOf = (values: number[]) => {
        const peak = Math.max(0, ...values);
        return { peak, peakIndex: values.indexOf(peak) };
    };

    const founderLoads: FounderLoad[] = withHours.map(founder => {
        const load = loads.get(founder.id)!;
        const total = load.recurring.map((hours, index) => hours + load.other[index]);
        return { ...founder, recurring: load.recurring, other: load.other, ...peakOf(total) };
    });

    const committed = founderLoads.reduce((sum, founder) => sum.map((hours, index) => hours + founder.recurring[index]), zeros());
    const needed = founderLoads.reduce(
        (sum, founder) => sum.map((hours, index) => hours + founder.recurring[index] + founder.other[index]),
        unassigned.slice()
    );
    return {
        needed,
        committed,
        ...peakOf(needed),
        founders: founderLoads,
        unassigned,
        external: [...external.entries()].map(([id, hours]) => ({
            id, name: names[id] ?? "External professional", hours, peak: Math.max(0, ...hours), available: externalAvailable[id] ?? null
        })),
        unmeasured,
        planned
    };

}


/**
 * EACH OFFERING'S REVENUE A MONTH, as the page's figures give it: Sales Forecast's expected sales (active clients for an Offering bought every month)
 * x the Offering's price on Sustainability x its items per order -- the figures a subchannel's Fees line works the fee on a sale from. An Offering with no
 * expected sales or no price is left out (owner, 2026-11-14 14:17: the Inventory's Cost per Offering of a cost that is a share of revenue).
 */
export function offeringMonthlyRevenue(
    demand: Readonly<Record<string, DemandValue | undefined>>,
    streams: readonly { offeringId: string; price: string; itemsPerOrder: string }[]
): Record<string, number> {
    const out: Record<string, number> = {};
    for (const [offeringId, value] of Object.entries(demand)) {
        const expected = demandResult(value, demand).expected;
        const stream = streams.find(entry => entry.offeringId === offeringId);
        const price = parseDecimal(stream?.price ?? "");
        const items = parseDecimal(stream?.itemsPerOrder ?? "") || 1;
        if (expected !== null && expected > 0 && price !== null && price > 0) {
            out[offeringId] = expected * price * items;
        }
    }
    return out;
}

/**
 * WHAT EACH OFFERING USES A MONTH, for a shared cost's split by hours or by revenue (owner, 2026-11-16): its delivery hours -- its Delivery card's hours for each sale
 * (or each active client) x its expected sales -- and its revenue a month (offeringMonthlyRevenue).
 */
export function offeringShareWeights(
    delivery: Readonly<Record<string, DeliveryValue | undefined>>,
    demand: Readonly<Record<string, DemandValue | undefined>>,
    streams: readonly { offeringId: string; price: string; itemsPerOrder: string }[],
    /** The people a session at the places sold (`peopleASession`): a session's hours shared over the sessions the Taskbook dates. Left out, the average. */
    peopleOf?: (offeringId: string, places: number) => number
): { hours: Record<string, number>; revenue: Record<string, number> } {
    const hours: Record<string, number> = {};
    for (const [offeringId, entry] of Object.entries(delivery)) {
        const expected = demandResult(demand[offeringId], demand).expected;
        const total = Object.values(deliveryAllocation(entry, peopleOf && expected !== null ? peopleOf(offeringId, expected) : customersPerSession(entry))).reduce((sum, value) => sum + value, 0);
        const effort = total > 0 ? total : null;
        if (effort !== null && expected !== null && expected > 0) {
            hours[offeringId] = effort * expected;
        }
    }
    return { hours, revenue: offeringMonthlyRevenue(demand, streams) };
}

/**
 * EACH OFFERING'S REVENUE A MONTH THROUGH EACH SUBCHANNEL (owner, 2026-11-14 20:25: "check the %, some seems wrong"): a Customer Source's expected sales x the
 * Offering's price x its items per order, filed under the subchannel the source names (its channel's category and name, joined by "\u0001"). What a cost
 * that is a share of a channel's revenue is split by: Shopify Payments by what each Offering sells through the Online Store, a card reader's fees by what it
 * sells at the markets.
 */
export function offeringChannelRevenue(
    demand: Readonly<Record<string, DemandValue | undefined>>,
    streams: readonly { offeringId: string; price: string; itemsPerOrder: string }[],
    channels: readonly { id: string; category: string; name: string }[]
): Record<string, Record<string, number>> {
    const out: Record<string, Record<string, number>> = {};
    for (const [offeringId, value] of Object.entries(demand)) {
        const stream = streams.find(entry => entry.offeringId === offeringId);
        const price = parseDecimal(stream?.price ?? "");
        const items = parseDecimal(stream?.itemsPerOrder ?? "") || 1;
        if (!value || price === null || price <= 0) {
            continue;
        }
        const parts = demandResult(value, demand).sources;
        for (const source of value.sources) {
            // (A group's sales shared evenly among its channels: owner, 2026-11-16 20:11.)
            const own = (source.channelIds ?? []).length > 0 ? source.channelIds! : [source.channelId];
            const found = own.map(id => channels.find(entry => entry.id === id)).filter((entry): entry is { id: string; category: string; name: string } => !!entry);
            const expected = parts.find(part => part.id === source.id)?.expected ?? null;
            if (found.length === 0 || expected === null || expected <= 0) {
                continue;
            }
            for (const channel of found) {
                const key = channel.category.trim() + "\u0001" + channel.name.trim();
                out[offeringId] = { ...(out[offeringId] ?? {}), [key]: (out[offeringId]?.[key] ?? 0) + expected * price * items / found.length };
            }
        }
    }
    return out;
}

/** The channel category whose subchannels a payment service is (Card, Invoice, Bank transfer): how the founder takes the money on their own channels. */
const PAYMENT_CHANNEL_CATEGORY = "Direct Payment";
/** The channel category whose sales the marketplace takes the money for: its own fee only. */
export const MARKETPLACE_CHANNEL_CATEGORY = "Marketplace";
/** The channel category of referrals and affiliates: a commission on the revenue of the Customer Source that names it. */
const REFERRAL_CHANNEL_CATEGORY = "Referral & Affiliates";

/** A cost held by referral and affiliate subchannels only (their categories): a commission, charged on the revenue of the Customer Sources naming them. */
export function referralOnly(categories: readonly string[]): boolean {
    return categories.length > 0 && categories.every(category => category.trim() === REFERRAL_CHANNEL_CATEGORY);
}

/** A channel as the paying split reads it: its subchannel, stages and the Offerings it serves ("*" for all of its Segment's). */
interface PayingChannel {
    id: string;
    category: string;
    name: string;
    stages: readonly string[];
    offerings: readonly string[];
}

/**
 * WHERE EACH SALE IS MADE (the sales plan's D9; owner's go 2026-12-28 15:30 UTC+2, "follow it for calculating precisely the stocks, sales, and break even"): each
 * Offering's sales at each of its paying places (subchannel ids), from its Customer Sources. A Visitors source by place gives each place its own line (an event's
 * place its sales at each run, `perEvent`); any other source shares its sales equally among the paying places it names. Sales a source makes at no paying place
 * (repeat customers, the recommended, a Discover channel) follow the month's other sales: shared as the placed ones are, or equally where none is placed.
 */
export function offeringPlaceSales(
    demand: DemandValue | undefined,
    all: Readonly<Record<string, DemandValue | undefined>>,
    places: readonly { id: string }[],
    /** The events' runs in a year (eventRuns' perYear). */
    eventsAYear = 1
): { monthly: Record<string, number>; perEvent: Record<string, number> } {
    const monthly: Record<string, number> = {};
    const perEvent: Record<string, number> = {};
    const paying = new Set(places.map(place => place.id));
    const result = demandResult(demand, all, [], eventsAYear);
    let unplaced = 0;
    (demand?.sources ?? []).forEach(source => {
        const part = result.sources.find(entry => entry.id === source.id);
        if (!part || part.expected === null) {
            return;
        }
        if (source.type === "marketplace" && source.byPlace) {
            const ids = [...new Set(Object.keys(source.inputs).filter(key => key.includes(":")).map(key => key.slice(key.indexOf(":") + 1)))];
            ids.forEach(id => {
                const read = (figure: string) => readNumber(source.inputs[placeKey(figure, id)]);
                const [stockists, orders, buy, visitors, atEvent, given] = [read("stockists"), read("orders"), read("buy"), read("visitors"), read(EVENT_FIGURE), read(GIFT_FIGURE)];
                const share = buy === null ? 0 : Math.min(100, buy) / 100;
                const month = stockists !== null && orders !== null ? stockists * orders * Math.max(1, read("units") ?? 1)
                    : given !== null ? given * share
                        : atEvent !== null ? 0
                            : visitors !== null ? visitors * share : 0;
                const run = stockists === null && given === null && atEvent !== null ? atEvent * share : 0;
                if (paying.has(id)) {
                    monthly[id] = (monthly[id] ?? 0) + month;
                    perEvent[id] = (perEvent[id] ?? 0) + run;
                } else {
                    unplaced += month;
                }
            });
            return;
        }
        const named = ((source.channelIds ?? []).length > 0 ? source.channelIds! : [source.channelId]).filter(id => paying.has(id));
        if (named.length === 0) {
            unplaced += part.expected;
            return;
        }
        named.forEach(id => { monthly[id] = (monthly[id] ?? 0) + part.expected! / named.length; });
    });
    const placed = Object.values(monthly).reduce((sum, value) => sum + value, 0);
    places.forEach(place => {
        monthly[place.id] = (monthly[place.id] ?? 0) + (placed > 0 ? unplaced * (monthly[place.id] ?? 0) / placed : unplaced / Math.max(1, places.length));
    });
    return { monthly, perEvent };
}

/** An Offering's paying split (offeringPayingSplit): the part of its revenue paid at each subchannel ("category\u0001name"), in an ordinary month and at an event. */
interface PayingSplit {
    ordinary: Record<string, number>;
    event: Record<string, number>;
    /** The events' part of an average month's sales. */
    eventShare: number;
}

/**
 * FEES FOLLOW WHERE THEY PAY (owner, 2026-11-17 09:09, option (a)): the part of each Offering's revenue paid at each subchannel where its customers pay, by the
 * same "category\u0001name" keys as offeringChannelRevenue -- what a fee (a marketplace's, a payment service's) is charged on. The paying places are the
 * Purchase-stage subchannels of its Segment that serve it (an Online Store, a marketplace, a Studio / Shop, a market, a stockist); the Discover channels take
 * none. EACH SALE PAYS WHERE IT IS MADE (D9, offeringPlaceSales): a place takes the part of the sales its Customer Sources make there, an event's place what each
 * run sells (`event`, for the months the event runs); with no sales placed, the places share it equally. The part paid on the founder's own subchannels (every
 * one but a marketplace, which takes the money and its own fee) that no fee of its own covers is paid through the Segment's payment services (Direct Payment)
 * serving the Offering, equally. With no paying subchannel, the payment services share it all.
 */
export function offeringPayingSplit(
    demand: Readonly<Record<string, DemandValue | undefined>>,
    offeringIds: readonly string[],
    segments: readonly { segmentId: string; channels: readonly PayingChannel[]; offerings?: readonly { offeringId: string }[] }[],
    /** The subchannels (ids) holding a fee of their own: their part is paid there, not through a payment service. */
    feeCovered: ReadonlySet<string>,
    eventsAYear = 1
): Record<string, PayingSplit> {
    const out: Record<string, PayingSplit> = {};
    const keyOf = (channel: PayingChannel) => channel.category.trim() + "\u0001" + channel.name.trim();
    for (const offeringId of offeringIds) {
        // (The Offering's Segment: where the page lists it, else where its Customer Sources' channels are, else a channel naming it.)
        const named = (demand[offeringId]?.sources ?? []).flatMap(source => [source.channelId, ...(source.channelIds ?? [])]);
        const segment = segments.find(entry => (entry.offerings ?? []).some(offering => offering.offeringId === offeringId))
            ?? segments.find(entry => entry.channels.some(channel => named.includes(channel.id)))
            ?? segments.find(entry => entry.channels.some(channel => channel.offerings.includes(offeringId)));
        if (!segment) {
            continue;
        }
        const serving = segment.channels.filter(channel => channel.stages.includes("purchase") && (channel.offerings.includes("*") || channel.offerings.includes(offeringId)));
        const payments = serving.filter(channel => channel.category.trim() === PAYMENT_CHANNEL_CATEGORY);
        const places = serving.filter(channel => channel.category.trim() !== PAYMENT_CHANNEL_CATEGORY);
        const sales = offeringPlaceSales(demand[offeringId], demand, places, eventsAYear);
        const splitOf = (byPlace: Record<string, number>): Record<string, number> => {
            const split: Record<string, number> = {};
            const total = places.reduce((sum, place) => sum + (byPlace[place.id] ?? 0), 0);
            const add = (channel: PayingChannel, part: number) => { split[keyOf(channel)] = (split[keyOf(channel)] ?? 0) + part; };
            const partOf = (place: PayingChannel) => total > 0 ? (byPlace[place.id] ?? 0) / total : 1 / places.length;
            places.forEach(place => add(place, partOf(place)));
            const own = places.length === 0 ? 1
                : places.filter(place => place.category.trim() !== MARKETPLACE_CHANNEL_CATEGORY && !feeCovered.has(place.id)).reduce((sum, place) => sum + partOf(place), 0);
            payments.forEach(payment => add(payment, own / payments.length));
            return split;
        };
        const monthlyTotal = Object.values(sales.monthly).reduce((sum, value) => sum + value, 0);
        const eventTotal = Object.values(sales.perEvent).reduce((sum, value) => sum + value, 0) * eventsAYear / 12;
        out[offeringId] = {
            ordinary: splitOf(sales.monthly),
            event: splitOf(eventTotal > 0 ? sales.perEvent : sales.monthly),
            eventShare: monthlyTotal + eventTotal > 0 ? eventTotal / (monthlyTotal + eventTotal) : 0
        };
    }
    return out;
}

/** Each Offering's revenue in an average month paid at each subchannel (offeringPayingSplit): its ordinary months' and its events' parts together. */
export function offeringPayingRevenue(
    demand: Readonly<Record<string, DemandValue | undefined>>,
    streams: readonly { offeringId: string; price: string; itemsPerOrder: string }[],
    segments: readonly { segmentId: string; channels: readonly PayingChannel[]; offerings?: readonly { offeringId: string }[] }[],
    /** The subchannels (ids) holding a fee of their own: their part is paid there, not through a payment service. */
    feeCovered: ReadonlySet<string>,
    eventsAYear = 1
): Record<string, Record<string, number>> {
    const revenue = offeringMonthlyRevenue(demand, streams);
    const split = offeringPayingSplit(demand, Object.keys(revenue), segments, feeCovered, eventsAYear);
    const out: Record<string, Record<string, number>> = {};
    for (const [offeringId, entry] of Object.entries(split)) {
        const keys = new Set([...Object.keys(entry.ordinary), ...Object.keys(entry.event)]);
        out[offeringId] = Object.fromEntries([...keys].map(key => [key,
            revenue[offeringId] * ((entry.ordinary[key] ?? 0) * (1 - entry.eventShare) + (entry.event[key] ?? 0) * entry.eventShare)]));
    }
    return out;
}
