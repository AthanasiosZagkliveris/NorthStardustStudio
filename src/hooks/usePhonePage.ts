import { useEffect } from "react";
import { PHONE_QUERY, ROW_OF_FOUR_QUERY } from "./useVerticalLayout.ts";

/** A phone, upright (600px and under) or turned to landscape (under 480px tall): the windows whose pages draw no chapter frames (layout rules, section 23). */
const ANY_PHONE_QUERY = PHONE_QUERY + ", " + ROW_OF_FOUR_QUERY;

/** The chapters of a page: the box that gives a group of master tiles its ground (a chapter's card, a Segment's chapter, a Capability's Systems). */
const CHAPTERS = ".answer-columns.business-capability > .business-foundation-card, .segment-chapter, .capability-systems-frame, .page-group > .business-foundation-card";

/** A colour with nothing to show. */
const clear = (colour: string) => colour === "" || colour === "transparent" || /rgba\([^)]*,\s*0\)$/.test(colour);

/**
 * A PHONE'S PAGE (owner, 2026-11-27 14:09 to 14:14 UTC+2: "On mobile version, should not exist any chapter frame"; "Use the chapter's colour as background colour
 * for each page"; "the user should be able by finger scrolling, to swap pages"): the page's ground is its chapters' colour -- the first chapter's behind the page's
 * title, the last one's under the last chapter to the window's foot (`--phone-ground-top`, `--phone-ground-foot` on the root; 07-floating-cards-and-page-layout.css)
 * -- and a sideways swipe on the page moves to the previous or the next page, as the page arrows do.
 */
export function usePhonePage(): void {
    useEffect(() => {
        if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
            return;
        }
        const root = document.documentElement;
        const query = window.matchMedia(ANY_PHONE_QUERY);

        const paint = () => {
            if (!query.matches) {
                root.style.removeProperty("--phone-ground-top");
                root.style.removeProperty("--phone-ground-foot");
                return;
            }
            // (ONLY THE TILES HAVE COLOURS ON A PHONE'S PAGE (owner, 2026-11-28 19:22 UTC+2, phone round 6, point 6: "Actually on mobile, only the tiles should have
            // colours"): the page's ground stays the app's own -- the chapters' colours are no longer the page's (07-floating-cards-and-page-layout.css); a dialog
            // and a floating card keep theirs (19:23: "Dialogue should keep their colours").)
            root.style.removeProperty("--phone-ground-top");
            root.style.removeProperty("--phone-ground-foot");
            void CHAPTERS;
            void clear;
            // (SIDEWAYS, THE ARROWS AND BACK ON THE TILES' EDGES (owner, 2026-11-28, phone round 5, points 16 and 21): where the first row of master tiles starts
            // and the last ends, from the window's top and foot -- the rail's "▲" and "▼" and Back stand on them (07-floating-cards-and-page-layout.css).)
            const tiles = [...document.querySelectorAll<HTMLElement>(".section-tiles-quad .section-tile, .capability-systems-frame .section-tile")].map(tile => tile.getBoundingClientRect()).filter(box => box.width > 0);
            if (tiles.length > 0) {
                root.style.setProperty("--phone-tiles-top", Math.round(Math.min(...tiles.map(box => box.top)) + window.scrollY) + "px");
                root.style.setProperty("--phone-tiles-foot", Math.round(window.innerHeight - Math.max(...tiles.map(box => box.bottom)) - window.scrollY) + "px");
            }
        };

        // (The chapters come and go with the page, a Segment and a Capability: painted again when the page changes.)
        let frame = 0;
        const later = () => {
            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(paint);
        };
        const watcher = typeof MutationObserver === "undefined" ? null : new MutationObserver(later);
        const main = document.querySelector(".conversation-page") ?? document.body;
        watcher?.observe(main, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "style"] });
        // (And when the reading mode changes: the chapters' colours are the mode's.)
        const modeWatcher = typeof MutationObserver === "undefined" ? null : new MutationObserver(later);
        modeWatcher?.observe(root, { attributes: true, attributeFilter: ["data-theme", "class"] });
        query.addEventListener?.("change", later);
        paint();

        // THE SWIPE: a finger that moves sideways at least 60px, twice as far as it moves up or down, presses the arrow on that side: to the left, the next page; to
        // the right, the previous one. On a layer with its own arrows -- a dialog's, a card's, the Workbook's and the Handbook's tabs -- its arrows, the topmost
        // layer's; on a page, the page's (owner, 2026-11-27 19:09 UTC+2, phone round 3, point 3: "drag a finger left/right/up/down to scroll or change pages,
        // wherever possible"). Up and down the page scrolls as it always does. A swipe that starts in a field, an open list, or anything that scrolls sideways
        // itself (a wide table, the band's dots) or swipes on its own (the Calendar's month, data-swipe-own) is that thing's own.
        // (Only where the finger is on what is wider than its scroller -- a table wider than the document -- not anywhere in a document that holds one.)
        const scrollsSideways = (from: Element | null) => {
            let widest = 0;
            for (let node = from; node && node !== document.body; node = node.parentElement) {
                if (node.scrollWidth > node.clientWidth + 1 && widest > node.clientWidth + 1 && /(auto|scroll)/.test(getComputedStyle(node).overflowX)) {
                    return true;
                }
                widest = Math.max(widest, node.getBoundingClientRect().width);
            }
            return false;
        };
        const shown = (button: HTMLButtonElement) => button.offsetWidth > 0 && !button.disabled && getComputedStyle(button).visibility !== "hidden";
        let start: { x: number; y: number } | null = null;
        const onStart = (event: TouchEvent) => {
            const target = event.target as Element | null;
            const inside = target?.closest?.("input, textarea, select, [contenteditable], .popup-panel, [data-scroll-x], [data-swipe-own]") || scrollsSideways(target);
            start = !query.matches || event.touches.length !== 1 || inside ? null : { x: event.touches[0].clientX, y: event.touches[0].clientY };
        };
        const onEnd = (event: TouchEvent) => {
            if (!start || event.changedTouches.length === 0) {
                return;
            }
            const dx = event.changedTouches[0].clientX - start.x;
            const dy = event.changedTouches[0].clientY - start.y;
            start = null;
            if (Math.abs(dx) < 60 || Math.abs(dx) < 2 * Math.abs(dy)) {
                return;
            }
            const direction = dx < 0 ? "next" : "previous";
            // (A layer's arrows first, the topmost -- the last drawn -- of them; with none, the page's.)
            const layer = [...document.querySelectorAll<HTMLButtonElement>(`.page-arrow.carousel-arrow[data-direction="${direction}"]`)].filter(shown);
            const page = [...document.querySelectorAll<HTMLButtonElement>(`.page-arrow[data-direction="${direction}"]:not(.carousel-arrow)`)].filter(shown);
            const covered = document.querySelector(".section-tile-dialog, .floating-card-host") !== null;
            const arrow = layer.length > 0 ? layer[layer.length - 1] : covered ? undefined : page[0];
            arrow?.click();
        };
        document.addEventListener("touchstart", onStart, { passive: true });
        document.addEventListener("touchend", onEnd, { passive: true });

        // THE SCROLL MARKER (owner, 2026-11-27 19:09 UTC+2, phone round 3, point 12: "Long pages get a scroll position marker on the right side, so the user sees
        // how long the text is and where they are"): a phone draws its own scrollbar only while the finger moves; a page or a layer more than a screen and a fifth
        // long keeps a thin marker at the window's right edge, between the title's rule and the footer's band, as long as the part on screen and where it stands.
        const marker = document.createElement("div");
        marker.className = "phone-scroll-marker";
        marker.setAttribute("aria-hidden", "true");
        const thumb = document.createElement("div");
        thumb.className = "phone-scroll-marker-thumb";
        marker.appendChild(thumb);
        document.body.appendChild(marker);
        let scroller: Element = document.scrollingElement ?? document.documentElement;
        const place = () => {
            const long = query.matches && scroller.isConnected && scroller.scrollHeight > scroller.clientHeight * 1.2;
            marker.hidden = !long;
            if (!long) {
                return;
            }
            const page = scroller === document.scrollingElement;
            const box = page ? { top: 0, bottom: window.innerHeight } : scroller.getBoundingClientRect();
            const rule = document.querySelector(".interview-divider")?.getBoundingClientRect().bottom ?? 0;
            const band = [...document.querySelectorAll(".workspace-footer, .carousel-rail")].map(node => node.getBoundingClientRect()).filter(edge => edge.height > 0).reduce((top, edge) => Math.min(top, edge.top), window.innerHeight);
            const top = Math.max(box.top, rule) + 4;
            const bottom = Math.min(box.bottom, band) - 4;
            const track = Math.max(0, bottom - top);
            const size = Math.max(24, track * scroller.clientHeight / scroller.scrollHeight);
            const travel = scroller.scrollHeight - scroller.clientHeight;
            marker.style.top = top + "px";
            marker.style.height = track + "px";
            thumb.style.height = size + "px";
            thumb.style.transform = `translateY(${travel > 0 ? (track - size) * scroller.scrollTop / travel : 0}px)`;
        };
        // (The marker follows what last scrolled: the page, or a layer's own body -- the Handbook's, a dialog's.)
        const onScroll = (event: Event) => {
            // (A DROP-DOWN CLOSES WHEN ITS TITLE SCROLLS UNDER THE PAGE'S TITLE (owner, 2026-11-28, phone round 5, point 8): a chapter's or a Segment's open
            // drop-down stood over the page's title once its own title had gone under it; its arrow is pressed again, as a press elsewhere closes it.)
            if (query.matches) {
                const rule = document.querySelector(".interview-divider")?.getBoundingClientRect().bottom ?? 0;
                // (A drop-down only -- an arrow that names the window it opens (aria-controls: the Segments' list, a menu's head) --, never a list that unfolds in
                // place: a journey stage's channels folded back under the finger (owner, 2026-12-03 11:02 UTC+2: "If I maximise the journey, and scroll down, then
                // the journey folds back!").)
                document.querySelectorAll<HTMLButtonElement>(".label-arrow[aria-expanded=\"true\"][aria-controls]").forEach(arrow => {
                    if (!arrow.closest(".interview-header") && arrow.getBoundingClientRect().bottom < rule) {
                        arrow.click();
                    }
                });
            }
            // (Only what scrolls in the topmost layer, or on the page when no layer is open, and only a box at least 200px tall: a tile's own short list, or the
            // dialog under a floated card, scrolling under the finger does not take the marker.)
            const target = event.target;
            const layer = [...document.querySelectorAll<HTMLElement>(".floating-card-host, .section-tile-overlay")].filter(node => node.getClientRects().length > 0).pop();
            if (target instanceof Element && target.scrollHeight > target.clientHeight + 1 && target.clientHeight > 200 && (layer ? layer.contains(target) : target.closest(".floating-card-host, .section-tile-overlay") === null)) {
                scroller = target;
            } else if (!layer) {
                scroller = document.scrollingElement ?? document.documentElement;
            }
            watchSize();
            place();
        };
        const replace = () => {
            if (!scroller.isConnected || scroller.getBoundingClientRect().height === 0) {
                scroller = document.scrollingElement ?? document.documentElement;
            }
            // (The topmost layer's own scroller -- a dialog's body, a floated card's, or the layer itself: its tallest box that scrolls --, so a long layer
            // shows the marker as it opens and one that fits hides it, whatever scrolled under it before (Research 20, the row phone-layer-scroll-marker).)
            const layer = [...document.querySelectorAll<HTMLElement>(".floating-card-host, .section-tile-overlay")].filter(node => node.getClientRects().length > 0).pop();
            // (With none open, a page that keeps its text in a body of its own -- the Workbook's -- takes the marker from that body.)
            const tallest = (nodes: HTMLElement[]) => nodes.filter(node => node.clientHeight > 200 && node.scrollHeight > node.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(node).overflowY)).sort((a, b) => b.clientHeight - a.clientHeight)[0];
            if (layer) {
                scroller = tallest([layer, ...layer.querySelectorAll<HTMLElement>("*")]) ?? layer;
            } else if (scroller === (document.scrollingElement ?? document.documentElement)) {
                scroller = tallest([...document.querySelectorAll<HTMLElement>(".section-tile-dialog-body")]) ?? scroller;
            }
            watchSize();
            place();
        };
        // (A layer whose words or tiles grow after it opens -- a font arriving, a tile list fitting itself -- changes its height with no node added: the
        // marker is placed again when the scroller or what it holds changes size, so it never keeps the length of a moment before.)
        let sized: Element | null = null;
        const sizeWatcher = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(() => place());
        const watchSize = () => {
            if (!sizeWatcher || sized === scroller) {
                return;
            }
            sizeWatcher.disconnect();
            sized = scroller;
            sizeWatcher.observe(scroller);
            [...scroller.children].forEach(child => sizeWatcher.observe(child));
        };
        let markerFrame = 0;
        const markerWatcher = typeof MutationObserver === "undefined" ? null : new MutationObserver(() => {
            cancelAnimationFrame(markerFrame);
            markerFrame = requestAnimationFrame(replace);
        });
        markerWatcher?.observe(document.body, { childList: true, subtree: true });
        document.addEventListener("scroll", onScroll, { passive: true, capture: true });
        window.addEventListener("resize", replace);
        replace();

        return () => {
            markerWatcher?.disconnect();
            sizeWatcher?.disconnect();
            cancelAnimationFrame(markerFrame);
            document.removeEventListener("scroll", onScroll, { capture: true });
            window.removeEventListener("resize", replace);
            marker.remove();
            cancelAnimationFrame(frame);
            watcher?.disconnect();
            modeWatcher?.disconnect();
            query.removeEventListener?.("change", later);
            document.removeEventListener("touchstart", onStart);
            document.removeEventListener("touchend", onEnd);
            root.style.removeProperty("--phone-ground-top");
            root.style.removeProperty("--phone-ground-foot");
            root.style.removeProperty("--phone-tiles-top");
            root.style.removeProperty("--phone-tiles-foot");
        };
    }, []);
}
