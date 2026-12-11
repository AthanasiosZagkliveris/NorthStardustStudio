import { startTransition, useCallback, useLayoutEffect, useRef, useState } from "react";

/**
 * THE LETTERS SHOW AT ONCE, THE PAGE FOLLOWS (the speed round of 2026-12-11; Research 12, s4; owner: "Is there space to optimise it more, and make it faster?").
 * A typing box shows what was typed straight away (`shown`), and `send` hands the change on to the page as a React transition: the page and every card, title
 * and list that repeats the words are drawn as soon as the next key leaves time, never holding a key back. Each change is still handed on at once and in order,
 * so saving and undo are as before. A value the page sends back that the box did not send (an undo, a reset, a cleaned-up name) is shown; where the page did
 * not take a change (a refused letter: a HEX box takes only hex), the box goes back to the page's value once the page has drawn. Used by `TextField` and `TextBox`.
 */
export function useLettersFirst<T>(value: T): { shown: T; send: (next: T, deliver: () => void) => void } {
    const [shown, setShown] = useState(value);
    // (What the box has sent that the page has not drawn yet.)
    const sent = useRef<T[]>([]);
    const [given, setGiven] = useState(value);
    if (given !== value) {
        setGiven(value);
        if (!sent.current.includes(value) && shown !== value) {
            setShown(value);
        }
    }
    // (Once the page has drawn a value, what this box sent up to it is done with; a value it never sent clears the list.)
    useLayoutEffect(() => {
        const at = sent.current.indexOf(value);
        sent.current = at >= 0 ? sent.current.slice(at + 1) : [];
    }, [value]);
    // (The page has drawn every change sent: the box shows the page's value, which differs only where a change was not taken.)
    const count = useRef(0);
    const [drawn, setDrawn] = useState(0);
    useLayoutEffect(() => {
        if (drawn > 0 && drawn === count.current) {
            sent.current = [];
            if (shown !== value) {
                setShown(value);
            }
        }
    }, [drawn]); // (Only when a change has been drawn.)
    const send = useCallback((next: T, deliver: () => void) => {
        setShown(next);
        sent.current.push(next);
        const number = ++count.current;
        startTransition(() => {
            deliver();
            setDrawn(number);
        });
    }, []);
    return { shown, send };
}
