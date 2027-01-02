/**
 * Split out of AnswerBusinessCapability.ts (2026-11-11, the folder report's item 6); that file re-exports what is exported here.
 */
import { SOURCES, type Source } from "../Sources.ts";
import { type BusinessCategoryValue } from "./types.ts";

/** The two types of card in Partners & Suppliers; each type's groups (BUSINESS_PARTNER_GROUPS) play the part of categories. */
export const PARTNER_CATEGORIES = [
    { id: "partners", label: "Partners" },
    { id: "suppliers", label: "Suppliers" }
] as const;

/** The groups of each type, by place: fixed lists (21 groups in Infrastructure with the resources', 26 in the Offering with theirs). */
/**
 * WHO GIVES WORKING HOURS TO AN OFFERING'S DELIVERY (owner, 2026-11-18 02:31: a courier and payment fees are not people): a Partner's or Supplier's card in a
 * group that does part of the job -- Contractors & Advisers, Technical Support, Creative & IT Services --, or with no group yet, never one charged as a share of
 * revenue; and any card that says the hours a month it can give, or already holds hours on the Delivery card.
 */
const WORKING_PARTNER_GROUPS: readonly string[] = ["contractors-advisers", "technical-support", "creative-it-services", ""];

/** WHO TAKES WEEKS TO DELIVER WHAT YOU ORDER (owner, 2026-11-19 16:52 UTC+2, 3.5): a producer's or wholesaler's materials and a contractor's part of the job; a card
    with no group yet too. The Supplier cards in these groups ask "Weeks to deliver", read by Capacity & Delivery (Questions 19, 16). */
export const LEAD_TIME_GROUPS: readonly string[] = ["producers-wholesalers", "contractors-advisers", ""];

export function givesWorkingHours(card: { group: string; hoursAvailable: string; cost: { frequency: string } }, heldHours = false): boolean {
    return heldHours || card.hoursAvailable.trim() !== "" || (WORKING_PARTNER_GROUPS.includes(card.group) && card.cost.frequency !== "percent-revenue");
}

export const BUSINESS_PARTNER_GROUPS: Record<"infrastructure" | "offering", Record<"partners" | "suppliers", readonly { id: string; label: string; help: string }[]>> = {
    infrastructure: {
        partners: [
            { id: "alliances-networks", label: "Alliances & Networks", help: "Organisations you join for the benefit of the whole company, e.g. Trade association, Buying group, Start-up accelerator, Producers cooperative." }
        ],
        suppliers: [
            { id: "goods-equipment", label: "Goods & Equipment", help: "Sellers of furniture, devices and consumables for the company, e.g. Furniture dealer, Stationery merchant, Computer reseller, Water-cooler rental." },
            { id: "business-services", label: "Business Services", help: "Firms that run the administrative side, e.g. Accountant, Lawyer, Insurance broker, Payroll bureau, Business bank, Web host." },
            { id: "creative-it-services", label: "Creative & IT Services", help: "Freelancers and small agencies for design, branding, content or technology work, e.g. Web builder, Brand identity house, Photographer, IT support, Copywriter." },
            { id: "property-vehicles-facilities", label: "Property, Vehicles & Facilities", help: "Owners and caretakers of the premises, and lessors of vehicles, e.g. Landlord, Coworking operator, Cleaner, Car lessor." },
            { id: "technical-support", label: "Technical Support", help: "Outsourced technicians who maintain, repair and install the company's assets, e.g. Electrical engineer, Plumber, Boiler fitter, Network cabling. An installation is linked to the asset it installs." }
        ]
    },
    offering: {
        partners: [
            { id: "revenue-partners", label: "Revenue Partners", help: "Parties who sell for you or send customers, and take a cut of each sale, e.g. Boutique stockist, Distributor, Referral partner, Affiliate blogger, Co-teacher." },
            { id: "accreditation-bodies", label: "Accreditation Bodies", help: "Bodies whose approval gives your work credibility, e.g. Weavers' guild, Craft standards panel, Culinary institute." }
        ],
        suppliers: [
            { id: "producers-wholesalers", label: "Producers & Wholesalers", help: "Producers and wholesalers that sell the materials and parts in the product, e.g. Wool mill, Box maker, Fabric importer, Flour miller." },
            { id: "logistics-fulfilment", label: "Logistics & Fulfilment", help: "Carriers and warehouses that deliver orders to buyers, e.g. Courier, National post, Fulfilment centre, Freight forwarder." },
            { id: "contractors-advisers", label: "Contractors & Advisers", help: "Outsourced specialists who do part of an offering's job or guide it, e.g. Dye works, Freelance developer, Product-safety adviser, Electrician." },
            { id: "agencies-influencers", label: "Agencies & Influencers", help: "Firms and creators paid to spread the word, e.g. Marketing agency, Instagram creator, Poster press, Podcast sponsor." },
            { id: "venues-organisers", label: "Venues & Organisers", help: "Hosts of the places and events where you sell, e.g. Fair organiser, Exhibition hall, Show promoter." },
            { id: "landlords-leasing-warehouses", label: "Landlords, Leasing & Warehouses", help: "Owners of premises used for making or storing stock, and lessors of vehicles, e.g. Estate owner, Depot firm, Chilled-storage outfit, Van leasing specialist." },
            { id: "platforms-payments", label: "Platforms & Payments", help: "Intermediaries between you and the customer who charge a fee, e.g. Online marketplace, Payment processor, App store, Reservation portal." }
        ]
    }
};

/**
 * THE GROUPS THAT CONNECT TO EACH RESOURCE (owner, 2026-12-27 15:57 UTC+2: "If there is no connection I do not see the reason to be in their list"; Questions 19
 * s4.31): the Partners & Suppliers groups a resource's Partners & Suppliers status lists, by place and resource group, most likely first. A resource with no
 * group here offers no Partners & Suppliers status. A Rent names its one group (RENT_SUPPLIER_GROUP) and is not read from here.
 */
export const RESOURCE_SUPPLIER_GROUPS: Record<"infrastructure" | "offering", Readonly<Record<string, readonly string[]>>> = {
    infrastructure: {
        "premises": ["property-vehicles-facilities", "technical-support"],
        "premises-utilities": ["property-vehicles-facilities"],
        "furniture-fittings": ["goods-equipment", "technical-support"],
        "devices-tools": ["goods-equipment", "technical-support", "creative-it-services"],
        "company-vehicles": ["property-vehicles-facilities", "goods-equipment", "technical-support"],
        "vehicle-running-costs": ["goods-equipment"],
        "software-web": ["business-services", "creative-it-services"],
        "cloud-security": ["creative-it-services", "business-services"],
        "business-consumables": ["goods-equipment"],
        "insurances": ["business-services"],
        "licences": ["creative-it-services", "business-services"],
        "certificates": ["technical-support", "business-services", "alliances-networks"],
        "tickets-trips": ["business-services"],
        "admin-team": ["business-services"]
    },
    offering: {
        "site-hire": ["venues-organisers"],
        "workshop-storage": ["landlords-leasing-warehouses", "logistics-fulfilment"],
        "process-utilities": ["landlords-leasing-warehouses"],
        "fixtures-displays": ["contractors-advisers"],
        "production-machinery": ["contractors-advisers"],
        "devices-tools": ["platforms-payments", "contractors-advisers"],
        "delivery-vehicles": ["landlords-leasing-warehouses"],
        "delivery-running-costs": ["landlords-leasing-warehouses"],
        "sales-delivery-tools": ["platforms-payments"],
        "platforms-apis": ["platforms-payments"],
        "materials-stock": ["producers-wholesalers", "logistics-fulfilment"],
        "insurances": ["logistics-fulfilment"],
        "licences": ["contractors-advisers", "accreditation-bodies"],
        "royalties": ["revenue-partners"],
        "certificates": ["accreditation-bodies", "contractors-advisers"],
        "tickets-trips": ["venues-organisers"],
        "delivery-team": ["contractors-advisers", "revenue-partners"]
    }
};

/** The Partners & Suppliers groups that connect to a resource of this group, most likely first; undefined where the resource's group is not known (every group). */
export function supplierGroupsFor(scope: "infrastructure" | "offering", resourceGroupId: string): readonly string[] | undefined {
    return RESOURCE_SUPPLIER_GROUPS[scope][resourceGroupId];
}

/** Whether a resource of this group can name a partner or supplier (its Partners & Suppliers status): some group connects to it, or its group is not known. */
export function resourceHasSupplierGroups(scope: "infrastructure" | "offering", resourceGroupId: string): boolean {
    const groups = supplierGroupsFor(scope, resourceGroupId);
    return groups === undefined || groups.length > 0;
}

/** The help text of Founders & Owners, the first group of Human Resources in Infrastructure (the Founders tile): the help-texts document's own. */
export const FOUNDERS_OWNERS_HELP = "Owners who work in the company and draw pay from it, e.g. Founder salary, Part-time director fee.";

/** THE HELP OF A CATEGORY as the points of an "i": one group is its text; several are each a bold name and its text (as the Status's "i" lists its options). */
export function groupHelpPoints(groups: readonly { label: string; help: string }[]): (string | { title: string; text: string })[] {
    const usable = groups.filter(group => group.help.length > 0);
    return usable.length === 1 ? [usable[0].help] : usable.map(group => ({ title: group.label, text: group.help }));
}

/**
 * WHICH OF THE TWO A CARD IS (owner, 2026-12-16 08:27 UTC+2, F1 of "Freelancers: Partner or Supplier"; Specifications 3.4 s5): how the relationship pays
 * decides. The first point of the Partners' and the Suppliers' "i", and of a card's Group "i".
 */
export const PARTNER_KIND_RULE: Record<"partners" | "suppliers", string> = {
    partners: "They share the result with you: a cut of the sales they bring or make, or work towards a shared aim with no price.",
    suppliers: "You pay them a price for goods or work: by the hour, day, job or item. A freelancer you pay for work is a supplier."
};

/**
 * THE SUPPLIER GROUPS WHOSE PEOPLE DO PART OF THE JOB (F2): their "i" says when the law may treat such a supplier as staff, and links the official status test
 * of the Organisation's country (EMPLOYMENT_STATUS_SOURCES).
 */
const STATUS_TEST_GROUPS: readonly string[] = ["contractors-advisers", "creative-it-services", "technical-support"];

const STAFF_STATUS_LINE = "If you set their hours, place and way of working, give them the tools and they do the work themselves, the law may treat them as staff: add them as Staff instead.";

/** Each country's official test of employee or in business (Specifications 3.4 s5). */
const EMPLOYMENT_STATUS_SOURCES: Readonly<Record<string, Source>> = {
    GB: SOURCES.ukEmploymentStatus,
    IE: SOURCES.ieEmploymentStatus,
    US: SOURCES.usContractorStatus,
    CA: SOURCES.caEmploymentStatus,
    AU: SOURCES.auContractorStatus,
    NZ: SOURCES.nzContractorStatus
};

/**
 * A partner or supplier card's Group "i" (F1, F2): which of the two it is, the group's own text, and, for a supplier group that does part of the job, when it is
 * really staff, with the country's status test as its source. Empty with no type.
 */
export function partnerGroupInfo(place: "infrastructure" | "offering", type: string | undefined, group: string, country: string): (string | { title: string; source: Source })[] {
    if (type !== "partners" && type !== "suppliers") return [];
    const help = partnerGroupHelp(place, type, group);
    const status = type === "suppliers" && STATUS_TEST_GROUPS.includes(group);
    const source = status ? EMPLOYMENT_STATUS_SOURCES[country] : undefined;
    return [
        PARTNER_KIND_RULE[type],
        ...(help ? [status ? help + " " + STAFF_STATUS_LINE : help] : status ? [STAFF_STATUS_LINE] : []),
        ...(source ? [{ title: "Source", source }] : [])
    ];
}

/** The Offering groups each Offering form calls for (change 9): goods to buy in and send for a physical product, a place for a class, a platform for a digital one. */
const GROUPS_BY_FORM: Readonly<Record<string, readonly string[]>> = {
    physical: ["producers-wholesalers", "logistics-fulfilment"],
    classes: ["venues-organisers"],
    digital: ["platforms-payments"]
};

/** The "i" line of a Group list ordered by the Offerings (Questions 2 s3.1, behaviour 4). */
export const GROUP_ORDER_LINE = "The groups offered follow your Offerings.";

/**
 * THE OFFERING GROUP LIST IN THE OFFERINGS' ORDER (owner's go 2027-01-02 17:40 UTC+2, change 9; Questions 2 s3.1, behaviour 4): the groups the Offerings' forms
 * call for come first, each type keeping its own order after them; nothing is hidden (owner, 2026-12-27: a service may still send goods or hire a venue). `forms`
 * are the card's own Offerings' forms, or every Offering's where the card serves none yet (its own answers first).
 */
export function groupsInOfferingOrder<T extends { id: string }>(groups: readonly T[], forms: readonly string[]): T[] {
    const first = new Set(forms.flatMap(form => GROUPS_BY_FORM[form] ?? []));
    return [...groups.filter(entry => first.has(entry.id)), ...groups.filter(entry => !first.has(entry.id))];
}

/** Whether the Offerings' forms move any group to the front. */
export const offeringsOrderGroups = (forms: readonly string[]): boolean => forms.some(form => (GROUPS_BY_FORM[form] ?? []).length > 0);

/** The help text ("i") of a partner or supplier group, "" for none (no group, or an older answer's). */
export function partnerGroupHelp(place: "infrastructure" | "offering", type: string | undefined, group: string): string {
    return type === "partners" || type === "suppliers" ? BUSINESS_PARTNER_GROUPS[place][type].find(entry => entry.id === group)?.help ?? "" : "";
}

/** Where an older answer's Partners and Suppliers are filed: both are Suppliers, the first in the group that holds advisers and services. */
export const LEGACY_PARTNER_GROUP: Record<"infrastructure" | "offering", string> = { infrastructure: "business-services", offering: "contractors-advisers" };

/** A category's name: a built-in's label, else the name the user typed ("" while he has not typed it yet). */
export function partnerCategoryLabel(categories: readonly BusinessCategoryValue[], id: string): string {
    return PARTNER_CATEGORIES.find(entry => entry.id === id)?.label ?? categories.find(entry => entry.id === id)?.name.trim() ?? "";
}

/** What a card of this category is called in a link ("Open Partner", "Open Supplier"): a Supplier only in the Suppliers type. */
export const partnerNoun = (category: string): "Partner" | "Supplier" => category === "suppliers" ? "Supplier" : "Partner";

/** Which of the two stored lists a card counts as (for the Financial Foundation's expense natures): by its category, else by the list it is stored in. */
export function partnerKindOf(partner: { category: string }, stored: "professionals" | "providers"): "professionals" | "providers" {
    return partner.category === "suppliers" ? "providers" : partner.category === "partners" ? "professionals" : stored;
}
