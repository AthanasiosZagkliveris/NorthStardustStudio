import { CSSProperties, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";

import AppFooter from "../components/shell/AppFooter";
import AppHeader from "../components/shell/AppHeader";
import InterviewHeader from "../components/interview/editors/InterviewHeader";
import CardShell from "../components/interview/cards/CardShell";
import { CarouselArrows } from "../components/interview/tiles/CarouselArrows";
import RadioChoice from "../components/controls/RadioChoice";
import FunnelButton from "../components/controls/FunnelButton";
import { usePopupDismiss } from "../components/controls/PopupPanel";
import { TABLE_SIZES } from "../components/interview/tiles/CapabilityOverview";
import { DialogHeading } from "../components/interview/tiles/SectionTiles";
import { setTilesPage, setTilesPageWidth, widestPage } from "../components/interview/tiles/SectionTileGeometry";
import { PHONE_QUERY } from "../hooks/useVerticalLayout";
import BusinessDocumentsView from "../components/workbook/BusinessDocumentsView";
import Taskbook from "../components/workbook/Taskbook";
import { BETA_QUESTIONNAIRE_ON } from "../data/edition";
import { workHue } from "../framework/engine/WorkColours";
import ResponsibilityFilter, { FilterInline } from "../components/interview/fields/ResponsibilityFilter";
import WorkbookTools, { WorkbookToolsSlot } from "../components/workbook/WorkbookTools";
import workbookIcon from "../assets/workbook-icon.svg";
import GlossaryList, { YOUR_TERMS_HUE, anchorOf, letterOf, letterRanges, toggled } from "../components/workbook/GlossaryList";
import OrganizationReview, { goToReviewPlace } from "../components/workbook/OrganizationReview";
import { WorkbookCardNotes, type WorkbookState } from "../components/notepad/Notepad";
import HarvardReference from "../components/references/HarvardReference";
import { harvardReference, referenceList } from "../framework/engine/Sources";
import { OrganizationService } from "../services/OrganizationService";
import { APP_GUIDE, FUTURE_FEATURES, SPECS_AND_LIMITATIONS, type HandbookPart } from "../data/handbook";
import { deviceText } from "../data/deviceWords.ts";
import { useTouch } from "../components/controls/touch.ts";
import { organizationReview } from "../services/ReviewService";
import { figuresOnceEach } from "../framework/engine/ReviewItems";
import { BetaQuestionnaireService } from "../services/BetaQuestionnaireService.ts";
import { foundationCompleted } from "../services/ProgressService.ts";
import { FIRST_VISIT_REPLAY_EVENT } from "../services/WelcomeService.ts";
import type { SystemPart } from "../data/betaQuestionnaire.ts";
import { EDITION } from "../data/edition";
import TextLink from "../components/interview/fields/TextLink.tsx";

/** An upright phone: the Handbook's and Workbook's title row takes the open page's name and its buttons. */
// (ON EVERY PHONE, UPRIGHT OR TURNED SIDEWAYS: the page's buttons in one funnel beside the title -- owner, 2026-11-28, phone round 5, point 15: "the documents' filter button identical (look and place) upright and sideways".)
const PHONE_UPRIGHT_QUERY = PHONE_QUERY + " and (orientation: portrait), (orientation: landscape) and (max-height: 479px)";

// (The list and its letter ranges are the shared GlossaryList's; the tests and the search read them here as before.)
export { letterRanges, REFERENCES_PER_RANGE, type LetterRange } from "../components/workbook/GlossaryList";
export type { WorkbookState } from "../components/notepad/Notepad";

type WorkbookTab = NonNullable<WorkbookState["tab"]>;

/** The Workbook's colour: the work done in it is reviewing (WorkColours.ts; docs/04-foundation/01-current-design.md, part I). */
const WORKBOOK_HUE = workHue("review");

const TAB_LABELS: Record<WorkbookTab, string> = { "card-notes": "Card Notes", review: "Review", taskbook: "Taskbook", glossary: "Glossary", references: "References", documents: "Business Documents", "financial-documents": "Financial Documents", guide: "App Guide", specs: "Specs & Limitations", future: "Future Features", waiting: "Questions waiting" };

/** The Handbook's own sections (src/data/handbook.ts): written to the app's user. */
/** Each waiting part by its pop-up's title. */
const WAITING_NAMES: Record<string, string> = { beginning: "Before you start", identity: "Identity is complete", brand: "Brand is complete", business: "Business is complete", strategy: "Strategy is complete", end: "About your time with TILES" };

const HANDBOOK_TEXT: Partial<Record<WorkbookTab, readonly HandbookPart[]>> = { guide: APP_GUIDE, specs: SPECS_AND_LIMITATIONS, future: FUTURE_FEATURES };

/** A section of the Handbook's own text: its parts, each a heading over its paragraphs and lists. */
function HandbookText({ parts, label }: { parts: readonly HandbookPart[]; label: string }) {
    const navigate = useNavigate();
    // (Words that fit the device: Interface 9, section 6; src/data/deviceWords.ts.)
    const touch = useTouch();
    const shown = (item: { on?: "pointer" | "touch" }) => item.on === undefined || item.on === (touch ? "touch" : "pointer");
    return (
        <section className="glossary-section handbook-section" aria-label={label}>
            {parts.filter(shown).map(part => (
                <div className="handbook-part" key={part.heading}>
                    <h3 className="handbook-heading">{part.heading}</h3>
                    {part.blocks.filter(shown).map((block, at) => "text" in block
                        ? <p key={at} className="handbook-text">{deviceText(block.text, touch)}</p>
                        : "tour" in block
                            // (Both tours play again from the Organisations screen (FirstVisitTour); only the web and store version has them.)
                            ? EDITION !== "foundation" ? null : <p key={at} className="handbook-text"><TextLink onClick={() => { window.dispatchEvent(new Event(FIRST_VISIT_REPLAY_EVENT)); navigate("/"); }}>{block.tour}</TextLink></p>
                            : <ul key={at} className="handbook-points">{block.points.map(point => deviceText(point, touch)).map(point => <li key={point}>{point}</li>)}</ul>)}
                </div>
            ))}
        </section>
    );
}

/**
 * What the Glossary's and the References' titles' "i" says (Interface 9, 3.3: a page title's note, at most three points of at most 160
 * characters; an option's meaning as "Name: meaning"). What the tab is, how to use it, and what its two colours or its style mean:
 * nothing of it repeats the title. (The Card Notes and the Review carry no "i", as before.)
 */
export const GLOSSARY_INFO: Record<"glossary" | "references" | "documents" | "financial-documents" | "taskbook", string[]> = {
    glossary: [
        "Every word the app uses and every name you gave, from A to Z. The funnel shows either kind, or both, and the letter ranges.",
        "App terms, in blue: the app's own words, with what each means here and the source it rests on. Press a source to read it in full.",
        "Your terms, in terracotta: the names you gave your Segments, Profiles, Offerings and the rest. Press \"Open the …\" to go to it."
    ],
    references: [
        "Every source the app cites, from A to Z. The funnel shows the letter ranges you choose.",
        "Written in the Harvard style: the author and year where a source is cited, and the full reference here.",
        "Each address opens in your browser."
    ],
    // (The Business Documents: what they are drawn from is the Plan's own subtitle; how to change them is said here, once.)
    documents: [
        "Your Business Plan and Business Model Canvas, written from your Foundation answers each time you open them.",
        "The plan's figures are the Financial Documents: its export ends with them as its appendix.",
        "To change a line, change the answer it came from. Export each one as Markdown or PDF."
    ],
    // (THE FINANCIAL DOCUMENTS (Questions 20, section 14; owner, 2026-11-20 20:46 UTC+2): the records of 3. Business System → Financials.)
    "financial-documents": [
        "Your Financial Forecast, Funding Request and Financial Plan, written from your answers each time you open them.",
        "Figures are estimates over the plan's length, from its first month: set them on 3. Business System → Financials.",
        "To change a line, change the answer it came from. Export each one as Markdown or PDF, and the Forecast as CSV too."
    ],
    // (THE TASKBOOK (owner, 2026-12-17; Workbook spec, "The section: Taskbook"): what it holds, where it shows, and what it leaves out.)
    taskbook: [
        "The Plan arranges the hours of the Activity cards: Daily, Weekly, Monthly, Quarterly, Annually, then Events & one-time. A section changes the ones before it, never the other way round.",
        "Leave and public holidays take the place of the work of their days. Hours past a member of staff's Working Hours, and Hrs a change adds, are costed in the financial documents.",
        "The Log keeps each passed day, to edit; the Overview shows everyone's time on one timeline. Every day of work and of leave stands on the Calendar."
    ]
};

/**
 * THE WORKBOOK (layout rules 22.37): one page, "Workbook" over its rule, its sections in one panel drawn as a dialog of the app, with the carousel
 * arrows and the tab of bullets: Card Notes (WorkbookCardNotes), Review (OrganizationReview), Glossary (GlossaryList), References (Sources.ts as a
 * Harvard list) and Business Documents (BusinessDocumentsView). From the Landing page (`total`), the Review of every Organisation, the Glossary
 * and the References. Escape, and Back, return to where it was opened from.
 */
export default function Workbook() {

    const navigate = useNavigate();
    const location = useLocation();
    const state = (location.state as WorkbookState | null) ?? {};
    const [organizationId] = useState(() => OrganizationService.getSelected());
    // THE HANDBOOK (owner, 2026-11-22 18:58 and 19:31 UTC+2): opened from the Landing page (or with no Organisation), the app's own book -- the App Guide, Specs &
    // Limitations, Future Features, the app's Glossary and the References, which live here alone. A reference asked for from inside an Organisation (an "i"'s
    // source) opens here too.
    const landing = state.total === true || !organizationId || state.tab === "references";
    // (The Business Documents are one Organisation's, as the Card Notes are: left out on the Landing page.)
    // THE ORDER OF A REPORT (owner, 2026-11-10: "rearrange the order of the cards. Search online what order these Cards would follow"): the body first, then
    // its conclusions, then the end matter -- references, glossary, appendices -- as university report guides set it (Notre Dame Australia, Western Sydney,
    // Reading): the Business Documents (the body), the Review (what to look at again), the References, the Glossary, and the Card Notes (the working notes,
    // an appendix).
    // (THE TOTAL REVIEW IN THE HANDBOOK (owner, 2026-11-22 20:35 UTC+2: "Create a total review"): every Organisation's review, after the app's own sections.)
    // (THE DOCUMENTS DURING THE BETA (Research 8, section 3; owner, 2026-12-02 01:20 UTC+2): hidden until the Organisation has completed all four Systems.)
    const documentsShown = useMemo(() => !organizationId || !BETA_QUESTIONNAIRE_ON || BetaQuestionnaireService.documentsShown(foundationCompleted(organizationId) as SystemPart[]), [organizationId]);
    const tabs = useMemo(() => ([...(landing ? ["guide", "specs", "future", "review", "glossary", "references"] as const : documentsShown ? ["documents", "financial-documents", "review", "taskbook", "glossary", "card-notes"] as const : ["review", "taskbook", "glossary", "card-notes"] as const)] as WorkbookTab[])
        // (QUESTIONS WAITING (Research 8, section 2): a pop-up closed without Save waits here, in the Handbook, one line for it, until it is saved.)
        .concat(BetaQuestionnaireService.waiting().length > 0 ? ["waiting"] : [])
        .map(id => ({ id: id as WorkbookTab, label: TAB_LABELS[id] })), [landing, documentsShown]);
    const first = (wanted?: WorkbookTab): WorkbookTab => wanted && tabs.some(entry => entry.id === wanted) ? wanted : tabs[0].id;
    const [tab, setTab] = useState<WorkbookTab>(() => first(state.tab));

    const [lettersOff, setLettersOff] = useState<ReadonlySet<string>>(new Set());
    // The total review's funnel: the Organisations ticked off (by name; every one shows at first).
    const [organisationsOff, setOrganisationsOff] = useState<ReadonlySet<string>>(new Set());
    const [target, setTarget] = useState<string | undefined>(state.term);

    const back = useMemo(() => () => {
        if (state.from && state.from.pathname !== "/workbook") {
            navigate(state.from.pathname, { state: state.from.state });
        } else {
            navigate(landing ? "/" : "/assistant", landing ? undefined : { state: { capability: "foundation" } });
        }
    }, [state.from, landing, navigate]);

    useEffect(() => {
        const onKey = (event: KeyboardEvent) => {
            if (event.key === "Escape" && !event.defaultPrevented) {
                back();
            }
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [back]);

    // Opened again (a header tool, a search result, a Calendar note while the page is open): its tab, and the funnels start again.
    useEffect(() => {
        setTab(first(state.tab));
        if (state.term) {
            setTarget(state.term);
            setLettersOff(new Set());
        }
    }, [location.key]);

    // The term asked for: in view, and marked for a moment.
    useEffect(() => {
        if (!target || (tab !== "glossary" && tab !== "references")) {
            return;
        }
        // (Once the panel has its height, measured as the page opens: a term asked for from another page, such as a reference in an "i", lands too.)
        const into = window.setTimeout(() => {
            const node = document.getElementById(tab === "references" ? "reference-" + target : anchorOf(target));
            node?.scrollIntoView?.({ block: "center" });
        }, 80);
        const timer = window.setTimeout(() => setTarget(undefined), 2400);
        return () => {
            window.clearTimeout(into);
            window.clearTimeout(timer);
        };
    }, [target, tab]);

    // The References are filed by the first letter of each reference (its first author); the funnel shows the letter ranges ticked.
    const references = useMemo(() => referenceList().map(entry => ({ ...entry, letter: letterOf(harvardReference(entry.source)) })), []);
    const ranges = useMemo(() => letterRanges(references.map(entry => entry.letter)), [references]);
    const rangeOf = (letter: string) => ranges.find(range => range.letters.includes(letter))?.label ?? "";
    const referencesShown = references.filter(entry => !lettersOff.has(rangeOf(entry.letter)));

    // The Review: the open Organisation alone; the total review, every Organisation in the Landing's order, each its own section.
    // (Worked out again each time the page is opened: an answer given since may close an item.)
    const reviews = useMemo(() => {
        if (tab !== "review") {
            return [];
        }
        const all = OrganizationService.list();
        const shown = landing ? all : all.filter(entry => entry.id === organizationId);
        return shown.map(entry => ({ id: entry.id, name: entry.name, items: organizationReview(entry.id) }));
    }, [tab, organizationId, landing, location.key]);
    // The total review (the Landing page's) has a funnel of the Organisations, as the Glossary's (owner, 2026-11-09), where there are two or more.
    const organisationFunnel = landing && reviews.length > 1;
    // (Each figure in force once in the Total review: Organisations in one country share it.)
    const reviewsShown = figuresOnceEach(reviews.filter(section => !organisationsOff.has(section.name)));

    const title = tab === "review" && landing ? "Total review" : TAB_LABELS[tab];

    // Whose terms the Glossary lists: the open Organisation's; the Handbook's lists the app's terms alone (owner, 2026-11-22: "Glossary App only").
    const glossaryOrganisations = useMemo(() => landing ? [] : organizationId ? [organizationId] : [],
        [landing, organizationId]);

    // A section of the Workbook, from its top: a bullet of its tab, or an arrow.
    const show = (next: WorkbookTab) => {
        setTab(next);
        window.scrollTo?.({ top: 0 });
    };

    // THE WORKBOOK IS DRAWN AS A DIALOG OF THE APP (owner, 2026-11-09: "Check an app's card (dialog) style. Is missing navigation arrows, proper side gaps,
    // a proper framing"): its sections in one framed panel (CardShell, as a section dialog), the section's heading in it with its "i", the carousel arrows at
    // its sides going round the sections, and their bullets in the tab attached to the panel (CarouselArrows, as on every dialog).
    const panel = useRef<HTMLDivElement | null>(null);
    // Another section opens at its top, by its bullet or by an arrow (owner, 2026-11-10: "when changing pages using the navigation arrows, the pages should
    // appear their top part"); a term asked for scrolls to itself instead.
    useEffect(() => {
        if (target) {
            return;
        }
        const body = panel.current?.querySelector<HTMLElement>(".section-tile-dialog-body");
        if (body) {
            body.scrollTop = 0;
        }
    }, [tab]);
    // (The row of the title holds the section's buttons at its right end: WorkbookTools.)
    const [toolsSlot, setToolsSlot] = useState<HTMLElement | null>(null);
    const [toolsOpen, setToolsOpen] = useState(false);
    const toolsButton = useRef<HTMLButtonElement | null>(null);
    const toolsPanel = useRef<HTMLDivElement | null>(null);
    usePopupDismiss(toolsOpen, [toolsButton, toolsPanel], () => setToolsOpen(false));
    // (AN UPRIGHT PHONE (owner, 2026-11-27 14:34 UTC+2: "On the Handbook/Workbook, keep only their icons on the title. Instead of their text titles, place the page
    // title ... Place also the filter button next to the title, and include also the text size ... These changes, only for the upright mobile version"; 14:35: "there
    // is no need for a frame"): the page's title row holds the Handbook's or Workbook's symbol, the open page's name and the page's buttons (the text size, the
    // filter); the panel keeps neither its heading nor its buttons nor its frame (workspace.css, glossary.css).)
    const [phoneUpright, setPhoneUpright] = useState(() => typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia(PHONE_UPRIGHT_QUERY).matches);
    useEffect(() => {
        if (typeof window.matchMedia !== "function") {
            return;
        }
        const query = window.matchMedia(PHONE_UPRIGHT_QUERY);
        const change = () => setPhoneUpright(query.matches);
        query.addEventListener?.("change", change);
        return () => query.removeEventListener?.("change", change);
    }, []);
    // The text size of the section (owner, 2026-11-10: "Add a letter-size option like the Inventory"): the Inventory's three steps, 14, 18 and 24px, kept while
    // the page stays open; the section is drawn at that scale.
    const [textSize, setTextSize] = useState<string>("body");
    // (From under the title's rule down to the footer, where the Back stands (owner, 2026-11-10: "Move the back button out of the tag and back to its previous
    // position"), 12px clear of it: the page itself never scrolls, so its title stays; what is taller scrolls in the panel's body, under its head and tabs.)
    const [panelHeight, setPanelHeight] = useState<number | null>(null);
    // (THE WORKBOOK AND THE HANDBOOK FOLLOW THE APP'S PAGES (owner, 2026-11-24 03:14 UTC+2: "It needs more space at the sides ... the workbook/handbook does not
    // follow the app's pages"): side by side, the page is as wide as a page of tiles at this window (setTilesPage), its rule as long, its rail inside its left
    // end, the symbol over the rail's bullets: glossary.css.)
    useLayoutEffect(() => {
        const sideBySide = typeof window.matchMedia === "function" ? window.matchMedia("(min-width: 900.02px) and (orientation: landscape) and (min-height: 640px)") : null;
        // (DOCUMENTS TAKE THE ROOM (owner, 2026-11-25: "When there are tables and documents and the screen is wide enough, use the available space to present them
        // properly"): side by side, the page as wide as the window allows -- 1400px at the most, its 56px gutters --, its rail inside its left end.)
        const fit = () => {
            const page = document.querySelector<HTMLElement>(".workbook .glossary-page");
            if (sideBySide?.matches) {
                // (Under 1100px wide -- a tablet -- the page keeps the platforms' 24px margin at the window's edges, not the 56px gutter, so the document takes the
                // room (owner, 2026-11-26: "It seems that there is space, check the requirement maybe the page could get larger"; Material 3, medium and expanded
                // windows: 24dp margins).)
                setTilesPageWidth(page, window.innerWidth < 1100 ? Math.min(1400, document.documentElement.clientWidth - 2 * 24) : widestPage());
            } else {
                setTilesPage(page, null);
            }
        };
        fit();
        window.addEventListener("resize", fit);
        return () => {
            window.removeEventListener("resize", fit);
            setTilesPage(document.querySelector<HTMLElement>(".workbook .glossary-page"), null);
        };
    }, []);
    useLayoutEffect(() => {
        const measure = () => {
            const node = panel.current;
            const foot = document.querySelector(".workbook .workspace-footer");
            if (!node) {
                return;
            }
            // (To the window's end, 12px clear of it (owner, 2026-11-10: "I said to extend its frame to the end of the screen"), wherever the Back stands
            // beside the panel, in the gutter; over the footer only where the Back would stand under the panel, in a narrow window.)
            const back = foot?.querySelector(".workspace-footer-back, button, a");
            const beside = !!back && back.getBoundingClientRect().right + 12 <= node.getBoundingClientRect().left;
            // (A phone in landscape has no footer's band, only its arrows at the corners (app-header.css): the panel runs to the window's foot.)
            const bandless = typeof window.matchMedia === "function" && window.matchMedia("(orientation: landscape) and (max-height: 479px)").matches;
            // (In landscape with the band not drawn (a tablet, a small laptop: glossary.css), the panel runs down to the Back's top, 12px over it.)
            const undrawn = typeof window.matchMedia === "function" && window.matchMedia("(orientation: landscape) and (max-height: 479px)").matches;
            const end = foot && !beside && !bandless ? (undrawn && back ? back.getBoundingClientRect().top : foot.getBoundingClientRect().top) : window.innerHeight;
            // (ON A PHONE THE PAGE MEETS ITS BAND (owner, 2026-11-28 01:3x UTC+2, phone round 5: on the Review, a second pale band between the content and the
            // footer): the panel has no frame there, so its 12px clearance showed as a strip of its own; it runs to the band's edge.)
            const phone = typeof window.matchMedia === "function" && window.matchMedia("(max-width: 600px)").matches;
            const next = Math.max(240, Math.round(end - (phone ? 0 : 12) - (node.getBoundingClientRect().top + window.scrollY)));
            setPanelHeight(current => current === next ? current : next);
        };
        measure();
        window.addEventListener("resize", measure);
        // (Measured again when the footer's band or the title's row change size -- the band is set by the page's rails, after the first measure.)
        const watcher = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
        const watched = [document.querySelector(".workbook .workspace-footer"), document.querySelector(".workbook .interview-header")].filter((node): node is Element => node !== null);
        watched.forEach(node => watcher?.observe(node));
        return () => {
            window.removeEventListener("resize", measure);
            watcher?.disconnect();
        };
    }, []);
    const at = Math.max(0, tabs.findIndex(entry => entry.id === tab));
    const step = {
        what: "section",
        previous: () => show(tabs[(at - 1 + tabs.length) % tabs.length].id),
        next: () => show(tabs[(at + 1) % tabs.length].id),
        items: tabs,
        current: at,
        go: (id: string) => show(id as WorkbookTab)
    };

    // (The page's buttons: in the panel's head, or in the page's title row on an upright phone.)
    const textSizes = (
        <RadioChoice
            className="capability-overview-sizes"
            label="Text size"
            group="workbook-text-size"
            options={TABLE_SIZES.map((size, at) => ({ id: size.id, label: <span className="capability-overview-size-aa" data-size={size.id}>Aa</span>, name: ["Smaller text", "Standard text", "Larger text"][at] }))}
            value={textSize}
            onChange={setTextSize}
        />
    );
    // (ON AN UPRIGHT PHONE, ONE BUTTON BESIDE THE TITLE (owner, 2026-11-27 19:09 UTC+2, his list: "put a filter button next to the title and put the text size inside
    // it", the Handbook's and the Workbook's titles cut by the three "Aa"): the shared funnel opens a panel under the title row with the text size and the page's own
    // buttons (its filter, its download), so the title keeps the row.)
    const tools = phoneUpright ? (
        <div className="workbook-tools workbook-tools-phone">
            <FunnelButton ref={toolsButton} aria-label="Text size and filters" aria-expanded={toolsOpen} title="Text size and filters" onClick={() => setToolsOpen(open => !open)} />
            <div className="workbook-tools-panel" ref={toolsPanel} hidden={!toolsOpen} style={{ "--strategy-theme-hue": WORKBOOK_HUE } as CSSProperties}>
                {textSizes}
                <div className="workbook-tools-slot" ref={setToolsSlot} />
            </div>
        </div>
    ) : (
        <div className="workbook-tools" ref={setToolsSlot}>
            {textSizes}
        </div>
    );

    return (

        <div
            className="workspace glossary workbook"
            style={{ "--glossary-yours-hue": YOUR_TERMS_HUE, "--workbook-hue": WORKBOOK_HUE } as CSSProperties}
        >

            {/* (Opened from the Landing page: its header, not the selected Organisation's.) */}
            <AppHeader organizationName={!landing && organizationId ? OrganizationService.getSummary(organizationId)?.name ?? "" : ""} totalReview={landing} />

            <main className="glossary-page">

                {/* The top of the page as on a System page: "Workbook" at the top left, over its rule; the section's name is the panel's heading. */}
                <InterviewHeader systemName={landing ? "Handbook" : "Workbook"} tabName={tabs[at]?.label} icon={workbookIcon} actions={phoneUpright ? tools : undefined} />

                <WorkbookToolsSlot.Provider value={toolsSlot}>
                <FilterInline.Provider value={phoneUpright}>

                <CardShell ref={panel} className="section-tile-dialog workbook-panel" data-carousel="" style={{ "--strategy-theme-hue": WORKBOOK_HUE, ...(panelHeight === null ? {} : { height: panelHeight }) } as CSSProperties}>

                {/* The section's heading and its buttons in one row at the panel's top (owner, 2026-11-10: "The buttons should be in the same row as the Card's
                    Title"; "should stay in place, not move on scrolling down"): outside the body that scrolls. */}
                <div className="workbook-head">
                    <DialogHeading key={tab} title={title} info={tab === "glossary" || tab === "references" || tab === "documents" || tab === "financial-documents" || tab === "taskbook" ? GLOSSARY_INFO[tab] : undefined} level={2} band />
                    {!phoneUpright && tools}
                </div>

                {/* As a dialog's: the body that holds the section and scrolls. */}
                <div className="section-tile-dialog-body">
                <div className="column-tile-content workbook-section" data-size={textSize}>

                {tab === "card-notes" && <WorkbookCardNotes />}

                {tab === "taskbook" && organizationId && <Taskbook organizationId={organizationId} landing={state.taskbook} />}

                {tab === "waiting" && (
                    <section className="glossary-section handbook-section" aria-label="Questions waiting">
                        <div className="handbook-part">
                            {BetaQuestionnaireService.waiting().map(part => (
                                <p key={part} className="handbook-text"><TextLink onClick={() => BetaQuestionnaireService.open(part)}>{WAITING_NAMES[part]}</TextLink></p>
                            ))}
                        </div>
                    </section>
                )}

                {HANDBOOK_TEXT[tab] && <HandbookText parts={HANDBOOK_TEXT[tab]!} label={TAB_LABELS[tab]} />}

                {tab === "review" && organisationFunnel && (
                    <WorkbookTools>
                        <ResponsibilityFilter
                            off={organisationsOff}
                            options={[...new Set(reviews.map(section => section.name))]}
                            label="Choose which Organisations show"
                            allOption
                            onToggle={(option) => setOrganisationsOff(current => toggled(current, option))}
                        />
                    </WorkbookTools>
                )}

                {tab === "review" && reviews.length > 0 && reviewsShown.length === 0 && <p className="glossary-empty">No Organisations to show: the funnel leaves them all out.</p>}

                {tab === "review" && reviewsShown.map(section => (
                    <OrganizationReview
                        key={section.id}
                        name={section.name}
                        items={section.items}
                        current={!landing}
                        named={landing}
                        onGo={(place) => goToReviewPlace(navigate, section.id, place)}
                    />
                ))}

                {tab === "glossary" && (
                    <GlossaryList
                        key={location.key}
                        organizationIds={glossaryOrganisations}
                        target={target}
                        onCitation={(id) => {
                            // (The References are the Handbook's: from an Organisation's Workbook a citation opens them there, Back returning here.)
                            if (!landing) {
                                navigate("/workbook", { state: { tab: "references", total: true, term: id, from: { pathname: location.pathname, state: location.state } } });
                                return;
                            }
                            setTab("references");
                            setLettersOff(new Set());
                            setTarget(id);
                        }}
                    />
                )}

                {tab === "references" && (
                    <section className="glossary-section" aria-label="References">

                        <WorkbookTools>
                            <ResponsibilityFilter
                                off={lettersOff}
                                options={ranges.map(range => range.label)}
                                label="Choose which letter ranges show"
                                allOption
                                onToggle={(option) => setLettersOff(current => toggled(current, option))}
                            />
                        </WorkbookTools>

                        {referencesShown.length === 0 && <p className="glossary-empty">No references to show: the funnel leaves them all out.</p>}

                        <ol className="references-list">
                            {referencesShown.map(({ id, source }) => (
                                <li key={id} id={"reference-" + id} className={"references-entry" + (target === id ? " glossary-entry-target" : "")}>
                                    <HarvardReference source={source} />
                                </li>
                            ))}
                        </ol>
                    </section>
                )}

                {tab === "documents" && organizationId && <BusinessDocumentsView organizationId={organizationId} />}
                {tab === "financial-documents" && organizationId && <BusinessDocumentsView key={state.document ?? "financial"} organizationId={organizationId} group="financial" start={state.document} />}

                </div>
                </div>

                </CardShell>

                </FilterInline.Provider>
                </WorkbookToolsSlot.Provider>

            </main>

            <CarouselArrows target={panel} step={step} hue={WORKBOOK_HUE} side="left" />

            <AppFooter onBack={back} />

        </div>

    );

}

/**
 * The Glossary's and the Review's old addresses (`/glossary`, `/review`): the Workbook on that tab, with what they were opened with
 * (a term, the References, the total review, where to go back to).
 */
export function WorkbookRedirect({ tab }: { tab: "glossary" | "review" | "documents" }) {
    const location = useLocation();
    const state = (location.state as WorkbookState | null) ?? {};
    return <Navigate to="/workbook" replace state={{ ...state, tab: state.tab ?? tab }} />;
}
