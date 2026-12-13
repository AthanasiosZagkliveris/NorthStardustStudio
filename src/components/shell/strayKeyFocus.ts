/**
 * NO FOCUS RING FROM A LONE SHIFT OR PRINT SCREEN (Design 2 s6, "Every focus ring reads 3:1"; owner, 2026-12-12: "Why is a wireframe appearing around
 * different components?"). A control pressed with the pointer keeps the focus without a ring. The browser draws its ring (:focus-visible) as soon as
 * any key is pressed while it holds the focus, and Shift (the Windows screenshot keys, Win+Shift+S) and Print Screen count as keys. So the
 * control last pressed showed the keyboard ring with no keyboard in use. A lone modifier or Print Screen is not keyboard use (React Aria's
 * useFocusVisible ignores Shift, Control and Meta on their own for the same reason). Here, after a pointer press, such a key gives the focus back
 * to the same control without the ring (`focusVisible: false`). Tab, the arrows, Enter, Escape and every other key still show it (WCAG 2.4.7).
 * Text boxes are left alone: their ring is drawn on every focus, and Shift types capitals there. One rule for every control, set once here.
 */
const STRAY_KEYS = new Set(["Shift", "PrintScreen"]);

/** A place that is typed in: its ring shows on any focus, and Shift is part of typing there. */
function typedIn(node: Element): boolean {
    if (node instanceof HTMLInputElement) {
        return !["button", "checkbox", "radio", "range", "color", "file", "submit", "reset", "image"].includes(node.type);
    }
    return node instanceof HTMLTextAreaElement || node instanceof HTMLSelectElement || (node instanceof HTMLElement && node.isContentEditable);
}

export function installStrayKeyFocus(target: Document = document): void {

    // The last way the user moved: true after a pointer press, false after a key that is keyboard use.
    let byPointer = false;

    target.addEventListener("pointerdown", () => {
        byPointer = true;
    }, true);

    target.addEventListener("keydown", (event: KeyboardEvent) => {
        if (!STRAY_KEYS.has(event.key)) {
            // (Ctrl, Alt and the Windows key alone do not turn the ring on in the browser; any other key is keyboard use.)
            if (!["Control", "Alt", "Meta", "AltGraph", "CapsLock"].includes(event.key)) {
                byPointer = false;
            }
            return;
        }
        const active = target.activeElement;
        if (!byPointer || !(active instanceof HTMLElement) || active === target.body || typedIn(active)) {
            return;
        }
        // (The same control keeps the focus; only the ring the key turned on is taken back. A popup it opened stays open.)
        active.blur();
        active.focus({ preventScroll: true, focusVisible: false } as FocusOptions);
    }, true);

}
