import { describe, expect, it } from "vitest";
import { settledParticipants } from "./sessionMinimum.ts";

/* Owner, 2026-12-18 23:12 UTC+2: "the max should be at least equal, but not smaller than the min. The min cannot be bigger than the max, also it cannot be zero". */
describe("Min and Max kept in order as a field is left", () => {
    it("never lets the Min be 0 or under what covers a session's costs", () => {
        expect(settledParticipants("0", "", undefined, "min")).toEqual({ min: "1", max: "" });
        expect(settledParticipants("2", "8", 5, "min")).toEqual({ min: "5", max: "8" });
    });
    it("brings a Min above the Max down to it, unless the costs need more, when the Max rises", () => {
        expect(settledParticipants("8", "5", 4, "min")).toEqual({ min: "5", max: "5" });
        expect(settledParticipants("8", "3", 5, "min")).toEqual({ min: "5", max: "5" });
    });
    it("raises a Max under the Min to the Min", () => {
        expect(settledParticipants("8", "5", 4, "max")).toEqual({ min: "8", max: "8" });
        expect(settledParticipants("4", "0", undefined, "max")).toEqual({ min: "4", max: "4" });
    });
    it("leaves empty boxes empty", () => {
        expect(settledParticipants("", "", 5, "min")).toEqual({ min: "", max: "" });
    });
});
