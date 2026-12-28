import { describe, expect, it } from "vitest";
import { asBusinessCapabilityValue, type BusinessCapabilityValue } from "../answers/AnswerUtils.ts";
import { offeringActivitiesFor, underMadeName, untouchedOfferingActivity, usedOfferingInstead, withOfferingActivities, type OfferingWork } from "./offeringActivities.ts";
import { dayBefore, madeCardDates, madeCardOrderFaults } from "./madeCardDates.ts";

/* THE ACTIVITY CARDS AN OFFERING'S ANSWERS MAKE (the Offering-made cards plan; offeringActivities.ts and madeCardDates.ts). */

const dates = { planStart: "2027-01-01", opening: "2027-03-01" };
const all = (capability: BusinessCapabilityValue) => [...capability.activities.flatMap(category => category.activities), ...capability.offering.activities];
const offering = (id: string, type: string, answers: Record<string, string[]>, business = false, name = "Offering " + id): OfferingWork => ({ id, name, type, answers, business });
const throws = offering("o1", "Physical product", { o26: ["make"], o26m: ["own"], o27: ["before"] }, false, "Handwoven Throws");
const classes = offering("o2", "Service", { o34: ["skill"], o35: ["own"], o25: ["session"], o29: ["inperson"], o29w: ["yours"] }, false, "Needle Weaving Workshops");
const empty = () => asBusinessCapabilityValue({});

describe("the cards each Offering's answers make", () => {
    it("by Type and answers", () => {
        expect(offeringActivitiesFor(throws)).toEqual(["workshop", "suppliers", "stock", "make"]);
        expect(offeringActivitiesFor(offering("p", "Physical product", { o26: ["make"], o26m: ["other"], o26s: ["you"] }))).toEqual(["suppliers", "stock"]);
        expect(offeringActivitiesFor(offering("p", "Physical product", { o26: ["resell"], o26s: ["maker"] }))).toEqual(["suppliers"]);
        expect(offeringActivitiesFor(offering("d", "Digital product", { o31: ["software"] }))).toEqual(["build", "update"]);
        expect(offeringActivitiesFor(offering("d", "Digital product", { o31: ["read"], o32: ["book"] }))).toEqual(["write"]);
        expect(offeringActivitiesFor(offering("d", "Digital product", { o31: ["files"] }))).toEqual(["design"]);
        expect(offeringActivitiesFor(classes)).toEqual(["prepare", "deliver"]);
        expect(offeringActivitiesFor(offering("s", "Service", { o34: ["advice"], o35: ["own"], o25: ["project"] }, true))).toEqual(["prepare", "deliver", "quote"]);
        expect(offeringActivitiesFor(offering("s", "Service", { o34: ["task"], o35: ["other"], o25: ["retainer"] }))).toEqual(["suppliers", "quote"]);
        // (Any Type sold to a business Segment is quoted.)
        expect(offeringActivitiesFor(offering("d", "Digital product", { o31: ["files"] }, true))).toEqual(["design", "quote"]);
    });

    it("makes them named for the Offering, in their places, dated", () => {
        const made = withOfferingActivities(empty(), [throws, classes], dates);
        const names = all(made).map(activity => activity.name);
        expect(names).toContain("Make the products: Handwoven Throws");
        expect(names).toContain("Prepare the session: Needle Weaving Workshops");
        const workshop = made.activities.find(category => category.id === "pre-operational")?.activities.find(activity => activity.offeringActivity === "workshop:o1");
        expect(workshop).toMatchObject({ type: "capex", timing: "one-off", startsOn: "before", offeringIds: ["o1"], startDate: "2027-01-01", endDate: "2027-02-28" });
        const make = made.offering.activities.find(activity => activity.offeringActivity === "make:o1");
        // (No rate or sales yet: the making starts with the Opening Date.)
        expect(make).toMatchObject({ category: "production", timing: "routine", frequency: "weekly", startsOn: "before", startDate: "2027-03-01" });
        const prepare = made.offering.activities.find(activity => activity.offeringActivity === "prepare:o2");
        expect(prepare).toMatchObject({ timing: "one-off", frequency: "", startsOn: "before", startDate: "2027-01-01", endDate: "2027-02-28", description: "Get your equipment ready, plan the lessons, make the kits and handouts, and try a session out." });
        expect(made.offeringActivitiesMade).toHaveLength(6);
        // (Run again: nothing moves.)
        expect(withOfferingActivities(made, [throws, classes], dates)).toBe(made);
    });

    it("follows the Offering's name and answers; goes while untouched, stays once edited", () => {
        const made = withOfferingActivities(empty(), [throws], dates);
        const renamed = withOfferingActivities(made, [{ ...throws, name: "Throws" }], dates);
        expect(all(renamed).map(activity => activity.name)).toContain("Make the products: Throws");
        const resold = withOfferingActivities(made, [{ ...throws, answers: { o26: ["resell"], o26s: ["you"] } }], dates);
        expect(all(resold).map(activity => activity.offeringActivity).sort()).toEqual(["stock:o1", "suppliers:o1"]);
        const edited = { ...made, offering: { ...made.offering, activities: made.offering.activities.map(activity => activity.offeringActivity === "make:o1" ? { ...activity, hours: { f1: "6" }, performerIds: ["f1"] } : activity) } };
        const gone = withOfferingActivities(edited, [], dates);
        expect(all(gone).map(activity => activity.offeringActivity)).toEqual(["make:o1"]);
    });

    it("names Prepare in the Offering card's words, by What is one sale?", () => {
        const name = (sale: string) => all(withOfferingActivities(empty(), [{ ...classes, answers: { ...classes.answers, o25: [sale] } }], dates))
            .find(activity => activity.offeringActivity === "prepare:o2")?.name;
        expect(name("session")).toBe("Prepare the session: Needle Weaving Workshops");
        expect(name("course")).toBe("Prepare the course: Needle Weaving Workshops");
        expect(name("project")).toBe("Prepare the service: Needle Weaving Workshops");
        // (The answer changed: the card's name follows, even once edited.)
        const made = withOfferingActivities(empty(), [classes], dates);
        const edited = { ...made, offering: { ...made.offering, activities: made.offering.activities.map(activity => ({ ...activity, hours: { f1: "6" }, performerIds: ["f1"] })) } };
        const course = withOfferingActivities(edited, [{ ...classes, answers: { ...classes.answers, o25: ["course"] } }], dates);
        expect(course.offering.activities.find(activity => activity.offeringActivity === "prepare:o2")?.name).toBe("Prepare the course: Needle Weaving Workshops");
    });

    it("keeps a made card on its own Offering, even once edited; the founder's own card in its place keeps its own", () => {
        const made = withOfferingActivities(empty(), [throws, classes], dates);
        const ticked = { ...made, offering: { ...made.offering, activities: made.offering.activities.map(activity => activity.offeringActivity === "make:o1" ? { ...activity, hours: { f1: "6" }, performerIds: ["f1"], offeringIds: ["o1", "o2"] } : activity) } };
        const kept = withOfferingActivities(ticked, [throws, classes], dates).offering.activities.find(activity => activity.offeringActivity === "make:o1")!;
        expect(kept.offeringIds).toEqual(["o1"]);
        expect(underMadeName(kept)).toBe(true);
        expect(underMadeName({ name: "Weaving on the looms", offeringActivity: "make:o1" })).toBe(false);
    });

    it("makes the session itself, with its Duration and the setting up and clearing away inside it", () => {
        const withDuration = asBusinessCapabilityValue({ delivery: { o2: { sessionHours: "4" } } });
        const card = withOfferingActivities(withDuration, [classes], dates).offering.activities.find(activity => activity.offeringActivity === "deliver:o2")!;
        expect(card).toMatchObject({ name: "Deliver the session: Needle Weaving Workshops", timing: "routine", frequency: "weekly", startsOn: "opening", startDate: "2027-03-01",
            description: "Give each session of 4 hours, set up before it, clear away after, and restock the materials." });
        // (Its length in words, as people say it, never a clock time ("of 04:00 hours" until 2026-12-28).)
        const said = (sessionHours: string) => withOfferingActivities(asBusinessCapabilityValue({ delivery: { o2: { sessionHours } } }), [classes], dates).offering.activities.find(activity => activity.offeringActivity === "deliver:o2")!.description;
        expect(said("1")).toBe("Give each session of 1 hour, set up before it, clear away after, and restock the materials.");
        expect(said("1.5")).toBe("Give each session of 1 hour 30 minutes, set up before it, clear away after, and restock the materials.");
        expect(said("0.75")).toBe("Give each session of 45 minutes, set up before it, clear away after, and restock the materials.");
        const course = withOfferingActivities(empty(), [{ ...classes, answers: { ...classes.answers, o25: ["course"] } }], dates).offering.activities.find(activity => activity.offeringActivity === "deliver:o2")!;
        expect(course).toMatchObject({ name: "Deliver the course: Needle Weaving Workshops", description: "Give each course, set up before it, clear away after, and restock the materials." });
        // (A project is not given in sessions: its card delivers the work each client bought (Questions 19 s4.33).)
        expect(offeringActivitiesFor({ ...classes, answers: { ...classes.answers, o25: ["project"] } })).toEqual(["prepare", "deliver", "quote"]);
        const project = withOfferingActivities(empty(), [{ ...classes, answers: { ...classes.answers, o25: ["project"] } }], dates).offering.activities.find(activity => activity.offeringActivity === "deliver:o2")!;
        expect(project).toMatchObject({ name: "Deliver the service: Needle Weaving Workshops", description: "Do the work each client has bought, from the first day to the hand-over." });
    });

    it("an untouched Prepare made weekly before becomes one-off", () => {
        const made = withOfferingActivities(empty(), [classes], dates);
        const weekly = { ...made, offering: { ...made.offering, activities: made.offering.activities.map(activity => activity.offeringActivity === "prepare:o2" ? { ...activity, timing: "routine" as const, frequency: "weekly", endsOn: "opening" as const } : activity) } };
        const card = withOfferingActivities(weekly, [classes], dates).offering.activities.find(activity => activity.offeringActivity === "prepare:o2")!;
        expect(card).toMatchObject({ timing: "one-off", frequency: "" });
        expect(card.endsOn).toBeUndefined();
    });

    it("a card the founder deleted is not made again for that Offering", () => {
        const made = withOfferingActivities(empty(), [throws], dates);
        const deleted = { ...made, offering: { ...made.offering, activities: made.offering.activities.filter(activity => activity.offeringActivity !== "make:o1") } };
        expect(all(withOfferingActivities(deleted, [throws], dates)).some(activity => activity.offeringActivity === "make:o1")).toBe(false);
    });

    it("the founder's own card can stand in its place", () => {
        const own = { ...asBusinessCapabilityValue({ offering: { activities: [{ id: "mine", category: "production", name: "Weaving on the looms", timing: "routine", frequency: "weekly", startDate: "2027-01-01" }] } }) };
        const made = withOfferingActivities(own, [throws], dates);
        const card = made.offering.activities.find(activity => activity.offeringActivity === "make:o1")!;
        expect(untouchedOfferingActivity(card)).toBe(true);
        const swapped = usedOfferingInstead(made, card.id, "mine");
        expect(swapped.offering.activities.find(activity => activity.id === "mine")?.offeringActivity).toBe("make:o1");
        expect(swapped.offering.activities.some(activity => activity.id === card.id)).toBe(false);
        // (Kept its own name; never made again.)
        const again = withOfferingActivities(swapped, [throws], dates);
        expect(again.offering.activities.find(activity => activity.id === "mine")?.name).toBe("Weaving on the looms");
        expect(again.offering.activities.filter(activity => activity.offeringActivity === "make:o1")).toHaveLength(1);
    });
});

describe("the dates Tiles works out", () => {
    it("makes the first month's sales before the opening, at the making's rate, and orders the Lead weeks before", () => {
        const capability = asBusinessCapabilityValue({
            offering: {
                resources: [{ id: "loom", category: "equipment", group: "production-machinery", name: "Loom", quantity: "1", offeringIds: ["o1"],
                    machine: { powered: false, uses: [], works: "one", crew: "", upTo: "", mixed: "", rated: true, rates: { o1: { units: "1", time: "10", per: "hrs" } } } }],
                providers: [{ id: "yarnco", category: "suppliers", name: "Yarn Co", leadWeeks: "2" }],
                activities: [
                    { id: "make", category: "production", name: "Make the products: Throws", timing: "routine", frequency: "weekly", startsOn: "before", startDate: "2027-01-01", offeringIds: ["o1"], offeringActivity: "make:o1",
                        performerIds: ["f1"], hours: { f1: "10" }, production: { unitId: "loom", hours: "", rateUnits: "1", rateHours: "10", inputs: [] } },
                    { id: "stock", category: "production", name: "Suppliers & stock: Throws", timing: "routine", frequency: "weekly", startsOn: "before", startDate: "2027-01-01", offeringIds: ["o1"], offeringActivity: "stock:o1", performerIds: ["yarnco"] }
                ]
            }
        });
        const dated = madeCardDates(capability, { ...dates, firstMonthUnits: { o1: 4 } });
        // (1 a week, 4 in the first month: four weeks before the Opening Date; the yarn two weeks before that.)
        expect(dated.offering.activities.find(activity => activity.id === "make")?.startDate).toBe("2027-02-01");
        expect(dated.offering.activities.find(activity => activity.id === "stock")?.startDate).toBe("2027-01-18");
        expect(dayBefore("2027-03-01")).toBe("2027-02-28");
    });

    it("names a card that starts before the one it waits for has ended", () => {
        const made = withOfferingActivities(empty(), [throws], dates);
        expect(madeCardOrderFaults(made)).toEqual([]);
        const late = { ...made, activities: made.activities.map(category => ({ ...category, activities: category.activities.map(activity => activity.offeringActivity === "workshop:o1" ? { ...activity, startsOn: undefined, endDate: "2027-03-10" } : activity) })) };
        expect(madeCardOrderFaults(late).map(fault => fault.text)).toEqual(["“Set up the workshop: Handwoven Throws” ends after “Make the products: Handwoven Throws” starts: the machines are installed and tested before any making."]);
    });
});
