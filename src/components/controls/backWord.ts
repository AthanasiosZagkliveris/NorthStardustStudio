/**
 * A BACK BESIDE A PAGE OR A LAYER SHOWS ITS WORD WHERE THE ROOM LEFT OF IT HOLDS THE WORD, ELSE ITS ARROW ALONE (AppFooter, CarouselArrows; back-button.css,
 * `.page-top-back-short`, `.interview-header-back-short`). The decision takes the word off, measures and puts it back -- two changes the browser answers by working
 * out the whole page's styles again --, so it is taken again only when what it depends on moves: the window's size, the box the Back stands in, its words,
 * the fonts (the deep clean, 2026-12-10: it was taken at every draw, each key typed; Research 12, s4).
 */
const decided = new WeakMap<HTMLElement, string>();

export function fitBackWord(back: HTMLElement, shortClass: string, minLeft: number): void {
    const holder = back.offsetParent as HTMLElement | null;
    const box = holder?.getBoundingClientRect();
    const fontsDone = typeof document !== "undefined" && document.fonts ? document.fonts.status : "";
    const key = [window.innerWidth, window.innerHeight, box ? [box.left, box.right, box.width].map(Math.round).join(",") : "", back.textContent, fontsDone, shortClass, minLeft].join("|");
    if (decided.get(back) === key) {
        return;
    }
    back.classList.remove(shortClass);
    if (back.getBoundingClientRect().left < minLeft) {
        back.classList.add(shortClass);
    }
    decided.set(back, key);
}
