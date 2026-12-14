import { describe, expect, it } from "vitest";
import { fairPayTopUp } from "./fairPay.ts";
import { type BusinessFounderValue } from "../answers/AnswerUtils.ts";

/* Questions 20 s20: what each founder's pay falls short of the adult minimum wage for their hours, a month (GB: £12.71 an hour from April 2026). */
describe("the founders' top-up to a fair pay", () => {

    const founder = (over: Partial<BusinessFounderValue>): BusinessFounderValue => ({
        id: "f1", name: "Ann", roles: [], salary: "", hours: "100", deliveryHours: "", deliveryShare: "", startDate: "", extras: {} as BusinessFounderValue["extras"], period: "month", ...over
    } as BusinessFounderValue);
    const start = { month: "5", year: "2026" };

    it("tops an unpaid founder's hours up to the adult minimum wage", () => {
        expect(fairPayTopUp([founder({})], [], "GB", start)[0]).toBe(1271);
    });

    it("counts the salary typed, and nothing where it covers the hours", () => {
        expect(fairPayTopUp([founder({ salary: "1000" })], [], "GB", start)[0]).toBe(271);
        expect(fairPayTopUp([founder({ salary: "2000" })], [], "GB", start)[0]).toBe(0);
    });

    it("starts from the month the founder's pay starts", () => {
        const topUp = fairPayTopUp([founder({ startDate: "2026-08-01" })], [], "GB", start);
        expect(topUp.slice(0, 4)).toEqual([0, 0, 0, 1271]);
    });

    it("counts no founder who gives no hours", () => {
        expect(fairPayTopUp([founder({ hours: "" })], [], "GB", start).every(amount => amount === 0)).toBe(true);
    });
});
