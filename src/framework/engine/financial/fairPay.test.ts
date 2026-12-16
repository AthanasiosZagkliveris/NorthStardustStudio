import { describe, expect, it } from "vitest";
import { fairPayTopUp } from "./fairPay.ts";
import { type BusinessFounderValue } from "../answers/AnswerUtils.ts";

/* Questions 20 s20: what each founder's pay falls short of the adult minimum wage for their hours, a month (GB: £12.71 an hour from April 2026). */
describe("the founders' top-up to a fair pay", () => {

    const founder = (over: Partial<BusinessFounderValue>): BusinessFounderValue => ({
        id: "f1", name: "Ann", roles: [], salary: "", startDate: "", extras: {} as BusinessFounderValue["extras"], period: "month", ...over
    } as BusinessFounderValue);
    const start = { month: "5", year: "2026" };
    // (The hours their work takes, a month: Questions 19 s4.19.)
    const hours = (total: number) => ({ f1: Array.from({ length: 60 }, () => ({ total })) });

    it("tops an unpaid founder's hours up to the adult minimum wage", () => {
        expect(fairPayTopUp([founder({})], hours(100), [], "GB", start)[0]).toBe(1271);
    });

    it("counts the salary typed, and nothing where it covers the hours", () => {
        expect(fairPayTopUp([founder({ salary: "1000" })], hours(100), [], "GB", start)[0]).toBe(271);
        expect(fairPayTopUp([founder({ salary: "2000" })], hours(100), [], "GB", start)[0]).toBe(0);
    });

    it("starts from the month the founder's pay starts", () => {
        const topUp = fairPayTopUp([founder({ startDate: "2026-08-01" })], hours(100), [], "GB", start);
        expect(topUp.slice(0, 4)).toEqual([0, 0, 0, 1271]);
    });

    it("counts no founder whose work takes no hours, and each month by its own hours", () => {
        expect(fairPayTopUp([founder({})], hours(0), [], "GB", start).every(amount => amount === 0)).toBe(true);
        const months = { f1: [{ total: 0 }, { total: 50 }, ...Array.from({ length: 58 }, () => ({ total: 100 }))] };
        expect(fairPayTopUp([founder({})], months, [], "GB", start).slice(0, 3)).toEqual([0, 635.5, 1271]);
    });
});
