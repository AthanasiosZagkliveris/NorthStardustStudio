import { describe, expect, it } from "vitest";

import { maskDateText } from "./DateCellInput.tsx";

// The slashes of a date cell are fixed (layout rules, s15): only figures are typed.
describe("maskDateText", () => {

    it("puts a slash after each full part", () => {
        expect(maskDateText("17")).toBe("17/");
        expect(maskDateText("1712")).toBe("17/12/");
        expect(maskDateText("17121986")).toBe("17/12/1986");
    });

    it("keeps the slashes when they are taken out", () => {
        expect(maskDateText("171286")).toBe("17/12/86");
        expect(maskDateText("17/121986")).toBe("17/12/1986");
    });

    it("pads one figure when a slash is typed after it", () => {
        expect(maskDateText("1/")).toBe("01/");
        expect(maskDateText("1/2/2027")).toBe("01/02/2027");
        expect(maskDateText("1-2-2027")).toBe("01/02/2027");
        expect(maskDateText("01.02.2027")).toBe("01/02/2027");
    });

    it("leaves out letters, extra slashes and extra figures", () => {
        expect(maskDateText("17//")).toBe("17/");
        expect(maskDateText("a1b7")).toBe("17/");
        expect(maskDateText("17/12/19861")).toBe("17/12/1986");
        expect(maskDateText("")).toBe("");
    });

});

describe("maskDateText without padding", () => {

    it("keeps a short part short so the next figure joins it", () => {
        expect(maskDateText("05/1/2027", false)).toBe("05/1/2027");
        expect(maskDateText("05/12/2027", false)).toBe("05/12/2027");
        expect(maskDateText("17/1", false)).toBe("17/1");
    });

});
