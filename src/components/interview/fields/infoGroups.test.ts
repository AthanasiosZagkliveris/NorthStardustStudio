import { describe, expect, it } from "vitest";

import { groupOf, inGroup, inGroups, keyValueRuns } from "./infoGroups";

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
    });

    it("keeps each group's points in their written order, the groups in theirs", () => {
        const groups = inGroups(["Choose one.", "What it is.", "Based on: a work.", "Optional.", "What else it is."]);
        expect(groups.map(entry => entry.group)).toEqual(["app", "how", "references"]);
        expect(groups[0].points).toEqual(["What it is.", "What else it is."]);
        expect(groups[1].points).toEqual(["Choose one.", "Optional."]);
    });

    it("finds the key values: money, shares, figures with units, marked words", () => {
        const bold = (text: string) => keyValueRuns(text).filter(run => run.bold).map(run => run.text);
        expect(bold("Pay £1,500 to £6,000 a year, 7.5% interest, over 60 months.")).toEqual(["£1,500 to £6,000", "7.5%", "60 months"]);
        expect(bold("Up to 50 KB each, the **logo** first.")).toEqual(["50 KB", "logo"]);
        expect(bold("Choose up to three.")).toEqual([]);
    });

});
