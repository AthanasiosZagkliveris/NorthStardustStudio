import { describe, expect, test } from "vitest";

import { createBusinessChannel, createBusinessSegmentEngagement, type BusinessSegmentEngagementValue } from "./answers/AnswerUtils.ts";
import {
    actionPlacements,
    markHue,
    markPattern,
    markTint,
    orderIn,
    resourceColours
} from "./ActionOrder.ts";

function segment(rows: Record<string, Record<string, string[]>>): BusinessSegmentEngagementValue {
    const ids = [...new Set(Object.values(rows).flatMap(stages => Object.values(stages).flat()))];
    return {
        ...createBusinessSegmentEngagement("seg"),
        actions: ids.map(id => ({ id, text: "Action " + id })),
        channels: Object.entries(rows).map(([id, actionIds]) => ({
            ...createBusinessChannel(),
            id,
            category: "Social Media",
            name: id,
            stages: Object.keys(actionIds),
            actionIds
        }))
    };
}

describe("the total action order number", () => {

    const shared = segment({
        insta: { discovery: ["reels", "plain"], support: ["answer"] },
        pin: { discovery: ["reels", "pins"] },
        mail: { evaluation: ["reels", "news"] }
    });
    const placements = actionPlacements(shared);

    test("numbers DISTINCT actions in the table's walk (channel, stage, line), 1..N with no gaps", () => {
        expect(placements.map(entry => entry.order)).toEqual([1, 2, 3, 1, 4, 1, 5]);
        expect([...new Set(placements.map(entry => entry.order))]).toEqual([1, 2, 3, 4, 5]);
    });

    test("every placement of a shared action shows the same number", () => {
        const reels = placements.filter(entry => entry.actionId === "reels").map(entry => entry.order);
        expect(reels).toEqual([1, 1, 1]);
        expect(orderIn(placements, "reels", "mail")).toBe(1);
    });

});

describe("the colour a mark takes", () => {

    test("six solid hues, then the same hues in stripes, then in a cross-hatch, then round again", () => {
        const at = (place: number) => markHue(place) + 1 + ":" + markPattern(place);
        expect([0, 1, 5].map(at)).toEqual(["1:solid", "2:solid", "6:solid"]);
        expect([6, 7, 11].map(at)).toEqual(["1:stripes", "2:stripes", "6:stripes"]);
        expect([12, 13, 17].map(at)).toEqual(["1:hatch", "2:hatch", "6:hatch"]);
        expect([18, 24].map(at)).toEqual(["1:solid", "1:stripes"]);
    });

    test("the classes: the hue, and the pattern past six", () => {
        expect(markTint("shared", 0)).toBe("tint-shared-1");
        expect(markTint("shared", 5)).toBe("tint-shared-6");
        expect(markTint("shared", 6)).toBe("tint-shared-1 tint-pattern-stripes");
        expect(markTint("resource", 13)).toBe("tint-resource-2 tint-pattern-hatch");
        expect(markTint("resource", 18)).toBe("tint-resource-1");
    });

    test("resources take places in order, with no limit", () => {
        const engagement = {
            segments: [], demand: {},
            channelResources: Array.from({ length: 8 }, (_, at) => ({ id: "l" + at, segmentId: "seg", channelId: "c0", resourceId: "r" + at, actionIds: [] }))
        };
        expect([...resourceColours(engagement as never, "seg").values()]).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
    });

});
