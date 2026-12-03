// (Where each symbol's drawing stands in its square, measured once (owner, 2026-12-03 02:53 UTC+2, the flicker on opening a System): the next page's header draws
// its symbol at its size and place at once, never a moment after the title.)
export const inkOf = new Map<string, { top: number; bottom: number }>();

/** Where a loaded symbol's drawing stands in its square, its top and bottom as shares of its height; null where it cannot be read. */
export function readInk(picture: HTMLImageElement): { top: number; bottom: number } | null {
    const canvas = document.createElement("canvas");
    canvas.width = 96;
    canvas.height = 96;
    let context: CanvasRenderingContext2D | null = null;
    try {
        context = canvas.getContext("2d");
    } catch {
        context = null;
    }
    if (!context) {
        return null;
    }
    context.drawImage(picture, 0, 0, 96, 96);
    const data = context.getImageData(0, 0, 96, 96).data;
    let top = 96;
    let bottom = -1;
    for (let y = 0; y < 96; y++) {
        for (let x = 0; x < 96; x++) {
            if (data[(y * 96 + x) * 4 + 3] > 40) {
                top = Math.min(top, y);
                bottom = Math.max(bottom, y);
            }
        }
    }
    return bottom < top ? null : { top: top / 96, bottom: (bottom + 1) / 96 };
}

/**
 * A SYSTEM'S SYMBOL MADE READY BEFORE ITS PAGE OPENS (owner, 2026-12-03 02:53 UTC+2, the flicker on opening a System): System Selection loads and measures the
 * symbols of the Systems it shows, so the page's header draws its symbol, at its size and place, in its first picture.
 */
export function prepareSymbol(src: string): void {
    if (typeof Image === "undefined" || inkOf.has(src)) {
        return;
    }
    const picture = new Image();
    picture.onload = () => {
        const ink = readInk(picture);
        if (ink) {
            inkOf.set(src, ink);
        }
    };
    picture.src = src;
}
