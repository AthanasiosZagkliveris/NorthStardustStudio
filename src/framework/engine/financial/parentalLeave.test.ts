import { describe, expect, it } from "vitest";
import { leaveNotes, maternityPayLeft, unpaidShares } from "./parentalLeave.ts";
import { costSchedule, type CostLine } from "./costs.ts";
import { employerCosts, type PayStream } from "./EmployerCosts.ts";
import { asBusinessCapabilityValue, asLegalEntityValue } from "../answers/AnswerUtils.ts";
import { asFinancialFoundationValue, consolidateCosts } from "./FinancialModel.ts";

/* LEAVE ON A STAFF CARD'S PAY (Questions 19 s4.29): Parental days stop the pay where the state pays the parent; Great Britain's Statutory Maternity Pay
   is left to the employer only past what is claimed back; holiday pay on hours that change, by country. */

const away = (from: string, to: string, kind: "parental" | "training" | "holiday" = "parental") => [{ id: "a", from, to, kind }];

describe("Parental days on the pay", () => {
    it("gives the share of each month's working days on Parental leave, and nothing for Training or Holiday", () => {
        // (A Wanaka ski-hire assistant: all of March 2027, 23 working days, then 1 to 9 April, 7 of April's 22.)
        expect(unpaidShares(away("2027-03-01", "2027-04-09"))).toEqual({ "2027-03": 1, "2027-04": 7 / 22 });
        expect(unpaidShares(away("2027-03-01", "2027-03-31", "training"))).toEqual({});
        expect(unpaidShares(away("2027-03-01", "2027-03-31", "holiday"))).toEqual({});
    });

    it("stops that share of a monthly pay line in the forecast", () => {
        const line = { counted: true, amount: 2000, frequency: "monthly", month: { month: "01", year: "2027" }, unpaid: { "2027-03": 1, "2027-04": 0.5 } } as unknown as CostLine;
        expect(costSchedule(line, { month: "01", year: "2027" }).slice(0, 5)).toEqual([2000, 2000, 0, 1000, 2000]);
    });

    it("leaves Great Britain's employer 8% of Statutory Maternity Pay, or nothing under Small Employers' Relief", () => {
        // (A Preston print shop: GBP 2,600 a month is 600 a week; 90% is 540 for 6 weeks, then GBP 194.32; 8% is left after the 92% claimed back.)
        const left = maternityPayLeft(away("2027-03-01", "2027-04-25"), 2600, 1, false);
        // (Five weeks start in March: 5 x 540 x 8%.)
        expect(left["2027-03"]).toBe(216);
        const total = Object.values(left).reduce((sum, value) => sum + value, 0);
        expect(total).toBeCloseTo((6 * 540 + 2 * 194.32) * 0.08, 1);
        expect(maternityPayLeft(away("2027-03-01", "2027-04-25"), 2600, 1, true)).toEqual({});
    });
});

describe("holiday pay on hours that change", () => {
    const START = { month: "01", year: "2027" };
    const stream = (contract: PayStream["contract"], termMonths: number | null = null): PayStream => ({ id: "card", name: "Picker", people: 1, director: false, months: Array(12).fill(1000), contract, termMonths });
    const holiday = (country: string, contract: PayStream["contract"], termMonths: number | null = null) =>
        employerCosts([stream(contract, termMonths)], { country, place: "", legalForm: "", start: START }).find(line => line.ruleId === "holiday")?.values[0] ?? 0;

    it("adds GB 12.07%, IE 8% and NZ 8% for irregular hours, and NZ 8% on a fixed term under 12 months", () => {
        expect(holiday("GB", "irregular")).toBe(120.7);
        expect(holiday("IE", "irregular")).toBe(80);
        expect(holiday("NZ", "irregular")).toBe(80);
        expect(holiday("NZ", "fixed-term", 6)).toBe(80);
        expect(holiday("NZ", "fixed-term", 12)).toBe(0);
        expect(holiday("GB", "permanent")).toBe(0);
        expect(holiday("AU", "irregular")).toBe(0);
        expect(holiday("US", "irregular")).toBe(0);
    });

    it("adds Canada's vacation pay by province on hours that change: 4%, Saskatchewan's 3/52, Ontario's where no province is known (the law by place proposal)", () => {
        // (A Regina bakery's weekend packer and a Halifax café's casual server, CA$1,000 a month on hours that change.)
        const vacation = (place: string, contract: PayStream["contract"]) =>
            employerCosts([stream(contract)], { country: "CA", place, legalForm: "", start: START }).find(line => line.ruleId === "vacation")?.values[0] ?? 0;
        expect(vacation("SK", "irregular")).toBe(57.7);
        expect(vacation("NS", "irregular")).toBe(40);
        expect(vacation("", "irregular")).toBe(40);
        expect(vacation("SK", "permanent")).toBe(0);
    });

    it("counts the holiday pay as pay for the employer's tax on it", () => {
        // (GB: 15% above GBP 416.67 a month on 1,120.70 is 105.61.)
        const ni = employerCosts([stream("irregular")], { country: "GB", place: "", legalForm: "Sole Trader", start: START, allowance: false }).find(line => line.ruleId === "ni")?.values[0];
        expect(ni).toBe(105.61);
    });
});

describe("a Staff card's Parental dates in the costs", () => {
    const linesFor = (country: string, datesAway: unknown[], pay = "2600") => {
        const base = asBusinessCapabilityValue(undefined);
        const card = { id: "assistant", name: "Assistant", status: "costs", category: "hr", group: "admin-team", startDate: "2027-01-01", offeringIds: [], datesAway,
            hoursAvailable: "160", cost: { price: pay, frequency: "monthly", frequencyOther: "", unit: "", currency: "" } };
        const capability = asBusinessCapabilityValue({ ...base, resources: { hr: [{ id: "admin-team", name: "", slots: [card] }] } });
        const foundation = { ...asFinancialFoundationValue({}), planStart: { month: "01", year: "2027" }, planYears: "1" };
        return consolidateCosts(foundation, { legalEntity: asLegalEntityValue({ organisation: { country } }), capability, resourceGroupLabels: {}, subsectionLabels: {}, currency: "EUR", foundersLinked: false });
    };
    const parental = [{ id: "p", from: "2027-03-01", to: "2027-03-31", kind: "parental" }];

    it("stops the pay where the state pays the parent (a Galway café's barista)", () => {
        const pay = linesFor("IE", parental).find(line => line.id === "assistant")!;
        expect(pay.unpaid).toEqual({ "2027-03": 1 });
        expect(linesFor("US", parental).find(line => line.id === "assistant")!.unpaid).toBeUndefined();
    });

    it("adds no Statutory Maternity Pay line for a small British employer, who claims back 109%", () => {
        const lines = linesFor("GB", parental);
        expect(lines.find(line => line.id === "assistant")!.unpaid).toEqual({ "2027-03": 1 });
        expect(lines.filter(line => line.id.includes(":maternity-pay:"))).toEqual([]);
    });
});

describe("the leave \"i\" by country", () => {
    const text = (country: string, kind: "parental" | "training" | "holiday") => leaveNotes(country, kind).map(note => note.text ?? "").join(" ");
    it("says who pays Parental leave, in the business's own country only", () => {
        // (Great Britain's Statutory Maternity Pay is laid out as every law's figure is: one part a row, whom it is for first, Interface 9 s8.9.)
        const maternity = leaveNotes("GB", "parental").find(note => note.figure)!.figure!;
        expect(maternity.title).toBe("Statutory Maternity Pay");
        expect(maternity.figure.periods[0].rows).toEqual([{ label: "First 6 weeks", value: "90% of average weekly earnings" }, { label: "Weeks 7 to 39", value: "£194.32 a week, or 90% if lower" }]);
        expect(maternity.figure.note).toBe("It takes the place of the pay. HMRC pays back 92%, or 109% to a small employer.");
        expect(text("IE", "parental")).toContain("Maternity Benefit");
        expect(text("CA", "parental")).toContain("Employment Insurance");
        expect(text("AU", "parental")).toContain("Parental Leave Pay");
        expect(text("NZ", "parental")).toContain("Inland Revenue");
        expect(text("US", "parental")).toContain("No federal law");
        expect(text("IE", "parental")).not.toContain("Statutory Maternity Pay");
    });
    it("names holiday pay on hours that change only where the law sets a %", () => {
        expect(text("GB", "holiday")).toContain("12.07%");
        expect(text("NZ", "holiday")).toContain("fixed term under 12 months");
        expect(leaveNotes("AU", "holiday")).toEqual([]);
        expect(text("CA", "training")).toBe("Training is paid time: the pay runs on through these dates.");
        expect(leaveNotes("CA", "holiday", "SK").map(note => note.text ?? "").join(" ")).toContain("5.77% of their pay as vacation pay");
        expect(leaveNotes("CA", "holiday", "BC").map(note => note.text ?? "").join(" ")).toContain("6% after five years.");
    });
});
