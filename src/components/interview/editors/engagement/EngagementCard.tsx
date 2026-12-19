import FoldArrow from "../../fields/FoldArrow.tsx";
import Line from "../../tiles/Line.tsx";
/**
 * A CUSTOMER ENGAGEMENT FLOATING CARD, in the default floating card layout (owner, 2026-11-12 18:41: "does not follow the default floated card's lay out ... Compare it
 * with a Profile, Competitor or offering floated card"): the shared BusinessCard head (the number, the Offering's name, a link to its card on the Foundation page),
 * its sections as BusinessGroup (the double rule, the title band, the fold), and in each section the boxes of one column (SingleColumn): a box's title band, then
 * one band per question, the tints alternating, as the Offering card's boxes. Only shared components and classes: nothing here is styled on its own.
 */
import { Children, Fragment, ReactNode, isValidElement, useState } from "react";
import { BusinessCard, BusinessGroup } from "../../cards/BusinessCardFields.tsx";
import FieldLabel from "../../../controls/FieldLabel.tsx";
import InfoNote, { InfoPoint, InfoText } from "../../fields/InfoNote.tsx";
import { SingleColumn } from "../foundation/shared.tsx";
import FieldBand from "../../tiles/FieldBand.tsx";

/** The card: the Offering's number and name (its name a link to the Foundation's Offering, where it is named), always open. */
export function EngagementCard({ kind, number, name, anchor, ariaPrefix, onOpenName, headRow, actions, emptyName = "Unnamed Offering", children, headless = false, madeByApp = false }: {
    /** MADE FROM EARLIER ANSWERS (owner, 2026-11-20 18:35 UTC+2: "auto-generated from previous answers, so they do not need to have x (delete) button. Use that space
     *  (right edge) to widen the text cells"): no x, and the x column's room goes to the cells (`card-made-by-app`). */
    madeByApp?: boolean;
    /** What stands at the end of the head: the card's x (a relationship type's, while its Offering has another). */
    actions?: ReactNode;
    emptyName?: string;
    /** No head at all: the tile it opens from names the Offering and its Profiles (the relationship card; owner, 2026-11-12 19:54). */
    headless?: boolean;
    kind: string;
    number: number;
    name: string;
    anchor: string;
    ariaPrefix?: string;
    onOpenName?: () => void;
    headRow?: ReactNode;
    children: ReactNode;
}) {
    return (
        <BusinessCard
            kind={kind}
            number={number}
            name={name}
            anchor={anchor}
            ariaPrefix={ariaPrefix}
            open
            headRow={headRow}
            head={headless ? <></> : undefined}
            emptyName={emptyName}
            actions={madeByApp ? undefined : actions}
            className={madeByApp ? "card-made-by-app" : undefined}
            nameLink={onOpenName ? { title: name.trim() || "Offering", onClick: onOpenName, ariaLabel: "Open the Foundation page, where the Offering " + (name.trim() || "") + " is defined" } : undefined}
        >
            {children}
        </BusinessCard>
    );
}

/** The folds of a card's sections, open until folded, kept while the page is open (as the Foundation cards' groupFold). */
export function useSectionFolds() {
    const [folded, setFolded] = useState<ReadonlySet<string>>(new Set());
    // (`startFolded`: a part that opens folded, as a source's channels once were (owner, 2026-12-15; Links since 2026-12-19); the set then holds the ones unfolded.)
    return (key: string, label: string, startFolded = false) => ({
        open: folded.has(key) === startFolded,
        label,
        onToggle: () => setFolded(current => {
            const next = new Set(current);
            if (!next.delete(key)) {
                next.add(key);
            }
            return next;
        })
    });
}

/** A section of the card: its double rule and title band (BusinessGroup), its boxes in one column. */
export function EngagementSection({ title, info, fold, extra, children }: {
    title: string;
    info?: InfoPoint[];
    fold: { open: boolean; label: string; onToggle: () => void };
    extra?: ReactNode;
    children: ReactNode;
}) {
    return (
        <BusinessGroup title={title} info={info} fold={fold} titleExtra={extra}>
            <SingleColumn>{children}</SingleColumn>
        </BusinessGroup>
    );
}

/**
 * The boxes of a section, the shared double rule between one box and the next. `lead`: the boxes stand at once under the card's title band, so the first box's
 * title band (the title's own 24%) is parted from it by the same line (owner, 2026-12-09, item 10: "Apply the coloured-bands design system to every card", the
 * Revenue Streams title band running into the Price band; Design 2 s8, "A card's parts": a divider line between two bands, two bands of one tint never touching).
 */
export function EngagementBoxes({ children, lead = false }: { children: ReactNode[]; lead?: boolean }) {
    const boxes = children.filter(Boolean);
    return (
        <>
            {boxes.map((box, at) => (
                <Fragment key={at}>
                    {(at > 0 || lead) && <Line className="legal-entity-org-rule legal-entity-group-rule" />}
                    {box}
                </Fragment>
            ))}
        </>
    );
}

/** One box: its title band (with its "i" and what stands at its end), then a band per question, the tints alternating. */
export function EngagementBox({ title, info, extra, bands, anchor, sections, headings, fold }: {
    /** Absent where the card's head names the box (a relationship type's own card): its bands only. */
    title?: ReactNode;
    /**
     * A box that folds (owner, 2026-12-15, a Customer Source's Channels That Bring Them: "Add a folded arrow, and fold that part"): the label arrow before its
     * title in its title band; folded, the band alone shows (Design 2 s11, "A folded box").
     */
    fold?: { open: boolean; label: string; onToggle: () => void };
    info?: InfoPoint[];
    extra?: ReactNode;
    bands: ReactNode[];
    anchor?: string;
    /** For each band, the section of a card it holds (BandSection), where the card groups its questions so. */
    sections?: (string | undefined)[];
    /** For each band, whether it is a section's heading band (a titled BandSection). */
    headings?: boolean[];
}) {
    const shown = bands.filter(band => band !== null && band !== undefined && band !== false && band !== "");
    const label = (
        <span className="business-foundation-label-info legal-entity-label-info">
            <FieldLabel className="business-foundation-label" role="heading" aria-level={4}>
                {fold && <FoldArrow variant="label" open={fold.open} label={fold.label} onToggle={fold.onToggle} />}
                {info && typeof title === "string"
                    ? <InfoText text={title}><InfoNote label={title} points={info} fullList /></InfoText>
                    : title}
            </FieldLabel>
            {/* (What stands at the end of the title band -- a source's figure, then its x in the card's x column -- shares the band's own row and line: owner,
                2026-11-13 12:32, the cards "follow the rules (colour bands, x buttons)".) */}
            {extra}
        </span>
    );
    // (A TITLED SECTION HAS THE SHARED DOUBLE RULE ABOVE ITS TITLE BAND, as every titled section of a card or a dialog (layout rules section 9, the Segment card: "Profiles
    // are a section under the boxes: the shared double rule, a title band"; owner, 2026-11-20 19:45 UTC+2: "is missing a double line above the section"). The band
    // is the shared section band (section-band.css), which draws that rule as its own top edge and its words at the one size: a Partner's Offerings band had stood
    // at 16px where every other band stood at 18px on a tablet and a laptop (the layout check's "every section band has one look", 2026-12-06).)
    const bandsOf = shown.map((band, at) => (
        <Fragment key={at}>
            {headings?.[at]
                ? <div className="legal-entity-org-section business-section-band section-band" data-section={sections?.[at]}>{band}</div>
                : <FieldBand tint={at % 2 === (title === undefined ? 0 : 1)} data-section={sections?.[at]}>{band}</FieldBand>}
        </Fragment>
    ));
    // (With no title, its bands stand straight in the card under its head, the first tinted, so it parts from the head as a title band would.)
    if (title === undefined) {
        return <>{bandsOf}</>;
    }
    return (
        <div className="business-segment-box" data-anchor={anchor} data-folded={fold && !fold.open ? "" : undefined}>
            <div className="legal-entity-org-section">{label}</div>
            {(!fold || fold.open) && shown.map((band, at) => (
                <FieldBand tint={at % 2 === 1} key={at}>{band}</FieldBand>
            ))}
        </div>
    );
}

/** What a card holds, its fragments opened out: one item a field, a row or a note. */
function cardItems(node: ReactNode): ReactNode[] {
    return Children.toArray(node).flatMap(child => isValidElement(child) && child.type === Fragment
        ? cardItems((child.props as { children?: ReactNode }).children)
        : [child]);
}

/**
 * A CARD'S QUESTIONS AS BANDS, with no title of their own (owner, 2026-11-18 10:38: Infrastructure & Capability's cards "to fit the other"): each question a band,
 * the tints alternating from the first, as a relationship type's card under its head (EngagementBox with no title); a line that says something of the question
 * above it -- a total, an alarm, a note -- stays in that question's band.
 */
export function EngagementBands({ children }: { children: ReactNode }) {
    // (A band of a SECTION holds every question of it, one under the other, the card's thin line between them: owner, 2026-11-18 21:45 and 22:00 UTC+2, "Start and End
    // page should be a section, defining the type another, costs another, notes, another, team and responsibilities another", "I did not ask for titles". Two
    // neighbouring parts of one section are one band; a section with nothing in it draws none; the card's order is kept.)
    const bands: { section?: string; heading?: boolean; items: ReactNode[]; questions: number }[] = [];
    for (const item of cardItems(children)) {
        if (isValidElement(item) && item.type === BandSection) {
            const { name, title, children: inner } = item.props as { name: string; title?: string; children?: ReactNode };
            const parts = cardItems(inner);
            if (parts.length === 0) {
                continue;
            }
            // (A section with a title stands under a section band of its own: the Profile's DESCRIPTION band, light capitals on the dark fill; owner, 2026-11-19
            // 00:16 and 01:08 UTC+2, the Offerings.)
            if (title) {
                bands.push({ section: name + "-heading", heading: true, items: [<span className="field-group-title business-foundation-subhead" role="heading" aria-level={3} key="heading">{title}</span>], questions: 0 });
            }
            const last = bands[bands.length - 1];
            const band = last && last.section === name ? last : { section: name, items: [], questions: 0 };
            if (band !== last) {
                bands.push(band);
            }
            for (const part of parts) {
                // (A card's own divider line in a section is no question of it: the band parts from the one above by its colour.)
                if (isValidElement(part) && part.type === "div" && /\bbusiness-capability-card-rule\b/.test(String((part.props as { className?: string }).className ?? ""))) {
                    continue;
                }
                const says = isValidElement(part) && part.type === "p" && band.items.length > 0;
                // (THE OPTIONS SECTION DRAWS NO LINES (owner, 2026-11-19 21:44 UTC+2: "Remove the dividing lines in the Allowance, Commission and Bonus section"): its
                // optional choices stand one under the other, 12px apart, on every card.)
                if (!says && band.questions > 0 && name !== "options") {
                    band.items.push(<Line key={"rule-" + band.items.length} />);
                }
                band.items.push(part);
                band.questions += says ? 0 : 1;
            }
            continue;
        }
        // (A card's own divider line between its parts is no band of its own: the bands part from each other by their tints.)
        if (isValidElement(item) && item.type === "div" && /\bbusiness-capability-card-rule\b/.test(String((item.props as { className?: string }).className ?? ""))) {
            continue;
        }
        const says = isValidElement(item) && item.type === "p" && bands.length > 0;
        if (says) {
            bands[bands.length - 1].items.push(item);
        } else {
            bands.push({ items: [item], questions: 1 });
        }
    }
    return (
        <SingleColumn>
            <EngagementBox
                bands={bands.map((band, at) => <Fragment key={at}>{band.items.map((part, index) => <Fragment key={index}>{part}</Fragment>)}</Fragment>)}
                sections={bands.map(band => band.section)}
                headings={bands.map(band => !!band.heading)}
            />
        </SingleColumn>
    );
}

/** A SECTION OF A CARD IN BANDS (BandSection's names: dates, type, status, costs, options, team, notes, links, offerings): its questions stand in one band (EngagementBands), under a
 *  section band of its `title` where it has one; on a card that is not banded (the Workspace form) it is nothing but its questions. */
export function BandSection({ children }: { name: "dates" | "type" | "status" | "costs" | "options" | "team" | "notes" | "links" | "offerings"; title?: string; children?: ReactNode }) {
    return <>{children}</>;
}

