import { beforeEach, describe, expect, it } from "vitest";
import { WelcomeService } from "./WelcomeService";

describe("WelcomeService (the invitation, the tours and the first-time hints, each once on a device: Interface 12)", () => {

    beforeEach(() => localStorage.clear());

    it("shows each in the web and store version until seen, then never again", () => {
        expect(WelcomeService.mustShow("invitation", "foundation")).toBe(true);
        WelcomeService.markSeen("invitation");
        expect(WelcomeService.mustShow("invitation", "foundation")).toBe(false);
        expect(WelcomeService.mustShow("tile-hint", "foundation")).toBe(true);
    });

    it("shows a tour again once forgotten (the Handbook's Show the tour again)", () => {
        WelcomeService.markSeen("organisations-tour");
        WelcomeService.forget("organisations-tour");
        expect(WelcomeService.mustShow("organisations-tour", "foundation")).toBe(true);
    });

    it("never shows in the owner's full app", () => {
        expect(WelcomeService.mustShow("invitation", "full")).toBe(false);
    });

});
