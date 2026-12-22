import { describe, expect, it } from "vitest";
import { fittingCodes, kindFitsCodes, kindsFromCode, offeringKindOf, offeringOrder } from "./OfferingActivities";

describe("the Offerings against the activity codes (2026-12-18, G3 and G8)", () => {
    it("reads what each code fits, in each scheme family", () => {
        expect(kindsFromCode("GB", "13921")).toEqual(["physical"]);
        expect(kindsFromCode("GB", "85520")).toEqual(["classes"]);
        expect(kindsFromCode("IE", "85.52")).toEqual(["classes"]);
        expect(kindsFromCode("US", "541512")).toEqual(["digital", "service"]);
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
        // (A Service left unticked: an education code covers it, a class being a service too.)
        expect(kindFitsCodes("GB", ["13921", "85520"], "Service", undefined)).toBe(true);
        expect(kindFitsCodes("GB", ["13921"], "Service", undefined)).toBe(false);
        expect(kindFitsCodes("US", ["541512"], "Service", undefined)).toBe(true);
        // A code the table says nothing of, or no code, never holds an Offering back.
        expect(kindFitsCodes("GB", ["10710"], "Service", "classes")).toBe(true);
        expect(kindFitsCodes("GB", [], "Service", "classes")).toBe(true);
        expect(fittingCodes("GB", "classes").map(entry => entry.code)).toEqual(["85520", "85510", "85590"]);
        expect(fittingCodes("GB", "classes", ["85520"])[0]).toEqual({ code: "85510", title: "Sports and recreation education" });
    });
    it("narrows the Types to those clear codes cover, keeps a saved one, and starts where only one fits (N1, 2026-12-23)", () => {
        expect(offeringOrder("GB", ["13921"])).toEqual({ types: ["Physical product"], typeStart: "Physical product" });
        expect(offeringOrder("GB", ["13921", "85520"]).types).toEqual(["Physical product", "Service"]);
        expect(offeringOrder("US", ["541512"]).types).toEqual(["Digital product", "Service"]);
        expect(offeringOrder("GB", ["13921"], "Service").types).toEqual(["Physical product", "Service"]);
        expect(offeringOrder("GB", ["13921", "99999"]).types).toEqual(["Physical product", "Digital product", "Service"]);
        expect(offeringOrder("GB", []).types).toEqual(["Physical product", "Digital product", "Service"]);
        expect(offeringOrder("GB", ["13921", "85520"]).typeStart).toBeUndefined();
        expect(offeringOrder("GB", ["85520"]).types[0]).toBe("Service");
    });
});
