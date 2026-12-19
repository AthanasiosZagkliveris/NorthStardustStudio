import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";

import BusinessCapabilityEditor from "../BusinessCapabilityEditor";
import { openTile } from "../../../../test/interviewTestUtils";
import { asBusinessCapabilityValue } from "../../../../framework/engine/answers/AnswerUtils";

/* The help-texts document: a category's "i" says what its groups are, under the category's name in the dialog's header. */

afterEach(cleanup);

const show = () => render(<BusinessCapabilityEditor value={asBusinessCapabilityValue(undefined)} onChange={() => undefined} />);

function noteOf(name: string): string {
    fireEvent.click(screen.getByRole("button", { name: name + ": what this means" }));
    return (document.querySelector("[role=dialog].info-note-panel, .info-note-panel, [role=dialog]:not(.section-tile-dialog)") as HTMLElement | null)?.textContent ?? document.body.textContent ?? "";
}

describe("the help of a category's header", () => {

    it("Equipment (one group in Infrastructure): the path ends on Devices & Tools, and its \"i\" says that group's text, not a general sentence", () => {
        show();
        openTile("Equipment");
        expect(document.querySelector(".dialog-heading-part-current")?.textContent).toMatch(/Devices & Tools/);
        const text = noteOf("Devices & Tools");
        expect(text).toMatch(/The devices and tools the team uses for its own work, bought or leased/);
        expect(text).not.toMatch(/Physical and digital resources the organization needs to operate/);
    });

    it("Vehicles (two groups) says one line for each", () => {
        show();
        openTile("Vehicles");
        const text = noteOf("Vehicles");
        // (The names of the groups are bold, as the Status's options are: each a name, then what it is.)
        expect(text).toMatch(/Company Vehicles: Cars and bikes the company owns or leases for general use/);
        expect(text).toMatch(/Vehicle Running Costs: Fuel and the everyday running costs of company vehicles/);
    });


});
