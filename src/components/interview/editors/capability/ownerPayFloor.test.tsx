import { afterEach, describe, expect, it } from "vitest";
import { useState } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import BusinessCapabilityEditor from "../BusinessCapabilityEditor";
import { openTile } from "../../../../test/interviewTestUtils";
import { asBusinessCapabilityValue } from "../../../../framework/engine/answers/AnswerUtils";
import { createFundingSource, createSurvivalBudget } from "../../../../framework/engine/financial/FinancialModel";

afterEach(cleanup);

/* Questions 20 s18, "The owner's pay against it": a founder's salary is never below their Minimum Pay (owner, 2026-12-14 17:33 UTC+2). */
describe("the owner's pay against their Minimum Pay", () => {

    const ann = { id: "f1", name: "Ann", ownership: "100", capital: "", roles: [""], experience: "" };

    function renderWith(loan = true) {
        let saved: unknown;
        function Harness() {
            const [value, setValue] = useState<unknown>(asBusinessCapabilityValue(undefined));
            return <BusinessCapabilityEditor value={value} onChange={(next) => { saved = next; setValue(next); }} legalEntityFounders={[ann]}
                financialFoundation={{ funding: loan ? [{ ...createFundingSource("external"), type: "bank-loan" }] : [], survival: { f1: { ...createSurvivalBudget(), lives: "family", rent: "1000" } } }} />;
        }
        render(<Harness />);
        openTile("Founders");
        return () => asBusinessCapabilityValue(saved);
    }

    it("raises a salary typed below it to it, and keeps one at or above it", () => {
        const saved = renderWith();
        const cell = () => screen.getByLabelText(/^Ann salary a month/);
        fireEvent.change(cell(), { target: { value: "600" } });
        fireEvent.blur(cell());
        expect(saved().founders[0].salary).toBe("1000.00");
        fireEvent.change(cell(), { target: { value: "1500" } });
        fireEvent.blur(cell());
        expect(saved().founders[0].salary).toBe("1500");
        // (No warning: a rule, as the staff's lowest legal wage is.)
        expect(document.querySelectorAll(".business-founder-grid .info-note-warning")).toHaveLength(0);
    });

    it("holds nothing without a loan: the budget is asked only then", () => {
        const saved = renderWith(false);
        const cell = () => screen.getByLabelText(/^Ann salary a month/);
        fireEvent.change(cell(), { target: { value: "600" } });
        fireEvent.blur(cell());
        expect(saved().founders[0].salary).toBe("600");
    });
});
