import { describe, expect, it } from "vitest";
import { offeringAsks, offeringKept, offeringOptions, offeringShown, offeringWho, type OfferingContext } from "./OfferingQuestions.ts";

/* HOW DO THEY BOOK IT? (O39; owner's go 2026-12-24 14:12 UTC+2; the plan "Booking an offering", section 5): when it is asked, what narrows it, and its five scenarios. */
const ids = (options: readonly { id: string }[]) => options.map(option => option.id);
const service = (country: string, more: Partial<OfferingContext> = {}): OfferingContext => ({ type: "Service", country, ...more });

describe("How do they book it?", () => {
    it("is asked only of a Service sold by the session, the course or hours or days of work, given live online or in person", () => {
        const context = service("GB", { buysAt: ["online", "direct"] });
        for (const sale of ["session", "course", "hours"]) {
            expect(offeringAsks("o39", context, { o34: ["skill"], o25: [sale], o29: ["inperson"] })).toBe(true);
            expect(offeringAsks("o39", context, { o34: ["skill"], o25: [sale], o29: ["live"] })).toBe(true);
        }
        for (const sale of ["project", "words", "retainer", "share"]) {
            expect(offeringAsks("o39", context, { o34: ["work"], o25: [sale], o29: ["inperson"] })).toBe(false);
        }
        // (Sent online only: nothing to attend.)
        expect(offeringAsks("o39", context, { o34: ["task"], o25: ["hours"], o29: ["byyou"] })).toBe(false);
        // (A product is bought, not booked.)
        expect(offeringAsks("o39", { ...context, type: "Physical product" }, { o25: ["item"], o29: ["delivered"] })).toBe(false);
        expect(offeringAsks("o39", { ...context, type: "Digital product" }, { o25: ["access"], o29: ["online"] })).toBe(false);
    });

    it("offers the ways that follow where the Segment buys, the marketplaces that take this end result, and the studio only at your place", () => {
        const answers = { o34: ["experience"], o25: ["session"], o29: ["inperson"], o29w: ["yours"] };
        const all = service("GB", { buysAt: ["online", "marketplace", "direct"], marketplaces: ["treatwell", "etsy", "mytutor"] });
        expect(ids(offeringOptions("o39", all, answers))).toEqual(["page", "treatwell", "phone", "studio"]);
        expect(offeringOptions("o39", all, answers).find(option => option.id === "treatwell")?.label).toBe("On Treatwell");
        // (At your place, Where? alone: they book when they are there (2026-12-24 18:41 UTC+2); before, Which shops sell it? had to tick Your own shop or studio too.)
        expect(ids(offeringOptions("o39", service("GB", { buysAt: ["shop"] }), answers))).toEqual(["studio"]);
        expect(ids(offeringOptions("o39", service("GB", { buysAt: ["shop"] }), { ...answers, o29w: ["theirs"] }))).toEqual([]);
        // (Another business's shop and markets add no way to book.)
        expect(ids(offeringOptions("o39", service("GB", { buysAt: ["shop", "markets"] }), { ...answers, o29w: ["theirs"], o40: ["concession"] }))).toEqual([]);
        // (A marketplace booked for in-person work is not offered for a live online session.)
        const tasks = service("AU", { buysAt: ["marketplace"], marketplaces: ["airtasker", "preply"] });
        expect(ids(offeringOptions("o39", tasks, { o34: ["task"], o25: ["hours"], o29: ["inperson"] }))).toEqual(["airtasker"]);
        expect(ids(offeringOptions("o39", tasks, { o34: ["task"], o25: ["hours"], o29: ["live"] }))).toEqual([]);
        expect(ids(offeringOptions("o39", tasks, { o34: ["skill"], o25: ["session"], o29: ["live"] }))).toEqual(["preply"]);
    });

    it("keeps one way left, starts on the booking page, and names the buyer of a Proxy Segment", () => {
        const answers = { o34: ["skill"], o25: ["session"], o29: ["inperson"] };
        expect(offeringKept("o39", service("CA", { buysAt: ["online", "markets"] }), answers)).toEqual(["page"]);
        expect(offeringAsks("o39", service("CA", { buysAt: ["online", "markets"] }), answers)).toBe(false);
        expect(offeringKept("o39", service("CA", { buysAt: ["markets"] }), answers)).toBeNull();
        expect(offeringShown(answers, service("GB", { buysAt: ["online", "direct"] })).o39).toEqual(["page"]);
        // (Unticked to none, it stays none.)
        expect(offeringShown({ ...answers, o39: [] }, service("GB", { buysAt: ["online", "direct"] })).o39).toBeUndefined();
        expect(offeringWho("o39", "How do they book it?", { endsUser: true })).toBe("How do your buyers book it?");
    });

    it("the five scenarios of the plan", () => {
        // Belfast sports massage therapist: online, own studio, Treatwell.
        const belfast = service("GB", { buysAt: ["online", "shop", "marketplace"], marketplaces: ["treatwell"] });
        expect(ids(offeringOptions("o39", belfast, { o34: ["experience"], o25: ["session"], o29: ["inperson"], o29w: ["yours"], o40: ["own"] }))).toEqual(["page", "treatwell", "studio"]);
        // Lunenburg kayak tour guide: online, markets and events: the booking page, kept.
        expect(offeringKept("o39", service("CA", { buysAt: ["online", "markets"] }), { o34: ["experience"], o25: ["session"], o29: ["inperson"], o29w: ["theirs"] })).toEqual(["page"]);
        // Adelaide piano tuner: directly from you, at their home: by phone, kept.
        expect(offeringKept("o39", service("AU", { buysAt: ["direct"] }), { o34: ["task"], o25: ["session"], o29: ["inperson"], o29w: ["theirs"] })).toEqual(["phone"]);
        // Dunedin wedding celebrant: online and directly, hours or days of work: asked.
        expect(ids(offeringOptions("o39", service("NZ", { buysAt: ["online", "direct"] }), { o34: ["work"], o25: ["hours"], o29: ["inperson"], o29w: ["theirs"] }))).toEqual(["page", "phone"]);
        // Plymouth surf school: online, own shop, ClassBento, a course.
        const plymouth = service("GB", { buysAt: ["online", "shop", "marketplace"], marketplaces: ["classbento"] });
        expect(ids(offeringOptions("o39", plymouth, { o34: ["skill"], o25: ["course"], o29: ["inperson"], o29w: ["yours"], o40: ["own"] }))).toEqual(["page", "classbento", "studio"]);
    });
});
