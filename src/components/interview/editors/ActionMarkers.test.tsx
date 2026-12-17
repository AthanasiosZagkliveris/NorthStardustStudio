import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";

import { MarkIcon } from "./ActionMarkers.tsx";

describe("MarkIcon", () => {
    it("marks an action linked to a resource with the Finance System's $, filled, never the old tag", () => {
        const { container } = render(<MarkIcon kind="money" />);
        const paths = container.querySelectorAll("path");
        expect(paths).toHaveLength(1);
        expect(paths[0].getAttribute("fill")).toBe("currentColor");
        expect(paths[0].getAttribute("d")).toMatch(/^M63\.097 32\.42/);
    });

    it("draws the $ solid: its outline stroked in the same ink, at least the link's line weight (owner, 2026-12-16 16:13 UTC: Make it solid)", () => {
        const { container } = render(<MarkIcon kind="money" />);
        const path = container.querySelector("path")!;
        expect(path.getAttribute("stroke")).toBe("currentColor");
        const scale = Number(/scale\(([\d.]+)\)/.exec(path.getAttribute("transform") ?? "")?.[1]);
        const added = Number(path.getAttribute("stroke-width")) * scale;
        // (The link's strokes are 2 units; the $'s own outline is about half a unit, so the stroke adds 1.5 to 2.5: solid, not a blot.)
        expect(added).toBeGreaterThanOrEqual(1.5);
        expect(added).toBeLessThanOrEqual(2.5);
    });
});
