import { describe, expect, it } from "vitest";
import { asBusinessEngagementValue, asBusinessFoundationValue } from "../answers/AnswerUtils.ts";
import { segmentIdentityOf } from "../SegmentContext.ts";
import { salesWays, salesWaysLine } from "./salesWays.ts";
import lumenText from "../../../data/examples/lumen-and-loom-studio.json?raw";
import quillText from "../../../data/examples/quillfield-automation-llc.json?raw";

/* Ways that fit (the proposal "Busy & quiet periods in the forecast", B11; Questions 18 s3): both examples' strongest ways, as the proposal worked them out. */

function example(text: string) {
    const json = JSON.parse(text) as { systems: Record<string, { responses: { sectionNumber: number; value: unknown }[] }> };
    const responses = json.systems["3"].responses;
    const foundation = asBusinessFoundationValue(responses.find(response => response.sectionNumber === 1)!.value);
    const engagement = asBusinessEngagementValue(responses.find(response => response.sectionNumber === 2)!.value);
    const identity = segmentIdentityOf((json.systems["1"].responses[2].value as { organisation: never }).organisation);
    return (segmentAt: number, name: RegExp) => {
        const segment = foundation.segments[segmentAt];
        const offering = segment.offerings.find(entry => name.test(entry.name))!;
        const demand = engagement.demand[offering.id];
        const channels = (engagement.segments.find(entry => entry.segmentId === segment.id)?.channels ?? []).filter(channel => channel.offerings.includes("*") || channel.offerings.includes(offering.id));
        return salesWays({ segment, offeringId: offering.id, identity, demand, channels });
    };
}

const lumen = example(lumenText);
const quill = example(quillText);
const scores = (ways: ReturnType<typeof salesWays>) => Object.fromEntries(ways.map(way => [way.id, way.score]));

describe("the ways that fit", () => {
    it("Lumen's throws: the studio seen, Etsy and the customer referrals lead; a throw is never a free sample", () => {
        const ways = lumen(0, /throw/i);
        // (Online 8 and Referrals 8: Online works from the first day, so it leads.)
        expect(salesWaysLine(ways)?.line).toBe("Ways that fit: Presence 9, Online 8, Referrals 8.");
        expect(scores(ways).events).toBe(7);
        expect(scores(ways).samples).toBe(0);
        expect(scores(ways).promotions).toBe(4);
    });

    it("Lumen's workshops: the studio, the customer referrals, then the ways that work from the first day", () => {
        expect(salesWaysLine(lumen(0, /workshop/i))?.line).toBe("Ways that fit: Presence 9, Referrals 8, Samples 7.");
    });

    it("Quillfield's audit: a business buyer, so no presence or promotions; the demo and the referral partners lead", () => {
        const ways = quill(0, /audit/i);
        expect(scores(ways).presence).toBe(0);
        expect(scores(ways).promotions).toBe(0);
        expect(salesWaysLine(ways)?.line).toBe("Ways that fit: Samples 8, Referrals 8, Online 7.");
        // (The retainer renews, so Repeat is certain and keeps adding.)
        expect(scores(quill(0, /retainer/i)).repeat).toBe(8);
    });
});
