import { openNestedCard } from "./jumpTo.ts";

/*
    A CHANNEL'S CARD, OPENED FROM ANY LINK (Design 2 s10, "Every internal link opens the exact card"; owner, 2026-12-16: "The links to channels do not work
    properly"): a channel's card floats from its category's tile, which stands in the Segment's Channels & Journey dialog. Every link to a channel -- the Sales
    Forecast's channels, a card a channel made in Infrastructure & Capability, an action's number in the Inventory -- opens it this one way.
*/

/** The tile of a channel category (named by the category's first channel) or of a Journey stage ("stage-discover"), in a Segment's Channels & Journey dialog. */
export function channelTileId(segmentId: string, groupKey: string): string {
    return "channel-tile-" + segmentId + "-" + groupKey;
}

/** Opens the Segment's Channels & Journey dialog, then the channel's card from its category's tile (`firstId`: the category's first channel). */
export function openChannelCard(segmentId: string, channelId: string, firstId: string) {
    openNestedCard([segmentId + ":channels", channelTileId(segmentId, firstId)], channelId);
}
