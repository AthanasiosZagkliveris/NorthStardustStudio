import { beforeEach, describe, expect, it } from "vitest";
import { WelcomeService } from "./WelcomeService";

describe("WelcomeService (the welcome and the first-time hints, each once on a device: Interface 12)", () => {

    beforeEach(() => localStorage.clear());

    it("shows each in the web and store version until seen, then never again", () => {
        expect(WelcomeService.mustShow("welcome", "foundation")).toBe(true);
        WelcomeService.markSeen("welcome");
        expect(WelcomeService.mustShow("welcome", "foundation")).toBe(false);
        expect(WelcomeService.mustShow("tile-hint", "foundation")).toBe(true);
    });

    it("shows the welcome again once forgotten (the Handbook's Show the welcome again)", () => {
        WelcomeService.markSeen("welcome");
        WelcomeService.forget("welcome");
        expect(WelcomeService.mustShow("welcome", "foundation")).toBe(true);
    });

    it("never shows in the owner's full app", () => {
        expect(WelcomeService.mustShow("welcome", "full")).toBe(false);
    });

});
