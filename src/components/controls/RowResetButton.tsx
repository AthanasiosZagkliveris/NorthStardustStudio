import { ButtonHTMLAttributes } from "react";

/**
 * THE ROW'S RESET (owner, 2026-12-01 18:55 UTC+2: "no more reset all button, but only next to each row. It would appear next to the name, with a symbol button and
 * a tooltip over hovering, only when a value has changed"): the one symbol that puts a row's value back to the app's own. It stands after the row's name (and its
 * "i"), 6px from it (--info-gap), in the "i"'s family: the same 24px disc, ring and fill under the pointer, a turning arrow in place of the letter. It is shown only
 * while the row differs from the app's value; its name says what it puts back ("Reset Planning to 3 months"), and the app's tooltip says it under the pointer.
 */
export default function RowResetButton({ label, className, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
    return (
        <button type="button" {...rest} aria-label={label} title={label} className={"info-note-button row-reset-button" + (className ? " " + className : "")}>
            <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" focusable="false">
                <path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
                <path d="M4.5 3.5v4h4" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
        </button>
    );
}
