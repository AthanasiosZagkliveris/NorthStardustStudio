import { FocusEvent, KeyboardEvent, startTransition, useCallback, useLayoutEffect, useRef, useState } from "react";

import { useAutoGrow } from "../../hooks/useAutoGrow.ts";
import { useListAutoFormat } from "../../hooks/useListAutoFormat.ts";

/**
 * THE TEXT FIELD: every free-text cell (a note, a description, a table cell, an answer) is this one component -- a text area that grows with its words (never scrolls inside itself) and carries the app's list writing ("- " or "1. " at the start of a line becomes a bullet or a number; Enter continues the list). What a place adds is only its class (width, font) and its wording; `grow={false}` keeps a fixed height; `maxLines` caps the growth; `list={false}` is for a name or a one-line purpose, where lists do not apply.
 */
export default function TextField({ value, onChange, className, ariaLabel, placeholder, disabled = false, rows = 1, list = true, grow = true, maxLines, onKeyDown, onBlur, fieldId, elementRef }: {
    value: string;
    onChange: (value: string) => void;
    className?: string;
    ariaLabel?: string;
    placeholder?: string;
    disabled?: boolean;
    rows?: number;
    list?: boolean;
    grow?: boolean;
    /** The most lines it grows to (a name: two); past them the box scrolls. */
    maxLines?: number;
    /** The place's own key handling (for example linking with #); it replaces the list writing. */
    onKeyDown?: (event: KeyboardEvent<HTMLTextAreaElement>) => void;
    onBlur?: (event: FocusEvent<HTMLTextAreaElement>) => void;
    /** The cell's stable id in its field key (FieldKeys.ts), where it has one. */
    fieldId?: string;
    /** The box itself, for a place that moves the cursor or the focus. */
    elementRef?: (element: HTMLTextAreaElement | null) => void;
}) {
    const element = useRef<HTMLTextAreaElement | null>(null);
    /* THE LETTERS SHOW AT ONCE, THE PAGE FOLLOWS (the speed round of 2026-12-11; Research 12, s4; owner: "Is there space to optimise it more, and make it faster?"):
       the box shows what was typed straight away, and the change reaches the page -- every card, title and list that repeats the words -- as a transition
       (React's startTransition): drawn as soon as the next key leaves time, never holding a key back. Each change is still handed on at once, in order, so
       saving, undo and the words everywhere are as before. A value the page sends back that this box did not send (undo, a reset, another place) is shown. */
    const [shown, setShown] = useState(value);
    const sent = useRef<string[]>([]);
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
    const change = useCallback((next: string) => {
        setShown(next);
        sent.current.push(next);
        startTransition(() => onChange(next));
    }, [onChange]);
    /* THE BOX'S WORDS ARE WRITTEN ONLY WHEN THEY DIFFER (Research 12, s4): React writes a controlled text area's default text again after every key, which
       replaces the box's inner text, and the browser then restyles the whole page (the app's `:has()` rules look inside boxes). So the box is handed its
       words here, only when they are not already in it (a reset, an undo, a list's bullet); typed letters are in it already. Written before the list
       writing places the cursor. */
    useLayoutEffect(() => {
        const box = element.current;
        if (box && box.value !== shown) {
            box.value = shown;
        }
    }, [shown]);
    const listAutoFormat = useListAutoFormat(shown, change);
    const setRefs = useCallback((node: HTMLTextAreaElement | null) => {
        element.current = node;
        listAutoFormat.textareaRef.current = node;
        elementRef?.(node);
    }, [listAutoFormat.textareaRef, elementRef]);
    useAutoGrow(element, shown, grow);
    // The height of the most lines of the box's own text, its padding and its edge; past them it scrolls.
    useLayoutEffect(() => {
        const box = element.current;
        if (!box || maxLines === undefined) {
            return;
        }
        const style = getComputedStyle(box);
        const line = parseFloat(style.lineHeight) || parseFloat(style.fontSize) * 1.25;
        const room = parseFloat(style.paddingTop) + parseFloat(style.paddingBottom) + parseFloat(style.borderTopWidth) + parseFloat(style.borderBottomWidth);
        box.style.maxHeight = (maxLines * line + room) + "px";
        box.style.overflowY = box.scrollHeight > box.clientHeight + 1 ? "auto" : "hidden";
    }, [shown, maxLines]);
    return (
        <textarea
            ref={setRefs}
            className={className}
            data-part="cell text"
            data-field-id={fieldId}
            aria-label={ariaLabel}
            rows={rows}
            placeholder={placeholder}
            disabled={disabled}
            onChange={list ? listAutoFormat.onChange : (event) => change(event.target.value)}
            onKeyDown={onKeyDown ?? (list ? listAutoFormat.onKeyDown : undefined)}
            onBlur={onBlur}
        />
    );
}
