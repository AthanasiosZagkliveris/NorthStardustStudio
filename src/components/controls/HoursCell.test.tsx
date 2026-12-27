import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it } from "vitest";
import HoursCell from "./HoursCell.tsx";
import { HOURS_LIMITS, TEAM_HOURS_MOST, hoursLimitOfPeriod, hoursStep, keptHoursText, shownHoursText, typedHoursText } from "./hoursInput.ts";

let kept = "";
function Box({ start, maxHours = HOURS_LIMITS.month }: { start: string; maxHours?: number }) {
    const [value, setValue] = useState(start);
    return <HoursCell aria-label="Hours" maxHours={maxHours} value={value} onChange={next => { kept = next; setValue(next); }} />;
}

afterEach(cleanup);

describe("the Time cell, hh:mm (owner, 2026-12-21)", () => {
    it("shows the kept hours as hours and minutes, the hours of at least 2 digits", () => {
        expect(shownHoursText("1.5")).toBe("01:30");
        expect(shownHoursText("0.4167")).toBe("00:25");
        expect(shownHoursText("0.42")).toBe("00:25");
        expect(shownHoursText("125")).toBe("125:00");
        expect(shownHoursText("8760")).toBe("8760:00");
        expect(shownHoursText("")).toBe("");
    });

    it("takes digits and one colon before at most 2 digits of minutes; whole hours only, no more than the field's most", () => {
        expect(typedHoursText("2:30", "2:3", 24)).toBe("2:30");
        expect(typedHoursText("2:", "2", 24)).toBe("2:");
        expect(typedHoursText("2.5", "2", 24)).toBe("2");
        expect(typedHoursText("2:305", "2:30", 24)).toBe("2:30");
        expect(typedHoursText("25", "2", 24)).toBe("2");
        expect(typedHoursText("8760", "876", HOURS_LIMITS.year)).toBe("8760");
        expect(typedHoursText("8761", "876", HOURS_LIMITS.year)).toBe("876");
        expect(typedHoursText("a", "", 24)).toBe("");
    });

    it("keeps the length in hours; minutes over 59 go into the hours; never past the most", () => {
        expect(keptHoursText("1:30", 730)).toBe("1.5");
        expect(keptHoursText("0:75", 730)).toBe("1.25");
        expect(keptHoursText("0:25", 730)).toBe("0.4167");
        expect(keptHoursText("2", 730)).toBe("2");
        expect(keptHoursText("24:30", 24)).toBe("24");
        expect(keptHoursText("", 24)).toBe("");
        expect(keptHoursText(":", 24)).toBe("");
    });

    it("takes the most hours of its period and the width step they need", () => {
        expect(hoursLimitOfPeriod("a day")).toBe(24);
        expect(hoursLimitOfPeriod("a week")).toBe(168);
        expect(hoursLimitOfPeriod("a month")).toBe(730);
        expect(hoursLimitOfPeriod("in all")).toBe(8760);
        expect(hoursStep(HOURS_LIMITS.month)).toBe("xs");
        expect(hoursStep(HOURS_LIMITS.year)).toBe("code");
        // (A Team cell holds up to 999:59 on every card, the XS step, so its hours stand beside the name with the name whole: owner, 2026-12-27.)
        expect(hoursStep(TEAM_HOURS_MOST)).toBe("xs");
        expect(keptHoursText("1200:00", TEAM_HOURS_MOST)).toBe("999");
    });

    it("rolls minutes over 59 into the hours once it is left, and a point on a phone's keypad stands for the colon", () => {
        render(<Box start="" />);
        const box = screen.getByLabelText("Hours") as HTMLInputElement;
        expect(box.placeholder).toBe("00:00");
        fireEvent.focus(box);
        fireEvent.change(box, { target: { value: "0:75" } });
        expect(box.value).toBe("0:75");
        expect(kept).toBe("1.25");
        fireEvent.blur(box);
        expect(box.value).toBe("01:15");
        fireEvent.focus(box);
        fireEvent.change(box, { target: { value: "2.45" } });
        expect(box.value).toBe("2:45");
        fireEvent.blur(box);
        expect(box.value).toBe("02:45");
        expect(kept).toBe("2.75");
    });

    it("is not a login field and takes its width step from its most hours", () => {
        render(<Box start="8" maxHours={HOURS_LIMITS.year} />);
        const box = screen.getByLabelText("Hours");
        expect(box.getAttribute("autocomplete")).toBe("off");
        expect(box.getAttribute("data-size")).toBe("code");
        expect((box as HTMLInputElement).value).toBe("08:00");
    });
});
