/**
 * NO ZOOM WHEN A CELL IS TAPPED ON AN iPHONE OR iPAD (Research 14 s5; owner, 2026-12-14: tasks of the December 13 round left undone). Safari on iOS
 * zooms the page into a text box whose letters are under 16px, and a phone's cells are 14px (the type table's body step, Design 2 s4), so every tap on
 * a cell zoomed the page and left it zoomed. The text sizes stay as the type table sets them; instead, on iOS only, the viewport says
 * `maximum-scale=1`: Safari then keeps the page still on a tap, and the reader can still pinch to zoom, since iOS 10 lets the reader zoom whatever a
 * page says. Android keeps its viewport as it is: there the same words would stop the pinch (WCAG 1.4.4), and Chrome does not zoom on a tap.
 */

/** iOS: an iPhone, an iPod or an iPad, an iPad also when it says it is a Mac (iPadOS 13 and later: a Mac with a touch screen). */
export function isIos(userAgent: string, maxTouchPoints: number): boolean {
    return /iPhone|iPad|iPod/.test(userAgent) || (/Macintosh/.test(userAgent) && maxTouchPoints > 1);
}

/** Adds `maximum-scale=1` to the page's viewport on iOS, once. */
export function installNoFocusZoom(target: Document = document, device: Pick<Navigator, "userAgent" | "maxTouchPoints"> = navigator): void {
    if (!isIos(device.userAgent, device.maxTouchPoints)) {
        return;
    }
    const viewport = target.querySelector<HTMLMetaElement>("meta[name=viewport]");
    if (!viewport || /maximum-scale/.test(viewport.content)) {
        return;
    }
    viewport.content = viewport.content + ", maximum-scale=1";
}
