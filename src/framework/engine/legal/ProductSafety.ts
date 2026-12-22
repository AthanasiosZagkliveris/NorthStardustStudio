import { schemeKeyOf } from "../ActivityClassification.ts";

/*
    PRODUCT SAFETY, READ FROM THE ACTIVITY CODE (the Offering cards plan, section 10, R9; owner, 2026-12-22 04:11 UTC+2: no Offering question, "listed codes get an
    'i' beside the activity code"). Ten kinds of product have safety rules of their own in at least one of the six countries; every other product comes under
    general product safety. A code that names a kind gives that kind's rules (and the kinds its products often are as well); a code that leaves it open (an online
    shop, a general shop, other making) lists the kinds it can hold. The kind of code sets whose duties the lines give: a making code the maker's, a shop or
    wholesale code the seller's, with one line for goods brought in from abroad. The rules were checked on the official pages on 22 December 2026 (the safety
    document, "Toys, electrical, cosmetics and protective equipment: what the law requires", and the plan's section 10.1).
*/

export type SafetyKind = "toys" | "children" | "electrical" | "cosmetics" | "protective" | "textiles" | "furniture" | "chemicals" | "food-contact" | "jewellery";

/** The ten kinds, in the order every list gives them. */
export const SAFETY_KINDS: readonly SafetyKind[] = ["toys", "children", "electrical", "cosmetics", "protective", "textiles", "furniture", "chemicals", "food-contact", "jewellery"];

export const SAFETY_KIND_NAMES: Readonly<Record<SafetyKind, string>> = {
    toys: "Toys",
    children: "Children’s clothing, nightwear and nursery items",
    electrical: "Electrical and electronic goods",
    cosmetics: "Cosmetics and soap",
    protective: "Protective equipment",
    textiles: "Clothing, textiles and footwear",
    furniture: "Upholstered furniture and mattresses",
    chemicals: "Candles, diffusers and household chemicals",
    "food-contact": "Items for food or drink",
    jewellery: "Jewellery"
};

/** The words a Legal Requirement the founder added carries when it already holds a kind's rules (the line is then not suggested again). */
export const SAFETY_SAID: Readonly<Record<SafetyKind, RegExp>> = {
    toys: /\btoy/i,
    children: /nightwear|sleepwear|nursery|children.s product/i,
    electrical: /electrical|EESS|RCM|\bUL\b|CSA/i,
    cosmetics: /cosmetic|CPNP|OPSS|MoCRA|AICIS/i,
    protective: /protective|PPE|helmet/i,
    textiles: /fibre|fiber|textile label|care label/i,
    furniture: /furniture|mattress|stuffed/i,
    chemicals: /CLP|candle|chemical/i,
    "food-contact": /food contact|ceramic|glaze/i,
    jewellery: /jewel/i
};

/** The six countries with rules of their own here; any other country reads none. */
type SafetyCountry = "GB" | "IE" | "US" | "CA" | "AU" | "NZ";
const SAFETY_COUNTRIES: readonly string[] = ["GB", "IE", "US", "CA", "AU", "NZ"];

/** Where the rules apply, in the words of a sentence. */
const PLACE: Readonly<Record<SafetyCountry, string>> = { GB: "Great Britain", IE: "Ireland and the EU", US: "the United States", CA: "Canada", AU: "Australia", NZ: "New Zealand" };

const GENERAL = "It comes under general product safety: no rules of its own.";

/** What to check, by kind and country (the plan, section 10.1). */
const RULES: Readonly<Record<SafetyKind, Readonly<Record<SafetyCountry, string>>>> = {
    toys: {
        GB: "The Toys (Safety) Regulations 2011 cover toys for children under 14: the UKCA or CE mark, a technical file, and warnings in English.",
        IE: "The Toy Safety Directive covers toys for children under 14: the CE mark, a technical file, and warnings. Regulation (EU) 2025/2509 replaces it from 1 August 2030, with a digital product passport.",
        US: "Toys for children 12 and under need tests at a CPSC-accepted lab, a Children’s Product Certificate and tracking labels.",
        CA: "The Toys Regulations set the rules for toys; there is no mark to add.",
        AU: "A mandatory standard covers toys for children up to 36 months, mainly on small parts; button batteries have a standard of their own.",
        NZ: "The Children’s Toys Regulations cover toys for children up to 36 months, mainly on small parts; lead in toys is banned."
    },
    children: {
        GB: "Children’s nightwear meets the Nightwear (Safety) Regulations 1985: flammability tests and labels.",
        IE: GENERAL,
        US: "Every product for children 12 and under needs lab tests and a Children’s Product Certificate; children’s sleepwear meets the flammability rules.",
        CA: "Children’s sleepwear meets the Children’s Sleepwear Regulations.",
        AU: "Children’s nightwear meets its mandatory standard, and infant sleep products meet theirs since 19 January 2026.",
        NZ: "Children’s nightwear, household cots and baby walkers meet their product safety standards."
    },
    electrical: {
        GB: "The Electrical Equipment (Safety) Regulations 2016 cover goods that plug into the mains: the UKCA or CE mark and a technical file. Goods that connect to the internet meet the security rules too.",
        IE: "The Low Voltage Directive covers goods that plug into the mains: the CE mark and a technical file.",
        US: "Most household electricals need no federal certificate, but shops and insurers ask for a listing by a recognised lab, such as UL or ETL.",
        CA: "Anything that plugs in carries a Canadian certification mark, such as CSA, cUL or cETL.",
        AU: "The responsible supplier registers on the EESS platform, and each item carries the RCM mark; button batteries have a standard of their own.",
        NZ: "Declared articles need a supplier declaration under the Electricity (Safety) Regulations 2010, and items carry the RCM mark."
    },
    cosmetics: {
        GB: "Cosmetics, soap included, need a Responsible Person, a safety assessment by a qualified assessor, and a notification to OPSS before the first sale.",
        IE: "Cosmetics, soap included, need an EU Responsible Person, a safety assessment, and a notification on the EU portal (CPNP) before the first sale.",
        US: "Under MoCRA the maker registers the place it is made and lists each product; small businesses are exempt, within limits.",
        CA: "Cosmetics are notified to Health Canada within 10 days of the first sale.",
        AU: "Labels follow the ingredients labelling standard, and makers and importers of ingredients register with AICIS.",
        NZ: "The Cosmetic Products Group Standard covers ingredients and labels; sunscreens meet a standard of their own."
    },
    protective: {
        GB: "Regulation 2016/425 covers anything worn or held for protection, by its category (I, II or III): the UKCA or CE mark, and an approved body for categories II and III.",
        IE: "Regulation (EU) 2016/425 covers anything worn or held for protection, by its category (I, II or III): the CE mark, and a notified body for categories II and III.",
        US: "Bicycle helmets meet the CPSC standard and carry a certificate.",
        CA: "Ice hockey helmets and face protectors have regulations of their own; other protective equipment comes under general product safety.",
        AU: "Bicycle helmets and sunglasses meet their mandatory standards.",
        NZ: GENERAL
    },
    textiles: {
        GB: "Clothing and textiles carry a fibre content label.",
        IE: "Clothing and textiles carry a fibre content label (Regulation (EU) 1007/2011).",
        US: "Clothing carries an FTC label with the fibre, the country of origin and the maker, and meets the flammability rules.",
        CA: "Labels give the fibre content and the dealer, in English and French, and textiles meet the Textile Flammability Regulations.",
        AU: "Clothing and textiles carry care labels under the care labelling standard.",
        NZ: "Clothing and textiles carry fibre content and care labels."
    },
    furniture: {
        GB: "Upholstered furniture, cushions and mattresses pass the fire tests of the Furniture and Furnishings (Fire) (Safety) Regulations 1988 and carry a permanent label.",
        IE: "It comes under general product safety: Ireland revoked its furniture fire order in July 2026.",
        US: "Upholstered furniture meets 16 CFR 1640, and mattresses meet the mattress fire standards.",
        CA: "In Quebec, stuffed articles need a permit; elsewhere they come under general product safety.",
        AU: "Furniture that can topple meets the toppling furniture standard, in force since 4 May 2025.",
        NZ: GENERAL
    },
    chemicals: {
        GB: "Scented candles, wax melts and diffusers carry CLP hazard labels.",
        IE: "Scented candles, wax melts and diffusers carry CLP hazard labels.",
        US: "Candles with lead-cored wicks are banned.",
        CA: "Household chemicals meet the Consumer Chemicals and Containers Regulations.",
        AU: "Candles with lead wicks are banned.",
        NZ: "Candles with lead wicks are banned."
    },
    "food-contact": {
        GB: "Mugs, plates and boards meet the food contact rules: lead and cadmium limits for ceramics, and a declaration of compliance.",
        IE: "Mugs, plates and boards meet the EU food contact rules: lead and cadmium limits for ceramics, and a declaration of compliance.",
        US: "Pottery for food meets the FDA limits for lead.",
        CA: "Glazed ceramics and glassware meet the Glazed Ceramics and Glassware Regulations.",
        AU: GENERAL,
        NZ: GENERAL
    },
    jewellery: {
        GB: "Jewellery meets the limits for nickel, lead and cadmium.",
        IE: "Jewellery meets the EU limits for nickel, lead and cadmium.",
        US: "Children’s jewellery meets the lead limits and needs a Children’s Product Certificate.",
        CA: "Children’s jewellery meets the Children’s Jewellery Regulations on lead and cadmium.",
        AU: GENERAL,
        NZ: GENERAL
    }
};

/*
    THE LINES OF A GROUP (the proposal "What is it? after Which?", owner's go 2026-12-22 17:33 UTC): rules that hold only for some items of a kind, said where an
    Offering's What is it? names that group. Checked on the official pages on 22 December 2026.
*/
export type SafetyLine = "blind-cords" | "storage-tipping" | "food-other" | "nightwear" | "drawstrings" | "piercing" | "baby-sleep" | "cribs" | "bicycles" | "ppe-simple";

export const SAFETY_LINES: Readonly<Record<SafetyLine, { said: RegExp; title: string; text: Partial<Record<SafetyCountry, string>>; source: Partial<Record<SafetyCountry, string>> }>> = {
    "blind-cords": {
        said: /blind|window covering/i,
        title: "Window blinds and their cords",
        text: {
            US: "Stock window coverings are cordless or have short or inaccessible cords, and custom ones meet the operating cord standard (16 CFR 1260).",
            AU: "Corded internal window coverings carry the warning labels and cord tag, and come with the cord safety devices fitted (the corded internal window coverings standard)."
        },
        source: {
            US: "https://www.cpsc.gov/Newsroom/News-Releases/2023/CPSC-Approves-New-Federal-Safety-Standard-for-Custom-Window-Coverings-to-Prevent-Deaths-and-Serious-Injuries-from-Strangulation-Window-Covering-Cords-Now-Deemed-a-Substantial-Product-Hazard",
            AU: "https://www.productsafety.gov.au/standards/blinds-curtains-and-window-fittings"
        }
    },
    "storage-tipping": {
        said: /STURDY|tip-over|clothing storage/i,
        title: "Chests, wardrobes and other clothing storage",
        text: { US: "Clothing storage units 27 inches or taller pass the stability tests and carry the tip-over warning label (the STURDY Act, 16 CFR 1261)." },
        source: { US: "https://www.cpsc.gov/Business--Manufacturing/Business-Education/Business-Guidance/Clothing-Storage-Units" }
    },
    "food-other": {
        said: /food contact/i,
        title: "Glass, wood or metal for food or drink",
        text: {
            GB: "Glass, wood and metal items meet the general food contact rule (Regulation (EC) 1935/2004): keep your supplier’s written evidence that the material is safe for food.",
            IE: "Glass, wood and metal items meet the general food contact rule (Regulation (EC) 1935/2004): keep your supplier’s written evidence that the material is safe for food."
        },
        source: { GB: "https://www.food.gov.uk/business-guidance/food-contact-materials", IE: "https://eur-lex.europa.eu/eli/reg/2004/1935/oj" }
    },
    nightwear: {
        said: /nightwear/i,
        title: "Nightwear",
        text: { GB: "Adult nightwear carries a label that says whether it meets the flammability test, and children’s nightwear meets BS 5722 (the Nightwear (Safety) Regulations 1985)." },
        source: { GB: "https://www.legislation.gov.uk/uksi/1985/2043/contents" }
    },
    drawstrings: {
        said: /drawstring/i,
        title: "Children’s coats, jackets and hoodies",
        text: { US: "Children’s upper outerwear in sizes 2T to 12 has no drawstrings at the hood or neck (16 CFR 1120)." },
        source: { US: "https://www.cpsc.gov/Business--Manufacturing/Business-Education/Business-Guidance/Drawstrings-in-Childrens-Upper-Outerwear" }
    },
    piercing: {
        said: /nickel|piercing/i,
        title: "Piercing jewellery",
        text: {
            GB: "Posts for pierced ears and other piercings release less than 0.2 µg/cm² of nickel a week; other jewellery that touches the skin less than 0.5 (REACH, entry 27).",
            IE: "Posts for pierced ears and other piercings release less than 0.2 µg/cm² of nickel a week; other jewellery that touches the skin less than 0.5 (REACH, entry 27)."
        },
        source: { GB: "https://www.legislation.gov.uk/eur/2006/1907/annex/XVII", IE: "https://echa.europa.eu/substances-restricted-under-reach" }
    },
    "baby-sleep": {
        said: /baby mattress|nursery/i,
        title: "Baby mattresses and sleep items",
        text: { GB: "Baby mattresses and nursery items left the furniture fire regulations on 30 October 2025 (SI 2025/531): they come under general product safety." },
        source: { GB: "https://www.gov.uk/government/publications/furniture-and-furnishings-fire-safety-regulations" }
    },
    cribs: {
        said: /crib|bassinet/i,
        title: "Cribs, cradles and bassinets",
        text: { CA: "Cribs, cradles and bassinets meet the Cribs, Cradles and Bassinets Regulations (SOR/2016-152): their build, labels and instructions." },
        source: { CA: "https://laws-lois.justice.gc.ca/eng/regulations/SOR-2016-152/" }
    },
    bicycles: {
        said: /bicycle/i,
        title: "Bicycles",
        text: {
            GB: "Bicycles are sold with brakes, a bell and reflectors fitted, and assembled where sold ready to ride (the Pedal Bicycles (Safety) Regulations 2010).",
            US: "Bicycles meet the CPSC bicycle requirements (16 CFR 1512): brakes, reflectors and tests.",
            AU: "Bicycles meet the pedal bicycles mandatory standard: its tests, reflectors, bell and instructions.",
            NZ: "Bicycles meet the Product Safety Standards (Pedal Bicycles) Regulations 2000."
        },
        source: {
            GB: "https://www.legislation.gov.uk/uksi/2010/198/contents",
            US: "https://www.ecfr.gov/current/title-16/chapter-II/subchapter-C/part-1512",
            AU: "https://www.productsafety.gov.au/product-safety-laws/safety-standards-bans/mandatory-standards/bicycles",
            NZ: "https://comcom.govt.nz/business/your-obligations-as-a-business/product-safety-standards/pedal-bicycles"
        }
    },
    "ppe-simple": {
        said: /protective|PPE/i,
        title: "Simple protective equipment",
        text: {
            GB: "Simple protective items (category I, such as sunglasses and garden gloves) are self-declared: your own declaration of conformity and the UKCA or CE mark, with no approved body.",
            IE: "Simple protective items (category I, such as sunglasses and garden gloves) are self-declared: your own EU declaration of conformity and the CE mark, with no notified body."
        },
        source: { GB: "https://www.gov.uk/government/publications/personal-protective-equipment-enforcement-regulations-2018/regulation-2016425-and-the-personal-protective-equipment-enforcement-regulations-2018-great-britain", IE: "https://www.ccpc.ie/information-for-businesses/selling-goods-and-services/product-safety/personal-protective-equipment-safety" }
    }
};

/** A group's line in one country; empty where it has none there. */
export function safetyLineText(country: string, line: SafetyLine): string {
    return SAFETY_LINES[line].text[country as SafetyCountry] ?? "";
}
export function safetyLineSource(country: string, line: SafetyLine): string {
    return SAFETY_LINES[line].source[country as SafetyCountry] ?? "";
}

/** The official page each country's lines point to. */
export const SAFETY_SOURCES: Readonly<Record<SafetyCountry, string>> = {
    GB: "https://www.gov.uk/government/publications/general-product-safety-regulations-2005/general-product-safety-regulations-2005-great-britain",
    IE: "https://www.ccpc.ie/information-for-businesses/selling-goods-and-services/product-safety/general-product-safety-regulations",
    US: "https://www.cpsc.gov/Business--Manufacturing/Small-Business-Resources/Small-Batch-Manufacturers-and-Third-Party-",
    CA: "https://www.canada.ca/en/health-canada/services/consumer-product-safety.html",
    AU: "https://www.productsafety.gov.au/product-safety-laws/safety-standards-bans/mandatory-standards",
    NZ: "https://comcom.govt.nz/business/your-obligations-as-a-business/product-safety-standards"
};

type Family = "sic" | "naics" | "anzsic";
const familyOf = (country: string): Family => {
    const scheme = schemeKeyOf(country);
    return scheme === "us" || scheme === "ca" ? "naics" : scheme === "au" || scheme === "nz" ? "anzsic" : "sic";
};

/** A code's digits ("13.92", "1392" and the New Zealand BIC's "C139200" read alike). */
const digits = (code: string) => code.replace(/\D/g, "");

/** The codes that name a kind (the plan, section 10.2): UK SIC / NACE; NAICS 2022; ANZSIC 2006 (New Zealand's BIC carries the ANZSIC digits). */
const NAMED: Readonly<Record<Family, Readonly<Partial<Record<SafetyKind, readonly string[]>>>>> = {
    sic: {
        toys: ["3240", "4765"],
        electrical: ["261", "264", "272", "274", "2751", "4643", "4652", "474", "4754"],
        cosmetics: ["2042", "4645", "4775"],
        textiles: ["13", "14", "1520", "4641", "4642", "4751", "4771", "4772", "4782"],
        furniture: ["3103"],
        jewellery: ["3212", "3213", "4648", "4777"]
    },
    naics: {
        toys: ["339930", "423920", "459120"],
        electrical: ["334", "335", "4236", "449210"],
        cosmetics: ["325620", "456120"],
        textiles: ["313", "314", "315", "316210", "424310", "424340", "424350", "458110", "458210"],
        furniture: ["337121", "337910"],
        "food-contact": ["332215"],
        jewellery: ["339910", "423940", "458310"]
    },
    anzsic: {
        toys: ["4243"],
        electrical: ["242", "243", "244", "3494", "4221", "4229"],
        cosmetics: ["1852"],
        textiles: ["131", "133", "134", "135", "3711", "3712", "4214", "4251", "4252"],
        furniture: ["2513"],
        "food-contact": ["3733"],
        jewellery: ["2591", "3732", "4253"]
    }
};

/** The kinds a named kind's products often are as well (a toy can be electrical; clothing can be for children, or protective). */
const ALSO: Readonly<Partial<Record<SafetyKind, readonly SafetyKind[]>>> = {
    toys: ["electrical"],
    textiles: ["children", "furniture", "protective"]
};

/** The codes that leave it open (the plan, section 10.3), with the kinds each can hold; ALL for a shop or wholesaler of anything. */
const ALL = SAFETY_KINDS;
const OPEN: Readonly<Record<Family, readonly { codes: readonly string[]; kinds: readonly SafetyKind[] }[]>> = {
    sic: [
        { codes: ["4791", "4799", "4719", "4778", "4779", "4789", "4690", "4649"], kinds: ALL },
        { codes: ["3299"], kinds: ["chemicals", "protective", "toys", "electrical"] },
        { codes: ["4759"], kinds: ["furniture", "children", "electrical", "food-contact", "chemicals"] },
        { codes: ["3101", "3109", "4647"], kinds: ["furniture", "children", "electrical"] },
        { codes: ["2313", "2319", "2341", "2349", "4644"], kinds: ["food-contact", "chemicals"] },
        { codes: ["3230", "4764"], kinds: ["protective", "toys", "electrical"] },
        { codes: ["2041", "2059", "4675"], kinds: ["cosmetics", "chemicals"] }
    ],
    naics: [
        { codes: ["455110", "455219", "459420", "459510", "459999", "423990", "424990"], kinds: ALL },
        { codes: ["339999"], kinds: ["chemicals", "protective", "toys", "electrical"] },
        { codes: ["337122", "337126", "423210", "449110"], kinds: ["furniture", "children", "electrical"] },
        { codes: ["423220", "449129"], kinds: ["food-contact", "chemicals", "electrical"] },
        { codes: ["327110", "327212"], kinds: ["food-contact", "chemicals"] },
        { codes: ["339920", "423910", "459110"], kinds: ["protective", "toys", "electrical"] },
        { codes: ["325611", "325998", "424690"], kinds: ["cosmetics", "chemicals"] }
    ],
    anzsic: [
        { codes: ["4310", "4260", "4273", "4279", "3739"], kinds: ALL },
        { codes: ["2599"], kinds: ["chemicals", "protective", "toys", "electrical"] },
        { codes: ["2511", "2519", "3731", "4211"], kinds: ["furniture", "children", "electrical"] },
        { codes: ["4213"], kinds: ["food-contact", "chemicals", "electrical"] },
        { codes: ["2010", "2029"], kinds: ["food-contact", "chemicals"] },
        { codes: ["2592", "3734", "4241"], kinds: ["protective", "toys", "electrical"] },
        { codes: ["3720", "4271"], kinds: ["cosmetics", "chemicals"] }
    ]
};

/** Shops and wholesale (SIC / NACE 46 and 47; NAICS 42, 44 and 45; ANZSIC 33 to 43): the seller's duties, not the maker's. */
const TRADE: Readonly<Record<Family, readonly string[]>> = {
    sic: ["46", "47"],
    naics: ["42", "44", "45"],
    anzsic: ["33", "34", "35", "36", "37", "38", "39", "40", "41", "42", "43"]
};

interface CodeSafety {
    /** The kinds whose rules apply, named kinds first, then the ones its products often are; empty when the code touches none. */
    kinds: SafetyKind[];
    /** The code names a kind (its rules) or leaves it open (the kinds it can hold). */
    named: boolean;
    /** A shop or wholesale code: the seller's duties, and the importer's line. */
    trade: boolean;
}

const startsWith = (code: string, prefixes: readonly string[]) => prefixes.some(prefix => digits(code).startsWith(prefix));

/** What the activity code says about product safety in the organisation's country; null where it touches none of the ten kinds, or the country has no rules here. */
export function safetyOfCode(country: string, code: string): CodeSafety | null {
    if (!SAFETY_COUNTRIES.includes(country) || !digits(code)) {
        return null;
    }
    const family = familyOf(country);
    const trade = startsWith(code, TRADE[family]);
    const named = SAFETY_KINDS.filter(kind => startsWith(code, NAMED[family][kind] ?? []));
    if (named.length > 0) {
        const also = named.flatMap(kind => ALSO[kind] ?? []).filter(kind => !named.includes(kind));
        return { kinds: [...named, ...SAFETY_KINDS.filter(kind => also.includes(kind))], named: true, trade };
    }
    const open = OPEN[family].find(entry => startsWith(code, entry.codes));
    return open ? { kinds: [...open.kinds], named: false, trade } : null;
}

/** The rule of one kind in one country. */
export function safetyRule(country: string, kind: SafetyKind): string {
    return SAFETY_COUNTRIES.includes(country) ? RULES[kind][country as SafetyCountry] : "";
}

/** The duties line of the kind of code: the maker's, or the seller's with the importer's. */
export function safetyRoleText(country: string, trade: boolean): string {
    const place = PLACE[country as SafetyCountry] ?? "the country";
    return trade
        ? "Check each product’s marks and labels, keep the goods safe, and help with recalls. Goods you bring in from outside " + place + " make you the importer, with most of the maker’s duties."
        : "The maker carries these duties: the safety checks, the file, and the marks and labels, before the first sale.";
}

interface SafetyPoint {
    title: string;
    text: string;
}

/** The "i" beside an activity code: a lead, one point a kind, and the duties of the kind of code; empty where the code touches none of the ten kinds. */
export function safetyNote(country: string, code: string): { lead: string; points: SafetyPoint[] } | null {
    const safety = safetyOfCode(country, code);
    if (!safety) {
        return null;
    }
    const place = PLACE[country as SafetyCountry];
    const lead = safety.named
        ? "Products of this kind have safety rules of their own in " + place + ". Check them before the first sale."
        : "Some products this activity can hold have safety rules of their own in " + place + ". Before you sell one, check its rules.";
    return {
        lead,
        points: [
            ...safety.kinds.map(kind => ({ title: SAFETY_KIND_NAMES[kind], text: RULES[kind][country as SafetyCountry] })),
            { title: safety.trade ? "As a shop or wholesaler" : "As the maker", text: safetyRoleText(country, safety.trade) }
        ]
    };
}

/** The kinds the organisation's activity codes name (not the open lists), named kinds first, as each code gives them, and whether any code is a making one. */
export function namedSafetyKinds(country: string, codes: readonly string[]): { kinds: SafetyKind[]; making: boolean; trade: boolean; open: boolean } {
    const all = codes.map(code => safetyOfCode(country, code)).filter((entry): entry is CodeSafety => entry !== null);
    const named = all.filter(entry => entry.named);
    const kinds = [...new Set(named.flatMap(entry => entry.kinds))];
    return { kinds, making: all.some(entry => !entry.trade), trade: all.some(entry => entry.trade), open: all.some(entry => !entry.named) };
}
