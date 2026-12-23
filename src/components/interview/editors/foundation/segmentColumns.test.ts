import { describe, expect, it } from "vitest";
import { leftColumnIds, type ColumnPart } from "./segmentColumns.ts";

// (O1: read down the left column then down the right, the boxes keep their order, whatever their lengths: Questions 12, the layout of the card.)

function reading(parts: ColumnPart[]): string[] {
    const left = leftColumnIds(parts);
    return [...parts.filter(part => left.has(part.id)), ...parts.filter(part => !left.has(part.id))].map(part => part.id);
}

describe("The Segment Description's columns (O1)", () => {

    it("a people Segment reads in its order", () => {
        const parts = [{ id: "demographics", weight: 9 }, { id: "user", weight: 5, withFirst: true }, { id: "geographics", weight: 2 }, { id: "purchasing", weight: 9 }, { id: "market-size", weight: 4 }];
        expect(reading(parts)).toEqual(["demographics", "user", "geographics", "purchasing", "market-size"]);
    });

    it("a business Segment reads in its order", () => {
        const parts = [{ id: "business-data", weight: 4 }, { id: "geographics", weight: 2 }, { id: "purchasing", weight: 8 }, { id: "market-size", weight: 4 }];
        expect(reading(parts)).toEqual(["business-data", "geographics", "purchasing", "market-size"]);
    });

    it("lengths that a pick would balance better still keep the order", () => {
        for (const weights of [[3, 1, 1, 3, 1], [1, 5, 1, 5, 1], [2, 9, 2, 2, 9], [6, 1, 6, 1, 1]]) {
            const parts = weights.map((weight, at) => ({ id: "box" + at, weight }));
            expect(reading(parts)).toEqual(parts.map(part => part.id));
        }
    });

});
