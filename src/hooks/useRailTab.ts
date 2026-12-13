import { useEffect } from "react";
import { chapterEdge, opaque, shownFrame } from "./shownFrame.ts";
import { railsInBand } from "./useVerticalLayout.ts";

/**
 * THE PAGE TAB (docs/08-design/02-layout-rules.md, the tile and card pattern folded in on 2026-11-21, "Rails as a page tab"): the Pages rail and the Sections rail stand in a tab attached to the side of the
 * page's frame, in the frame's own colours -- its ground, its edge, its heading ink -- so the bullets and their names read as part of the page they belong to.
 *
 * The rails stand outside the page's cards, so they cannot inherit a card's colours: this reads them from the first frame (for the left tab) and the last frame (for
 * the right one) of the page as drawn, and sets them on the root: --rail-left-bg / -edge / -ink, --rail-right-bg / -edge / -ink. A page without a frame sets none, and
 * its rails stay as they were, without a tab.
 *
 * A page with no frame of its own (the Workbook) passes its tab's colours (`colours`, written as tokens, so they follow the reading mode).
 */
// (And a Capability's frame of its Systems: owner, 2026-11-23 17:28 UTC+2, "so the rail system to have a proper design".)
const FRAME = ".conversation-card :is(.business-foundation-card, .capability-systems-frame):not(.section-tile-dialog)";
const HEAD = ".answer-column-label, .tiles-frame-head .field-group-title, .business-foundation-subhead, .field-group-title";

const NAMES = ["bg", "edge", "ink"] as const;

function colourOf(frame: Element): { bg: string; edge: string; ink: string } | null {
    const style = getComputedStyle(frame);
    if (!opaque(style.backgroundColor)) {
        return null;
    }
    const head = frame.querySelector(HEAD);
    return {
        bg: style.backgroundColor,
        // (Where the page's tab stands beside the chapter, holding the page arrows as a dialog's tab does: the chapter's edge, as a dialog's tab has its
        // dialog's (chapterEdge). In the footer's band, and for a frame with no hue, the frame's own edge, or its ink.)
        edge: (!railsInBand() && chapterEdge(frame)) || (opaque(style.borderTopColor) ? style.borderTopColor : style.color),
        ink: head ? getComputedStyle(head).color : style.color
    };
}

type RailTabColours = { bg: string; edge: string; ink: string };

export default function useRailTab(colours?: RailTabColours) {

    useEffect(() => {

        const root = document.documentElement;
        let frame = 0;

        function set(side: "left" | "right", tab: RailTabColours | null) {
            NAMES.forEach(name => {
                if (tab) {
                    root.style.setProperty("--rail-" + side + "-" + name, tab[name]);
                } else {
                    root.style.removeProperty("--rail-" + side + "-" + name);
                }
            });
        }

        function read() {
            frame = 0;
            if (colours) {
                set("left", colours);
                set("right", colours);
                return;
            }
            const frames = [...new Set([...document.querySelectorAll(FRAME)].filter(candidate => candidate.getBoundingClientRect().width > 300).map(shownFrame))];
            set("left", frames.length > 0 ? colourOf(frames[0]) : null);
            set("right", frames.length > 0 ? colourOf(frames[frames.length - 1]) : null);
            // EVERY RAIL STARTS 12px UNDER ITS FRAME'S TOP (layout rules section 10, "One rail for every layer"; owner, 2026-11-19 12:52 UTC+2: "Why the rails
            // (chapter/page and dialogue card) have different Top gaps", 13:04: "Fix it in the root"): the page's rails take the top of the frame they are attached
            // to, as the page rests (its scroll taken back), as a dialog's or a card's tab takes its layer's; --rail-frame-top, read by bullet-rail.css.
            if (frames.length > 0) {
                // (A Segment's group stands in its Segment's chapter, under the chapter's name: the tab takes the chapter's top, as on every page -- owner, 2026-11-23
                // 21:49 UTC+2, "Check the page tags should stay always in place".)
                const frame = frames[0].closest<HTMLElement>(".segment-chapter") ?? frames[0];
                let scrolled = window.scrollY;
                // (The window's scroll once: the document element's own scrollTop is the same scroll, and counting it too put the rail that far down once the page's
                // stacked chapters (below 1200px) had been scrolled -- 2026-11-20, a rail 680px under its frame at 768.)
                for (let node = frame.parentElement; node && node !== document.documentElement; node = node.parentElement) {
                    scrolled += node.scrollTop;
                }
                root.style.setProperty("--rail-frame-top", Math.round(frame.getBoundingClientRect().top + scrolled + 12) + "px");
            } else {
                root.style.removeProperty("--rail-frame-top");
            }
        }

        function later() {
            if (frame === 0) {
                frame = window.requestAnimationFrame(read);
            }
        }

        // (The page title settles after the page is drawn -- it steps its type down to stand on one line (InterviewHeader) --, so the frame's top moves: measured
        // again when the title's box changes.)
        const heading = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(later);
        const header = document.querySelector(".interview-header");
        if (header) {
            heading?.observe(header);
        }
        window.addEventListener("tiles-fit", later);
        const observer = new MutationObserver(later);
        observer.observe(document.body, { childList: true, subtree: true });
        window.addEventListener("resize", later);
        const theme = new MutationObserver(later);
        theme.observe(root, { attributes: true, attributeFilter: ["data-theme", "class"] });
        later();

        return () => {
            observer.disconnect();
            theme.disconnect();
            heading?.disconnect();
            window.removeEventListener("tiles-fit", later);
            window.removeEventListener("resize", later);
            if (frame !== 0) {
                window.cancelAnimationFrame(frame);
            }
            set("left", null);
            set("right", null);
            root.style.removeProperty("--rail-frame-top");
        };

    }, [colours]);

}
