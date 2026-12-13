import { afterEach, describe, expect, it, vi } from "vitest";

import { installStrayKeyFocus } from "./strayKeyFocus";

installStrayKeyFocus(document);

describe("no focus ring from a lone Shift or Print Screen (Design 2 s6)", () => {

    afterEach(() => {
        document.body.innerHTML = "";
        vi.restoreAllMocks();
    });

    const setUp = (html: string) => {
        const doc = document;
        doc.body.innerHTML = html;
        const node = doc.body.firstElementChild as HTMLElement;
        node.focus();
        const focus = vi.spyOn(node, "focus");
        return { doc, node, focus };
    };
    const key = (doc: Document, name: string) => doc.dispatchEvent(new KeyboardEvent("keydown", { key: name, bubbles: true }));

    it("gives a pressed control its focus back without the ring after Shift or Print Screen", () => {
        for (const name of ["Shift", "PrintScreen"]) {
            const { doc, focus } = setUp("<button>Arrow</button>");
            doc.dispatchEvent(new Event("pointerdown"));
            key(doc, name);
            expect(focus).toHaveBeenCalledWith(expect.objectContaining({ focusVisible: false }));
        }
    });

    it("leaves the ring to the keyboard, and a text box alone", () => {
        const button = setUp("<button>Arrow</button>");
        key(button.doc, "Tab");
        key(button.doc, "Shift");
        expect(button.focus).not.toHaveBeenCalled();
        button.doc.dispatchEvent(new Event("pointerdown"));
        key(button.doc, "Tab");
        key(button.doc, "Shift");
        expect(button.focus).not.toHaveBeenCalled();
        const box = setUp("<input type=\"text\">");
        box.doc.dispatchEvent(new Event("pointerdown"));
        key(box.doc, "Shift");
        expect(box.focus).not.toHaveBeenCalled();
    });

});
