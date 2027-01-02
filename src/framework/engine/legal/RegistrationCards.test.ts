import { describe, expect, it } from "vitest";
import lumen from "../../../data/examples/lumen-and-loom-studio.json";
import quill from "../../../data/examples/quillfield-automation-llc.json";
import { asLegalEntityValue, type LegalEntityValue } from "../answers/AnswerLegal.ts";
import { feeDayLine, registrationCardMissing, registrationCards, requirementTypeOf } from "./RegistrationCards.ts";

/* THE REGISTRATIONS & COMPLIANCE CARDS (owner, 2026-12-28; the plan's P1, P3, P5): one fee per card, the cards the app makes, the six Types. */

const legalOf = (organisation: unknown): LegalEntityValue => {
    const walk = (value: unknown): unknown => {
        if (value && typeof value === "object") {
            if (Array.isArray((value as LegalEntityValue).expenses) && Array.isArray((value as LegalEntityValue).requirements)) {
                return value;
            }
            for (const inner of Object.values(value)) {
                const found = walk(inner);
                if (found) {
                    return found;
                }
            }
        }
        return null;
    };
    return asLegalEntityValue(walk(organisation));
};
const names = { registry: "Companies House", taxNumber: "UTR", consumptionTax: "VAT" };
const shown = (iso: string) => iso.split("-").reverse().join("/");

describe("the Registrations & Compliance cards", () => {

    it("Lumen & Loom: the app's three cards first, a fee on each card that has one, nothing required left empty", () => {
        const entity = legalOf(lumen);
        const cards = registrationCards(entity, names);
        expect(cards.map(card => card.name)).toEqual([
            "Companies House", "UK Trade Mark (LUMEN & LOOM)", "UTR", "VAT", "PAYE Employer Reference", "PSC register", "Company Secretary", "ICO registration",
            "Confirmation statement", "Annual accounts to Companies House", "Company Tax Return", "Company details on the website, order forms and letters", "Trade mark renewal"
        ]);
        // (Every fee on exactly one card, one a card: the totals are the saved expenses'.)
        expect(cards.flatMap(card => card.fee ? [card.fee.id] : []).sort()).toEqual(entity.expenses.map(expense => expense.id).sort());
        expect(cards.filter(card => registrationCardMissing(card).length > 0)).toEqual([]);
        expect(cards.find(card => card.name === "Trade mark renewal")).toMatchObject({ type: "filing", start: "2035-02-12", fee: { cost: "305", frequency: "Every 10 years" } });
        expect(cards.find(card => card.name === "Companies House")).toMatchObject({ nameFixed: true, startFixed: true, start: "2025-02-03", numberRequired: true });
    });

    it("a legal rule's card shows its Type as a record and is dated by the registration; every card of the founder's own chooses its Type (owner, 2026-12-31)", () => {
        const entity = legalOf(lumen);
        const cards = registrationCards(entity, names);
        // (His pictures: "PSC register" and "Annual accounts to Companies House" with an open Type and today's date, the trade mark with its Type locked.)
        expect(cards.find(card => card.name === "PSC register")).toMatchObject({ rule: "GB4", typeFixed: true, type: "register", start: "2025-02-03" });
        expect(cards.find(card => card.name === "Annual accounts to Companies House")).toMatchObject({ rule: "GB3", typeFixed: true, start: "2025-02-03" });
        expect(cards.find(card => card.name === "PAYE Employer Reference")).toMatchObject({ rule: "GB10", typeFixed: true, start: "2025-02-03" });
        expect(cards.find(card => card.name === "UK Trade Mark (LUMEN & LOOM)")).toMatchObject({ nameFixed: false, typeFixed: false, type: "registration" });
        expect(cards.find(card => card.name === "Company Secretary")).toMatchObject({ typeFixed: false, start: "2025-02-03" });
        // (A date the founder gave a rule's card stays theirs.)
        expect(cards.find(card => card.name === "Confirmation statement")).toMatchObject({ typeFixed: true, start: "2026-02-17" });
        // (Every card of both examples holds a Start date, but a tax not registered for: Quillfield's sales tax.)
        expect(cards.filter(card => card.start === "").map(card => card.name)).toEqual([]);
        expect(registrationCards(legalOf(quill), names).filter(card => card.start === "").map(card => card.name)).toEqual(["VAT"]);
    });

    it("Quillfield: a sole proprietorship has no registry card; the Assumed Name card holds its fee; the Sales Tax card is not registered", () => {
        const cards = registrationCards(legalOf(quill), { registry: "New York Department of State", taxNumber: "EIN", consumptionTax: "Sales Tax" });
        expect(cards.map(card => card.name)).toEqual(["EIN", "Sales Tax", "Assumed Name", "Self-employment tax", "NYC Business Tax", "Individual income tax return (Form 1040)"]);
        expect(cards.find(card => card.name === "Assumed Name")).toMatchObject({ type: "registration", number: "KC-2026-0817", fee: { cost: "120" } });
        expect(cards.find(card => card.name === "Sales Tax")).toMatchObject({ vat: { registered: false }, numberRequired: false });
        expect(cards.filter(card => registrationCardMissing(card).length > 0)).toEqual([]);
    });

    it("splits a card with two fees in two: the second becomes a card of its own, named by it, the first left as it was", () => {
        const saved = { requirements: [{ id: "tm", type: "additional", name: "Trade mark", offerInExpenses: true }], expenses: [
            { id: "one", name: "Trade mark", date: "2025-02-12", cost: "220", frequency: "One time", links: ["tm"], description: "Two classes." },
            { id: "two", name: "Trade mark renewal", date: "2035-02-12", cost: "305", frequency: "Every 10 years", links: ["tm"] }
        ] };
        const entity = asLegalEntityValue(saved);
        expect(entity.expenses.find(expense => expense.id === "one")).toMatchObject({ links: ["tm"], description: "" });
        expect(entity.requirements.find(requirement => requirement.id === "tm")).toMatchObject({ startDate: "2025-02-12", notes: "Two classes.", type: "registration" });
        expect(entity.requirements.find(requirement => requirement.id === "requirement-from-two")).toMatchObject({ name: "Trade mark renewal", type: "filing", startDate: "2035-02-12" });
        expect(entity.expenses.find(expense => expense.id === "two")!.links).toEqual(["requirement-from-two"]);
        // (Read again, the same: the new card's id is made from the fee's.)
        expect(asLegalEntityValue(entity)).toEqual(entity);
    });

    it("reads today's Types into the six", () => {
        expect(requirementTypeOf("additional", "Confirmation statement")).toBe("filing");
        expect(requirementTypeOf("additional", "ICO registration")).toBe("registration");
        expect(requirementTypeOf("additional", "Annual review")).toBe("filing");
        expect(requirementTypeOf("additional", "EIN from the IRS", "US1")).toBe("tax-registration");
        expect(requirementTypeOf("officer", "Company Secretary")).toBe("officer");
        expect(requirementTypeOf("beneficial-owner", "PSC register")).toBe("register");
        expect(requirementTypeOf("other", "Company details on the website")).toBe("duty");
        expect(requirementTypeOf("licence", "Street trading licence")).toBe("registration");
        expect(requirementTypeOf("filing", "Anything")).toBe("filing");
    });

    it("flags what a card lacks: the app's own from the start (owner, 2026-12-28 22:51 UTC+2), a founder's only once it holds something", () => {
        const empty = asLegalEntityValue({ organisation: { country: "GB", legalForm: "Private Company Limited by Shares (Ltd)" }, requirements: [{ id: "blank" }] });
        const missing = Object.fromEntries(registrationCards(empty, names).map(card => [card.name || card.id, registrationCardMissing(card)]));
        expect(missing).toEqual({ "Companies House": ["Number"], UTR: ["Number"], VAT: [], blank: [] });
        const fee = asLegalEntityValue({ requirements: [{ id: "r", name: "Licence", type: "registration" }], expenses: [{ id: "f", links: ["r"], cost: "" }] });
        expect(registrationCardMissing(registrationCards(fee, names).find(card => card.id === "r")!)).toEqual(["Number", "Start date", "Price", "Frequency"]);
    });

    it("says a fee's day on its tile: Due the next time from today, Paid once passed or ended", () => {
        expect(feeDayLine("2025-02-17", "Annually", "", "2026-12-28", shown)).toBe("Due 17/02/2027");
        expect(feeDayLine("2025-02-03", "One time", "", "2026-12-28", shown)).toBe("Paid 03/02/2025");
        expect(feeDayLine("2035-02-12", "Every 10 years", "", "2026-12-28", shown)).toBe("Due 12/02/2035");
        expect(feeDayLine("2025-02-17", "Annually", "2026-06-30", "2026-12-28", shown)).toBe("Paid 17/02/2026");
        expect(feeDayLine("", "Annually", "", "2026-12-28", shown)).toBe("");
    });

});
