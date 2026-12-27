import { describe, expect, it } from "vitest";
import lumen from "../../data/examples/lumen-and-loom-studio.json";
import quillfield from "../../data/examples/quillfield-automation-llc.json";
import { countedAnswer, countedFoundation, switchedOffOfferingIds, withSwitchedOffKept } from "./countedOfferings.ts";
import { asBusinessCapabilityValue } from "./answers/AnswerBusinessCapability.ts";
import { withoutGoneOfferings } from "./cards/GeneratedCards.ts";
import { asBusinessFoundationValue } from "./businessFoundation/foundationPage.ts";

/** The Business System's answers of an example, by section: 1 Foundation, 2 Customer Engagement, 3 Infrastructure & Capability, 4 and 5 the Financials. */
function businessOf(example: unknown): Record<number, unknown> {
    const system = (example as { systems: Record<string, { responses: { sectionNumber: number; value: unknown }[] }> }).systems["3"];
    return Object.fromEntries(system.responses.map(response => [response.sectionNumber, response.value]));
}

function offeringIdsOf(foundation: unknown): string[] {
    return asBusinessFoundationValue(foundation).segments.flatMap(segment => segment.offerings.map(offering => offering.id));
}

/** The Foundation with one Offering switched off. */
function switchedOff(foundation: unknown, id: string): unknown {
    const value = foundation as { segments: { offerings: { id: string }[] }[] };
    return { ...value, segments: value.segments.map(segment => ({ ...segment, offerings: segment.offerings.map(offering => offering.id === id ? { ...offering, inactive: true } : offering) })) };
}

const examples = [["Lumen & Loom", lumen], ["Quillfield", quillfield]] as const;

describe("an Offering switched off with its eye", () => {
    for (const [name, example] of examples) {
        const business = businessOf(example);
        for (const id of offeringIdsOf(business[1])) {
            const foundation = switchedOff(business[1], id);
            const off = switchedOffOfferingIds(foundation);

            it(name + ": " + id + " is read as switched off and left out of the Foundation every other page reads", () => {
                expect(off).toEqual([id]);
                expect(asBusinessFoundationValue(foundation).segments.flatMap(segment => segment.offerings).find(offering => offering.id === id)?.inactive).toBe(true);
                expect(offeringIdsOf(countedFoundation(foundation))).not.toContain(id);
                expect(offeringIdsOf(countedFoundation(foundation)).length).toBe(offeringIdsOf(business[1]).length - 1);
            });

            it(name + ": " + id + " is nowhere in the other pages' answers as read, and every one comes back whole on save", () => {
                for (const section of [2, 3, 4, 5]) {
                    const saved = business[section];
                    const read = countedAnswer(saved, off);
                    // (Two mentions stay on purpose: the memory of the cards it made, so none is made again, and another Offering's cross-sell "from" it, which reads
                    // no sales from an Offering that is not counted.)
                    const { offeringActivitiesMade: _made, ...rest } = (read ?? {}) as Record<string, unknown>;
                    expect(JSON.stringify(rest).split('"from":"' + id + '"').join("")).not.toContain(id);
                    expect(withSwitchedOffKept(saved, read, off)).toEqual(saved);
                }
            });

            it(name + ": " + id + " survives Infrastructure & Capability's clean-up of gone Offerings (the save guard)", () => {
                const saved = asBusinessCapabilityValue(business[3]);
                const read = asBusinessCapabilityValue(countedAnswer(business[3], off));
                const cleaned = withoutGoneOfferings(read, offeringIdsOf(countedFoundation(foundation)));
                expect(withSwitchedOffKept(saved, cleaned, off)).toEqual(saved);
            });
        }
    }

    it("keeps an edit made on the page and puts back only what the page never saw", () => {
        const saved = { cards: [{ id: "a", name: "Kiln", offeringIds: ["o1", "o2"], offeringShares: { o1: "50", o2: "50" } }, { id: "b", name: "Glaze", offeringIds: ["o2"] }, { id: "c", name: "Van", offeringIds: ["o1"] }], demand: { o1: { units: "3" }, o2: { units: "4" } } };
        const read = countedAnswer(saved, ["o2"]);
        expect(read).toEqual({ cards: [{ id: "a", name: "Kiln", offeringIds: ["o1"], offeringShares: { o1: "50" } }, { id: "c", name: "Van", offeringIds: ["o1"] }], demand: { o1: { units: "3" } } });
        // (The founder renames the kiln and deletes the van, both cards they can see.)
        const edited = { ...read, cards: [{ ...read.cards[0], name: "Gas kiln" }] };
        expect(withSwitchedOffKept(saved, edited, ["o2"])).toEqual({ cards: [{ id: "a", name: "Gas kiln", offeringIds: ["o1", "o2"], offeringShares: { o1: "50", o2: "50" } }, { id: "b", name: "Glaze", offeringIds: ["o2"] }], demand: { o1: { units: "3" }, o2: { units: "4" } } });
    });

    it("changes nothing while no Offering is switched off, and a card serving every Offering stays", () => {
        const saved = { cards: [{ id: "a", offeringIds: ["*"] }, { id: "b", offeringIds: [] }] };
        expect(countedAnswer(saved, [])).toBe(saved);
        expect(countedAnswer(saved, ["o1"])).toEqual(saved);
        expect(withSwitchedOffKept(saved, saved, [])).toBe(saved);
    });
});
