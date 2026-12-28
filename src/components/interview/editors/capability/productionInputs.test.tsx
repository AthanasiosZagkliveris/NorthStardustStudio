import { afterEach, describe, expect, it } from "vitest";
import { useState } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import BusinessCapabilityEditor from "../BusinessCapabilityEditor";
import { offeringCard, openTile } from "../../../../test/interviewTestUtils";
import { asBusinessCapabilityValue, createBusinessActivity, createBusinessPartner, createBusinessResourceSlot } from "../../../../framework/engine/answers/AnswerUtils";

afterEach(cleanup);

/** The Inputs list of a Production card, built as the Team's (owner, 2026-12-28 12:12 UTC+2; Questions 19 s4.26). */
describe("a Production card's Inputs list", () => {
    const founders = [{ id: "f1", name: "Ann", ownership: "100", capital: "", roles: [""], experience: "" }];
    const foundation = { segments: [{ offerings: [{ id: "o-rug", name: "Rugs" }] }] };
    const linked = { offeringIds: ["o-rug"] };
    const perUnit = (partner: ReturnType<typeof createBusinessPartner>) => ({ ...partner, cost: { ...partner.cost, frequency: "per-unit" } });
    const start = () => {
        const base = asBusinessCapabilityValue(undefined);
        return {
            ...base,
            offering: {
                ...base.offering,
                resources: [
                    { ...createBusinessResourceSlot(), id: "loom", name: "Floor loom", group: "production-machinery", ...linked },
                    { ...createBusinessResourceSlot(), id: "wool", name: "Wool", category: "materials", group: "materials-stock", providerId: "mill", ...linked },
                    { ...createBusinessResourceSlot(), id: "api", name: "Shop API", category: "digital", group: "platforms-apis", ...linked }
                ],
                providers: [
                    perUnit({ ...createBusinessPartner("Wool mill", "suppliers"), id: "mill", group: "producers-wholesalers", ...linked }),
                    perUnit({ ...createBusinessPartner("Dye works", "suppliers"), id: "dye", group: "contractors-advisers", ...linked }),
                    perUnit({ ...createBusinessPartner("Courier", "suppliers"), id: "post", group: "logistics-fulfilment", ...linked })
                ],
                activities: [{ ...createBusinessActivity(), id: "weave", name: "Weave rugs", category: "production", timing: "routine", frequency: "weekly", ...linked, production: { unitId: "loom", hours: "12", rateUnits: "1", rateHours: "6", inputs: [""] } }]
            }
        };
    };
    function Harness({ onValue }: { onValue?: (next: unknown) => void }) {
        const [value, setValue] = useState<unknown>(start());
        return <BusinessCapabilityEditor value={value} onChange={(next) => { setValue(next); onValue?.(next); }} legalEntityFounders={founders} foundation={foundation} />;
    }

    it("lists each group under its heading with its + New card line, couriers out, a supplier with a material connected listed once as the material", () => {
        render(<Harness />);
        openTile("Activities", "Production", "Weave", offeringCard());
        fireEvent.click(screen.getByRole("button", { name: /production input 1/ }));
        const options = screen.getAllByRole("option").map(option => option.textContent);
        expect(options).toEqual(["Wool", "+ New materials card", "Shop API", "+ New platform card", "+ New licence card", "Dye works", "+ New supplier card"]);
        expect(screen.getByRole("listbox").textContent).toContain("Suppliers");
    });

    it("makes a new card from its line, with the Offering ticked, and puts it in the row", () => {
        let latest: unknown;
        render(<Harness onValue={(next) => { latest = next; }} />);
        openTile("Activities", "Production", "Weave", offeringCard());
        fireEvent.click(screen.getByRole("button", { name: /production input 1/ }));
        fireEvent.click(screen.getByRole("option", { name: "+ New licence card" }));
        const value = asBusinessCapabilityValue(latest);
        const made = value.offering.resources.find(slot => slot.group === "licences")!;
        expect([made.category, made.offeringIds]).toEqual(["documents", ["o-rug"]]);
        expect(value.offering.activities.find(activity => activity.id === "weave")!.production!.inputs).toEqual([made.id]);
    });
});
