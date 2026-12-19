import { workspacesOf, WORKSPACE_GROUP_ID } from "../answers/AnswerUtils.ts";
import { parseAmount, parseDecimal } from "../financial/Amounts.ts";
import {
    type BusinessCapabilityValue,
    type BusinessChannelResourceValue,
    type BusinessCostValue,
    type BusinessEngagementValue,
    isCostingStatus,
    workspaceCardName
} from "../answers/AnswerUtils.ts";
import { moneyFormatter } from "../financial/FinancialModel.ts";
import { randomId } from "../answers/Readers.ts";

/*
    A CUSTOMER CHANNEL'S RESOURCES.

    What a channel needs -- a paid plan, a card reader, a stall -- is a
    Resource card on Infrastructure & Capability, where its Quantity,
    Price, Frequency and Description are entered like any resource's.
    The channel holds a link to it by id (BusinessChannelResourceValue),
    and the actions of the channel it serves. One name: the card's.

    "+ Add expenses" on a channel makes a BLANK Resource card under
    Offering's Capability › Resources, linked to the channel and its
    actions. Nothing is pre-filled from the channel: the user then
    chooses the card's Offerings, Status, Frequency and partner on
    3. Infrastructure & Capability. "+ Add expenses" makes resources
    only, never partners.

    Taking the resource off the channel deletes the card too; deleting
    the card takes it off the channel (its link then leads nowhere and
    is not shown), and undo brings it back. A resource made before in
    Infrastructure stays there, and is read and removed the same way: the
    link holds the card's id, wherever it is.

    A resource is made on ONE channel. It is linked to actions of the
    WHOLE table of its Segment (any channel's, found by total order number
    or by words), not only its own channel's. It serves the other channels
    through those actions: an action that stands in another channel's rows
    brings the resource into that channel's cell too, marked "via shared
    action" (a link to the action), and into its summary, marked
    "(shared)". The channel resources table lists those channels under the
    resource's home channel.

    Nothing is counted twice: the Financial Foundation and the Forecast
    count each resource once, from 3. Infrastructure & Capability, and
    never read these links. A channel's summary line counts what its
    resources cost, the shared ones included.
*/

/** One card on 3. Infrastructure & Capability, as a channel reads it. */
export interface CostCard {
    id: string;
    name: string;
    kind: "resource" | "workspace" | "professional" | "provider";
    /** Its section: Infrastructure, or Offering's Capability. */
    scope: "infrastructure" | "offering";
    cost: BusinessCostValue;
    /** A resource's Quantity ("" is one). */
    quantity: string;
    /** A resource's Status (the Workspace's; "" for a partner). */
    status: string;
    /** Where it is, in words: "Infrastructure → Digital Infrastructure". */
    place: string;
    /** The anchors that open it (jumpTo), the card first. */
    anchors: string[];
    /** The Offerings it serves (Offering's Capability only; [] elsewhere). */
    offeringIds: string[];
}

const PARTNER_KINDS = [
    ["professionals", "professional", "Partners"],
    ["providers", "provider", "Providers"]
] as const;

/** Every card that can hold a cost (whether it has one yet or not), in page order. */
export function capabilityCards(capability: BusinessCapabilityValue, groupLabels: Record<string, string> = {}): CostCard[] {

    const cards: CostCard[] = workspacesOf(capability).map((workspace, index): CostCard => ({
        id: workspace.id, name: workspaceCardName(index), kind: "workspace", scope: "infrastructure",
        cost: workspace.cost, quantity: "", status: workspace.status, offeringIds: [],
        place: "Infrastructure → Workspace",
        anchors: ["resource-group-workspace", "contains-workspace", "section-infrastructure-resources", "capability-infrastructure"]
    }));

    for (const [groupId, subsections] of Object.entries(capability.resources)) {
        // (The Workspace cards are the cards above.)
        if (groupId === WORKSPACE_GROUP_ID) {
            continue;
        }
        for (const subsection of subsections) {
            for (const slot of subsection.slots) {
                cards.push({
                    id: slot.id, name: slot.name, kind: "resource", scope: "infrastructure",
                    cost: slot.cost, quantity: slot.quantity, status: slot.status, offeringIds: slot.offeringIds ?? [],
                    place: "Infrastructure → " + (groupLabels[groupId] ?? groupId),
                    anchors: [slot.id, "subsection-" + groupId + "-" + subsection.id, "resource-group-" + groupId,
                        "contains-" + groupId, "section-infrastructure-resources", "capability-infrastructure"]
                });
            }
        }
    }

    for (const [list, kind, label] of PARTNER_KINDS) {
        for (const partner of capability[list]) {
            cards.push({
                id: partner.id, name: partner.name, kind, scope: "infrastructure",
                cost: partner.cost, quantity: "", status: "", offeringIds: [], place: "Infrastructure → " + label,
                anchors: [partner.id, "partners-infrastructure-" + list, "section-infrastructure-partners", "capability-infrastructure"]
            });
        }
    }

    for (const slot of capability.offering.resources) {
        cards.push({
            id: slot.id, name: slot.name, kind: "resource", scope: "offering",
            cost: slot.cost, quantity: slot.quantity, status: slot.status, offeringIds: slot.offeringIds ?? [], place: "Offering's Capability → Resources",
            anchors: [slot.id, "section-offering-resources", "capability-offering-capability"]
        });
    }

    for (const [list, kind, label] of PARTNER_KINDS) {
        for (const partner of capability.offering[list]) {
            cards.push({
                id: partner.id, name: partner.name, kind, scope: "offering",
                cost: partner.cost, quantity: "", status: "", offeringIds: partner.offeringIds ?? [], place: "Offering's Capability → " + label,
                anchors: [partner.id, "partners-offering-" + list, "section-offering-partners", "capability-offering-capability"]
            });
        }
    }

    return cards;

}

/** A card's name, or what it is while it has none. */
export function costCardName(card: CostCard): string {
    return card.name.trim() || (card.kind === "resource" ? "Unnamed resource" : "Unnamed cost");
}

/**
 * What a card costs each time: a resource's price times its Quantity;
 * null where it has no price, or is a resource or Workspace whose
 * Status is not Costs (it costs nothing here then).
 */
export function costCardAmount(card: CostCard): number | null {
    if ((card.kind === "resource" || card.kind === "workspace") && !isCostingStatus(card.status)) {
        return null;
    }
    const price = parseAmount(card.cost.price);
    if (price === null) {
        return null;
    }
    const count = parseDecimal(card.quantity);
    return count !== null && count > 0 ? Math.round(price * count * 100) / 100 : price;
}

/** How often, as a line says it: "a month", "a year", "once" (B3, approved 2026-12-15: a one-off purchase never reads as a running cost). */
export function costPeriodWords(cost: BusinessCostValue): string {
    switch (cost.frequency) {
        case "monthly": return "a month";
        case "annually": return "a year";
        case "biennially": return "every two years";
        case "one-time": return "once";
        case "quarterly": return "a quarter";
        case "per-unit": return cost.unit.trim() && cost.unit.trim() !== "unit" ? "per " + cost.unit.trim() : "per unit";
        case "per-order": return "per order";
        case "percent-revenue": return "of revenue";
        case "per-project": return "per project";
        case "other": return cost.frequencyOther.trim();
        default: return "";
    }
}

/** "£150 a month": what the card costs and how often, in its currency; "" with no price. */
export function costCardAmountText(card: CostCard, currency: string): string {
    const amount = costCardAmount(card);
    if (amount === null) {
        return "";
    }
    // (A share of revenue is a percentage, never an amount: "4% of revenue".)
    if (card.cost.frequency === "percent-revenue") {
        return amount + "% of revenue";
    }
    return [moneyFormatter(card.cost.currency || currency)(amount), costPeriodWords(card.cost)].filter(Boolean).join(" ");
}

/**
 * WHAT A CUSTOMER SOURCE'S CHANNELS COST A MONTH (Questions 18, section 3, C9, approved 2026-12-15): the running costs of the channels that bring its customers --
 * a month, a quarter over 3, a year over 12, every two years over 24 --, each card once; a one-time cost, a cost per sale or a share of revenue is not the cost of
 * winning a customer. Null where none is priced in the currency.
 */
export function channelsMonthlyCost(engagement: BusinessEngagementValue, segmentId: string, channelIds: readonly string[], cards: readonly CostCard[], currency: string): number | null {
    const months: Readonly<Record<string, number>> = { monthly: 1, quarterly: 3, annually: 12, biennially: 24 };
    const seen = new Set<string>();
    let total = 0;
    for (const channelId of channelIds) {
        for (const { card } of [...channelResourceLinks(engagement, segmentId, channelId, cards), ...sharedResourceLinks(engagement, segmentId, channelId, cards)]) {
            const amount = costCardAmount(card);
            const over = months[card.cost.frequency];
            if (seen.has(card.id) || amount === null || !over || (card.cost.currency && card.cost.currency !== currency)) {
                continue;
            }
            seen.add(card.id);
            total += amount / over;
        }
    }
    return seen.size > 0 ? Math.round(total * 100) / 100 : null;
}

/** A channel's resources whose card is there (a deleted card's are not shown). */
export function channelResourceLinks(
    engagement: BusinessEngagementValue,
    segmentId: string,
    channelId: string,
    cards: readonly CostCard[]
): { link: BusinessChannelResourceValue; card: CostCard }[] {
    return engagement.channelResources
        .filter(link => link.segmentId === segmentId && link.channelId === channelId)
        .flatMap(link => {
            const card = cards.find(candidate => candidate.id === link.resourceId);
            return card ? [{ link, card }] : [];
        });
}

/** The ids of the actions in a channel's rows (every stage). */
export function channelActionIds(engagement: BusinessEngagementValue, segmentId: string, channelId: string): string[] {
    const channel = engagement.segments.find(entry => entry.segmentId === segmentId)?.channels.find(entry => entry.id === channelId);
    return [...new Set(Object.values(channel?.actionIds ?? {}).flat())];
}

/**
 * The resources made on OTHER channels of the Segment that serve this
 * one: an action they are linked to stands in this channel's rows too
 * (whichever channel the action was first written in).
 */
export function sharedResourceLinks(
    engagement: BusinessEngagementValue,
    segmentId: string,
    channelId: string,
    cards: readonly CostCard[]
): { link: BusinessChannelResourceValue; card: CostCard }[] {
    const here = new Set(channelActionIds(engagement, segmentId, channelId));
    return engagement.channelResources
        .filter(link => link.segmentId === segmentId && link.channelId !== channelId && link.actionIds.some(id => here.has(id)))
        .flatMap(link => {
            const card = cards.find(candidate => candidate.id === link.resourceId);
            return card ? [{ link, card }] : [];
        });
}

/** The actions of a resource's link that stand in this channel's rows: the ones it serves the channel through ("via shared action"). */
export function actionsServing(
    engagement: BusinessEngagementValue,
    segmentId: string,
    channelId: string,
    link: BusinessChannelResourceValue
): string[] {
    const here = new Set(channelActionIds(engagement, segmentId, channelId));
    return link.actionIds.filter(id => here.has(id));
}

/**
 * The other channels a resource serves through its actions (their ids, in
 * table order): every channel whose rows hold one of its actions, whether
 * the action stands in the resource's own channel or only in another.
 */
export function resourceReach(engagement: BusinessEngagementValue, link: BusinessChannelResourceValue): string[] {
    const segment = engagement.segments.find(entry => entry.segmentId === link.segmentId);
    return (segment?.channels ?? [])
        .filter(channel => channel.id !== link.channelId)
        .filter(channel => Object.values(channel.actionIds).flat().some(id => link.actionIds.includes(id)))
        .map(channel => channel.id);
}

/** The channels a card is a resource of. */
export function resourceChannels(engagement: BusinessEngagementValue, resourceId: string): BusinessChannelResourceValue[] {
    return engagement.channelResources.filter(link => link.resourceId === resourceId);
}

/**
 * A FEE OR COMMISSION CARD LINKED TO ONE MORE CHANNEL ("+ Link a channel" on a card costed as a share of revenue; the channels plan, C1): it is charged on the
 * revenue paid through the channels it is linked to (CalculatedLines.ts). Nothing is made.
 */
export function withLinkedExistingCard(engagement: BusinessEngagementValue, segmentId: string, channelId: string, cardId: string): BusinessEngagementValue {
    return {
        ...engagement,
        channelResources: [...engagement.channelResources, { id: randomId("channel-resource"), segmentId, channelId, resourceId: cardId, actionIds: [], existing: true }]
    };
}

/** The resources (links whose card is there) an action is linked to, from whichever channel they were made, in the order they were made. */
export function actionResourceLinks(
    engagement: BusinessEngagementValue,
    segmentId: string,
    actionId: string,
    cards: readonly CostCard[]
): { link: BusinessChannelResourceValue; card: CostCard }[] {
    return engagement.channelResources
        .filter(link => link.segmentId === segmentId && link.actionIds.includes(actionId))
        .flatMap(link => {
            const card = cards.find(candidate => candidate.id === link.resourceId);
            return card ? [{ link, card }] : [];
        });
}

/** A card taken off one of its channels: the link goes, the card stays. */
export function withoutChannelLink(engagement: BusinessEngagementValue, linkId: string): BusinessEngagementValue {
    return { ...engagement, channelResources: engagement.channelResources.filter(link => link.id !== linkId) };
}
