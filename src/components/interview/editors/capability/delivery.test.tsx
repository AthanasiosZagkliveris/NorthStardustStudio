import { afterEach, describe, expect, it } from "vitest";
import { useState } from "react";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import BusinessCapabilityEditor from "../BusinessCapabilityEditor";
import { closeTile, openCard, openTile, tileButton, topDialog } from "../../../../test/interviewTestUtils";
import { asBusinessCapabilityValue, createBusinessActivity, createBusinessResourceSlot } from "../../../../framework/engine/answers/AnswerUtils";
import { stylesheet } from "../../../../test/stylesheet";


afterEach(cleanup);

describe("BusinessCapabilityEditor Delivery", () => {

    it("shows a person's hours with no unit after the box (the label names the hours)", () => {
        const base = asBusinessCapabilityValue(undefined);
        function DeliveryHarness() {
            const [value, setValue] = useState<unknown>(base);
            return (
                <BusinessCapabilityEditor
                    value={value}
                    onChange={setValue}
                    legalEntityFounders={[{ id: "f1", name: "Ann", ownership: "100", capital: "", roles: [""], experience: "" }]}
                    foundation={{ segments: [{ offerings: [{ id: "offering-1", name: "Offering One" }] }] }}
                />
            );
        }
        render(<DeliveryHarness />);
        openTile("Capacity & Delivery");
        expect(document.querySelector(".delivery-person-unit")).toBeNull();
        for (const person of document.querySelectorAll(".delivery-person")) {
            expect(person.textContent).not.toMatch(/\bh$/);
        }
    });

    it("does not draw '(founder)' or '(external)' after a person: it is in the tooltip and the input's name", () => {
        const base = asBusinessCapabilityValue(undefined);
        render(
            <BusinessCapabilityEditor
                value={base}
                onChange={() => undefined}
                legalEntityFounders={[{ id: "f1", name: "Ann", ownership: "100", capital: "", roles: [""], experience: "" }]}
                foundation={{ segments: [{ offerings: [{ id: "offering-1", name: "Offering One" }] }] }}
            />
        );
        openTile("Capacity & Delivery");
        openCard("Offering One");
        const person = document.querySelector(".delivery-card .delivery-person")!;
        expect(person.textContent).not.toMatch(/\((founder|external)\)/);
        expect(person.querySelector(".delivery-person-kind")).toBeNull();
        expect(person.querySelector(".delivery-person-name")!.getAttribute("title")).toBe("Ann (founder)");
        expect(person.querySelector("input")!.getAttribute("aria-label")).toMatch(/\(founder\)$/);
    });

    it("names a Staff card on a Delivery card as staff, not external (staff are the business's own people; Partners stay external)", () => {
        const base = asBusinessCapabilityValue(undefined);
        const staff = { ...createBusinessResourceSlot(), id: "s1", name: "Maya", category: "hr", offeringIds: ["offering-1"], hoursAvailable: "52" };
        render(
            <BusinessCapabilityEditor
                value={{ ...base, offering: { ...base.offering, resources: [staff] } }}
                onChange={() => undefined}
                legalEntityFounders={[{ id: "f1", name: "Ann", ownership: "100", capital: "", roles: [""], experience: "" }]}
                foundation={{ segments: [{ offerings: [{ id: "offering-1", name: "Offering One" }] }] }}
            />
        );
        openTile("Capacity & Delivery");
        openCard("Offering One");
        const names = [...document.querySelectorAll(".delivery-card .delivery-person-name")].map(node => node.getAttribute("title"));
        expect(names).toContain("Maya (staff)");
        expect(names).not.toContain("Maya (external)");
    });

    it("lists each Offering on the Delivery tile as a link that opens THAT Offering's Delivery card alone, floating, under the caption 'Delivery'", () => {
        const base = asBusinessCapabilityValue(undefined);
        render(
            <BusinessCapabilityEditor
                value={base}
                onChange={() => undefined}
                legalEntityFounders={[{ id: "f1", name: "Ann", ownership: "100", capital: "", roles: [""], experience: "" }]}
                foundation={{ segments: [{ offerings: [{ id: "offering-1", name: "Offering One" }, { id: "offering-2", name: "Offering Two" }] }] }}
            />
        );
        const tile = tileButton("Capacity & Delivery");
        const links = [...tile.parentElement!.querySelectorAll<HTMLElement>("button.section-tile-link")];
        expect(links.map(link => link.textContent)).toEqual(["Offering One", "Offering Two"]);
        fireEvent.click(links[1]);
        const card = screen.getByRole("dialog", { name: "Capacity & Delivery" });
        expect(card.classList.contains("floating-card-host")).toBe(true);
        expect(card.querySelector(".floating-card-caption")!.textContent).toContain("Delivery");
        expect(card.querySelectorAll(".delivery-card")).toHaveLength(1);
        expect(card.querySelector(".strategy-name-static")!.textContent).toBe("Offering Two");
    });

    it("asks LC1 on Capacity & Delivery: the Legal Entity's Gaps and Cover read in once, each ticked skill with its cover, or a link to the Activities", () => {
        const saved: unknown[] = [];
        function Harness() {
            const [value, setValue] = useState<unknown>(asBusinessCapabilityValue({
                offering: { activities: [{ ...createBusinessActivity(), id: "sell-1", name: "Call buyers", category: "sales", offeringIds: ["offering-1"], performerIds: ["f1"] }] }
            }));
            return <BusinessCapabilityEditor
                value={value}
                onChange={(next) => { saved.push(next); setValue(next); }}
                legalEntityFounders={[{ id: "f1", name: "Ann", ownership: "100", capital: "", roles: [""], experience: "" }]}
                foundersProfile={{ founders: [], teamGaps: "No one sells. No bookkeeping.", teamCover: "A mentor helps." }}
                foundation={{ segments: [{ offerings: [{ id: "offering-1", name: "Offering One" }] }] }}
            />;
        }
        render(<Harness />);
        // The migration: once, Gaps as Other rows, one a sentence; Cover as the Notes.
        const migrated = asBusinessCapabilityValue(saved.find(next => asBusinessCapabilityValue(next).skillsNeeded !== undefined));
        expect([migrated.skillsNeeded, migrated.skillsOther, migrated.skillsNotes]).toEqual([["other"], ["No one sells.", "No bookkeeping."], "A mentor helps."]);

        openTile("Capacity & Delivery");
        const dialog = topDialog();
        expect(within(dialog).getByRole("group", { name: "Which skills does the business still need?" })).toBeTruthy();
        expect((within(dialog).getByRole("textbox", { name: "Skills notes" }) as HTMLTextAreaElement).value).toBe("A mentor helps.");
        // Selling's cover is the Team of the Sales activities: Ann, a link to her card.
        fireEvent.click(within(dialog).getByRole("checkbox", { name: "Selling" }));
        expect(asBusinessCapabilityValue(saved[saved.length - 1]).skillsNeeded).toEqual(["other", "selling"]);
        const covered = [...dialog.querySelectorAll(".delivery-skill-cover")].map(line => line.textContent);
        expect(covered).toContain("Covered by: Ann");
        // Marketing has no activity with a Team: "Not covered yet", a link to the Activities.
        // (The Other rows' cover is Infrastructure's activities, with none here: one "Not covered yet" already.)
        const before = within(dialog).getAllByRole("button", { name: "Not covered yet" }).length;
        fireEvent.click(within(dialog).getByRole("checkbox", { name: "Marketing & social media" }));
        expect(within(dialog).getAllByRole("button", { name: "Not covered yet" })).toHaveLength(before + 1);
    });

    it("sets a Delivery card's order number at the card's padding edge: no box of its own to the left of it", () => {
        const css = stylesheet("section-tiles.css");
        expect(css).toMatch(/\.delivery-card \.strategy-box-head > \.strategy-box-number \{[^}]*min-width: 0;/);
        expect(css).toMatch(/\.delivery-card \.strategy-box-head > \.strategy-box-number > \.list-number \{[^}]*text-align: left;/);
    });

    it("carries no static explanation: the paragraphs sit behind the \"i\" of the hours label", () => {
        const base = asBusinessCapabilityValue(undefined);
        render(
            <BusinessCapabilityEditor
                value={base}
                onChange={() => undefined}
                legalEntityFounders={[{ id: "f1", name: "Ann", ownership: "100", capital: "", roles: [""], experience: "" }]}
                foundation={{ segments: [{ offerings: [{ id: "offering-1", name: "Offering One" }] }] }}
            />
        );
        openTile("Capacity & Delivery");
        openCard("Offering One");
        const card = document.querySelector(".delivery-card")!;
        expect(card.textContent).not.toMatch(/count against their capacity/);
        expect(card.textContent).not.toMatch(/To share the work with an external professional/);
        expect(document.body.textContent).not.toMatch(/The budgets below compare this/);
        // Delivered is a side-label row.
        expect(card.querySelector(".business-field-side")?.textContent).toMatch(/^Delivered/);
    });

});

describe("Capacity & Delivery, Questions 19 (owner, 2026-11-17)", () => {

    const founders = [{ id: "f1", name: "Ann", ownership: "100", capital: "", roles: [""], experience: "" }];
    const foundation = { segments: [{ id: "s", name: "Makers", offerings: [
        { id: "o-class", name: "Classes", category: "Service", questions: { o1: ["classes"], o3: ["once"] } },
        { id: "o-rug", name: "Rugs", category: "Physical product", questions: { o3: ["once"] } }
    ] }] };
    function Harness({ initial, onValue }: { initial: unknown; onValue?: (next: unknown) => void }) {
        const [value, setValue] = useState<unknown>(initial);
        return <BusinessCapabilityEditor value={value} onChange={(next) => { setValue(next); onValue?.(next); }} legalEntityFounders={founders} foundation={foundation} />;
    }

    it("asks DV6 for sessions (the hours then a session's), DV9 and DV10 for a product, and DV12 in place of Constraints, each tick opening its own question", () => {
        let saved: unknown;
        render(<Harness initial={{ ...asBusinessCapabilityValue(undefined), offering: { ...asBusinessCapabilityValue(undefined).offering, resources: [{ ...createBusinessResourceSlot(), id: "loom", name: "Floor loom", offeringIds: ["o-rug"] }] } }} onValue={(next) => { saved = next; }} />);
        openTile("Capacity & Delivery");
        openCard("Classes");
        expect(document.querySelector(".floating-card-host")!.textContent).toContain("Working Hours per Session, by person");
        expect(screen.queryByLabelText("Classes set-up hours for a batch")).toBeNull();
        closeTile();
        openCard("Rugs");
        expect(screen.queryByLabelText("Rugs most participants in one session")).toBeNull();
        expect(screen.getByLabelText("Rugs set-up hours for a batch")).toBeTruthy();
        // (Machines limit sales through Production activity cards now: no Equipment tick, DV7/DV8 retired; Questions 19 s4.24.)
        expect(within(screen.getByRole("group", { name: "Rugs what can hold up delivery" })).queryByLabelText("Equipment or a workspace")).toBeNull();
        fireEvent.click(within(screen.getByRole("group", { name: "Rugs what can hold up delivery" })).getByLabelText("Materials or stock from a supplier"));
        expect(asBusinessCapabilityValue(saved).delivery["o-rug"].holdUps).toContain("materials");
    });

    it("shows the session's facts from the Offering card, plans on the average of its Min and Max and costs what each one needs (DV14 to DV17; owner, 2026-12-18 07:49 UTC+2)", () => {
        let saved: unknown;
        const base = asBusinessCapabilityValue(undefined);
        const yarn = { ...createBusinessResourceSlot(), id: "yarn", name: "Yarn", group: "materials-stock", category: "materials", status: "costs", offeringIds: ["o-class"], cost: { price: "56", frequency: "per-unit", frequencyOther: "", unit: "kg", currency: "" } };
        render(<Harness initial={{ ...base, offering: { ...base.offering, resources: [yarn] }, delivery: { "o-class": { ...asBusinessCapabilityValue({ delivery: { "o-class": {} } }).delivery["o-class"], hours: { f1: "5" }, sessionLeast: "4", perSession: "6", sessionHours: "4" } } }} onValue={(next) => { saved = next; }} />);
        openTile("Capacity & Delivery");
        openCard("Classes");
        // (Participants and length are the Offering card's: one line here, linked to it; Questions 19 s4.20.)
        expect(document.querySelector(".floating-card-host")!.textContent).toContain("Each session: 4 to 6 people, 5 on average, 4 hours. Change it on the Offering card");
        expect(screen.queryByLabelText("Classes usual participants in one session")).toBeNull();
        fireEvent.change(screen.getByLabelText("Yarn each participant uses, in kg"), { target: { value: "0.1" } });
        const delivery = asBusinessCapabilityValue(saved).delivery["o-class"];
        expect(delivery.needs).toEqual({ yarn: "0.1" });
        // (The hours a participant read the average of 4 and 6: 5 hours for 5 people.)
        expect(document.querySelector(".floating-card-host")!.textContent).toContain("About 01:00 hours a participant");
        // (Each participant pays for 0.10 kg of a card priced 56 a kg; no currency in this test.)
        expect(document.querySelector(".floating-card-host")!.textContent).toContain("Yarn 5.60");
    });

    it("moves a saved Constraints text once into Other, one row a sentence", () => {
        let saved: unknown;
        const initial = { ...asBusinessCapabilityValue(undefined), delivery: { "o-rug": { ...asBusinessCapabilityValue({ delivery: { "o-rug": {} } }).delivery["o-rug"], hours: { f1: "2" }, constraints: "Three looms. Yarn takes a week." } } };
        render(<Harness initial={initial} onValue={(next) => { saved = next; }} />);
        const moved = asBusinessCapabilityValue(saved).delivery["o-rug"];
        expect([moved.constraints, moved.holdUps, moved.holdUpsOther]).toEqual(["", ["other"], ["Three looms.", "Yarn takes a week."]]);
    });

    it("says what one sale uses and the resource that limits the sales (owner, 2026-12-14 07:40 UTC+2)", () => {
        const base = asBusinessCapabilityValue(undefined);
        const initial = {
            ...base,
            offering: {
                ...base.offering,
                resources: [{ ...createBusinessResourceSlot(), id: "loom", name: "Floor loom", group: "production-machinery", offeringIds: ["o-rug"] }],
                // (The loom's Production activity card limits the sales: 12 h a week at 1 rug in 6 h = 2 a week, about 8 a month; Questions 19 s4.24.)
                activities: [{ ...createBusinessActivity(), id: "weave", name: "Weave rugs", category: "production", timing: "routine", frequency: "weekly", offeringIds: ["o-rug"], production: { unitId: "loom", hours: "12", rateUnits: "1", rateHours: "6", inputs: [] } }]
            },
            delivery: { "o-rug": { ...asBusinessCapabilityValue({ delivery: { "o-rug": {} } }).delivery["o-rug"], hours: { f1: "6" }, duration: "2" } }
        };
        render(<Harness initial={initial} />);
        openTile("Capacity & Delivery");
        openCard("Rugs");
        const card = document.querySelector(".floating-card-host")!.textContent ?? "";
        expect(card).toContain("One sale uses:Founders 06:00 hours");
        expect(card).toMatch(/Limited by(i)?: Floor loom, about 8 a month/);
    });

    it("draws the 85% mark on every bar", () => {
        expect(stylesheet("delivery.css")).toMatch(/\.delivery-budget-ceiling\{[^}]*position:absolute;/);
    });

});
