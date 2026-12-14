import { Children, Fragment, ReactNode, useLayoutEffect, useRef, useState } from "react";

import PopupPanel from "../../controls/PopupPanel.tsx";

import { SOURCES, harvardCitation, type Source, type SourceId } from "../../../framework/engine/Sources.ts";
import { useInRouterContext, useLocation, useNavigate } from "react-router-dom";
import { openWorkbook } from "../../notepad/WorkbookButton.tsx";
import HarvardReference from "../../references/HarvardReference.tsx";

import TextLink from "./TextLink.tsx";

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
 * one whose URL fails it is shown as plain text, never as a link.
 */
export type InfoPoint =
    | string
    | { title: string; text: string; onOpen?: () => void }
    | { title: string; source: Source };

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
 */
export function InfoText({ text, children }: { text: string; children?: ReactNode }) {

    if (Children.toArray(children).length === 0) {
        return <>{text}</>;
    }

    const trimmed = text.trimEnd();
    const at = trimmed.lastIndexOf(" ") + 1;

    return (
        <>
            {trimmed.slice(0, at)}
            <span className="info-note-glue">
                {trimmed.slice(at)}
                {children}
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
/** The references a "Based on:" line names in words, by the phrase that names them: each a link to the References (owner, 2026-11-10). */
const BASED_ON_SOURCES: readonly { phrase: string; id: SourceId }[] = [
    { phrase: "Moore's positioning template", id: "positioningTemplate" },
    // (Every work a "Based on:" line names, each in the References: owner, 2026-11-10, "Yes".)
    { phrase: "Elements of Value (HBR, 2016", id: "elementsOfValue" },
    { phrase: "2016 and 2018", id: "b2bElementsOfValue" },
    { phrase: "Value Proposition Design", id: "valuePropositionDesign" },
    { phrase: "Value Proposition Canvas", id: "valuePropositionDesign" },
    { phrase: "Kotler and Keller", id: "marketingManagement" },
    { phrase: "ONS, Census 2021", id: "householdComposition" },
    { phrase: "ISCO-08", id: "isco08" },
    { phrase: "Consumer Contracts Regulations 2013", id: "ukConsumerContracts" },
    { phrase: "Consumer Rights Directive 2011/83/EU", id: "euConsumerRights" },
    { phrase: "FTC Cooling-Off Rule", id: "ftcCoolingOff" },
    { phrase: "Ontario's Consumer Protection Act", id: "ontarioConsumerProtection" },
    { phrase: "Australian Consumer Law", id: "acccDoorToDoor" },
    { phrase: "Fair Trading Act 1986", id: "nzUninvitedSales" }
];

/** The id of a reference in the app's list, or none. */
function sourceIdOf(source: Source): SourceId | undefined {
    return (Object.keys(SOURCES) as SourceId[]).find(id => SOURCES[id] === source);
}

/**
 * A REFERENCE IN AN "i" LINKS TO THE REFERENCES (owner, 2026-11-10: "When placing a reference in the i, it should be linked to the references table"):
 * "In the References" opens the Workbook's References at it. Drawn only inside the app's pages (a router), never in a document or a test with none.
 */
function ReferencesLink({ id, cite = false }: { id: SourceId; cite?: boolean }) {
    if (!useInRouterContext()) {
        return null;
    }
    return <ReferencesLinkInRouter id={id} cite={cite} />;
}

/** (A "Based on:" line in words names its work by its citation in the link, so two works on one line are told apart.) */
function ReferencesLinkInRouter({ id, cite }: { id: SourceId; cite: boolean }) {
    const navigate = useNavigate();
    const location = useLocation();
    return (
        <>
            {" "}
            <TextLink className="info-note-reference-link" onClick={() => openWorkbook(navigate, location, { tab: "references", term: id })}>
                {"In the References" + (cite ? " " + harvardCitation(SOURCES[id]) : "")}
            </TextLink>
        </>
    );
}

/** A written text's **bold** runs, drawn bold. */
function bolded(text: string): ReactNode[] {
    return text.split(/(\*\*[^*]+\*\*)/).filter(part => part.length > 0).map((part, index) =>
        /^\*\*[^*]+\*\*$/.test(part) ? <strong key={index} className="info-note-point-title">{part.slice(2, -2)}</strong> : <Fragment key={index}>{part}</Fragment>
    );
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


    // References always come last in an "i" (owner, 2026-11-12: "the references in the i, should always be at the end. That is a rule"): a citation, or a "Based on:" line.
    const isReference = (point: InfoPoint) => typeof point === "string" ? point.startsWith("Based on:") : "source" in point;
    const picked = fullList ? points : points.slice(0, 3);
    const shown = [...picked.filter(point => !isReference(point)), ...picked.filter(isReference)];
    // (The lead: the first point, a sentence, drawn as plain text over the list; owner, 2026-11-16 17:38.)
    const leadText = lead && shown.length > 1 && typeof shown[0] === "string" && !isReference(shown[0]) ? shown[0] : undefined;
    const listed = leadText === undefined ? shown : shown.slice(1);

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
                    {/* One point is a sentence, not a list. */}
                    {listed.length === 0
                        ? null
                        : listed.length === 1 && typeof listed[0] === "string"
                        ? (
                            <p
                                className={"info-note-single" +
                                    (asReference ? " info-note-pre-line" : "")}
                            >
                                {listed[0]}
                            </p>
                        )
                        : (
                            <ul
                                className={"info-note-points" +
                                    (asReference
                                        ? " info-note-points-reference"
                                        : "")}
                            >
                                {listed.map(point => (
                                    typeof point === "string"
                                        ? (
                                            <li key={point}>
                                                {point}
                                                {point.startsWith("Based on:") && [...new Set(BASED_ON_SOURCES.filter(entry => point.includes(entry.phrase)).map(entry => entry.id))].map(id => <ReferencesLink key={id} id={id} cite />)}
                                            </li>
                                        )
                                        : "source" in point
                                        ? (
                                            /* A citation: the title names
                                               what it is ("Source",
                                               "Based on"), then the full
                                               Harvard reference, its
                                               address the link, opened in
                                               the reader's own browser. */
                                            <li key={point.title}>
                                                <strong className="info-note-point-title">
                                                    {point.title + ":"}
                                                </strong>
                                                {" "}
                                                <HarvardReference source={point.source} />
                                                {sourceIdOf(point.source) && <ReferencesLink id={sourceIdOf(point.source) as SourceId} />}
                                            </li>
                                        )
                                        : asReference
                                        ? (
                                            /* THE HEADING, THEN WHAT IS
                                               RECORDED UNDER IT -- the
                                               shape these sections had
                                               when they were drawn in
                                               the table itself. */
                                            <li key={point.title}>
                                                <span className="info-note-point-heading">
                                                    {point.title}
                                                </span>
                                                <p className="info-note-point-text">
                                                    {point.text}
                                                </p>
                                            </li>
                                        )
                                        : point.onOpen
                                        ? (
                                            /* A link to where it is answered. */
                                            <li key={point.title}>
                                                <TextLink
                                                    type="button"
                                                    className="business-engagement-link info-note-link"
                                                    onClick={point.onOpen}
                                                >
                                                    {point.title}
                                                </TextLink>
                                                {point.text ? " " + point.text : ""}
                                            </li>
                                        )
                                        : (
                                            <li key={point.title}>
                                                <strong className="info-note-point-title">
                                                    {point.title + ":"}
                                                </strong>
                                                {" " + point.text}
                                            </li>
                                        )
                                ))}
                            </ul>
                        )}
            </PopupPanel>

        </span>
    );

}
