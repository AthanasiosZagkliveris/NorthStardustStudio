import { afterEach, describe, expect, it } from "vitest";
import { useState } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import BusinessCapabilityEditor from "../BusinessCapabilityEditor";
import { openTile } from "../../../../test/interviewTestUtils";
import { asBusinessCapabilityValue } from "../../../../framework/engine/answers/AnswerUtils";
import { createSurvivalBudget } from "../../../../framework/engine/financial/FinancialModel";

afterEach(cleanup);

/* Questions 20 s18, "The owner's pay against it": a founder's salary under their Minimum Pay carries the red "!" on its label; the salary itself is kept. */
describe("the owner's pay against their Minimum Pay", () => {

    const ann = { id: "f1", name: "Ann", ownership: "100", capital: "", roles: [""], experience: "" };

    function renderWith() {
        let saved: unknown;
        function Harness() {
            const [value, setValue] = useState<unknown>(asBusinessCapabilityValue(undefined));
            return <BusinessCapabilityEditor value={value} onChange={(next) => { saved = next; setValue(next); }} legalEntityFounders={[ann]}
                financialFoundation={{ survival: { f1: { ...createSurvivalBudget(), lives: "family", rent: "1000" } } }} />;
        }
        render(<Harness />);
        openTile("Founders");
        return () => asBusinessCapabilityValue(saved);
    }

    const warnings = () => [...document.querySelectorAll(".business-founder-grid .info-note-warning")];

    it("warns where the salary is below it, and keeps the salary", () => {
        const saved = renderWith();
        expect(warnings()).toHaveLength(0);
        fireEvent.change(screen.getByLabelText(/^Ann salary a month/), { target: { value: "600" } });
        expect(warnings()).toHaveLength(1);
        expect(saved().founders[0].salary).toBe("600");
        fireEvent.change(screen.getByLabelText(/^Ann salary a month/), { target: { value: "1000" } });
        expect(warnings()).toHaveLength(0);
    });
});
