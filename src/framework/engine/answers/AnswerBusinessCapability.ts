/**
 * THE BUSINESS SYSTEM, INFRASTRUCTURE AND CAPABILITY (page 3): resources, activities, partners, costs and responsibilities.
 * Split out of AnswerUtils.ts (still importable from there).
 */
import { fillsOpening, withProductionFill } from "../capability/productionFill.ts";
import { FLOOR_GROUPS, MACHINE_GROUPS, asMachine, asProduction } from "../capability/production.ts";
import { asDatesAway } from "../capability/datesAway.ts";
import { asTasks } from "../capability/tasks.ts";
import { withDeliveryShares } from "../capability/activityHours.ts";
import { asOpeningHours } from "../capability/openingHours.ts";
import { asBreaks } from "../capability/taskbookBreaks.ts";
import { asPlacements, asSessionPlacements } from "../capability/activityPlacement.ts";
import { asTaskbookChanges } from "../capability/taskbookPlan.ts";
import { parseAmount } from "../financial/Amounts.ts";
import { asObject, asText, randomId } from "./Readers.ts";
import { type FounderPeriod, asDeliveryMap, asFounderPeriod, asHoursPeriod, weeksTextAsDays } from "../DemandCapacity.ts";
import { todayIsoDate } from "./AnswerProcess.ts";
import { businessNeedList } from "./AnswerBusinessFoundation.ts";
import { LegalEntityFounderValue } from "./AnswerLegal.ts";
import { founderProfileOf } from "./AnswerFounders.ts";
import { type BusinessCapabilityValue, type BusinessActivityValue, type ActivityTiming, ACTIVITY_FREQUENCIES, type BusinessResourceSlotValue, type BusinessExtrasValue, type BusinessExtraKey, BUSINESS_EXTRAS, PAID_TERMS, PAID_TERMS_GROUPS, type BusinessCostValue, type BusinessCategoryValue, type BusinessPartnerValue, type BusinessActivityCategoryValue, type BusinessResourceSubsectionValue, type BusinessFounderValue, type BusinessWorkspaceValue, type SupplierConnections, type BusinessResourceKind } from "../capability/types.ts";
import { asPaymentPlan, isoDateText, businessDecimalText, emptyPaymentPlan } from "../capability/paymentPlans.ts";
import { offeringGroupsOf, BUSINESS_OFFERING_RESOURCE_GROUPS, normalCostOf, validCostOption, costWithOption } from "../capability/costOptions.ts";
import { BUSINESS_ACTIVITY_CATEGORIES, BUSINESS_ACTIVITY_GROUPS, UNASSIGNED_CATEGORY, DERIVED_ACTIVITY_CATEGORY, activityGroupsOf, BUSINESS_PREOPERATIONAL_TYPES } from "../capability/activityGroups.ts";
import { PARTNER_CATEGORIES, LEGACY_PARTNER_GROUP, BUSINESS_PARTNER_GROUPS, LEAD_TIME_GROUPS } from "../capability/partnerGroups.ts";
import { asOfferingShares } from "../capability/offeringShares.ts";
export { asOfferingShares, OFFERING_UNITS_KEY, OFFERING_BASIS_KEY, SHARE_BASES, SHARE_BASIS_HELP, type ShareBasis, type ShareWeights, costIsShared, equalOfferingShares, offeringFractions, offeringSharesFor, offeringSharesIncomplete, offeringSharesTotal, savedShareBasis, shareBasisOf } from "../capability/offeringShares.ts";
export { businessResponsibleId, businessAutoResponsibleId, responsibleIsOff, strategyObjectiveOwnerId, businessPartnerResponsibleId, businessResponsibilitiesTally, RESPONSIBILITIES_OPEN_UP_TO, businessFounderResponsibilities, businessAllActivities } from "../capability/responsibilities.ts";
export { partnerKindOf, partnerNoun, partnerCategoryLabel, givesWorkingHours, LEAD_TIME_GROUPS, RESOURCE_SUPPLIER_GROUPS, supplierGroupsFor, resourceHasSupplierGroups, PARTNER_CATEGORIES, LEGACY_PARTNER_GROUP, partnerGroupHelp, partnerGroupInfo, groupsInOfferingOrder, offeringsOrderGroups, GROUP_ORDER_LINE, PARTNER_KIND_RULE, BUSINESS_PARTNER_GROUPS, groupHelpPoints, FOUNDERS_OWNERS_HELP } from "../capability/partnerGroups.ts";
export { activityCategoryLabel, BUSINESS_ACTIVITY_CATEGORIES, BUSINESS_ACTIVITY_GROUPS, UNASSIGNED_CATEGORY, DERIVED_ACTIVITY_CATEGORY, BUSINESS_DERIVED_ACTIVITY_CATEGORY, activityGroupsOf, BUSINESS_PREOPERATIONAL_TYPES } from "../capability/activityGroups.ts";
export { offeringGroupsOf, BUSINESS_OFFERING_RESOURCE_GROUPS, normalCostOf, soleUnitOf, unitsOf, quantityUnitWord, GROUP_UNITS, frequencyIdsOf, BUSINESS_COST_FREQUENCIES, GROUP_FREQUENCIES, TIME_FREQUENCIES, costFrequencyLabel, COST_FREQUENCY_COLUMN, validCostOption, costOptionOf, costOptionsOf, allCostOptionLabels, COST_OPTIONS, INSURANCE_OPTIONS, costWithOption, optionFrequenciesOf, billingOf, BILLING_TYPES } from "../capability/costOptions.ts";
export { cappedUnits, cappedMeasure, unitsCap, resourcesStartingTooLate, activityLastDay, activityDateIssues, activityPeriod, PAYMENT_DAY, timeToIso, isoToTime, paymentPlanIncomplete, paymentPlanLines, instalmentLines, equalPercents, paymentPlanTotal, asPaymentPlan, isoDateText, businessDecimalText, BUSINESS_PAYMENT_PLANS, emptyPaymentPlan } from "../capability/paymentPlans.ts";
export { type FounderResponsibility, type BusinessCapabilityValue, type BusinessActivityValue, type ActivityTiming, ACTIVITY_FREQUENCIES, ACTIVITY_ENDS, ACTIVITY_STARTS, ACTIVITY_TIMINGS, type BusinessActivityResource, type BusinessResourceSlotValue, type BusinessStatusRow, type BusinessPaymentPlan, type BusinessPaymentLine, type BusinessExtrasValue, type BusinessExtraKey, BUSINESS_EXTRAS, extraLabelOf, PAID_TERMS, PAID_TERMS_GROUPS, paidDays, paidTermsFor, paidAsCustomDays, PAID_CUSTOM_MAX_DAYS, type BusinessCostValue, type BusinessCategoryValue, type BusinessPartnerValue, type BusinessActivityCategoryValue, type BusinessResourceSubsectionValue, type BusinessFounderValue, type BusinessWorkspaceValue, type BusinessCostOption, type BillingType, type SupplierConnections, type BusinessResourceKind } from "../capability/types.ts";

/* ==================================================================
   Business System -- Infrastructure & Capability (Page 3)

   See AnswerType.BusinessCapability, and the specification at
   docs/03-specifications/03-business-system/04-infrastructure-and-capability.md.

   Two sections holding the same three subsections:

     Infrastructure        1. Resources  2. Activities  3. Partnerships
     Offering's Capability 1. Resources  2. Activities  3. Partnerships

   Infrastructure is what the ORGANIZATION needs; Offering's
   Capability is what each OFFERING needs on top of it, so every row
   there is additionally linked to one of Page 1's Offerings.

   THE THREE SUBSECTIONS WRITE INTO EACH OTHER, which is the whole
   difficulty of this page. A resource marked "Partners & Suppliers"
   (or a space's "Rent") names a supplier under 3; one marked "Activity"
   chooses an activity under 2 (or makes one with "Other…"); an
   activity's responsible founder collects its name under their own
   Responsibilities in 1. Nothing here is a form that can be filled
   top to bottom and left alone.
================================================================== */

/** Where the organisation's work is carried out. */
export const BUSINESS_WORKSPACE_KINDS = [
    { id: "home", label: "Home" },
    { id: "coworking", label: "Coworking Space" },
    { id: "incubator", label: "Incubator / Accelerator" },
    { id: "dedicated", label: "Dedicated Workspace" },
    { id: "other", label: "Other" }
] as const;

/**
 * What is known about a resource, and what each answer obliges.
 *
 * `action` is the follow-up the specification attaches to the
 * status -- the thing that makes this page a system rather than a
 * list. See the editor, which carries each one out.
 *
 * Rent and Buy are a space's or a vehicle's own words for what
 * were Provided and Costs. ("Needs Investigation" is no longer a status: an earlier answer's is cleared and said in the card's description.)
 */
export const BUSINESS_RESOURCE_STATUSES = [
    {
        id: "exists",
        label: "Exists / Free",
        explanation: "It is already available to the organisation at no additional cost."
    },
    {
        id: "rent",
        label: "Rent",
        explanation: "It is rented through a supplier. Choose who."
    },
    {
        id: "partners-suppliers",
        label: "Partners & Suppliers",
        explanation: "It is supplied by a partner or a supplier, or cannot or should not be performed by the founders. Choose who."
    },
    {
        id: "activity",
        label: "Activity",
        explanation: "It can be created, developed or established internally by the founders."
    },
    {
        id: "buy",
        label: "Buy",
        explanation: "It is bought. Record its price."
    },
    {
        id: "costs",
        label: "Costs",
        explanation: "It must be purchased. Record its price and payment frequency."
    }
] as const;

/** The statuses a RESOURCE CARD offers. (A space's are BUSINESS_WORKSPACE_STATUS_IDS; a people card adds one, BUSINESS_PEOPLE_STATUS_IDS.) */
export const BUSINESS_RESOURCE_CARD_STATUS_IDS = ["exists", "partners-suppliers", "activity", "costs"] as const;

/** A people card's (Admin Team, Delivery Team): the common ones. */
export const BUSINESS_PEOPLE_STATUS_IDS = ["exists", "partners-suppliers", "activity", "costs"] as const;

/** The groups whose cards are people. */
export const BUSINESS_PEOPLE_GROUP_IDS = ["admin-team", "delivery-team"] as const;
/** The Delivery Team: the staff who make or serve an Offering, so each card always has one ticked (Questions 19 s4.27). */
export const DELIVERY_TEAM_GROUP_ID = "delivery-team";

/**
 * The groups whose cards are SPACES and VEHICLES (in both places): their statuses are Exists / Free, Rent, Activity and Buy. Rent names a supplier of one
 * group (RENT_SUPPLIER_GROUP), whose card holds the rent or the lease; Buy shows the price: One-time for a space, Per unit for a vehicle.
 */
const BUSINESS_SPACE_GROUP_IDS = ["premises", "workshop-storage", "company-vehicles", "delivery-vehicles"] as const;

/** The statuses of a space or a vehicle. */
const BUSINESS_SPACE_STATUS_IDS = ["exists", "rent", "activity", "buy"] as const;

const isSpaceGroup = (groupId: string) => (BUSINESS_SPACE_GROUP_IDS as readonly string[]).includes(groupId);

/** The spaces (not the vehicles): bought One-time, with no Qty. */
export const isSpaceOnlyGroup = (groupId: string) => groupId === "premises" || groupId === "workshop-storage";

/** The one supplier group a Rent names, by place: Property, Vehicles & Facilities; Landlords, Leasing & Warehouses. */
export const RENT_SUPPLIER_GROUP: Record<"infrastructure" | "offering", string> = {
    infrastructure: "property-vehicles-facilities",
    offering: "landlords-leasing-warehouses"
};

/** The statuses a card of this group offers (a group of "" is any). */
/**
 * A SAVED RATE OVERRIDE IS THE CARD'S RATE (owner, 2027-01-01: the Supplier & Partner cards follow the design system; "remove duplicate or unused fields",
 * 2026-12-14): a Percentage card's price is its rate, so the "Rate override" asked the same figure twice and is gone. One typed before takes the rate's place,
 * as the forecast already read it first.
 */
function withRateOverride<T extends { price: string }>(cost: T, saved: unknown): T {
    const rate = businessDecimalText(asText(saved));
    return rate === "" ? cost : { ...cost, price: rate };
}

export function resourceStatusIds(groupId: string): readonly string[] {
    return isSpaceGroup(groupId)
        ? BUSINESS_SPACE_STATUS_IDS
        : (BUSINESS_PEOPLE_GROUP_IDS as readonly string[]).includes(groupId) ? BUSINESS_PEOPLE_STATUS_IDS : BUSINESS_RESOURCE_CARD_STATUS_IDS;
}

/**
 * A card's status when it is filed in another group: a space or a vehicle's Rent and Buy are another card's Partners & Suppliers and Costs, and the other
 * way round; a status the new group does not offer is cleared.
 */
export function statusInGroup(status: string, groupId: string): string {
    const space = isSpaceGroup(groupId);
    const mapped = space
        ? (status === "partners-suppliers" ? "rent" : status === "costs" ? "buy" : status)
        : (status === "rent" ? "partners-suppliers" : status === "buy" ? "costs" : status);
    return status === "" || resourceStatusIds(groupId).includes(mapped) ? mapped : "";
}

/** Whether a status names a supplier: Partners & Suppliers, or a space's Rent. */
export const usesSupplier = (status: string) => status === "partners-suppliers" || status === "rent";

/**
 * The price a Buy asks for: a space's is One-time, a vehicle's Per unit (with the unit "unit"); what is already there for it is kept.
 */
export function buyCostOf(groupId: string, cost: BusinessCostValue): BusinessCostValue {
    if (isSpaceOnlyGroup(groupId)) {
        return cost.frequency === "" ? { ...cost, frequency: "one-time" } : cost;
    }
    return cost.frequency === "" ? { ...cost, frequency: "per-unit", unit: cost.unit || "unit" } : cost;
}

/** Whether a resource's status says a partner or supplier supplies it. */
export const isPartnered = (status: string) => status === "partners-suppliers";

/** A resource card's supplier: its own Partners & Suppliers card, or the one a second status names beside its cost (the stock orders and their lead time). */
export const supplierIdOf = (slot: { providerId?: string; extraStatuses?: readonly { status: string; providerId?: string }[] } | undefined): string =>
    slot?.providerId || slot?.extraStatuses?.find(row => row.status === "partners-suppliers" && (row.providerId ?? "") !== "")?.providerId || "";

/** Whether a status says the card is paid for with a price: Costs, or a space's Buy. */
export const isCostingStatus = (status: string) => status === "costs" || status === "buy";

/** The Workspace's statuses: a space's (the Workspace form is the common card now). */
export const BUSINESS_WORKSPACE_STATUS_IDS = [
    "exists", "rent", "activity", "buy"
] as const;

/**
 * The nine resource categories, each with the groups INFRASTRUCTURE
 * has in it (a group's id is also the id of the subsection that holds
 * its cards). The groups are fixed lists: no "Other" adds one.
 *
 * Founders & Owners, the first group of Human Resources, is the Founders
 * tile and is not listed here; the Offering's groups are
 * BUSINESS_OFFERING_RESOURCE_GROUPS.
 *
 * No letter or number: the page numbers them where it draws them,
 * inside the two groups it arranges them into (see the Capability
 * editor's RESOURCE_GROUPINGS), so the order is written once.
 */
export const BUSINESS_RESOURCE_GROUPS = [
    {
        id: "workspace",
        label: "Workspace",
        notes: [],
        kinds: [
            { id: "premises", label: "Premises", help: "The space where the team works, owned, rented through a landlord or at home, e.g. Studio rent, Shared-space seat, Home-office allowance, Owned office." }
        ] as BusinessResourceKind[]
    },
    {
        id: "utilities",
        label: "Utilities",
        notes: [
            "A utility category can contain multiple entries, such as additional equipment, maintenance, installation, or professional services.",
            "Record the appropriate provider or activity, and any related costs separately."
        ],
        kinds: [
            { id: "premises-utilities", label: "Premises Utilities", help: "The services the daily operation consumes, e.g. Electricity, Gas heating, Broadband line, Mobile plan." }
        ] as BusinessResourceKind[]
    },
    {
        id: "workstation",
        label: "Workstation",
        notes: [],
        kinds: [
            { id: "furniture-fittings", label: "Furniture & Fittings", help: "The furniture and fittings of the work areas, e.g. Standing desk, Drawing table, Ergonomic chair, Filing cabinet." }
        ] as BusinessResourceKind[]
    },
    {
        id: "equipment",
        label: "Equipment",
        notes: [],
        kinds: [
            { id: "devices-tools", label: "Devices & Tools", help: "The devices and tools the team uses for its own work, bought or leased, e.g. Laptop, Label printer, Mirrorless camera, Vehicle tracker, Protective goggles." }
        ] as BusinessResourceKind[]
    },
    {
        id: "vehicles",
        label: "Vehicles",
        notes: [],
        kinds: [
            { id: "company-vehicles", label: "Company Vehicles", help: "Cars and bikes the company owns or leases for general use, e.g. Sales car, Cargo bike, Minibus lease." },
            { id: "vehicle-running-costs", label: "Vehicle Running Costs", help: "Fuel and the everyday running costs of company vehicles, e.g. Petrol, Electric charging, Car wash, Washer fluid." }
        ] as BusinessResourceKind[]
    },
    {
        id: "digital",
        label: "Digital Infrastructure",
        notes: [],
        kinds: [
            { id: "software-web", label: "Software & Web", help: "Software subscriptions and the public website, e.g. Bookkeeping software, Company website, Shared mailbox, Fleet tracking." },
            { id: "cloud-security", label: "Cloud & Security", help: "Storage, back-up and protection of files and data, e.g. Cloud drive, Nightly back-up, Password vault, Antivirus." }
        ] as BusinessResourceKind[]
    },
    {
        id: "materials",
        label: "Materials & Inventory",
        notes: [],
        kinds: [
            { id: "business-consumables", label: "Business Consumables", help: "Everyday items the business uses up and replaces, e.g. Copy paper, Dish soap, Coffee beans." }
        ] as BusinessResourceKind[]
    },
    {
        id: "documents",
        label: "Documents & Rights",
        notes: [],
        kinds: [
            { id: "insurances", label: "Insurances", help: "Policies that cover the company's liability, premises and people, e.g. Public liability, Cyber, Key person, Directors and officers." },
            { id: "licences", label: "Licences", help: "Paid permissions: the right to use another's work and permits from authorities, e.g. Stock photo licence, Typeface rights, Image library, Staff parking permit." },
            { id: "certificates", label: "Certificates", help: "Certificates and inspections of the premises and the team, e.g. Gas safety certificate, Fire-risk assessment, First-aid award, Energy rating." },
            { id: "tickets-trips", label: "Tickets & Trip Costs", help: "The fares and stops of trips that serve the whole company, e.g. Conference train fare, Hotel for a seminar, Airport taxi, Car park." }
        ] as BusinessResourceKind[]
    },
    {
        id: "hr",
        label: "Human Resources",
        notes: [],
        kinds: [
            { id: "admin-team", label: "Admin Team", help: "Staff and helpers who handle the company's administration, e.g. Operations manager, Bookkeeper, Receptionist, Intern." }
        ] as BusinessResourceKind[]
    }
] as const;

/**
 * The groups whose cards are bought things (assets): a purchase there is
 * priced Per unit, and the quantity multiplies the price. A space bought
 * is One-time.
 */
const BUSINESS_PURCHASE_GROUP_IDS = [
    "furniture-fittings", "devices-tools", "fixtures-displays", "production-machinery", "company-vehicles", "delivery-vehicles"
] as const;

export const isPurchaseGroup = (groupId: string) => (BUSINESS_PURCHASE_GROUP_IDS as readonly string[]).includes(groupId);

/** The id of a category's group when it has exactly one (nothing is left to choose), else "". */
export function soleGroupOf(groups: readonly { id: string }[] | undefined): string {
    return groups !== undefined && groups.length === 1 ? groups[0].id : "";
}

/** The people's groups, and the founders (the Founders tile): Allowance, Commission and Bonus. */
export const PEOPLE_EXTRA_KEYS: readonly BusinessExtraKey[] = ["allowance", "commission", "bonus"];

/** The extras a RESOURCE card offers: a bought space has its tax and charge, a bought vehicle its road tax, a person Allowance, Commission and Bonus. */
export function slotExtraKeys(groupId: string, status: string): readonly BusinessExtraKey[] {
    if ((BUSINESS_PEOPLE_GROUP_IDS as readonly string[]).includes(groupId)) {
        return PEOPLE_EXTRA_KEYS;
    }
    if (isSpaceOnlyGroup(groupId)) {
        return isCostingStatus(status) ? ["property-tax", "service-charge"] : [];
    }
    if (groupId === "company-vehicles" || groupId === "delivery-vehicles") {
        return isCostingStatus(status) ? ["road-tax"] : [];
    }
    return [];
}

export function supplierConnections(capability: BusinessCapabilityValue, partnerId: string): SupplierConnections {
    const rented = [
        ...Object.entries(capability.resources).flatMap(([, subsections]) => subsections.map(subsection => ({ groupId: subsection.id, slots: subsection.slots }))),
        ...BUSINESS_OFFERING_RESOURCE_GROUPS.flatMap(category => category.kinds.map(kind => ({
            groupId: kind.id,
            slots: capability.offering.resources.filter(slot => slot.category === category.id && slot.group === kind.id)
        })))
    ].flatMap(entry => entry.slots.filter(slot => slot.status === "rent" && slot.providerId === partnerId).map(() => entry.groupId));
    return {
        space: rented.some(groupId => isSpaceOnlyGroup(groupId)),
        workshop: rented.includes("workshop-storage"),
        vehicle: rented.some(groupId => groupId === "company-vehicles" || groupId === "delivery-vehicles")
    };
}

/** A landlord's or lessor's extras, by what it rents (change 3) and a producer's (change 4). */
const LANDLORD_EXTRAS: readonly BusinessExtraKey[] = ["deposit", "service-charge", "property-tax", "handling-pallet", "road-tax"];
const PRODUCER_EXTRAS: readonly BusinessExtraKey[] = ["minimum-order", "delivery-charge", "free-over", "import-duty", "clearance-handling", "sending-to-customers"];

/**
 * The extras a PARTNER or SUPPLIER card COSTS: a producer's minimum, delivery and duties; a landlord's or lessor's BY WHAT IT RENTS (owner's go 2027-01-02 17:40 UTC+2,
 * change 3; Questions 2 s3.1, behaviour 1): its Cost option, a Lease of a unit its Deposit, Service charge and property tax, Pallet storage its Handling per pallet, a
 * Vehicle lease its Road tax; with none chosen, what is connected to it (a rented space a lease, a rented vehicle a vehicle lease). Nothing rented, nothing counts.
 */
export function partnerExtraKeys(group: string, connections: SupplierConnections, costOption = "", extras: BusinessExtrasValue = {}): readonly BusinessExtraKey[] {
    if (group === "producers-wholesalers") {
        // (SENDING TO CUSTOMERS (M1, owner's go 2026-12-28 13:24 UTC+2): the maker's charge for each order it sends to your customers; the card shows it only where
        // an Offering it serves is sent by the maker (sendingShown), and it counts as a cost of each order.)
        return PRODUCER_EXTRAS;
    }
    if (group === "property-vehicles-facilities" || group === "landlords-leasing-warehouses") {
        const lease = costOption === "lease-unit" || (costOption === "" && connections.space);
        // (A Handling per pallet typed before the options, on a rented workshop's landlord, still counts: a saved figure is kept (behaviour 6).)
        const pallet = group === "landlords-leasing-warehouses" && (costOption === "pallet-storage" || (costOption === "" && connections.workshop && (extras["handling-pallet"] ?? "") !== ""));
        const vehicle = costOption === "vehicle-lease" || (costOption === "" && connections.vehicle);
        // (With an option chosen, a figure typed in another of its extras stays and counts until it is cleared (Questions 2 s3.1, behaviour 6).)
        const kept = (key: BusinessExtraKey) => costOption !== "" && (extras[key] ?? "") !== "";
        return LANDLORD_EXTRAS.filter(key => kept(key) || (lease && (key === "deposit" || key === "service-charge" || key === "property-tax"))
            || (pallet && key === "handling-pallet")
            || (vehicle && key === "road-tax"));
    }
    return [];
}

/**
 * WHETHER A MAKER'S CARD SHOWS SENDING TO CUSTOMERS (M1): where an Offering it serves is sent by the maker (Who sends it to your customers? The maker), or
 * where a figure is already typed there, so no counted cost is ever hidden. `makerSends` holds those Offerings' ids.
 */
export function sendingShown(partner: Pick<BusinessPartnerValue, "offeringIds" | "extras">, makerSends: ReadonlySet<string>): boolean {
    return (partner.extras["sending-to-customers"] ?? "") !== "" || partner.offeringIds.some(id => makerSends.has(id));
}

/**
 * WHETHER A PRODUCER'S CARD SHOWS MINIMUM ORDER (owner, 2027-01-01: "Too many extra options, try to tailor"; Questions 2 s3.1, hide an option an earlier answer
 * leaves with no reason): a minimum counts goods, so a price Per order has none ("Minimum order (orders)" means nothing); a figure already typed keeps it shown.
 */
export function minimumOrderShown(partner: Pick<BusinessPartnerValue, "cost" | "extras">): boolean {
    return (partner.extras["minimum-order"] ?? "") !== "" || !(partner.cost.frequency === "per-unit" && partner.cost.unit === "order");
}

/**
 * The extras a PARTNER or SUPPLIER card SHOWS (the fields), in the card's order. A landlord's or lessor's are what it costs (partnerExtraKeys). A PRODUCER'S IN THREE
 * TICKS (owner's go 2027-01-02 17:40 UTC+2, change 4; Questions 2 s3.1, behaviour 3): Minimum order; Delivery charge, and its Free over once a charge is typed;
 * Duties on import and Clearance & handling once Imported is ticked (the card draws that tick before them); Sending to customers where the maker sends (sendingShown).
 * A figure already typed keeps its field shown.
 */
export function partnerExtraFieldKeys(partner: Pick<BusinessPartnerValue, "group" | "costOption" | "extras" | "imported">, connections: SupplierConnections): readonly BusinessExtraKey[] {
    const typed = (key: BusinessExtraKey) => (partner.extras[key] ?? "") !== "";
    if (partner.group === "producers-wholesalers") {
        return PRODUCER_EXTRAS.filter(key => typed(key)
            || key === "minimum-order" || key === "delivery-charge" || key === "sending-to-customers"
            || (key === "free-over" && typed("delivery-charge"))
            || ((key === "import-duty" || key === "clearance-handling") && partner.imported === true));
    }
    if ((partner.group === "property-vehicles-facilities" || partner.group === "landlords-leasing-warehouses") && partner.costOption === ""
        && !connections.space && !connections.workshop && !connections.vehicle) {
        // (A landlord's card made by hand, with no option chosen and nothing yet connected, shows a lease's extras, as the card a rented space makes does.)
        return LANDLORD_EXTRAS.filter(key => typed(key) || key === "deposit" || key === "service-charge" || key === "property-tax");
    }
    return partnerExtraKeys(partner.group, connections, partner.costOption, partner.extras);
}

/** Whether a producer's card shows Imported ticked: ticked, or a duty or a clearance already typed. */
export const partnerImported = (partner: Pick<BusinessPartnerValue, "imported" | "extras">): boolean =>
    partner.imported === true || (partner.extras["import-duty"] ?? "") !== "" || (partner.extras["clearance-handling"] ?? "") !== "";

/**
 * A CARD MOVED TO ANOTHER GROUP (Questions 2 s3.1, behaviour 6, keep or clear on change): the answers the new group no longer asks are removed with the move, so no
 * field stays on the card that counts for nothing there (owner, 2027-01-02 19:49 UTC+2, a Platforms card still showing Paid). Paid and its Custom days only on
 * Producers & Wholesalers and Contractors & Advisers, Imported only on Producers & Wholesalers, Days to deliver only on the groups that ask it.
 */
export function partnerGroupChange(partner: Pick<BusinessPartnerValue, "paid" | "paidCustom" | "imported" | "leadDays">, group: string): Partial<BusinessPartnerValue> {
    return {
        group,
        ...(!PAID_TERMS_GROUPS.includes(group) && ((partner.paid ?? "") !== "" || (partner.paidCustom ?? "") !== "") ? { paid: "", paidCustom: "" } : {}),
        ...(group !== "producers-wholesalers" && partner.imported === true ? { imported: false } : {}),
        ...(!LEAD_TIME_GROUPS.includes(group) && partner.leadDays !== "" ? { leadDays: "" } : {})
    };
}

/**
 * THE SERVICES BUNDLED INTO AN ASSET (rule C2): a Technical Support supplier whose card is named by a Partners & Suppliers status row of an asset card
 * (a bought physical asset: the status Costs or Buy, in a purchase group) builds or installs that asset, so its price is added to the asset's value.
 * The link is the only data. Returns the asset's id by the supplier's id (the first asset that names it).
 */
export function serviceAssetLinks(capability: BusinessCapabilityValue): Record<string, string> {
    const technical = new Set([...capability.providers, ...capability.offering.providers].filter(partner => partner.group === "technical-support").map(partner => partner.id));
    const links: Record<string, string> = {};
    const assets = [
        ...Object.values(capability.resources).flatMap(subsections => subsections.flatMap(subsection => subsection.slots.map(slot => ({ slot, groupId: subsection.id })))),
        ...capability.offering.resources.map(slot => ({ slot, groupId: slot.group }))
    ];
    assets.forEach(({ slot, groupId }) => {
        if (!isCostingStatus(slot.status) || !isPurchaseGroup(groupId)) {
            return;
        }
        const named = (slot.extraStatuses ?? []).filter(row => row.status === "partners-suppliers").map(row => row.providerId);
        named.filter(id => id !== "" && technical.has(id) && !(id in links)).forEach(id => { links[id] = slot.id; });
    });
    return links;
}

/**
 * THE COST OF ONE UNIT OF AN ASSET WITH ITS LINKED SERVICES (cost model, section 4): the price of one unit plus the services bundled into it, shared by the
 * units the card buys. The capitalisation limit is tested on this, never on the invoice of a linked service: a machine of 20,000 and an installation of 1,500
 * are one asset of 21,500. Null while the card has no price.
 */
export function assetUnitCost(capability: BusinessCapabilityValue, slot: BusinessResourceSlotValue): number | null {
    const price = parseAmount(slot.cost.price);
    if (price === null) {
        return null;
    }
    const units = Math.max(1, parseAmount(slot.quantity) ?? 1);
    const services = servicesOfAsset(capability, slot.id).reduce((sum, partner) => sum + (parseAmount(partner.cost.price) ?? 0), 0);
    return Math.round((price + services / units) * 100) / 100;
}

/** The Technical Support suppliers bundled into one asset. */
export const servicesOfAsset = (capability: BusinessCapabilityValue, assetId: string): BusinessPartnerValue[] => {
    const links = serviceAssetLinks(capability);
    return [...capability.providers, ...capability.offering.providers].filter(partner => links[partner.id] === assetId);
};

/**
 * THE GENERATED INSURANCES CARD (rule G1): a premises, company vehicle, delivery vehicle, workshop, machine or event (Site Hire) card that is created gets
 * an Insurances card in Documents & Rights of its place, linked to it. Its End date is the renewal date, the insurer is added with the + status and the
 * cover limit and grade go in the Description. Made once, when the card first has a name; removing the Insurances card does not make it again.
 */
const INSURED_INFRASTRUCTURE_GROUPS = ["premises", "company-vehicles"];
const INSURED_OFFERING_GROUPS = ["site-hire", "workshop-storage", "production-machinery", "delivery-vehicles"];

export function withNewInsurances(previous: BusinessCapabilityValue, next: BusinessCapabilityValue): BusinessCapabilityValue {
    const named = (slot: BusinessResourceSlotValue) => slot.name.trim() !== "";
    const before = new Map([
        ...Object.values(previous.resources).flatMap(subsections => subsections.flatMap(subsection => subsection.slots)),
        ...previous.offering.resources
    ].map(slot => [slot.id, slot] as const));
    const fresh = (slot: BusinessResourceSlotValue) => slot.insuranceId === "" && slot.insuresId === "" && named(slot) && !(before.get(slot.id) && named(before.get(slot.id) as BusinessResourceSlotValue));
    const made: BusinessResourceSlotValue[] = [];
    const insurance = (slot: BusinessResourceSlotValue, offering: boolean): BusinessResourceSlotValue => {
        const card: BusinessResourceSlotValue = {
            ...createBusinessResourceSlot(),
            name: "Insurance for " + slot.name.trim(),
            status: "costs",
            insuresId: slot.id,
            startDate: slot.startDate || todayIsoDate(),
            cost: { ...createBusinessCost(), frequency: slot.group === "site-hire" ? "per-project" : "annually" },
            ...(offering ? { category: "documents", group: "insurances", offeringIds: [...slot.offeringIds], offeringShares: { ...slot.offeringShares } } : {})
        };
        made.push(card);
        return card;
    };
    let changed = false;
    const link = (slot: BusinessResourceSlotValue, offering: boolean, groupId: string): BusinessResourceSlotValue => {
        if (!(offering ? INSURED_OFFERING_GROUPS : INSURED_INFRASTRUCTURE_GROUPS).includes(groupId) || !fresh(slot)) {
            return slot;
        }
        changed = true;
        return { ...slot, insuranceId: insurance(slot, offering).id };
    };
    const resources = Object.fromEntries(Object.entries(next.resources).map(([category, subsections]) =>
        [category, subsections.map(subsection => ({ ...subsection, slots: subsection.slots.map(slot => link(slot, false, subsection.id)) }))]
    )) as BusinessCapabilityValue["resources"];
    const offeringResources = next.offering.resources.map(slot => link(slot, true, slot.group));
    if (!changed) {
        return next;
    }
    const infrastructureCards = made.filter(card => card.category === "");
    const documents = resources.documents ?? [];
    const withDocuments = infrastructureCards.length === 0
        ? resources
        : {
            ...resources,
            documents: documents.some(subsection => subsection.id === "insurances")
                ? documents.map(subsection => subsection.id === "insurances" ? { ...subsection, slots: [...subsection.slots, ...infrastructureCards] } : subsection)
                : [...documents, { id: "insurances", name: "", slots: infrastructureCards }]
        };
    return {
        ...next,
        resources: withDocuments,
        offering: { ...next.offering, resources: [...offeringResources, ...made.filter(card => card.category !== "")] }
    };
}

/**
 * WHAT MAY BE WRITTEN IN A CARD'S DESCRIPTION, by group (the card structure): the cover limit and grade of an insurance, the outcome of a certificate, the
 * organisation and terms of a partner, the contact and lead time of a supplier. "" for a group with no hint of its own.
 */
export function noteHint(groupId: string): string {
    switch (groupId) {
        case "insurances":
            return "The cover limit, the grade (mandatory, recommended, optional) and any other detail may be written here. The insurer is added with +, as a Business Services supplier.";
        case "certificates":
            return "The outcome (certificate, test report, permit) and any other detail may be written here. The issuing body or inspector is added with +, as a supplier.";
        case "alliances-networks":
        case "revenue-partners":
        case "accreditation-bodies":
            return "The organisation, the contact and the terms of the agreement may be written here.";
        case "goods-equipment":
        case "business-services":
        case "creative-it-services":
        case "property-vehicles-facilities":
        case "technical-support":
        case "producers-wholesalers":
        case "logistics-fulfilment":
        case "contractors-advisers":
        case "agencies-influencers":
        case "venues-organisers":
        case "landlords-leasing-warehouses":
        case "platforms-payments":
            return "The supplier, the contact, the terms and the lead time may be written here.";
        default:
            return "";
    }
}

/** Whether a partner or supplier card has a Qty before its price: a lessor of vehicles, and any card priced Per unit (per hour, per kg ...). */
export const partnerHasQuantity = (connections: SupplierConnections, cost: { frequency: string }) => connections.vehicle || cost.frequency === "per-unit";

/** Extras as saved: the known ones that hold a figure, the figure cleaned to its kind. */
function asBusinessExtras(value: unknown): BusinessExtrasValue {
    const source = asObject(value);
    const kept: BusinessExtrasValue = {};
    for (const key of Object.keys(BUSINESS_EXTRAS) as BusinessExtraKey[]) {
        const text = key in source ? (BUSINESS_EXTRAS[key].kind === "quantity" ? asText(source[key]).replace(/\D/g, "") : businessDecimalText(asText(source[key]))) : "";
        if (text.length > 0) {
            kept[key] = text;
        }
    }
    // (DUTIES ON IMPORT (change 4): a saved Customs duty and Other duties read as one percent, their sum, so the cost stays the same.)
    if (kept["import-duty"] === undefined) {
        const duties = ["customs-duty", "other-duties"].map(key => Number(businessDecimalText(asText(source[key]))) || 0);
        if (duties.some(value => value > 0)) {
            kept["import-duty"] = businessDecimalText(String(Math.round((duties[0] + duties[1]) * 100) / 100));
        }
    }
    return kept;
}

/** Digits and at most one ".": what a Quantity, Price or Salary holds. */
const BUSINESS_PLAIN_NUMBER = /^(\d+\.?\d*|\.\d+)$/;

/**
 * How many of a resource its price is for: the Quantity, when it is
 * a positive number other than 1. Null when it is empty or 1 -- the
 * price is then the price of the one -- and when it is 0 or not a
 * number at all, which count as 1 rather than as nothing.
 *
 * A per-unit or per-project price is never multiplied: its quantity
 * is not how many were bought -- unless it is a PURCHASE (an asset
 * group's card priced Per unit, see isPurchaseGroup): 3 laptops at
 * 1,000 are 3,000. (A partner or supplier card priced Per unit counts
 * as one too: 0.4 of an hour at 23.50 an hour is 9.40. Stock, a Qty
 * that is the opening stock, is not.)
 */
export function resourceUnitCount(quantity: string, frequency: string, purchase = false): number | null {
    if ((frequency === "per-unit" && !purchase) || frequency === "per-order" || frequency === "per-project" || frequency === "percent-revenue") {
        return null;
    }
    const text = quantity.trim();
    if (!BUSINESS_PLAIN_NUMBER.test(text)) {
        return null;
    }
    const count = Number(text);
    return count > 0 && count !== 1 ? count : null;
}

/** The units a Qty may count with decimals; any other unit takes whole numbers. */
const BUSINESS_DECIMAL_UNITS = ["hour", "metre", "litre", "kWh"] as const;

/** A unit that can be split -- an hour, a metre, a litre, a kWh -- so its counts take 2 decimals (owner, 2026-12-12); every other unit is counted whole. */
export function businessUnitIsMeasured(unit = ""): boolean {
    const named = unit.trim().toLowerCase();
    return BUSINESS_DECIMAL_UNITS.some(entry => entry.toLowerCase() === named);
}

/**
 * What a Qty box keeps of what was typed: whole digits, or digits and
 * one "." where the unit is an hour, a metre, a litre or kWh.
 */
export function businessQuantityText(text: string, unit = ""): string {
    return businessUnitIsMeasured(unit)
        ? businessDecimalText(text)
        : text.replace(/\D/g, "");
}

/**
 * A saved Price or Salary written before those boxes took only
 * numbers, as the plain number it meant: "£30" as "30", "1,200.50"
 * as "1200.50", "30 GBP" as "30".
 *
 * Only where the reading is not in doubt. A currency sign, a
 * three-letter code and spaces go; commas go only when they group
 * thousands. "12,5" could be twelve and a half or a typing slip, and
 * "30 a month" is more than a number, so both are kept as written
 * for the founder to correct. A plain number comes back as it was,
 * so reading a value twice changes nothing.
 */
/**
 * A founder's salary and Frequency, as saved -- or migrated from
 * before the one Frequency: then the salary was always a month's and
 * the hours alone had a period (`hoursPeriod`, a week or a month).
 * That period becomes the founder's, and a monthly salary is turned
 * into that period's (a week's: times 12 / 52), rounded to the cent
 * as every amount is kept -- so every figure calculated from it,
 * converted back to a month, is what it was to within that rounding
 * (at most half a cent a week: about 2 cents a month a founder).
 *
 * A salary kept with more than two decimals (the first version of this
 * migration kept them unrounded) is rounded to the cent, once.
 */
/** An amount to the cent, as plain text: "415.38", "1800". */
function centsText(amount: number): string {
    return String(Math.round(amount * 100) / 100);
}

function founderSalaryAndPeriod(founder: Record<string, unknown>): { salary: string; period: FounderPeriod } {
    const typed = businessAmountText(founder.salary);
    const salary = /\.\d{3,}$/.test(typed) && parseAmount(typed) !== null
        ? centsText(parseAmount(typed) ?? 0)
        : typed;
    if (founder.period !== undefined) {
        return { salary, period: asFounderPeriod(founder.period) };
    }
    const period: FounderPeriod = asHoursPeriod(founder.hoursPeriod);
    const monthly = parseAmount(salary);
    return period === "week" && monthly !== null
        ? { salary: centsText(monthly * 12 / 52), period }
        : { salary, period };
}

function businessAmountText(value: unknown): string {
    const text = asText(value).trim();
    if (text === "" || BUSINESS_PLAIN_NUMBER.test(text)) {
        return text;
    }
    const bare = text
        .replace(/\p{Sc}/gu, "")
        .replace(/^\s*[A-Za-z]{3}\s+|\s+[A-Za-z]{3}\s*$/g, "")
        .replace(/\s+/g, "");
    if (BUSINESS_PLAIN_NUMBER.test(bare)) {
        return bare;
    }
    if (/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(bare)) {
        return bare.replace(/,/g, "");
    }
    return text;
}

/** The statuses a row added with the "+" can have. */
export const BUSINESS_EXTRA_STATUS_IDS = ["partners-suppliers", "activity"] as const;

/** The id of the first Workspace card (the one every earlier answer has). */
const FIRST_WORKSPACE_ID = "workspace";

/** The built-in Resources category whose cards are Workspaces. */
export const WORKSPACE_GROUP_ID = "workspace";

/** The group of the Workspace category that holds the Workspace cards (the id of their subsection). */
export const PREMISES_GROUP_ID = "premises";

/**
 * The format of a Page 3 answer. Version 3 has the nine categories with their groups, Partners & Suppliers and the current statuses and frequencies;
 * an answer without it is read once into them (see asBusinessCapabilityValue) and written back with it.
 */
export const BUSINESS_CAPABILITY_FORMAT_VERSION = 3;

/**
 * Where the fixed kinds of the five earlier Infrastructure categories are filed now: [category, group]. A kind the user made ("Other") has no group
 * and goes to "No group" of its category, its name written into the description of its cards.
 */
const LEGACY_KIND_GROUP: Record<string, [string, string]> = {
    workspace: ["workspace", PREMISES_GROUP_ID],
    electricity: ["utilities", "premises-utilities"],
    internet: ["utilities", "premises-utilities"],
    heating: ["utilities", "premises-utilities"],
    cooling: ["utilities", "premises-utilities"],
    water: ["utilities", "premises-utilities"],
    furniture: ["workstation", "furniture-fittings"],
    electrical: ["workstation", "furniture-fittings"],
    supporting: ["workstation", "furniture-fittings"],
    computing: ["equipment", "devices-tools"],
    peripherals: ["equipment", "devices-tools"],
    specialised: ["equipment", "devices-tools"],
    software: ["digital", "software-web"],
    presence: ["digital", "software-web"],
    services: ["digital", "cloud-security"]
};

/** The activity categories an earlier answer had (the same four in both places), for the note an activity that has to leave its category carries. */
const LEGACY_ACTIVITY_CATEGORY_LABELS: Record<string, string> = {
    operational: "Operational",
    production: "Production",
    marketing: "Marketing",
    sales: "Sales & Customer"
};

/** What a Workspace card is called where cards are listed in the documents and the costs: "Workspace" for the first, "Workspace 2" and on for the others. */
export const workspaceCardName = (index: number) => index === 0 ? "Workspace" : "Workspace " + (index + 1);

/** The Workspace cards of an answer, in order: the resource cards of its Workspace category. */
export function workspacesOf(capability: { resources: Record<string, BusinessResourceSubsectionValue[]> }): BusinessWorkspaceValue[] {
    return (capability.resources[WORKSPACE_GROUP_ID] ?? []).flatMap(subsection => subsection.slots).map(slot => ({
        id: slot.id,
        name: slot.name,
        kind: slot.workspaceKind,
        kindOther: slot.workspaceKindOther,
        status: slot.status,
        cost: slot.cost,
        providerId: slot.providerId,
        deposit: slot.deposit
    }));
}

/** Whether an answer saved before there were Workspace cards held anything in its Workspace (an untouched one made no card then, and makes none now). */
function legacyWorkspaceSlots(source: Record<string, unknown>): BusinessResourceSlotValue[] {
    const list: unknown[] = Array.isArray(source.workspaces) ? source.workspaces : source.workspace !== undefined ? [source.workspace] : [];
    const seen = new Set<string>();
    return list.flatMap((entry, index) => {
        const workspace = asObject(entry);
        const kind = asText(workspace.kind);
        const cost = asBusinessCost(workspace.cost);
        const status = asText(workspace.status);
        const providerId = asText(workspace.providerId);
        const deposit = businessDecimalText(asText(workspace.deposit));
        if (!kind && !status && !cost.price && !providerId && !deposit) {
            return [];
        }
        let id = asText(workspace.id) || (index === 0 ? FIRST_WORKSPACE_ID : randomId("workspace"));
        const earlierStatus = status === "investigation" ? "Needs Investigation" : "";
        if (seen.has(id)) {
            id = randomId("workspace");
        }
        seen.add(id);
        const label = BUSINESS_WORKSPACE_KINDS.find(entry => entry.id === kind)?.label ?? "";
        const other = asText(workspace.kindOther).trim();
        return [{
            ...createBusinessResourceSlot(),
            id,
            // (Its name is its type's: it stays complete, and the totals are as they were.)
            name: kind === "other" && other ? other : label || workspaceCardName(index),
            description: withEarlier("", "status", earlierStatus),
            status: spaceStatusOf(status),
            cost: normalCostOf(cost, "infrastructure", PREMISES_GROUP_ID),
            providerId,
            workspaceKind: kind,
            workspaceKindOther: asText(workspace.kindOther),
            deposit
        }];
    });
}

/**
 * THE DATE DEFINES THE ORDER (then the number): every list of cards of the Infrastructure & Capability page -- a resource group's, an activity category's,
 * the partners' and suppliers' -- is kept in the order of the cards' Start dates, the earliest first; a card with the same date keeps its place, a card
 * with no date goes last. The founders keep the order the Legal Entity gives them.
 */
export function orderedByDate(value: BusinessCapabilityValue): BusinessCapabilityValue {
    const byDate = <T extends { startDate: string }>(cards: T[]): T[] => {
        const sorted = cards.map((card, at) => ({ card, at })).sort((a, b) => {
            const first = a.card.startDate || "9999-99-99";
            const second = b.card.startDate || "9999-99-99";
            return first < second ? -1 : first > second ? 1 : a.at - b.at;
        }).map(entry => entry.card);
        return sorted.every((card, at) => card === cards[at]) ? cards : sorted;
    };
    return {
        ...value,
        resources: Object.fromEntries(Object.entries(value.resources).map(([id, subsections]) => [id, subsections.map(subsection => ({ ...subsection, slots: byDate(subsection.slots) }))])),
        activities: value.activities.map(category => ({ ...category, activities: byDate(category.activities) })),
        professionals: byDate(value.professionals),
        providers: byDate(value.providers),
        offering: {
            ...value.offering,
            resources: byDate(value.offering.resources),
            activities: byDate(value.offering.activities),
            professionals: byDate(value.offering.professionals),
            providers: byDate(value.offering.providers)
        }
    };
}

function createBusinessCost(): BusinessCostValue {
    return { price: "", frequency: "", frequencyOther: "", unit: "", currency: "" };
}

function createBusinessFounder(): BusinessFounderValue {
    return { id: randomId("founder"), name: "", roles: [""], salary: "", period: "", startDate: "", extras: {} };
}

export function createBusinessResourceSlot(): BusinessResourceSlotValue {
    return {
        id: randomId("resource"),
        name: "",
        quantity: "1",
        hoursAvailable: "",
        description: "",
        status: "",
        cost: createBusinessCost(),
        providerId: "",
        offeringIds: [],
        workspaceKind: "",
        workspaceKindOther: "",
        deposit: "",
        category: "",
        group: "",
        // (A card begins today unless told otherwise.)
        startDate: todayIsoDate(),
        endDate: "",
        activityId: "",
        usefulLife: "",
        warranty: false,
        warrantyUntil: "",
        costOption: "",
        amortisationYears: "",
        extras: {},
        paymentPlan: emptyPaymentPlan(),
        offeringShares: {},
        extraStatuses: [],
        insuranceId: "",
        insuresId: ""
    };
}

export function createBusinessActivity(category = ""): BusinessActivityValue {
    return {
        id: randomId("activity"),
        category,
        name: "",
        description: "",
        performerIds: [],
        responsibleId: "",
        completed: false,
        offeringIds: [],
        type: "",
        madeBy: "",
        timing: "",
        frequency: "",
        startDate: todayIsoDate(),
        endDate: "",
        offeringShares: {},
        resources: [],
        performerPeople: {}
    };
}

export function createBusinessPartner(name = "", category = ""): BusinessPartnerValue {
    return {
        id: randomId("partner"),
        category,
        group: "",
        costOption: "",
        quantity: "",
        hoursAvailable: "",
        leadDays: "",
        extras: {},
        paymentPlan: emptyPaymentPlan(),
        offeringShares: {},
        madeBy: "",
        startDate: todayIsoDate(),
        endDate: "",
        name,
        description: "",
        responsibleId: "",
        cost: createBusinessCost(),
        offeringIds: []
    };
}

/**
 * What Partners opens with: nothing. (It used to be seeded with an Accountant, a Lawyer and an Insurance Professional; a saved answer keeps
 * whatever it holds, these included -- only a page with none stored stops getting them.)
 */
function seededProfessionals(): BusinessPartnerValue[] {
    return [];
}

function asBusinessCost(value: unknown): BusinessCostValue {

    const cost = asObject(value);

    /* Per order is Per unit now, with "order" as its unit; the price and the way it is counted are as they were. */
    const perOrder = asText(cost.frequency) === "per-order";

    return {
        price: businessAmountText(cost.price),
        frequency: perOrder ? "per-unit" : asText(cost.frequency),
        frequencyOther: asText(cost.frequencyOther),
        unit: asText(cost.unit) || (perOrder ? "order" : ""),
        // One currency, the organisation's (Research 15): a currency saved on a card before is no longer read, and the amount counts in it.
        currency: ""
    };

}

/**
 * A cost saved with the frequency "Other" (which is no longer offered): the frequency is cleared -- the card shows incomplete until one is chosen --
 * and what it was called is returned, to be written into the card's description rather than lost.
 */
function withoutOtherFrequency(cost: BusinessCostValue): { cost: BusinessCostValue; was: string } {
    if (cost.frequency !== "other") {
        return { cost, was: "" };
    }
    return { cost: { ...cost, frequency: "", frequencyOther: "" }, was: cost.frequencyOther.trim() || "Other" };
}

/** A description with what an earlier version of the page called the card, put in front of it so that nothing is lost. */
function withEarlier(description: string, what: string, was: string): string {
    return (was ? "Earlier " + what + ": " + was + ". " + description : description).trim();
}

/** The status a space (the Workspace form) has in the current statuses, from an earlier answer's. Needs Investigation and Needs Activity were none of its. */
function spaceStatusOf(status: string): string {
    return status === "provided" || status === "partners-providers" || status === "professional" ? "rent"
        : status === "costs" ? "buy"
        : (BUSINESS_WORKSPACE_STATUS_IDS as readonly string[]).includes(status) ? status : "";
}

/** The status any other card has in the current statuses, from an earlier answer's. */
function cardStatusOf(status: string): string {
    return status === "provided" || status === "professional" || status === "partners-providers" ? "partners-suppliers"
        : status === "rent" ? "partners-suppliers"
        : status === "buy" ? "costs"
        : status;
}

function asBusinessResourceSlot(
    entry: unknown,
    workspace = false,
    context: {
        /** The answer was saved before the nine categories (no format version 3): its statuses, frequencies and quantities are moved to the current ones. */
        legacy?: boolean;
        /** The group the card is filed in (an Infrastructure card's subsection, an Offering card's own). */
        groupId?: string;
        /** Its place: the group's frequency and unit are those of the place. */
        place?: "infrastructure" | "offering";
    } = {}
): BusinessResourceSlotValue {

    const slot = asObject(entry);

    /* Quantity took any text before it took only a number. What is
       not a plain number -- "3 tables, 6 shelving units", "6 lamps",
       "8 per workshop" -- is moved to the front of the description
       rather than lost, and the Quantity left empty. Even "6 lamps"
       keeps no 6: a Quantity that was not a number meant the price
       was the total, and a 6 here would multiply it. Once moved,
       the Quantity is "", so reading it again moves nothing. */
    const quantity = asText(slot.quantity).trim();
    const description = asText(slot.description);
    /* Digits and one "." are a number, or one being typed: "3." and
       "." are on their way to one and stay. */
    const moved = !/^\d*\.?\d*$/.test(quantity);

    const groupId = context.groupId ?? "";
    const rawStatus = asText(slot.status);

    /* An earlier answer's status, in the current ones (see the F1 mapping): Provided is Rent on a space and Partners & Suppliers elsewhere; Costs on a
       space is Buy; Needs Investigation belongs to the people cards, and on any other card it is cleared and said in the description. */
    let status = rawStatus;
    let earlierStatus = "";
    if (workspace) {
        status = context.legacy ? spaceStatusOf(rawStatus) : rawStatus;
        if (context.legacy && rawStatus === "investigation") {
            earlierStatus = "Needs Investigation";
        }
    } else if (context.legacy) {
        status = cardStatusOf(rawStatus);
    } else {
        // (Provided and Partners were one status already, before the nine categories.)
        status = rawStatus === "provided" || rawStatus === "professional" ? "partners-suppliers" : rawStatus;
    }
    // Needs Investigation is no longer a status, on any card: it is cleared and said in the description.
    if (status === "investigation") {
        status = "";
        earlierStatus = "Needs Investigation";
    }

    const read = asBusinessCost(slot.cost);
    const { cost: noOther, was: earlierFrequency } = withoutOtherFrequency(read);

    /* A purchase of an asset is priced Per unit: an earlier answer's One-time price in an asset group moves to it (Qty times the price, as before). */
    const cost = context.legacy && isPurchaseGroup(groupId) && isCostingStatus(status) && noOther.frequency === "one-time"
        ? { ...noOther, frequency: "per-unit", unit: noOther.unit || "unit" }
        : noOther;

    return {
        id: asText(slot.id) || randomId("resource"),
        name: asText(slot.name),
        quantity: moved ? "" : quantity,
        hoursAvailable: businessDecimalText(asText(slot.hoursAvailable)),
        // (A saved Weeks Off is left behind: Staff cards hold none since 2026-12-16, the law's paid leave being information only (Questions 19 s4.27).)
        ...(Array.isArray(slot.datesAway) && slot.datesAway.length ? { datesAway: asDatesAway(slot.datesAway) } : {}),
        ...(Array.isArray(slot.tasks) && slot.tasks.length ? { tasks: asTasks(slot.tasks) } : {}),
        ...(["yes", "no"].includes(asText(slot.family)) ? { family: asText(slot.family) as "yes" | "no" } : {}),
        description: withEarlier(withEarlier(moved
            ? ("Quantity: " + quantity.replace(/\.$/, "") + ". " + description).trim()
            : description, "frequency", earlierFrequency), "status", earlierStatus),
        status,
        cost: normalCostOf(withRateOverride(cost, slot.rateOverride), context.place ?? "infrastructure", groupId),
        providerId: asText(slot.providerId),
        offeringIds: offeringIdsOf(slot),
        workspaceKind: asText(slot.workspaceKind),
        workspaceKindOther: asText(slot.workspaceKindOther),
        deposit: businessDecimalText(asText(slot.deposit)),
        category: asText(slot.category),
        group: asText(slot.group),
        startDate: isoDateText(slot.startDate),
        endDate: isoDateText(slot.endDate),
        activityId: asText(slot.activityId),
        usefulLife: businessDecimalText(asText(slot.usefulLife)),
        warranty: slot.warranty === true,
        warrantyUntil: isoDateText(slot.warrantyUntil),
        costOption: validCostOption(context.place ?? "infrastructure", groupId, asText(slot.costOption)),
        amortisationYears: asText(slot.amortisationYears).replace(/\D/g, "").slice(0, 3),
        extras: asBusinessExtras(slot.extras),
        paymentPlan: asPaymentPlan(slot.paymentPlan),
        offeringShares: asOfferingShares(slot.offeringShares, offeringIdsOf(slot)),
        extraStatuses: (Array.isArray(slot.extraStatuses) ? slot.extraStatuses : []).map(entry => {
            const row = asObject(entry);
            return {
                id: asText(row.id) || randomId("status"),
                status: (BUSINESS_EXTRA_STATUS_IDS as readonly string[]).includes(asText(row.status)) ? asText(row.status) : "",
                providerId: asText(row.providerId),
                activityId: asText(row.activityId)
            };
        }),
        insuranceId: asText(slot.insuranceId),
        insuresId: asText(slot.insuresId),
        // (How the machine works (production.ts, asMachine): a machine's or a device's card only, kept once one of its fields is answered.)
        ...(() => {
            const machine = MACHINE_GROUPS.includes(asText(slot.group) || groupId) ? asMachine(slot.machine) : undefined;
            return machine ? { machine } : {};
        })(),
        // (A space's floor, m²: a Workspace's or a Workshop & Storage card's only, kept once typed (production.ts, FLOOR_GROUPS).)
        ...(FLOOR_GROUPS.includes(asText(slot.group) || groupId) && asText(slot.floorArea).trim() ? { floorArea: asText(slot.floorArea).trim() } : {})
    };

}

/** A list of unknowns: what is not a list reads as none. */
function asArrayOf(value: unknown): unknown[] {
    return Array.isArray(value) ? value : [];
}

/** A list now; one Offering before, which is kept as the list's first. */
function offeringIdsOf(entry: Record<string, unknown>): string[] {
    const list = Array.isArray(entry.offeringIds)
        ? entry.offeringIds.map(asText)
        : [asText(entry.offeringId)];
    return [...new Set(list.filter(id => id.length > 0))];
}

/**
 * An activity's Routine or One-off, Frequency and dates as saved. A card saved before Routine and One-off is a one-off when it has an End date, else a monthly
 * routine (its hours were a month); a routine has no End date, and a one-off without one ends the day it starts.
 */
/** Whether a one-off's End date has passed (today is not past). */
function oneOffEnded(endDate: string): boolean {
    return endDate !== "" && endDate < todayIsoDate();
}

/** A routine's Ends as saved: the Opening Date or On a date, with its End date; a routine saved with the old Completed tick, On a date (its Ended on). */
function routineEndsOn(activity: Record<string, unknown>): "opening" | "date" | undefined {
    if (activityTimingOf(activity).timing !== "routine" || !isoDateText(activity.endDate)) {
        return undefined;
    }
    return activity.endsOn === "opening" || activity.endsOn === "date" ? activity.endsOn : activity.completed === true ? "date" : undefined;
}

function activityTimingOf(activity: Record<string, unknown>): Pick<BusinessActivityValue, "timing" | "frequency" | "startDate" | "endDate"> {
    const startDate = isoDateText(activity.startDate);
    const endDate = isoDateText(activity.endDate);
    const saved = asText(activity.timing);
    const timing: ActivityTiming = activity.timing === undefined ? (endDate ? "one-off" : "routine") : saved === "routine" || saved === "one-off" ? saved : "";
    const frequency = asText(activity.frequency);
    return {
        timing,
        frequency: timing !== "routine" ? "" : activity.timing === undefined ? "monthly" : ACTIVITY_FREQUENCIES.some(entry => entry.id === frequency) ? frequency : "",
        startDate,
        // (A routine's End date is the day it ends (Ends: Opening Date or On a date) or Ended on (Completed), else none.)
        endDate: timing === "routine" ? (activity.completed === true || activity.endsOn === "opening" || activity.endsOn === "date" ? endDate : "") : timing === "one-off" ? endDate || startDate : endDate
    };
}

function asBusinessActivity(entry: unknown, fallbackCategory = ""): BusinessActivityValue {

    const activity = asObject(entry);

    return {
        id: asText(activity.id) || randomId("activity"),
        category: asText(activity.category) || fallbackCategory,
        name: asText(activity.name),
        description: asText(activity.description),
        /* A list now; one id before. The one chosen is kept. An
           empty entry is a picker added and not yet chosen, and
           stays while it is on screen. */
        performerIds: Array.isArray(activity.performerIds)
            ? activity.performerIds.map(asText)
            : [asText(activity.performerId)].filter(id => id.length > 0),
        responsibleId: asText(activity.responsibleId),
        ...(activity.responsibleOff === true ? { responsibleOff: true } : {}),
        // (An activity is Completed once its End date has passed (owner, 2026-12-18 10:37 UTC+2: "activity cards with End date, do not need to have completed
        // field. After the end date, that card moves to the completed tile"): a one-off's, and a routine's that Ends on the Opening Date or On a date (owner,
        // 2026-12-28 12:01 UTC+2: "At the activity cards there is Ends (date) and Completed. Better to merge them"). A routine saved with the old Completed tick
        // stays Completed, and Ends On a date (its Ended on) once its End date is changed.)
        completed: activityTimingOf(activity).timing === "one-off" ? oneOffEnded(activityTimingOf(activity).endDate)
            : activity.completed === true && activity.endsOn === undefined ? true
            : routineEndsOn(activity) !== undefined && oneOffEnded(activityTimingOf(activity).endDate),
        offeringIds: offeringIdsOf(activity),
        type: BUSINESS_PREOPERATIONAL_TYPES.some(entry => entry.id === asText(activity.type)) ? asText(activity.type) : "",
        madeBy: asText(activity.madeBy),
        ...activityTimingOf(activity),
        // (A routine's Starts: the Plan Start or the Opening Date; absent is On a date.)
        // (Starts: Before Opening Date or the Opening Date on a routine, Before Opening Date on a one-off; absent is On a date.)
        ...(activityTimingOf(activity).timing === "routine" && (activity.startsOn === "before" || activity.startsOn === "opening") ? { startsOn: activity.startsOn }
            : activityTimingOf(activity).timing === "one-off" && activity.startsOn === "before" ? { startsOn: "before" as const } : {}),
        // (A routine's Ends: the Opening Date or On a date, with its End date; absent is Ongoing.)
        ...(routineEndsOn(activity) ? { endsOn: routineEndsOn(activity) } : {}),
        offeringShares: asOfferingShares(activity.offeringShares, offeringIdsOf(activity)),
        resources: (Array.isArray(activity.resources) ? activity.resources : [])
            // (Units are whole numbers. A row still waiting for its resource is kept: its id is "".)
            .map(entry => ({ id: asText(asObject(entry).id), units: asText(asObject(entry).units).replace(/\D/g, "").slice(0, 6) }))
            .filter((entry, at, all) => entry.id === "" || all.findIndex(other => other.id === entry.id) === at),
        performerPeople: Object.fromEntries(Object.entries(asObject(activity.performerPeople))
            .map(([id, people]) => [id, asText(people).replace(/\D/g, "").slice(0, 4)])
            .filter(([, people]) => people !== "")),
        // (The hours it takes, by person (T1): kept as typed, a number only; the key is left out when none is given.)
        ...(() => {
            const hours = Object.fromEntries(Object.entries(asObject(activity.hours))
                .map(([id, text]) => [id, asText(text).trim()])
                .filter(([, text]) => /^\d*\.?\d+$|^\d+\.?$/.test(text)));
            return Object.keys(hours).length > 0 ? { hours } : {};
        })(),
        // (When it starts, by person (T9): a time of day only; the key is left out when none is given.)
        ...(() => {
            const startTimes = timesByPerson(activity.startTimes);
            return Object.keys(startTimes).length > 0 ? { startTimes } : {};
        })(),
        // (Where its hours go, by person (T8): kept only once placed.)
        ...(() => {
            const placements = asPlacements(activity.placements);
            return placements ? { placements } : {};
        })(),
        // (The channel work it stands for (the channels plan, Part B): kept only when it names one.)
        ...(/^A\d{1,2}$/.test(asText(activity.channelActivity)) ? { channelActivity: asText(activity.channelActivity) } : {}),
        // (The Offering work it stands for (the Offering-made cards plan): kept only when it names a card and an Offering.)
        ...(/^[a-z]+:.+$/.test(asText(activity.offeringActivity)) ? { offeringActivity: asText(activity.offeringActivity) } : {}),
        // (Its Production section (production.ts): kept only on a Production activity while its tick is on.)
        ...(() => {
            const production = asProduction(activity.production);
            return production && (asText(activity.category) || fallbackCategory) === "production" ? { production } : {};
        })()
    };

}

/** "HH:MM" times by person id, as saved; a row that is not a time of day is left out. */
function timesByPerson(value: unknown): Record<string, string> {
    return Object.fromEntries(Object.entries(asObject(value))
        .map(([id, text]) => [id, asText(text)])
        .filter(([, text]) => /^([01]\d|2[0-3]):[0-5]\d$/.test(text)));
}

function asBusinessPartner(
    entry: unknown,
    fallbackCategory: string,
    context: {
        legacy?: boolean;
        scope?: "infrastructure" | "offering";
        /** The names of the categories the user made, by id (an earlier answer's). */
        categoryNames?: ReadonlyMap<string, string>;
    } = {}
): BusinessPartnerValue {

    const partner = asObject(entry);

    const scope = context.scope ?? "infrastructure";
    const rawCategory = asText(partner.category) || fallbackCategory;
    const description = asText(partner.description);

    let category = rawCategory;
    let group = asText(partner.group);
    let earlierCategory = "";

    if (context.legacy) {
        /* Partners and Suppliers are both Suppliers now (see the F1 mapping): the old Partners in the group that holds advisers and services, the
           old Providers and the categories the user made with no group yet -- the name of such a category goes into the description. */
        if (rawCategory === "partners") {
            category = "suppliers";
            group = LEGACY_PARTNER_GROUP[scope];
        } else if (rawCategory === "providers") {
            category = "suppliers";
            group = "";
        } else if (rawCategory !== UNASSIGNED_CATEGORY) {
            category = "suppliers";
            group = "";
            earlierCategory = context.categoryNames?.get(rawCategory)?.trim() ?? "";
        }
    }

    // (Providers is Suppliers: a list's default category from before the types were Partners and Suppliers.)
    if (category === "providers") {
        category = "suppliers";
    }

    /* A group is one of the type's in this place. */
    if (!(PARTNER_CATEGORIES as readonly { id: string }[]).some(entry => entry.id === category)) {
        group = "";
    } else if (!BUSINESS_PARTNER_GROUPS[scope][category as "partners" | "suppliers"].some(entry => entry.id === group)) {
        group = "";
    }

    const read = asBusinessCost(partner.cost);
    const { cost, was: earlierFrequency } = withoutOtherFrequency(read);

    return {
        id: asText(partner.id) || randomId("partner"),
        category,
        group,
        costOption: validCostOption(scope, group, asText(partner.costOption)),
        quantity: businessDecimalText(asText(partner.quantity)),
        hoursAvailable: businessDecimalText(asText(partner.hoursAvailable)),
        // (Days to deliver, typed in whole days since 2027-01-02; a card saved in weeks is read as its days.)
        leadDays: asText(partner.leadDays) !== "" ? businessDecimalText(asText(partner.leadDays)) : weeksTextAsDays(asText(partner.leadWeeks)),
        ...(PAID_TERMS.some(term => term.id !== "" && term.id === asText(partner.paid)) ? { paid: asText(partner.paid) } : {}),
        ...(partner.imported === true ? { imported: true } : {}),
        ...(asText(partner.paid) === "custom" && asText(partner.paidCustom).replace(/\D/g, "") !== "" ? { paidCustom: asText(partner.paidCustom).replace(/\D/g, "") } : {}),
        extras: asBusinessExtras(partner.extras),
        paymentPlan: asPaymentPlan(partner.paymentPlan),
        offeringShares: asOfferingShares(partner.offeringShares, offeringIdsOf(partner)),
        madeBy: asText(partner.madeBy),
        startDate: isoDateText(partner.startDate),
        endDate: isoDateText(partner.endDate),
        name: asText(partner.name),
        description: withEarlier(withEarlier(description, "frequency", earlierFrequency), "category", earlierCategory),
        responsibleId: asText(partner.responsibleId),
        ...(partner.responsibleOff === true ? { responsibleOff: true } : {}),
        // (An option that sets its unit or its driver holds the price in them: a saved card reads that way (change 5, costWithOption).)
        cost: costWithOption(normalCostOf(withRateOverride(cost, partner.rateOverride), scope, group), scope, group, validCostOption(scope, group, asText(partner.costOption))),
        offeringIds: offeringIdsOf(partner)
    };

}

function asBusinessPartnerList(
    value: unknown,
    fallbackCategory: string,
    context: Parameters<typeof asBusinessPartner>[2] = {}
): BusinessPartnerValue[] {
    return (Array.isArray(value) ? value : []).map(entry => asBusinessPartner(entry, fallbackCategory, context));
}

function asBusinessCategoryList(value: unknown): BusinessCategoryValue[] {
    return (Array.isArray(value) ? value : []).map(entry => {
        const category = asObject(entry);
        return { id: asText(category.id) || randomId("category"), name: asText(category.name) };
    });
}

/**
 * The stored answer in the shape the editor expects.
 *
 * Nothing is invented for an empty page except the three seeded
 * professionals, which the specification asks for by name -- and
 * those are seeded ONCE, by the editor when it first writes, not
 * here. A reader that supplied them would put them back every time
 * a founder deleted one.
 */
export function asBusinessCapabilityValue(value: unknown): BusinessCapabilityValue {

    const source = asObject(value);

    /* An answer saved before the nine categories has no format version: its cards are moved ONCE to the current categories, groups, statuses and
       frequencies (the mapping agreed as F1), and the value is written back carrying the version. A card that fits nowhere is put in "No category" /
       "No group" with what it was written into its description. */
    const legacy = !(typeof source.formatVersion === "number" && source.formatVersion >= BUSINESS_CAPABILITY_FORMAT_VERSION);

    const resources: Record<string, BusinessResourceSubsectionValue[]> = {};

    for (const [category, entries] of Object.entries(asObject(source.resources))) {

        const merged = new Map<string, BusinessResourceSubsectionValue>();

        for (const entry of Array.isArray(entries) ? entries : []) {

            const subsection = asObject(entry);
            const rawId = asText(subsection.id);

            if (rawId.length === 0) {
                continue;
            }

            const target = legacy ? LEGACY_KIND_GROUP[rawId] : undefined;
            const kept = target !== undefined && target[0] === category ? target[1] : "";
            const fixed = BUSINESS_RESOURCE_GROUPS.find(entry => entry.id === category)?.kinds.some(kind => kind.id === rawId) ?? false;
            // A kind the user made, or one no longer there: its cards are in the category's "No group" -- or, where the category has just the one group, in it.
            const made = legacy && kept === "" && !fixed && rawId !== UNASSIGNED_CATEGORY;
            const only = soleGroupOf(BUSINESS_RESOURCE_GROUPS.find(entry => entry.id === category)?.kinds);
            const id = kept ? kept : made || rawId === UNASSIGNED_CATEGORY ? only || UNASSIGNED_CATEGORY : rawId;
            const named = asText(subsection.name).trim();

            const slots = (Array.isArray(subsection.slots) ? subsection.slots : [])
                .map(slot => asBusinessResourceSlot(slot, category === WORKSPACE_GROUP_ID, { legacy, groupId: id, place: "infrastructure" }))
                .map(slot => made ? { ...slot, description: withEarlier(slot.description, "group", named || "Other") } : slot);

            const into = merged.get(id);
            if (into) {
                into.slots.push(...slots);
            } else if (!made || slots.length > 0) {
                merged.set(id, { id, name: made ? "" : asText(subsection.name), slots });
            }

        }

        resources[category] = [...merged.values()];

    }

    // An answer saved before the Workspace was a Resources category: its Workspace(s) become cards of it, ids kept.
    if (!resources[WORKSPACE_GROUP_ID] || resources[WORKSPACE_GROUP_ID].every(subsection => subsection.slots.length === 0)) {
        const legacyWorkspace = legacyWorkspaceSlots(source);
        if (legacyWorkspace.length > 0) {
            resources[WORKSPACE_GROUP_ID] = [{ id: PREMISES_GROUP_ID, name: "", slots: legacyWorkspace }];
        }
    }

    // The activity an earlier answer's status MADE (it named the card in its `sourceId`) is now the one the card chooses: the same activity, an ordinary one.
    const madeBy = new Map<string, string>();
    const noteMade = (entry: unknown) => {
        const made = asObject(entry);
        const from = asText(made.sourceId);
        if (from && asText(made.id) && !madeBy.has(from)) {
            madeBy.set(from, asText(made.id));
        }
    };
    (Array.isArray(source.activities) ? source.activities : []).forEach(container => asArrayOf(asObject(container).activities).forEach(noteMade));
    asArrayOf(asObject(source.offering).activities).forEach(noteMade);
    const choosing = <T extends { id: string; status: string; activityId: string }>(slot: T): T =>
        slot.status === "activity" && slot.activityId === "" && madeBy.has(slot.id) ? { ...slot, activityId: madeBy.get(slot.id) ?? "" } : slot;
    for (const [category, subsections] of Object.entries(resources)) {
        resources[category] = subsections.map(subsection => ({ ...subsection, slots: subsection.slots.map(choosing) }));
    }

    // The categories the user made (an earlier answer's) by id: their names, for the note a card carries when its category goes.
    const userActivityNames = new Map<string, string>();
    for (const entry of asBusinessCategoryList(source.activityCategories)) {
        userActivityNames.set(entry.id, entry.name);
    }

    const rawContainers: BusinessActivityCategoryValue[] = (Array.isArray(source.activities) ? source.activities : [])
        .map(entry => {
            const category = asObject(entry);
            const id = asText(category.id);
            if (id.length > 0 && asText(category.name).trim()) {
                userActivityNames.set(id, asText(category.name));
            }
            return {
                id,
                name: asText(category.name),
                activities: (Array.isArray(category.activities) ? category.activities : []).map(activity => ({ ...asBusinessActivity(activity, id), category: id }))
            };
        })
        .filter(category => category.id.length > 0);

    /** The category an earlier answer's activity is filed under now in this place, and the note it carries when that is "No category". */
    const activityFiledUnder = (scope: "infrastructure" | "offering", id: string): { category: string; earlier: string } => {
        if (id === UNASSIGNED_CATEGORY || BUSINESS_ACTIVITY_GROUPS[scope].some(group => group.id === id)) {
            return { category: id, earlier: "" };
        }
        return { category: UNASSIGNED_CATEGORY, earlier: userActivityNames.get(id)?.trim() || LEGACY_ACTIVITY_CATEGORY_LABELS[id] || id };
    };

    let activityContainers = rawContainers;
    if (legacy) {
        // Infrastructure has two groups now (Pre-Operational and Operational): the other categories' activities are in "No category".
        const regrouped = new Map<string, BusinessActivityCategoryValue>();
        for (const container of rawContainers) {
            for (const activity of container.activities) {
                const filed = activityFiledUnder("infrastructure", container.id);
                const into = regrouped.get(filed.category) ?? { id: filed.category, name: "", activities: [] };
                into.activities.push({ ...activity, category: filed.category, description: withEarlier(activity.description, "category", filed.earlier) });
                regrouped.set(filed.category, into);
            }
        }
        activityContainers = [...regrouped.values()];
    }

    // The categories the user made: the stored list, then any named category an old answer kept only as the container of its activities.
    const activityCategories: BusinessCategoryValue[] = legacy ? [] : asBusinessCategoryList(source.activityCategories);
    if (!legacy) {
        for (const container of activityContainers) {
            if (!BUSINESS_ACTIVITY_CATEGORIES.some(entry => entry.id === container.id) && container.name.trim() && !activityCategories.some(entry => entry.id === container.id)) {
                activityCategories.push({ id: container.id, name: container.name });
            }
        }
    }

    const partnerCategoryNames = new Map<string, string>(asBusinessCategoryList(source.partnerCategories).map(entry => [entry.id, entry.name]));
    const partnerContext = (scope: "infrastructure" | "offering") => ({ legacy, scope, categoryNames: partnerCategoryNames });

    const offering = asObject(source.offering);

    const offeringResource = (entry: unknown): BusinessResourceSlotValue => {
        const read = asBusinessResourceSlot(entry, false, { legacy, groupId: asText(asObject(entry).group), place: "offering" });
        const category = BUSINESS_OFFERING_RESOURCE_GROUPS.some(group => group.id === read.category) ? read.category : "";
        const groups = offeringGroupsOf(category);
        return { ...read, category, group: groups.some(group => group.id === read.group) ? read.group : soleGroupOf(groups) };
    };

    return withFilledProduction(withDeliveryShares(withTasksAsActivities(withDepositsOnLandlords({

        formatVersion: BUSINESS_CAPABILITY_FORMAT_VERSION,

        /* One founder card from the start, like Page 1's one
           Segment and Page 2's one channel: an organisation has at
           least one founder, every Responsibility on this page
           names one, and a section showing nothing but an Add
           button reads as missing rather than as empty.

           Its id is fixed rather than drawn, for the reason
           seededProfessionals gives: this runs while the page is
           being drawn. */
        founders: source.founders === undefined
            ? [{ ...createBusinessFounder(), id: "founder-1" }]
            : (Array.isArray(source.founders) ? source.founders : [])
            .map(entry => {

                const founder = asObject(entry);

                return {
                    id: asText(founder.id) || randomId("founder"),
                    name: asText(founder.name),
                    /* A list now; one line of text before. What
                       was typed into the single box is kept, as
                       the first role, rather than dropped. */
                    roles: typeof founder.roles === "string"
                        ? [founder.roles]
                        : businessNeedList(founder.roles, 1),
                    ...founderSalaryAndPeriod(founder),
                    // (A saved Working Hours, Weeks Off, Delivery Hours or the older percent is dropped: a founder's month is the hours their work takes;
                    // Questions 19 s4.19.)
                    ...(Array.isArray(founder.datesAway) && founder.datesAway.length ? { datesAway: asDatesAway(founder.datesAway) } : {}),
                    ...(Array.isArray(founder.tasks) && founder.tasks.length ? { tasks: asTasks(founder.tasks) } : {}),
                    startDate: isoDateText(founder.startDate),
                    extras: asBusinessExtras(founder.extras)
                };

            }),

        resources,

        // (An Infrastructure activity's category IS the one it is filed in.)
        activities: activityContainers,

        activityCategories,

        professionals: source.professionals === undefined
            ? seededProfessionals()
            : asBusinessPartnerList(source.professionals, "partners", partnerContext("infrastructure")),

        providers: asBusinessPartnerList(source.providers, "providers", partnerContext("infrastructure")),

        partnerCategories: legacy ? [] : asBusinessCategoryList(source.partnerCategories),

        offering: {
            resources: (Array.isArray(offering.resources) ? offering.resources : []).map(offeringResource).map(choosing),
            // (An Offering activity carries its category: the one it was saved with, else Production.)
            activities: (Array.isArray(offering.activities) ? offering.activities : [])
                .map(entry => {
                    const read = asBusinessActivity(entry, DERIVED_ACTIVITY_CATEGORY.offering);
                    const known = read.category === UNASSIGNED_CATEGORY
                        || activityGroupsOf("offering").some(category => category.id === read.category)
                        || (legacy && read.category in LEGACY_ACTIVITY_CATEGORY_LABELS)
                        || activityCategories.some(category => category.id === read.category);
                    const category = known ? read.category : DERIVED_ACTIVITY_CATEGORY.offering;
                    const filed = legacy ? activityFiledUnder("offering", category) : { category, earlier: "" };
                    return { ...read, category: filed.category, description: withEarlier(read.description, "category", filed.earlier) };
                }),
            professionals: asBusinessPartnerList(offering.professionals, "partners", partnerContext("offering")),
            providers: asBusinessPartnerList(offering.providers, "providers", partnerContext("offering"))
        },

        delivery: asDeliveryMap(source.delivery),

        // (The Taskbook's Opening Hours and Usual Starts, T6 and T9: kept only once set.)
        ...(source.openingHours !== undefined && source.openingHours !== null ? { openingHours: asOpeningHours(source.openingHours) } : {}),
        ...(Object.keys(timesByPerson(source.usualStarts)).length > 0 ? { usualStarts: timesByPerson(source.usualStarts) } : {}),
        ...(source.breaks !== undefined && source.breaks !== null ? { breaks: asBreaks(source.breaks) } : {}),
        ...(asSessionPlacements(source.sessions) ? { sessions: asSessionPlacements(source.sessions) } : {}),
        ...(asTaskbookChanges(source.taskbookChanges) ? { taskbookChanges: asTaskbookChanges(source.taskbookChanges) } : {}),

        // (LC1: kept only once saved, so the Legal Entity's Gaps and Cover are read in until then: skillsOf.)
        ...(Array.isArray(source.skillsNeeded) ? { skillsNeeded: [...new Set(source.skillsNeeded.map(asText).filter(Boolean))] } : {}),
        ...(Array.isArray(source.skillsOther) ? { skillsOther: source.skillsOther.map(asText) } : {}),
        ...(typeof source.skillsNotes === "string" ? { skillsNotes: source.skillsNotes } : {}),
        // (The channel activities made so far (the channels plan, Part B): kept only once one is made.)
        ...(Array.isArray(source.channelActivitiesMade) && source.channelActivitiesMade.length > 0 ? { channelActivitiesMade: [...new Set(source.channelActivitiesMade.map(asText).filter(Boolean))] } : {}),
        ...(Array.isArray(source.offeringActivitiesMade) && source.offeringActivitiesMade.length > 0 ? { offeringActivitiesMade: [...new Set(source.offeringActivitiesMade.map(asText).filter(Boolean))] } : {})

    }))));

}

/**
 * PRODUCTION FILLS THE OPENING HOURS (productionFill.ts; owner, 2026-12-28 23:01 UTC+2; Questions 19 s4.22): each weekly Make the products card's Hrs and
 * Taskbook rows are worked out from the opening hours its founders and staff have left once the break and their other work are taken out.
 */
function withFilledProduction(value: BusinessCapabilityValue): BusinessCapabilityValue {
    if (!value.offering.activities.some(fillsOpening)) {
        return value;
    }
    const staff = [...value.offering.resources.filter(slot => slot.category === "hr"), ...(value.resources["hr"] ?? []).flatMap(subsection => subsection.slots)];
    const staffIds = new Set(staff.map(slot => slot.id));
    const people = new Set([...value.founders.map(founder => founder.id), ...staffIds]);
    const all = [...value.activities.flatMap(category => category.activities), ...value.offering.activities];
    return { ...value, offering: { ...value.offering, activities: withProductionFill(value.offering.activities, all, value.openingHours, value.breaks, people, staffIds) } };
}

/**
 * TASKS BECOME ONE-OFF ACTIVITY CARDS (the organisation planner, section 9; owner, 2026-12-19 12:46 UTC+2: "the Taskbook only arranges the hrs of existing
 * cards, not creating its own; only Leave is an exception"): each task saved on a founder's or a staff card becomes a One-off activity of the Operational group,
 * its name, its Due day as Start and End, its person in the Team (no Hrs), Completed where it was Done; the task leaves the person's card. Its id is kept
 * ("activity-" + the task's), so a value read twice makes it once.
 */
function withTasksAsActivities(value: BusinessCapabilityValue): BusinessCapabilityValue {
    const people = [...value.founders, ...Object.values(value.resources).flat().flatMap(subsection => subsection.slots), ...value.offering.resources];
    const tasks = people.flatMap(person => (person.tasks ?? []).map(task => ({ task, person: person.id })));
    if (tasks.length === 0) {
        return value;
    }
    const have = new Set([...value.activities.flatMap(category => category.activities), ...value.offering.activities].map(activity => activity.id));
    const made = tasks.filter(({ task }) => !have.has("activity-" + task.id)).map(({ task, person }): BusinessActivityValue => ({
        ...createBusinessActivity("operational"),
        id: "activity-" + task.id,
        name: task.name.trim(),
        performerIds: [person],
        responsibleId: person,
        timing: "one-off",
        startDate: task.due,
        endDate: task.due,
        completed: task.done,
        hours: {}
    }));
    const drop = <T extends { tasks?: unknown }>(entry: T): T => {
        if (!("tasks" in entry)) {
            return entry;
        }
        const { tasks: _tasks, ...rest } = entry;
        return rest as T;
    };
    const into = value.activities.some(category => category.id === "operational")
        ? value.activities.map(category => category.id === "operational" ? { ...category, activities: [...category.activities, ...made] } : category)
        : [...value.activities, { id: "operational", name: "", activities: made }];
    return {
        ...value,
        founders: value.founders.map(drop),
        resources: Object.fromEntries(Object.entries(value.resources).map(([group, subsections]) => [group, subsections.map(subsection => ({ ...subsection, slots: subsection.slots.map(drop) }))])),
        offering: { ...value.offering, resources: value.offering.resources.map(drop) },
        activities: into
    };
}

/**
 * A Deposit is the landlord's extra (it sits on the supplier card that holds the rent). The deposit an earlier answer kept on a rented Premises card moves to
 * its supplier, unless the supplier already has one; one on a card with no supplier stays where it was.
 */
function withDepositsOnLandlords(value: BusinessCapabilityValue): BusinessCapabilityValue {
    const spaces = Object.values(value.resources).flat().flatMap(subsection => subsection.slots).filter(slot => slot.deposit !== "" && slot.status === "rent" && slot.providerId !== "");
    if (spaces.length === 0) {
        return value;
    }
    const lists = [value.providers, value.professionals, value.offering.providers, value.offering.professionals].flat();
    const movable = spaces.filter(slot => lists.some(partner => partner.id === slot.providerId));
    if (movable.length === 0) {
        return value;
    }
    const given = new Map<string, string>();
    const moved = new Set<string>();
    for (const slot of movable) {
        const partner = lists.find(entry => entry.id === slot.providerId);
        if (partner && (partner.extras.deposit ?? "") === "" && !given.has(partner.id)) {
            given.set(partner.id, slot.deposit);
            moved.add(slot.id);
        }
    }
    const give = (partner: BusinessPartnerValue): BusinessPartnerValue => given.has(partner.id) ? { ...partner, extras: { ...partner.extras, deposit: given.get(partner.id) } } : partner;
    return {
        ...value,
        resources: Object.fromEntries(Object.entries(value.resources).map(([category, subsections]) => [
            category,
            subsections.map(subsection => ({ ...subsection, slots: subsection.slots.map(slot => moved.has(slot.id) ? { ...slot, deposit: "" } : slot) }))
        ])),
        professionals: value.professionals.map(give),
        providers: value.providers.map(give),
        offering: { ...value.offering, professionals: value.offering.professionals.map(give), providers: value.offering.providers.map(give) }
    };
}

/**
 * The page's founders, taken from the Identity System's Legal
 * Entity -- 2. Founders & Ownership -- where they are answered.
 *
 * Each named Legal Entity founder becomes one founder here, under
 * that founder's own id, so every Responsibility on this page points
 * at the same person the Legal Entity does and follows a rename
 * there. The name is the Legal Entity's and the Roles are the
 * Founders Profile's (see founderProfiles -- `profile` is that page's
 * saved value); the Salary asked on this page is kept, found by id or, for founders recorded here
 * before this link existed, by name -- and anything that named such
 * a founder by the old id is moved onto the new one.
 *
 * Returns the value unchanged while the Legal Entity names nobody,
 * so what was recorded here is not wiped by an unanswered page.
 */
export function withLegalEntityFounders(
    capability: BusinessCapabilityValue,
    legalFounders: readonly LegalEntityFounderValue[],
    profile?: unknown
): BusinessCapabilityValue {

    const named = legalFounders.filter(founder => founder.name.trim().length > 0);

    if (named.length === 0) {
        return capability;
    }

    const key = (name: string) => name.trim().toLocaleLowerCase();

    /** Old id -> Legal Entity id, for founders matched by name. */
    const moved = new Map<string, string>();

    const taken = new Set<string>();

    const founders = named.map(legal => {

        const match =
            capability.founders.find(
                founder => founder.id === legal.id && !taken.has(founder.id)
            ) ??
            capability.founders.find(
                founder => !taken.has(founder.id) &&
                    key(founder.name) === key(legal.name)
            );

        if (match) {
            taken.add(match.id);
            if (match.id !== legal.id) {
                moved.set(match.id, legal.id);
            }
        }

        return {
            id: legal.id,
            name: legal.name,
            // The Founders Profile's roles, as answered there.
            roles: founderProfileOf(legal, profile).roles.filter(role => role.trim().length > 0),
            salary: match?.salary ?? "",
            period: match?.period ?? "",
            ...(match?.datesAway?.length ? { datesAway: match.datesAway } : {}),
            ...(match?.tasks?.length ? { tasks: match.tasks } : {}),
            startDate: match?.startDate ?? "",
            extras: match?.extras ?? {}
        };

    });

    const remap = (id: string) => moved.get(id) ?? id;

    const activity = (entry: BusinessActivityValue): BusinessActivityValue => ({
        ...entry,
        performerIds: entry.performerIds.map(remap),
        responsibleId: remap(entry.responsibleId)
    });

    const partner = (entry: BusinessPartnerValue): BusinessPartnerValue => ({
        ...entry,
        responsibleId: remap(entry.responsibleId)
    });

    if (moved.size === 0) {
        return { ...capability, founders };
    }

    return {
        ...capability,
        founders,
        activities: capability.activities.map(category => ({
            ...category,
            activities: category.activities.map(activity)
        })),
        professionals: capability.professionals.map(partner),
        providers: capability.providers.map(partner),
        offering: {
            ...capability.offering,
            activities: capability.offering.activities.map(activity),
            professionals: capability.offering.professionals.map(partner),
            providers: capability.offering.providers.map(partner)
        }
    };

}

/**
 * Which of this page's two sections are still empty, in page order.
 *
 * What counts as answered:
 *
 * 1. A named founder. Everything else about the organisation's
 *    infrastructure is recorded by somebody, and the founders are
 *    who that is.
 * 2. A named resource, activity or partner linked to an Offering.
 *    The link is the point of the section -- an unlinked row
 *    belongs in Infrastructure.
 */
export function businessCapabilitySectionsEmpty(value: unknown): boolean[] {

    const capability = asBusinessCapabilityValue(value);

    const infrastructureEmpty = !capability.founders.some(
        founder => founder.name.trim().length > 0
    );

    const named = (entry: { name: string; offeringIds: string[] }) =>
        entry.name.trim().length > 0 && entry.offeringIds.length > 0;

    const offeringEmpty = !(
        capability.offering.resources.some(named) ||
        capability.offering.activities.some(named) ||
        capability.offering.professionals.some(named) ||
        capability.offering.providers.some(named)
    );

    return [infrastructureEmpty, offeringEmpty];

}

export const BUSINESS_CAPABILITY_SECTIONS = [
    "Infrastructure",
    "Offering's Capability"
] as const;
