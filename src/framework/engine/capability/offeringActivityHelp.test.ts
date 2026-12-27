import { describe, expect, it } from "vitest";
import { madeCardHelp } from "./offeringActivityHelp.ts";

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
