import { CSSProperties, ReactNode, useLayoutEffect, useRef } from "react";

import FoldArrow from "../fields/FoldArrow.tsx";
import CardNumber from "./CardNumber.tsx";

/**
 * THE CARD HEAD of every folding card: the fold arrow, the number, the card's mark, the name (a `NameCell`), the actions (the x, a drag handle), then whatever the card says on the head's row under the name (its summary). The classes are the card kind's own (`className`, always with `fold-card-head`); the order and the parts are this component's.
 */
export default function CardHead({ className, onToggle, open, foldLabel, number, kind, legal, mark, name, actions, children }: {
    className: string;
    /** Absent: the card does not fold, so no arrow. */
    onToggle?: () => void;
    open: boolean;
    foldLabel: string;
    number: number;
    kind?: string;
    /** The Legal Entity card's number markup. */
    legal?: boolean;
    mark?: ReactNode;
    name: ReactNode;
    actions?: ReactNode;
    children?: ReactNode;
}) {
    // A NUMBER OF TWO FIGURES OR MORE (owner, 2026-12-29, "10.Annual accounts"): the room before the name is the number's own drawn width and the 12px gap,
    // measured, so it holds in whatever face and size the screen draws it (--number-width, global.css; walk row "number-gap-two-figures").
    const head = useRef<HTMLDivElement>(null);
    const wide = String(number).length > 1;
    useLayoutEffect(() => {
        const node = head.current;
        if (!wide || !node) return;
        const measure = () => {
            const shown = node.querySelector(":scope > :is(.strategy-box-number, .legal-entity-card-number) .list-number, :scope > :is(.strategy-box-number, .legal-entity-card-number)");
            if (!shown) return;
            const range = document.createRange();
            range.selectNodeContents(shown);
            const width = range.getBoundingClientRect().width;
            if (width > 0) node.style.setProperty("--number-width", width.toFixed(2) + "px");
        };
        measure();
        const watch = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
        watch?.observe(node);
        void document.fonts?.ready.then(measure);
        return () => watch?.disconnect();
    }, [wide, number]);
    return (
        <div ref={head} className={className} data-part="card-title" {...(wide ? { "data-number-figures": "", style: { "--number-figures": String(number).length } as CSSProperties } : {})}>
            {onToggle && <FoldArrow open={open} label={foldLabel} onToggle={onToggle} />}
            <CardNumber number={number} kind={kind} legal={legal} />
            {mark}
            {name}
            {actions}
            {children}
        </div>
    );
}
