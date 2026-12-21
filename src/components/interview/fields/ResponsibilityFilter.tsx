import { createContext, ReactNode, useContext, useRef, useState, useLayoutEffect } from "react";

import { usePopupDismiss } from "../../controls/PopupPanel.tsx";
import TickField from "../../controls/TickField.tsx";
import MenuHead from "../tiles/MenuHead.tsx";
import { BusinessTicks } from "../cards/BusinessCardFields.tsx";
import FunnelButton from "../../controls/FunnelButton.tsx";
import { isPhone } from "../../../hooks/useVerticalLayout.ts";
import { useFloatingPanel } from "../../../hooks/useFloatingPanel.ts";

/** What a founder's Responsibilities can be told apart by: where they stand (Infrastructure, Offerings) and what they are (Activities, Partners & Suppliers, Legal). */
export const RESPONSIBILITY_FILTER_OPTIONS = ["Infrastructure", "Offerings", "Activities", "Partners & Suppliers", "Legal"] as const;

/**
 * THE FILTER'S CHOICES WITHOUT THEIR OWN FUNNEL (owner, 2026-11-27 22:39 UTC+2, phone round 4, point 3: on the Review, one filter button whose card holds the text
 * size and the Review's filters): where a page's buttons already stand in one funnel's panel -- the Workbook's and the Handbook's on an upright phone -- a filter
 * shows its ticks there directly, under the text size.
 */
export const FilterInline = createContext(false);

/**
 * THE FUNNEL: a box button in the "+"'s style (the card's tone, filled under the pointer) at the right of the Responsibilities row. It opens a short list of
 * ticks, one for each option; an option ticked off leaves out the responsibilities it names. Closes on Escape and on a click elsewhere.
 */
export default function ResponsibilityFilter({
    off,
    onToggle,
    label,
    options = RESPONSIBILITY_FILTER_OPTIONS,
    sets,
    groups,
    allOption = false,
    content,
    after,
    active
}: {
    /** A CHOICE OF ANOTHER KIND AFTER THE TICKS (the Taskbook Plan's order of the activities, owner 2026-12-21): a 1px line, then it (a radio group). */
    after?: ReactNode;
    /** CHOICES OF ANOTHER KIND IN THE SAME FUNNEL (owner, 2026-12-15, the Financial Forecast's Period and years: "Create a funnel and place them in"): given, they
     *  take the place of the ticks (radio groups, a line between them); `active` then says whether the funnel is filled. */
    content?: ReactNode;
    active?: boolean;
    /** ALL FIRST, AND THE DEFAULT (owner, 2026-11-23 16:19 UTC+2: "Fix the Total review filter, add an ALL option, as default, and when the user click on another
     *  option then it would appear only that one"): an "All" tick heads the list; while All is ticked, a tick on one option shows that one alone; after that, ticks
     *  add and take away; the last one taken away is All again (as the Calendar's lists, MultiPicker). With `sets`, All heads every set, and each set is its own choice under it. */
    allOption?: boolean;
    /** The options under folded categories (owner, 2026-11-10: "place the options under folded categories"): each a FoldHead, closed at first,
     *  its count the options ticked; given, they take the place of `options`. */
    groups?: readonly { name: string; options: readonly string[] }[];
    /** The choices (a founder's Responsibilities by default). */
    options?: readonly string[];
    /** THE OPTIONS IN SETS OF ONE KIND (owner, 2026-11-20 18:35 UTC+2: "add a dividing line in their option card, so the user can better understand what options they
     *  have"): given, they take the place of `options`, a 1px line between one set and the next (where things stand, then how the founder takes part). */
    sets?: readonly (readonly string[])[];
    /** The options ticked off. */
    off: ReadonlySet<string>;
    onToggle: (option: string) => void;
    label: string;
}) {

    const inline = useContext(FilterInline);
    const [open, setOpen] = useState(false);
    const [unfolded, setUnfolded] = useState<ReadonlySet<string>>(new Set());
    const box = useRef<HTMLDivElement | null>(null);

    usePopupDismiss(open, [box], () => setOpen(false), { capture: true });

    // (THE PANEL OPENS WHERE IT FITS (owner, 2026-12-06: "Check the drop down cards, where it should appear"): under the funnel, above it where the room under
    // it, down to the page's footer, is too short -- as every list's (useFloatingPanel).)
    const { panelRef, panelStyle } = useFloatingPanel(open, box, undefined, false, true);

    // THE FUNNEL ENDS WHERE THE CALENDAR BOX ENDS: its right edge on the right edge of the founder's Start date box (moved by a transform: the row it stands in does not change).
    useLayoutEffect(() => {
        const node = box.current;
        const card = node?.closest<HTMLElement>(".business-founder-open");
        if (!node || !card) {
            return;
        }
        const align = () => {
            node.style.transform = "";
            // (Not on a phone: there the row is narrower than the date box's edge, and the funnel moved back over the count beside it -- owner, 2026-11-28 19:54
            // UTC+2, phone round 7, point 11: "different fields intersect in others".)
            if (isPhone()) {
                return;
            }
            const calendar = card.querySelector<HTMLElement>(".date-cell-field");
            const right = calendar ? calendar.getBoundingClientRect().right : 0;
            const mine = node.getBoundingClientRect().right;
            if (right > 0 && mine > right + 0.5) {
                node.style.transform = "translateX(" + -Math.round(mine - right) + "px)";
            }
        };
        align();
        if (typeof ResizeObserver === "undefined") {
            return;
        }
        const observer = new ResizeObserver(align);
        observer.observe(card);
        return () => observer.disconnect();
    });

    const choices = content !== undefined ? <>{content}</> : (
        <>
                    {groups
                        // (The Inventory's folded categories: its MenuHead, its tick list, BusinessTicks; owner, 2026-11-10.)
                        ? <div className="capability-overview-menu">{groups.filter(group => group.options.length > 0).map(group => {
                            const here = unfolded.has(group.name);
                            return (
                                <div key={group.name} className="capability-overview-menu-group">
                                    <MenuHead
                                        title={group.name}
                                        open={here}
                                        onToggle={() => setUnfolded(current => {
                                            const next = new Set(current);
                                            if (!next.delete(group.name)) {
                                                next.add(group.name);
                                            }
                                            return next;
                                        })}
                                    />
                                    {here && (
                                        <div className="capability-overview-menu-body">
                                            <BusinessTicks
                                                name={group.name}
                                                options={group.options.map(option => ({ id: option, label: option }))}
                                                chosen={group.options.filter(option => !off.has(option))}
                                                onChange={(next) => group.options.filter(option => next.includes(option) === off.has(option)).forEach(onToggle)}
                                            />
                                        </div>
                                    )}
                                </div>
                            );
                        })}</div>
                        : allOption
                            ? (() => {
                                // (With sets, All heads them all, the 1px line between one set and the next as before; owner, 2026-12-12: the Glossary's.)
                                const every = (sets ?? [options]).flat();
                                const all = every.every(option => !off.has(option));
                                return [
                                    <TickField key=" all" className="responsibility-filter-option" checked={all} onChange={() => every.filter(option => off.has(option)).forEach(onToggle)}>
                                        <span>All</span>
                                    </TickField>,
                                    ...(sets ?? [options]).filter(set => set.length > 0).flatMap((set, at) => [
                                        ...(at > 0 ? [<hr key={"rule-" + at} className="responsibility-filter-rule" />] : []),
                                        ...set.map(option => (
                                            <TickField key={option} className="responsibility-filter-option" checked={!all && !off.has(option)} onChange={() => {
                                                // (Each set is its own choice: a tick from All shows that one alone among its set; the last one of a set taken away
                                                // brings its set back whole.)
                                                if (all) {
                                                    set.filter(other => other !== option).forEach(onToggle);
                                                } else if (!off.has(option) && set.filter(other => !off.has(other)).length === 1) {
                                                    set.filter(other => other !== option && off.has(other)).forEach(onToggle);
                                                } else {
                                                    onToggle(option);
                                                }
                                            }}>
                                                <span>{option}</span>
                                            </TickField>
                                        ))
                                    ])
                                ];
                            })()
                            : (sets ?? [options]).filter(set => set.length > 0).map((set, at) => [
                            ...(at > 0 ? [<hr key={"rule-" + at} className="responsibility-filter-rule" />] : []),
                            ...set.map(option => (
                                <TickField key={option} className="responsibility-filter-option" checked={!off.has(option)} onChange={() => onToggle(option)}>
                                    <span>{option}</span>
                                </TickField>
                            ))
                        ])}
        </>
    );

    if (inline) {
        return (
            <div className="responsibility-filter responsibility-filter-inline" role="group" aria-label={label}>
                {choices}{after !== undefined && <><hr className="responsibility-filter-rule" />{after}</>}
            </div>
        );
    }

    return (
        <div className="responsibility-filter" ref={box}>

            <FunnelButton
                aria-label={label}
                aria-expanded={open}
                aria-haspopup="true"
                active={active ?? off.size > 0}
                onClick={() => setOpen(current => !current)}
            />

            {open && (
                <div className="responsibility-filter-panel" role="group" aria-label={label} ref={panelRef} style={panelStyle}>
                    {choices}{after !== undefined && <><hr className="responsibility-filter-rule" />{after}</>}
                </div>
            )}

        </div>
    );

}
