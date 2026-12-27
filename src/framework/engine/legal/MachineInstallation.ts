import { schemeKeyOf } from "../ActivityClassification.ts";
import { SOURCES, type Source } from "../Sources.ts";

/*
    WHAT A MACHINE NEEDS BEFORE ITS FIRST RUN, BY THE ACTIVITY AND THE COUNTRY (owner, 2026-12-27 12:13 UTC+2: "At the production (activity) card, at the i next to
    the unit add the related help text according the country and business code"; the owner's research doc "What needs installing: machines and tools in
    six countries"). Two readings, both for the Unit's "i" of a Production activity:
      - the connections the Organisation's activity codes usually need, each with who installs it and what is checked in the Organisation's country;
      - the check before first use every machine gets in that country.
    Only an activity whose machines need an installer has a row (owner, 2026-12-27 08:56 UTC+2: "Keep only if there is a need of installment or first operation"),
    and only a connection a regulator's page names for it. Food is left out, as everywhere (Questions 4 s17).
*/

/** The kinds of connection a regulator's page names for a start-up's machines (the research doc's eight kinds, less the three no activity row needs). */
export type Connection = "extraction" | "pressure" | "water" | "drains" | "lifting";

type Family = "sic" | "naics" | "anzsic";
const familyOf = (country: string): Family => {
    const scheme = schemeKeyOf(country);
    return scheme === "us" || scheme === "ca" ? "naics" : scheme === "au" || scheme === "nz" ? "anzsic" : "sic";
};
const digits = (code: string) => code.replace(/\D/g, "");

/**
 * The activities, by code prefix in each scheme family, and what their machines usually connect to. SIC 2007 and NACE Rev. 2 share their classes (16 and 31 wood
 * and furniture, 18.12 printing, 23.4 ceramics, 25 metal products, 32.12 jewellery, 45.2 vehicle repair, 95 repairs, 96.02 hairdressing, 96.09 grooming and
 * tattooing); NAICS 2022 (US and Canada) and ANZSIC 2006 (Australia, and New Zealand's BIC codes, which begin with the ANZSIC class) name the same work.
 */
const ACTIVITY_CONNECTIONS: Readonly<Record<Family, readonly { prefixes: readonly string[]; connections: readonly Connection[] }[]>> = {
    sic: [
        { prefixes: ["16", "31"], connections: ["extraction"] },
        { prefixes: ["1812"], connections: ["extraction", "drains"] },
        { prefixes: ["234"], connections: ["extraction"] },
        { prefixes: ["25", "3212"], connections: ["extraction", "pressure"] },
        { prefixes: ["452"], connections: ["lifting", "pressure", "drains"] },
        { prefixes: ["95"], connections: ["pressure"] },
        { prefixes: ["9602", "9609"], connections: ["water", "drains"] }
    ],
    naics: [
        { prefixes: ["321", "337"], connections: ["extraction"] },
        { prefixes: ["32311"], connections: ["extraction", "drains"] },
        { prefixes: ["32711"], connections: ["extraction"] },
        { prefixes: ["332", "33991"], connections: ["extraction", "pressure"] },
        { prefixes: ["8111"], connections: ["lifting", "pressure", "drains"] },
        { prefixes: ["8112", "8113", "8114"], connections: ["pressure"] },
        { prefixes: ["81211", "81291"], connections: ["water", "drains"] },
        { prefixes: ["812199", "812190"], connections: ["water", "pressure"] }
    ],
    anzsic: [
        { prefixes: ["14", "251"], connections: ["extraction"] },
        { prefixes: ["161"], connections: ["extraction", "drains"] },
        { prefixes: ["202"], connections: ["extraction"] },
        { prefixes: ["22", "2591"], connections: ["extraction", "pressure"] },
        { prefixes: ["941"], connections: ["lifting", "pressure", "drains"] },
        { prefixes: ["942", "949"], connections: ["pressure"] },
        { prefixes: ["9511", "9539"], connections: ["water", "drains"] }
    ]
};

/** What one connection needs in one country: the words, and the official page that says it (none where no page was found, and then the words name no law). */
interface CountryRule {
    text: string;
    source?: Source;
}

/** The name of each connection, as its point's title. */
const CONNECTION_NAMES: Readonly<Record<Connection, string>> = {
    extraction: "Extraction",
    pressure: "Pressure",
    water: "Water supply",
    drains: "Drains",
    lifting: "Lifting"
};

/** Who installs each connection and what is checked, in each country (the research doc's "Who installs, by country", opened 2026-12-27). */
const RULES: Readonly<Record<Connection, Readonly<Record<string, CountryRule>>>> = {
    extraction: {
        GB: { text: "Examined by a competent person at least every 14 months.", source: SOURCES.hseLevFaqs },
        IE: { text: "Commissioned by the installer, with a report.", source: SOURCES.hsaLevGuidance },
        US: { text: "Hoods as close to the source as they can be, with an air cleaner.", source: SOURCES.oshaWoodDust },
        CA: { text: "In Ontario, designed for the process and kept in good condition.", source: SOURCES.ontarioDesignatedSubstances },
        AU: { text: "Designed with the installer and tested as its standard sets.", source: SOURCES.qldLev },
        NZ: { text: "Tested once installed, then at least every 12 months.", source: SOURCES.nzLevQuickGuide }
    },
    pressure: {
        GB: { text: "Over 0.5 bar, a written scheme of examination before first use.", source: SOURCES.hsePssr },
        IE: { text: "Inspected by a competent person before first use.", source: SOURCES.hsaPressureSystems },
        US: { text: "Each state sets its permits. California asks one for an air tank over 1.5 cubic feet.", source: SOURCES.calOshaPressure },
        CA: { text: "In Ontario, registered and inspected before first use.", source: SOURCES.tssaPressureVessels },
        AU: { text: "In Queensland, vessels of hazard level A to C are registered.", source: SOURCES.qldPlantRegistration },
        NZ: { text: "A current certificate of inspection before use.", source: SOURCES.nzPecpr }
    },
    water: {
        GB: { text: "Tell the water company before fitting a backflow device or a pump over 12 litres a minute.", source: SOURCES.ukWaterFittings },
        IE: { text: "Uisce Éireann approves a new connection.", source: SOURCES.cruWaterConnections },
        US: { text: "Each city sets its backflow rule, such as New York City's yearly test.", source: SOURCES.nycCrossConnection },
        CA: { text: "Each city sets its rule. Toronto asks a backflow device on every business property.", source: SOURCES.torontoBackflow },
        AU: { text: "In Sydney, a backflow device fitted by a licensed plumber.", source: SOURCES.sydneyWaterBackflow },
        NZ: { text: "In Auckland, a backflow device for a salon, tested every year.", source: SOURCES.watercareBackflow }
    },
    drains: {
        GB: { text: "The water company's consent before waste water goes to the sewer.", source: SOURCES.ukWaterIndustryAct118 },
        IE: { text: "A trade effluent licence from Uisce Éireann.", source: SOURCES.uisceTradeEffluent },
        US: { text: "Each city sets its sewer rules and the traps they need.", source: SOURCES.pierceHairPet },
        CA: { text: "Ask the city which traps and permits its sewer needs." },
        AU: { text: "In Sydney, Sydney Water's consent, naming the trap.", source: SOURCES.sydneyWaterTrade },
        NZ: { text: "The council's trade waste bylaw.", source: SOURCES.aucklandTradeWaste }
    },
    lifting: {
        GB: { text: "Examined before first use, then every 6 or 12 months.", source: SOURCES.hseLiftingExaminations },
        IE: { text: "Tested before first use, then a vehicle lift every 12 months.", source: SOURCES.ieGeneralApplicationSch1 },
        US: { text: "Hoists inspected before first use, then every 1 to 12 months.", source: SOURCES.oshaCranes },
        CA: { text: "In Ontario, an engineer's review before first use.", source: SOURCES.ontarioPreStart },
        AU: { text: "In Queensland, lifts are registered.", source: SOURCES.qldPlantRegistration },
        NZ: { text: "A crane needs a current certificate of inspection.", source: SOURCES.nzPecpr }
    }
};

/** The check before first use every machine gets in each country (the research doc's "Before the machine first runs"). */
const FIRST_USE: Readonly<Record<string, CountryRule>> = {
    GB: { text: "Inspected after installing, and everyone trained before using it.", source: SOURCES.hseInspectionWorkEquipment },
    IE: { text: "An inspection after installing, before first use.", source: SOURCES.ieGeneralApplicationReg30 },
    US: { text: "A written lockout procedure for cleaning and repair.", source: SOURCES.oshaLockout },
    CA: { text: "In Ontario, an engineer reviews a dust collector or guarded machine first.", source: SOURCES.ontarioPreStart },
    AU: { text: "Commissioned by a competent person, with test runs.", source: SOURCES.swaPlantCode },
    NZ: { text: "Everyone trained, with its instructions and emergency stops shown.", source: SOURCES.nzSafeUseMachinery }
};

/** The connections the Organisation's activity codes usually need, in the table's order; empty where no code has a row. */
export function connectionsFromCodes(country: string, codes: readonly string[]): Connection[] {
    const rows = ACTIVITY_CONNECTIONS[familyOf(country)];
    const found = new Set<Connection>();
    for (const code of codes) {
        const plain = digits(code);
        if (!plain) {
            continue;
        }
        rows.filter(row => row.prefixes.some(prefix => plain.startsWith(prefix))).forEach(row => row.connections.forEach(connection => found.add(connection)));
    }
    return (Object.keys(CONNECTION_NAMES) as Connection[]).filter(connection => found.has(connection));
}

/** One point of the "i": a bold title and its words. */
interface InstallPoint {
    title: string;
    text: string;
}

/**
 * The Unit's "i" points for the Organisation's country and activity codes: a lead line naming the codes, one point per connection, then the check before
 * first use; with the official page of each, named by the point it backs. Nothing for a country the app has no rules for.
 */
export function installationHelp(country: string, codes: readonly string[]): { lead?: string; points: InstallPoint[]; sources: { title: string; source: Source }[] } {
    const first = FIRST_USE[country];
    if (!first) {
        return { points: [], sources: [] };
    }
    const connections = connectionsFromCodes(country, codes);
    const named = codes.filter(code => connectionsFromCodes(country, [code]).length > 0);
    const rules = connections.map(connection => ({ title: CONNECTION_NAMES[connection], rule: RULES[connection][country] }));
    const points = [...rules.map(({ title, rule }) => ({ title, text: rule.text })), { title: "First use", text: first.text }];
    // (Each page under the name of the point it backs, so two pages of one publisher stay apart: "Extraction: (Health and Safety Executive, n.d.)".)
    const sources = [...rules.map(({ title, rule }) => ({ title, source: rule.source })), { title: "First use", source: first.source }]
        .filter((entry): entry is { title: string; source: Source } => entry.source !== undefined);
    return {
        lead: named.length > 0 ? "From your activity code " + named.join(", ") + ", before the first run:" : "Before the first run:",
        points,
        sources
    };
}
