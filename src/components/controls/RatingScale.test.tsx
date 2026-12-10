import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import RatingScale, { type Rating } from "./RatingScale";
import RatingScaleGroup from "./RatingScaleGroup";
import { ratingScaleMeaning } from "./RatingScaleEnds";
import RadioChoice from "./RadioChoice";
import TickBox from "./TickBox";

/** A rating that keeps its own value, as a card does. */
function Kept({ onChange }: { onChange?: (next: Rating | undefined) => void }) {
    const [value, setValue] = useState<Rating | undefined>(undefined);
    return (
        <RatingScale
            label="Good support"
            name="support"
            value={value}
            onChange={next => { setValue(next); onChange?.(next); }}
            lowLabel="Weak"
            highLabel="Strong"
        />
    );
}

describe("RatingScale", () => {

    afterEach(() => cleanup());

    it("draws five rounds, low to high, in one named radio group with their words", () => {
        render(<Kept />);
        const group = screen.getByRole("radiogroup", { name: "Good support" });
        const rounds = within(group).getAllByRole("radio");
        expect(rounds.map(round => round.getAttribute("aria-label"))).toEqual([
            "1 of 5, Weak", "2 of 5", "3 of 5", "4 of 5", "5 of 5, Strong"
        ]);
        // One name for the row, so the arrows move along it.
        expect(new Set(rounds.map(round => (round as HTMLInputElement).name))).toEqual(new Set(["support"]));
        // The numbers 1 to 5 stand over the rounds, once; no end word is drawn (owner, 2026-11-04: the "i" says what 1 and 5 mean).
        expect([...document.querySelectorAll(".rating-scale-ends > span")].map(span => span.textContent)).toEqual(["1", "2", "3", "4", "5"]);
        expect(screen.queryByText("Weak")).toBeNull();
        expect(ratingScaleMeaning({ low: "Weak", high: "Strong" })).toBe("1 = Weak, 5 = Strong.");
    });

    it("chooses a round, moves to another, and clears when the chosen round is pressed again", () => {
        const onChange = vi.fn();
        render(<Kept onChange={onChange} />);
        const round = (n: number) => screen.getByRole("radio", { name: new RegExp("^" + n + " of 5") }) as HTMLInputElement;
        fireEvent.click(round(4));
        expect(onChange).toHaveBeenLastCalledWith(4);
        expect(round(4).checked).toBe(true);
        fireEvent.click(round(2));
        expect(onChange).toHaveBeenLastCalledWith(2);
        expect(round(2).checked).toBe(true);
        expect(round(4).checked).toBe(false);
        fireEvent.click(round(2));
        expect(onChange).toHaveBeenLastCalledWith(undefined);
        expect(screen.getAllByRole("radio").some(r => (r as HTMLInputElement).checked)).toBe(false);
    });

    it("chooses from the keyboard: Space on a focused round", () => {
        const onChange = vi.fn();
        render(<Kept onChange={onChange} />);
        const third = screen.getByRole("radio", { name: /^3 of 5/ });
        third.focus();
        expect(document.activeElement).toBe(third);
        // Space on a radio is a click in the browser.
        fireEvent.click(third);
        expect(onChange).toHaveBeenLastCalledWith(3);
    });

    it("cannot be changed while disabled", () => {
        render(<RatingScale label="Speed" name="speed" value={3} onChange={() => {}} disabled />);
        for (const round of screen.getAllByRole("radio")) {
            expect((round as HTMLInputElement).disabled).toBe(true);
        }
    });

});

describe("RatingScaleGroup", () => {

    afterEach(() => cleanup());

    it("says the end words once for all rows and gives each row its own group", () => {
        const onChange = vi.fn();
        render(
            <RatingScaleGroup
                label="How do they do on what customers value?"
                name="k9"
                rows={[{ id: "price", label: "Lower price" }, { id: "speed", label: "Speed" }]}
                values={{ speed: 5 }}
                onChange={onChange}
                lowLabel="Weak"
                highLabel="Strong"
            />
        );
        // The numbers are said once for all rows.
        expect(document.querySelectorAll(".rating-scale-ends")).toHaveLength(1);
        const price = screen.getByRole("radiogroup", { name: "Lower price" });
        const speed = screen.getByRole("radiogroup", { name: "Speed" });
        expect((within(speed).getByRole("radio", { name: /^5 of 5/ }) as HTMLInputElement).checked).toBe(true);
        // Each row's rounds have a name of their own, so a choice in one row never moves another.
        expect((within(price).getAllByRole("radio")[0] as HTMLInputElement).name).not.toBe((within(speed).getAllByRole("radio")[0] as HTMLInputElement).name);
        fireEvent.click(within(price).getByRole("radio", { name: /^1 of 5/ }));
        expect(onChange).toHaveBeenLastCalledWith("price", 1);
        fireEvent.click(within(speed).getByRole("radio", { name: /^5 of 5/ }));
        expect(onChange).toHaveBeenLastCalledWith("speed", undefined);
    });

    it("selectable: a ticked row shows its rating, unticking hides and clears it, and the tick works from the keyboard", () => {
        function Reviewed() {
            const [selected, setSelected] = useState<string[]>([]);
            const [values, setValues] = useState<Partial<Record<string, Rating>>>({});
            return (
                <RatingScaleGroup
                    label="Where are they reviewed, and how are they rated?"
                    name="k6"
                    rows={[{ id: "google", label: "Google" }, { id: "trustpilot", label: "Trustpilot" }]}
                    values={values}
                    onChange={(id, next) => setValues(previous => ({ ...previous, [id]: next }))}
                    lowLabel="Poor"
                    highLabel="Excellent"
                    selectable
                    selected={selected}
                    onSelect={(id, on) => setSelected(previous => on ? [...previous, id] : previous.filter(entry => entry !== id))}
                />
            );
        }
        render(<Reviewed />);
        expect(screen.queryByRole("radiogroup", { name: "Google" })).toBeNull();
        const google = screen.getByRole("checkbox", { name: "Google" });
        // Space on a tick box is a click in the browser.
        google.focus();
        fireEvent.click(google);
        const rounds = screen.getByRole("radiogroup", { name: "Google" });
        fireEvent.click(within(rounds).getByRole("radio", { name: /^4 of 5/ }));
        expect((within(rounds).getByRole("radio", { name: /^4 of 5/ }) as HTMLInputElement).checked).toBe(true);
        // Unticked: the rounds go, and ticked again the row starts unrated.
        fireEvent.click(google);
        expect(screen.queryByRole("radiogroup", { name: "Google" })).toBeNull();
        fireEvent.click(google);
        expect(within(screen.getByRole("radiogroup", { name: "Google" })).getAllByRole("radio").some(r => (r as HTMLInputElement).checked)).toBe(false);
        // The numbers are still said once.
        expect(document.querySelectorAll(".rating-scale-ends")).toHaveLength(1);
        expect(screen.queryByRole("radiogroup", { name: "Trustpilot" })).toBeNull();
    });

    it("shows what a row carries under it", () => {
        render(
            <RatingScaleGroup
                label="How easy do they make each stage for customers?"
                name="k7"
                rows={[{ id: "support", label: "Support & Follow Up", below: <span>A note under the row</span> }]}
                values={{}}
                onChange={() => {}}
                lowLabel="Hard"
                highLabel="Easy"
            />
        );
        expect(screen.getByText("A note under the row")).toBeTruthy();
        expect(screen.getByRole("radiogroup", { name: "Support & Follow Up" })).toBeTruthy();
    });

});

describe("Boxes written again only when they change (useQuietInput)", () => {

    afterEach(() => cleanup());

    /** A page that draws again at every key, its boxes unchanged, as a dialog's page did: each draw hands them new handlers. */
    function Page({ ticked, rated, onTick }: { ticked: boolean; rated?: Rating; onTick: (next: boolean) => void }) {
        return (
            <div>
                <TickBox aria-label="Agree" checked={ticked} onChange={event => onTick(event.target.checked)} />
                <RadioChoice label="Size" group="size" value="small" options={[{ id: "small", label: "Small" }, { id: "large", label: "Large" }]} onChange={() => {}} />
                <RatingScale label="Fit" name="fit" value={rated} onChange={() => {}} />
            </div>
        );
    }

    it("leaves a tick box and the rounds untouched when the page draws again with the same values, and still calls the newest handler", () => {
        const first = vi.fn();
        const { container, rerender } = render(<Page ticked={false} onTick={first} />);
        const written: string[] = [];
        const watch = new MutationObserver(records => records.forEach(record => written.push(record.attributeName ?? record.type)));
        watch.observe(container, { attributes: true, subtree: true, childList: true });
        const newest = vi.fn();
        rerender(<Page ticked={false} onTick={newest} />);
        rerender(<Page ticked={false} onTick={newest} />);
        watch.takeRecords().forEach(record => written.push(record.attributeName ?? record.type));
        watch.disconnect();
        expect(written).toEqual([]);
        fireEvent.click(screen.getByRole("checkbox", { name: "Agree" }));
        expect(first).not.toHaveBeenCalled();
        expect(newest).toHaveBeenCalledWith(true);
    });

    it("writes a box again when what it shows changes", () => {
        const { rerender } = render(<Page ticked={false} onTick={() => {}} />);
        rerender(<Page ticked={true} rated={4} onTick={() => {}} />);
        expect((screen.getByRole("checkbox", { name: "Agree" }) as HTMLInputElement).checked).toBe(true);
        expect((within(screen.getByRole("radiogroup", { name: "Fit" })).getByRole("radio", { name: "4 of 5" }) as HTMLInputElement).checked).toBe(true);
    });

});

