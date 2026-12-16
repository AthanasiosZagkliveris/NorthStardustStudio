import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";

import { BusinessCard } from "../cards/BusinessCardFields.tsx";
import { OfferingInfo } from "./OfferingInfo.tsx";

afterEach(cleanup);

describe("An Offering's \"i\" beside its name (owner, 2026-12-15)", () => {

    it("glues the i to the shown name and opens what Foundation & Engagement records of the Offering", () => {
        const offering = { description: { scope: "12 designs in 5 colourways.", delivery: "UK delivery.", support: "" } };
        render(
            <BusinessCard kind="Offering" number={1} name="Homeware Collection" open nameInfo={<OfferingInfo name="Homeware Collection" offering={offering} />}>
                <p>Body</p>
            </BusinessCard>
        );
        const name = document.querySelector(".strategy-name-static")!;
        expect(name.querySelector(".info-note-glue")!.textContent).toBe("Collectioni");
        fireEvent.click(name.querySelector(".info-note-button")!);
        expect(screen.getByText("12 designs in 5 colourways.")).toBeTruthy();
        expect(screen.queryByText("Support & Communication")).toBeNull();
    });

    it("draws no i for an Offering with nothing recorded", () => {
        const { container } = render(<span><OfferingInfo name="Rugs" offering={{ description: { scope: "", delivery: "", support: "" } }} /></span>);
        expect(container.querySelector(".info-note")).toBeNull();
    });

});
