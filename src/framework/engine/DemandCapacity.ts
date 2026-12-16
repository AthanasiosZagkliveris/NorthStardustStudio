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
        explanation: "Customers introduced by clients, partners or a network.",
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
 * placeholder the typical figure; no figure is ever filled in. Online shop visitors (a Visitors source through a Website channel), landing page enquiries (a
 * Sales funnel's prospects through a Landing Page), the funnel's buy rate and the tenders won. None for cancellations, shop footfall, marketplaces, trials or
 * buying again.
 */
const TYPICAL: readonly { type: string; key: string; channel?: (channel: { category: string; name: string }) => boolean; text: string; source: string; placeholder?: string }[] = [
    {
        type: "marketplace", key: "buy", channel: channel => channel.category === "Website" && channel.name.trim() !== "Landing Page",
        text: "Most online shops turn about 1.3% of visits into a sale; one in five is below 0.5% and one in five above 2.8%.",
        source: "Based on: Littledata (2026), conversion rates of 450 Shopify stores; retail website design and conversion {websiteDesignConversion}.",
        placeholder: "e.g. 1.3"
    },
    {
        type: "funnel", key: "prospects", channel: channel => channel.category === "Website" && channel.name.trim() === "Landing Page",
        text: "A typical landing page turns about 6.6% of visits into an enquiry.",
        source: "Based on: Unbounce (2024), Conversion Benchmark Report, 41,000 landing pages."
    },
    {
        type: "funnel", key: "buy",
        text: "Sellers win about 1 in 5 of their qualified opportunities.",
        source: "Based on: HubSpot (2024), Sales Trends Report, 1,400 sales professionals.",
        placeholder: "e.g. 20"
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
    return typical
        ? { help: [field.help, typical.text, typical.source], placeholder: typical.placeholder ?? field.placeholder }
        : { help: [field.help], placeholder: field.placeholder };
}

/** O2's answers of an Offering not ready to sell (owner, 2026-11-17), and the note each gives on its Demand card. */
export const NOT_READY_NOTES: Readonly<Record<string, string>> = {
    idea: "This Offering is still an idea. Its sales start once it is ready.",
    building: "This Offering is still being built. Its sales start once it is ready."
};

/** The upper end of each band of "How many potential customers are there?" (`tam`); the mass market's lower end, its only figure. */
const MARKET_SIZE: Readonly<Record<string, number>> = { micro: 1000, boutique: 50000, mid: 500000, mass: 500000 };

/**
 * THE MARKET-SIZE CHECK (Questions 18, 2.3; owner, 2026-11-17): the customers a year the Expected Sales give (a one-off Offering's sales a month, a recurring one's
 * new clients a month, times 12) as a share of the Segment's market (`tam`, at its band's upper end, so a large share is a real warning). A check, never a
 * cap: nothing is changed by it. Null where either is unknown.
 */
export function marketShareLine(result: Pick<DemandResult, "expected" | "joining" | "recurring">, tam: string | undefined): string | null {
    const market = MARKET_SIZE[tam ?? ""];
    const monthly = result.recurring ? result.joining : result.expected;
    if (!market || monthly === null || monthly <= 0) {
        return null;
    }
    const share = monthly * 12 / market * 100;
    const words = share < 1 ? "under 1%" : Math.round(share) + "%";
    return "Your expected customers are " + words + " of the market you described.";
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
    /** The Page 2 channel (subchannel) this source's customers come through; "" while none is chosen. The Offering's Channels That Bring Them are read from these. */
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
    /** The sources the answers make that the founder removed (demandSourceKey): not made again until restored. */
    dismissed?: string[];
    /**
     * READY FROM (owner, 2026-11-17): for an Offering that is still an idea or still being built (O2), the month it is ready; its sales start then (withDemand
     * moves Sustainability's Begins to it where Begins is earlier). Read only while O2 says so.
     */
    readyFrom?: { month: string; year: string };
    /**
     * SEASONS (Questions 18, section 3, C10, approved 2026-12-15): each calendar month's sales against a usual month, January first, as typed -- "100" a usual
     * month, "0" closed, "" a usual month. Sustainability's volumes follow it.
     */
    seasons?: string[];
}

/** A month's share of a usual month's sales, January first, from Sales Forecast's Seasons; null where none is typed. */
export function seasonFactors(demand: DemandValue | undefined): number[] | null {
    const typed = (demand?.seasons ?? []).slice(0, 12);
    if (!typed.some(text => text.trim() !== "")) {
        return null;
    }
    return Array.from({ length: 12 }, (_, at) => {
        const value = readNumber(typed[at]);
        return value === null ? 1 : Math.min(999, value) / 100;
    });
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
        ...(Array.isArray(source.dismissed) && source.dismissed.length > 0 ? { dismissed: [...new Set(source.dismissed.map(asText).filter(Boolean))] } : {}),
        ...(asObject(source.readyFrom).month && asObject(source.readyFrom).year ? { readyFrom: { month: asText(asObject(source.readyFrom).month), year: asText(asObject(source.readyFrom).year) } } : {}),
        ...(Array.isArray(source.seasons) && source.seasons.some(entry => asText(entry) !== "") ? { seasons: Array.from({ length: 12 }, (_, at) => asText((source.seasons as unknown[])[at])) } : {})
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
    /** In words: how the figure was reached. */
    working: string;
    basis: string;
}

export interface DemandResult {
    /** Expected sales a month, or active customers for a recurring Offering. */
    expected: number | null;
    recurring: boolean;
    /** For a recurring Offering: new clients joining a month, all sources together. */
    joining: number | null;
    /** For a recurring Offering: months to reach nine tenths of the level. */
    monthsToNormal: number | null;
    /** Each source's part, in order. */
    sources: DemandSourceResult[];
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
            return done(expected, "of the " + round(base) + " a month won through the other sources, " + round(again * 100) + "% buy again" +
                (often ? ", " + often.label.toLowerCase() + " through their first year" : times === 1 ? "" : ", " + times + " times each") + ": about " + expected + " a month");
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
                        return [{ sales: stockists * orders * Math.max(1, units), words: stockists + " stockists ordering " + orders + " a month, " + Math.max(1, units) + " each" }];
                    }
                    const [visitors, buy] = [read("visitors"), read("buy")];
                    return visitors !== null && buy !== null ? [{ sales: visitors * Math.min(100, buy) / 100, words: visitors + " visitors, " + round(Math.min(100, buy)) + "% buy" }] : [];
                });
                if (lines.length === 0) return done(null, "");
                const expected = round(lines.reduce((sum, line) => sum + line.sales, 0));
                return done(expected, lines.map(line => line.words).join("; ") + ": about " + expected + per);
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

/** What a demand entry gives: expected sales, and how they were worked out. */
export function demandResult(demand: DemandValue | undefined, all?: Readonly<Record<string, DemandValue | undefined>>, seen: readonly DemandValue[] = []): DemandResult {

    const recurring = demand?.recurring === true;
    const empty: DemandResult = { expected: null, recurring, joining: null, monthsToNormal: null, sources: [], working: "" };
    if (!demand || demand.sources.length === 0) {
        return empty;
    }

    // Repeat purchases are not offered for a recurring Offering: its
    // clients stay, rather than buy again.
    const counted = demand.sources.filter(source =>
        !(recurring && DEMAND_SOURCES.find(type => type.id === source.type)?.oneOffOnly)
    );

    // Every source but repeat customers first: they are the base repeat purchases come from.
    const isRepeat = (source: DemandSource) => source.type === "repeat";
    // (After another Offering: that Offering's sales a month -- its new clients a month where it is bought every month --, read from the plan's other entries;
    // none where it would lead back here.)
    const before = (source: DemandSource): number | null => {
        const other = source.type === "crosssell" && source.inputs.from ? all?.[source.inputs.from] : undefined;
        if (!other || other === demand || seen.includes(other)) {
            return null;
        }
        const result = demandResult(other, all, [...seen, demand]);
        return result.recurring ? result.joining : result.expected;
    };
    const firstResults = counted.filter(source => !isRepeat(source)).map(source => sourceResult(source, recurring, null, before(source)));
    const complete = firstResults.filter(result => result.expected !== null);
    const base = complete.length > 0 ? round(complete.reduce((sum, result) => sum + result.expected!, 0)) : null;
    const byId = new Map(firstResults.map(result => [result.id, result]));
    const sources = counted.map(source => byId.get(source.id) ?? sourceResult(source, recurring, base));

    const counts = sources.filter(result => result.expected !== null);
    if (counts.length === 0) {
        return { ...empty, sources };
    }
    const total = round(counts.reduce((sum, result) => sum + result.expected!, 0));
    const parts = counts.map(result => result.label + ": " + result.working + ".");
    const sum = counts.length > 1 ? " Together about " + total + (recurring ? " new a month." : " a month.") : "";

    if (!recurring) {
        return { ...empty, expected: total, sources, working: parts.join(" ") + sum };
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
        expected, recurring, joining: total, monthsToNormal: months, sources,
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
    duration: string;
    /** LEGACY, read only (DV5, retired 2026-11-17, replaced by DV12): the Constraints text, moved once into holdUpsOther (one row a sentence) where it holds text. */
    constraints: string;
    /** DV6: how many customers one session serves (a class, a workshop, an event); "" is one. The hours typed are then a session's. */
    perSession: string;
    /** DV9 and DV10: the hours one batch takes to set up, and the units it makes; set-up adds DV9 / DV10 to each unit. */
    batchSetup: string;
    batchUnits: string;
    /** DV12, what can hold up delivery: "equipment" (DV7 equipmentId, DV8 holdsAtOnce), "materials" (DV13 supplierId), "other" (holdUpsOther, one a row). */
    holdUps: string[];
    equipmentId: string;
    holdsAtOnce: string;
    supplierId: string;
    holdUpsOther: string[];
    /** Before effort was split by person: one total, and who delivered it. */
    effort: string;
    deliverers: string[];
    /**
     * How it is delivered, as the founder chooses on its card: "unit",
     * once per unit sold, over a duration in weeks; or "monthly",
     * ongoing work for each active client every month (a retainer, a
     * subscription). "" is per unit.
     */
    mode: "unit" | "monthly" | "";
    /** For monthly work: whether each client's hours are a week's or a month's. */
    period: HoursPeriod;
}

export function createDelivery(): DeliveryValue {
    return { hours: {}, duration: "", constraints: "", perSession: "", batchSetup: "", batchUnits: "", holdUps: [], equipmentId: "", holdsAtOnce: "", supplierId: "", holdUpsOther: [], effort: "", deliverers: [], mode: "", period: "" };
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
            duration: asText(source.duration),
            constraints: asText(source.constraints),
            perSession: asText(source.perSession),
            batchSetup: asText(source.batchSetup),
            batchUnits: asText(source.batchUnits),
            holdUps: Array.isArray(source.holdUps) ? [...new Set(source.holdUps.map(asText).filter(id => HOLD_UP_IDS.includes(id)))] : [],
            equipmentId: asText(source.equipmentId),
            holdsAtOnce: asText(source.holdsAtOnce),
            supplierId: asText(source.supplierId),
            holdUpsOther: Array.isArray(source.holdUpsOther) ? source.holdUpsOther.map(asText) : [],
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
    { id: "equipment", label: "Equipment or a workspace" },
    { id: "materials", label: "Materials or stock from a supplier" },
    { id: "other", label: "Other" }
] as const;
const HOLD_UP_IDS: readonly string[] = HOLD_UPS.map(entry => entry.id);

/**
 * A COUNT OF AN OFFERING'S SALES, in words (Questions 19, 4.2): a name said in the plural counts itself ("1 Bespoke Commission", "3 Bespoke Commissions"); any other
 * name counts orders of it ("1 Trade Collection order", "3 Trade Collection orders").
 */
export function offeringCount(count: number, name: string): string {
    const figure = count.toLocaleString("en-GB", { maximumFractionDigits: 1 });
    const one = count === 1;
    const plural = /[^s]s$/i.test(name.trim());
    return figure + " " + (plural ? (one ? name.trim().replace(/s$/i, "") : name.trim()) : name.trim() + (one ? " order" : " orders"));
}

/** What can hold up an Offering's delivery, in words (DV12): the equipment and what it holds, the supplier, and the rows written under Other. */
export function holdUpsText(delivery: DeliveryValue, nameOf: (id: string) => string): string {
    return [
        ...(delivery.holdUps.includes("equipment") ? [(nameOf(delivery.equipmentId) || "Equipment or a workspace") + (delivery.holdsAtOnce.trim() ? ", holds " + delivery.holdsAtOnce.trim() + " at once" : "")] : []),
        ...(delivery.holdUps.includes("materials") ? [(nameOf(delivery.supplierId) || "Materials or stock from a supplier")] : []),
        ...(delivery.holdUps.includes("other") ? delivery.holdUpsOther.map(row => row.trim()).filter(Boolean) : []),
        // (A card not opened since DV5 retired: its Constraints text, as saved.)
        ...(delivery.constraints.trim() ? [delivery.constraints.trim()] : [])
    ].join("; ");
}

/** The planning ceiling (Questions 19, 4.1): a plan holds best with each person's delivery hours at 85% or less (Choo, 2016, after Kingman). */
export const PLANNING_CEILING = 0.85;

/** DV6 as a number: the customers one session serves (one where it is not said). */
export function customersPerSession(delivery: DeliveryValue | undefined): number {
    const typed = readNumber(delivery?.perSession ?? "");
    return delivery && delivery.mode !== "monthly" && typed !== null && typed > 1 ? typed : 1;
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
export function deliveryAllocation(delivery: DeliveryValue | undefined): Record<string, number> {
    const result: Record<string, number> = {};
    if (!delivery) {
        return result;
    }
    const per = customersPerSession(delivery);
    for (const [personId, text] of Object.entries(delivery.hours)) {
        const hours = readNumber(text);
        if (hours !== null && hours > 0) {
            // Monthly work given a week is converted; a unit's hours stand as they are.
            result[personId] = monthlyHours(hours, delivery.mode === "monthly" ? delivery.period : "") / per;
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

/** What a founder gives to delivery. */
interface FounderHours {
    id?: string;
    name: string;
    /** Working hours, for the founder's period: the one hours figure typed. */
    hours: string;
    /** Time Off, weeks a year (Questions 19 s4.8). */
    timeOff?: string;
    /** Their ongoing activities' hours a month (`foundersWithActivityHours`, Questions 19 s4.9); none where not given. */
    activityHours?: number;
    /** The period the working hours (and the salary) are given for; "" is a month. */
    period?: FounderPeriod;
}

/** Time Off, weeks a year, as a share of the year (0 to 1). */
export function timeOffShare(timeOff: string | undefined): number {
    const weeks = readNumber(timeOff ?? "");
    return weeks === null ? 0 : Math.min(52, Math.max(0, weeks)) / 52;
}

/**
 * A FOUNDER'S DELIVERY HOURS A MONTH, WORKED OUT (the time budget, T7; owner, 2026-12-15 12:30 UTC+2: "instead of typing the working hours, and how many of them
 * are delivery, they should be counted by existed activities, or other parts"; his pick 13:10 UTC+2; Questions 19 s4.9): the working hours a month, less
 * the Time Off's share of them, less the ongoing activities' hours. Never typed; never under 0. Null without working hours.
 */
export function founderDeliveryHours(founder: FounderHours): number | null {
    const working = founderWorkingHours(founder);
    return working === null ? null : Math.max(0, working * (1 - timeOffShare(founder.timeOff)) - (founder.activityHours ?? 0));
}

/** A founder's working hours a month, converted from a week or a year if given so. */
export function founderWorkingHours(founder: FounderHours): number | null {
    const hours = readNumber(founder.hours);
    return hours === null ? null : monthlyFromFounderPeriod(hours, founder.period ?? "");
}

/**
 * WHAT EACH FOUNDER'S HOURS ALLOW (K1 of the merged time & cost plan, 2026-12-16): one sale's hours fall on the founders named on its Delivery card, each
 * by their own hours a unit, so each founder allows their own delivery hours over their own hours a unit -- Maya's five Commissions, not the founders' ten
 * together. Hours given to no one founder ("" on the card) are done by the founders together: their pooled hours over everything a unit takes from them.
 */
function founderLimits(founders: readonly (FounderHours & { id: string })[], delivery: DeliveryValue | undefined): { name: string; sales: number }[] {
    const allocation = deliveryAllocation(delivery);
    const limits: { name: string; sales: number }[] = [];
    for (const founder of founders) {
        const perUnit = allocation[founder.id] ?? 0;
        const hours = founderDeliveryHours(founder);
        if (perUnit > 0 && hours !== null) {
            limits.push({ name: founder.name.trim() || "A founder", sales: Math.max(0, Math.floor(hours / perUnit)) });
        }
    }
    const shared = allocation[""] ?? 0;
    const available = deliveryHours(founders);
    if (shared > 0 && available !== null && available > 0) {
        const all = shared + founders.reduce((sum, founder) => sum + (allocation[founder.id] ?? 0), 0);
        limits.push({ name: "Founders' hours", sales: Math.floor(available / all) });
    }
    return limits;
}

/**
 * WHAT THE FOUNDERS' HOURS ALLOW (P2; owner, 2026-11-18 03:01, "All, P1 to P9"; each founder apart since K1, 2026-12-16): the fewest sales a month any
 * founder's delivery hours allow of an Offering alone (founderLimits) -- a ceiling to check the expected sales against, never a start. Null where none is said.
 */
export function capacityCeiling(founders: readonly (FounderHours & { id: string })[], delivery: DeliveryValue | undefined): number | null {
    const limits = founderLimits(founders, delivery);
    return limits.length > 0 ? Math.min(...limits.map(limit => limit.sales)) : null;
}

/** One thing an Offering's sales a month are limited by, and how many it allows. */
interface OfferingLimit {
    kind: "founders" | "person" | "equipment";
    /** The founders' hours, a person's name, or the equipment's name. */
    name: string;
    /** Sales a month it allows, were this the only Offering. */
    sales: number;
}

/** A limit in words, before "about N a month": "Maya Chen's delivery hours allow", "the founders' delivery hours allow", "the looms allow". */
export function limitWords(limit: OfferingLimit): string {
    return limit.kind === "founders"
        ? (limit.name === "Founders' hours" ? "the founders' delivery hours allow" : limit.name + "'s delivery hours allow")
        : limit.kind === "person" ? limit.name + "'s hours allow" : limit.name + " allows";
}

/**
 * WHAT LIMITS AN OFFERING'S SALES (the limiting factor: CIMA, "Limiting factor analysis"; owner, 2026-12-14 07:40 UTC+2): each resource one sale uses, and
 * the sales a month it allows on its own -- the founders' delivery hours over their hours a unit (capacityCeiling); a Staff, Partner or Supplier's hours
 * a month they can give over their hours a unit; the equipment's units at once over the weeks each takes (DV7, DV8, Calendar Time; a session serves several).
 * Smallest first: the first is the limit. Nothing here is asked anew; a resource whose figures are not given is left out.
 */
export function offeringLimits(
    founders: readonly (FounderHours & { id: string })[],
    delivery: DeliveryValue | undefined,
    external: readonly { id: string; name: string; hoursAvailable: number | null }[],
    equipmentName: string
): OfferingLimit[] {
    // (Each founder apart, by name (K1): the one whose hours run out first is the limit.)
    const limits: OfferingLimit[] = founderLimits(founders, delivery).map(limit => ({ kind: "founders" as const, ...limit }));
    const allocation = deliveryAllocation(delivery);
    for (const person of external) {
        const perUnit = allocation[person.id] ?? 0;
        if (perUnit > 0 && person.hoursAvailable !== null && person.hoursAvailable > 0) {
            limits.push({ kind: "person", name: person.name, sales: Math.floor(person.hoursAvailable / perUnit) });
        }
    }
    const equipment = equipmentLimit(delivery);
    if (equipment !== null) {
        limits.push({ kind: "equipment", name: equipmentName || "The equipment", sales: equipment });
    }
    return limits.sort((a, b) => a.sales - b.sales);
}

/** The sales a month the equipment allows (DV7, DV8, Calendar Time): its units at once over the weeks each takes, a session serving several; null where not said. */
export function equipmentLimit(delivery: DeliveryValue | undefined): number | null {
    const holds = readNumber(delivery?.holdsAtOnce ?? "");
    const weeks = readNumber(delivery?.duration ?? "");
    return delivery && delivery.mode !== "monthly" && delivery.holdUps.includes("equipment") && holds !== null && holds > 0 && weeks !== null && weeks > 0
        ? Math.floor(holds * customersPerSession(delivery) * WEEKS_PER_MONTH / weeks)
        : null;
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
    offering?: { resources: readonly { id: string; category: string; hoursAvailable: string; timeOff?: string; startDate?: string }[] };
    resources?: Readonly<Record<string, readonly { slots: readonly { id: string; hoursAvailable: string; timeOff?: string; startDate?: string }[] }[]>>;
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
        // (Less their Time Off's share: Questions 19 s4.8.)
        const hours = readNumber(card.hoursAvailable);
        return hours !== null && hours > 0 ? [{ id: card.id, hours: hours * (1 - timeOffShare(card.timeOff)), startDate: card.startDate ?? "" }] : [];
    });
}

/** The organization's controlled capacity: every founder's delivery hours. Null when none is known. */
export function deliveryHours(founders: readonly FounderHours[]): number | null {
    const known = founders.map(founderDeliveryHours).filter((hours): hours is number => hours !== null);
    return known.length > 0 ? known.reduce((sum, hours) => sum + hours, 0) : null;
}

interface FounderLoad {
    id: string;
    name: string;
    /** Delivery hours a month. */
    available: number;
    /** Month by month: hours for recurring work, then for the other Offerings. */
    recurring: number[];
    other: number[];
    /** The first month the founder's work exceeds the hours; null if never. */
    firstShortfall: number | null;
    /** The first month the founder's work passes the planning ceiling (85% of the hours); null if never. */
    firstAboveCeiling: number | null;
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
    /** All founders' delivery hours a month: the controlled capacity. */
    available: number;
    /** Founders' hours the expected sales need, month by month. */
    needed: number[];
    /** Of which recurring work, served first. */
    committed: number[];
    peak: number;
    peakIndex: number;
    /** The first month any founder, or the founders together, run short; null if never. */
    firstShortfall: number | null;
    founders: FounderLoad[];
    /** Effort recorded without naming who does it: counted against the founders together. */
    unassigned: number[];
    /** Hours needed from external professionals: beside the capacity, not in it. */
    external: ExternalLoad[];
    /** Offerings with sales but no effort recorded: left out. */
    unmeasured: string[];
    /** Equipment whose units at once allow fewer sales than the expected sales need (K5): the first month over, by its name. */
    equipment?: { name: string; allows: number; peak: number; firstShort: number }[];
}

/**
 * Expected sales against the founders' capacity. Each month, every
 * Offering's volume times each person's hours per unit: founders' hours
 * against their own delivery hours (recurring work first), external
 * professionals' hours reported apart. Null when there is nothing to
 * compare: no founder delivery hours, or no effort recorded anywhere.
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
    ends: Readonly<Record<string, number>> = {}
): CapacityCheck | null {

    const withHours = founders
        .map((founder, index) => ({
            id: founder.id ?? "founder-" + index,
            name: founder.name.trim() || "Founder " + (index + 1),
            available: founderDeliveryHours(founder)
        }))
        .filter((founder): founder is { id: string; name: string; available: number } => founder.available !== null);

    if (withHours.length === 0) {
        return null;
    }

    const zeros = () => new Array<number>(length).fill(0);
    const loads = new Map(withHours.map(founder => [founder.id, { recurring: zeros(), other: zeros() }]));
    const external = new Map<string, number[]>();
    const unassigned = zeros();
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
        // (BEFORE A PERSON STARTS (owner, 2026-12-15 11:58 UTC+2: "Staff hrs is part of the resources. Are they related with any of the offering's capacity and
        // delivery?"; Questions 19 s4.6): a Staff, Partner or Supplier's part of a sale, in the months before their start date, is done by the others who
        // deliver it, each by their own share; with nobody else named, by the founders together.)
        // (AFTER THEY LEAVE (K1, 2026-12-16): the same from the month after a card's End date.)
        const working = (personId: string, index: number) => (starts[personId] ?? 0) <= index && (ends[personId] === undefined || index <= ends[personId]);
        const present = (index: number) => Object.entries(allocation).filter(([personId]) => working(personId, index));
        for (const [personId, perUnit] of Object.entries(allocation)) {
            const target = targetOf(personId);
            volumes.slice(0, length).forEach((volume, index) => {
                if (working(personId, index)) {
                    target[index] += volume * perUnit;
                    return;
                }
                const others = present(index);
                const otherHours = others.reduce((sum, [, hours]) => sum + hours, 0);
                if (otherHours <= 0) {
                    unassigned[index] += volume * perUnit;
                    return;
                }
                for (const [otherId, hours] of others) {
                    targetOf(otherId)[index] += volume * perUnit * hours / otherHours;
                }
            });
        }
    }

    if (!measured) {
        return null;
    }

    const shortfallOf = (need: number[], available: number) => {
        const index = need.findIndex(hours => hours > available + 0.05);
        return index < 0 ? null : index;
    };
    const peakOf = (values: number[]) => {
        const peak = Math.max(0, ...values);
        return { peak, peakIndex: values.indexOf(peak) };
    };

    const founderLoads: FounderLoad[] = withHours.map(founder => {
        const load = loads.get(founder.id)!;
        const total = load.recurring.map((hours, index) => hours + load.other[index]);
        return {
            ...founder,
            recurring: load.recurring,
            other: load.other,
            firstShortfall: shortfallOf(total, founder.available),
            firstAboveCeiling: shortfallOf(total, founder.available * PLANNING_CEILING),
            ...peakOf(total)
        };
    });

    const available = withHours.reduce((sum, founder) => sum + founder.available, 0);
    const committed = founderLoads.reduce((sum, founder) => sum.map((hours, index) => hours + founder.recurring[index]), zeros());
    const needed = founderLoads.reduce(
        (sum, founder) => sum.map((hours, index) => hours + founder.recurring[index] + founder.other[index]),
        unassigned.slice()
    );
    const shortfalls = [shortfallOf(needed, available), ...founderLoads.map(founder => founder.firstShortfall)]
        .filter((index): index is number => index !== null);

    return {
        available,
        needed,
        committed,
        ...peakOf(needed),
        firstShortfall: shortfalls.length > 0 ? Math.min(...shortfalls) : null,
        founders: founderLoads,
        unassigned,
        external: [...external.entries()].map(([id, hours]) => ({
            id, name: names[id] ?? "External professional", hours, peak: Math.max(0, ...hours), available: externalAvailable[id] ?? null
        })),
        unmeasured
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
    streams: readonly { offeringId: string; price: string; itemsPerOrder: string }[]
): { hours: Record<string, number>; revenue: Record<string, number> } {
    const hours: Record<string, number> = {};
    for (const [offeringId, entry] of Object.entries(delivery)) {
        const effort = deliveryEffort(entry);
        const expected = demandResult(demand[offeringId], demand).expected;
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
 * FEES FOLLOW WHERE THEY PAY (owner, 2026-11-17 09:09, option (a)): each Offering's revenue a month at each subchannel where its customers pay, by the same
 * "category\u0001name" keys as offeringChannelRevenue -- what a fee (a marketplace's, a payment service's) is charged on. The Offering's revenue is shared equally
 * among the Purchase-stage subchannels of its Segment that serve it (an Online Store, a marketplace, a Studio / Shop, a market, a stockist); the Discover channels
 * take none. The part paid on the founder's own subchannels (every one but a marketplace, which takes the money and its own fee) that no fee of its own covers is
 * paid through the Segment's payment services (Direct Payment) serving the Offering, equally. With no paying subchannel, the payment services share it all. The
 * revenue is the whole revenue (offeringMonthlyRevenue): only how the fees are charged moves.
 */
export function offeringPayingRevenue(
    demand: Readonly<Record<string, DemandValue | undefined>>,
    streams: readonly { offeringId: string; price: string; itemsPerOrder: string }[],
    segments: readonly { segmentId: string; channels: readonly PayingChannel[]; offerings?: readonly { offeringId: string }[] }[],
    /** The subchannels (ids) holding a fee of their own: their part is paid there, not through a payment service. */
    feeCovered: ReadonlySet<string>
): Record<string, Record<string, number>> {
    const out: Record<string, Record<string, number>> = {};
    const keyOf = (channel: PayingChannel) => channel.category.trim() + "\u0001" + channel.name.trim();
    for (const [offeringId, revenue] of Object.entries(offeringMonthlyRevenue(demand, streams))) {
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
        const add = (channel: PayingChannel, amount: number) => {
            out[offeringId] = { ...(out[offeringId] ?? {}), [keyOf(channel)]: (out[offeringId]?.[keyOf(channel)] ?? 0) + amount };
        };
        places.forEach(place => add(place, revenue / places.length));
        const own = places.length === 0 ? 1
            : places.filter(place => place.category.trim() !== MARKETPLACE_CHANNEL_CATEGORY && !feeCovered.has(place.id)).length / places.length;
        payments.forEach(payment => add(payment, revenue * own / payments.length));
    }
    return out;
}
