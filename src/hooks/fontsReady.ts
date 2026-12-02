/**
 * THE TYPE'S FONTS, ASKED ONCE (owner, 2026-12-02 21:26 UTC+2: "the app seems to lag, when click on, or be in the inventory"). Asking the browser whether the
 * fonts are ready makes it work out the page's styles first; every tile title asked, seventy times as the Inventory opened, and each then measured itself again
 * when the answer came, though the fonts had loaded long before. The question is asked once, and asked again only when a font starts to load; `fontsSettled`
 * says whether the fonts in use are loaded already, so what was measured with them needs no second measure.
 */
let ready: Promise<unknown> | null = null;
let settled = false;
let listening = false;

export function fontsReady(): Promise<unknown> {
    if (typeof document === "undefined" || !document.fonts) {
        return Promise.resolve();
    }
    if (!listening) {
        listening = true;
        document.fonts.addEventListener?.("loading", () => {
            ready = null;
            settled = false;
        });
    }
    if (!ready) {
        const asked = document.fonts.ready.then(() => {
            if (ready === asked) {
                settled = true;
            }
        });
        ready = asked;
    }
    return ready;
}

export function fontsSettled(): boolean {
    // (A page with no fonts to wait for -- the tests' page -- has them all.)
    if (typeof document === "undefined" || !document.fonts) {
        return true;
    }
    void fontsReady();
    return settled;
}
