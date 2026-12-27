import { describe, expect, it } from "vitest";

import { employerPlaceNotes } from "./EmployerPlaceNotes";

/* WHAT THE PLACE WHERE THE BUSINESS WORKS ADDS TO THE PAY "i" (the law by place proposal P2 to P6). */

const texts = (points: ReturnType<typeof employerPlaceNotes>) => points.filter((point): point is string => typeof point === "string");

describe("the Pay \"i\" by place", () => {

    it("names each province's employer health tax line, and Quebec's own contributions", () => {
        expect(texts(employerPlaceNotes("CA", "ON", "", "")).join(" ")).toContain("$1 million");
        expect(texts(employerPlaceNotes("CA", "MB", "", "")).join(" ")).toContain("$2.25 million");
        expect(texts(employerPlaceNotes("CA", "QC", "", "")).join(" ")).toContain("QPP in place of the CPP");
        expect(employerPlaceNotes("CA", "NS", "", "")).toEqual([]);
    });

    it("names the state unemployment tax in every state, and California's ABC test there only", () => {
        expect(texts(employerPlaceNotes("US", "TX", "", "")).join(" ")).toContain("unemployment tax");
        expect(texts(employerPlaceNotes("US", "TX", "", "")).join(" ")).not.toContain("ABC");
        expect(texts(employerPlaceNotes("US", "CA", "", "")).join(" ")).toContain("ABC test");
    });

    it("names the state's payroll tax and workers' compensation, and Western Australia's own system for an employer that is not a company", () => {
        const perth = texts(employerPlaceNotes("AU", "WA", "Partnership", "")).join(" ");
        expect(perth).toContain("Western Australia's");
        expect(perth).toContain("state's own employment system");
        expect(texts(employerPlaceNotes("AU", "WA", "Proprietary Limited Company (Pty Ltd)", "")).join(" ")).not.toContain("own employment system");
    });

    it("names Ireland's Employment Regulation Order and the UK nations' farm wage orders by the main activity", () => {
        expect(texts(employerPlaceNotes("IE", "", "", "81.21")).join(" ")).toContain("Contract cleaning");
        expect(employerPlaceNotes("IE", "", "", "62.01")).toEqual([]);
        expect(texts(employerPlaceNotes("GB", "SCT", "", "01410")).join(" ")).toContain("Agricultural Wages (Scotland) Order");
        expect(employerPlaceNotes("GB", "ENG", "", "01410")).toEqual([]);
    });

    it("writes no semicolon or em dash in any text (owner, 2026-12-27)", () => {
        const all = [["CA", "QC"], ["CA", "ON"], ["US", "CA"], ["AU", "WA"]].flatMap(([country, place]) => texts(employerPlaceNotes(country, place, "Partnership", "")));
        expect(all.join(" ")).not.toMatch(/[;—]/);
    });
});
