import { useEffect, useLayoutEffect, useRef, useState, Fragment } from "react";

import TextBox from "../../controls/TextBox.tsx";
import TickField from "../../controls/TickField.tsx";
import { usePopupDismiss } from "../../controls/PopupPanel.tsx";
import { useFloatingPanel } from "../../../hooks/useFloatingPanel.ts";

import { consumeKey } from "./consumeKey.ts";
import { isPhone } from "../../../hooks/useVerticalLayout.ts";
import { fontsReady, fontsSettled } from "../../../hooks/fontsReady.ts";

/** The standard control widths (global.css), smallest first. */
const CONTROL_STEPS = ["s", "m", "l"] as const;

type ControlStep = typeof CONTROL_STEPS[number] | "full";

/**
 * The smallest standard control width that fits a picker: its widest
 * option (the sizer spans, see below) plus the trigger's own padding
 * and border, against --control-s/-m/-l. "full" when even the largest
 * is too narrow. Where nothing can be measured (no layout: a test),
 * the smallest.
 */
export function controlStep(trigger: HTMLElement): ControlStep {

    const need = controlNeed(trigger);
    const root = getComputedStyle(document.documentElement);

    return CONTROL_STEPS.find(step => {
        const limit = parseFloat(root.getPropertyValue("--control-" + step));
        return !Number.isFinite(limit) || need <= limit;
    }) ?? "full";

}

/**
 * The width a picker needs: its widest option (or placeholder) and the
 * trigger's own padding (the chevron's side included) and border.
 */
export function controlNeed(trigger: HTMLElement): number {

    const style = getComputedStyle(trigger);
    const chrome =
        (parseFloat(style.paddingLeft) || 0) + (parseFloat(style.paddingRight) || 0) +
        (parseFloat(style.borderLeftWidth) || 0) + (parseFloat(style.borderRightWidth) || 0);

    let widest = 0;

    trigger.querySelectorAll<HTMLElement>(".option-picker-sizer, .option-picker-value:not([data-empty])").forEach(span => {
        widest = Math.max(widest, optionTextWidth(span));
    });

    return widest + chrome;

}

/**
 * THE WORDS OF A SIZER: a sizer holds its option in `data-option`, drawn by CSS (`::before`), never as text in the page (Design 2 s6, "Cells are not login
 * fields"; owner, 2026-12-16, Bitwarden's icon in an activity's Resources units cell again): a password manager reads the words before a cell as its label, and
 * a dropdown's hidden list of every option ("Klaviyo email marketing") made the cell beside it an email field. A span written as text (a test's) reads as before.
 */
export function sizerOption(span: Element): string {
    return span.getAttribute("data-option") ?? span.textContent ?? "";
}

/**
 * The width of a sizer's or the value's words. A range's box is its text's full width even where the span clips it -- which is what a trigger narrower than its
 * widest option does. A sizer's words, drawn by CSS, are set in it as text for the measure and taken out at once, in the same task (nothing is drawn between).
 */
export function optionTextWidth(span: HTMLElement): number {
    const range = document.createRange();
    if (typeof range.getBoundingClientRect !== "function") {
        return 0;
    }
    const option = span.getAttribute("data-option");
    if (option === null) {
        range.selectNodeContents(span);
        return range.getBoundingClientRect().width;
    }
    const words = document.createTextNode(option);
    span.appendChild(words);
    range.selectNodeContents(words);
    const width = range.getBoundingClientRect().width;
    words.remove();
    return width;
}

/**
 * AN OPTION'S SHORT WORDS WHERE ITS PICKER GIVES NONE (a picker that fits its column, `fill="fit"`; Design 2 s4, "Column", "A chosen option shows whole"; owner,
 * 2026-12-12, a supplier's Group "Property, Vehicles & Facilities": "same fields should have the same layout"): its words before the first comma, the full
 * name in the list and the tooltip. An option without a comma is its own short words.
 */
export function optionLead(option: string): string {
    const lead = option.split(",")[0].trim();
    return lead || option;
}

/**
 * One option's height: 18px text at 1.5, plus 8px of padding above
 * and below. Kept here because the list's own height is measured in
 * options rather than in pixels.
 */
const OPTION_HEIGHT = 43;

/**
 * How many options a list shows before it scrolls. Ten is enough to
 * take in at a glance, and short enough that a list of fifty states
 * does not become the whole page.
 */
const VISIBLE_OPTIONS = 10;

/** The filter box, where there is one, plus the list's own padding. */
const SEARCH_HEIGHT = 49;
const LIST_PADDING = 8;

interface OptionPickerProps {

    /** Names the control for assistive technology. */
    label: string;

    /** What shows, and what is announced, when nothing is chosen. */
    placeholder?: string;

    /** The choices, in the order they should be offered. */
    options: readonly string[];

    /** The chosen option, or "" for none. */
    value: string;

    disabled?: boolean;

    /**
     * Adds a box at the top of the list that narrows it as the user
     * types. Worth it once a list is long enough that scanning it is
     * slower than typing the answer -- the country list is 195 rows.
     * Short lists are quicker to read than to filter, so this is off
     * unless asked for.
     */
    searchable?: boolean;

    /**
     * Extra words each option can be found by, keyed by the option
     * itself -- a country code, a state abbreviation. Typing "CA"
     * finds California without it appearing in the list.
     */
    searchAliases?: Record<string, string>;

    /** The word in the search box while it is empty (default "Type to search"). */
    searchPlaceholder?: string;

    /**
     * As wide as its widest option exactly, rather than the size step
     * that holds it: a side-label picker's allowed exception (a
     * Competitor's or an Offering's Type, docs/08-design/02-layout-rules.md).
     */
    hug?: boolean;

    /** A hugging picker keeps its longest option's width even when it stands alone in its row (the funnel window's Status and Frequency), instead of taking the row. */
    keepWidth?: boolean;

    /** ONE STEP WITH ITS PAIR (owner, 2026-12-11: "Make the cells equal size"): the picker takes a cell's width step (Code 128, Date 160) that holds its widest
     *  option, the same step as the number cell it is paired with (Design 2 s4, "Cells paired in one step"); `stepShared` names the pair for the walk row. */
    cellStep?: "code" | "date";
    stepShared?: string;

    /** On a phone a kept width gives way: the picker takes its column, as every picker on a phone does (Design 2 s4, "Column"; round 10). */
    phoneFill?: boolean;

    /**
     * Fills the column it stands in, and asks for exactly the width its widest option (with the words of
     * `sizeFor`) needs: pickers that all `fill` one column make it as wide as the widest of them, and
     * are every one that wide (the Workspace form: docs/08-design/02-layout-rules.md). `"fit"` fills the column too but asks for
     * nothing: its own options never widen it (a longer one ends in an ellipsis).
     */
    fill?: boolean | "fit";
    /** How many options the list shows before it scrolls (10 by default); a long list of long official titles (the Activities) asks for more, and the window's room still caps it. */
    visibleOptions?: number;
    /**
     * A hugging picker as wide as its longest OPTION and no wider: the placeholder is not counted (nothing chosen yet,
     * it is shown cut by an ellipsis rather than making the picker wider than any option).
     */
    tight?: boolean;

    /**
     * Words the picker is also made wide enough for, though they are not
     * its options now (the Customer Channel's Journey Stage offers only
     * the stages a channel has left, and is as wide as its longest stage
     * all the same, so it does not change width as stages are chosen).
     */
    sizeFor?: readonly string[];

    /**
     * Keeps a dropdown even with one option where "nothing chosen" is itself an answer the founder may leave -- an optional link (an Activity's Resource,
     * a legal expense's linked registration): none or the one are two choices. Everywhere a value is required, one option is a record (owner, 2026-11-14 14:26).
     */
    keepChoice?: boolean;
    /**
     * THE LIST IN GROUPS (owner, 2026-11-16 20:22, an Activity's Team: Founders, Staff, Partners, Suppliers): a heading before the option it is keyed by, read
     * as the group's label and never taken -- the keyboard moves over the options alone.
     */
    headings?: Readonly<Record<string, string>>;
    /**
     * THE SHORT WORDS OF AN OPTION TOO LONG FOR ITS LIST (owner, 2026-11-30 07:22 UTC+2, phone round 13, a legal expense's Linked registration: "If the total
     * length (name, number) does not fit in the drop down card, place only the name, and use ..."): the list is as wide as its cell, and an option whose
     * words do not fit there shows these words instead, ended with "…" where they still do not fit.
     */
    shortOption?: (option: string) => string;
    /**
     * THE FULL NAME BESIDE THE SHORT WORDS (owner, 2026-12-23, the Legal Form "Ltd": "set the full name of the Ltd next to it"): where the box shows the chosen
     * option's short words, these words (the full name the short words leave out: "Private limited company" beside "Ltd") follow them in the box, after a
     * comma ("Ltd, Private limited company"; owner, 2026-12-23 evening: next to it, not under it), where they fit whole; else the short words alone. Where the
     * full option fits the box, it shows alone.
     */
    besideShort?: (option: string) => string;

    onChange: (value: string) => void;

}

/**
 * A dropdown that the page actually draws.
 *
 * A native <select> renders its open list outside the page: the
 * platform draws it, and the row it highlights is the platform's
 * own accent colour. Neither `accent-color` nor `option:checked`
 * reliably reaches it -- on Windows the highlight came back solid
 * blue inside a Strategic Theme whose every other control had
 * moved to that Theme's colour, which is the whole reason this
 * exists.
 *
 * So the list is markup, and the same CSS that colours the rest of
 * a Theme colours the chosen row too (see "Choosing, in the
 * Theme's colour" in conversation.css).
 *
 * Built to the same shape as MonthYearPicker -- the app's other
 * bespoke chooser -- so a trigger button plus a floating panel,
 * dismissed by clicking away or pressing Escape.
 *
 * A real <select> is still what a keyboard user gets from this: the
 * trigger opens on Enter, Space or either arrow; Up/Down move
 * through the options and Home/End jump to the ends, with the
 * highlight following focus; Enter or Space takes the focused one;
 * Escape closes without changing anything and hands focus back to
 * the trigger. `role="listbox"`/`role="option"` and aria-selected
 * are what make that legible to a screen reader.
 */
/** An option that does something rather than names a value ("+ Add", "Other…", "New card"): one alone keeps its dropdown. */
const ACTION_OPTION = /^\s*(\+|other\b|new\b|add\b)|…\s*$/i;

export default function OptionPicker({

    label,

    placeholder = "Select",

    options,

    value,

    disabled = false,

    searchable = false,

    searchAliases,
    searchPlaceholder = "Type to search",

    hug = false,
    keepWidth = false,
    cellStep,
    stepShared,
    phoneFill = false,

    fill = false,
    visibleOptions = VISIBLE_OPTIONS,
    tight = false,

    sizeFor = [],

    keepChoice = false,

    headings,
    shortOption,
    besideShort,

    onChange

}: OptionPickerProps) {

    const [open, setOpen] = useState(false);
    // (The words the box shows where the chosen option's full words do not fit: the picker's own short words, else, in a picker that fits its column, its lead
    // words (optionLead). The list keeps `shortOption` alone: a fitting picker's list shows every option whole, as wide as its longest.)
    const boxShort = shortOption ?? (fill === "fit" ? optionLead : undefined);

    // ONE OPTION IS A RECORD, NOT A CHOICE (owner, 2026-11-14 14:21: "When a drop-down field has only one option, it does not need to be presented as a
    // drop-down, but simply as a record ... Make it a rule"): the option is shown as the field's value, read only, and is the saved answer; a second option
    // makes it a dropdown again.
    // (An option that does something rather than names a value -- "+ Add", "Other…", "New …" -- is never taken by itself: the dropdown stays.)
    const sole = !keepChoice && options.length === 1 && !ACTION_OPTION.test(options[0]) ? options[0] : null;
    const soleChange = useRef(onChange);
    soleChange.current = onChange;
    useEffect(() => {
        if (sole !== null && value !== sole && !disabled) {
            soleChange.current(sole);
        }
    }, [sole, value, disabled]);

    // What has been typed into the filter box. Cleared every time
    // the list opens, so it never reopens showing yesterday's search.
    const [query, setQuery] = useState("");

    // Which option the keyboard is on, as an index into `options`.
    // Kept apart from `value`: moving through the list must not
    // commit anything until the user says so, or arrowing past an
    // option would silently choose it.
    const [activeIndex, setActiveIndex] = useState(0);

    const containerRef = useRef<HTMLDivElement | null>(null);
    const triggerRef = useRef<HTMLButtonElement | null>(null);
    const searchRef = useRef<HTMLInputElement | null>(null);

    // Its width step (see controlStep and "One control-sizing rule",
    // global.css): measured from its options, again once the fonts
    // have loaded (they change every width), and whenever the
    // options change.
    const [step, setStep] = useState<ControlStep>("s");
    // Hugging: the width its widest option needs (0 until measured).
    const [hugWidth, setHugWidth] = useState(0);

    /* A dropdown that is the ONLY control in its row takes the row: its right side is the available space's (12px after the card's x, or 56px from the card's right edge where there is none), whatever its options say. */
    const [alone, setAlone] = useState(false);
    useLayoutEffect(() => {
        const row = containerRef.current?.parentElement;
        if (!row || !hug) {
            return;
        }
        const others = [...row.querySelectorAll("input:not([type=checkbox]):not([type=file]), textarea, select, .date-cell, .month-picker, .option-picker")]
            .filter(control => !containerRef.current!.contains(control));
        setAlone((!keepWidth || (phoneFill && isPhone())) && others.length === 0);
    });
    const optionsKey = [placeholder, ...options, "\u0001", ...sizeFor, tight ? "tight" : ""].join("\u0000");

    useLayoutEffect(() => {

        const trigger = triggerRef.current;

        if (!trigger) {
            return;
        }

        let live = true;
        const measure = () => {
            if (!live) {
                return;
            }
            setStep(controlStep(trigger));
            if (hug) {
                setHugWidth(Math.ceil(controlNeed(trigger)));
            }
        };

        measure();
        if (!fontsSettled()) {
            void fontsReady().then(measure);
        }

        return () => { live = false; };

    }, [optionsKey, hug]);

    /* A SIDE ROW TAKES ITS LABEL ABOVE WHERE ITS PICKER'S LONGEST OPTION DOES NOT FIT BESIDE IT (Design 2 s4, "Column": "on a phone every picker its column";
       round 9: short fields label-left, cell-right "where space allows"; owner, 2026-12-10: "8-shaft floor looms" cut on an upright phone): a hugging picker (its longest option) or a
       picker that fits its column (its longest option in its short words; owner, 2026-12-12: "same fields should have the same layout") in a side-label row (.business-field-side) that needs more than the room beside the label marks the row, and side-row.css stacks it, the picker in the
       card's column under its label. The label column is read while the row stands side by side, so the mark is taken off again where the room grows. */
    const sideLabel = useRef(0);
    useLayoutEffect(() => {
        const box = containerRef.current;
        const row = box?.closest<HTMLElement>(".business-field-side");
        // (A hugging picker needs its longest option; one that fits its column (`fill="fit"`) its longest option's short words, so no chosen one is ever cut.)
        const fits = fill === "fit";
        if (!box || !row || !(hug ? hugWidth > 0 : fits)) {
            return;
        }
        const need = () => {
            if (hug) {
                return hugWidth;
            }
            // (A picker that fits its column needs its widest option IN ITS SHORT WORDS, whichever is chosen, so every card of a kind lays the field out the
            // same way (owner, 2026-12-12: "same fields should have the same layout"); the box then shows the chosen option's short words where its full ones
            // do not fit. Measured on the sizers marked data-lead.)
            const trigger = triggerRef.current;
            const value = trigger?.querySelector<HTMLElement>(".option-picker-value");
            if (!trigger || !value) {
                return 0;
            }
            let widest = 0;
            trigger.querySelectorAll<HTMLElement>(".option-picker-sizer[data-lead]").forEach(span => {
                widest = Math.max(widest, optionTextWidth(span));
            });
            return trigger.offsetWidth - value.clientWidth + widest;
        };
        const decide = () => {
            const style = getComputedStyle(row);
            const tracks = style.gridTemplateColumns.split(" ").filter(Boolean);
            if (!row.hasAttribute("data-control-under")) {
                // (A row its own rules already stack (one track) has nothing beside its label.)
                sideLabel.current = tracks.length > 1 ? parseFloat(tracks[0]) + (parseFloat(style.columnGap) || 0) : 0;
            }
            if (sideLabel.current === 0) {
                row.removeAttribute("data-control-under");
                return;
            }
            const room = row.clientWidth - sideLabel.current;
            row.toggleAttribute("data-control-under", need() > room + 0.5);
        };
        decide();
        // (No ResizeObserver where the app is not drawn (the tests' document): the decision once is all there is.)
        if (typeof ResizeObserver === "undefined") {
            return;
        }
        const watch = new ResizeObserver(decide);
        watch.observe(row);
        return () => watch.disconnect();
    }, [hug, hugWidth, fill, optionsKey]);

    // Opens downwards where there is room and upwards where there
    // is not, so the last option is never under the window edge or
    // behind the navigation bar (see useFloatingPanel).
    const listMaxHeight =
        OPTION_HEIGHT * visibleOptions +
        LIST_PADDING +
        (searchable ? SEARCH_HEIGHT : 0);

    // On page 3 (a card, a dialog, the Inventory funnel -- boxes that scroll or clip) the list floats free of the boxes around it: placed in window
    // coordinates under the cell, over it where there is no room below, else capped to the larger room and scrolling, so no option is ever cut off.
    const [free, setFree] = useState(false);

    // (A LIST OPENS UNDER ITS CELL FIRST (owner, 2026-11-28 23:13 UTC+2, phone round 8, point 1: the Plan Length list opened over the Settings title): a free list
    // took a note's place, over its control, wherever it fitted there; a list is a P2 panel, below first, above only where there is no room below.)
    const { panelRef: listRef, panelStyle } = useFloatingPanel(
        open,
        triggerRef,
        listMaxHeight,
        free,
        true
    );

    /* THE LIST IS A CARD OF ITS OWN under the cell (the placement's gap, above it where there is no room below), exactly the cell's width: its left
       edge is the cell's and it is as wide as its longest option needs (never narrower than the cell). A very long option wraps (its full text is the tooltip). Measured on opening and on resizing. */
    const [reach, setReach] = useState<{ left: number; width: number } | null>(null);

    useLayoutEffect(() => {
        const trigger = triggerRef.current;
        if (!open || !trigger) {
            setReach(null);
            return;
        }
        const measure = () => {
            const width = trigger.getBoundingClientRect().width;
            setReach(previous => previous && Math.abs(previous.width - width) < 0.01 && previous.left === trigger.offsetLeft ? previous : { left: trigger.offsetLeft, width });
        };
        measure();
        window.addEventListener("resize", measure);
        return () => window.removeEventListener("resize", measure);
    }, [open, optionsKey]);

    // THE SEARCH STANDS NEXT TO THE CELL: a list that opens above its cell has its search box at its foot (over the cell, not at the far top); one that opens below has it at its head.
    const [listAbove, setListAbove] = useState(false);
    useLayoutEffect(() => {
        if (!open || !searchable) {
            setListAbove(false);
            return;
        }
        const measure = () => {
            const list = listRef.current;
            const trigger = triggerRef.current;
            if (list && trigger) {
                setListAbove(list.getBoundingClientRect().bottom <= trigger.getBoundingClientRect().top + 2);
            }
        };
        measure();
        const frame = window.requestAnimationFrame(measure);
        window.addEventListener("resize", measure);
        window.addEventListener("scroll", measure, true);
        return () => {
            window.cancelAnimationFrame(frame);
            window.removeEventListener("resize", measure);
            window.removeEventListener("scroll", measure, true);
        };
    }, [open, searchable, query, reach]);

    // Clicking anywhere else, or pressing Escape, closes without
    // choosing -- both are what a popover is expected to do.
    usePopupDismiss(open, [containerRef], () => setOpen(false), { escape: false });

    // The list takes focus when it opens, so the arrow keys reach
    // it without the user having to Tab into a thing that just
    // appeared under their hands.
    useEffect(() => {

        if (!open) {
            return;
        }

        // `preventScroll`, because focusing scrolls the thing
        // focused into view -- which moves the control the panel was
        // just measured against, and undoes the placement (see
        // useFloatingPanel).
        //
        // A searchable list hands focus to its filter box instead.
        // Typing is the first thing to do there, and the box carries
        // the same key handler, so the arrows still move through the
        // options from inside it.
        if (searchable) {
            searchRef.current?.focus({ preventScroll: true });
        } else {
            listRef.current?.focus({ preventScroll: true });
        }

    }, [open, searchable]);

    // (A GROUP'S HEADING STAYS WITH ITS FIRST OPTION (owner, 2026-12-13 08:27 UTC+2, a Funding Type list opened on his phone with "Grant" at its top and no
    // "Non-repayable" over it: "Whenever there is a drop down card with categories, difine them"): the list opened scrolled to the chosen option, its heading
    // above the list's edge. Once the list stands, a heading right before the chosen option is brought back inside the list -- the list alone scrolls.)
    useEffect(() => {
        if (!open) {
            return;
        }
        const frame = window.requestAnimationFrame(() => {
            const list = listRef.current;
            const heading = list?.querySelector<HTMLElement>(".option-picker-option-active")?.previousElementSibling;
            if (!list || !(heading instanceof HTMLElement) || !heading.classList.contains("option-picker-heading")) {
                return;
            }
            const over = heading.getBoundingClientRect().top - list.getBoundingClientRect().top - list.clientTop;
            if (over < 0) {
                list.scrollTop += over;
            }
        });
        return () => window.cancelAnimationFrame(frame);
    }, [open]);

    function start() {

        // Opens on whatever is already chosen, so reopening to
        // change a value starts from that value rather than from
        // the top of the list.
        const chosen = options.indexOf(value);

        setQuery("");
        setActiveIndex(chosen >= 0 ? chosen : 0);
        setFree(!!triggerRef.current?.closest(".business-capability, .section-tile-overlay, .section-tile-dialog, .strategy-sort-menu"));
        setOpen(true);

    }

    function choose(option: string) {

        onChange(option);

        setOpen(false);

        // Back to the trigger: the list is gone, and focus cannot
        // be left on an element that no longer exists.
        triggerRef.current?.focus();

    }

    function close() {
        setOpen(false);
        triggerRef.current?.focus();
    }

    function onTriggerKeyDown(event: React.KeyboardEvent<HTMLButtonElement>) {

        if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            start();
        }

    }

    function onListKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {

        // Against what is on screen, not against every option: with
        // a filter applied, arrowing past the last visible row would
        // otherwise land on something the user cannot see.
        const last = matches.length - 1;

        // Every row is a real option now, so the first one is 0.
        const floor = 0;

        switch (event.key) {

            case "ArrowDown":
                event.preventDefault();
                setActiveIndex(index => Math.min(index + 1, last));
                break;

            case "ArrowUp":
                event.preventDefault();
                setActiveIndex(index => Math.max(index - 1, floor));
                break;

            case "Home":
                event.preventDefault();
                setActiveIndex(floor);
                break;

            case "End":
                event.preventDefault();
                setActiveIndex(last);
                break;

            case "Enter":
                event.preventDefault();
                if (matches[activeIndex]) {
                    choose(matches[activeIndex]);
                }
                break;

            // Space only picks when there is no filter box to type
            // it into -- in a searchable list a space is part of
            // "United Kingdom", not a command.
            case " ":
                if (!searchable && matches[activeIndex]) {
                    event.preventDefault();
                    choose(matches[activeIndex]);
                }
                break;

            // Consumed, or it closes the list and leaves the page
            // in one press (see consumeKey).
            case "Escape":
                consumeKey(event);
                close();
                break;

            // Tab is not: nothing above this listens for it, and
            // the panel closing is all this has ever done with it.
            case "Tab":
                event.preventDefault();
                close();
                break;

            default:
                break;

        }

    }

    const display = value.trim().length > 0 ? value : placeholder;

    /**
     * What the list is showing. A filter matches anywhere in the
     * option, not just at the start, so "kingdom" finds "United
     * Kingdom" and "emirates" finds the UAE. Case and surrounding
     * space are ignored, because neither is something the user
     * should have to get right.
     */
    const needle = query.trim().toLowerCase();

    const matches = needle.length > 0
        ? options.filter(option =>
            option.toLowerCase().includes(needle) ||
            (searchAliases?.[option] ?? "").toLowerCase().includes(needle))
        : options;

    /**
     * The options, and only the options. "Select a country" names
     * the empty state on the trigger; offering it as a row as well
     * would be a choice nobody means to make.
     */
    const rows = matches.map(option => ({ value: option, text: option }));

    // (The chosen option in the box: its short words where the full ones do not fit the box.)
    useLayoutEffect(() => {
        const shown = triggerRef.current?.querySelector<HTMLElement>(".option-picker-value");
        if (!boxShort || !shown) {
            return;
        }
        shown.removeAttribute("data-short");
        shown.removeAttribute("data-tight");
        const full = shown.querySelector<HTMLElement>(".option-picker-option-full");
        if (full && full.scrollWidth > full.clientWidth + 0.5) {
            shown.setAttribute("data-short", "");
            // (The full name beside the short words (besideShort) only where it fits whole; else the short words alone, never cut: owner, 2026-12-23.)
            const short = shown.querySelector<HTMLElement>(".option-picker-option-short");
            if (short?.querySelector(".option-picker-beside-words") && short.scrollWidth > short.clientWidth + 0.5) {
                shown.setAttribute("data-tight", "");
            }
        }
    });

    // (Each option too long for the list's width shows its short words: shortOption.)
    useLayoutEffect(() => {
        const list = listRef.current;
        if (!open || !shortOption || !list) {
            return;
        }
        list.querySelectorAll<HTMLElement>(".option-picker-option").forEach(option => {
            option.removeAttribute("data-short");
            const full = option.querySelector<HTMLElement>(".option-picker-option-full");
            if (full && full.scrollWidth > full.clientWidth + 0.5) {
                option.setAttribute("data-short", "");
            }
        });
    });

    if (sole !== null) {
        return (
            <div className="option-picker option-picker-record" data-size={cellStep ?? (fill === "fit" ? "fit" : fill ? "fill" : hug ? "hug" : step)} data-step-shared={stepShared} ref={containerRef}>
                <span className="option-picker-record-value" role="textbox" aria-readonly="true" aria-label={label + ": " + sole} title={sole}>{sole}</span>
            </div>
        );
    }

    return (

        <div
            className="option-picker"
            data-size={cellStep ?? (fill === "fit" ? "fit" : fill ? "fill" : hug && alone ? "full" : hug ? "hug" : step)}
            data-step-shared={stepShared}
            /* (A paired step is held on the picker itself, as a hugging width is, so a place's "fill the row" rule never widens it past its pair; a fixed width, not
               min(100%, ...), so a column sized by its content (a founder's grid) is as wide as the step, not its minimum.) */
            style={cellStep ? { width: "var(--control-" + cellStep + ")", maxWidth: "100%" } : hug && !alone && hugWidth > 0 ? { width: "min(100%, " + hugWidth + "px)" } : undefined}
            ref={containerRef}
        >

            <button
                ref={triggerRef}
                type="button"
                className="interview-input option-picker-trigger"
                aria-label={`${label}: ${display}`}
                /* The Metric row is narrow enough that the longest
                   frequency does not fit -- it ellipsises, so the
                   full value has to be reachable some other way. */
                title={display}
                aria-expanded={open}
                aria-haspopup="listbox"
                disabled={disabled}
                onClick={() => open ? close() : start()}
                onKeyDown={onTriggerKeyDown}
            >
                <span className="option-picker-value" data-empty={tight && value.trim().length === 0 ? "" : undefined}>
                    {boxShort && value.trim() !== ""
                        // (The chosen option in the box as in the list: its short words where its full ones do not fit, never the full words cut after ": ";
                        // owner, 2026-12-06, a Linked registration's "UK Trade Mark (LUMEN & LOOM): …", "Why is there the colon and dots?".)
                        ? <><span className="option-picker-option-full">{display}</span><span className="option-picker-option-short" aria-hidden="true">{boxShort(display)}{besideShort && besideShort(display) !== "" && <span className="option-picker-beside-words">{", " + besideShort(display)}</span>}</span></>
                        : display}
                </span>

                {/*
                    Every choice, laid in the same grid cell as the
                    value and given no height -- so the button is
                    always as wide as its widest option and never
                    resizes as the value changes. A native <select>
                    did this for free; this is what replaces it.
                */}
                {/* Once each: a placeholder that is also an option
                    ("When earned") would otherwise be listed twice. */}
                {[...new Set([...(tight ? [] : [placeholder]), ...options, ...sizeFor])].map(option => (
                    <span
                        className="option-picker-sizer"
                        key={option}
                        aria-hidden="true"
                        data-lead={fill === "fit" && (!boxShort || boxShort(option) === option) ? "" : undefined}
                        data-option={option}
                    />
                ))}
                {/* (An option's short words, where they differ: what a fitting picker in a side row needs beside its label, data-lead.) */}
                {fill === "fit" && boxShort && [...new Set(options.map(option => boxShort(option)).filter((lead, index) => lead !== options[index]))].map(lead => (
                    <span className="option-picker-sizer" key={"lead:" + lead} aria-hidden="true" data-lead="" data-option={lead} />
                ))}

            </button>

            {open && (

                <div
                    ref={listRef}
                    className={"option-picker-list" + (listAbove ? " option-picker-list-above" : "")}
                    style={{
                        ...panelStyle,
                        // (Not shifted sideways: the width and the left edge are the cell's.)
                        transform: undefined,
                        ...(free
                            // (Free: its left edge is placed by hand, at the cell's; only its width is the cell's.)
                            ? (() => {
                                const width = triggerRef.current?.getBoundingClientRect().width;
                                return width ? (shortOption ? { width, minWidth: width, maxWidth: width } : { width: "max-content", minWidth: width, maxWidth: "min(560px, 92vw)" }) : {};
                            })()
                            : reach ? (shortOption ? (() => { const width = triggerRef.current?.getBoundingClientRect().width ?? reach.width; return { left: reach.left, width, minWidth: width, maxWidth: width }; })() : { left: reach.left, width: "max-content", minWidth: reach.width, maxWidth: "min(560px, 92vw)" }) : {})
                    }}
                    role="listbox"
                    aria-label={label}
                    tabIndex={-1}
                    onKeyDown={onListKeyDown}
                >

                    {searchable && (
                        <TextBox
                            className="interview-input option-picker-search"
                            ref={searchRef}
                            aria-label={label + ": type to narrow the list"}
                            placeholder={searchPlaceholder}
                            value={query}
                            onChange={(event) => {
                                setQuery(event.target.value);
                                // Back to the first match: the row
                                // the keyboard was on is usually not
                                // in the new list at all.
                                setActiveIndex(0);
                            }}
                            onKeyDown={onListKeyDown}
                        />
                    )}

                    {rows.length === 0 && (
                        <p className="option-picker-empty">No match for that.</p>
                    )}

                    {rows.map((row, index) => {

                        // Every row is an option, so a row's place in
                        // the list IS the position the keyboard uses.
                        const position = index;

                        const heading = headings?.[row.value];

                        return (

                            <Fragment key={row.value || "__placeholder__"}>
                            {heading && <div className="option-picker-heading" role="presentation" aria-label={heading}>{heading}</div>}
                            <div
                                aria-description={heading}
                                className={
                                    "option-picker-option" +
                                    (row.value === value ? " option-picker-option-chosen" : "") +
                                    (position === activeIndex ? " option-picker-option-active" : "") +
                                    // (A line that makes something -- "+ New staff card" -- is drawn as an action, apart from the choices: owner, 2026-12-19 14:12 UTC+2.)
                                    (/^\s*\+/.test(row.text) ? " option-picker-option-action" : "")
                                }
                                role="option"
                                aria-selected={row.value === value}
                                title={row.text}
                                onMouseEnter={() => setActiveIndex(position)}
                                onClick={() => choose(row.value)}
                            >
                                {shortOption
                                    ? <><span className="option-picker-option-full">{row.text}</span><span className="option-picker-option-short" aria-hidden="true">{shortOption(row.text)}</span></>
                                    : row.text}
                            </div>
                            </Fragment>

                        );

                    })}

                </div>

            )}

        </div>

    );

}

/**
 * THE PICKER FOR CHOICES WHOSE VALUE IS NOT THEIR WORDS (a key, a number, a period's id): the same dropdown, shown by `label`, answering with the choice's `value`. `OptionPicker` is for choices that are just their words.
 */
export function ValuePicker({ choices, value, onChange, ...rest }: Omit<OptionPickerProps, "options" | "value" | "onChange"> & {
    choices: readonly { value: string; label: string }[];
    value: string;
    onChange: (value: string) => void;
}) {
    const chosen = choices.find(choice => choice.value === value);
    return (
        <OptionPicker
            {...rest}
            options={choices.map(choice => choice.label)}
            value={chosen ? chosen.label : ""}
            onChange={(label) => onChange(choices.find(choice => choice.label === label)?.value ?? "")}
        />
    );
}

/**
 * THE DROP-DOWN OF SEVERAL CHOICES: the same drop-down cell (this file's trigger and list, the same classes) whose list is a tick for each option, with All and None; what is
 * ticked is counted on the cell ("Dates: 7 of 10"). A value of one choice is `OptionPicker`; this is the same control for a set.
 */
export function MultiPicker<T extends string>({
    label,
    options,
    selected,
    onChange
}: {
    label: string;
    options: readonly { id: T; label: string }[];
    selected: ReadonlySet<T>;
    onChange: (next: ReadonlySet<T>) => void;
}) {
    const [open, setOpen] = useState(false);
    const box = useRef<HTMLDivElement | null>(null);
    const listBox = useRef<HTMLDivElement | null>(null);
    const all = options.every(option => selected.has(option.id));

    usePopupDismiss(open, [box], () => setOpen(false), { escape: false });

    // THE LIST STAYS WHOLE: opened under its cell from the cell's left edge; held inside what clips it (a panel that cuts what overflows it, else the window), on both sides: moved
    // towards the left where it would run past the right edge, and narrowed to the room where it is wider than that (its words then wrap).
    useLayoutEffect(() => {
        const list = listBox.current;
        const cell = box.current;
        if (!open || !list || !cell) {
            return;
        }
        list.style.left = "";
        list.style.maxWidth = "";
        let clip = { left: 0, right: window.innerWidth };
        for (let parent = list.parentElement; parent; parent = parent.parentElement) {
            if (getComputedStyle(parent).overflowX !== "visible") {
                const rect = parent.getBoundingClientRect();
                clip = { left: Math.max(clip.left, rect.left), right: Math.min(clip.right, rect.right) };
                break;
            }
        }
        const room = clip.right - clip.left - 8;
        list.style.maxWidth = room + "px";
        const own = list.getBoundingClientRect();
        const cellLeft = cell.getBoundingClientRect().left;
        const wanted = Math.max(clip.left + 4, Math.min(cellLeft, clip.right - 4 - own.width));
        list.style.left = (wanted - cellLeft) + "px";
    }, [open]);

    return (
        <div className="option-picker multi-picker" data-size="hug" ref={box}>
            <button
                type="button"
                className="interview-input option-picker-trigger"
                aria-haspopup="listbox"
                aria-expanded={open}
                aria-label={label}
                onClick={() => setOpen(current => !current)}
            >
                <span className="option-picker-value">{label}: {all ? "All" : selected.size === 1 ? options.find(option => selected.has(option.id))?.label : selected.size + " of " + options.length}</span>
            </button>
            {open && (
                <div ref={listBox} className="option-picker-list multi-picker-list" role="group" aria-label={label}>
                    {/* ALL FIRST, AND THE DEFAULT (owner, 2026-11-23 15:32 UTC+2: "In the filter/funnel button add an ALL option, as default, and when the user click on
                        another option then it would appear only that one"): while All is ticked, a tick on one option shows that one alone; after that, ticks add
                        and take away; the last one taken away is All again. */}
                    <TickField className="option-picker-option multi-picker-all" checked={all} onChange={() => onChange(new Set(options.map(option => option.id)))}>
                        <span>All</span>
                    </TickField>
                    {options.map(option => (
                        <TickField key={option.id} className="option-picker-option" checked={!all && selected.has(option.id)} onChange={(event) => {
                                    if (all) {
                                        onChange(new Set([option.id]));
                                        return;
                                    }
                                    const next = new Set(selected);
                                    if (event.target.checked) {
                                        next.add(option.id);
                                    } else {
                                        next.delete(option.id);
                                    }
                                    onChange(next.size === 0 ? new Set(options.map(entry => entry.id)) : next);
                                }}>
                            <span>{option.label}</span>
                        </TickField>
                    ))}
                </div>
            )}
        </div>
    );
}
