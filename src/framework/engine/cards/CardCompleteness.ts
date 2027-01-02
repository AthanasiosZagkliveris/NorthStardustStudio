import { productionMakes, unitHasHours } from "../capability/production.ts";
import { UNASSIGNED_CATEGORY, WORKSPACE_GROUP_ID } from "../answers/AnswerUtils.ts";
import { parseAmount } from "../financial/Amounts.ts";
import {
    BusinessActivityValue,
    BusinessCapabilityValue,
    BusinessCostValue,
    BusinessFounderValue,
    BusinessPartnerValue,
    BusinessResourceSlotValue,
    billingOf,
    businessAutoResponsibleId,
    businessPartnerResponsibleId,
    costOptionsOf,
    costFrequencyLabel,
    frequencyIdsOf,
    optionFrequenciesOf,
    usesSupplier,
    offeringSharesIncomplete,
    costIsShared,
    isPurchaseGroup,
    paymentPlanIncomplete,
    isCostingStatus,
    responsibleIsOff
} from "../answers/AnswerUtils.ts";

/*
    INCOMPLETE CARDS (Page 3). A card needs an answer in every field that is not behind an optional tick box; a card that lacks one is STORED AS IT IS but is
    flagged incomplete, shown with the red flashing glow, and COUNTED NOWHERE until it is fixed: the Financial Foundation's Costs, the forecast, the capacity,
    the exports and the documents read the capability through countedCapability(), which leaves such cards out. (A card that is completely blank is not an
    incomplete card: it is removed again, as before.)

    WHAT IS REQUIRED (the optional ones are the Description, the Responsible tick and the Qty, left empty):

    - Resource: Name; Status; at "Partners & Suppliers" the partner or supplier, at a space's or vehicle's "Rent" the supplier; at "Costs" or "Buy" the Price and the
      Payment Frequency (its "Charged" where the group's list holds more than times).
    - Activity: Name; at least one Team member; the Responsible, unless the tick is off or the rule names him (a one-founder organization; one founder among
      the Team) or there is no founder to name.
    - Partner / Provider: Name; Price and Payment Frequency; the Responsible, as for an Activity.
    - Workspace: a Resource like the others (the Workspace form is the common card).
    - Founder: Salary (their hours are the hours their work takes: Questions 19 s4.19).
*/

const filled = (text: string) => text.trim().length > 0;

/** A cost's Price and its Frequency, or "Charged" where its group's list holds more than times (the empty cost row's own label, costFrequencyLabel). */
const priceMissing = (cost: BusinessCostValue, place: "infrastructure" | "offering", group: string, costOption: string): string[] => [
    ...(parseAmount(cost.price) === null ? ["Price"] : []),
    ...(!filled(cost.frequency) ? [costFrequencyLabel("", optionFrequenciesOf(place, group, costOption) ?? frequencyIdsOf(place, group)) === "Charged" ? "Charged" : "Payment Frequency"] : [])
];

/** The landlord and lessor groups, whose Cost option is optional (change 3). */
const LEASE_GROUPS: readonly string[] = ["property-vehicles-facilities", "landlords-leasing-warehouses"];

/** The ids of everyone a Responsible could name. */
const founderIdsOf = (capability: BusinessCapabilityValue) => capability.founders.filter(founder => filled(founder.name)).map(founder => founder.id);

/**
 * A card of the Offering is linked to at least one Offering, and -- a cost shared between several (one paid once or each period) by the user's own split -- its
 * shares total 100%. A cost paid per unit or as a share of revenue, and an activity, share nothing (owner, 2026-11-16).
 */
export function offeringLinksMissing(card: { offeringIds: string[]; offeringShares: Record<string, string> }, shared = true): string[] {
    return card.offeringIds.length === 0
        ? ["Linked Offerings"]
        : shared && offeringSharesIncomplete(card.offeringIds, card.offeringShares) ? ["Offering shares"] : [];
}

/** Where a resource card is filed: its place and its group (an Infrastructure card's group is its subsection). */
function homeOf(slot: BusinessResourceSlotValue, capability: BusinessCapabilityValue): { place: "infrastructure" | "offering"; group: string } {
    if (capability.offering.resources.some(entry => entry.id === slot.id)) {
        return { place: "offering", group: slot.group };
    }
    const subsection = Object.values(capability.resources).flat().find(entry => entry.slots.some(candidate => candidate.id === slot.id));
    return { place: "infrastructure", group: subsection?.id ?? slot.group };
}

function resourceMissing(slot: BusinessResourceSlotValue, capability: BusinessCapabilityValue): string[] {
    const home = homeOf(slot, capability);
    const partnerIds = new Set([...capability.professionals, ...capability.providers, ...capability.offering.professionals, ...capability.offering.providers].map(entry => entry.id));
    const activityIds = new Set([...capability.activities.flatMap(category => category.activities), ...capability.offering.activities].map(entry => entry.id));
    return [
        ...(filled(slot.name) ? [] : ["Name"]),
        // (V2: a card places its cost in time: the Start date is required on every card.)
        ...(filled(slot.startDate) ? [] : ["Start date"]),
        ...(filled(slot.status) ? [] : ["Status"]),
        ...(slot.status === "activity" && !activityIds.has(slot.activityId) ? ["Activity"] : []),
        ...(usesSupplier(slot.status) && !(partnerIds.has(slot.providerId) || slot.providerId.startsWith("workspace:")) ? [slot.status === "rent" ? "Rent" : "Partner or Supplier"] : []),
        // (A group with ready-made cost options asks for one; an upfront franchise fee asks for the years it is amortised over.)
        ...(isCostingStatus(slot.status) && costOptionsOf(home.place, home.group).length > 0 && slot.costOption === "" ? ["Cost option"] : []),
        ...(isCostingStatus(slot.status) && billingOf(home.place, home.group, slot.costOption) === "lump-sum" && home.group === "royalties" && slot.amortisationYears === "" ? ["Amortisation period"] : []),
        ...(isCostingStatus(slot.status) ? priceMissing(slot.cost, home.place, home.group, slot.costOption) : []),
        ...(isCostingStatus(slot.status) && paymentPlanIncomplete(slot.cost, slot.paymentPlan, slot.startDate, slot.endDate) ? ["Payment Plan"] : [])
    ];
}

function activityMissing(activity: BusinessActivityValue, capability: BusinessCapabilityValue): string[] {
    const founderIds = founderIdsOf(capability);
    const responsible = responsibleIsOff(activity) ? "x" : businessAutoResponsibleId(founderIds, activity.performerIds) || activity.responsibleId;
    const unit = activity.production?.unitId ? capability.offering.resources.find(slot => slot.id === activity.production?.unitId) : undefined;
    return [
        ...(activity.category === UNASSIGNED_CATEGORY ? ["Category"] : []),
        ...(filled(activity.name) ? [] : ["Name"]),
        ...(activity.timing ? [] : ["Timing"]),
        ...(activity.timing === "routine" && !activity.frequency ? ["Frequency"] : []),
        ...(filled(activity.startDate) ? [] : ["Start date"]),
        // (A Production section with its Unit runs with no one: its Team may stay empty; owner, 2026-12-20 03:00 UTC+2.)
        // (A hand machine is carried by its people, so its card asks for the Team; one that runs by itself, or a Unit with Hrs, does not -- the production plan's rule 7.)
        ...(activity.performerIds.some(filled) || (unit !== undefined && (unitHasHours(unit) || unit.machine?.works === "self" || unit.group === "workshop-storage")) ? [] : ["Team"]),
        // (A Production section with a Unit says what it makes: the Unit's rate for its Offering and the hours that drive it. One with no Unit is worked by its Team alone.)
        ...(activity.production && activity.production.unitId && productionMakes(activity, unit, capability.openingHours) === null ? ["Production"] : []),
        // (A routine the channels made asks for its hours: the app knows the work, only the founder knows the time it takes; the channels plan, B6.)
        ...(activity.channelActivity && activity.timing === "routine" && !Object.values(activity.hours ?? {}).some(filled) ? ["Hours"] : []),
        ...(founderIds.length > 0 && !filled(responsible) ? ["Responsible"] : [])
    ];
}

function partnerMissing(partner: BusinessPartnerValue, capability: BusinessCapabilityValue): string[] {
    const founderIds = founderIdsOf(capability);
    const responsible = responsibleIsOff(partner) ? "x" : businessPartnerResponsibleId(partner, founderIds);
    const place = capability.offering.professionals.concat(capability.offering.providers).some(entry => entry.id === partner.id) ? "offering" : "infrastructure";
    return [
        ...(partner.category === UNASSIGNED_CATEGORY ? ["Category"] : []),
        ...(filled(partner.name) ? [] : ["Name"]),
        ...(filled(partner.startDate) ? [] : ["Start date"]),
        // (A landlord's or lessor's option is read from what it rents while none is chosen (change 3, partnerExtraKeys), so it is never missing.)
        ...(costOptionsOf(place, partner.group).length > 0 && partner.costOption === "" && !LEASE_GROUPS.includes(partner.group) ? ["Cost option"] : []),
        ...priceMissing(partner.cost, place, partner.group, partner.costOption),
        ...(paymentPlanIncomplete(partner.cost, partner.paymentPlan, partner.startDate, partner.endDate) ? ["Payment Plan"] : []),
        ...(founderIds.length > 0 && !filled(responsible) ? ["Responsible"] : [])
    ];
}

function founderMissing(founder: BusinessFounderValue): string[] {
    return [
        // (When the pay starts: a founder has a Start date and no End date.)
        ...(filled(founder.startDate) ? [] : ["Start date"]),
        ...(parseAmount(founder.salary) === null ? ["Salary"] : [])
    ];
}

/**
 * What every incomplete card of the page lacks, by the card's id ("workspace" for the Workspace). A card that is completely blank is not listed: it is
 * taken away again, not flagged.
 */
export function incompleteCards(capability: BusinessCapabilityValue): Map<string, string[]> {
    const missing = new Map<string, string[]>();
    const add = (id: string, fields: string[]) => {
        if (fields.length > 0) {
            missing.set(id, fields);
        }
    };
    // (A new Resource card has no Category yet, and then no Group: it is incomplete till both are chosen.)
    Object.entries(capability.resources).forEach(([group, subsections]) => subsections.forEach(subsection => subsection.slots.forEach(slot => add(slot.id, [
        ...(group === "unassigned" ? ["Category"] : subsection.id === "unassigned" ? ["Group"] : []),
        ...resourceMissing(slot, capability)
    ]))));
    capability.offering.resources.forEach(slot => add(slot.id, [...resourceMissing(slot, capability), ...offeringLinksMissing(slot, costIsShared(slot.cost.frequency, isPurchaseGroup(slot.group)))]));
    capability.activities.flatMap(category => category.activities).forEach(activity => add(activity.id, activityMissing(activity, capability)));
    capability.offering.activities.forEach(activity => add(activity.id, [...activityMissing(activity, capability), ...offeringLinksMissing(activity, false)]));
    [...capability.professionals, ...capability.providers]
        .forEach(partner => add(partner.id, partnerMissing(partner, capability)));
    [...capability.offering.professionals, ...capability.offering.providers]
        .forEach(partner => add(partner.id, [...partnerMissing(partner, capability), ...offeringLinksMissing(partner, costIsShared(partner.cost.frequency))]));
    capability.founders
        .filter(founder => filled(founder.name) && filled(founder.salary))
        .forEach(founder => add(founder.id, founderMissing(founder)));
    return missing;
}

/**
 * The capability as every calculation, count, export and document reads it: the incomplete cards LEFT OUT (a Resource, Activity, Partner or Provider), the
 * Workspace stripped of its status and cost, a Founder of his pay and hours. The stored answer is untouched.
 */
export function countedCapability(capability: BusinessCapabilityValue): BusinessCapabilityValue {
    const missing = incompleteCards(capability);
    if (missing.size === 0) {
        return capability;
    }
    const keep = <T extends { id: string }>(list: T[]) => list.filter(entry => !missing.has(entry.id));
    return {
        ...capability,
        founders: capability.founders.map(founder => missing.has(founder.id) ? { ...founder, salary: "" } : founder),
        resources: Object.fromEntries(Object.entries(capability.resources).map(([group, subsections]) => [
            group, subsections.map(subsection => ({
                ...subsection,
                // (A Workspace card that lacks an answer stays, stripped of its status, price, provider and deposit; any other card is left out.)
                slots: group === WORKSPACE_GROUP_ID
                    ? subsection.slots.map(slot => missing.has(slot.id) ? { ...slot, status: "", cost: { ...slot.cost, price: "" }, providerId: "", deposit: "" } : slot)
                    : keep(subsection.slots)
            }))
        ])),
        activities: capability.activities.map(category => ({ ...category, activities: keep(category.activities) })),
        professionals: keep(capability.professionals),
        providers: keep(capability.providers),
        offering: {
            ...capability.offering,
            resources: keep(capability.offering.resources),
            activities: keep(capability.offering.activities),
            professionals: keep(capability.offering.professionals),
            providers: keep(capability.offering.providers)
        }
    };
}
