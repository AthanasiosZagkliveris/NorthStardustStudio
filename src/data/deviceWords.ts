/*
    WORDS THAT FIT THE DEVICE (owner, 2026-12-13: "the app guide should fit on the users device. Mentioning shortcut on mobile does not make sense. Check if there
    are other information, in other parts too, that they should be adjusted on different devices"; Interface 9, section 6). One rule for every text the app
    shows about how to use it: on a touch screen (no pointer that hovers, a finger that taps) every Click reads Tap, and what needs a keyboard or a pointer --
    a shortcut, Escape, the arrow keys, hovering -- is left out or said the touch way. The first-visit tour follows it (Interface 11, section 5).
*/

/** A text said one way with a mouse or a trackpad, another with a finger. A plain string is said the same way on both, its Click read as Tap. */
export type DeviceText = string | { readonly pointer: string; readonly touch: string };

/** Click reads Tap on a touch screen (Interface 11, section 5, last paragraph; Interface 9, section 6). */
export function tapped<T extends string | readonly (string | readonly string[])[] | undefined>(words: T): T {
    const swap = (text: string) => text.replace(/Click/g, "Tap").replace(/click/g, "tap");
    if (words === undefined) {
        return words;
    }
    if (typeof words === "string") {
        return swap(words) as T;
    }
    return (words as readonly (string | readonly string[])[]).map(part => typeof part === "string" ? swap(part) : part.map(swap)) as unknown as T;
}

/** A text as this device says it: its touch words on a touch screen (or its Click read as Tap), its pointer words elsewhere. */
export function deviceText(text: DeviceText, touch: boolean): string {
    if (typeof text === "string") {
        return touch ? tapped(text) : text;
    }
    return touch ? text.touch : text.pointer;
}
