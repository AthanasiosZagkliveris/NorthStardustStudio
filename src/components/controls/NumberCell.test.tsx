import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it } from "vitest";
import NumberCell, { groupedFigure } from "./NumberCell.tsx";
import { NUMBER_LIMITS, limitedNumberText, numberStep } from "./numberInput.ts";

function Box({ start }: { start: string }) {
    const [value, setValue] = useState(start);
    return <NumberCell aria-label="Price (GBP)" value={value} onChange={event => setValue(event.target.value)} />;
}

afterEach(cleanup);

describe("NumberCell", () => {
    it("is not a login field: autocomplete off and every password manager's opt-out (Design 2 s6, \"Cells are not login fields\")", () => {
        render(<Box start="" />);
        const box = screen.getByLabelText("Price (GBP)");
        expect(box.getAttribute("autocomplete")).toBe("off");
        expect(box.getAttribute("data-bwignore")).toBe("true");
        expect(box.getAttribute("data-1p-ignore")).toBe("true");
        expect(box.getAttribute("data-lpignore")).toBe("true");
        expect(box.getAttribute("data-form-type")).toBe("other");
    });

    it("groups a figure of four digits or more at rest, and leaves smaller figures and words alone", () => {
        expect(groupedFigure("5000")).toBe("5,000");
        expect(groupedFigure("1234567.5")).toBe("1,234,567.5");
        expect(groupedFigure("999")).toBe("999");
        expect(groupedFigure("12.")).toBe("12.");
        expect(groupedFigure("")).toBe("");
    });

    it("shows what was typed while it has the focus, and the grouped figure once typing ends", () => {
        render(<Box start="13000" />);
        const box = screen.getByLabelText("Price (GBP)") as HTMLInputElement;
        expect(box.value).toBe("13,000");
        fireEvent.focus(box);
        expect(box.value).toBe("13000");
        fireEvent.change(box, { target: { value: "5000" } });
        expect(box.value).toBe("5000");
        fireEvent.blur(box);
        expect(box.value).toBe("5,000");
    });

    it("takes the commas out of a figure typed with them", () => {
        render(<Box start="" />);
        const box = screen.getByLabelText("Price (GBP)") as HTMLInputElement;
        fireEvent.focus(box);
        fireEvent.change(box, { target: { value: "2,500" } });
        expect(box.value).toBe("2500");
    });

    it("takes its width step from its field, shows 2 decimals and rounds what was typed (owner, 2026-12-08)", () => {
        function Percent() {
            const [value, setValue] = useState("5.5");
            return <NumberCell aria-label="Deposit %" limits={NUMBER_LIMITS.percent} value={value} onChange={event => setValue(event.target.value)} />;
        }
        render(<Percent />);
        const box = screen.getByLabelText("Deposit %") as HTMLInputElement;
        expect(box.getAttribute("data-size")).toBe("xs");
        expect(box.getAttribute("inputmode")).toBe("decimal");
        expect(box.value).toBe("5.50");
        fireEvent.focus(box);
        expect(box.value).toBe("5.5");
        fireEvent.change(box, { target: { value: "39.258" } });
        fireEvent.blur(box);
        expect(box.value).toBe("39.26");
    });

    it("is the square box for a count of months or years", () => {
        render(<NumberCell aria-label="Months" limits={NUMBER_LIMITS.months} value="12" onChange={() => undefined} />);
        const box = screen.getByLabelText("Months");
        expect(box.getAttribute("data-size")).toBe("square");
        expect(box.getAttribute("inputmode")).toBe("numeric");
    });
    it("takes a row's count of 4 digits in the XS cell of every percent", () => {
        // (Owner, 2026-12-12: "On the resources, the units input cell should be a 4 digit (same size as the %)".)
        render(<NumberCell aria-label="Units" limits={NUMBER_LIMITS.rowCount} value="8" onChange={() => undefined} />);
        expect(screen.getByLabelText("Units").getAttribute("data-size")).toBe(numberStep(NUMBER_LIMITS.percent));
        expect(limitedNumberText("9999", "999", NUMBER_LIMITS.rowCount)).toBe("9999");
        expect(limitedNumberText("10000", "1000", NUMBER_LIMITS.rowCount)).toBe("1000");
    });
});
