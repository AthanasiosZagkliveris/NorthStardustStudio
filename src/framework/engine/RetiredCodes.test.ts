import { describe, expect, it } from "vitest";

import { asBusinessFoundationValue } from "./answers/AnswerBusinessFoundation";
import { asBusinessCapabilityValue } from "./answers/AnswerBusinessCapability";
import { asFinancialSustainabilityValue } from "./financial/FinancialModel";
import { holdUpsText } from "./DemandCapacity";

/*
 * ANSWERS SAVED UNDER RETIRED CODES (Questions 6, the retired codes; the standard, "Question codes"): an older saved file still loads, each retired answer read
 * where its replacement lives or kept unread, and nothing throws. K6 (attract) and K11 (the openings' first number): Questions 14; O5, O9 and O13: Questions 16;
 * DV5 (Constraints): Questions 19, section 11; RV2 was withdrawn before it was built (Questions 20, section 7), so no file holds it.
 */
describe("answers saved under retired codes load", () => {

    const older = {
        segments: [{
            id: "s1",
            name: "Gift buyers",
            competitors: [{ id: "c1", name: "Rival", questions: { k6: ["trial"], k7: ["google"], k11: ["better:speed"], k12: ["better:speed"], k13: ["better:speed"] } }],
            offerings: [{ id: "o1", name: "Rug", questions: { o1: ["product"], o5: ["saves-time"], o9: ["warranty"], o13: ["job"] } }]
        }]
    };

    it("the Competitor's K6 (attract) and K11 read under today's numbers; the Offering's retired O1 is read into today's answers", () => {
        const value = asBusinessFoundationValue(older);
        const segment = value.segments[0];
        // K6 (attract) dropped, K7 read as K6, K11 as K10 (the older layout is told by the k11 key).
        expect(segment.competitors[0].questions?.k6).toEqual(["google"]);
        expect(segment.competitors[0].questions?.k10).toEqual(["better:speed"]);
        // O1 retired on 2026-12-22 (the Offering cards plan): its Classes & events tick is read into O34 and O25 for a Service, else dropped.
        expect(segment.offerings[0].questions?.o1).toBeUndefined();
    });

    it("DV5's Constraints text is still read as what can hold up delivery", () => {
        const value = asBusinessCapabilityValue({ delivery: { o1: { hours: { f1: "2" }, constraints: "Three looms." } } });
        expect(holdUpsText(value.delivery.o1!, () => "")).toBe("Three looms.");
    });

    it("a stray key on a revenue stream (never saved as RV2) is ignored", () => {
        const page = asFinancialSustainabilityValue({ streams: [{ id: "r1", offeringId: "o1", price: "25", rv2: ["including"] }] });
        expect(page.streams[0].price).toBe("25");
    });

});
