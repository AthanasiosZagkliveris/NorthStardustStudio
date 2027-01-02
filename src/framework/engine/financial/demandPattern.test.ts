import { describe, expect, test } from "vitest";
import { demandPattern, monthsLine } from "./demandPattern.ts";
import { yearPeriods } from "../legal/YearPeriods.ts";
import type { OfferingContext } from "../choices/OfferingQuestions.ts";

// The demand pattern of each Offering (Questions 18 s3, B3) and its months line (B4), on the proposal's five founders.
const people = (context: Partial<OfferingContext>): OfferingContext => ({ type: "Physical product", frame: "people", ...context });

describe("the demand pattern (B3)", () => {
    test("a Cardiff potter's mugs, bought for sales, seasons or planned gifts: a gift peak on the GB home goods figures, November the busiest", () => {
        const mugs = demandPattern({ context: people({ country: "GB", purposes: ["creation"] }), answers: { o31: ["home"], o32: ["tableware"] }, trigger: ["seasonal"] });
        expect(mugs.id).toBe("gift");
        expect(mugs.series).toBe("GB:home");
        expect(mugs.months!.indexOf(Math.max(...mugs.months!))).toBe(10);
    });
    test("bicycle repairs in Cork, bought urgently: a level need", () => {
        const repairs = demandPattern({ context: { type: "Service", frame: "people", country: "IE", path: "urgent", purposes: ["everyday"] }, answers: { o34: ["task"] } });
        expect(repairs).toMatchObject({ id: "need", months: null });
    });
    test("children's swimming lessons in Calgary: term-led, level as Canada publishes no monthly figures for classes", () => {
        const swimming = demandPattern({ context: { type: "Service", frame: "people", country: "CA", children: "child", userStages: ["age:minor"], purposes: ["learning"] }, answers: { o34: ["skill"] } });
        expect(swimming).toMatchObject({ id: "term", months: null, periods: ["school"] });
    });
    test("a Perth coffee subscription: level, with the sale weeks named", () => {
        const coffee = demandPattern({ context: people({ country: "AU" }), answers: { o31: ["home"], o28: ["subscription"] } });
        expect(coffee).toMatchObject({ id: "subscription", months: null, periods: ["sale"] });
    });
    test("tax returns in Austin: deadline-led on the US accountants' quarters, January to March the busiest", () => {
        const returns = demandPattern({ context: { type: "Service", frame: "people", country: "US", purposes: ["compliance"] }, answers: { o34: ["advice"] } });
        expect(returns.id).toBe("deadline");
        expect(returns.months![1]).toBeGreaterThan(1.15);
    });
    test("a business buyer is budget-led and level; a product to people with no season follows its kind's shop figures", () => {
        expect(demandPattern({ context: { type: "Service", frame: "business", country: "US" }, answers: { o34: ["work"] } }).id).toBe("budget");
        expect(demandPattern({ context: people({ country: "US" }), answers: { o31: ["clothing"] }, trigger: ["boredom"] })).toMatchObject({ id: "shop", series: "US:clothing" });
        expect(demandPattern({ context: people({ country: "NZ" }), answers: { o31: ["art"] }, trigger: ["seasonal"] })).toMatchObject({ id: "gift", series: null, months: null });
    });
});

describe("the months line (B4)", () => {
    test("names the busiest and quietest months, the periods with their census share, the last day to order and the source", () => {
        const mugs = demandPattern({ context: people({ country: "GB" }), answers: { o31: ["home"] }, trigger: ["seasonal"] });
        const { line, points } = monthsLine(mugs, yearPeriods("GB", 2027, mugs.periods), { days: 7, closed: ["2027-08"] });
        expect(line).toBe("Busiest in November, quietest in June, as the official monthly figures for home goods shops here show.");
        expect(points).toContainEqual({ title: "Diwali", text: "29 Oct 2027 (Hindu, 1.7% of people here)" });
        expect(points).toContainEqual({ title: "Black Friday to Cyber Monday", text: "26 Nov 2027 to 29 Nov 2027" });
        expect(points).toContainEqual({ title: "Last day to order for Christmas", text: "17 Dec 2027" });
        expect(points).toContainEqual(expect.objectContaining({ title: "Closed days", text: expect.stringContaining("August") }));
        expect(points[points.length - 1]).toMatchObject({ title: "Source", text: expect.stringContaining("household goods") });
    });
    test("a level Offering says why it is level", () => {
        const coffee = demandPattern({ context: people({ country: "AU" }), answers: { o28: ["subscription"] } });
        expect(monthsLine(coffee, []).line).toBe("Every month sells the same, as renewals come each month.");
    });
});
