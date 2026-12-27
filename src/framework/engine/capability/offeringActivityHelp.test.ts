import { describe, expect, it } from "vitest";
import { documentsPoints, madeCardDocuments, madeCardHelp, smallFirst } from "./offeringActivityHelp.ts";

describe("what an Offering-made card often needs (owner, 2026-12-27 06:56 UTC+2)", () => {
    it("lists a Service's preparation by what they have at the end", () => {
        expect(madeCardHelp("prepare", "Service", { o34: ["skill"] })?.resources[0]).toContain("equipment you teach with");
        expect(madeCardHelp("prepare", "Service", { o34: ["task"] })?.resources[0]).toContain("vacuum cleaners");
        expect(madeCardHelp("prepare", "Service", {})).toBeUndefined();
    });
    it("lists the making by the product's kind, and a common list for the rest", () => {
        expect(madeCardHelp("make", "Physical product", { o31: ["jewellery"] })?.resources).toContain("A polishing wheel");
        expect(madeCardHelp("make", "Physical product", { o31: ["pets"] })?.resources[0]).toBe("The tools and machines you make with");
        expect(madeCardHelp("write", "Digital product", { o31: ["read"], o32: ["music"] })?.team).toContain("Session musicians");
        expect(madeCardHelp("build", "Digital product", { o31: ["software"] })?.resources).toContain("App store developer accounts");
    });
});

describe("the Documents & Rights a made card's Resources \"i\" names (owner, 2026-12-27 11:03 and 11:30 UTC+2)", () => {
    it("names a Service's cover and the children check in the country's own words", () => {
        expect(documentsPoints(madeCardDocuments("prepare", "Service", { o34: ["skill"] }, "GB"))).toEqual([
            "Licences: your trade's registration, if it has one.",
            "Certificates: a DBS check for work with children.",
            "Insurances: public liability."
        ]);
        expect(documentsPoints(madeCardDocuments("prepare", "Service", { o34: ["advice"] }, "US"))).toContain("Insurances: professional indemnity.");
        expect(madeCardDocuments("prepare", "Service", {}, "GB")).toEqual([]);
    });
    it("names the music licence by country on a session card, and nothing on a card with no documents", () => {
        expect(documentsPoints(madeCardDocuments("sessions", "Service", {}, "GB"))).toEqual(["Licences: a PPL PRS music licence, when you play music."]);
        expect(madeCardDocuments("quote", "Service", {}, "GB")).toEqual([]);
    });
    it("keeps short forms in capitals and puts every other name in a small letter", () => {
        expect(smallFirst("EESS equipment registration")).toBe("EESS equipment registration");
        expect(smallFirst("A design app (often free)")).toBe("a design app (often free)");
    });
});
