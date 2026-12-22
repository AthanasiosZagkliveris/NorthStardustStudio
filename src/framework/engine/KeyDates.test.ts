import { describe, expect, it } from "vitest";
import { legalKeyDates } from "./KeyDates.ts";

/* THE KEY DATES THE LAW SETS (Research 25 s6, R2): the Review and the Calendar show them beside the organisation's own milestones. */
describe("the key dates the law sets", () => {
    const today = new Date("2026-12-14T12:00:00");
    const facts = { country: "GB", subdivision: "", legalForm: "Private Company Limited by Shares (LTD)", registrationDate: "2025-03-10", paysStaff: false };

    it("give a UK company's next confirmation statement, on its registration's anniversary", () => {
        expect(legalKeyDates(facts, today)).toEqual([{ id: "confirmation-statement", date: "2027-03-10", label: "Confirmation statement due", detail: "send it to Companies House within 14 days" }]);
        expect(legalKeyDates({ ...facts, registrationDate: "2025-12-20" }, today)[0].date).toBe("2026-12-20");
        expect(legalKeyDates({ ...facts, legalForm: "Sole Trader" }, today)).toEqual([]);
        expect(legalKeyDates({ ...facts, registrationDate: "" }, today)).toEqual([]);
    });

    it("give the next change of the minimum wage where the business pays anyone, the state's or province's where it has one", () => {
        expect(legalKeyDates({ ...facts, registrationDate: "", paysStaff: true }, today).map(entry => entry.id + " " + entry.date)).toEqual(["minimum-wage-changes 2027-04-01"]);
        expect(legalKeyDates({ ...facts, country: "IE", registrationDate: "", paysStaff: true }, today)[0].date).toBe("2027-01-01");
        expect(legalKeyDates({ ...facts, country: "CA", subdivision: "Prince Edward Island", registrationDate: "", paysStaff: true }, today)[0].date).toBe("2027-04-01");
        expect(legalKeyDates({ ...facts, country: "NZ", registrationDate: "", paysStaff: true }, today)).toEqual([]);
    });

    it("give the product safety dates the activity codes start", () => {
        const none = { ...facts, legalForm: "Sole Trader" };
        expect(legalKeyDates({ ...none, country: "US", activityCodes: ["339930"] }, today).map(entry => entry.id + " " + entry.date)).toEqual(["small-batch-registration 2027-01-01"]);
        expect(legalKeyDates({ ...none, country: "US", activityCodes: ["459120"] }, today)).toEqual([]);
        expect(legalKeyDates({ ...none, activityCodes: ["47650"] }, today).map(entry => entry.id + " " + entry.date)).toEqual(["importer-details 2027-12-31"]);
        expect(legalKeyDates({ ...none, activityCodes: ["47650"] }, new Date("2028-01-02T12:00:00"))).toEqual([]);
        expect(legalKeyDates({ ...none, activityCodes: ["13921"] }, today)).toEqual([]);
    });
});
