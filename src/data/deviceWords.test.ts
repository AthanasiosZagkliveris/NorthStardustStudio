import { describe, expect, it } from "vitest";
import { deviceText, tapped } from "./deviceWords.ts";
import { APP_GUIDE, FUTURE_FEATURES, SPECS_AND_LIMITATIONS, type HandbookPart } from "./handbook.ts";

/* WORDS THAT FIT THE DEVICE (owner, 2026-12-13; Interface 9, section 6): what a touch screen shows says nothing of a keyboard or a pointer. */

/** Every text the Handbook shows on this kind of device, as the Handbook draws it (Workbook.tsx, HandbookText). */
function shownTexts(parts: readonly HandbookPart[], touch: boolean): string[] {
    const shown = (item: { on?: "pointer" | "touch" }) => item.on === undefined || item.on === (touch ? "touch" : "pointer");
    return parts.filter(shown).flatMap(part => [part.heading, ...part.blocks.filter(shown).flatMap(block =>
        "text" in block ? [deviceText(block.text, touch)] : "points" in block ? block.points.map(point => deviceText(point, touch)) : [block.tour])]);
}

const KEYBOARD_OR_POINTER = /\bCtrl\b|⌘|\bEscape\b|\bEsc\b|\bhover|\bclick|\bkeyboard shortcut|\bkeys?\b|\bmouse\b|\bcomputer\b/i;

describe("words that fit the device", () => {

    it("reads Click as Tap on a touch screen, and keeps it with a pointer", () => {
        expect(deviceText("Click a day.", true)).toBe("Tap a day.");
        expect(deviceText("Click a day.", false)).toBe("Click a day.");
        expect(deviceText({ pointer: "Drag or click", touch: "Tap to choose" }, true)).toBe("Tap to choose");
        expect(tapped(["Click it.", ["click this"]])).toEqual(["Tap it.", ["tap this"]]);
    });

    it("shows no shortcut, key, hover or click in the Handbook on a touch screen", () => {
        const texts = [APP_GUIDE, SPECS_AND_LIMITATIONS, FUTURE_FEATURES].flatMap(parts => shownTexts(parts, true));
        // (Specs & Limitations says the app is built to WCAG 2.2 AA, every control reachable "with the keyboard": a fact about the app, not an instruction.)
        const offending = texts.filter(text => KEYBOARD_OR_POINTER.test(text) && !text.startsWith("Built to WCAG"));
        expect(offending).toEqual([]);
    });

    it("keeps the keyboard shortcuts with a mouse or a trackpad", () => {
        const texts = shownTexts(APP_GUIDE, false);
        expect(texts).toContain("Keyboard shortcuts");
        expect(texts.some(text => text.includes("Ctrl+K"))).toBe(true);
    });
});
