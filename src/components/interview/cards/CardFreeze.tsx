import { useLayoutEffect, useRef } from "react";

/** The controls a frozen card leaves live: its eye, which switches it back on (EyeButton), and an "i", which still opens (Design 2 s6, rule 14). */
const LEFT_LIVE = ".eye-box, .info-note-button";
const CONTROLS = "input, textarea, select, button";

/**
 * A CARD SWITCHED OFF IS FROZEN (an Offering switched off with its eye; owner, 2026-12-27): every control in it is disabled, as a finished activity's are
 * (Design 2 s6, rule 14), and comes back as it was once the card is switched on. A finished activity holds its fields in one disabled fieldset; a Foundation card's
 * bands are laid out as the card's own children (09-segment-frame-and-dialogs.css), so this part disables them in place instead and draws nothing.
 * Put it once in the frozen card's head.
 */
export default function CardFreeze() {
    const marker = useRef<HTMLSpanElement | null>(null);
    const frozen = useRef(new Set<HTMLElement>());

    // (After every drawing of the card: a control drawn since, as a band that opens, is frozen too.)
    useLayoutEffect(() => {
        const card = marker.current?.closest("[data-card-frame]");
        card?.querySelectorAll<HTMLInputElement>(CONTROLS).forEach(control => {
            if (!control.disabled && !control.matches(LEFT_LIVE)) {
                control.disabled = true;
                frozen.current.add(control);
            }
        });
    });

    // (Switched on again: only what this part froze is given back.)
    useLayoutEffect(() => {
        const held = frozen.current;
        return () => {
            held.forEach(control => { (control as HTMLInputElement).disabled = false; });
            held.clear();
        };
    }, []);

    return <span ref={marker} hidden />;
}
