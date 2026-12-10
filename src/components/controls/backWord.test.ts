import { afterEach, describe, expect, it, vi } from "vitest";
import { fitBackWord } from "./backWord";

describe("fitBackWord", () => {

    afterEach(() => vi.restoreAllMocks());

    /** A Back whose left edge stands where `left` says, in a box that does not move. */
    function back(left: () => number): HTMLButtonElement {
        const button = document.createElement("button");
        button.textContent = "Back";
        document.body.append(button);
        vi.spyOn(button, "getBoundingClientRect").mockImplementation(() => ({ left: left() } as DOMRect));
        return button;
    }

    it("shows the arrow alone where the word would cross the edge, and the word where it fits", () => {
        let left = 2;
        const button = back(() => left);
        fitBackWord(button, "short", 4);
        expect(button.classList.contains("short")).toBe(true);
        left = 40;
        window.dispatchEvent(new Event("resize"));
        Object.defineProperty(window, "innerWidth", { value: window.innerWidth + 1, configurable: true });
        fitBackWord(button, "short", 4);
        expect(button.classList.contains("short")).toBe(false);
    });

    it("decides again only when what it depends on moves: drawn again in the same place, the Back is left alone", () => {
        const button = back(() => 2);
        fitBackWord(button, "short", 4);
        const watch = new MutationObserver(() => {});
        watch.observe(button, { attributes: true });
        fitBackWord(button, "short", 4);
        fitBackWord(button, "short", 4);
        expect(watch.takeRecords()).toEqual([]);
        watch.disconnect();
    });

});
