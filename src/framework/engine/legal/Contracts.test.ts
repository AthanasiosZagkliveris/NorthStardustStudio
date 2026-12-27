import { describe, expect, it } from "vitest";
import { contractLoading, contractName, contractOf } from "./Contracts.ts";

// (Questions 19 s4.28: a Staff card's contract is read from its End date and the Taskbook's weekly plan, never asked.)
describe("contractOf", () => {
    it("is fixed-term once the card has an End date, whatever the plan", () => {
        expect(contractOf("2027-03-31", [20, 20, 20, 20])).toBe("fixed-term");
        expect(contractOf("2027-03-31", [])).toBe("fixed-term");
    });

    it("waits for 4 planned weeks before naming a contract", () => {
        expect(contractOf("", [])).toBeNull();
        expect(contractOf("", [30, 30, 30, 0, 0])).toBeNull();
    });

    it("reads the same hours each week as permanent, a public holiday week included", () => {
        expect(contractOf("", [37.5, 37.5, 30, 37.5, 37.5, 37.5, 37.5, 37.5, 37.5, 37.5, 37.5, 37.5, 37.5])).toBe("permanent");
    });

    it("reads hours that change week to week as irregular", () => {
        expect(contractOf("", [8, 24, 0, 16, 32, 4, 20, 12])).toBe("irregular");
    });
});

describe("contractName and contractLoading", () => {
    it("names the irregular contract in each country's words", () => {
        expect(contractName("irregular", "GB")).toBe("Irregular hours");
        expect(contractName("irregular", "AU")).toBe("Casual");
        expect(contractName("irregular", "NZ")).toBe("Casual");
        expect(contractName("irregular", "IE")).toBe("Variable hours");
        expect(contractName("permanent", "US")).toBe("Permanent");
        expect(contractName("fixed-term", "CA")).toBe("Fixed-term");
    });

    it("adds the 25% casual loading in Australia only", () => {
        expect(contractLoading("irregular", "AU")).toBe(0.25);
        expect(contractLoading("permanent", "AU")).toBe(0);
        expect(contractLoading("irregular", "NZ")).toBe(0);
        expect(contractLoading(null, "AU")).toBe(0);
    });
});
