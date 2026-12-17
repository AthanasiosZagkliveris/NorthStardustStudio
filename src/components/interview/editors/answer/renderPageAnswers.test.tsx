import { afterEach, describe, expect, it, vi } from "vitest";
import type React from "react";
import { act, cleanup, render } from "@testing-library/react";

import { loadedWhenNeeded } from "./renderPageAnswers";
import { stylesheet } from "../../../../test/stylesheet";

afterEach(() => {
    cleanup();
    vi.useRealTimers();
});

/*
    NO RAIL BEFORE ITS PAGE (layout rules section 10; owner, 2026-12-17: on the first open of the Business System the bare bullets showed low on the screen for a
    moment): a part that waits for its code keeps the mark that hides the page's rails until it has arrived and the rails have placed themselves by it.
*/
describe("a part that loads when first needed", () => {

    it("hides the page's rails while it waits, and until the rails have followed it", async () => {
        vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame"] });
        let arrive: (part: { default: () => React.JSX.Element }) => void = () => {};
        const { Part } = loadedWhenNeeded<object>(() => new Promise(done => { arrive = done; }));
        const { container } = render(<Part />);
        expect(container.querySelector(".page-part-waiting")).not.toBeNull();

        await act(async () => { arrive({ default: () => <div className="business-foundation-card">page</div> }); });
        expect(container.querySelector(".business-foundation-card")).not.toBeNull();
        // (The part is drawn, but the rails have not been placed by it yet: still hidden.)
        expect(container.querySelector(".page-part-waiting")).not.toBeNull();

        await act(async () => { vi.advanceTimersToNextFrame(); vi.advanceTimersToNextFrame(); vi.advanceTimersToNextFrame(); });
        expect(container.querySelector(".page-part-waiting")).toBeNull();
    });

    it("draws at once, with no mark, once its code has arrived", async () => {
        const { Part, fetch } = loadedWhenNeeded<object>(() => Promise.resolve({ default: () => <div className="business-foundation-card">page</div> }));
        await fetch();
        const { container } = render(<Part />);
        expect(container.querySelector(".business-foundation-card")).not.toBeNull();
        expect(container.querySelector(".page-part-waiting")).toBeNull();
    });

    it("the page's rails, bullets and arrows, are not shown while the mark is on the page", () => {
        // (See-through as a whole, so the armed rail's arrows, which set their own visibility, are hidden with the bullets: owner, 2026-12-17, "I can see the top and bottom arrows".)
        expect(stylesheet("shell/bullet-rail.css")).toContain("body:has(.page-part-waiting) .bullet-rails { opacity: 0; pointer-events: none; }");
    });

});
