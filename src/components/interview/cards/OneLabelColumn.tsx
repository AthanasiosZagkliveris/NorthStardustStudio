import { useLayoutEffect, useRef } from "react";

/**
 * ONE LABEL COLUMN FOR A CARD'S SIDE LABELS (Design 2 s11, "A card's cells start at one left edge"; owner, 2026-12-09, a Competitor's From and To: "Their cells
 * need alignment"): a card whose side labels are each as wide as their words (a Competitor's Type, its price's From) takes the widest of them as its label
 * column, as a numeric table's label column is its widest label (FinancialParts), so every cell beside one of them starts at one x. It sets
 * `--card-own-label-col` on the card (`.business-foundation-card`); the card's stylesheet gives that width to those labels. It draws nothing.
 *
 * `labels`: the labels that share the column, a selector inside the card. `variable`: the custom property it sets, `--card-own-label-col` unless named (a
 * table's column heads, such as a Relationship Type's Journey Stage and Goals, each set their own column's width; Design 2 s11, "The Customer Relationship table").
 */
export default function OneLabelColumn({ labels, variable = "--card-own-label-col" }: { labels: string; variable?: string }) {
    const ref = useRef<HTMLSpanElement>(null);
    useLayoutEffect(() => {
        const card = ref.current?.closest<HTMLElement>(".business-foundation-card");
        if (!card) {
            return undefined;
        }
        // (A label's words, measured as a range over them: the width the column gives the label does not change what is read.)
        const measure = () => {
            let widest = 0;
            for (const label of card.querySelectorAll<HTMLElement>(labels)) {
                if (!label.getClientRects().length) {
                    continue;
                }
                // (Its words on one line while measured, whatever the column does with them: a label wrapped in a narrow column read narrower than its words.)
                const wrap = label.style.whiteSpace;
                label.style.whiteSpace = "nowrap";
                label.querySelectorAll<HTMLElement>("*").forEach(part => part.style.setProperty("white-space", "nowrap"));
                const range = document.createRange();
                range.selectNodeContents(label);
                // (And its parts' own boxes: an "i" on a touch screen is a wider press area than its letter -- "Months to Normal i" 175px, its words' range 166px, on a
                // tablet held sideways, 2026-12-10.)
                const left = label.getBoundingClientRect().left;
                const parts = Array.from(label.querySelectorAll<HTMLElement>("*")).filter(part => part.getClientRects().length > 0).map(part => part.getBoundingClientRect().right - left);
                widest = Math.max(widest, range.getBoundingClientRect().width, ...parts);
                label.style.whiteSpace = wrap;
                label.querySelectorAll<HTMLElement>("*").forEach(part => part.style.removeProperty("white-space"));
            }
            const next = widest > 0 ? Math.ceil(widest) + "px" : "";
            if (card.style.getPropertyValue(variable) !== next) {
                card.style.setProperty(variable, next);
            }
            // (A LIST TOO WIDE TO STAND BESIDE THE COLUMN STANDS UNDER ITS LABEL (owner, 2026-12-10: "The labels should fit in a single row", with a picker's
            // words never cut, Design 2 s4 "Labels on one row"; s11, "A label over its control or beside it": over for a wide control): where the column leaves a
            // list too little room for what it shows -- a loan's Status, "Requested / Applied", beside "Interest Rate (% a year)" -- that row takes its label
            // above, the list from the card's label edge. Read with the row beside its label.)
            for (const label of card.querySelectorAll<HTMLElement>(labels)) {
                const field = label.parentElement;
                const value = field?.querySelector<HTMLElement>(":scope > * .option-picker-value, :scope > .option-picker .option-picker-value");
                if (!field || !value) {
                    continue;
                }
                field.removeAttribute("data-label-over");
                if (value.scrollWidth > value.clientWidth + 1) {
                    field.setAttribute("data-label-over", "");
                }
            }
        };
        measure();
        // (Text sizes change with the screen group and the reading settings: measured again whenever the card's width or a label's words change.)
        const watch = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
        watch?.observe(card);
        card.querySelectorAll(labels).forEach(label => watch?.observe(label));
        // (And a list's shown words, whose room the column sets: a list that takes its size after the card is drawn is read again.)
        card.querySelectorAll(".option-picker-value").forEach(value => watch?.observe(value));
        return () => {
            watch?.disconnect();
            card.style.removeProperty(variable);
        };
    }, [labels, variable]);
    return <span ref={ref} hidden />;
}
