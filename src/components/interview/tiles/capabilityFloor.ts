import { BUSINESS_EXTRAS, offeringFractions, slotExtraKeys, workspacesOf, WORKSPACE_GROUP_ID } from "../../../framework/engine/answers/AnswerUtils.ts";
import {
    BUSINESS_COST_FREQUENCIES,
    BUSINESS_OFFERING_RESOURCE_GROUPS,
    BUSINESS_PARTNER_GROUPS,
    offeringGroupsOf,
    BUSINESS_RESOURCE_GROUPS,
    BUSINESS_RESOURCE_STATUSES,
    BusinessActivityValue,
    BusinessCapabilityValue,
    BusinessCostValue,
    BusinessPartnerValue,
    BusinessResourceSlotValue,
    resourceUnitCount,
    isPurchaseGroup,
    usesSupplier,
    isCostingStatus,
    partnerCategoryLabel,
    activityCategoryLabel,
    partnerNoun,
    workspaceCardName,
    LegalEntityExpenseValue
} from "../../../framework/engine/answers/AnswerUtils.ts";
import { parseAmount } from "../../../framework/engine/financial/Amounts.ts";
import { PreferencesService } from "../../../services/PreferencesService.ts";
import { isoToDisplay } from "../fields/DateCellInput.tsx";
import { activityRhythmText } from "../editors/BusinessCapabilityModel.ts";
import { incompleteCards } from "../../../framework/engine/cards/CardCompleteness.ts";
import { freshCards } from "../cards/freshCards.ts";
import { OFFERING_MADE_TILE_HUE } from "./SectionTileGeometry.tsx";
import { founderMonthlySalary } from "../../../framework/engine/DemandCapacity.ts";
import { costIsShared, type ShareWeights } from "../../../framework/engine/capability/offeringShares.ts";

/*
    THE FLOOR: every tile kind of Page 3 -- Resources, Activities, Partners & Suppliers, and (to include or leave out) the Workspace and
    the Founders -- as plain rows, so that the connections between them (a resource that created an activity, a resource a partner or
    provider supplies) can be seen at once and filtered. Pure: the editor draws it (CapabilityFloor.tsx).
*/

export type FloorKind = "resource" | "activity" | "partner" | "provider" | "founder" | "legal";

export const FLOOR_KINDS: readonly { id: FloorKind; label: string; one: string }[] = [
    { id: "resource", label: "Resources", one: "Resource" },
    { id: "activity", label: "Activities", one: "Activity" },
    { id: "partner", label: "Partners", one: "Partner" },
    { id: "provider", label: "Suppliers", one: "Supplier" },
    { id: "founder", label: "Founders", one: "Founder" },
    { id: "legal", label: "Legal expenses", one: "Legal expense" }
];

/** What connects a row to another: the other card's id, name and what the connection is. */
export interface FloorLink {
    id: string;
    name: string;
    /** "activity", "partner" or "provider"; the Legal Entity's "expense" and "registration" (what an expense is for). */
    type: "activity" | "partner" | "provider" | "resource" | "expense" | "registration";
}

/** The colour a tile keeps from the section it stands in on the page. */
export type FloorTone = "infrastructure" | "offering" | "channel" | "legal";

export interface FloorRow {
    id: string;
    tone: FloorTone;
    /** A hue of its own, over its tone's: an activity card an Offering made, in one blue (OFFERING_MADE_TILE_HUE). */
    hue?: number;
    kind: FloorKind;
    name: string;
    /** Where it belongs, outermost first (Infrastructure, Utilities, Electricity). */
    path: string[];
    status: string;
    statusLabel: string;
    frequency: string;
    frequencyLabel: string;
    /** The amount typed, when there is a number; null for no cost. */
    amount: number | null;
    /** The Workspace's deposit (a one-time cost kept apart from its price). */
    deposit?: number | null;
    /** The code of the currency the amount is in; "" is the organisation's own. */
    currency?: string;
    /** Its cost nature and behaviour as the Financial Foundation works them out (the Inventory's table); "" for none. */
    nature?: string;
    behaviour?: string;
    /** What the card lacks, when it is incomplete (CardCompleteness.ts); it is then counted nowhere. */
    missing?: readonly string[];
    links: FloorLink[];
    /** Its dates, the first line of its tile ("01/10/2026 - 05/11/2026"). */
    dates?: string;
    /** WHO PAYS IT, where the card is paid through someone else and so has no cost of its own (a Partners & Suppliers status, a space's Rent): that partner's or
     * supplier's name, the tile's "Through Hackney Wick Maker Yard" line (owner, 2026-12-28: "B - Go on"); absent elsewhere. */
    through?: string;
    /** An activity's Frequency and hours, the second line of its tile ("Weekly, 3 hours"; activityRhythmText); "" or absent elsewhere. */
    rhythm?: string;
    /** Its start date (an ISO date), for the date orders; "" or absent where it has none. */
    start?: string;
    /** The Customer Channels it is under ("Social Media › Instagram"), when a channel made it or it is connected to a card one made. */
    channels?: string[];
    /** AS A CHANNEL EXPENSE (ChannelResourceTable.ts; the Inventory's Channel Costs set-up): the channels and subchannels it is in, the Offerings it holds, the
     * journey stages and the actions that use it, its colour in the channels' palette and the links that make it one. */
    channel?: FloorChannel;
    /** The Offerings an Offering's Capability card serves (their ids, as the card links them): the Inventory's Offerings filter. */
    offeringIds?: readonly string[];
    /** A line of another card's -- a Workspace's extra or deposit --: that card's id, which it opens, and no card of its own in the counts. */
    partOf?: string;
    /** The fraction of the cost each Offering it serves carries (offeringFractions: its typed shares when they total 100%, else equal), as the Financial pages share it. */
    offeringShares?: Readonly<Record<string, number>>;
}

/** A channel expense's facts, as the Customer Engagement page records them. */
export interface FloorChannel {
    places: readonly { channel: string; sub: string }[];
    offerings: readonly string[];
    stages: readonly string[];
    actions: readonly { id: string; order: number; text: string; segmentId: string }[];
    colour: number;
    linkIds: readonly string[];
    /** Fixed or Variable, as the channels' table reads its cost: the row's Behaviour where the Financial Foundation gives none (Customer Engagement's Inventory). */
    behaviour: string;
}

/** An ISO day in the form the date boxes show (the reader's own). */
const dayText = (iso: string) => isoToDisplay(iso, PreferencesService.getDateFormat()) || iso;
/** A card's dates: both days, or -- with no End date -- the Start date, saying "From" only where the cost runs on a schedule (monthly, quarterly, annually). */
const periodLine = (start: string, end: string, scheduled = false) => start && end ? dayText(start) + " - " + dayText(end) : start ? (scheduled ? "From " : "") + dayText(start) : end ? "Until " + dayText(end) : "";
const SCHEDULED = new Set(["weekly", "monthly", "quarterly", "annually"]);

const INFRASTRUCTURE = "Infrastructure";
const OFFERING = "Offering's Capability";

/**
 * A cost as the Financial Foundation counts it: the price, times the quantity where the resource has one (three looms at 2,400 are 7,200),
 * so that a tile and the Costs section always show the same amount.
 */
/** `purchase`: an asset bought (paid once, for its quantity); `multiply`: a partner's Per unit price times its Qty, still per unit. */
function cost(value: BusinessCostValue, quantity = "", purchase = false, multiply = false): { frequency: string; frequencyLabel: string; amount: number | null; currency: string } {
    const unit = value.price.trim() ? parseAmount(value.price) : null;
    const count = resourceUnitCount(quantity, value.frequency, purchase || multiply);
    const amount = unit !== null && count !== null ? Math.round(unit * count * 100) / 100 : unit;
    // (A purchase priced Per unit is paid once, for its quantity: One-time, as the Financial Foundation counts it -- fromCapabilityFrequency.)
    const frequency = purchase && value.frequency === "per-unit" ? "one-time" : value.frequency;
    // (A Per unit price at the card's own price says its unit as the card does, "Per order", "Per hour"; one multiplied by a Qty stays a sale's, "Per unit".)
    const known = frequency === "per-unit" && value.unit.trim() && (count === null || count === 1)
        ? "Per " + value.unit.trim()
        : BUSINESS_COST_FREQUENCIES.find(entry => entry.id === frequency)?.label ?? "";
    return {
        frequency,
        frequencyLabel: value.frequency === "other" && value.frequencyOther.trim() ? value.frequencyOther.trim() : known,
        amount: amount !== null && Number.isFinite(amount) ? amount : null,
        currency: value.currency
    };
}

const statusLabel = (id: string) => BUSINESS_RESOURCE_STATUSES.find(entry => entry.id === id)?.label ?? "";

export function floorRows(
    capability: BusinessCapabilityValue,
    legalExpenses: readonly LegalEntityExpenseValue[] = [],
    channelIds: ReadonlySet<string> = new Set(),
    channelNames: ReadonlyMap<string, readonly string[]> = new Map(),
    channelFacts: ReadonlyMap<string, FloorChannel> = new Map(),
    /** What each Offering uses a month: a shared cost's split by hours or by revenue (offeringShareWeights). */
    shareWeights?: ShareWeights
): FloorRow[] {

    const rows: Omit<FloorRow, "tone">[] = [];
    const partners = new Map<string, { kind: "partner" | "provider"; partner: BusinessPartnerValue }>();
    const listed: [BusinessPartnerValue[], "partner" | "provider"][] = [
        [capability.professionals, "partner"], [capability.providers, "provider"],
        [capability.offering.professionals, "partner"], [capability.offering.providers, "provider"]
    ];
    // (A card is a Provider by its CATEGORY -- Providers --, a Partner in every other: the list it is stored in is only where it happens to be.)
    listed.forEach(([list]) => list.forEach(partner => partners.set(partner.id, { kind: partnerNoun(partner.category) === "Supplier" ? "provider" : "partner", partner })));

    const activities: { activity: BusinessActivityValue; path: string[] }[] = [
        // (Where an activity belongs: its CATEGORY -- Operational, Production ... or one the user made -- in Infrastructure's or Offering's.)
        ...capability.activities.flatMap(category => category.activities.map(activity => ({
            activity,
            path: [INFRASTRUCTURE, "Activities", activityCategoryLabel(capability.activityCategories, activity.category) || category.name.trim() || "Category"]
        }))),
        ...capability.offering.activities.map(activity => ({
            activity,
            path: [OFFERING, "Activities", activityCategoryLabel(capability.activityCategories, activity.category) || "Category"]
        }))
    ];
    const activityById = new Map<string, BusinessActivityValue>(activities.map(({ activity }) => [activity.id, activity]));
    /** The activities a card chooses (its Activity status, and any further status row of it). */
    const chosenBy = (slot: BusinessResourceSlotValue): BusinessActivityValue[] => [
        slot.activityId,
        ...(slot.extraStatuses ?? []).filter(row => row.status === "activity").map(row => row.activityId)
    ].filter(id => id.length > 0).flatMap(id => activityById.get(id) ?? []);

    const resources: { slot: BusinessResourceSlotValue; path: string[]; groupId: string }[] = [
        ...Object.entries(capability.resources).filter(([groupId]) => groupId !== WORKSPACE_GROUP_ID).flatMap(([groupId, subsections]) => {
            const group = BUSINESS_RESOURCE_GROUPS.find(entry => entry.id === groupId);
            return subsections.flatMap(subsection => subsection.slots.map(slot => ({
                slot,
                groupId: subsection.id,
                path: [
                    INFRASTRUCTURE,
                    group?.label ?? (groupId === "unassigned" ? "No category" : groupId),
                    group?.kinds.find(kind => kind.id === subsection.id)?.label ?? (subsection.id === "unassigned" ? "No group" : subsection.name.trim() || "Other")
                ]
            })));
        }),
        // (The Offering's resources are filed like Infrastructure's: a category and a group, "No category" / "No group" while they have none.)
        ...capability.offering.resources.map(slot => ({
            slot,
            groupId: slot.group,
            path: [
                OFFERING,
                BUSINESS_OFFERING_RESOURCE_GROUPS.find(entry => entry.id === slot.category)?.label ?? "No category",
                offeringGroupsOf(slot.category).find(entry => entry.id === slot.group)?.label ?? "No group"
            ]
        }))
    ];

    const slotNames = new Map<string, string>(resources.map(({ slot }) => [slot.id, slot.name.trim() || "Unnamed Resource"]));
    workspacesOf(capability).forEach((workspace, index) => slotNames.set(workspace.id, workspace.name.trim() || workspaceCardName(index)));

    // THE CIRCLES (one per link, the colour of what is at the other end): purple an Activity, green a Partner, blue a Provider, grey a Resource (what a
    // card uses an activity for, what a partner or provider supplies).
    const usedBy = new Map<string, FloorLink[]>();
    const addTo = (list: FloorLink[], link: FloorLink) => {
        if (!list.some(entry => entry.id === link.id)) {
            list.push(link);
        }
    };
    const noteUse = (slot: BusinessResourceSlotValue, name: string) => chosenBy(slot).forEach(activity => {
        const list = usedBy.get(activity.id) ?? [];
        addTo(list, { id: slot.id, name, type: "resource" });
        usedBy.set(activity.id, list);
    });
    resources.forEach(({ slot }) => noteUse(slot, slot.name.trim() || "Unnamed Resource"));
    const spaces = (capability.resources[WORKSPACE_GROUP_ID] ?? []).flatMap(subsection => subsection.slots);
    spaces.forEach(slot => noteUse(slot, slot.name.trim() || "Unnamed Resource"));
    // ... and the resources an activity lists in its own Resources rows: the same connection, from the activity's side.
    const listedBy = new Map<string, FloorLink[]>();
    activities.forEach(({ activity }) => activity.resources.forEach(entry => {
        const name = slotNames.get(entry.id);
        if (name === undefined) {
            return;
        }
        const list = usedBy.get(activity.id) ?? [];
        addTo(list, { id: entry.id, name, type: "resource" });
        usedBy.set(activity.id, list);
        const back = listedBy.get(entry.id) ?? [];
        addTo(back, { id: activity.id, name: activity.name.trim() || "Unnamed Activity", type: "activity" });
        listedBy.set(entry.id, back);
    }));

    /** The partners and suppliers a card names: by its status, and by each further status row. */
    const suppliersOf = (slot: BusinessResourceSlotValue): string[] => [...new Set([
        usesSupplier(slot.status) ? slot.providerId : "",
        ...(slot.extraStatuses ?? []).filter(row => row.status === "partners-suppliers").map(row => row.providerId)
    ].filter(id => id.length > 0 && partners.has(id)))];

    /** The partner or supplier a card is paid through: its status's own (Partners & Suppliers, a space's Rent), never one of a further status row. */
    const throughOf = (status: string, providerId: string): { through?: string } =>
        usesSupplier(status) && providerId && partners.has(providerId) ? { through: partners.get(providerId)!.partner.name.trim() || "Unnamed" } : {};

    resources.forEach(({ slot, path, groupId }) => {
        const links: FloorLink[] = [];
        chosenBy(slot).forEach(made => addTo(links, { id: made.id, name: made.name.trim() || "Unnamed Activity", type: "activity" }));
        (listedBy.get(slot.id) ?? []).forEach(link => addTo(links, link));
        // (The partner or supplier of its status, and of every further status row that names one.)
        suppliersOf(slot).forEach(id => {
            const partner = partners.get(id)!;
            links.push({ id: partner.partner.id, name: partner.partner.name.trim() || "Unnamed", type: partner.kind });
        });
        rows.push({
            dates: periodLine(slot.startDate, slot.endDate, SCHEDULED.has(slot.cost.frequency) && isCostingStatus(slot.status)),
            start: slot.startDate,
            id: slot.id, kind: "resource", name: slot.name.trim() || "Unnamed Resource", path,
            status: slot.status, statusLabel: statusLabel(slot.status),
            ...(isCostingStatus(slot.status) ? cost(slot.cost, slot.quantity, isPurchaseGroup(groupId)) : { frequency: "", frequencyLabel: "", amount: null }),
            ...throughOf(slot.status, slot.providerId),
            links
        });
    });

    activities.forEach(({ activity, path }) => {
        const links: FloorLink[] = [];
        links.push(...(usedBy.get(activity.id) ?? []));
        activity.performerIds.forEach(id => {
            const partner = partners.get(id);
            if (partner) {
                links.push({ id, name: partner.partner.name.trim() || "Unnamed", type: partner.kind });
            }
        });
        rows.push({
            id: activity.id, kind: "activity", name: activity.name.trim() || "Unnamed Activity", path,
            dates: periodLine(activity.startDate, activity.endDate, activity.timing === "routine"),
            rhythm: activityRhythmText(activity),
            start: activity.startDate,
            status: activity.completed ? "completed" : "", statusLabel: activity.completed ? "Completed" : "",
            frequency: "", frequencyLabel: "", amount: null, links,
            ...(activity.offeringActivity ? { hue: OFFERING_MADE_TILE_HUE } : {})
        });
    });

    const supplied = new Map<string, FloorLink[]>();
    resources.forEach(({ slot }) => {
        suppliersOf(slot).forEach(id => {
            supplied.set(id, [...(supplied.get(id) ?? []), { id: slot.id, name: slot.name.trim() || "Unnamed Resource", type: "resource" }]);
        });
    });
    // ... and the activities a partner or provider performs: the other end of the activity's own link to it.
    activities.forEach(({ activity }) => activity.performerIds.forEach(id => {
        if (partners.has(id)) {
            supplied.set(id, [...(supplied.get(id) ?? []), { id: activity.id, name: activity.name.trim() || "Unnamed Activity", type: "activity" }]);
        }
    }));
    const partnerLists: [BusinessPartnerValue[], string][] = [
        [capability.professionals, INFRASTRUCTURE], [capability.providers, INFRASTRUCTURE],
        [capability.offering.professionals, OFFERING], [capability.offering.providers, OFFERING]
    ];
    // The Workspace provided by a Partner or Provider supplies it too.
    workspacesOf(capability).forEach((workspace, index) => {
        if (workspace.providerId && partners.has(workspace.providerId) && workspace.status === "rent") {
            supplied.set(workspace.providerId, [...(supplied.get(workspace.providerId) ?? []), { id: workspace.id, name: workspace.name.trim() || workspaceCardName(index), type: "resource" }]);
        }
    });
    partnerLists.forEach(([list, section]) => list.forEach(partner => {
        const kind = partnerNoun(partner.category) === "Supplier" ? "provider" as const : "partner" as const;
        rows.push({
            id: partner.id, kind, name: partner.name.trim() || "Unnamed " + partnerNoun(partner.category),
            // (Its dates first, as a resource's and an activity's tile has them.)
            dates: periodLine(partner.startDate, partner.endDate, SCHEDULED.has(partner.cost.frequency)),
            start: partner.startDate,
            // (Where it belongs: its CATEGORY -- Partners, Providers or one the user made.)
            path: [
                section,
                partnerCategoryLabel(capability.partnerCategories, partner.category) || (kind === "provider" ? "Suppliers" : "Partners"),
                // (Its group within the type, "No group" while it has none.)
                ...(partner.category === "partners" || partner.category === "suppliers"
                    ? [BUSINESS_PARTNER_GROUPS[section === OFFERING ? "offering" : "infrastructure"][partner.category].find(entry => entry.id === partner.group)?.label ?? "No group"]
                    : [])
            ],
            status: "", statusLabel: "", ...cost(partner.cost, partner.cost.frequency === "per-unit" ? partner.quantity : "", false, partner.cost.frequency === "per-unit"), links: supplied.get(partner.id) ?? []
        });
    }));

    workspacesOf(capability).forEach(workspace => {
    // (Its dates are its card's: the Workspace slot.)
    const slotOf = (capability.resources[WORKSPACE_GROUP_ID] ?? []).flatMap(subsection => subsection.slots).find(slot => slot.id === workspace.id);
    rows.push({
        // (A Workspace is a resource card of the Workspace category: a resource tile like the others, its dates first.)
        dates: periodLine(slotOf?.startDate ?? "", slotOf?.endDate ?? "", SCHEDULED.has(workspace.cost.frequency) && isCostingStatus(workspace.status)),
        start: slotOf?.startDate ?? "",
        id: workspace.id, kind: "resource",
        name: workspace.name.trim() || "Unnamed Resource",
        path: [INFRASTRUCTURE, "Workspace", "Premises"],
        status: workspace.status, statusLabel: statusLabel(workspace.status),
        ...(isCostingStatus(workspace.status) ? cost(workspace.cost) : { frequency: "", frequencyLabel: "", amount: null }),
        ...throughOf(workspace.status, workspace.providerId),
        links: [
            ...spaces.filter(slot => slot.id === workspace.id).flatMap(chosenBy).map(made => ({ id: made.id, name: made.name.trim() || "Unnamed Activity", type: "activity" as const })),
            ...(workspace.status === "rent" && workspace.providerId && partners.has(workspace.providerId)
                ? [{ id: workspace.providerId, name: partners.get(workspace.providerId)!.partner.name.trim() || "Unnamed", type: partners.get(workspace.providerId)!.kind }]
                : [])
        ]
    });
    /* ITS EXTRAS AND ITS DEPOSIT, EACH ITS OWN LINE (owner, 2026-11-13 16:50; the Financial Foundation counts each apart -- costs.ts, extraLines and the Workspace
       deposit): a money extra (a service charge, a property tax) at its own frequency, the deposit one-time, each under the Workspace's status and only while it
       costs; their ids are the Financial Foundation's, so each takes its own Cost Nature (a deposit an asset returned later). */
    if (isCostingStatus(workspace.status)) {
        const owner = workspace.name.trim() || "Unnamed Resource";
        const card = (capability.resources[WORKSPACE_GROUP_ID] ?? []).flatMap(subsection => subsection.slots).find(slot => slot.id === workspace.id);
        const line = (id: string, label: string, price: string, frequency: string) => rows.push({
            id, kind: "resource", name: owner + ": " + label, path: [INFRASTRUCTURE, "Workspace", "Premises"], partOf: workspace.id,
            status: workspace.status, statusLabel: statusLabel(workspace.status),
            ...cost({ ...workspace.cost, price, frequency, frequencyOther: "" }),
            links: [{ id: workspace.id, name: owner, type: "resource" as const }]
        } as unknown as FloorRow);
        slotExtraKeys("premises", workspace.status).filter(key => key !== "deposit" && BUSINESS_EXTRAS[key].kind === "money" && (card?.extras[key] ?? "").trim() !== "")
            .forEach(key => line(workspace.id + ":" + key, BUSINESS_EXTRAS[key].label.toLocaleLowerCase(), card!.extras[key]!, BUSINESS_EXTRAS[key].frequency));
        if (workspace.deposit.trim() && parseAmount(workspace.deposit) !== null) {
            line(workspace.id + "-deposit", "deposit", workspace.deposit, "one-time");
        }
    }
    });

    capability.founders.forEach(founder => rows.push({
        id: founder.id, kind: "founder", name: founder.name.trim() || "Unnamed Founder", path: [INFRASTRUCTURE, "Founders"],
        // A founder's pay is a cost of the Financial Foundation (a monthly salary): the tile says so too.
        status: "", statusLabel: "", frequency: founderMonthlySalary(founder) === null ? "" : "monthly",
        frequencyLabel: founderMonthlySalary(founder) === null ? "" : "Monthly",
        amount: founderMonthlySalary(founder), links: []
    }));

    // The Legal Entity's expenses (Identity System): shown here, opened there.
    const legalFrequency: Record<string, string> = { "One time": "one-time", "Monthly": "monthly", "Annually": "annually" };
    legalExpenses.forEach(expense => rows.push({
        id: expense.id, kind: "legal", name: expense.name.trim() || "Unnamed expense",
        path: ["Identity System", "Legal Entity", "Expenses"],
        status: "", statusLabel: "",
        frequency: legalFrequency[expense.frequency] ?? "",
        frequencyLabel: BUSINESS_COST_FREQUENCIES.find(entry => entry.id === legalFrequency[expense.frequency])?.label ?? "",
        amount: expense.cost.trim() ? parseAmount(expense.cost) : null,
        links: []
    }));

    const lacking = incompleteCards(capability);
    // (The Offerings each Offering's Capability card serves.)
    const cardsServing = [...capability.offering.resources, ...capability.offering.activities, ...capability.offering.professionals, ...capability.offering.providers];
    const served = new Map<string, readonly string[]>(cardsServing.map(card => [card.id, card.offeringIds ?? []] as const));
    // (Each Offering's share of a card's cost, as the Financial Foundation splits it: offeringFractions, by the card's basis. A cost paid per unit or as a share of
    // revenue is each Offering's in full: every one carries all of it.)
    const costOf = (card: object) => (card as { cost?: { frequency?: string } }).cost?.frequency ?? "";
    const bought = (card: object) => isPurchaseGroup((card as { group?: string }).group ?? "");
    const shares = new Map<string, Record<string, number>>(cardsServing.map(card => [card.id, costIsShared(costOf(card), bought(card))
        ? offeringFractions(card.offeringIds ?? [], (card as { offeringShares?: Record<string, string> }).offeringShares ?? {}, shareWeights)
        : Object.fromEntries((card.offeringIds ?? []).map(id => [id, 1]))] as const));
    return rows.map(row => ({
        ...row,
        ...(lacking.has(row.id) && !freshCards.has(row.id) ? { missing: lacking.get(row.id) } : {}),
        ...(channelNames.has(row.id) ? { channels: [...channelNames.get(row.id)!] } : {}),
        ...(channelFacts.has(row.id) ? { channel: channelFacts.get(row.id), behaviour: channelFacts.get(row.id)!.behaviour } : {}),
        ...((served.get(row.id) ?? []).length > 0 ? { offeringIds: served.get(row.id), offeringShares: shares.get(row.id) } : {}),
        tone: row.kind === "legal"
            ? "legal" as const
            : channelIds.has(row.id) ? "channel" as const : row.path[0] === OFFERING ? "offering" as const : "infrastructure" as const
    }));
}

/**
 * The lines a card tile lists under its name (owner, 2026-12-17: "Just keep the date and the costs"): its dates and its cost, the information alone. A card paid
 * through someone else, with no cost of its own, says who in the cost's place: "Through <partner or supplier>" (owner, 2026-12-28). Where it belongs, its
 * status and its warranty are on the card and in the Inventory's table, never on the tile.
 */
export function tileLines(row: FloorRow, format: (amount: number) => string = String, organisationCurrency = ""): string[] {
    // (The price in bold. A share of revenue is a percentage, never money; a cost in another currency says its own code, as the table does.)
    const own = row.currency && organisationCurrency && row.currency !== organisationCurrency ? row.currency + " " + amountText(row.amount ?? 0) : "";
    const figure = row.amount === null ? "" : isPercentRow(row) ? amountText(row.amount) : own || format(row.amount);
    const cost = row.amount === null ? "" : ["**" + figure + "**", row.frequencyLabel].filter(Boolean).join(" ");
    return [
        ...(row.dates ? [row.dates] : []),
        ...(row.rhythm ? [row.rhythm] : []),
        ...(cost ? [cost] : []),
        ...(!cost && row.through ? ["Through " + row.through] : [])
    ];
}

/** The marks of a tile's lines: the dates and an activity's rhythm are plain information (no bullet); the cost, or the "Through" line in its place, keeps its bullet. */
export function tileMarks(row: FloorRow, lines: readonly string[]): ({ plain: true } | { bullet: true })[] {
    const plain = (row.dates ? 1 : 0) + (row.rhythm ? 1 : 0);
    return lines.map((_line, at) => at < plain ? { plain: true } : { bullet: true });
}

/**
 * WHETHER A COLUMN OF THE INVENTORY'S TABLE HAS ANYTHING TO SHOW in these rows (owner, 2026-11-14 13:54: "Optimise the options, keep presented or hide options
 * according to existed options"): a column, and its choice under Columns, stands only where a row fills it.
 */
export function floorColumnHasData(column: string, rows: readonly FloorRow[]): boolean {
    switch (column) {
        case "cost": return rows.some(row => row.amount !== null || !!row.deposit);
        case "frequency": return rows.some(row => !!row.frequencyLabel);
        case "nature": return rows.some(row => !!row.nature);
        case "behaviour": return rows.some(row => !!row.behaviour || !!row.channel?.behaviour);
        case "status": return rows.some(row => !!row.statusLabel);
        case "offering":
        case "share": return rows.some(row => (row.offeringIds?.length ?? 0) > 0 || (row.channel?.offerings.length ?? 0) > 0);
        case "journey": return rows.some(row => (row.channel?.stages.length ?? 0) > 0);
        case "actions": return rows.some(row => (row.channel?.actions.length ?? 0) > 0);
        case "linked": return rows.some(row => row.links.length > 0);
        default: return true;
    }
}

export const FLOOR_SORTS: readonly { id: string; label: string }[] = [
    { id: "page", label: "Page order" },
    { id: "name-asc", label: "Name, A to Z" },
    { id: "name-desc", label: "Name, Z to A" },
    { id: "cost-desc", label: "Cost, high to low" },
    { id: "cost-asc", label: "Cost, low to high" },
    { id: "status", label: "Status" },
    { id: "kind", label: "Type" },
    // (THE DATE ORDERS (owner, 2026-11-22 09:59 UTC+2: "we could create an option on the Inventory, to place the tiles or their rows in its table in a chronological
    // order"): by start date, a card with none last, then by name. The cards' own numbers never change; only the Inventory's view is ordered.)
    { id: "date-asc", label: "Date, earliest first" },
    { id: "date-desc", label: "Date, latest first" }
];

/** A cost that is a share of revenue (% of Rev): its amount is a percentage, never money. */
export const isPercentRow = (row: FloorRow) => row.frequency === "percent-revenue";

/** A figure with no currency sign: at most two decimals, and two where it has any (9.40, never 9.4). */
export const amountText = (amount: number) => amount.toLocaleString(undefined, Number.isInteger(amount) ? { maximumFractionDigits: 0 } : { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** The cost order's frequencies, from the one-time to the share of revenue. */
const COST_ORDER = ["one-time", "annually", "quarterly", "monthly", "per-unit", "per-project", "percent-revenue"];
/** The kinds in the order Include lists them. */
const INCLUDE_ORDER: FloorKind[] = ["founder", "resource", "activity", "partner", "provider", "legal"];

export function sortFloor(rows: readonly FloorRow[], sort: string): FloorRow[] {
    const list = [...rows];
    const byName = (a: FloorRow, b: FloorRow) => a.name.localeCompare(b.name, undefined, { sensitivity: "base" });
    // (BY FREQUENCY FIRST, THEN THE AMOUNT AS ENTERED -- one-time, yearly, quarterly, monthly, per unit, per project, a share of revenue --, so a figure is only
    // ranked against figures of its own kind (owner, 2026-11-13 16:50); rows without a cost go last.)
    const group = (row: FloorRow) => row.amount === null ? COST_ORDER.length + 1 : COST_ORDER.indexOf(row.frequency) < 0 ? COST_ORDER.length : COST_ORDER.indexOf(row.frequency);
    const byCost = (direction: 1 | -1) => (a: FloorRow, b: FloorRow) =>
        group(a) - group(b) || (a.amount !== null && b.amount !== null ? direction * (a.amount - b.amount) : 0) || byName(a, b);
    switch (sort) {
        case "name-asc": return list.sort(byName);
        case "name-desc": return list.sort((a, b) => byName(b, a));
        case "cost-desc": return list.sort(byCost(-1));
        case "cost-asc": return list.sort(byCost(1));
        // (Rows with no status -- suppliers, founders, legal expenses -- after those with one.)
        case "status": return list.sort((a, b) => Number(!a.statusLabel) - Number(!b.statusLabel) || a.statusLabel.localeCompare(b.statusLabel) || byName(a, b));
        case "date-asc":
        case "date-desc": {
            const direction = sort === "date-asc" ? 1 : -1;
            return list.sort((a, b) => Number(!a.start) - Number(!b.start) || (a.start && b.start ? direction * a.start.localeCompare(b.start) : 0) || byName(a, b));
        }
        case "kind": return list.sort((a, b) => INCLUDE_ORDER.indexOf(kindClass(a)) - INCLUDE_ORDER.indexOf(kindClass(b)) || byName(a, b));
        default: return list;
    }
}

export interface FloorFilter {
    /** The kinds shown; the Workspace and the Founders start out left off. */
    kinds: ReadonlySet<FloorKind>;
    /** "" = anywhere; else the ONE top-level place chosen first (step 1 of Belongs to). */
    place: "" | "legal" | "infrastructure" | "offering";
    /** Within that place, the groups ticked to narrow it (step 2); none ticked = the whole place. */
    groups: readonly string[];
    /** Step 3 (Resources ticked): the categories of resources ticked (Utilities, Workstation ...). */
    categories: readonly string[];
    /** Step 4: the groups ticked, the subsections of the ticked categories (Software, Digital Services ...), as subgroupKey. */
    subgroups: readonly string[];
    /** Within that place, the kinds ticked (Resources, Activities, Partners, Providers); none ticked = all. Together with the groups: both must hold. */
    placeKinds: readonly FloorType[];
    sort: string;
    status: string;
    frequency: string;
    min: string;
    max: string;
    /** Only the rows that are connected to another. */
    connectedOnly: boolean;
    /** ISOLATES THE COSTS: only the tiles that have an expense (a price, or a Workspace's deposit); the cost order and range then apply to them. */
    costsOnly: boolean;
    /** ONLY THE CHANNEL EXPENSES: the cards a Customer Channel holds (the Channel Costs set-up). */
    channelsOnly: boolean;
    /** Under Offering (Belongs to): the Offerings ticked (ids); a card is shown when it serves one of them. None ticked: every Offering. */
    offerings: readonly string[];
    /** Under Offering (Belongs to): the journey stages ticked (their names: Discover, Evaluation ...); a card is shown when a channel uses it at one of them. None
     *  ticked: every stage (owner, 2026-11-14 11:51: "add Journey Stages (and the ALL as the default), make it to work like the Offering"). */
    stages: readonly string[];
}

export const DEFAULT_FLOOR_FILTER: FloorFilter = {
    kinds: new Set<FloorKind>(["resource", "activity", "partner", "provider", "founder", "legal"]),
    place: "", groups: [], categories: [], subgroups: [], placeKinds: [], sort: "page", status: "", frequency: "", min: "", max: "", connectedOnly: false, costsOnly: false, channelsOnly: false, offerings: [], stages: []
};

/** The top-level places, in the order Belongs to offers them. */
export const FLOOR_PLACES: readonly { id: FloorTone; label: string }[] = [
    { id: "legal", label: "Legal" },
    { id: "infrastructure", label: "Infrastructure" },
    { id: "offering", label: "Offering" }
];

/** The place a row belongs to in the funnel: the Channel belongs to the Offering (its cards are a TYPE of the Offering's), a legal expense to Legal. */
export const placeOf = (row: FloorRow): "legal" | "infrastructure" | "offering" => row.tone === "channel" ? "offering" : row.tone;

/** The ONE group of its place a row belongs to (the group the page names: Utilities, Resources, Partners ...; a legal expense's is "Expenses"). */
export const groupOf = (row: FloorRow) => row.tone === "legal" ? (row.path[2] ?? row.path[1] ?? "") : (row.path[1] ?? "");

/** The TYPES a place can be filtered by, directly under the places: the Founders, then Resources, Activities, Partners & Suppliers, and the Channel's cards. */
export type FloorType = FloorKind | "channel";
const PLACE_KINDS: readonly FloorType[] = ["founder", "resource", "activity", "partner", "provider", "channel"];

/** The kind of a row (the Workspace cards are resource cards: the Resources kind; the Founders are a kind of their own). */
export const kindClass = (row: FloorRow): FloorKind => row.kind;

/** The type of a row: the kind it is, or "channel" for a card in the Customer Channel's colour (made by a channel, or generated by one). */
export const typeClass = (row: FloorRow): FloorType => row.tone === "channel" ? "channel" : kindClass(row);

/** The types the tiles of one place actually have, in that order (step 2 of Belongs to). */
export function floorPlaceKinds(rows: readonly FloorRow[], place: "" | "legal" | "infrastructure" | "offering"): FloorType[] {
    return place === "" ? [] : PLACE_KINDS.filter(kind => rows.some(row => placeOf(row) === place && typeClass(row) === kind));
}

/**
 * The CATEGORY a row stands in: a resource's (Utilities, Workstation ...), an activity's (Operational, Production ... or one the user made), a
 * partner's or provider's (Partners, Providers ... or one the user made). A row of the Offering's own resources has none but the kind itself.
 */
export const categoryOf = (row: FloorRow) => row.kind === "activity" ? (row.path[2] ?? "") : groupOf(row);

/**
 * The categories of the kinds ticked in one place (step 3 of Belongs to: Category), whichever kind: the resources' (Utilities, Workstation,
 * Equipment, Digital Infrastructure, Workspace, Founders), the activities' and the partners'/providers'. With no kind ticked, those of all four.
 * (An Offering's own "Resources" and "Activities" groups are the kind itself, not a category.)
 */
export function floorCategories(rows: readonly FloorRow[], place: "" | "legal" | "infrastructure" | "offering", kinds: readonly FloorType[] = []): string[] {
    if (place === "") {
        return [];
    }
    const asked = kinds.length > 0 ? kinds : PLACE_KINDS;
    const found = [...new Set(rows
        .filter(row => placeOf(row) === place && row.kind !== "legal" && row.kind !== "founder" && asked.includes(typeClass(row)) && categoryOf(row) !== ""
            // (An Offering's own "Resources" and "Activities" are the kind itself; the Channel's cards have no other, so theirs are kept.)
            && (typeClass(row) === "channel" || (categoryOf(row) !== "Resources" && categoryOf(row) !== "Activities")))
        .map(categoryOf))];
    // The Workspace is always the first category of the resources; the others keep the order the page gives them.
    return [...found.filter(category => category === "Workspace"), ...found.filter(category => category !== "Workspace")];
}

/** The key of a group (a subsection) of a category: the same name can stand in two categories. */
export const subgroupKey = (category: string, group: string) => category + "\u0001" + group;

/** The subsection a row stands in, inside its category ("" where the category has none: the Workspace, the Founders). */
export const subgroupOf = (row: FloorRow) => row.tone === "channel" ? "Channel" : row.kind === "activity" ? "" : row.path[2] ?? "";

/** The category a group is a group OF, in the funnel's keys: the group the page names, but for a Channel card its category (Channel is a group of that category). */
const groupKeyOf = (row: FloorRow) => row.tone === "channel" ? categoryOf(row) : groupOf(row);

/** Step 4: the groups (subsections) of the ticked categories only, each once, as { key, label }. */
export function floorSubgroups(rows: readonly FloorRow[], place: "" | "legal" | "infrastructure" | "offering", categories: readonly string[]): { key: string; label: string }[] {
    if (place === "" || categories.length === 0) {
        return [];
    }
    const found = new Map<string, string>();
    rows.forEach(row => {
        const own = typeClass(row) === "resource" || typeClass(row) === "channel";
        if (placeOf(row) === place && own && categories.includes(groupKeyOf(row)) && subgroupOf(row) !== "") {
            found.set(subgroupKey(groupKeyOf(row), subgroupOf(row)), subgroupOf(row));
        }
    });
    return [...found].map(([key, label]) => ({ key, label }));
}

/** The groups that are not resources' (a legal expense's "Expenses"): shown under their place whatever is ticked. */
export function floorGroups(rows: readonly FloorRow[], place: "" | "legal" | "infrastructure" | "offering"): string[] {
    if (place === "") {
        return [];
    }
    return [...new Set(rows.filter(row => placeOf(row) === place && row.kind === "legal").map(groupOf))];
}

export function filterFloor(rows: readonly FloorRow[], filter: FloorFilter): FloorRow[] {
    const min = filter.min.trim() ? parseAmount(filter.min) : null;
    const max = filter.max.trim() ? parseAmount(filter.max) : null;
    return rows.filter(row => {
        // (The Workspace is included with the Resources.)
        if (!filter.kinds.has(kindClass(row))) {
            return false;
        }
        if (filter.channelsOnly && !row.channel) {
            return false;
        }
        if (filter.offerings.length > 0 && !(row.offeringIds ?? []).some(id => filter.offerings.includes(id))) {
            return false;
        }
        if (filter.stages.length > 0 && !(row.channel?.stages ?? []).some(stage => filter.stages.includes(stage))) {
            return false;
        }
        if (filter.place !== "" && placeOf(row) !== filter.place) {
            return false;
        }
        // (A channel's card is of its own kind too: Resources holds the channel's resources, as Include does.)
        if (filter.placeKinds.length > 0 && !filter.placeKinds.includes(typeClass(row)) && !filter.placeKinds.includes(row.kind as FloorType)) {
            return false;
        }
        if (filter.categories.length > 0 && !filter.categories.includes(categoryOf(row))) {
            return false;
        }
        // (A category with groups ticked is narrowed to them; one with none ticked is shown whole.)
        if (filter.subgroups.some(key => key.startsWith(groupKeyOf(row) + "\u0001")) && !filter.subgroups.includes(subgroupKey(groupKeyOf(row), subgroupOf(row)))) {
            return false;
        }
        if (filter.groups.length > 0 && !filter.groups.includes(groupOf(row))) {
            return false;
        }
        // (A finished activity is hidden unless the Completed status is asked for.)
        if (row.status === "completed" && filter.status !== "completed") {
            return false;
        }
        if (filter.status && row.status !== filter.status) {
            return false;
        }
        if (filter.frequency && row.frequency !== filter.frequency) {
            return false;
        }
        if (filter.costsOnly && row.amount === null) {
            return false;
        }
        if (min !== null || max !== null) {
            // (A share of revenue is a percentage: it is in no range of money.)
            if (row.amount === null || isPercentRow(row) || (min !== null && row.amount < min) || (max !== null && row.amount > max)) {
                return false;
            }
        }
        return !filter.connectedOnly || row.links.length > 0;
    });
}
