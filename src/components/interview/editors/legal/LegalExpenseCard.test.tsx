import { PreferencesService } from "../../../../services/PreferencesService.ts";
import { afterEach, describe, expect, it } from "vitest";
import { useState } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";

import LegalEntityEditor from "../LegalEntityEditor";
import { asLegalEntityValue, createLegalEntityExpense } from "../../../../framework/engine/answers/AnswerUtils";
import { asFinancialFoundationValue, consolidateCosts } from "../../../../framework/engine/financial/FinancialModel";
import { asBusinessCapabilityValue } from "../../../../framework/engine/answers/AnswerUtils";

/* H5: a Legal Entity expense has a Date after its name, pays for exactly one registration, and is no place for insurance. */

afterEach(cleanup);

const entity = (expenses: object[]) => asLegalEntityValue({
    organisation: { country: "GB" },
    formation: { status: "registered", registrationNumber: "12345678", date: "2020-02-01" },
    expenses
});

describe("the Legal Entity expense in the value", () => {

    it("has a Date, read as an ISO date", () => {
        expect(createLegalEntityExpense().date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
        expect(asLegalEntityValue({ expenses: [{ id: "e", name: "Filing", date: "2027-03-15" }] }).expenses[0].date).toBe("2027-03-15");
        expect(asLegalEntityValue({ expenses: [{ id: "e", name: "Filing", date: "March" }] }).expenses[0].date).toBe("");
    });

    it("links exactly one card: an earlier answer with several keeps the first, and a fee whose card is gone becomes a card (one fee per card, 2026-12-28)", () => {
        expect(asLegalEntityValue({ requirements: [{ id: "a", name: "Licence" }], expenses: [{ id: "e", links: ["a", "b"] }] }).expenses[0].links).toEqual(["a"]);
        expect(asLegalEntityValue({ expenses: [{ id: "e", name: "Agent fee", links: ["a", "b"] }] }).expenses[0].links).toEqual(["requirement-from-e"]);
    });

    it("a one-time expense falls in the month of its own date, else the month of the formation", () => {
        const sources = (expenses: object[]) => ({ legalEntity: entity(expenses), capability: asBusinessCapabilityValue(undefined), resourceGroupLabels: {}, subsectionLabels: {}, currency: "GBP", foundersLinked: false });
        const lines = consolidateCosts(asFinancialFoundationValue({}), sources([
            { id: "dated", name: "Filing fee", cost: "100", frequency: "One time", date: "2027-05-10" },
            { id: "undated", name: "Agent fee", cost: "50", frequency: "One time" }
        ]));
        expect(lines.find(line => line.id === "legal-dated")!.month).toEqual({ month: "05", year: "2027" });
        expect(lines.find(line => line.id === "legal-undated")!.month).toEqual({ month: "02", year: "2020" });
    });

});

describe("the Legal Entity expense card", () => {

    function open(expenses: object[]) {
        let latest: unknown;
        function Harness() {
            const [value, setValue] = useState<unknown>(entity(expenses));
            latest = value;
            return <LegalEntityEditor value={value} onChange={setValue} />;
        }
        render(<Harness />);
        for (const arrow of screen.queryAllByRole("button", { name: /^Maximise/ })) {
            fireEvent.click(arrow);
        }
        return () => asLegalEntityValue(latest);
    }

    it("sets the Date straight after the name, before the Cost", () => {
        open([{ id: "e", name: "Filing fee" }]);
        const date = screen.getByLabelText("Expense 1 date");
        const cost = screen.getByLabelText("Expense 1 cost");
        expect(date.compareDocumentPosition(cost) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    });

    it("draws the Frequency filling its place beside the Cost, as the cost row's Frequency in the other floated cards (owner, 2026-12-09)", () => {
        open([{ id: "e", name: "Filing fee" }]);
        const frequency = screen.getByRole("button", { name: /^Expense 1 frequency/ });
        expect(frequency.closest(".option-picker")?.getAttribute("data-size")).toBe("full");
    });

    it("types the Date into the expense", () => {
        const value = open([{ id: "e", name: "Filing fee" }]);
        // (The date cell: typed as the reader's format shows it, taken on leaving the box.)
        const cell = screen.getByLabelText("Expense 1 date");
        fireEvent.change(cell, { target: { value: PreferencesService.getDateFormat() === "US" ? "03/15/2027" : "15/03/2027" } });
        fireEvent.blur(cell);
        expect(value().expenses[0].date).toBe("2027-03-15");
    });

    it("asks no linked registration: the fee sits on its card (one fee per card, owner 2026-12-28), and one with no card is given one", () => {
        const value = open([{ id: "e", name: "Filing fee" }]);
        expect(screen.queryAllByRole("button", { name: /^Expense 1 linked registration/ })).toHaveLength(0);
        expect(value().requirements.find(requirement => requirement.id === "requirement-from-e")).toMatchObject({ name: "Filing fee", type: "filing", offerInExpenses: true });
        expect(value().expenses[0]).toMatchObject({ links: ["requirement-from-e"], fromRequirement: "requirement-from-e" });
    });

    it("keeps insurance out: its help sends insurance, licences and certificates to Documents & Rights", () => {
        open([{ id: "e", name: "Filing fee" }]);
        expect(document.body.textContent).not.toMatch(/insurance\s*,?\s*(and)?\s*the\s*like/i);
    });

});

describe("a card a legal rule made, with no official fee (owner, 2026-12-29)", () => {

    it("does not open its Fees: no empty Price and Frequency", () => {
        render(<LegalEntityEditor
            value={asLegalEntityValue({
                organisation: { country: "GB" },
                formation: { status: "registered", registrationNumber: "12345678", date: "2020-02-01" },
                requirements: [
                    { id: "accounts", type: "filing", name: "Annual accounts to Companies House", rule: "GB3" },
                    { id: "own", type: "filing", name: "Own filing" }
                ]
            })}
            onChange={() => undefined}
            asTiles
        />);
        fireEvent.click(document.querySelector("[data-tile=legal-entity-registrations]")!);
        const feesOf = (card: RegExp) => {
            fireEvent.click(screen.getByRole("button", { name: card }));
            const tick = screen.getByRole("checkbox", { name: /^Fees/ }) as HTMLInputElement;
            return tick.checked;
        };
        expect(feesOf(/Card \d+: Annual accounts to Companies House/)).toBe(false);
        cleanup();
    });

    it("opens the Fees of a card the founder adds of a Type that has them", () => {
        render(<LegalEntityEditor
            value={asLegalEntityValue({ organisation: { country: "GB" }, requirements: [{ id: "own", type: "filing", name: "Own filing" }] })}
            onChange={() => undefined}
            asTiles
        />);
        fireEvent.click(document.querySelector("[data-tile=legal-entity-registrations]")!);
        fireEvent.click(screen.getByRole("button", { name: /Card \d+: Own filing/ }));
        expect((screen.getByRole("checkbox", { name: /^Fees/ }) as HTMLInputElement).checked).toBe(true);
    });

});

describe("which card chooses its Type, and its Start date (owner, 2026-12-31)", () => {

    const Lumenlike = ({ onValue }: { onValue: (value: unknown) => void }) => {
        const [value, setValue] = useState<unknown>(asLegalEntityValue({
            organisation: { country: "GB", legalForm: "Private company limited by shares (Ltd)" },
            formation: { status: "registered", registrationNumber: "12345678", date: "2025-02-03", additionalNumbers: [{ id: "tm", label: "UK Trade Mark", number: "UK00004012345" }] },
            cards: { tm: { startDate: "2025-02-12", notes: "Two classes." } },
            requirements: [{ id: "psc", type: "register", name: "PSC register", reference: "", notes: "", rule: "GB4" }]
        }));
        return <LegalEntityEditor value={value as never} onChange={(next) => { setValue(next); onValue(next); }} asTiles />;
    };

    it("a legal rule's card shows its Type as a record and its Start date as the registration's, not today", () => {
        render(<Lumenlike onValue={() => undefined} />);
        fireEvent.click(document.querySelector("[data-tile=legal-entity-registrations]")!);
        fireEvent.click(screen.getByRole("button", { name: /Card \d+: PSC register/ }));
        expect(screen.getByRole("textbox", { name: "PSC register type: Register" }).getAttribute("aria-readonly")).toBe("true");
        expect((screen.getByLabelText("PSC register start date") as HTMLInputElement).value).toBe("03/02/2025");
        cleanup();
    });

    it("the founder's own further number chooses its Type: another Type makes it a card of that Type, keeping what it held", () => {
        let saved: { formation: { additionalNumbers: unknown[] }; requirements: { id: string; type: string; name: string; reference: string; startDate?: string; notes: string }[] } | undefined;
        render(<Lumenlike onValue={(next) => { saved = next as typeof saved; }} />);
        fireEvent.click(document.querySelector("[data-tile=legal-entity-registrations]")!);
        fireEvent.click(screen.getByRole("button", { name: /Card \d+: UK Trade Mark/ }));
        fireEvent.click(screen.getByRole("button", { name: "UK Trade Mark type: Registration" }));
        fireEvent.click(screen.getByRole("option", { name: "Filing / Return" }));
        expect(saved!.formation.additionalNumbers).toEqual([]);
        expect(saved!.requirements.find(requirement => requirement.id === "tm")).toMatchObject({ type: "filing", name: "UK Trade Mark", reference: "UK00004012345", startDate: "2025-02-12", notes: "Two classes." });
        cleanup();
    });

});

describe("what cannot be in the Formation's date", () => {
    it("says a registered company's date is not in the future, nor after the Opening Date", async () => {
        const { formationIssues } = await import("../LegalEntityEditor.tsx");
        expect(formationIssues({ date: "2999-01-01" })).toHaveLength(1);
        expect(formationIssues({ date: "2020-05-01" }, "2020-01-01")).toHaveLength(1);
        expect(formationIssues({ date: "2020-05-01" }, "2020-09-01")).toEqual([]);
        expect(formationIssues({ date: "" }, "2020-01-01")).toEqual([]);
    });
});

describe("what a registration number may hold", () => {
    it("takes digits only, no more than the country's, where its shape is digits", async () => {
        const { registrationNumberRule, limitedRegistrationNumber } = await import("../../../../framework/engine/legal/LegalEntityJurisdictions.ts");
        const eight = registrationNumberRule("8 digits");
        expect(limitedRegistrationNumber("12a34-5678 9", eight)).toBe("12345678");
        expect(limitedRegistrationNumber("SC123456", registrationNumberRule("8 characters"))).toBe("SC123456");
        expect(limitedRegistrationNumber("SC12345678", registrationNumberRule("8 characters"))).toBe("SC123456");
        expect(limitedRegistrationNumber("12-34a567890", registrationNumberRule("EIN: 12-3456789"))).toBe("12-3456789");
        expect(limitedRegistrationNumber("HRB 123456", registrationNumberRule("HRB 12345"))).toBe("HRB 123456");
    });
});
