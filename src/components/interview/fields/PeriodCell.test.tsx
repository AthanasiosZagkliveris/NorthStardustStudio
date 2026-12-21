import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import PeriodCell, { periodWords } from "./PeriodCell";

afterEach(cleanup);

describe("the period cell (owner, 2026-12-21: \"a single field, similar to the booking apps\")", () => {

    it("writes a period in few words", () => {
        expect(periodWords("2026-01-26", "2026-01-30")).toBe("26 to 30 Jan 2026");
        expect(periodWords("2027-08-31", "2027-09-03")).toBe("31 Aug to 3 Sep 2027");
        expect(periodWords("2026-12-30", "2027-01-02")).toBe("30 Dec 2026 to 2 Jan 2027");
        expect(periodWords("2027-02-11", "2027-02-11")).toBe("11 Feb 2027");
    });

    it("books the days with two presses: the first day, then the last, in either order", () => {
        const onChange = vi.fn();
        render(<PeriodCell from="" to="" min="2027-02-01" max="2027-02-28" ariaLabel="Book Holiday" words="Book the days" onChange={onChange} />);
        expect(screen.getByText("Book the days")).toBeTruthy();
        fireEvent.click(screen.getByRole("button", { name: "Book Holiday" }));
        const popup = screen.getByRole("dialog", { name: "Book Holiday" });
        expect(within(popup).getByText("Press the first day")).toBeTruthy();
        fireEvent.click(within(popup).getByRole("button", { name: /^14\b/ }));
        expect(within(popup).getByText("Now press the last day")).toBeTruthy();
        fireEvent.click(within(popup).getByRole("button", { name: /^11\b/ }));
        expect(onChange).toHaveBeenCalledWith("2027-02-11", "2027-02-14");
        expect(screen.queryByRole("dialog")).toBeNull();
    });
});
