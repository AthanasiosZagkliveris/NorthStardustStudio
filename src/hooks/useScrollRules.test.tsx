import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import useScrollRules from "./useScrollRules";

function Page() {
    useScrollRules();
    return <main className="conversation-content">words</main>;
}

const settle = () => new Promise(resolve => setTimeout(resolve, 20));

describe("useScrollRules: the space under a long page's end", () => {

    afterEach(() => {
        cleanup();
        delete (document as { scrollingElement?: unknown }).scrollingElement;
    });

    it("stays on where it adds nothing (a phone's page), instead of switching off and on at every change", async () => {
        // (A page a little taller than the window; the reserve adds no padding here, as on a phone.)
        Object.defineProperty(document, "scrollingElement", { configurable: true, value: { scrollHeight: window.innerHeight + 40 } });
        render(<Page />);
        await settle();
        const main = document.querySelector("main.conversation-content")!;
        expect(main.hasAttribute("data-reserve")).toBe(true);
        const watch = new MutationObserver(() => undefined);
        watch.observe(main, { attributes: true, attributeFilter: ["data-reserve"] });
        for (let change = 0; change < 3; change++) {
            document.body.appendChild(document.createElement("span"));
            await settle();
        }
        expect(watch.takeRecords()).toEqual([]);
        expect(main.hasAttribute("data-reserve")).toBe(true);
        watch.disconnect();
    });

});
