import { describe, expect, test } from "vitest";
import { asFinancialSustainabilityValue, revenueUnitsFor } from "./FinancialModel.ts";
import { competitorPriceRange } from "../choices/CompetitorQuestions.ts";

// Per follows Charged (U1, U2 of the merged time & cost plan, 2026-12-16; Questions 20, 15.7).
describe("a stream's Per, by how it is charged", () => {
    test("each charge lists only the units its price can be per, Other last", () => {
        expect(revenueUnitsFor("per-sale")).toEqual(["Product", "Order", "Session", "Participant", "Hour", "Day", "Word", "Page", "Image", "Kilogram", "Metre", "Square Metre", "Litre", "Pound", "Yard", "Square Foot", "Gallon", "Other"]);
        expect(revenueUnitsFor("per-project")).toEqual(["Project", "Day", "Hour", "Other"]);
        for (const charge of ["monthly", "quarterly", "annually"]) {
            expect(revenueUnitsFor(charge)).toEqual(["Client", "User", "Other"]);
        }
        expect(revenueUnitsFor("")).not.toContain("Subscription");
    });

    test("an earlier Subscription or Licence reads as Client, on a stream and on a competitor's range", () => {
        const page = asFinancialSustainabilityValue({ streams: [{ id: "a", unit: "Subscription" }, { id: "b", unit: "Licence" }, { id: "c", unit: "Product" }] });
        expect(page.streams.map(stream => stream.unit)).toEqual(["Client", "Client", "Product"]);
        expect(competitorPriceRange({ k15: ["300", "2400", "Subscription", "year"] })).toMatchObject({ per: "Client", often: "year" });
    });
});
