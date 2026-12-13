import { describe, expect, it } from "vitest";
import { hyphenKept } from "./FoldList.tsx";

// (Design 2 s6, "A folded list on a card is one component": a wrapping line keeps a hyphenated word whole; owner, 2026-12-12, "Market / Pop-" + "up".)
describe("hyphenKept", () => {
    it("joins a hyphen to the letter after it", () => {
        expect(hyphenKept("Market / Pop-up")).toBe("Market / Pop-⁠up");
        expect(hyphenKept("Order-tracking page")).toBe("Order-⁠tracking page");
    });

    it("leaves a hyphen that does not stand between two letters", () => {
        expect(hyphenKept("2025-2026")).toBe("2025-2026");
        expect(hyphenKept("Studio - Shop")).toBe("Studio - Shop");
    });
});
