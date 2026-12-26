import { schemeKeyOf, type SchemeKey } from "../ActivityClassification.ts";

/*
    THE OFFERINGS AGAINST THE ACTIVITY CODES (owner, 2026-12-18 14:36 and 14:49 UTC+2, the Offering card proposal G3 and G8: "double check if the offerings reflects on the
    business legal activities", "Make a mechanism to detect and require changes when an offering does not match with the existing activities"). One table, read two
    ways: from the Organisation's activity codes, the kinds of Offering that fit them come first on the Offering card (never hidden); from an Offering's kind, whether
    any of the codes covers it. A code the table says nothing of is never held against an Offering: only a code that names other kinds can show a mismatch.
*/

/** What an Offering is, for its activity: its Type, and for a Service whether it is a class or event (O1's tick; owner, 2026-12-18 16:21 UTC+2: "So no groups at all"). */
type OfferingKind = "physical" | "digital" | "classes" | "service";

type Family = "sic" | "naics" | "anzsic";
const familyOf = (country: string): Family => {
    const scheme = schemeKeyOf(country);
    return scheme === "us" || scheme === "ca" ? "naics" : scheme === "au" || scheme === "nz" ? "anzsic" : "sic";
};
const digits = (code: string) => code.replace(/\D/g, "");
const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, at) => String(from + at));

/**
 * The code prefixes of each kind, by scheme family (food left out: Tiles does not cover it, Questions 4 s17). SIC 2007 / NACE Rev. 2 / ISIC Rev. 4 share their
 * divisions: 13 to 33 manufacturing, 45 to 47 trade, 58 publishing (58.2 software), 59 film and music, 62 and 63 IT and information, 41 to 43 construction, 69 to
 * 75 professional services, 81 to 82 building and office services, 85 education, 86 to 88 health and care, 90 and 93 arts and recreation, 95 repairs, 96 personal
 * services. NAICS 2022: 31 to 33 manufacturing, 42 to 45 trade, 513 publishing, 512 film and music, 518 and 519 data, 23 construction, 541 professional services, 561
 * administrative services, 611 education, 62 health and care, 711 and 713 arts and recreation, 811 repairs, 812 personal services. ANZSIC 2006: 13 to 25
 * manufacturing, 33 to 43 trade, 54 publishing, 55 film and music, 57 and 59 internet, 30 to 32 construction, 69 and 70 professional and IT services, 72 and 73
 * administrative and cleaning services, 82 education, 84 to 87 health and care, 90 and 91 arts and recreation, 94 repairs, 95 personal services.
 */
const KIND_CODES: Readonly<Record<Family, Readonly<Record<OfferingKind, readonly string[]>>>> = {
    sic: {
        physical: [...range(13, 33), "45", "46", "47", "581"],
        // (Files for others' work, stock photos and online courses: 74.10, 74.20 and 85.59, the plan's section 14, 2026-12-22.)
        digital: ["58", "59", "62", "63", "741", "742", "8559"],
        classes: ["85", "90", "93", "823"],
        service: ["41", "42", "43", "59", "62", "69", "70", "71", "72", "73", "74", "75", "81", "82", "86", "87", "88", "95", "96"]
    },
    naics: {
        physical: ["31", "32", "33", "42", "44", "45", "5131"],
        digital: ["513", "512", "516", "518", "519", "5415", "541430", "54192", "61169"],
        classes: ["611", "711", "713", "56192"],
        service: ["23", "512", "541", "561", "62", "811", "812"]
    },
    anzsic: {
        physical: [...range(13, 25), ...range(33, 43), "541"],
        digital: ["54", "55", "57", "59", "70", "6924", "6991", "8219"],
        classes: ["82", "90", "91"],
        service: ["30", "31", "32", "55", "69", "70", "72", "73", "84", "85", "86", "87", "94", "95"]
    }
};

/** The kinds a code fits; empty where the table says nothing of it (then nothing is ordered by it, and nothing held against it). */
export function kindsFromCode(country: string, code: string): OfferingKind[] {
    const plain = digits(code);
    if (!plain) {
        return [];
    }
    const table = KIND_CODES[familyOf(country)];
    return (Object.keys(table) as OfferingKind[]).filter(kind => table[kind].some(prefix => plain.startsWith(prefix)));
}

/** The kinds the Organisation's codes fit, in the order of its codes (the first is the main activity). */
export function kindsFromCodes(country: string, codes: readonly string[]): OfferingKind[] {
    return [...new Set(codes.flatMap(code => kindsFromCode(country, code)))];
}

/**
 * THE CODES OF WORK PRICED FOR EACH CUSTOMER (the Profile & Segment plan, change 11; owner's go 2026-12-26 23:16 UTC+2): construction, IT and professional, scientific
 * and technical services, where a price usually follows the job, so a quote comes first on the Profile's D1. SIC 2007 / NACE: 41 to 43, 62, 69 to 74; NAICS 2022: 23,
 * 541; ANZSIC 2006: 30 to 32, 69, 70. Only an order: a code says what the business may sell, not how each Offering is priced.
 */
const QUOTED_CODES: Readonly<Record<Family, readonly string[]>> = {
    sic: ["41", "42", "43", "62", "69", "70", "71", "72", "73", "74"],
    naics: ["23", "541"],
    anzsic: ["30", "31", "32", "69", "70"]
};

/** Whether one of the Organisation's codes is work usually priced for each customer (QUOTED_CODES). */
export function quotedFromCodes(country: string, codes: readonly string[]): boolean {
    return codes.some(code => {
        const plain = digits(code);
        return plain !== "" && QUOTED_CODES[familyOf(country)].some(prefix => plain.startsWith(prefix));
    });
}

/** An Offering's kind, from its Type and, for a Service, its form ("classes": a skill they learn in a session or a course, offeringFormOf); null where it is not known yet. */
export function offeringKindOf(type: string, group: string | undefined): OfferingKind | null {
    if (type === "Physical product") {
        return "physical";
    }
    if (type === "Digital product") {
        return "digital";
    }
    return type === "Service" ? (group === "classes" ? "classes" : "service") : null;
}

/**
 * Whether the Organisation's activity codes cover an Offering of this kind: true where a code fits it, or where a code is one the table says nothing of (Tiles
 * cannot tell, so it does not ask); false only where every code names other kinds; no codes, true.
 */
export function kindFitsCodes(country: string, codes: readonly string[], type: string, group: string | undefined): boolean {
    const named = codes.filter(code => digits(code) !== "");
    if (named.length === 0) {
        return true;
    }
    const kind = offeringKindOf(type, group);
    if (!kind) {
        return true;
    }
    return named.some(code => {
        const kinds = kindsFromCode(country, code);
        // (A class or event is a service too: an education or events code covers a Service left unticked, so unticking Classes & events never asks
        // for a design or cleaning code (owner, 2026-12-18 21:48 UTC+2: "If I unticked the Classes & events, appears this image").)
        return kinds.length === 0 || kinds.includes(kind) || (kind === "service" && kinds.includes("classes"));
    });
}

/** A code offered to add, with its title in the country's classification. */
interface FittingCode { code: string; title: string }

/** Each scheme's edition, as an activity saves it (the classification file's own). */
export const SCHEME_EDITIONS: Readonly<Record<SchemeKey, string>> = { uk: "2007", ie: "NACE Rev. 2", us: "NAICS 2022", ca: "NAICS Canada 2022 v1.0", au: "ANZSIC 2006 Revision 2.0", nz: "BIC Code List 2022 (valid from 1 April 2022 to 1 April 2023, status Released)", isic: "ISIC Rev. 4" };

/** The codes offered to add, by scheme: the closest final code of each kind first (each checked in the app's own classification files). */
const FITTING_CODES: Readonly<Record<SchemeKey, Readonly<Record<OfferingKind, readonly FittingCode[]>>>> = {
    uk: { classes: [{ code: "85520", title: "Cultural education" }, { code: "85510", title: "Sports and recreation education" }, { code: "85590", title: "Other education nec" }], service: [{ code: "74100", title: "Specialised design activities" }, { code: "70229", title: "Management consultancy activities (other than financial management)" }, { code: "62012", title: "Business and domestic software development" }, { code: "96090", title: "Other personal service activities nec" }, { code: "81210", title: "General cleaning of buildings" }], digital: [{ code: "58290", title: "Other software publishing" }, { code: "63990", title: "Other information service activities nec" }], physical: [{ code: "32990", title: "Other manufacturing nec" }, { code: "47910", title: "Retail sale via mail order houses or via Internet" }] },
    ie: { classes: [{ code: "85.52", title: "Cultural education" }, { code: "85.51", title: "Sports and recreation education" }, { code: "85.59", title: "Other education n.e.c." }], service: [{ code: "74.10", title: "Specialised design activities" }, { code: "70.22", title: "Business and other management consultancy activities" }, { code: "62.01", title: "Computer programming activities" }, { code: "96.09", title: "Other personal service activities n.e.c." }, { code: "81.21", title: "General cleaning of buildings" }], digital: [{ code: "58.29", title: "Other software publishing" }, { code: "63.99", title: "Other information service activities n.e.c." }], physical: [{ code: "32.99", title: "Other manufacturing n.e.c." }, { code: "47.91", title: "Retail sale via mail order houses or via Internet" }] },
    us: { classes: [{ code: "611610", title: "Fine Arts Schools" }, { code: "611620", title: "Sports and Recreation Instruction" }, { code: "611699", title: "All Other Miscellaneous Schools and Instruction" }], service: [{ code: "541430", title: "Graphic Design Services" }, { code: "541611", title: "Administrative Management and General Management Consulting Services" }, { code: "541511", title: "Custom Computer Programming Services" }, { code: "812990", title: "All Other Personal Services" }, { code: "561720", title: "Janitorial Services" }], digital: [{ code: "513210", title: "Software Publishers" }, { code: "519290", title: "Web Search Portals and All Other Information Services" }], physical: [{ code: "339999", title: "All Other Miscellaneous Manufacturing" }, { code: "455219", title: "All Other General Merchandise Retailers" }] },
    ca: { classes: [{ code: "611610", title: "Fine arts schools" }, { code: "611620", title: "Athletic instruction" }, { code: "611690", title: "All other schools and instruction" }], service: [{ code: "541430", title: "Graphic design services" }, { code: "541611", title: "Administrative management and general management consulting services" }, { code: "541514", title: "Computer systems design and related services (except video game design and development)" }, { code: "812990", title: "All other personal services" }, { code: "561722", title: "Janitorial services (except window cleaning)" }], digital: [{ code: "513211", title: "Software publishers (except video game publishers)" }, { code: "519290", title: "Web search portals and all other information services" }], physical: [{ code: "339990", title: "All other miscellaneous manufacturing" }] },
    au: { classes: [{ code: "8212", title: "Arts Education" }, { code: "8211", title: "Sports and Physical Recreation Instruction" }, { code: "8219", title: "Adult, Community and Other Education n.e.c." }], service: [{ code: "6924", title: "Other Specialised Design Services" }, { code: "6962", title: "Management Advice and Related Consulting Services" }, { code: "7000", title: "Computer System Design and Related Services" }, { code: "9539", title: "Other Personal Services n.e.c." }, { code: "7311", title: "Building and Other Industrial Cleaning Services" }], digital: [{ code: "5420", title: "Software Publishing" }, { code: "5910", title: "Internet Service Providers and Web Search Portals" }], physical: [{ code: "2599", title: "Other Manufacturing n.e.c." }, { code: "4310", title: "Non-Store Retailing" }] },
    nz: { classes: [{ code: "P821210", title: "Art school operation" }, { code: "P821175", title: "Yoga instruction service" }, { code: "P821905", title: "Adult, community, and other education nec" }], service: [{ code: "M692435", title: "Design services nec" }, { code: "M696205", title: "Business consultant service" }, { code: "M700010", title: "Computer consultancy service" }, { code: "S951110", title: "Beauty salon operation" }, { code: "N731110", title: "Cleaning service" }], digital: [{ code: "J542010", title: "Computer software publishing" }], physical: [{ code: "C259907", title: "Manufacturing nec" }, { code: "G431085", title: "Retailing, all products - excluding storage and handling of goods" }] },
    isic: { classes: [{ code: "8542", title: "Cultural education" }, { code: "8541", title: "Sports and recreation education" }, { code: "8549", title: "Other education n.e.c." }], service: [{ code: "7410", title: "Specialized design activities" }, { code: "7020", title: "Management consultancy activities" }, { code: "6201", title: "Computer programming activities" }, { code: "9609", title: "Other personal service activities n.e.c." }, { code: "8121", title: "General cleaning of buildings" }], digital: [{ code: "5820", title: "Software publishing" }, { code: "6399", title: "Other information service activities n.e.c." }], physical: [{ code: "3290", title: "Other manufacturing n.e.c." }, { code: "4791", title: "Retail sale via mail order houses or via Internet" }] }
};

/** The codes that would cover an Offering of this kind, in the country's classification, leaving out those the Organisation already has. */
export function fittingCodes(country: string, kind: OfferingKind, have: readonly string[] = []): FittingCode[] {
    return FITTING_CODES[schemeKeyOf(country)][kind].filter(entry => !have.includes(entry.code));
}

/** How each kind reads in a warning: "Workshops is a class, and your activities have no education code". */
export const KIND_WORDS: Readonly<Record<OfferingKind, { is: string; code: string }>> = {
    physical: { is: "a physical product", code: "making or selling goods" },
    digital: { is: "a digital product", code: "publishing or software" },
    classes: { is: "a class or event", code: "education or events" },
    service: { is: "a service", code: "professional, personal or business services" }
};

/** The Types each kind is. */
const TYPE_OF_KIND: Readonly<Record<OfferingKind, string>> = { physical: "Physical product", digital: "Digital product", classes: "Service", service: "Service" };

/**
 * THE TYPES IN THE ORDER THE IDENTITY GIVES (owner, 2026-12-18 11:56 UTC+2, "check from the identity system, the business activities and positioning, how they could
 * filter these options"; the proposal: order and start; narrowed since 2026-12-23, below): those the activity codes fit first, in the codes' order, then the rest. `typeStart` is the one
 * that fits where only one does.
 */
export function offeringOrder(country: string, codes: readonly string[], saved = ""): { types: string[]; typeStart?: string } {
    const kinds = kindsFromCodes(country, codes);
    const allTypes = ["Physical product", "Digital product", "Service"];
    const fitTypes = [...new Set(kinds.map(kind => TYPE_OF_KIND[kind]))];
    // (NARROWED BY THE CODES (the plan "Narrowing the Offering card", N1; owner's go 2026-12-23 01:09 UTC+2): where every code is one the table names, only the Types
    // they cover; a code the table says nothing of, or no code, leaves all three; a Type already saved stays.)
    const named = codes.filter(code => digits(code) !== "");
    const clear = named.length > 0 && named.every(code => kindsFromCode(country, code).length > 0);
    const types = clear
        ? [...fitTypes, ...allTypes.filter(type => type === saved && !fitTypes.includes(type))]
        : [...fitTypes, ...allTypes.filter(type => !fitTypes.includes(type))];
    return { types, ...(fitTypes.length === 1 ? { typeStart: fitTypes[0] } : {}) };
}

/*
    WHAT THE ACTIVITY CODES START ON THE OFFERING CARD (the plan "Offering cards: Physical, Digital and Service", sections 6 and 14; owner's go 2026-12-22 05:26 UTC):
    a code that names an answer puts it first, and where every code that names one names the same, it is the start. Never hidden. Each code was checked in the
    app's own lists (src/data/classifications) on 2026-12-22. A broad code that holds other trades too (96090, 96.09, 9539, 6999) is left out: it starts nothing.
*/

/** One row: the code prefixes (digits only) of each scheme family, and the answers they put first. */
interface CodeStart { sic?: readonly string[]; naics?: readonly string[]; anzsic?: readonly string[]; answers: readonly string[]; orderOnly?: true }

/** A Physical product's role: manufacturing, you make it; wholesale and retail, you resell it. */
const ROLE_STARTS: readonly CodeStart[] = [
    { sic: range(13, 33), naics: ["31", "32", "33"], anzsic: range(13, 25), answers: ["make"] },
    { sic: ["45", "46", "47"], naics: ["42", "44", "45"], anzsic: range(33, 43), answers: ["resell"] }
];

/** A Digital product's kind and its Which? (section 14): `kind:which`, or the kind alone. Games before the other software, as the longer code goes first. */
const DIGITAL_STARTS: readonly CodeStart[] = [
    { sic: ["5811"], naics: ["513130"], anzsic: ["5413"], answers: ["read:book"] },
    { sic: ["5814"], naics: ["513120"], anzsic: ["5412", "5700"], answers: ["read:newsletter"] },
    { sic: ["8559"], naics: ["61169"], anzsic: ["8219"], answers: ["read:course"] },
    { sic: ["5920"], naics: ["512250"], anzsic: ["5522"], answers: ["read:music"] },
    { sic: ["5911"], naics: ["512110"], anzsic: ["5511"], answers: ["read:video"] },
    { sic: ["742"], naics: ["54192"], anzsic: ["6991"], answers: ["files:stock"] },
    { sic: ["741"], naics: ["541430"], anzsic: ["6924"], answers: ["files"] },
    { sic: ["5821"], naics: ["513212"], answers: ["software:games"] },
    { sic: ["5829"], naics: ["5132"], anzsic: ["5420"], answers: ["software"] }
];

/**
 * A Physical product's kind and its Which? (the plan "Physical product: Function questions", owner's go 2026-12-22 12:25 UTC): `kind:which`, or the kind alone. The
 * makers' codes, then the shops' and wholesalers' of one kind; a general shop or a code of other making (47.91, 32.99) starts nothing.
 */
const PHYSICAL_STARTS: readonly CodeStart[] = [
    // (A row marked orderOnly holds other goods too: it puts its answers first and narrows nothing, as a clear code does. Checked on each code's own list,
    // 2026-12-22: 13.92 and ANZSIC 1333 hold tents, sails, sacks and flags; 20.41 and 325611 detergents; 327110 sinks and toilets; 47.59 any household article.)
    { sic: ["131", "132"], naics: ["3131", "3132", "459130"], anzsic: ["131", "421420", "421430", "421440", "421480"], answers: ["craft:yarn"] },
    // (A textiles shop sells household linen too: 47.51. Lanolin and fibreglass fabric are no craft supplies: New Zealand's C131110, C131320.)
    { sic: ["4751"], answers: ["craft:yarn", "home:soft"] },
    { anzsic: ["131110", "131320"], answers: ["craft:yarn"], orderOnly: true },
    { sic: ["13921", "13923"], naics: ["31412"], anzsic: ["133320", "133325", "133330", "133345", "133365", "133390", "421410", "421450", "421460", "421470"],
        answers: ["home:soft"] },
    { sic: ["1392"], anzsic: ["1333"], answers: ["home:soft"], orderOnly: true },
    { anzsic: ["4214"], answers: ["home:soft", "craft:yarn"], orderOnly: true },
    // (Blinds and window treatments are soft furnishings: Curtains & blinds, the third question; 2026-12-22.)
    { naics: ["337920", "449122"], anzsic: ["133335", "421140"], answers: ["home:soft"] },
    { naics: ["449129"], anzsic: ["421120"], answers: ["home"], orderOnly: true },
    { sic: ["14"], naics: ["315"], answers: ["clothing:clothes"] },
    // (Workwear can be safety gear: 14.12, and New Zealand's work and protective clothing shops.)
    { sic: ["1412"], anzsic: ["425140", "425150"], answers: ["clothing:clothes", "sport:safety"] },
    // (Hats, gloves and scarves are made under 14.19 and NAICS 3159, and sold in a clothes shop: 47.71, 458110, ANZSIC 1351 and 4251 too.)
    { sic: ["1419", "4771"], anzsic: ["1351"], answers: ["clothing:clothes", "clothing:hats"] },
    { naics: ["3159", "458115"], anzsic: ["135103"], answers: ["clothing:hats", "clothing:bags"] },
    { naics: ["45811"], anzsic: ["4251"], answers: ["clothing"] },
    // (New Zealand names the hat, the tie, the helmet and the wetsuit makers, and the milliners.)
    { anzsic: ["135140", "425135"], answers: ["clothing:hats"] },
    { anzsic: ["135183"], answers: ["clothing:bags"] },
    { anzsic: ["135143"], answers: ["sport:safety"] },
    { anzsic: ["135198"], answers: ["clothing:clothes", "sport"], orderOnly: true },
    { sic: ["152"], naics: ["3162", "458210"], anzsic: ["1352", "4252"], answers: ["clothing:shoes"] },
    // (A footwear shop sells leather goods as well: Ireland's 47.72; the UK splits it into 47.72/1 and 47.72/2.)
    { sic: ["4772"], answers: ["clothing:shoes", "clothing:bags"] },
    { sic: ["47721"], answers: ["clothing:shoes"] },
    { sic: ["47722"], naics: ["458320"], answers: ["clothing:bags"] },
    // (Luggage and handbags, with saddlery and harness: 15.12.)
    { sic: ["1512"], answers: ["clothing:bags", "pets"], orderOnly: true },
    { sic: ["2041"], naics: ["325611"], answers: ["beauty:soap"], orderOnly: true },
    { sic: ["2042", "4775"], naics: ["32562", "456120"], anzsic: ["1852"], answers: ["beauty"] },
    // (Ceramic household and ornamental articles: 23.41.)
    { sic: ["2341"], answers: ["home:tableware", "home:decor"] },
    { naics: ["327110"], answers: ["home:tableware"], orderOnly: true },
    { sic: ["274"], naics: ["33513"], answers: ["home:lighting"] },
    { sic: ["31"], naics: ["337", "449110"], anzsic: ["251", "4211"], answers: ["home:furniture"] },
    // (Building joinery, and stage scenery and props, are made under furniture codes too: 337212, Canada's 337213, New Zealand's C251155, C251225, C251940;
    // cane products, baskets as well as chairs: C251910.)
    { naics: ["337212", "337213"], anzsic: ["251155", "251225", "251940", "251910"], answers: ["home:furniture"], orderOnly: true },
    { sic: ["4759"], answers: ["home:furniture"], orderOnly: true },
    // (GB and Ireland split precious from imitation jewellery: 32.12 and 32.13; NAICS and ANZSIC hold both in one.)
    { sic: ["3212"], answers: ["jewellery:precious"] },
    { sic: ["3213"], answers: ["jewellery:fashion"] },
    { sic: ["4777"], naics: ["339910", "458310"], anzsic: ["2591", "4253"], answers: ["jewellery"] },
    // (Badges and medals are made under New Zealand's jewellery codes: C259110, C259160; silverware, C259170, is tableware too.)
    { anzsic: ["259110", "259160"], answers: ["jewellery"], orderOnly: true },
    { anzsic: ["259170"], answers: ["jewellery", "home:tableware"] },
    { sic: ["3230", "4764"], naics: ["339920", "45911"], anzsic: ["4241", "259210", "259220", "259230", "259240", "259250", "259260", "259270"], answers: ["sport"] },
    // (Firearms are sold in New Zealand's sport shops' code: G424130.)
    { anzsic: ["424130"], answers: ["sport"], orderOnly: true },
    { sic: ["3240", "4765"], naics: ["339930"], anzsic: ["4243"], answers: ["toys"] },
    // (Hobby, toy and game retailers sell craft supplies as well: 459120.)
    { naics: ["459120"], anzsic: ["424330"], answers: ["toys", "craft"] },
    { anzsic: ["259280"], answers: ["toys"] },
    // (Australia's 2592 holds toys and sporting goods alike: both, in the table's order.)
    { anzsic: ["2592"], answers: ["toys", "sport"] },
    { sic: ["5811", "4761"], naics: ["513130", "459210"], anzsic: ["5413", "4244"], answers: ["art:books"] },
    { sic: ["1723", "4762"], naics: ["322230", "459410"], answers: ["art:cards"] },
    { sic: ["26", "474"], naics: ["334", "44921"], anzsic: ["242", "4221"], answers: ["electronics"] },
    // (Instruments that need no power, and medical equipment: 26.51, 26.60, 334510; watches and clocks are jewellery too, 26.52; barbecues and gas heaters are
    // sold under New Zealand's appliance codes, G422105, G422120.)
    { sic: ["2651", "2660"], naics: ["334510"], anzsic: ["422105", "422120"], answers: ["electronics"], orderOnly: true },
    { sic: ["2652"], answers: ["electronics", "jewellery"] },
    { naics: ["449123"], answers: ["art:prints"] },
    { naics: ["459910"], answers: ["pets"] }
];

/** A Service's end result and where it is given in person (section 14): `end`, or `end:theirs` / `end:yours` for Where? first. */
const SERVICE_STARTS: readonly CodeStart[] = [
    { sic: ["741"], naics: ["541430"], anzsic: ["6924"], answers: ["work"] },
    { sic: ["6201"], naics: ["541511", "541512"], anzsic: ["700020"], answers: ["work"] },
    // (Canada's 541514 and Australia's 7000 hold all computer work: both answers, in the table's order.)
    { naics: ["541514"], anzsic: ["7000"], answers: ["work", "task:theirs"] },
    { sic: ["743"], naics: ["541930"], anzsic: ["699950"], answers: ["work"] },
    { sic: ["5911"], naics: ["512110"], anzsic: ["5511"], answers: ["work"] },
    { sic: ["742"], naics: ["54192"], anzsic: ["6991"], answers: ["work"] },
    { sic: ["8211", "69202"], naics: ["561110", "541219"], anzsic: ["7291", "693240"], answers: ["task"] },
    // (Ireland's 69.20, Canada's 541212 and Australia's 6932 hold bookkeeping and accounts: both.)
    { sic: ["6920"], naics: ["541212"], anzsic: ["6932"], answers: ["task", "advice"] },
    { sic: ["7311"], naics: ["541810"], anzsic: ["6940"], answers: ["task"] },
    { sic: ["6202"], naics: ["541519"], anzsic: ["700010"], answers: ["task:theirs"] },
    { sic: ["8121"], naics: ["56172"], anzsic: ["7311"], answers: ["task:theirs"] },
    { sic: ["8130"], naics: ["561730"], anzsic: ["7313"], answers: ["task:theirs"] },
    { naics: ["812910"], anzsic: ["953905", "953915", "953925"], answers: ["task:theirs"] },
    { sic: ["7022"], naics: ["541611"], anzsic: ["6962"], answers: ["advice"] },
    { sic: ["69201"], naics: ["541211"], anzsic: ["693220"], answers: ["advice"] },
    { sic: ["6910"], naics: ["541110"], anzsic: ["6931"], answers: ["advice"] },
    { sic: ["8552"], naics: ["611610"], anzsic: ["8212"], answers: ["skill:yours"] },
    { sic: ["8551"], naics: ["611620"], anzsic: ["8211"], answers: ["skill"] },
    { sic: ["8559"], naics: ["611630", "61169"], anzsic: ["8219"], answers: ["skill"] },
    { sic: ["9602"], naics: ["81211"], anzsic: ["9511"], answers: ["experience:yours"] },
    { sic: ["8690"], naics: ["62139"], anzsic: ["8539"], answers: ["experience:yours"] },
    { sic: ["9001"], naics: ["711190"], anzsic: ["9001"], answers: ["experience"] },
    { sic: ["7912", "9329"], naics: ["561520", "7139"], anzsic: ["7220", "9139"], answers: ["experience"] }
];

/** The answers one code puts first: the first row whose prefix it starts with, the longest prefix winning. */
function codeRow(table: readonly CodeStart[], family: Family, code: string): CodeStart | null {
    const plain = digits(code);
    let best: { length: number; row: CodeStart } | null = null;
    for (const row of table) {
        for (const prefix of row[family] ?? []) {
            if (plain.startsWith(prefix) && (!best || prefix.length > best.length)) {
                best = { length: prefix.length, row };
            }
        }
    }
    return best?.row ?? null;
}
const codeAnswers = (table: readonly CodeStart[], family: Family, code: string): readonly string[] => codeRow(table, family, code)?.answers ?? [];

/** What the codes start: the answers they put first, in the codes' order, and the start where they name only one. */
interface CodeOrder { first: string[]; start?: string }

function codeOrder(table: readonly CodeStart[], country: string, codes: readonly string[]): CodeOrder {
    const family = familyOf(country);
    const first = [...new Set(codes.flatMap(code => codeAnswers(table, family, code)))];
    return { first, ...(first.length === 1 ? { start: first[0] } : {}) };
}

/** A Physical product's role the codes start (make, resell). */
export const roleFromCodes = (country: string, codes: readonly string[]): CodeOrder => codeOrder(ROLE_STARTS, country, codes);
/** A Digital product's kind and Which? the codes start, as `kind:which` or `kind`. */
export const digitalFromCodes = (country: string, codes: readonly string[]): CodeOrder => codeOrder(DIGITAL_STARTS, country, codes);
/*
    WHAT THE CODES NARROW A DIGITAL PRODUCT TO (the plan "Narrowing the Offering card", N3 and N6; owner's go 2026-12-23 01:09 UTC+2): where every digital code of the
    organisation has a row here, What kind is it? and Which? offer only what those rows name; a digital code with no row (NAICS 5415, SIC 62 and 63) leaves every
    option. Empty: nothing narrowed.
*/
export function digitalNarrowed(country: string, codes: readonly string[]): string[] {
    const family = familyOf(country);
    const digital = codes.filter(code => kindsFromCode(country, code).includes("digital"));
    const rows = digital.map(code => codeRow(DIGITAL_STARTS, family, code));
    return rows.length === 0 || rows.some(row => row === null || row.orderOnly) ? [] : [...new Set(rows.flatMap(row => row?.answers ?? []))];
}

/*
    WHAT A SERVICE'S CODES LEAVE IN WHAT DO THEY HAVE AT THE END? (the plan, N2): by trade group, not by single code, as a firm does neighbouring work. The longest
    prefix wins, so management consultancy keeps A skill they learn beside the professional group (consultants run training). A service code in no group (59.20,
    96.09, 9539, 6999) leaves all five. Empty: nothing narrowed.
*/
const SERVICE_GROUPS: readonly CodeStart[] = [
    { sic: ["855"], naics: ["6116"], anzsic: ["821"], answers: ["skill", "experience"] },
    { sic: ["62", "69", "70", "71", "72", "73", "74"], naics: range(5411, 5419), anzsic: ["69", "70"], answers: ["work", "task", "advice"] },
    { sic: ["7022"], naics: ["541611"], anzsic: ["6962"], answers: ["work", "task", "advice", "skill"] },
    { sic: ["812"], naics: ["5617"], anzsic: ["731"], answers: ["task"] },
    { sic: ["9602", "8690", "90", "93"], naics: ["81211", "62139", "711", "713"], anzsic: ["9511", "8539", "90", "91"], answers: ["experience", "skill"] }
];
export function serviceEndsNarrowed(country: string, codes: readonly string[]): string[] {
    const family = familyOf(country);
    const service = codes.filter(code => kindsFromCode(country, code).some(kind => kind === "service" || kind === "classes"));
    const rows = service.map(code => codeRow(SERVICE_GROUPS, family, code));
    return rows.length === 0 || rows.some(row => row === null) ? [] : [...new Set(rows.flatMap(row => row?.answers ?? []))];
}

/** A Physical product's kind and Which? the codes start, as `kind:which` or `kind`. */
export const physicalFromCodes = (country: string, codes: readonly string[]): CodeOrder => codeOrder(PHYSICAL_STARTS, country, codes);
/**
 * What one code narrows a Physical product to (owner, 2026-12-22 14:23 UTC): its answers where the code holds only those goods; nothing where it holds other
 * goods too (an orderOnly row) or names none.
 */
export const physicalNarrowFromCode = (country: string, code: string): readonly string[] => {
    const row = codeRow(PHYSICAL_STARTS, familyOf(country), code);
    return row && !row.orderOnly ? row.answers : [];
};
/*
    WHAT IS IT? FROM THE CODES (the proposal "What is it? after Which?", owner's go 2026-12-22 17:33 UTC): `kind:which:what`. A code that names only some of a
    Which?'s groups narrows What is it? to them; an orderOnly row puts them first. A code with no row here leaves every group (UK 13.92/1 and 13.92/3: the official
    notes don't split cushions from bedding). Each code was checked on its own list (src/data/classifications) on 2026-12-22.
*/
const WHAT_STARTS: readonly CodeStart[] = [
    { naics: ["314120"], answers: ["home:soft:curtains", "home:soft:bedding"] },
    { naics: ["337920", "449122"], anzsic: ["133335", "133345", "421140", "421410"], answers: ["home:soft:curtains"] },
    { anzsic: ["133320", "133325", "133330", "421460"], answers: ["home:soft:bedding"] },
    { anzsic: ["133365"], answers: ["home:soft:cushions"] },
    { sic: ["31030"], naics: ["337121", "337910"], anzsic: ["2513"], answers: ["home:furniture:padded"] },
    { naics: ["337122"], answers: ["home:furniture:storage", "home:furniture:tables"] },
    { anzsic: ["135170"], answers: ["clothing:clothes:nightwear"] },
    { sic: ["2341"], answers: ["home:tableware:ceramic"] },
    { naics: ["327110"], answers: ["home:tableware:ceramic"], orderOnly: true }
];

/**
 * What the codes say of a Physical product's What is it?, for its `kind:which`: the groups they put first, and those it narrows to (empty: every group stays). It
 * narrows only where every goods code that names this Which? (or its kind) names its groups too.
 */
export function whatFromCodes(country: string, codes: readonly string[], key: string): { first: string[]; narrow: string[] } {
    const family = familyOf(country);
    const kind = key.split(":")[0];
    const naming = codes.filter(code => physicalNarrowFromCode(country, code).some(answer => answer === key || answer === kind));
    const rows = codes.map(code => codeRow(WHAT_STARTS, family, code));
    const of = (row: CodeStart | null) => (row?.answers ?? []).filter(answer => answer.startsWith(key + ":")).map(answer => answer.split(":")[2]);
    const first = [...new Set(rows.flatMap(of))];
    const narrows = naming.length > 0 && naming.every(code => {
        const row = codeRow(WHAT_STARTS, family, code);
        return row !== null && !row.orderOnly && of(row).length > 0;
    });
    return { first, narrow: narrows ? [...new Set(naming.flatMap(code => of(codeRow(WHAT_STARTS, family, code))))] : [] };
}

/** A Service's end result the codes start, with Where? first as `end:theirs` or `end:yours`. */
export const serviceFromCodes = (country: string, codes: readonly string[]): CodeOrder => codeOrder(SERVICE_STARTS, country, codes);

/*
    THE PURPOSES A CODE POINTS TO (the proposal "What is it? after Which?", section "Purpose: from the activity code"; owner, 2026-12-22 16:16 UTC: "Is it possible to
    tailor the purpose from the business code?"): they come first on Positioning, ahead of its tables' levels. The code never brings back a purpose the tables leave out.
*/
const PURPOSE_STARTS: readonly CodeStart[] = [
    { sic: ["85"], naics: ["61"], anzsic: ["80", "81", "82"], answers: ["learning"] },
    { sic: ["86", "87", "9604", "931"], naics: ["621", "622", "623", "71394"], anzsic: ["84", "85", "86", "911"], answers: ["health"] },
    { sic: ["88"], naics: ["624"], anzsic: ["87"], answers: ["access"] },
    { sic: ["90", "91"], naics: ["711", "712"], anzsic: ["89", "90"], answers: ["creation"] },
    { sic: ["932"], naics: ["713"], anzsic: ["913"], answers: ["entertainment"] },
    { sic: ["62", "63"], naics: ["5132", "518", "519", "5415"], anzsic: ["70"], answers: ["productivity", "growth"] },
    { sic: ["69", "70"], naics: ["5411", "5412", "5416"], anzsic: ["693", "696"], answers: ["compliance", "growth"] },
    { sic: ["80", "65"], naics: ["5616", "524"], anzsic: ["63", "7712"], answers: ["protection"] },
    // (Making goods, not food: SIC 13 to 32, NAICS 313 to 339, ANZSIC 13 to 25; and the shops.)
    { sic: [...range(13, 32), "47"], naics: ["313", "314", "315", "316", "321", "322", "323", "325", "326", "327", "33", "44", "45"], anzsic: [...range(13, 25), ...range(39, 43)], answers: ["everyday"] }
];

/** The purposes the organisation's codes point to, in the codes' order. */
export const purposesFromCodes = (country: string, codes: readonly string[]): string[] => codeOrder(PURPOSE_STARTS, country, codes).first;

/*
    THE PURPOSES A CODE FITS (owner, 2026-12-22 18:54 UTC: "Positioning purposes that do not fit with the business code, hide them"): each row the purposes a
    business of that activity commonly sells for, read from the examples of each purpose (Research 5, section 7) against the code's activity. The longest prefix
    decides. A code with no row (retail, wholesale, software, a code not listed) fits every purpose, so the organisation's codes hide a purpose only when every
    code has a row and none fits it. Craft making fits Creation & Expression: 41% buy craft to own something nobody else has and 22% because unique objects
    reflect their identity, 58% as a unique gift (Crafts Council, Consuming Craft, 2010, section 7.1).
*/
const PURPOSE_FITS: readonly CodeStart[] = [
    // Farming, food and drink.
    { sic: ["01", "02", "03", "10", "11", "12"], naics: ["11", "311", "312"], anzsic: ["01", "02", "03", "04", "05", "11", "12"], answers: ["everyday", "health", "gifting", "entertainment", "social"] },
    // Mining, utilities, waste and construction.
    { sic: ["05", "06", "07", "08", "09", ...range(35, 39), "41", "42", "43"], naics: ["21", "22", "23"], anzsic: ["06", "07", "08", "09", "10", ...range(26, 32)], answers: ["everyday", "protection", "compliance", "productivity", "growth"] },
    // Textiles, clothing and leather.
    { sic: ["13", "14", "15"], naics: ["313", "314", "315", "316"], anzsic: ["13"], answers: ["everyday", "gifting", "creation", "protection"] },
    // Wood, paper and printing.
    { sic: ["16", "17", "18"], naics: ["321", "322", "323"], anzsic: ["14", "15", "16"], answers: ["everyday", "gifting", "creation", "growth", "productivity"] },
    // Chemicals, medicines, cosmetics, plastics, glass and ceramics.
    { sic: ["19", "20", "21", "22", "23"], naics: ["324", "325", "326", "327"], anzsic: ["17", "18", "19", "20"], answers: ["everyday", "health", "protection", "productivity", "creation", "gifting"] },
    // Metals, machinery, electronics and vehicles.
    { sic: range(24, 30), naics: ["331", "332", "333", "334", "335", "336"], anzsic: ["21", "22", "23", "24"], answers: ["everyday", "productivity", "protection", "entertainment", "growth"] },
    // Furniture, jewellery, instruments, sports goods, games and toys, medical goods.
    { sic: ["31", "32"], naics: ["337", "339"], anzsic: ["25"], answers: ["everyday", "gifting", "creation", "entertainment", "learning", "health", "protection", "productivity", "social"] },
    // Repair and installation, the motor trade.
    { sic: ["33", "45", "95"], naics: ["441", "811"], anzsic: ["94"], answers: ["everyday", "productivity", "protection", "compliance"] },
    // Transport, post and storage.
    { sic: range(49, 53), naics: ["48", "49"], anzsic: range(46, 53), answers: ["everyday", "productivity", "growth", "entertainment"] },
    // Places to stay, food and drink served.
    { sic: ["55", "56"], naics: ["72"], anzsic: ["44", "45"], answers: ["everyday", "entertainment", "social", "gifting"] },
    // Books, news, film, music and broadcasting.
    { sic: ["581", "59", "60"], naics: ["5111", "5131", "512", "515", "516"], anzsic: ["54", "55", "56", "57"], answers: ["entertainment", "learning", "creation", "social", "growth"] },
    // Telecoms, hosting and information services.
    { sic: ["61", "63"], naics: ["517", "518", "519"], anzsic: ["58", "59", "60"], answers: ["productivity", "growth", "social", "protection", "entertainment", "learning", "access"] },
    // IT services: consultancy, systems design, facilities.
    { sic: ["6202", "6203", "6209"], naics: ["5415"], anzsic: ["70"], answers: ["productivity", "growth", "protection", "compliance", "learning", "creation"] },
    // Finance and insurance.
    { sic: ["64", "65", "66"], naics: ["52"], anzsic: ["62", "63", "64"], answers: ["protection", "compliance", "growth", "access", "everyday"] },
    // Property and renting out goods.
    { sic: ["68", "77"], naics: ["53"], anzsic: ["66", "67"], answers: ["everyday", "growth", "productivity", "entertainment", "access"] },
    // Legal, accounting, management and consultancy.
    { sic: ["69", "70"], naics: ["5411", "5412", "5416", "55"], anzsic: ["693", "696"], answers: ["compliance", "growth", "productivity", "protection"] },
    // Architecture, engineering, research and market research.
    { sic: ["71", "72", "732"], naics: ["5413", "5417", "54191"], anzsic: ["691", "692", "695"], answers: ["compliance", "productivity", "growth", "protection", "creation"] },
    // Advertising.
    { sic: ["731"], naics: ["5418"], anzsic: ["694"], answers: ["growth", "creation"] },
    // Design, photography and translation.
    { sic: ["74"], naics: ["5414", "54192", "54193", "54199"], anzsic: ["699"], answers: ["creation", "growth", "gifting", "productivity", "social"] },
    // Vets.
    { sic: ["75"], naics: ["54194"], anzsic: ["697"], answers: ["health", "protection", "everyday"] },
    // Staffing and office support.
    { sic: ["78", "82"], naics: ["5611", "5612", "5613", "5614", "5619"], anzsic: ["72"], answers: ["productivity", "growth", "compliance", "access"] },
    // Travel agents and tours.
    { sic: ["79"], naics: ["5615"], anzsic: ["7220"], answers: ["entertainment", "social", "everyday", "gifting"] },
    // Security.
    { sic: ["80"], naics: ["5616"], anzsic: ["7712"], answers: ["protection", "compliance"] },
    // Cleaning, building and garden care.
    { sic: ["81"], naics: ["5617"], anzsic: ["73"], answers: ["everyday", "protection", "compliance", "productivity"] },
    // Education and training.
    { sic: ["85"], naics: ["61"], anzsic: ["80", "81", "82"], answers: ["learning", "growth", "compliance", "access", "social", "creation", "health", "entertainment", "productivity", "protection"] },
    // Sports and recreation teaching.
    { sic: ["8551"], naics: ["61162"], anzsic: ["8211"], answers: ["learning", "health", "entertainment", "social", "access"] },
    // Arts, crafts, music and dance teaching.
    { sic: ["8552"], naics: ["61161"], anzsic: ["8212"], answers: ["learning", "creation", "entertainment", "social", "health", "gifting"] },
    // Driving schools.
    { sic: ["8553"], naics: ["611692"], answers: ["learning", "compliance", "protection", "everyday"] },
    // Health care.
    { sic: ["86"], naics: ["621", "622"], anzsic: ["84", "85"], answers: ["health", "everyday", "access", "protection"] },
    // Residential care and social work.
    { sic: ["87", "88"], naics: ["623", "624"], anzsic: ["86", "87"], answers: ["health", "access", "social", "everyday", "learning", "protection"] },
    // Arts, culture, entertainment and recreation.
    { sic: ["90", "91", "93"], naics: ["711", "712", "713"], anzsic: ["89", "90", "91"], answers: ["entertainment", "creation", "social", "health", "learning", "gifting", "access"] },
    // Sports and fitness.
    { sic: ["931"], naics: ["71394"], anzsic: ["911"], answers: ["health", "entertainment", "social", "learning"] },
    // Betting and gaming.
    { sic: ["92"], naics: ["7132"], anzsic: ["92"], answers: ["entertainment", "social"] },
    // Clubs, associations and membership bodies.
    { sic: ["94"], naics: ["813"], anzsic: ["955"], answers: ["social", "access", "growth", "learning", "compliance"] },
    // Personal services: hair, beauty, wellbeing, laundry.
    { sic: ["96"], naics: ["812"], anzsic: ["95"], answers: ["everyday", "health", "gifting", "social", "creation"] }
];

/** The purposes the organisation's codes fit; null where a code fits every purpose (no row) or no code is given. */
export function purposesFitCodes(country: string, codes: readonly string[]): readonly string[] | null {
    const family = familyOf(country);
    const rows = codes.filter(code => digits(code) !== "").map(code => codeRow(PURPOSE_FITS, family, code));
    if (rows.length === 0 || rows.some(row => row === null)) {
        return null;
    }
    return [...new Set(rows.flatMap(row => row?.answers ?? []))];
}
