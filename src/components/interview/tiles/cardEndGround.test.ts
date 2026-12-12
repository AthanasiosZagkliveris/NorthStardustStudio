import { afterEach, describe, expect, it, vi } from "vitest";
import { paintCardEnd } from "./cardEndGround";

/**
 * A COLUMN'S DIVIDER ON A SCREEN AT 150% (owner, 2026-12-12 22:14 UTC+2, the Value Proposition's needs: the line stopped at the longer list's end on his
 * laptop only). Chrome reports a 1px border there as the one screen pixel it draws, 0.666667px; the card must still find the divider and draw its line.
 */
type Box = { top: number; bottom: number; left: number; right: number };

function place(node: HTMLElement, box: Box): void {
    node.getBoundingClientRect = () => ({ ...box, x: box.left, y: box.top, width: box.right - box.left, height: box.bottom - box.top, toJSON: () => box });
    node.getClientRects = () => [node.getBoundingClientRect()] as unknown as DOMRectList;
}

function build(width: string) {
    const card = document.createElement("div");
    card.className = "section-tile-dialog";
    const grid = document.createElement("div");
    const left = document.createElement("div");
    const right = document.createElement("div");
    left.className = right.className = "legal-entity-field";
    const leftBand = document.createElement("div");
    const rightBand = document.createElement("div");
    leftBand.className = rightBand.className = "legal-entity-org-section";
    left.append(leftBand);
    right.append(rightBand);
    grid.append(left, right);
    card.append(grid);
    document.body.append(card);
    place(card, { top: 0, bottom: 800, left: 0, right: 640 });
    place(grid, { top: 300, bottom: 600, left: 0, right: 640 });
    place(left, { top: 300, bottom: 600, left: 0, right: 320 });
    place(leftBand, { top: 300, bottom: 600, left: 0, right: 320 });
    place(right, { top: 300, bottom: 600, left: 320, right: 640 });
    place(rightBand, { top: 300, bottom: 600, left: 321, right: 640 });
    const tint = "rgba(150, 120, 110, 0.15)";
    const styles = new Map<Element, Record<string, string>>([
        [card, { position: "relative" }],
        [leftBand, { backgroundColor: tint }],
        [rightBand, { backgroundColor: tint }],
        [right, { borderLeftWidth: width, borderLeftStyle: "solid", borderLeftColor: "rgb(152, 120, 110)" }]
    ]);
    const real = window.getComputedStyle.bind(window);
    vi.spyOn(window, "getComputedStyle").mockImplementation((node: Element, pseudo?: string | null) => {
        const style = real(node, pseudo);
        const own = pseudo ? undefined : styles.get(node);
        return new Proxy(style, { get: (target, key) => (own && typeof key === "string" && key in own ? own[key] : (typeof Reflect.get(target, key) === "function" ? Reflect.get(target, key).bind(target) : Reflect.get(target, key))) });
    });
    return { card, right };
}

describe("a column's divider on any screen scale", () => {
    afterEach(() => {
        vi.restoreAllMocks();
        document.body.innerHTML = "";
    });

    for (const width of ["1px", "0.666667px"]) {
        it("is drawn by the card to its end when the border reports " + width, () => {
            const { card, right } = build(width);
            paintCardEnd(card);
            expect(right.hasAttribute("data-divider-run")).toBe(true);
            expect(card.hasAttribute("data-column-line")).toBe(true);
            expect(card.style.getPropertyValue("--column-line-top")).toBe("300px");
            expect(card.style.getPropertyValue("--column-line-left")).toBe("320px");
        });
    }
});
