import type { BusinessEngagementValue, BusinessSegmentEngagementValue } from "./answers/AnswerUtils.ts";

/*
    WHERE A SEGMENT'S ACTIONS STAND IN THE CUSTOMER CHANNEL TABLE.

    The table is read down as it is drawn: Channel Category, channel,
    journey stage, action line. Every DISTINCT action takes the next
    number of that walk the first time it appears -- its TOTAL ACTION
    ORDER NUMBER, "#12" -- and every other placement of a shared action
    shows that same number, so the numbers run 1..N with no gaps. The
    numbers are a property of the data, not of what is drawn: folding a
    category or isolating some rows renumbers nothing.

    Also here, because they read the same walk: which actions are shared
    (placed in more than one row), the colour each shared action and
    each linked resource is given, and the channels that hold an action.
*/

/** How many hues each palette has (global.css, --shared-hue-1..6 and --resource-hue-1..6). */
const MARK_PALETTE = 6;

/**
 * What a mark is drawn in once the hues are used up: the first six are
 * solid, the next six the same hues in diagonal STRIPES with a contrasting
 * second colour, the next six in a CROSS-HATCH of it, then round again.
 */
const MARK_PATTERNS = ["solid", "stripes", "hatch"] as const;
type MarkPattern = typeof MARK_PATTERNS[number];

interface ActionPlacement {
    actionId: string;
    channelId: string;
    stage: string;
    line: number;
    /** 1..N over the Segment's distinct actions, in table order: every placement of a shared action has the same. */
    order: number;
}

/** Every placement of the Segment's actions, in the table's order. */
export function actionPlacements(segment: BusinessSegmentEngagementValue): ActionPlacement[] {
    const categories: string[] = [];
    for (const channel of segment.channels) {
        if (!categories.includes(channel.category)) {
            categories.push(channel.category);
        }
    }
    const placements: ActionPlacement[] = [];
    const numbers = new Map<string, number>();
    for (const category of categories) {
        // A channel with no category yet is not drawn (the table shows the category row alone).
        if (category.trim().length === 0) {
            continue;
        }
        for (const channel of segment.channels.filter(candidate => candidate.category === category)) {
            for (const stage of channel.stages) {
                (channel.actionIds[stage] ?? []).forEach((actionId, line) => {
                    if (!numbers.has(actionId)) {
                        numbers.set(actionId, numbers.size + 1);
                    }
                    placements.push({ actionId, channelId: channel.id, stage, line, order: numbers.get(actionId) ?? 0 });
                });
            }
        }
    }
    return placements;
}

/**
 * An action's number (the same wherever it stands; asked by channel for
 * the resource cards, which read their channel's rows).
 */
export function orderIn(placements: readonly ActionPlacement[], actionId: string, channelId: string): number | undefined {
    return (placements.find(entry => entry.actionId === actionId && entry.channelId === channelId)
        ?? placements.find(entry => entry.actionId === actionId))?.order;
}

/** The hue (0..5) of a place in a palette. */
export function markHue(place: number): number {
    return place % MARK_PALETTE;
}

/** The pattern of a place in a palette: solid for 0..5, stripes 6..11, cross-hatch 12..17, then round again. */
export function markPattern(place: number): MarkPattern {
    return MARK_PATTERNS[Math.floor(place / MARK_PALETTE) % MARK_PATTERNS.length];
}

/** The classes a mark of this place carries: its hue (global.css, .tint-shared-N / .tint-resource-N) and, past six, its pattern (.tint-pattern-stripes / -hatch). */
export function markTint(kind: "shared" | "resource", place: number): string {
    const pattern = markPattern(place);
    return "tint-" + kind + "-" + (markHue(place) + 1) + (pattern === "solid" ? "" : " tint-pattern-" + pattern);
}

/** Which place in the resource palette each resource of the Segment takes: its position among those linked. */
export function resourceColours(engagement: BusinessEngagementValue, segmentId: string): Map<string, number> {
    const ids = [...new Set(engagement.channelResources
        .filter(link => link.segmentId === segmentId)
        .map(link => link.resourceId))];
    return new Map(ids.map((id, index) => [id, index]));
}

