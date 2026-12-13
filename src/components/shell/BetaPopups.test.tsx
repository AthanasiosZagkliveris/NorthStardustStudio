import { afterEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

// The Beta on, as the web and store Beta builds run it.
vi.mock("../../data/edition.ts", async importOriginal => ({ ...(await importOriginal<object>()), BETA_QUESTIONNAIRE_ON: true }));

import BetaPopups from "./BetaPopups.tsx";
import { BetaQuestionnaireService } from "../../services/BetaQuestionnaireService.ts";

afterEach(() => {
    cleanup();
    localStorage.clear();
});

function openPart(part: "beginning" | "identity") {
    render(<MemoryRouter><BetaPopups /></MemoryRouter>);
    act(() => BetaQuestionnaireService.open(part));
}

// Research 8, section 1: no pop-up has the app's Notes, the founder's own tool (owner, 2026-12-12).
describe("the Beta pop-ups' Notes", () => {

    it("are not in Before you start", () => {
        openPart("beginning");
        expect(screen.getByRole("dialog", { name: "Before you start" })).toBeTruthy();
        expect(screen.queryByText("Notes")).toBeNull();
    });

    it("are not in a System's pop-up", () => {
        openPart("identity");
        expect(screen.getByRole("dialog", { name: "Identity is complete" })).toBeTruthy();
        expect(screen.queryByText("Notes")).toBeNull();
    });

});
