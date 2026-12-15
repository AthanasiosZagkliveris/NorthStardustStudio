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
});
