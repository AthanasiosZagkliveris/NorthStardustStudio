import { ButtonHTMLAttributes } from "react";

/**
 * THE EYE (owner, 2026-12-27: "Let's create the eye symbol that is a common one"): the one button that switches a card on or off for the whole plan, an Offering's.
 * A "+"-family box like the funnel (FunnelButton: the 32px box, the card's tone, filled under the pointer) with the drawn eye; switched off (`off`), the eye is
 * struck through and the box filled, as the funnel is while it leaves something out. One toggle button: its name stays the same in both states and
 * `aria-pressed` says whether the card is counted (W3C ARIA Authoring Practices, Button pattern).
 */
export default function EyeButton({ off, className, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { off: boolean }) {
    return (
        <button
            type="button"
            {...rest}
            className={"plus-box plus-box-small funnel-box eye-box" + (className ? " " + className : "")}
            aria-pressed={!off}
            data-active={off ? "" : undefined}
        >
            <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 12s3.3-6 9-6 9 6 9 6-3.3 6-9 6-9-6-9-6z" />
                <circle cx="12" cy="12" r="2.75" />
                {/* (Struck through: a wide stroke in the filled box's own ground opens a gap in the eye on each side of the line, so the line reads on its own.) */}
                {off && <line className="eye-box-gap" x1="4" y1="4" x2="20" y2="20" strokeWidth="6" />}
                {off && <line x1="4" y1="4" x2="20" y2="20" />}
            </svg>
            <span className="press-area" aria-hidden="true" />
        </button>
    );
}
