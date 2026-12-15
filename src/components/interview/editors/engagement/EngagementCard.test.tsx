import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";

import { EngagementBox } from "./EngagementCard.tsx";

function Folding() {
    const [open, setOpen] = useState(false);
    return <EngagementBox title="Channels That Bring Them" fold={{ open, label: "Channels That Bring Them", onToggle: () => setOpen(!open) }} bands={[<p key="a">Instagram</p>]} />;
}

describe("EngagementBox", () => {
    it("folds a box under its title band: the label arrow before the title, the bands shown once unfolded", () => {
        render(<Folding />);
        expect(screen.queryByText("Instagram")).toBeNull();
        const arrow = screen.getByRole("button", { name: "Maximise Channels That Bring Them" });
        expect(arrow.className).toContain("label-arrow");
        fireEvent.click(arrow);
        expect(screen.getByText("Instagram")).toBeTruthy();
    });
});
