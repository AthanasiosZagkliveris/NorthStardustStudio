import { describe, expect, test, vi } from "vitest";
// (The register as written: the day the nightly refresh last read each row, figuresChecked.ts, moves every night, and is tested in figuresChecked.test.ts.)
vi.mock("./figuresChecked.ts", () => ({ FIGURES_CHECKED: {} }));

import { InterviewSession } from "../../interview";
import { frameworkRegistry } from "../FrameworkRegistry.ts";
import { reviewItems } from "../ReviewItems.ts";
import { makingTaxDigitalOf, productLiability, registrationDueDay, thresholdMonth, usStateSuggestions } from "./LegalSuggestions.ts";
import { createRevenueStream } from "../financial/FinancialModel.ts";
import { paidStaffOf } from "./LegalStarts.ts";
import { asBusinessCapabilityValue, createBusinessResourceSlot } from "../answers/AnswerUtils.ts";
import lumenText from "../../../data/examples/lumen-and-loom-studio.json?raw";
import quillText from "../../../data/examples/quillfield-automation-llc.json?raw";

/* THE LEGAL SUGGESTIONS, STAGE 2 (Questions 10, section 6, decisions 1 (b) and (c), 5 and 6). */
type Saved = { systems: Record<string, Parameters<typeof InterviewSession.fromJSON>[0]> };
const examples: Record<string, Saved> = { Lumen: JSON.parse(lumenText), Quillfield: JSON.parse(quillText) };
const ids: Record<number, string> = { 1: "identity", 2: "brand", 3: "business", 4: "strategy" };
const titles = { 1: "1. Identity System", 2: "2. Brand System", 3: "3. Business System", 4: "4. Strategy System" };
const load = (which: "Lumen" | "Quillfield") => Object.fromEntries([1, 2, 3, 4].map(number => [number,
    InterviewSession.fromJSON(examples[which].systems[String(number)], frameworkRegistry.getFramework(ids[number]))])) as Record<number, InterviewSession | null>;
const legal = (which: "Lumen" | "Quillfield", today = new Date("2026-11-20T12:00:00")) => reviewItems({ sessions: load(which), titles, organisationName: which, today })
    .filter(item => item.group === "second-look" && item.text.startsWith("1. Identity System → "));

/** Lumen's Review texts with its Legal Entity's organisation changed, as a test (the place where the business works, the law by place proposal). */
const movedTo = (change: Record<string, string>) => {
    const saved: Saved = JSON.parse(lumenText);
    const section = saved.systems["1"] as unknown as { responses: { value?: { organisation?: Record<string, string>; formation?: unknown } }[] };
    Object.assign(section.responses.find(response => response.value?.formation)!.value!.organisation!, change);
    const sessions = Object.fromEntries([1, 2, 3, 4].map(number => [number,
        InterviewSession.fromJSON(saved.systems[String(number)], frameworkRegistry.getFramework(ids[number]))])) as Record<number, InterviewSession | null>;
    return reviewItems({ sessions, titles, organisationName: "Lumen", today: new Date("2027-01-10T12:00:00") }).map(item => item.text);
};

describe("the legal suggestions", () => {

    // EVERY US STATE FROM ITS ROW (owner, 2026-11-19 21:44 UTC+2: "I need the registrations, tax and legal docs to cover the whole USA, not only NY").
    test("say a US state's own sales tax registration where it sells goods, and send to the state's page only where its filings are not confirmed", () => {
        const rules = (subdivision: string, form: string, goods: boolean, done = false) => usStateSuggestions(subdivision, form, goods, done).map(item => item.rule);
        expect(usStateSuggestions("California", "Limited Liability Company (LLC)", true, false)[0].text).toContain("Seller's Permit");
        expect(rules("California", "Limited Liability Company (LLC)", false)).toEqual([]);
        expect(rules("California", "Limited Liability Company (LLC)", true, true)).toEqual([]);
        // (No statewide sales tax: Oregon, Montana, New Hampshire, Delaware, Alaska.)
        for (const state of ["OR", "MT", "NH", "DE", "AK"]) {
            expect(rules(state, "Limited Liability Company (LLC)", true)).not.toContain("US-sales-tax");
        }
        // (Kansas's fees are not confirmed yet: its own page; New York's are: nothing to send to.)
        expect(rules("Kansas", "Limited Liability Company (LLC)", false)).toEqual(["US-state"]);
        expect(rules("New York", "Limited Liability Company (LLC)", false)).toEqual([]);
        expect(rules("", "Limited Liability Company (LLC)", true)).toEqual([]);
        // (The sales tax is the state's where the business works, the place of work proposal P1: a Delaware LLC selling from Sacramento registers in California.)
        expect(usStateSuggestions("Delaware", "Limited Liability Company (LLC)", true, false, "CA")[0].text).toContain("Seller's Permit");
        expect(usStateSuggestions("California", "Limited Liability Company (LLC)", true, false, "OR").map(item => item.rule)).not.toContain("US-sales-tax");
    });

    test("find the month turnover passes a threshold, over 12 months or in one month alone", () => {
        expect(thresholdMonth([10, 10, 10], 100)).toBeNull();
        expect(thresholdMonth(new Array(14).fill(10), 100)).toBe(10);
        expect(thresholdMonth([0, 0, 150], 100)).toBe(2);
    });

    test("say Lumen's VAT is already registered, and suggest only what its answers leave open", () => {
        const texts = legal("Lumen").map(item => item.text);
        // (Lumen is registered for VAT and holds an ICO requirement: neither is said; its studio's business rates and the place to go are.)
        expect(texts.some(text => text.includes("VAT:"))).toBe(false);
        expect(texts.some(text => text.includes("Data protection fee"))).toBe(false);
        expect(texts.some(text => text.startsWith("1. Identity System → 3. Legal Entity: Business rates:"))).toBe(true);
        expect(legal("Lumen")[0].place).toEqual({ systemNumber: 1, sectionNumber: 3 });
    });

    test("say nothing for Quillfield, a New York sole proprietorship, a year on, and the fees' check once over a year old", () => {
        expect(legal("Quillfield")).toEqual([]);
        expect(legal("Lumen", new Date("2028-01-01T12:00:00")).some(item => item.text.includes("official fees were last checked on 19 Nov 2026"))).toBe(true);
    });


    test("ask employers' liability of a paid Staff card only, a contractor never, with HSE40's words for a limited company (GB11)", () => {
        const staff = (status: string, price: string) => ({ ...createBusinessResourceSlot(), id: "s-" + status + price, name: "Assistant", category: "hr", group: "delivery-team", startDate: "2026-10-01", status, cost: { price, frequency: "monthly", frequencyOther: "", unit: "", currency: "" } });
        const capability = (slots: unknown[], providers: unknown[] = []) => asBusinessCapabilityValue({ offering: { resources: slots, providers } });
        expect(paidStaffOf(capability([staff("costs", "1200")])).map(entry => entry.name)).toEqual(["Assistant"]);
        expect(paidStaffOf(capability([staff("costs", ""), staff("exists", "1200")]))).toEqual([]);
        expect(paidStaffOf(capability([], [{ id: "p", name: "Freelance tutor", category: "suppliers", group: "contractors-advisers", cost: { price: "40", frequency: "per-unit" } }]))).toEqual([]);
        // (Lumen, a limited company, with a paid assistant on Offering's Capability: the suggestion, in HSE40's words for a company.)
        const saved = JSON.parse(lumenText) as { systems: Record<string, { responses: { sectionNumber: number; value: { offering: { resources: unknown[] } } }[] }> };
        // (A card of Offering's Capability serves an Offering: Lumen's first.)
        const offeringId = (saved.systems["3"].responses.find(response => response.sectionNumber === 1)!.value as unknown as { segments: { offerings: { id: string }[] }[] }).segments[0].offerings[0].id;
        saved.systems["3"].responses.find(response => response.sectionNumber === 3)!.value.offering.resources.push({ ...staff("costs", "1200"), offeringIds: [offeringId] });
        const sessions = Object.fromEntries([1, 2, 3, 4].map(number => [number, InterviewSession.fromJSON(saved.systems[String(number)] as never, frameworkRegistry.getFramework(ids[number]))])) as Record<number, InterviewSession | null>;
        const found = reviewItems({ sessions, titles, organisationName: "Lumen", today: new Date("2026-11-20T12:00:00") }).find(item => item.text.includes("Employers' liability"));
        const text = found?.text ?? "";
        expect(text).toContain("A limited company needs it for family members too");
        expect(found?.source ?? "").toContain("https://www.hse.gov.uk/pubns/hse40.pdf");
        // (The same studio in Belfast: HSENI's page, the same least cover, and no exemption it does not name; the law by place proposal P4, G5.)
        (saved.systems["1"] as unknown as { responses: { value?: { organisation?: Record<string, string>; formation?: unknown } }[] }).responses
            .find(response => response.value?.formation)!.value!.organisation!.addressLine1 = "Belfast\nBT1 5GS";
        const ulster = Object.fromEntries([1, 2, 3, 4].map(number => [number, InterviewSession.fromJSON(saved.systems[String(number)] as never, frameworkRegistry.getFramework(ids[number]))])) as Record<number, InterviewSession | null>;
        const there = reviewItems({ sessions: ulster, titles, organisationName: "Lumen", today: new Date("2026-11-20T12:00:00") }).find(item => item.text.includes("Employers' liability"))!;
        expect(there.text).toContain("at least £5 million of cover, its certificate on show. Its premium is costed once");
        expect(there.source).toBe("https://www.hseni.gov.uk/node/625");
    });


    test("suggest the music licence where a Market / Pop-up channel holds public gatherings, with no question (GB18)", () => {
        // (Lumen sells at its studio, a fair and online: no gathering of its own, so no licence.)
        const music = (sessions: Record<number, InterviewSession | null>) => reviewItems({ sessions, titles, organisationName: "Lumen", today: new Date("2026-11-20T12:00:00") })
            .some(item => item.text.includes("TheMusicLicence (PPL PRS)"));
        expect(music(load("Lumen"))).toBe(false);
        // (The same studio with a market stall: the licence is suggested.)
        const saved = JSON.parse(lumenText) as { systems: Record<string, { responses: { sectionNumber: number; value: { segments: { channels: unknown[] }[] } }[] }> };
        const engagement = saved.systems["3"].responses.find(response => response.sectionNumber === 2)!.value;
        engagement.segments[0].channels.push({ id: "market", category: "In Person", name: "Market / Pop-up", offerings: [], stages: ["purchase"], actionIds: {}, actions: {} });
        expect(music(Object.fromEntries([1, 2, 3, 4].map(number => [number, InterviewSession.fromJSON(saved.systems[String(number)] as never, frameworkRegistry.getFramework(ids[number]))])))).toBe(true);
    });
    // (Each test keeps under the 40 s budget on a busy runner: a Review read takes about 4 s, so the places run as a test of their own.)
    test("suggest each country's own music licence and page for the same stall, and none yet in the US and Canada (GB18)", () => {
        const saved = JSON.parse(lumenText) as { systems: Record<string, { responses: { sectionNumber: number; value: { segments: { channels: unknown[] }[] } }[] }> };
        saved.systems["3"].responses.find(response => response.sectionNumber === 2)!.value.segments[0].channels
            .push({ id: "market", category: "In Person", name: "Market / Pop-up", offerings: [], stages: ["purchase"], actionIds: {}, actions: {} });
        // (The same stall in Ireland, Australia and New Zealand: each country's own licence and page; none yet in the US and Canada. The law by place proposal P7.)
        const where = (country: string, addressLine1: string) => {
            const moved = JSON.parse(JSON.stringify(saved)) as typeof saved;
            Object.assign((moved.systems["1"] as unknown as { responses: { value?: { organisation?: Record<string, string>; formation?: unknown } }[] }).responses
                .find(response => response.value?.formation)!.value!.organisation!, { country, addressLine1 });
            return reviewItems({ sessions: Object.fromEntries([1, 2, 3, 4].map(number => [number, InterviewSession.fromJSON(moved.systems[String(number)] as never, frameworkRegistry.getFramework(ids[number]))])), titles, organisationName: "Lumen", today: new Date("2026-11-20T12:00:00") })
                .filter(item => /music licen/i.test(item.text)).map(item => item.source);
        };
        expect(where("IE", "Limerick V94 X2N3")).toEqual(["https://www.ipoi.gov.ie/media/ulcoq3gf/imro-public-performance-licences-2026.pdf"]);
        expect(where("AU", "Perth WA 6000")).toEqual(["https://business.gov.au/legal/playing-music-in-your-business"]);
        expect(where("NZ", "Auckland 1010")).toEqual(["https://www.iponz.govt.nz/get-ip/copyright/use-of-copyright-works/"]);
        expect(where("US", "Sacramento 95811")).toEqual([]);
    });

    // PRODUCT SAFETY FROM THE ACTIVITY CODE (Questions 10, section 8): it replaces GB16, in every country of the six.
    test("say each kind's safety rules the activity code names, and the maker's duties, in place of GB16", () => {
        const lines = legal("Lumen", new Date("2026-12-22T12:00:00")).map(item => item.text.replace("1. Identity System → ", "").replace(/^[^:]*: /, ""));
        expect(lines.some(text => text.startsWith("Clothing, textiles and footwear: Clothing and textiles carry a fibre content label."))).toBe(true);
        // (Lumen's throws answer What is it?: Throws, bedding, linen & towels, which the furniture fire rules don't cover; 2026-12-22.)
        expect(lines.some(text => text.startsWith("Upholstered furniture and mattresses: "))).toBe(false);
        expect(lines.some(text => text.startsWith("Product safety duties: The maker carries these duties"))).toBe(true);
        expect(lines.some(text => text.includes("UKCA or CE marking: toys"))).toBe(false);
        expect(legal("Quillfield", new Date("2026-12-22T12:00:00")).some(item => item.text.includes("Product safety"))).toBe(false);
    });

    // PRODUCT SAFETY FROM EACH OFFERING'S KIND (Questions 10, section 9): the Offerings lead once each names its kind.
    test("follow each Physical product's kind once every one names it: Lumen's throws drop the furniture, children's and protective lines", () => {
        const rules = legal("Lumen", new Date("2026-12-22T12:00:00")).map(item => item.text);
        expect(rules.some(text => text.includes("Clothing, textiles and footwear: "))).toBe(true);
        expect(rules.some(text => text.includes("Upholstered furniture and mattresses: "))).toBe(false);
        expect(rules.some(text => text.includes("Children's") || text.includes("Children’s"))).toBe(false);
        expect(rules.some(text => text.includes("Protective equipment"))).toBe(false);
        // (Its Liability insurance card names product liability already.)
        expect(rules.some(text => text.includes("Product liability"))).toBe(false);
    });
    // (A Review read takes about 4 s: each test keeps under the 40 s budget on a busy runner, so the kinds run in two tests.)
    const as = (answers: Record<string, string[]>, uninsured = false, today = new Date("2026-12-22T12:00:00")) => {
        // (Lumen's soft furnishings code would keep Home & living › Soft furnishings & bedding: Other manufacturing names no kind, so each answer stands.)
        const text = lumenText.replace("\"code\": \"13921\"", "\"code\": \"32990\"");
        const saved = JSON.parse(uninsured ? text.replace("Product and public liability", "Public liability") : text) as Saved;
        const walk = (value: unknown): void => {
            if (Array.isArray(value)) {
                value.forEach(walk);
            } else if (value && typeof value === "object") {
                const entry = value as Record<string, unknown>;
                const questions = entry.questions as Record<string, string[]> | undefined;
                if (entry.category === "Physical product" && questions) {
                    Object.assign(questions, answers);
                }
                Object.values(entry).forEach(walk);
            }
        };
        walk(saved);
        const sessions = Object.fromEntries([1, 2, 3, 4].map(number => [number,
            InterviewSession.fromJSON(saved.systems[String(number)], frameworkRegistry.getFramework(ids[number]))])) as Record<number, InterviewSession | null>;
        return reviewItems({ sessions, titles, organisationName: "Lumen", today }).filter(item => item.group === "second-look").map(item => item.text);
    };
    test("say the hallmark and the zero rate from the Offering's kind", () => {
        expect(as({ o31: ["jewellery"], o32: ["precious"], o36: ["no"] }).some(text => text.includes("Hallmarks: an item sold as gold over 1 g"))).toBe(true);
        // (Lumen's Segment is of adults, buying for themselves: Is it made for children? is kept as No, so a saved Yes no longer says the zero rate; the proposal
        // "What is it? after Which?", 2026-12-22.)
        expect(as({ o31: ["clothing"], o32: ["clothes"], o36: ["yes"] }).some(text => text.includes("The zero rate: young children's clothing and shoes"))).toBe(false);
        expect(as({ o31: ["art"], o32: ["books"] }).some(text => text.includes("printed books"))).toBe(true);
        expect(as({ o31: ["home"], o32: ["soft"], o36: ["no"] }).some(text => text.includes("The zero rate"))).toBe(false);
    });
    test("say product liability from the Offering's kind where no insurance card names it, and New Zealand's ACC", () => {
        // (Children's clothes carry a product liability risk; Lumen's Liability insurance card, on the Offerings' Capability, names product liability already.)
        expect(as({ o31: ["clothing"], o32: ["clothes"], o36: ["yes"] }).some(text => text.includes("Product liability"))).toBe(false);
        expect(as({ o31: ["toys"], o32: ["toys"] }).some(text => text.includes("Product liability"))).toBe(false);
        expect(as({ o31: ["toys"], o32: ["toys"] }, true).some(text => text.includes("Product liability: the maker or importer answers"))).toBe(true);
        // (New Zealand: ACC and the bar on suing for injury, the law by place proposal P7, G17.)
        expect(productLiability("NZ").text).toContain("ACC covers a person hurt by it, and the law bars suing for the injury, so the cover is for damage to property.");
        expect(productLiability("NZ").source).toBe("https://www.legislation.govt.nz/act/public/2001/49/en/latest");
        expect(productLiability("AU").text).not.toContain("ACC");
    });

    // CALIFORNIA'S PROPOSITION 65 (the law by place proposal P3, G18): Lumen's throws sold from Sacramento, as a test.
    test("say Proposition 65 for physical products from a business working in California", () => {
        expect(movedTo({ country: "US", subdivision: "Delaware", legalForm: "Limited Liability Company (LLC)", addressLine1: "1820 K Street\nSacramento\n95811" })
            .some(text => text.includes("Proposition 65 (California): a business with 10 or more employees gives a clear and reasonable warning"))).toBe(true);
        expect(movedTo({ country: "US", subdivision: "Delaware", legalForm: "Limited Liability Company (LLC)", addressLine1: "Portland 97201" })
            .some(text => text.includes("Proposition 65"))).toBe(false);
    });

    // DIGITAL PRODUCTS AND SERVICES (Questions 10, section 10): children online, working with children, e-publications and insurance.
    type Change = { age?: string; address?: string; throws?: Record<string, string[]>; workshops?: Record<string, string[]>; insurance?: string };
    const rules = (change: Change) => {
        let text = lumenText;
        if (change.insurance !== undefined) {
            text = text.replace("Product and public liability", change.insurance);
        }
        if (change.age) {
            // (Positioning's audience takes in young people, so the Segment can hold minors.)
            text = text.replace(/"audience": \[\s*"adult"/, "\"audience\": [\"young\", \"adult\"");
        }
        const saved = JSON.parse(text) as Saved;
        const segment = (saved.systems["3"] as unknown as { responses: { value: { segments: { questions: Record<string, string[]>; offerings: { name: string; category: string; questions: Record<string, string[]> }[] }[] } }[] }).responses[0].value.segments[0];
        if (change.age) {
            segment.questions.age = [change.age];
        }
        const [throws, workshops] = segment.offerings;
        if (change.throws) {
            throws.category = "Digital product";
            throws.questions = change.throws;
        }
        if (change.workshops) {
            workshops.questions = { ...workshops.questions, ...change.workshops };
        }
        if (change.address) {
            const identity = saved.systems["1"] as unknown as { responses: { value: { organisation?: { addressLine1: string } } }[] };
            identity.responses.forEach(response => { if (response.value?.organisation) { response.value.organisation.addressLine1 = change.address as string; } });
        }
        const sessions = Object.fromEntries([1, 2, 3, 4].map(number => [number,
            InterviewSession.fromJSON(saved.systems[String(number)], frameworkRegistry.getFramework(ids[number]))])) as Record<number, InterviewSession | null>;
        return reviewItems({ sessions, titles, organisationName: "Lumen", today: new Date("2026-12-22T12:00:00") }).filter(item => item.group === "second-look").map(item => item.text);
    };
    const has = (lines: string[], start: string) => lines.some(text => text.includes(start));
    // (A Review read takes about 4 s: each test keeps under the 40 s budget on a busy runner, so the answers run in three tests.)
    test("say the working with children check of the nation where a Workshop teaches minors, and nothing for Lumen as it is", () => {
        // (Lumen as it is: adults, its Liability insurance card names public liability: no line.)
        const lumen = rules({});
        expect(["Children online", "Working with children", "Public liability", "Professional indemnity"].some(start => has(lumen, start))).toBe(false);
        // (Minors: the Workshops teach children a skill: the DBS check in England, the PVG scheme in Scotland.)
        expect(has(rules({ age: "minor" }), "enhanced DBS check with the children's barred list")).toBe(true);
        expect(has(rules({ age: "minor", address: "1 High St\nEdinburgh\nEH1 1AA" }), "PVG scheme membership")).toBe(true);
    });
    test("say the Children's code for a children's app of your own, not for a download a marketplace runs", () => {
        // (A children's app of your own; a download from a marketplace runs on its service.)
        expect(has(rules({ age: "minor", throws: { o31: ["software"], o32: ["learning"], o29: ["download"], o29s: ["appstore"] } }), "ICO's Children's code")).toBe(true);
        expect(has(rules({ age: "minor", throws: { o31: ["files"], o32: ["printables"], o29: ["download"], o29s: ["marketplace"] } }), "ICO's Children's code")).toBe(false);
    });
    test("say the e-publication zero rate and the professional and public liability lines the answers leave uncovered", () => {
        // (An e-book; advice and work with no professional cover; a skill with only product liability cover.)
        expect(has(rules({ throws: { o31: ["read"], o32: ["book"] } }), "e-books, e-newspapers and e-magazines carry 0% VAT")).toBe(true);
        expect(has(rules({ workshops: { o34: ["advice"] } }), "Professional indemnity: a client can claim")).toBe(true);
        expect(has(rules({ insurance: "Product liability" }), "Public liability: a customer or member of the public")).toBe(true);
        // (Quillfield's Cyber insurance card names errors and omissions: its Build and Audit get no line.)
        expect(legal("Quillfield", new Date("2026-12-22T12:00:00")).some(item => /Errors and omissions|Professional indemnity|General liability/.test(item.text))).toBe(false);
    });


    // BUSINESS RATES BY NATION (the law by place proposal P4, G4): Lumen's studio, a premises of its own, moved as a test to Glasgow, Cardiff and Belfast.
    test("say the small business rate relief of the UK nation where the premises are", () => {
        const rates = (address: string) => movedTo({ addressLine1: address }).find(text => text.includes("Business rates:"))!;
        expect(rates("Unit 4, Hackney Wick Maker Yard\nLondon\nE9 5LN")).toContain("small business rate relief takes them to nothing at a rateable value up to £12,000, tapering to £15,000");
        expect(rates("Glasgow\nG1 1XQ")).toContain("the Small Business Bonus Scheme takes them to nothing at a rateable value up to £12,000, tapering to 25% off at £15,000 and to nothing at £20,000");
        expect(rates("Cardiff\nCF10 1EP")).toContain("up to £6,000, tapering to £12,000");
        expect(rates("Belfast\nBT1 5GS")).toContain("Land & Property Services. Small Business Rate Relief takes 50% off at a net annual value up to £2,000, 25% up to £5,000 and 20% up to £15,000");
    });

    // NORTHERN IRELAND'S OWN (the law by place proposal P4, G6): the EU's rules for goods.
    test("say Northern Ireland's rules for goods", () => {
        const belfast = movedTo({ addressLine1: "Belfast\nBT1 5GS" });
        expect(belfast.some(text => text.includes("Goods sold in Northern Ireland: the EU's rules for manufactured goods apply there under the Windsor Framework."))).toBe(true);
        expect(movedTo({}).some(text => text.includes("Goods sold in Northern Ireland"))).toBe(false);
    });

    // AUSTRALIA'S PRIVACY ACT (the law by place proposal P5, G19).
    test("say whom Australia's Privacy Act covers, its turnover line from the register", () => {
        const perth = movedTo({ country: "AU", legalForm: "Proprietary Limited Company (Pty Ltd)", addressLine1: "12 Hay St\nPerth WA\n6000" });
        expect(perth.some(text => text.includes("Privacy Act 1988: it covers a business with an annual turnover over $3,000,000, and, whatever its turnover, a health service provider"))).toBe(true);
        expect(movedTo({}).some(text => text.includes("Privacy Act 1988"))).toBe(false);
    });

    // THE PROVINCE'S OWN SALES TAX (the law by place proposal P2, G2): Lumen's studio moved, as a test, to a federal corporation in Vancouver, then Toronto.
    test("say the own sales tax of the province where a Canadian business works, beside the GST, and nothing in an HST province", () => {
        const moved = (address: string) => movedTo({ country: "CA", subdivision: "Federal (Corporations Canada)", legalForm: "Corporation (federal)", addressLine1: address });
        expect(moved("1100 Main St\nVancouver BC\nV6A 2T1").some(text => text.includes("British Columbia's PST at 7%, beside the 5% GST"))).toBe(true);
        expect(moved("1 Front St W\nToronto ON\nM5J 2X6").some(text => /PST|QST|RST/.test(text))).toBe(false);
    });
});


describe("the consumption tax's registration day, each country's rule (Research 25 F34; plan P6)", () => {
    // (The plan starts in January 2026: month ordinal 2026 * 12. The turnover passes the threshold in month index 6, July 2026.)
    const first = 2026 * 12;
    const steady = new Array<number>(24).fill(8000);
    test("GB: within 30 days of the end of the month it passes", () => {
        expect(registrationDueDay("GB", first, steady, 6, 90000)).toBe("2026-08-30");
    });
    test("IE 30 days, AU and NZ 21 days, from that month's first day", () => {
        expect(registrationDueDay("IE", first, steady, 6, 42500)).toBe("2026-07-31");
        expect(registrationDueDay("AU", first, steady, 6, 75000)).toBe("2026-07-22");
        expect(registrationDueDay("NZ", first, steady, 6, 60000)).toBe("2026-07-22");
    });
    test("CA: over four quarters, 29 days from the end of the month after the quarter; past $30,000 in one quarter, 29 days from that month", () => {
        expect(registrationDueDay("CA", first, steady, 6, 30000)).toBe("2026-11-29");
        const burst = [...new Array<number>(6).fill(0), 31000, ...new Array<number>(17).fill(0)];
        expect(registrationDueDay("CA", first, burst, 6, 30000)).toBe("2026-07-30");
    });
});

/* MAKING TAX DIGITAL FOR INCOME TAX (the bookkeeping proposal, change 6; Research 25 F37): a UK sole trader's forecast income in a tax year past the register's line. */
describe("Making Tax Digital for Income Tax from the forecast", () => {
    const month = (m: number, y: number) => ({ month: String(m).padStart(2, "0"), year: String(y) });
    const monthly = (price: string, start: { month: string; year: string }) => [{ ...createRevenueStream(), price, volume: "1", start }];

    test("gives the first tax year the forecast passes the line, and the 6 April a year after it ends", () => {
        expect(makingTaxDigitalOf({ country: "GB", legalForm: "Sole Trader", planStart: month(4, 2025), streams: monthly("3000", month(4, 2025)) })).toEqual({ taxYear: "2025 to 2026", line: 30_000, from: "2027-04-06" });
        expect(makingTaxDigitalOf({ country: "GB", legalForm: "Sole Trader", planStart: month(1, 2027), streams: monthly("3000", month(1, 2027)) })).toEqual({ taxYear: "2027 to 2028", line: 20_000, from: "2029-04-06" });
    });

    test("says nothing under every line, for a company, or outside the UK", () => {
        expect(makingTaxDigitalOf({ country: "GB", legalForm: "Sole Trader", planStart: month(1, 2027), streams: monthly("1500", month(1, 2027)) })).toBeNull();
        expect(makingTaxDigitalOf({ country: "GB", legalForm: "Private Company Limited by Shares", planStart: month(1, 2027), streams: monthly("3000", month(1, 2027)) })).toBeNull();
        expect(makingTaxDigitalOf({ country: "IE", legalForm: "Sole Trader", planStart: month(1, 2027), streams: monthly("3000", month(1, 2027)) })).toBeNull();
    });
});
