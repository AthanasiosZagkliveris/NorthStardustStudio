import { InputHTMLAttributes, ReactElement, Ref, useLayoutEffect, useRef } from "react";

import { FILL_OFF } from "./fillOff.ts";

/** The boxes one does not type into: they take no FILL_OFF. */
const NOT_TYPED = new Set(["checkbox", "radio", "range", "file", "button", "submit", "reset", "hidden", "color", "image"]);

type InputProps = InputHTMLAttributes<HTMLInputElement> & { ref?: Ref<HTMLInputElement> };

/**
 * A TICK BOX OR A ROUND IS WRITTEN AGAIN ONLY WHEN IT CHANGES (the deep clean, 2026-12-10; Research 12, s4). React writes a box's `type` and `name` into the page
 * every time the part around it draws, even when nothing changed -- each key typed into a dialog redrew every tick box and rating round on the page under it
 * (330 tick boxes and 560 rounds for five keys on Foundation & Engagement), and each write made the browser work out the whole page's styles again. This hands
 * back the same element while what the box shows (its checked, value, disabled, name, words ...) is the same, so React leaves it alone; its handlers always
 * reach the newest ones the part was given. Used by the shared controls that draw an <input> (TickBox, RadioChoice, RatingScale).
 */
export function useQuietInput(props: InputProps): ReactElement {
    const latest = useRef(props);
    useLayoutEffect(() => {
        latest.current = props;
    });
    const handlers = useRef<Record<string, (...args: unknown[]) => unknown>>({});
    const previous = useRef<{ shown: [string, unknown][]; element: ReactElement } | null>(null);

    // (What the box shows: every prop but a handler; a handler counts only by being there or not. A ref counts as itself.)
    const shown = Object.entries(props).map(([key, value]): [string, unknown] => [key, typeof value === "function" && key !== "ref" ? "handler" : value]);
    const kept = previous.current;
    if (kept && kept.shown.length === shown.length && kept.shown.every(([key, value], index) => key === shown[index][0] && Object.is(value, shown[index][1]))) {
        return kept.element;
    }
    const given: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(props)) {
        if (typeof value === "function" && key !== "ref") {
            handlers.current[key] ??= (...args: unknown[]) => (latest.current as Record<string, ((...a: unknown[]) => unknown) | undefined>)[key]?.(...args);
            given[key] = handlers.current[key];
        } else {
            given[key] = value;
        }
    }
    // (A box one types into is not a login field: FILL_OFF, fillOff.ts. A tick, a choice or a rating round takes none.)
    const typed = !NOT_TYPED.has(String(given.type ?? "text"));
    const element = typed ? <input {...FILL_OFF} {...(given as InputProps)} /> : <input {...(given as InputProps)} />;
    previous.current = { shown, element };
    return element;
}

/** The same as a part of its own, for a box drawn in a list (a rating's five rounds, a choice's options): `<QuietInput type="radio" ... />`. */
export function QuietInput(props: InputProps): ReactElement {
    return useQuietInput(props);
}
