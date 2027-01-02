import { describe, expect, it } from "vitest";
import { addMonthsIso, monthsBetweenIso, periodEndIso, stageEnds, stageMessages, stageOf } from "./BusinessStage";
import { keyDateText, keyDates, relativeDay } from "./KeyDates";

const day = (iso: string) => new Date(iso + "T12:00:00");

describe("the business stage from the Opening Date", () => {

    it("is planning before the Opening Date and with none, launching from it, managing from 12 months after it, growing from 24", () => {

        const today = day("2026-10-24");
        expect(stageOf("", today)).toBe("plan");
        expect(stageOf("2026-10-25", today)).toBe("plan");
        expect(stageOf("2026-10-24", today)).toBe("launch");
        expect(stageOf("2025-10-25", today)).toBe("launch");
        expect(stageOf("2025-10-24", today)).toBe("manage");
        expect(stageOf("2024-10-25", today)).toBe("manage");
        expect(stageOf("2024-10-24", today)).toBe("grow");

    });

    it("follows a changed Opening Date at once", () => {

        const today = day("2026-10-24");
        expect(stageOf("2026-03-01", today)).toBe("launch");
        expect(stageOf("2027-03-01", today)).toBe("plan");

    });

});

describe("what the Review says of the stage's time", () => {

    const today = day("2026-10-24");

    it("says the time left to the opening while planning, and that planning started at the Plan Start", () => {

        expect(stageMessages("2027-01-24", "2026-05-01", today)[0]).toBe("Planning: 3 months to the Opening Date (24 Jan 2027). Planning started in May 2026, the Plan Start.");
        expect(stageMessages("2027-01-24", "", today)[0]).toBe("Planning: 3 months to the Opening Date (24 Jan 2027).");
        expect(stageMessages("", "", today)[0]).toContain("no Opening Date is set");

    });

    it("says how far into the window the launching, the managing and the growing are, and what is left", () => {

        expect(stageMessages("2026-04-24", "", today)[0]).toBe("Launching: month 7 of 12 since the Opening Date (24 Apr 2026). 6 months left to prove the Early Positioning Statement or change it, until 24 Apr 2027.");
        expect(stageMessages("2025-12-24", "", today)[0]).toContain("Only 2 months left");
        expect(stageMessages("2025-04-24", "", today)[0]).toBe("Managing: 6 months left of the Core Market Positioning's horizon, until 24 Apr 2027 (the Opening Date was 24 Apr 2025).");
        expect(stageMessages("2023-04-24", "", today)[0]).toContain("Growing: year 2 of 3 of the stage");
        expect(stageMessages("2020-04-24", "", today)[0]).toContain("past its 3-year window");

    });

});

describe("the stages' durations", () => {

    const today = day("2026-10-24");

    it("move the stages: the opening, then Launching, Managing and Growing for as long as each is set", () => {

        const longer = { launching: 18, managing: 6, growing: 2 };
        // Opened 15 months ago: launching by the defaults' 12... no longer; with 18 months it still is.
        expect(stageOf("2025-07-24", today)).toBe("manage");
        expect(stageOf("2025-07-24", today, longer)).toBe("launch");
        // Opened 22 months ago: managing with the longer launching (18, then 6 more), growing with the defaults.
        expect(stageOf("2024-12-24", today)).toBe("manage");
        expect(stageOf("2024-12-24", today, longer)).toBe("manage");
        expect(stageOf("2024-04-24", today, longer)).toBe("grow");

    });

    it("sum into the ends of the windows, the Growing years counted as twelve months each", () => {

        expect(stageEnds()).toEqual({ launching: 12, managing: 24, growing: 60 });
        expect(stageEnds({ launching: 6, managing: 6, growing: 1 })).toEqual({ launching: 6, managing: 12, growing: 24 });

    });

    it("change what the Review says: the launching's months", () => {

        const durations = { launching: 9, managing: 12, growing: 3 };
        expect(stageMessages("2026-04-24", "", today, durations)[0]).toContain("month 7 of 9");

    });

});

describe("Planning's months", () => {

    it("run from the Plan Start to the Opening Date, whole months, none where either is missing", () => {

        expect(monthsBetweenIso("2025-02-01", "2025-04-01")).toBe(2);
        expect(monthsBetweenIso("2026-08-01", "2027-02-01")).toBe(6);
        expect(monthsBetweenIso("", "2027-02-01")).toBe(0);
        expect(monthsBetweenIso("2027-03-01", "2027-02-01")).toBe(0);

    });

});

describe("the key dates of the plan", () => {
    const day = (iso: string) => new Date(iso + "T12:00:00");

    describe("the key dates", () => {

        const today = day("2026-10-24");

        it("are the plan's start, the registration, the opening and the ends of the stage windows, in time order, each behind or ahead", () => {

            const entries = keyDates({ planStart: "2026-03-01", registrationDate: "2026-03-02", openingDate: "2026-10-01" }, today);
            expect(entries.map(entry => [entry.id, entry.date, entry.when])).toEqual([
                ["plan-start", "2026-03-01", "past"],
                ["registered", "2026-03-02", "past"],
                ["opening", "2026-10-01", "past"],
                ["launching-ends", "2027-10-01", "ahead"],
                ["managing-ends", "2028-10-01", "ahead"],
                ["growing-ends", "2031-10-01", "ahead"]
            ]);

        });

        it("leave out a date that is missing, and the windows with no Opening Date", () => {

            expect(keyDates({ planStart: "2026-03-01", registrationDate: "", openingDate: "" }, today).map(entry => entry.id)).toEqual(["plan-start"]);
            expect(keyDates({ planStart: "", registrationDate: "", openingDate: "" }, today)).toEqual([]);

        });

        it("say how far each is: today, days, months, years", () => {

            expect(relativeDay("2026-10-24", today)).toBe("today");
            expect(relativeDay("2026-10-01", today)).toBe("23 days ago");
            expect(relativeDay("2027-10-01", today)).toBe("in 11 months");
            expect(relativeDay("2031-10-01", today)).toBe("in 4.9 years");
            const opening = keyDates({ planStart: "", registrationDate: "", openingDate: "2026-10-01" }, today).find(entry => entry.id === "opening")!;
            expect(keyDateText(opening, today)).toBe("Opening Date: 1 Oct 2026 (23 days ago), the business opens: Launching begins.");

        });

    });
});

describe("months later, as the calendar and the law count them", () => {
    it("never makes a day the month does not have (31 January and a month: 28 February)", () => {
        expect(addMonthsIso("2027-01-31", 1)).toBe("2027-02-28");
        expect(addMonthsIso("2028-01-31", 1)).toBe("2028-02-29");
        expect(addMonthsIso("2027-03-15", 12)).toBe("2028-03-15");
    });

    it("ends a period on the month's last day where it starts on one (Companies Act 2006 s443)", () => {
        expect(periodEndIso("2027-02-28", 9)).toBe("2027-11-30");
        expect(periodEndIso("2027-04-30", 1)).toBe("2027-05-31");
        expect(periodEndIso("2027-08-31", 6)).toBe("2028-02-29");
        expect(periodEndIso("2027-03-15", 9)).toBe("2027-12-15");
    });
});
