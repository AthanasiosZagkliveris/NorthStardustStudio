import { ButtonHTMLAttributes } from "react";

/**
 * THE ROW'S RESET (owner, 2026-12-01 18:55 UTC+2: "no more reset all button, but only next to each row. It would appear next to the name, with a symbol button and
 * a tooltip over hovering, only when a value has changed"): the one symbol that puts a row's value back to the app's own. It stands after the row's name (and its
 * "i"), 6px from it (--info-gap), in the "i"'s family: the same 16px disc (--info-disc; its press area 24px), ring and fill under the pointer, a turning arrow in place of the letter: the Improvement System's round arrow (src/assets/system-icons/24-improvement.svg) turned back, as Reload's turns forward (owner, 2026-12-01 22:13 UTC+2, round 24). It is shown only
 * while the row differs from the app's value; its name says what it puts back ("Reset Planning to 3 months"), and the app's tooltip says it under the pointer.
 */
export default function RowResetButton({ label, className, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
    return (
        <button type="button" {...rest} aria-label={label} title={label} className={"info-note-button row-reset-button" + (className ? " " + className : "")}>
            <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" focusable="false">
                <path d="M3 12a9 9 0 1 0 2.64-6.36L3 8M3 3v5h5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
        </button>
    );
}
