import { describe, expect, it } from "vitest";
import { keyDateText, legalKeyDates, returnKeyDates } from "./KeyDates.ts";
import lumen from "../../data/examples/lumen-and-loom-studio.json";
import quill from "../../data/examples/quillfield-automation-llc.json";
import { asLegalEntityValue } from "./answers/AnswerLegal.ts";

type Example = { systems: Record<string, { responses: { sectionNumber: number; value?: { formation?: unknown } }[] }> };
const legalOf = (example: Example) => asLegalEntityValue(example.systems["1"].responses.find(response => response.value?.formation)!.value);

/* THE RETURNS' NEXT DUE DAYS (the bookkeeping proposal, change 4, s5.4): the next day of each return the Organisation's cards hold, the same day the cards' boxes show. */
describe("the returns' next due days", () => {
    const today = new Date("2027-01-02T12:00:00");

    it("give Lumen its VAT Return, accounts, Company Tax Return and Corporation Tax days", () => {
        const lines = returnKeyDates(legalOf(lumen as Example), today).map(entry => keyDateText({ ...entry, when: "ahead" }, today));
        expect(lines).toEqual([
            "VAT Return due: 7 Feb 2027 (in 36 days), send it and pay HMRC.",
            "Annual accounts due: 30 Nov 2027 (in 11 months), send them to Companies House.",
            "Company Tax Return due: 28 Feb 2027 (in 57 days), send it to HMRC.",
            "Corporation Tax due: 1 Dec 2027 (in 11 months), pay HMRC."
        ]);
    });

    it("give Quillfield, a sole proprietorship, its individual return", () => {
        expect(returnKeyDates(legalOf(quill as Example), today)).toEqual([{ id: "return:requirement-us13", date: "2027-04-15", label: "Individual income tax return (Form 1040) due", detail: "send it to the IRS" }]);
    });
});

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
