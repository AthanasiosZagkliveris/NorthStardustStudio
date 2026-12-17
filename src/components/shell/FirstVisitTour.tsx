import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { useLocation } from "react-router-dom";

import { FirstVisitBody, FirstVisitTitle } from "./FirstVisitCard.tsx";
import {
    CAPABILITIES_TOUR, INVITATION, ORGANISATIONS_TOUR, OWN_ORGANISATION, stopWords, type CardAsks, type CardSays, type StopWords
} from "../../data/firstVisit.ts";
import { BETA_QUESTIONNAIRE_ON, EDITION } from "../../data/edition.ts";
import { isTouch } from "../controls/touch.ts";
import { FIRST_VISIT_NEXT_EVENT, FIRST_VISIT_REPLAY_EVENT, WelcomeService } from "../../services/WelcomeService.ts";
import { TermsService } from "../../services/TermsService.ts";
import { BETA_CHANGED_EVENT, BetaQuestionnaireService } from "../../services/BetaQuestionnaireService.ts";
import { OrganizationService } from "../../services/OrganizationService.ts";
import { isExampleOrganization } from "../../services/ExampleOrganizations.ts";
import { aimCard, type Box, type CardSide } from "./tourPointer.ts";

/*
    THE FIRST VISIT'S INVITATION AND ITS TWO TOURS (Interface 11, sections 2 to 5 and 8). One shared tour: each stop highlights a real part of the screen inside the
    focus halo, the rest under the dialogs' shade, with its card beside it; the founder moves on by using the highlighted part, and nothing else answers. The
    card and the shade go the moment the part is pressed (a box being typed in keeps its card), and the next stop shows once what it opened is done. Escape closes
    what is open, as everywhere, and ends the tour when nothing is; it never goes Back. Each tour shows once on the device (WelcomeService); the Handbook's
    "Show the tour again" plays both again (FIRST_VISIT_REPLAY_EVENT).
*/

type Tour = "organisations" | "capabilities";

interface Memo {
    [flag: string]: unknown;
}

interface Stop {
    key: string;
    words: StopWords;
    /** The part to highlight now (null: nothing to show, while what it opened is in use). */
    target: (memo: Memo) => Element | null;
    /** More parts highlighted with it (the examples' rows, Saved). */
    extra?: (memo: Memo) => Element[];
    /** Whether the founder has done what moves the tour on. */
    done: (memo: Memo, path: string) => boolean;
    /** Noted when the stop begins (the number of Organisations, the theme). */
    begin?: (memo: Memo) => void;
    /** Noted on every tick (what was seen open). */
    watch?: (memo: Memo, path: string) => void;
}

/** The first element a selector finds that is drawn on screen. */
function shown(selector: string): HTMLElement | null {
    for (const element of document.querySelectorAll<HTMLElement>(selector)) {
        const box = element.getBoundingClientRect();
        if (box.width > 0 && box.height > 0) {
            return element;
        }
    }
    return null;
}

const MENU_BUTTON = "header button[aria-label=\"Menu\"]";
const menuOpen = () => !!document.querySelector("[role=menu]");
const menuItem = (name: string) => shown("[role=menu] [aria-label=\"" + name + "\"], [role=menu] [aria-label^=\"" + name + " \"]");
/** A Menu option, or the Menu itself while it is closed. */
const throughMenu = (name: string) => menuItem(name) ?? (menuOpen() ? null : shown(MENU_BUTTON));
// (A side panel is open while it is drawn, read by the panel itself: on a phone its head shows the Back arrow, not the closing arrow, so the Notes stop
// waited for a "Close notes" arrow that is never drawn there; owner's phone, 2026-12-06.)
const calendarOpen = () => !!shown(".org-calendar-panel-open");
const notesOpen = () => !!shown(".notepad-panel");
/** The "i" beside FOUNDATION (what it covers). */
const FOUNDATION_INFO = "button[aria-label=\"What Foundation covers: what this means\"]";
const searchOpen = () => !!document.querySelector(".search-dialog");

/** A panel seen open, then closed. */
function openedThenClosed(memo: Memo, key: string, open: boolean): boolean {
    if (open) {
        memo[key] = true;
    }
    return memo[key] === true && !open;
}

/** The Organisations' rows, the founder's own and the examples. */
const rows = () => [...document.querySelectorAll<HTMLElement>(".organization-row")];
const rowName = (row: Element) => row.querySelector<HTMLInputElement>(".organization-name-input")?.value ?? "";
const exampleRows = () => rows().filter(row => isExampleOrganization(undefined, rowName(row)));
const ownRows = () => rows().filter(row => !isExampleOrganization(undefined, rowName(row)));

/** A box left after it was used. */
function boxLeft(memo: Memo, box: Element | null): boolean {
    if (box && document.activeElement === box) {
        memo.focused = true;
    }
    return memo.focused === true && document.activeElement !== box;
}

const ORGANISATIONS: Stop[] = [
    { key: "menu", words: ORGANISATIONS_TOUR.menu, target: () => shown(MENU_BUTTON), done: () => menuOpen() },
    {
        key: "calendar", words: ORGANISATIONS_TOUR.calendar,
        target: () => calendarOpen() ? null : throughMenu("Calendar"),
        done: memo => openedThenClosed(memo, "calendar", calendarOpen())
    },
    {
        key: "appearance", words: ORGANISATIONS_TOUR.appearance,
        // (Appearance with its reading modes, which open under it in the Menu's own card: one part.)
        target: () => menuItem("Appearance")?.closest(".tools-menu-appearance") ?? throughMenu("Appearance"),
        done: memo => memo.pressed === "Light" || memo.pressed === "Sepia" || memo.pressed === "Dark" || memo.pressed === "Auto"
    },
    {
        key: "handbook", words: ORGANISATIONS_TOUR.handbook,
        target: () => window.location.pathname === "/" ? shown("header button[aria-label^=\"Handbook\"]") : null,
        watch: (memo, path) => { if (path === "/workbook") memo.handbook = true; },
        done: (memo, path) => memo.handbook === true && path === "/"
    },
    { key: "name", words: ORGANISATIONS_TOUR.name, target: () => shown(".your-name-input"), done: memo => boxLeft(memo, document.querySelector(".your-name-input")) },
    { key: "organisation", words: ORGANISATIONS_TOUR.organisation, target: () => ownRows()[0]?.querySelector(".organization-name-input") ?? null, done: memo => boxLeft(memo, ownRows()[0]?.querySelector(".organization-name-input") ?? null) },
    {
        key: "add", words: ORGANISATIONS_TOUR.add,
        begin: memo => { memo.count = rows().length; },
        target: () => shown("button[aria-label=\"Add Organisation\"]"),
        done: memo => rows().length > (memo.count as number)
    },
    {
        key: "remove", words: ORGANISATIONS_TOUR.remove,
        begin: memo => { memo.count = rows().length; },
        target: () => document.querySelector(".confirmation-overlay") ? null : ownRows().slice(-1)[0]?.querySelector(".organization-cell-remove") ?? null,
        done: memo => rows().length < (memo.count as number)
    },
    {
        key: "examples", words: ORGANISATIONS_TOUR.examples,
        target: () => exampleRows().find(row => /Lumen/.test(rowName(row)))?.querySelector(".organization-open") ?? null,
        extra: () => exampleRows(),
        done: (_memo, path) => path === "/assistant"
    }
];

/** The Capabilities tour, in an example or the founder's own Organisation (`own`), in this edition. */
function capabilities(own: boolean): Stop[] {
    const workbook: StopWords = own && BETA_QUESTIONNAIRE_ON
        ? { ...CAPABILITIES_TOUR.workbook, says: [...CAPABILITIES_TOUR.workbook.says, OWN_ORGANISATION.workbookBeta] }
        : CAPABILITIES_TOUR.workbook;
    const stops: Stop[] = [
        { key: "menu", words: CAPABILITIES_TOUR.menu, target: () => shown(MENU_BUTTON), done: () => menuOpen() },
        {
            key: "search", words: CAPABILITIES_TOUR.search,
            target: () => searchOpen() ? null : throughMenu("Search"),
            done: memo => openedThenClosed(memo, "search", searchOpen())
        },
        {
            key: "notes", words: CAPABILITIES_TOUR.notes,
            target: () => notesOpen() ? null : throughMenu("Notes"),
            done: memo => openedThenClosed(memo, "notes", notesOpen())
        },
        {
            key: "calendar", words: CAPABILITIES_TOUR.calendar,
            target: () => calendarOpen() ? null : throughMenu("Calendar"),
            done: memo => openedThenClosed(memo, "calendar", calendarOpen())
        },
        {
            key: "workbook", words: workbook,
            target: () => window.location.pathname === "/assistant" ? shown("header button[aria-label^=\"Workbook\"]") : null,
            watch: (memo, path) => { if (path === "/workbook") memo.workbook = true; },
            done: (memo, path) => memo.workbook === true && path === "/assistant"
        },
        // (In the Foundation edition an Organisation opens straight on its Foundation page: this stop is left out, 7 stops.)
        ...(EDITION === "foundation" ? [] : [{
            key: "capabilities", words: CAPABILITIES_TOUR.capabilities,
            target: () => shown("[aria-label^=\"Foundation\"]"),
            done: () => !!shown(FOUNDATION_INFO)
        } as Stop]),
        {
            key: "help", words: CAPABILITIES_TOUR.help,
            target: () => shown(FOUNDATION_INFO),
            done: memo => openedThenClosed(memo, "help", !!shown(FOUNDATION_INFO + "[aria-expanded=\"true\"]"))
        },
        {
            key: "systems", words: own ? OWN_ORGANISATION.systems : CAPABILITIES_TOUR.systems,
            target: () => window.location.pathname === "/assistant"
                ? [...document.querySelectorAll<HTMLElement>("button, a, [role=button]")].find(element => /Identity System/.test(element.getAttribute("aria-label") ?? "")) ?? null
                : null,
            extra: () => [shown(".save-status-text")].filter((element): element is HTMLElement => !!element),
            // (A System opens on its own page: the tour ends as the founder leaves the Organisation's page for it.)
            done: (_memo, path) => path !== "/assistant"
        }
    ];
    return stops;
}

/** A phone: the cards take the width, under or over the part; its words say Tap. */
const isPhone = () => window.matchMedia("(max-width: 600px)").matches;

const boxOf = (element: Element): Box => {
    const r = element.getBoundingClientRect();
    return { x: r.left, y: r.top, w: r.width, h: r.height };
};

const union = (boxes: Box[]): Box => {
    const x = Math.min(...boxes.map(b => b.x)), y = Math.min(...boxes.map(b => b.y));
    return { x, y, w: Math.max(...boxes.map(b => b.x + b.w)) - x, h: Math.max(...boxes.map(b => b.y + b.h)) - y };
};

/** Where the card stands (Interface 11, section 8): beside the part on the first side with room that covers no other control; under it in the header; to the left of an open Menu; under or over it on a phone. */
function place(part: Box, card: { w: number; h: number }, menu: Box | null, phone: boolean) {
    const W = window.innerWidth, H = window.innerHeight;
    const headerBottom = document.querySelector("header")?.getBoundingClientRect().bottom ?? 0;
    const top0 = Math.max(16, headerBottom + 12);
    const gap = 12;
    const clampX = (x: number) => Math.max(16, Math.min(W - card.w - 16, x));
    const clampY = (y: number) => Math.max(top0, Math.min(H - card.h - 16, y));
    if (phone) {
        const around = menu ? union([part, menu]) : part;
        const below = around.y + around.h + gap + 8 + card.h <= H - 16;
        return { side: below ? "below" : "above", left: clampX(part.x + part.w / 2 - card.w / 2), top: below ? around.y + around.h + gap + 8 : around.y - gap - 8 - card.h };
    }
    if (menu) {
        return { side: "left", left: menu.x - gap - card.w, top: clampY(part.y + part.h / 2 - card.h / 2) };
    }
    if (part.y + part.h < headerBottom + 8) {
        return { side: "below", left: clampX(part.x + part.w / 2 - card.w + 24), top: part.y + part.h + gap };
    }
    // (The card's own words never count: it is about to move.)
    const others = [...document.querySelectorAll("button, input, textarea, a, h1, h2, h3, [role=menuitem]")]
        .filter(element => !element.closest(".first-visit-tour-card"))
        .map(boxOf).filter(b => b.w > 0 && b.h > 0 && !(b.x >= part.x - 1 && b.x + b.w <= part.x + part.w + 1 && b.y >= part.y - 1 && b.y + b.h <= part.y + part.h + 1));
    const at = (side: string) => side === "right" ? { left: part.x + part.w + gap, top: clampY(part.y + part.h / 2 - card.h / 2) }
        : side === "left" ? { left: part.x - gap - card.w, top: clampY(part.y + part.h / 2 - card.h / 2) }
            : side === "below" ? { left: clampX(part.x + part.w / 2 - card.w / 2), top: part.y + part.h + gap }
                : { left: clampX(part.x + part.w / 2 - card.w / 2), top: part.y - gap - card.h };
    const fits = (side: string) => { const p = at(side); return p.left >= 16 && p.left + card.w <= W - 16 && p.top >= top0 && p.top + card.h <= H - 16; };
    const clear = (side: string) => { const p = at(side); return !others.some(b => b.x < p.left + card.w && b.x + b.w > p.left && b.y < p.top + card.h && b.y + b.h > p.top); };
    const sides = ["right", "left", "below", "above"];
    const side = sides.find(s => fits(s) && clear(s)) ?? sides.find(fits) ?? "below";
    return { side, ...at(side) };
}

interface Layout {
    holes: Box[];
    card: { left: number; top: number; side: CardSide; arrow: number; onTitle: boolean } | null;
}

/** The invitation (Interface 11, section 3): a message with no buttons; a click or a tap anywhere begins. */
function Invitation({ onBegin }: { onBegin: () => void }) {
    const words = stopWords(INVITATION, isTouch());
    const dialog = useRef<HTMLDivElement | null>(null);
    useEffect(() => { dialog.current?.focus(); }, []);
    return (
        <div className="confirmation-overlay first-visit-overlay" onClick={onBegin}>
            <div ref={dialog} className="confirmation-dialog first-visit-card first-visit-message" role="dialog" aria-modal="true" aria-labelledby="first-visit-invitation-title" tabIndex={-1}
                onKeyDown={event => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); onBegin(); } }}>
                <FirstVisitTitle id="first-visit-invitation-title">{words.title}</FirstVisitTitle>
                <FirstVisitBody says={words.says} asks={words.asks} />
            </div>
        </div>
    );
}

/**
 * THE FIRST VISIT'S HOST, on every screen: the invitation once the welcome (and, in the Beta, the beginning questionnaire) is done, then the Organisations tour
 * on the Organisations screen, then the Capabilities tour the first time an Organisation opens.
 */
export default function FirstVisitTour() {

    const location = useLocation();
    const path = location.pathname;
    const [, redraw] = useState(0);
    const [invitation, setInvitation] = useState(false);
    const [tour, setTour] = useState<Tour | null>(null);
    const [index, setIndex] = useState(0);
    /** The part last pressed, and when: its card comes back if the part is still there a moment later (a press that opened nothing, or a menu closed again). */
    const [pressed, setPressed] = useState<{ part: Element; at: number } | null>(null);
    const [layout, setLayout] = useState<Layout | null>(null);
    const memo = useRef<Memo>({});
    const cardRef = useRef<HTMLDivElement | null>(null);
    const stops = useRef<Stop[]>([]);

    const end = useCallback((which: Tour) => {
        WelcomeService.markSeen(which === "organisations" ? "organisations-tour" : "capabilities-tour");
        setTour(null);
        setLayout(null);
        setPressed(null);
    }, []);

    const start = useCallback((which: Tour) => {
        const selected = OrganizationService.getSelected();
        const own = which === "capabilities" && !isExampleOrganization(selected ?? undefined, OrganizationService.list().find(entry => entry.id === selected)?.name);
        stops.current = which === "organisations" ? ORGANISATIONS : capabilities(own);
        memo.current = {};
        stops.current[0].begin?.(memo.current);
        setTour(which);
        setIndex(0);
        setPressed(null);
    }, []);

    // WHAT COMES NEXT: on each screen, when nothing else is open.
    useEffect(() => {
        const decide = () => {
            if (tour || invitation || document.querySelector(".confirmation-overlay")) {
                return;
            }
            if (TermsService.mustAsk()) {
                return;
            }
            // (In the Beta the beginning questionnaire comes first: due at the welcome's Continue, it waits only while it is open.)
            if (BETA_QUESTIONNAIRE_ON && BetaQuestionnaireService.read().due.includes("beginning") && document.querySelector(".beta-popup")) {
                return;
            }
            if (path === "/" && WelcomeService.mustShow("invitation")) {
                setInvitation(true);
                return;
            }
            if (path === "/" && WelcomeService.mustShow("organisations-tour") && !WelcomeService.mustShow("invitation")) {
                start("organisations");
                return;
            }
            if (path === "/assistant" && WelcomeService.mustShow("capabilities-tour") && !WelcomeService.mustShow("invitation")) {
                start("capabilities");
            }
        };
        const soon = window.setTimeout(decide, 400);
        const again = () => window.setTimeout(decide, 400);
        window.addEventListener(FIRST_VISIT_NEXT_EVENT, again);
        window.addEventListener(BETA_CHANGED_EVENT, again);
        return () => {
            window.clearTimeout(soon);
            window.removeEventListener(FIRST_VISIT_NEXT_EVENT, again);
            window.removeEventListener(BETA_CHANGED_EVENT, again);
        };
    }, [path, tour, invitation, start]);

    // SHOW THE TOUR AGAIN (the Handbook): both tours, from the Organisations screen.
    useEffect(() => {
        const replay = () => {
            WelcomeService.forget("organisations-tour");
            WelcomeService.forget("capabilities-tour");
            redraw(count => count + 1);
        };
        window.addEventListener(FIRST_VISIT_REPLAY_EVENT, replay);
        return () => window.removeEventListener(FIRST_VISIT_REPLAY_EVENT, replay);
    }, []);

    // THE TICK: where the part is, whether it is done.
    useEffect(() => {
        if (!tour) {
            return;
        }
        const tick = () => {
            const stop = stops.current[index];
            if (!stop) {
                end(tour);
                return;
            }
            stop.watch?.(memo.current, window.location.pathname);
            if (stop.done(memo.current, window.location.pathname)) {
                const next = index + 1;
                if (next >= stops.current.length) {
                    end(tour);
                    return;
                }
                memo.current = {};
                stops.current[next].begin?.(memo.current);
                setPressed(null);
                setIndex(next);
                return;
            }
            const target = stop.target(memo.current);
            // (A stop whose part is missing for a while is skipped: Interface 11, section 9, tests.)
            if (!target && !pressed) {
                memo.current.missing = (memo.current.missing as number ?? 0) + 1;
                if ((memo.current.missing as number) > 20) {
                    memo.current = {};
                    const next = index + 1;
                    if (next >= stops.current.length) {
                        end(tour);
                    } else {
                        stops.current[next].begin?.(memo.current);
                        setIndex(next);
                    }
                    return;
                }
            } else if (target) {
                memo.current.missing = 0;
            }
            const showing = target && (!pressed || pressed.part !== target || Date.now() - pressed.at > 1200 || target.matches("input, textarea"));
            if (!showing) {
                setLayout(previous => previous === null ? previous : null);
                return;
            }
            const holes = [target, ...(stop.extra?.(memo.current) ?? [])].map(boxOf).map(b => ({ x: b.x - 4, y: b.y - 4, w: b.w + 8, h: b.h + 8 }));
            // (On a laptop the card stands beside the part itself -- the whole row a part sits in, for an Organisation's name or its x -- and the parts shown with it
            // are only lit; on a phone it goes under or over all of them, so none is covered.)
            const phone = isPhone();
            const row = target.closest(".organization-row");
            const part = union([...(phone ? holes : [holes[0]]), ...(row ? [boxOf(row)] : [])]);
            const cardBox = cardRef.current?.getBoundingClientRect();
            const size = { w: cardBox?.width ?? (phone ? window.innerWidth - 32 : 320), h: cardBox?.height ?? 160 };
            const menuElement = target.closest("[role=menu]");
            const spot = place(part, size, menuElement ? boxOf(menuElement) : null, phone);
            // (The arrow at the part's centre, on its title band or its ground: tourPointer.ts.)
            const band = cardRef.current?.querySelector<HTMLElement>(".first-visit-title-band")?.offsetHeight ?? 52;
            // (On a phone the card goes under or over every lit part, its arrow at the highlighted one.)
            const aimed = aimCard(spot.side as CardSide, phone ? holes[0] : part, spot, size, band, { w: window.innerWidth, h: window.innerHeight });
            const next: Layout = { holes, card: { left: aimed.left, top: aimed.top, side: spot.side as CardSide, arrow: aimed.arrow, onTitle: aimed.onTitle } };
            setLayout(previous => JSON.stringify(previous) === JSON.stringify(next) ? previous : next);
        };
        tick();
        const timer = window.setInterval(tick, 150);
        return () => window.clearInterval(timer);
    }, [tour, index, pressed, end]);

    // THE PART SCROLLS INTO VIEW AND TAKES THE FOCUS, as each stop shows.
    const shownTarget = layout?.card ? stops.current[index]?.target(memo.current) : null;
    useLayoutEffect(() => {
        if (shownTarget instanceof HTMLElement && document.activeElement !== shownTarget) {
            shownTarget.scrollIntoView?.({ block: "nearest" });
            shownTarget.focus?.({ preventScroll: true });
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [tour, index, shownTarget]);

    // ONLY THE HIGHLIGHTED PART ANSWERS; Escape closes what is open, and ends the tour when nothing is.
    useEffect(() => {
        if (!tour) {
            return;
        }
        const inside = (node: EventTarget | null) => {
            const stop = stops.current[index];
            const target = stop?.target(memo.current);
            const parts = [target, ...(stop?.extra?.(memo.current) ?? [])].filter((element): element is Element => !!element);
            return node instanceof Node && (parts.some(part => part.contains(node)) || !!cardRef.current?.contains(node));
        };
        const guard = (event: Event) => {
            // (A press is noted by its name: the reading mode chosen.)
            const named = event.target instanceof Element ? event.target.closest("[aria-label]")?.getAttribute("aria-label") : null;
            if (event.type === "click" && named) {
                memo.current.pressed = named;
            }
            if (!layout?.card) {
                return;
            }
            if (inside(event.target)) {
                if (event.type === "pointerdown" || (event.type === "keydown")) {
                    const target = stops.current[index]?.target(memo.current);
                    if (target && !target.matches("input, textarea")) {
                        setPressed({ part: target, at: Date.now() });
                        setLayout(null);
                    }
                }
                return;
            }
            event.preventDefault();
            event.stopPropagation();
        };
        const keys = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                const open = document.querySelector("[role=menu], .confirmation-overlay, .search-dialog") || calendarOpen() || notesOpen() || !layout?.card;
                if (!open) {
                    event.preventDefault();
                    event.stopImmediatePropagation();
                    end(tour);
                }
                return;
            }
            if ((event.key === "Enter" || event.key === " ") && layout?.card && inside(event.target)) {
                guard(event);
            }
        };
        const events = ["pointerdown", "mousedown", "click", "touchstart"];
        events.forEach(type => window.addEventListener(type, guard, true));
        window.addEventListener("keydown", keys, true);
        return () => {
            events.forEach(type => window.removeEventListener(type, guard, true));
            window.removeEventListener("keydown", keys, true);
        };
    }, [tour, index, layout, end]);

    // THE TOOLTIPS STAY HIDDEN WHILE A CARD SHOWS (Interface 11, section 8).
    useEffect(() => {
        document.documentElement.classList.toggle("first-visit-tour-on", !!layout?.card);
        return () => document.documentElement.classList.remove("first-visit-tour-on");
    }, [layout]);

    const beginTour = () => {
        WelcomeService.markSeen("invitation");
        setInvitation(false);
        if (WelcomeService.mustShow("organisations-tour")) {
            start("organisations");
        }
    };

    if (invitation) {
        return <Invitation onBegin={beginTour} />;
    }

    if (!tour || !layout?.card) {
        return null;
    }

    const stop = stops.current[index];
    const words = stopWords(stop.words, isTouch());
    const total = stops.current.length;
    const card = layout.card;
    const arrowStyle: CSSProperties = card.side === "left" ? { right: -6, top: card.arrow } : card.side === "right" ? { left: -6, top: card.arrow } : card.side === "below" ? { top: -6, left: card.arrow } : { bottom: -6, left: card.arrow };

    return createPortal(
        <>
            <svg className="first-visit-shade" aria-hidden="true">
                <defs>
                    <mask id="first-visit-shade-mask">
                        <rect width="100%" height="100%" fill="white" />
                        {layout.holes.map((hole, at) => <rect key={at} x={hole.x} y={hole.y} width={hole.w} height={hole.h} rx="10" fill="black" />)}
                    </mask>
                </defs>
                <rect className="first-visit-shade-ground" width="100%" height="100%" mask="url(#first-visit-shade-mask)" />
                {layout.holes.map((hole, at) => <rect key={at} className="first-visit-halo" x={hole.x} y={hole.y} width={hole.w} height={hole.h} rx="10" />)}
            </svg>
            <div ref={cardRef} className={"first-visit-card first-visit-tour-card first-visit-tour-card-" + card.side} role="dialog" aria-labelledby="first-visit-stop-title" aria-live="polite"
                style={{ left: card.left, top: card.top }}>
                <FirstVisitTitle id="first-visit-stop-title">{words.title}</FirstVisitTitle>
                <FirstVisitBody says={words.says as CardSays} asks={words.asks as CardAsks}>
                    <p className="first-visit-count">{(index + 1) + " of " + total}</p>
                </FirstVisitBody>
                <span className={"first-visit-arrow" + (card.onTitle ? " first-visit-arrow-on-title" : "")} style={arrowStyle} aria-hidden="true" />
            </div>
        </>,
        document.body
    );
}
