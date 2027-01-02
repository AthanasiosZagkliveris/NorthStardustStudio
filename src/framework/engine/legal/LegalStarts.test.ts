import { describe, expect, it } from "vitest";
import { LEGAL_ENTITY_EXPENSE_FREQUENCIES } from "./LegalEntityJurisdictions.ts";

import lumen from "../../../data/examples/lumen-and-loom-studio.json";
import quill from "../../../data/examples/quillfield-automation-llc.json";
import { asLegalEntityValue } from "../answers/AnswerLegal.ts";
import { legalStartOf, legalStartsFor, paysAnyone, pendingLegalStarts, withLegalStarts } from "./LegalStarts.ts";

/* THE LEGAL STARTS, STAGE 1 (Questions 10, section 6, decisions 1 (a), 5 and 8). */
type Example = { systems: Record<string, { responses: { sectionNumber: number; value?: { formation?: unknown } }[] }> };
const legalOf = (example: Example) => asLegalEntityValue(example.systems["1"].responses.find(response => response.value?.formation)!.value);
const capabilityOf = (example: Example) => example.systems["3"].responses.find(response => response.sectionNumber === 3)!.value;
const entityWith = (organisation: Record<string, string>, registrationNumber = "") => asLegalEntityValue({ organisation, formation: { registrationNumber } });
const rules = (starts: readonly { rule: string }[]) => starts.map(start => start.rule);
let counter = 0;
const id = (prefix: string) => prefix + "-" + (counter += 1);

describe("registering as an employer (Questions 19 s4.28)", () => {

    it("once a member of staff is paid, whatever the legal form, in each country", () => {
        // (A Norwich sole trader with a shop assistant; a Waterford company paying its director; a Perth company and a Napier sole trader with staff.)
        expect(rules(legalStartsFor({ entity: entityWith({ country: "GB", legalForm: "Sole Trader" }), paid: true, staff: true }))).toEqual(["GB10", "GB21"]);
        expect(rules(legalStartsFor({ entity: entityWith({ country: "IE", legalForm: "Private Company Limited by Shares (LTD)" }), paid: true }))).toContain("IE5");
        expect(rules(legalStartsFor({ entity: entityWith({ country: "AU", legalForm: "Proprietary Limited Company (Pty Ltd)" }), paid: true, staff: true }))).toContain("AU4");
        expect(rules(legalStartsFor({ entity: entityWith({ country: "NZ", legalForm: "Sole Trader" }), paid: true, staff: true }))).toEqual(["NZ4", "NZ6"]);
        expect(rules(legalStartsFor({ entity: entityWith({ country: "CA", legalForm: "Sole Proprietorship" }), paid: false, staff: true }))).toEqual(["CA4", "CA6"]);
    });

    it("not for a sole trader's own drawings", () => {
        expect(rules(legalStartsFor({ entity: entityWith({ country: "IE", legalForm: "Sole Trader" }), paid: true }))).toEqual(["IE7"]);
    });

});

describe("the legal starts", () => {

    // THE YEARLY RETURN CARDS (the bookkeeping proposal, change 4; Questions 10 s2): each country's year-end return by legal form.
    it("make the yearly return each country's tax office asks of the legal form", () => {
        const returns = (country: string, legalForm: string, founders = 1) => rules(legalStartsFor({ entity: { ...entityWith({ country, legalForm }), founders: Array.from({ length: founders }, () => entityWith({}).founders[0]!) }, paid: false })).filter(rule => /^(GB21|IE6|IE7|US1[123]|CA[56]|AU[56]|NZ[56])$/.test(rule));
        expect(returns("GB", "Private Company Limited by Shares (Ltd)")).toEqual([]);
        expect(returns("GB", "Limited Liability Partnership (LLP)")).toEqual(["GB21"]);
        expect(returns("IE", "Private Company Limited by Shares (LTD)")).toEqual(["IE6"]);
        expect(returns("US", "C Corporation")).toEqual(["US11"]);
        expect(legalStartsFor({ entity: entityWith({ country: "US", legalForm: "S Corporation" }), paid: false }).find(start => start.rule === "US11")!.name).toBe("S corporation income tax return (Form 1120-S)");
        expect(returns("US", "Limited Liability Company (LLC)", 2)).toEqual(["US12"]);
        expect(returns("US", "General Partnership")).toEqual(["US12"]);
        expect(returns("CA", "Corporation (provincial)")).toEqual(["CA5"]);
        expect(returns("AU", "Proprietary Limited Company (Pty Ltd)")).toEqual(["AU5"]);
        expect(returns("AU", "Trust")).toEqual([]);
        expect(returns("NZ", "Limited Company")).toEqual(["NZ5"]);
        expect(returns("NZ", "Look-Through Company (LTC)")).toEqual(["NZ6"]);
    });

    it("make a UK limited company's filings, with the official fees, and PAYE once anyone is paid", () => {
        const entity = entityWith({ country: "GB", legalForm: "Private Company Limited by Shares (Ltd)" });
        expect(rules(legalStartsFor({ entity, paid: false }))).toEqual(["GB1", "GB2", "GB3", "GB4", "GB6", "GB7"]);
        expect(rules(legalStartsFor({ entity, paid: true }))).toContain("GB10");
        const fees = legalStartsFor({ entity, paid: false }).filter(start => start.fee).map(start => [start.rule, start.fee!.amount, start.fee!.frequency]);
        expect(fees).toEqual([["GB1", "100", "One time"], ["GB2", "50", "Annually"]]);
    });

    it("make an Irish company's annual return with its official fee, and the incorporation fee while it is planned (S.I. No. 329 of 2025; owner, 2026-12-29)", () => {
        const entity = entityWith({ country: "IE", legalForm: "Private Company Limited by Shares (LTD)" });
        const fees = legalStartsFor({ entity, paid: false }).filter(start => start.fee).map(start => [start.rule, start.fee!.amount, start.fee!.frequency]);
        expect(fees).toEqual([["IE1", "50", "One time"], ["IE2", "20", "Annually"]]);
    });

    it("make no incorporation fee once the company is registered, and only the yearly return for a sole trader", () => {
        expect(rules(legalStartsFor({ entity: entityWith({ country: "GB", legalForm: "Private Company Limited by Shares (Ltd)" }, "16234587"), paid: false }))).not.toContain("GB1");
        expect(rules(legalStartsFor({ entity: entityWith({ country: "GB", legalForm: "Sole Trader" }), paid: true }))).toEqual(["GB21"]);
    });

    // (Owner, 2026-11-19 21:44 UTC+2: "I need the registrations, tax and legal docs to cover the whole USA, not only NY".)
    it("make a New York LLC's state items and the federal EIN; every other state its own row's", () => {
        expect(rules(legalStartsFor({ entity: entityWith({ country: "US", subdivision: "New York", legalForm: "Limited Liability Company (LLC)" }), paid: false }))).toEqual(["US1", "US2", "US3", "US4", "US13"]);
        expect(rules(legalStartsFor({ entity: entityWith({ country: "US", subdivision: "California", legalForm: "Limited Liability Company (LLC)" }), paid: false }))).toEqual(["US1", "US2", "US4", "US10", "US13"]);
        // (The Legal Entity's two-year filings keep Every two years: New York's Biennial Statement; owner, 2026-11-20 13:31 UTC+2.)
        expect(legalStartsFor({ entity: entityWith({ country: "US", subdivision: "NY", legalForm: "Limited Liability Company (LLC)" }), paid: false }).find(start => start.rule === "US4")?.fee?.frequency).toBe("Every two years");
        expect(LEGAL_ENTITY_EXPENSE_FREQUENCIES).toContain("Every two years");
        const ca = legalStartsFor({ entity: entityWith({ country: "US", subdivision: "CA", legalForm: "C Corporation" }), paid: false });
        expect(ca.find(start => start.rule === "US10")?.fee).toMatchObject({ amount: "800", frequency: "Annually" });
        // (Publication only where the state asks for it: an Arizona LLC publishes, a Texas one does not; a state with no confirmed figure makes the EIN alone.)
        expect(rules(legalStartsFor({ entity: entityWith({ country: "US", subdivision: "Arizona", legalForm: "Limited Liability Company (LLC)" }), paid: false }))).toContain("US3");
        expect(rules(legalStartsFor({ entity: entityWith({ country: "US", subdivision: "Texas", legalForm: "Limited Liability Company (LLC)" }), paid: false }))).not.toContain("US3");
        expect(rules(legalStartsFor({ entity: entityWith({ country: "US", subdivision: "", legalForm: "Limited Liability Company (LLC)" }), paid: false }))).toEqual(["US1", "US13"]);
    });

    it("make each item once, by its rule or its name, and never one the founder removed", () => {
        const entity = entityWith({ country: "GB", legalForm: "Private Company Limited by Shares (Ltd)" });
        const made = withLegalStarts(entity, pendingLegalStarts({ entity, paid: false }), id, "2026-10-01");
        expect(pendingLegalStarts({ entity: made, paid: false })).toEqual([]);
        // (What the rule asks and its page go in the card's Type "i", not its Notes (owner's plan of 2026-12-28, P7); its fee is paid on the card's Start date.)
        expect(made.requirements.find(requirement => requirement.rule === "GB2")).toMatchObject({ notes: "", type: "filing", startDate: "2026-10-01" });
        expect(legalStartOf(made, "GB2")!.source).toMatch(/^https:\/\/www\.gov\.uk\//);
        expect(made.expenses.find(expense => expense.rule === "GB1")).toMatchObject({ cost: "100", frequency: "One time", links: ["formation-registration-number"], date: "2026-10-01" });
        const removed = { ...made, requirements: made.requirements.filter(requirement => requirement.rule !== "GB7"), dismissedStarts: ["GB7"] };
        expect(pendingLegalStarts({ entity: removed, paid: false })).toEqual([]);
    });

    it("leave the examples as they are: Lumen holds its UK set, Quillfield, a sole proprietorship, its individual return", () => {
        const entity = legalOf(lumen as Example);
        expect(pendingLegalStarts({ entity, paid: paysAnyone(capabilityOf(lumen as Example)) })).toEqual([]);
        expect(entity.requirements.map(requirement => requirement.rule).filter(Boolean)).toEqual(["GB4", "GB2", "GB3", "GB6", "GB7"]);
        expect(rules(legalStartsFor({ entity: legalOf(quill as Example), paid: true }))).toEqual(["US13"]);
        expect(pendingLegalStarts({ entity: legalOf(quill as Example), paid: true })).toEqual([]);
    });


    // REGISTERED IN THE PROVINCE IT WORKS IN (the law by place proposal P2, G13; Corporations Canada).
    it("make a corporation's registration in the province where it works, where that is not its own", () => {
        const start = (subdivision: string, legalForm: string, addressLine1: string) =>
            legalStartsFor({ entity: entityWith({ country: "CA", subdivision, legalForm, addressLine1 }), paid: false }).find(item => item.rule === "CA3");
        const vancouver = start("Federal (Corporations Canada)", "Corporation (federal)", "1100 Main St\nVancouver BC\nV6A 2T1")!;
        expect(vancouver.name).toBe("Registration in British Columbia");
        expect(vancouver.says).toBe("Filed with BC Registries and Online Services before the corporation carries on business there.");
        expect(start("Federal (Corporations Canada)", "Corporation (federal)", "Toronto M5V 2T6")!.says).toContain("with the federal incorporation");
        expect(start("Alberta", "Corporation (provincial)", "Calgary T2P 1J9")).toBeUndefined();
        expect(start("Alberta", "Corporation (provincial)", "Regina S4P 3Y2")!.name).toBe("Registration in Saskatchewan");
        expect(start("British Columbia", "Sole Proprietorship", "Regina S4P 3Y2")).toBeUndefined();
    });
});

