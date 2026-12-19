import { describe, expect, it } from "vitest";

import { groupOf, inGroup, inGroups, keyValueRuns, watchOut } from "./infoGroups";

describe("the order of an \"i\" (Interface 9, section 8)", () => {

    it("reads each standard phrase into its group", () => {
        expect(groupOf("How steady their pay is.")).toBe("app");
        expect(groupOf({ title: "Direct Buyers", text: "purchasing for their own use." })).toBe("app");
        expect(groupOf("From this Offering's Sales Forecast on Foundation & Engagement: 24 prospects.")).toBe("before");
        expect(groupOf("The age groups offered follow the life stage chosen in Positioning.")).toBe("before");
        expect(groupOf({ title: "Customer Segments", text: "(3. Business System)", onOpen: () => undefined })).toBe("before");
        expect(groupOf("Your choice starts the ratings on Body Language and Communication & Voice.")).toBe("after");
        expect(groupOf("The price beside each of your Offerings on Financials then counts only the competitors that meet it.")).toBe("after");
        expect(groupOf("Choose up to three.")).toBe("how");
        expect(groupOf("Select all that apply.")).toBe("how");
        expect(groupOf("Optional.")).toBe("how");
        expect(groupOf("1 = Weak, 5 = Strong.")).toBe("how");
        expect(groupOf("If they are in more than one place, make another Segment.")).toBe("how");
        expect(groupOf("Based on: Aaker (1997), Dimensions of brand personality.")).toBe("references");
        expect(groupOf(inGroup("after", "Shown on the Calendar."))).toBe("after");
        // (Read from the walk of every "i", 2026-12-15: each kind as the owner's five groups place it.)
        expect(groupOf("Keep: Maintain satisfaction and encourage continued engagement.")).toBe("app");
        expect(groupOf("From your order to its arrival. Capacity & Delivery adds it to the Calendar Time of the Offerings it serves.")).toBe("app");
        expect(groupOf("Expected sales come from Sales Forecast on Foundation & Engagement where it is filled in; otherwise enter them here.")).toBe("before");
        expect(groupOf("The Segment's choice of where they buy starts this; change it freely.")).toBe("before");
        expect(groupOf("Why it matters to them: what they want to achieve, as ticked on their Profiles, the most chosen first.")).toBe("before");
        expect(groupOf("Your choices write the Mission's draft; change the text freely.")).toBe("after");
        expect(groupOf("Your Offerings tick these lines, so each task can be matched with what does it for them.")).toBe("after");
        expect(groupOf("Colours, grooming and scent go in the text below.")).toBe("how");
        expect(groupOf("For another place, tick Other and write it.")).toBe("how");
        expect(groupOf("Example: \"We believe a thing made slowly is used for longer.\"")).toBe("app");
    });

    it("keeps each group's points in their written order, the groups in theirs", () => {
        const groups = inGroups(["Choose one.", "What it is.", "Based on: a work.", "Optional.", "What else it is."]);
        expect(groups.map(entry => entry.group)).toEqual(["app", "how", "references"]);
        expect(groups[0].points).toEqual(["What it is.", "What else it is."]);
        expect(groups[1].points).toEqual(["Choose one.", "Optional."]);
    });

    it("puts a Watch out after the instructions and before the references", () => {
        const groups = inGroups(["Based on: a work.", watchOut("Tax counted as income", "it is not revenue."), "Choose one.", "What it is."]);
        expect(groups.map(entry => entry.group)).toEqual(["app", "how", "watch", "references"]);
    });

    it("finds the key values: money, shares, figures with units, marked words", () => {
        const bold = (text: string) => keyValueRuns(text).filter(run => run.bold).map(run => run.text);
        expect(bold("Pay £1,500 to £6,000 a year, 7.5% interest, over 60 months.")).toEqual(["£1,500 to £6,000", "7.5%", "60 months"]);
        expect(bold("Up to 50 KB each, the **logo** first.")).toEqual(["50 KB", "logo"]);
        expect(bold("Choose up to three.")).toEqual([]);
    });

});
