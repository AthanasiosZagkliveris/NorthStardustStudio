import { describe, expect, it } from "vitest";
import { PARTNER_KIND_RULE, partnerGroupInfo } from "./partnerGroups.ts";
import { SOURCES } from "../Sources.ts";

// Partner or Supplier (Specifications 3.4 s5; owner, 2026-12-16 08:27 UTC+2, F1 and F2).
describe("partnerGroupInfo", () => {
    it("opens a supplier's Group with the rule, then the group's text and the staff line, the country's status test as its source", () => {
        const info = partnerGroupInfo("offering", "suppliers", "contractors-advisers", "IE");
        expect(info[0]).toBe(PARTNER_KIND_RULE.suppliers);
        expect(info[1]).toContain("Freelance developer");
        expect(info[1]).toContain("the law may treat them as staff");
        expect(info[2]).toEqual({ title: "Source", source: SOURCES.ieEmploymentStatus });
    });
    it("gives a supplier group that does no part of the job no staff line", () => {
        const info = partnerGroupInfo("offering", "suppliers", "logistics-fulfilment", "GB");
        expect(info).toHaveLength(2);
        expect(info[1]).not.toContain("staff");
    });
    it("gives a partner the partners' rule and no staff line", () => {
        const info = partnerGroupInfo("offering", "partners", "revenue-partners", "US");
        expect(info[0]).toBe(PARTNER_KIND_RULE.partners);
        expect(info).toHaveLength(2);
    });
    it("leaves the source out for a country without a status test, and gives nothing without a type", () => {
        expect(partnerGroupInfo("infrastructure", "suppliers", "creative-it-services", "DE")).toHaveLength(2);
        expect(partnerGroupInfo("offering", undefined, "", "GB")).toEqual([]);
    });
});
