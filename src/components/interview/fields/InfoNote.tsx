import { Children, Fragment, ReactNode, useLayoutEffect, useRef, useState } from "react";

import PopupPanel from "../../controls/PopupPanel.tsx";

import { SOURCES, harvardCitation, type Source, type SourceId } from "../../../framework/engine/Sources.ts";
import type { FigurePoint } from "../../../framework/engine/legal/LegalFigures.ts";
import { useInRouterContext, useLocation, useNavigate } from "react-router-dom";
import { openWorkbook } from "../../notepad/WorkbookButton.tsx";
import { openPlace } from "../tiles/openPlace.ts";
import type { LinkTarget } from "../../../types/linkTarget";
import HarvardReference, { openExternal } from "../../references/HarvardReference.tsx";

import TextLink from "./TextLink.tsx";
import { groupOf, inGroups, keyValueRuns, type InfoGroup } from "./infoGroups.ts";

/**
 * One point of a note: a sentence, or a title and its text
 * ("Demographics: What are their age range..."). The title is drawn
 * bold so a list of five can be scanned rather than read, and the
 * separator is supplied here rather than typed into the content, so
 * every list punctuates the same way.
 *
 * With `onOpen`, the title is a link that opens the page it names.
 * With `source` instead, the point is a citation: the title names
 * what it is ("Source" / "Based on") and the full Harvard reference
 * follows, its address the link, opened in the reader's own browser
 * rather than inside the app (HarvardReference). A citation is always a `Source` from
 * Sources.ts, so every reference passes the accepted-sources rule;
 * one whose URL fails it is shown as plain text, never as a link. With `text` beside
 * `source`, the words the source backs come between the title and the citation
 * ("Source: Keep the records for 6 years ... (GOV.UK, 2026)").
 *
 * With `links`, the point is a list of official pages offered as help (Interface 9 s8,
 * "Forms & guides"): its title bold, then each page by its own title, one a line, each a
 * link that opens the page in the reader's own browser. It stands in the references group.
 *
 * With `place`, the title is bold and the text after it is a link that opens that place in the app
 * (a card, a field: openPlace), as "Done in: Bookkeeping" names the card a duty's work is done in
 * (the bookkeeping proposal, change 5). Outside the app's router it is plain words.
 */
export type InfoPoint =
    | string
    | { title: string; text: string; onOpen?: () => void; group?: InfoGroup }
    | { title: string; source: Source; text?: string }
    | { title: string; figure: InfoFigure }
    | { title: string; links: readonly { title: string; source: Source }[] }
    | { title: string; text: string; place: LinkTarget };

/**
 * A FIGURE THE LAW SETS, LAID OUT (Interface 9 s8.9; owner, 2026-12-27: "The information should be well structured. The app pays attention to accessibility
 * and to people with dyslexia and other reading problems"): its name bold, then each dated part under its own heading ("From 1 Apr 2026"), one value a row
 * with whom it is for first, then what an expected value rests on, the register's note and the day it was checked, each its own line. Written from the register
 * by `figuresInForce` (FiguresInForce.ts), so every figure in every country reads the same way.
 */
type InfoFigure = FigurePoint["figure"];

interface InfoNoteProps {

    /** The first point is the note's lead (what the question asks): plain text over the list, not a bullet. */
    lead?: boolean;

    /**
     * What the note is about, as the field beside it is labelled.
     * Read out as part of the button's own name, so a screen reader
     * user knows which field the explanation belongs to.
     */
    label: string;

    /**
     * At most three, each one thing the reader actually needs.
     *
     * Three is the cap because this is a footnote, not a manual: a
     * field that needs four is a field whose own label is wrong.
     * Anything beyond the third is dropped rather than shown, so
     * the cap cannot be exceeded by accident.
     */
    points: InfoPoint[];

    /**
     * Lifts that cap, for the one case it has to be: a
     * specification that dictates the list verbatim. The Business
     * System's Foundation page carries several -- "the information
     * section must present all the parameters the user should take
     * into account", followed by five of them -- and silently
     * dropping the last two would be dropping required content.
     *
     * Not a general escape. A note that sets this without a
     * specification behind it is a note that should be shorter.
     */
    fullList?: boolean;

    /**
     * The note's width: the one standard width, or "wide" (1.5 times
     * it, still held inside the window) for a note that lists many
     * named things, each with a line of explanation -- the Customer
     * Channel categories and their channels -- which the standard
     * width made long and narrow.
     */
    size?: "standard" | "wide" | "double";

    /**
     * Draws the note as a REFERENCE rather than as an explanation.
     *
     * For the one kind of note whose content is not a sentence
     * somebody wrote for it but an answer read from elsewhere: the
     * Business System's Customer Relationships table opens what
     * Page 1 records about a Customer Profile or an Offering this
     * way.
     *
     * Two things change, both because the content is an answer and
     * not a footnote:
     *
     *   Each point's heading goes on its own line with the answer
     *   under it, the way the same sections were drawn when they
     *   sat in the table's own column. Run together as "Heading:
     *   answer" a four-line answer starts mid-sentence and the
     *   headings stop being findable.
     *
     *   The line breaks inside the answer are kept. Page 1's boxes
     *   hold lists -- bulleted, numbered, or one item a line -- and
     *   collapsed, a list reads as a paragraph nobody can take
     *   anything out of.
     *
     * Off by default: a note written as prose is a footnote, and
     * reads as one sentence wrapping to the panel.
     */
    asReference?: boolean;

    /**
     * A WRITTEN TEXT instead of points: a System's or a Capability's description, opened from its title (owner, 2026-12-03: "Existed arrows that provide
     * information should change to i ... All the help texts from i, should have the same style"). Paragraphs are parted by a blank line; a paragraph whose
     * lines all start "- " (or "• ") is a bulleted list ("If a text has a list of orders or information, use bullet points"); **bold** runs are drawn bold. Drawn in the
     * note's own type and spacing (Interface 9, section 5).
     */
    text?: string;

    /**
     * A WARNING instead of an explanation (owner, 2026-12-14: "let's create a new control/icon. a red exclamation mark, and by clicking the user could
     * read the warning"): the same disc, press area and note, drawn as a red "!" (`info-note-warning`), read out as the field's warning. For a figure the law or
     * the plan puts at risk, beside the cell it is about; never blocks the answer (Interface 11).
     */
    tone?: "warning";

}

/**
 * A label's words with its "i" GLUED TO THE LAST ONE.
 *
 * The "i" is an inline box after the text, and a line may break on
 * either side of an inline box -- so a label that wrapped could leave
 * the "i" alone on a line of its own, or a narrow one put it under
 * the label instead of after it. The last word and the "i" go in one
 * `white-space: nowrap` span (.info-note-glue): the label still wraps
 * wherever it likes, and the "i" always ends its last line.
 *
 * Every label renderer that draws an "i" after words uses this, so the
 * rule is the same wherever an "i" appears. Without a note (`children`
 * empty) the text is returned as it is.
 *
 * A label that ends in a colon keeps its "i" BEFORE the colon (owner,
 * 2026-12-15, Delivery's Results: "The i before the colon"): "Limited
 * by (i):", the colon closing the label and its "i" together.
 */
export function InfoText({ text, children }: { text: string; children?: ReactNode }) {

    if (Children.toArray(children).length === 0) {
        return <>{text}</>;
    }

    const whole = text.trimEnd();
    const colon = whole.endsWith(":");
    const trimmed = colon ? whole.slice(0, -1).trimEnd() : whole;
    const at = trimmed.lastIndexOf(" ") + 1;

    return (
        <>
            {trimmed.slice(0, at)}
            <span className="info-note-glue">
                {trimmed.slice(at)}
                {children}
                {colon && ":"}
            </span>
        </>
    );

}

/**
 * The "i" beside a field, and the short note it opens.
 *
 * For the answers a founder cannot be expected to know cold -- what
 * a legal form decides, how a figure is worked out, where a number
 * comes from -- on the Business, Financial, Brand and Strategy pages
 * as well as the Legal Entity, where the alternative was either a
 * label nobody understands or a paragraph of help everybody scrolls
 * past.
 *
 * Deliberately NOT a tooltip: it opens on click and stays open, so
 * it is reachable by keyboard and by touch, and can be read at the
 * reader's own pace rather than for as long as a pointer happens
 * to rest somewhere. Escape and a click outside both close it, and
 * focus goes back to the button it came from.
 *
 * Placement is the same as every other panel in this app: below if
 * it fits, above if it does not, capped and scrolling if neither
 * (see useFloatingPanel). A note that opened under the window edge
 * would be a note nobody reads.
 */
/** The id of a reference in the app's list, or none. */
function sourceIdOf(source: Source): SourceId | undefined {
    return (Object.keys(SOURCES) as SourceId[]).find(id => SOURCES[id] === source);
}

/**
 * A REFERENCE IN AN "i" IS ITS HARVARD IN-TEXT CITATION, A LINK TO THE REFERENCE IN THE HANDBOOK (owner, 2026-12-15: "References always follow Harvard's style. In
 * the i, they should look like the in-text citations, with an internal link to the related reference on the specific page in the Handbook"; earlier, 2026-11-10:
 * "When placing a reference in the i, it should be linked to the references table"): "(Moore, 2014)", pressed, opens the Handbook's References at that
 * reference (openWorkbook, the References' row "reference-<id>"). The full reference is written once, on that page. Outside the app's pages (a document, a test
 * with no router) the citation is plain text.
 */
export function Citation({ id }: { id: SourceId }) {
    const words = harvardCitation(SOURCES[id]);
    if (!useInRouterContext()) {
        return <span className="info-note-citation">{words}</span>;
    }
    return <CitationInRouter id={id} words={words} />;
}

/** A link that opens a place in the app (openPlace), Back returning where it was pressed; plain words outside the app's router. */
function PlaceLink({ target, children }: { target: LinkTarget; children: string }) {
    if (!useInRouterContext()) {
        return <span>{children}</span>;
    }
    return <PlaceLinkInRouter target={target}>{children}</PlaceLinkInRouter>;
}

function PlaceLinkInRouter({ target, children }: { target: LinkTarget; children: string }) {
    const navigate = useNavigate();
    const location = useLocation();
    return (
        <TextLink type="button" className="business-engagement-link info-note-link" onClick={() => openPlace(navigate, target, { pathname: location.pathname, state: location.state })}>
            {children}
        </TextLink>
    );
}

function CitationInRouter({ id, words }: { id: SourceId; words: string }) {
    const navigate = useNavigate();
    const location = useLocation();
    return (
        <TextLink className="info-note-reference-link info-note-citation" data-reference={id} onClick={() => openWorkbook(navigate, location, { tab: "references", term: id })}>
            {words}
        </TextLink>
    );
}

/** A "Based on:" line's citations: each `{id}` it holds drawn as its in-text citation, the link to its reference in the Handbook. */
function BasedOnLine({ text: line }: { text: string }) {
    // ("Based on:" names what the line is, bold like a citation point's title.)
    const text = line.replace(/^Based on:\s*/, "");
    const pieces = text.split(/(\{[A-Za-z0-9]+\})/).filter(piece => piece !== "");
    return (
        <>
            <strong className="info-note-point-title">Based on:</strong>
            {" "}
            {pieces.map((piece, at) => {
                const id = /^\{([A-Za-z0-9]+)\}$/.exec(piece)?.[1];
                return id && id in SOURCES ? <Citation key={at} id={id as SourceId} /> : <Fragment key={at}>{withKeyValues(piece)}</Fragment>;
            })}
        </>
    );
}

/**
 * A written point's words: an option's or a parameter's name before its colon ("Direct Buyers: purchasing ...", Interface 9 s3.2, the option notes) bold like a
 * titled point's, then the words with their key values bold.
 */
function pointText(text: string): ReactNode[] {
    const named = /^([^:.!?()]{1,48}):\s/.exec(text);
    // (A number is never a name: "1:" bold read as the first step of a list, not the rating's point 1; owner, 2026-12-23 00:19 UTC+2, Interface 9 s3.2.)
    if (!named || /^\d+$/.test(named[1].trim())) {
        return withKeyValues(text);
    }
    return [<strong key="name" className="info-note-point-title">{named[1] + ":"}</strong>, " ", ...withKeyValues(text.slice(named[0].length))];
}

/** A point's words, its key values bold (infoGroups.ts, keyValueRuns). */
function withKeyValues(text: string): ReactNode[] {
    return keyValueRuns(text).map((run, index) =>
        run.bold ? <strong key={index} className="info-note-point-title info-note-key">{run.text}</strong> : <Fragment key={index}>{run.text}</Fragment>
    );
}

/** A written text's **bold** runs, drawn bold. */
function bolded(text: string): ReactNode[] {
    return withKeyValues(text);
}

/** A written text (`text`) as the note's paragraphs and bulleted lists. */
function WrittenText({ text }: { text: string }) {
    const blocks = text.split("\r\n").join("\n").split(/\n\s*\n/).map(block => block.trim()).filter(block => block !== "");
    return (
        <>
            {blocks.map((block, index) => {
                const lines = block.split("\n").map(line => line.trim()).filter(line => line !== "");
                // (A list line starts "- " as written, or "• " as the framework's reader gives it.)
                const isItem = (line: string) => line.startsWith("- ") || line.startsWith("• ");
                const items = lines.filter(isItem);
                // (A paragraph that ends in a colon may lead its list on the next lines: "It is built from four connected systems:" then the four.)
                const leadLines = lines.slice(0, lines.length - items.length);
                if (items.length > 0 && lines.slice(leadLines.length).every(isItem)) {
                    return (
                        <Fragment key={index}>
                            {leadLines.length > 0 && <p className="info-note-single info-note-paragraph">{bolded(leadLines.join(" "))}</p>}
                            <ul className="info-note-points info-note-paragraph">
                                {items.map(item => <li key={item}>{bolded(item.slice(2))}</li>)}
                            </ul>
                        </Fragment>
                    );
                }
                return <p key={index} className="info-note-single info-note-paragraph">{bolded(lines.join(" "))}</p>;
            })}
        </>
    );
}

export default function InfoNote({
    label, points, fullList, asReference, lead = false, size = "standard", text, tone
}: InfoNoteProps) {

    const buttonClass = "info-note-button" + (tone === "warning" ? " info-note-warning" : "");
    const buttonName = label + (tone === "warning" ? ": warning" : ": what this means");
    const glyph = tone === "warning" ? "!" : "i";

    const [open, setOpen] = useState(false);

    const containerRef = useRef<HTMLSpanElement | null>(null);
    const buttonRef = useRef<HTMLElement | null>(null);
    // (AN "i" IN A LOCKED CARD STILL OPENS (owner, 2026-12-03 04:30 UTC+2: "on phone, check the i how react on tapping, seems to have an error"): a done
    // Activity's fields stand in a disabled fieldset (useCapabilitySections, `business-capability-frozen`), which disabled its "i" too -- a tap did nothing.
    // There the "i" is drawn as a button of its own role, which no fieldset disables; the same look, the same keys.)
    const [locked, setLocked] = useState(false);
    useLayoutEffect(() => {
        const inside = !!buttonRef.current?.closest("fieldset:disabled");
        if (inside !== locked) {
            setLocked(inside);
        }
    });

    // (Placed, drawn outside the boxes around its button, in the hue of the box it opens from, and closed by a press outside or Escape: PopupPanel.)


    // THE ORDER OF AN "i" (owner, 2026-12-15; Interface 9, section 8): app information, from previous parts, from following parts, instructions, references
    // (references last: owner, 2026-11-12, "That is a rule"), a hairline between two groups. The cap of three is taken on the points as written.
    // (A Watch out and the references are parts of their own, not among the three points: kept whatever the cap, one Watch out at most; section 8.8.)
    const own = (point: InfoPoint) => ["watch", "references"].includes(groupOf(point));
    const watch = points.filter(point => groupOf(point) === "watch").slice(0, 1);
    const rest = points.filter(point => !own(point));
    const picked = [...(fullList ? rest : rest.slice(0, 3)), ...watch, ...points.filter(point => groupOf(point) === "references")];
    // (The lead: the first point, a sentence of app information, drawn as plain text over the list; owner, 2026-11-16 17:38.)
    const leadText = lead && picked.length > 1 && typeof picked[0] === "string" && groupOf(picked[0]) === "app" ? picked[0] : undefined;
    const groups = inGroups(leadText === undefined ? picked : picked.slice(1));
    // (What stands before the first group: the lead or a written text, both app information.)
    const before: InfoGroup | undefined = leadText !== undefined || text !== undefined ? "app" : undefined;

    function close() {
        setOpen(false);
        buttonRef.current?.focus({ preventScroll: true });
    }

    return (
        <span className="info-note" ref={containerRef}>

            {locked
                ? (
                    <span
                        role="button"
                        tabIndex={0}
                        className={buttonClass}
                        ref={buttonRef}
                        aria-label={buttonName}
                        aria-expanded={open}
                        aria-haspopup="dialog"
                        onClick={() => setOpen(current => !current)}
                        onKeyDown={event => {
                            if (event.key === "Enter" || event.key === " ") {
                                event.preventDefault();
                                setOpen(current => !current);
                            }
                        }}
                    >
                        {glyph}
                    </span>
                )
                : (
                    <button
                        type="button"
                        className={buttonClass}
                        ref={element => { buttonRef.current = element; }}
                        aria-label={buttonName}
                        aria-expanded={open}
                        aria-haspopup="dialog"
                        onClick={() => setOpen(current => !current)}
                    >
                        {glyph}
                    </button>
                )}

            <PopupPanel open={open} onClose={(reason) => reason === "escape" ? close() : setOpen(false)} anchorRef={buttonRef} insideRefs={[containerRef]} className={"info-note-panel" + (size === "wide" ? " info-note-panel-wide" : size === "double" ? " info-note-panel-double" : "")} ariaLabel={label} focusOnOpen>
                    {/* The lead: what the question asks, plain text over the list (`lead`). */}
                    {leadText !== undefined && <p className="info-note-single info-note-lead">{leadText}</p>}
                    {/* A written text: its paragraphs and lists, in the note's type (`text`). */}
                    {text !== undefined && <WrittenText text={text} />}
                    {groups.map((entry, at) => {
                        const previous = at > 0 ? groups[at - 1].group : before;
                        return (
                            <Fragment key={entry.group}>
                                {/* A hairline between two groups (owner, 2026-12-15: "it could be divided by hairlines"). */}
                                {previous !== undefined && previous !== entry.group && <hr className="info-note-rule" aria-hidden="true" />}
                                <PointGroup group={entry.group} points={entry.points} asReference={asReference} />
                            </Fragment>
                        );
                    })}
            </PopupPanel>

        </span>
    );

}

/** One group of a note's points: one sentence is a sentence, more are a list (and a note drawn `asReference` keeps its headings over its answers). */
function PointGroup({ group, points, asReference }: { group: InfoGroup; points: InfoPoint[]; asReference?: boolean }) {

    if (group === "watch") {
        // A WATCH OUT (owner, 2026-12-19; Interface 9, section 8.8): its label in small spaced capitals, then the mistake, its lead phrase bold.
        return (
            <div className="info-note-watch" data-info-group={group}>
                <p className="info-note-watch-label">Watch out</p>
                {points.map((point, at) => (
                    <p key={at} className="info-note-single">
                        {typeof point === "string" ? pointText(point) : "text" in point
                            ? <><strong className="info-note-point-title">{point.title + ":"}</strong>{" "}{withKeyValues(point.text ?? "")}</>
                            : null}
                    </p>
                ))}
            </div>
        );
    }

    if (points.length === 1 && typeof points[0] === "string") {
        return (
            <p className={"info-note-single" + (asReference ? " info-note-pre-line" : "")} data-info-group={group}>
                {points[0].startsWith("Based on:") ? <BasedOnLine text={points[0]} /> : asReference ? points[0] : pointText(points[0])}
            </p>
        );
    }

    return (
        <ul className={"info-note-points" + (asReference ? " info-note-points-reference" : "")} data-info-group={group}>
            {points.map((point, at) => <PointItem key={(typeof point === "string" ? point : point.title) + at} point={point} asReference={asReference} />)}
        </ul>
    );

}

/** A law's figure as Interface 9 s8.9 lays it out: name, dated parts with one value a row (a description list, read out as term and value), then its lines. */
function FigureLayout({ title, figure }: { title: string; figure: InfoFigure }) {
    return (
        <>
            <strong className="info-note-point-title">{title}</strong>
            {figure.periods.map(period => (
                <div key={period.heading} className="info-note-figure-period">
                    {period.heading ? <p className="info-note-figure-heading">{period.heading}</p> : null}
                    <dl className="info-note-figure-rows">
                        {period.rows.map(row => (
                            <div key={row.label + row.value} className="info-note-figure-row">
                                {row.label ? <dt>{row.label}</dt> : null}
                                <dd>{withKeyValues(row.value)}</dd>
                            </div>
                        ))}
                    </dl>
                    {period.basis ? <p className="info-note-figure-line">{withKeyValues(period.basis)}</p> : null}
                </div>
            ))}
            {figure.note ? <p className="info-note-figure-line">{withKeyValues(figure.note)}</p> : null}
            {figure.checked ? <p className="info-note-figure-line">{figure.checked}</p> : null}
        </>
    );
}

/** One point of a list. */
function PointItem({ point, asReference }: { point: InfoPoint; asReference?: boolean }) {

    if (typeof point === "string") {
        return <li>{point.startsWith("Based on:") ? <BasedOnLine text={point} /> : pointText(point)}</li>;
    }

    if ("source" in point) {
        // A citation: what it is ("Source", "Based on"), then its in-text citation, the link to the reference in the Handbook; a work the References do not
        // list (none should be: Sources.ts holds them all) is written in full.
        const id = sourceIdOf(point.source);
        return (
            <li>
                <strong className="info-note-point-title">{point.title + ":"}</strong>
                {" "}
                {point.text ? withKeyValues(point.text) : null}
                {point.text ? " " : null}
                {id ? <Citation id={id} /> : <HarvardReference source={point.source} />}
            </li>
        );
    }

    if ("links" in point) {
        // OFFICIAL PAGES OFFERED AS HELP (Interface 9 s8, "Forms & guides"): each page by its own title, one a line, opened in the reader's own browser.
        return (
            <li className="info-note-links">
                <strong className="info-note-point-title">{point.title + ":"}</strong>
                <ul className="info-note-links-list">
                    {point.links.map(link => (
                        <li key={link.source.url}>
                            <TextLink as="a" href={link.source.url} target="_blank" rel="noreferrer" className="info-note-link" onClick={event => { event.preventDefault(); openExternal(link.source.url); }}>
                                {link.title}
                            </TextLink>
                        </li>
                    ))}
                </ul>
            </li>
        );
    }

    if ("figure" in point) {
        return <li className="info-note-figure"><FigureLayout title={point.title} figure={point.figure} /></li>;
    }

    if ("place" in point) {
        // A PLACE IN THE APP, BY ITS NAME: the title bold, then the name as a link that opens it.
        return (
            <li>
                <strong className="info-note-point-title">{point.title + ":"}</strong>
                {" "}
                <PlaceLink target={point.place}>{point.text}</PlaceLink>
            </li>
        );
    }

    if (asReference) {
        // THE HEADING, THEN WHAT IS RECORDED UNDER IT -- the shape these sections had when they were drawn in the table itself.
        return (
            <li>
                <span className="info-note-point-heading">{point.title}</span>
                <p className="info-note-point-text">{point.text}</p>
            </li>
        );
    }

    if (point.onOpen) {
        // A link to where it is answered.
        return (
            <li>
                <TextLink type="button" className="business-engagement-link info-note-link" onClick={point.onOpen}>
                    {point.title}
                </TextLink>
                {point.text ? " " + point.text : ""}
            </li>
        );
    }

    if (point.title === "") {
        // A sentence its writer placed in a group (infoGroups.ts, inGroup).
        return <li>{withKeyValues(point.text)}</li>;
    }

    return (
        <li>
            <strong className="info-note-point-title">{point.title + ":"}</strong>
            {" "}
            {withKeyValues(point.text)}
        </li>
    );

}
