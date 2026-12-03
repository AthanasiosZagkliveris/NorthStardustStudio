import type { CSSProperties } from "react";

/**
 * THE AMOUNT SLIDER (Research 8, section 8.1, E9; owner, 2026-12-02 01:38 UTC+2: "review the app's style, and use a slider to match with it"): one amount between a
 * lowest and a highest, in whole units, in the style of the Rating Scale. Its track is the radio's recess, the part up to the handle the radio's blue, the
 * handle a round of the radio's size with its ring and glow (amount-slider.css); the two ends in the small type of the rating's numbers, the chosen amount over
 * the handle. There is no handle until the first touch or key, so nothing is chosen in advance. The arrow keys move by one, Page Up and Page Down by five; a
 * screen reader says the amount with its currency. The one control of its kind (Interface 1, beside the Rating Scale).
 */
export default function AmountSlider({ label, value, low, high, symbol, currencyName, onChange, disabled }: {
    /** What is chosen, for a screen reader. */
    label: string;
    /** The amount chosen, or undefined before the first touch. */
    value: number | undefined;
    low: number;
    high: number;
    /** Written before each amount (£, €, $). */
    symbol: string;
    /** Said after the amount by a screen reader ("pounds a month"). */
    currencyName: string;
    onChange: (next: number) => void;
    disabled?: boolean;
}) {
    const chosen = value !== undefined;
    const at = chosen ? (value - low) / (high - low) * 100 : 0;
    const clamp = (next: number) => Math.max(low, Math.min(high, Math.round(next)));
    return (
        <div className={"amount-slider" + (chosen ? "" : " amount-slider-unset")} style={{ "--amount-at": at + "%" } as CSSProperties}>
            <span className="amount-slider-amount" aria-hidden="true">{chosen ? symbol + value + " a month" : " "}</span>
            <input
                type="range"
                className="amount-slider-input"
                min={low}
                max={high}
                step={1}
                value={chosen ? value : low}
                disabled={disabled}
                aria-label={label}
                aria-valuetext={chosen ? value + " " + currencyName : "Not chosen"}
                onChange={event => onChange(clamp(Number(event.currentTarget.value)))}
                onKeyDown={event => {
                    // (Page Up and Page Down by five; the first key gives the handle, from the lowest amount.)
                    const from = chosen ? value : low;
                    if (event.key === "PageUp" || event.key === "PageDown") {
                        event.preventDefault();
                        onChange(clamp(from + (event.key === "PageUp" ? 5 : -5)));
                    } else if (!chosen && (event.key === "ArrowLeft" || event.key === "ArrowDown" || event.key === "Home")) {
                        event.preventDefault();
                        onChange(low);
                    }
                }}
            />
            <span className="amount-slider-ends" aria-hidden="true">
                <span>{symbol + low}</span>
                <span>{symbol + high}</span>
            </span>
        </div>
    );
}
