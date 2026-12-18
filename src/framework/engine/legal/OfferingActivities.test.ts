import { describe, expect, it } from "vitest";
import { fittingCodes, kindFitsCodes, kindsFromCode, offeringKindOf, offeringOrder } from "./OfferingActivities";

describe("the Offerings against the activity codes (2026-12-18, G3 and G8)", () => {
    it("reads what each code fits, in each scheme family", () => {
        expect(kindsFromCode("GB", "13921")).toEqual(["physical"]);
        expect(kindsFromCode("GB", "85520")).toEqual(["classes"]);
        expect(kindsFromCode("IE", "85.52")).toEqual(["classes"]);
        expect(kindsFromCode("US", "541512")).toEqual(["digital", "projects", "appointments"]);
        expect(kindsFromCode("AU", "8212")).toEqual(["classes"]);
        expect(kindsFromCode("NZ", "P821210")).toEqual(["classes"]);
        // (Food is not covered: a food code fits nothing, so nothing is held against an Offering by it.)
        expect(kindsFromCode("GB", "10710")).toEqual([]);
    });
    it("finds Lumen's Workshops outside SIC 13921, and fits them once 85520 is added; Quillfield's Offerings all fit NAICS 541512", () => {
        expect(offeringKindOf("Service", "classes")).toBe("classes");
        expect(kindFitsCodes("GB", ["13921"], "Service", "classes")).toBe(false);
        expect(kindFitsCodes("GB", ["13921"], "Physical product", undefined)).toBe(true);
        expect(kindFitsCodes("GB", ["13921", "85520"], "Service", "classes")).toBe(true);
        for (const group of ["projects", "appointments"]) {
            expect(kindFitsCodes("US", ["541512"], "Service", group)).toBe(true);
        }
        // A code the table says nothing of, or no code, never holds an Offering back.
        expect(kindFitsCodes("GB", ["10710"], "Service", "classes")).toBe(true);
        expect(kindFitsCodes("GB", [], "Service", "classes")).toBe(true);
        expect(fittingCodes("GB", "classes").map(entry => entry.code)).toEqual(["85520", "85510", "85590"]);
        expect(fittingCodes("GB", "classes", ["85520"])[0]).toEqual({ code: "85510", title: "Sports and recreation education" });
    });
    it("orders the Types and the groups, the fitting first, and starts where only one fits", () => {
        expect(offeringOrder("GB", ["13921"])).toEqual({ types: ["Physical product", "Digital product", "Service"], typeStart: "Physical product", groups: ["classes", "projects", "appointments"] });
        expect(offeringOrder("GB", ["13921", "85520"]).typeStart).toBeUndefined();
        expect(offeringOrder("GB", ["13921", "85520"]).groupStart).toBe("classes");
        expect(offeringOrder("GB", [], "business").groups).toEqual(["projects", "appointments", "classes"]);
        expect(offeringOrder("GB", [], "people").groups[0]).toBe("classes");
    });
});
