import { describe, expect, it } from "vitest";
import { asBusinessCapabilityValue, createBusinessResourceSlot } from "../answers/AnswerBusinessCapability.ts";
import { NEW_WORKSHOP, chosenWorkshop, withWorkshopChosen, workshopsOf } from "./workshopChoice.ts";

const workshop = (id: string, offeringIds: string[], offeringShares: Record<string, string> = {}) => ({ ...createBusinessResourceSlot(), id, category: "workspace", group: "workshop-storage", name: id, offeringIds, offeringShares });

describe("Which workshop? (the Offering-made cards plan, step 4)", () => {
    const base = asBusinessCapabilityValue({});
    const capability = { ...base, offering: { ...base.offering, resources: [workshop("w1", ["a"]), workshop("w2", ["c"], { c: "100" })] } };
    it("reads the card ticked for the Offering", () => {
        expect(chosenWorkshop(capability, "a")).toBe("w1");
        expect(chosenWorkshop(capability, "b")).toBe("");
    });
    it("ticks the chosen card and unticks the others, with their share", () => {
        const next = withWorkshopChosen(withWorkshopChosen(capability, "b", "w1", "B"), "c", "w1", "C");
        expect(workshopsOf(next).map(slot => [slot.id, slot.offeringIds, slot.offeringShares])).toEqual([["w1", ["a", "b", "c"], {}], ["w2", [], {}]]);
    });
    it("makes a Workshop & Storage card for A new one", () => {
        const next = withWorkshopChosen(capability, "a", NEW_WORKSHOP, "Handwoven Throws");
        expect(workshopsOf(next).map(slot => [slot.name, slot.offeringIds])).toEqual([["w1", []], ["w2", ["c"]], ["Workshop & Storage: Handwoven Throws", ["a"]]]);
    });
});
