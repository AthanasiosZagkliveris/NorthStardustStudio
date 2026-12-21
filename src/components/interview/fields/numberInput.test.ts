import { describe, expect, it } from "vitest";

import { NUMBER_LIMITS, limitedHexText, limitedNumberText, numberInputMode, numberStep, roundedNumberText, shownNumberText } from "./numberInput.ts";

describe("limitedNumberText", () => {

    const percent = NUMBER_LIMITS.percent;

    it("keeps digits and one point within the limits", () => {
        expect(limitedNumberText("12", "1", percent)).toBe("12");
        expect(limitedNumberText("12.", "12", percent)).toBe("12.");
        expect(limitedNumberText("12.5", "12.", percent)).toBe("12.5");
        expect(limitedNumberText(".5", ".", percent)).toBe(".5");
        expect(limitedNumberText("100", "10", percent)).toBe("100");
        expect(limitedNumberText("", "5", percent)).toBe("");
    });

    it("blocks letters", () => {
        expect(limitedNumberText("12a", "12", percent)).toBe("12");
        expect(limitedNumberText("€", "", NUMBER_LIMITS.money)).toBe("");
    });

    it("blocks a minus sign", () => {
        expect(limitedNumberText("-", "", percent)).toBe("");
        expect(limitedNumberText("-5", "5", percent)).toBe("5");
    });

    it("blocks a second point", () => {
        expect(limitedNumberText("1.2.", "1.2", percent)).toBe("1.2");
    });

    it("blocks going over the maximum", () => {
        expect(limitedNumberText("150", "15", percent)).toBe("15");
        expect(limitedNumberText("100.5", "100.", percent)).toBe("100.");
        expect(limitedNumberText("601", "60", NUMBER_LIMITS.payments)).toBe("60");
        expect(limitedNumberText("99.9", "99.", NUMBER_LIMITS.cancelPercent)).toBe("99.9");
        expect(limitedNumberText("99.91", "99.9", NUMBER_LIMITS.cancelPercent)).toBe("99.9");
    });

    it("rounds more decimals than the field takes, typed or pasted; a whole number takes no point", () => {
        expect(limitedNumberText("39.258", "39.25", percent)).toBe("39.26");
        expect(limitedNumberText("33.333", "33.33", NUMBER_LIMITS.ownership)).toBe("33.33");
        expect(limitedNumberText("8.25", "8.2", NUMBER_LIMITS.perParticipant)).toBe("8.3");
        expect(limitedNumberText("99.999", "99.99", percent)).toBe("100.00");
        expect(limitedNumberText("1.", "1", NUMBER_LIMITS.payments)).toBe("1");
    });

    it("rounds what was typed to the field's decimals, never more than 2 (owner, 2026-12-08: 39.258 turns into 39.26)", () => {
        expect(roundedNumberText("39.258", percent)).toBe("39.26");
        expect(roundedNumberText("33.3333", NUMBER_LIMITS.ownership)).toBe("33.33");
        expect(roundedNumberText("8.25", NUMBER_LIMITS.perParticipant)).toBe("8.3");
        expect(roundedNumberText("1.005", percent)).toBe("1.01");
        expect(roundedNumberText("99.999", percent)).toBe("100.00");
        expect(roundedNumberText("12.", percent)).toBe("12");
        expect(roundedNumberText("12.5", percent)).toBe("12.5");
        expect(roundedNumberText("", percent)).toBe("");
        expect(roundedNumberText("1,200", NUMBER_LIMITS.money)).toBe("1,200");
    });

    it("shows a decimal with exactly 2 digits and a whole number as it is (owner, 2026-12-08)", () => {
        expect(shownNumberText("5.5")).toBe("5.50");
        expect(shownNumberText("33.33")).toBe("33.33");
        expect(shownNumberText("20")).toBe("20");
        expect(shownNumberText("12.")).toBe("12.");
        expect(shownNumberText("")).toBe("");
    });

    it("picks the width step from what the field allows (Design 7, VAR019; owner, 2026-12-08)", () => {
        expect(numberStep(NUMBER_LIMITS.months)).toBe("square");
        expect(numberStep(NUMBER_LIMITS.years)).toBe("square");
        expect(numberStep(NUMBER_LIMITS.percent)).toBe("xs");
        expect(numberStep(NUMBER_LIMITS.ownership)).toBe("xs");
        expect(numberStep(NUMBER_LIMITS.hoursDay)).toBe("xs");
        expect(numberStep(NUMBER_LIMITS.payments)).toBe("xs");
        expect(numberStep(NUMBER_LIMITS.moneyExtra)).toBe("code");
        expect(numberStep(NUMBER_LIMITS.volume)).toBe("code");
        expect(numberStep(NUMBER_LIMITS.money)).toBe("s");
    });

    it("refuses pasted text the same way, whole", () => {
        expect(limitedNumberText("250", "", percent)).toBe("");
        expect(limitedNumberText("2x 30", "", NUMBER_LIMITS.perMonth)).toBe("");
        expect(limitedNumberText("1,200", "", NUMBER_LIMITS.money)).toBe("");
        expect(limitedNumberText("45.5", "", percent)).toBe("45.5");
    });

    it("lets a value saved before the limits be deleted a character at a time", () => {
        expect(limitedNumberText("1,20", "1,200", NUMBER_LIMITS.money)).toBe("1,20");
        expect(limitedNumberText("1200", "1,200", NUMBER_LIMITS.money)).toBe("1200");
        expect(limitedNumberText("1,2000", "1,200", NUMBER_LIMITS.money)).toBe("1,200");
    });

    it("refuses anything else in place of a value saved before the limits", () => {
        expect(limitedNumberText("-5", "1,200", NUMBER_LIMITS.money)).toBe("1,200");
        expect(limitedNumberText("ab", "150", percent)).toBe("150");
    });

    it("takes averages to two decimals for monthly counts and items per order", () => {
        expect(limitedNumberText("1.5", "1.", NUMBER_LIMITS.perMonth)).toBe("1.5");
        expect(limitedNumberText("1.4", "1.", NUMBER_LIMITS.itemsPerOrder)).toBe("1.4");
        expect(limitedNumberText("1.", "1", NUMBER_LIMITS.perItem)).toBe("1");
        expect(limitedNumberText("1.", "1", NUMBER_LIMITS.bidsPerYear)).toBe("1");
    });

    it("asks for the keypad that suits the box", () => {
        expect(numberInputMode(NUMBER_LIMITS.payments)).toBe("numeric");
        expect(numberInputMode(percent)).toBe("decimal");
    });

});

describe("limitedHexText", () => {

    it("keeps a # and up to six hex characters", () => {
        expect(limitedHexText("#", "")).toBe("#");
        expect(limitedHexText("#1a2b3c", "#1a2b3")).toBe("#1a2b3c");
        expect(limitedHexText("1a2", "1a")).toBe("1a2");
        expect(limitedHexText("", "#abc")).toBe("");
    });

    it("blocks anything else", () => {
        expect(limitedHexText("#1a2b3c4", "#1a2b3c")).toBe("#1a2b3c");
        expect(limitedHexText("#12g", "#12")).toBe("#12");
        expect(limitedHexText("##", "#")).toBe("#");
    });

});
