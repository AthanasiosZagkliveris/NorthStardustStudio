import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import SumSteps from "./SumSteps.tsx";

describe("SumSteps (Interface 9 s5, a sum reads in words; Design 2 s16, \"Reading for everyone\")", () => {

    it("reads the figure it starts from, one step a line in words with no sign, then one result last, and one sentence under it", () => {
        const { container } = render(
            <SumSteps
                caption="One sale"
                start={{ words: "Price", value: "£184" }}
                steps={[{ words: "Take away its own costs", value: "£35" }, { words: "Take away its share of the running costs", value: "£104" }]}
                result={{ words: "Left from one sale", value: "£45" }}
                note="That is 24% of the price."
            />
        );
        const rows = [...container.querySelectorAll("tr")];
        expect(rows.map(row => row.textContent)).toEqual(["Price£184", "Take away its own costs£35", "Take away its share of the running costs£104", "Left from one sale£45"]);
        expect(rows[rows.length - 1].className).toBe("sum-steps-result");
        expect(container.querySelectorAll(".sum-steps-result")).toHaveLength(1);
        expect(container.textContent).not.toMatch(/[+−]/);
        expect(container.querySelector("caption")?.textContent).toBe("One sale");
        expect(container.querySelector(".sum-steps-note")?.textContent).toBe("That is 24% of the price.");
    });

    it("draws a shortfall in the risk ink", () => {
        const { container } = render(<SumSteps start={{ words: "Price", value: "£10" }} steps={[]} result={{ words: "Lost on each sale", value: "£5" }} short />);
        expect(container.querySelector(".sum-steps-result")?.className).toContain("sum-steps-short");
    });

});
