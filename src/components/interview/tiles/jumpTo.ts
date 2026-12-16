/*
    A link that opens another page lands on the card it names, not
    on the top of the page.

    Every card, section and fold a link can point at carries its
    name in a `data-anchor` attribute: one or more space-separated
    tokens, so a wrapper can answer to several ("resource-group-
    utilities resource-group-workspace"). A jump is a PATH, innermost
    first: the card, then what holds it, then what holds that.

    Pages render after a moment, and a folded section does not render
    what it holds, so the jump waits for the page, and opens folds from
    the inside out -- the innermost container that exists and is
    folded is opened -- until the card itself appears. Then it is
    scrolled to just below the app header and briefly highlighted.
*/

/** Opens another page; with a path, at the card it names (see jumpTo). */
export type OpenPage = (path?: readonly string[]) => void;

import { revealSegmentOf } from "./segmentPage.ts";
import { OPEN_EVENT, type OpenRequest } from "./SectionTileTypes.ts";

const STEP_MS = 60;
const GIVE_UP_MS = 4000;
const HIGHLIGHT_MS = 2400;

function find(token: string): HTMLElement | null {
    return document.querySelector<HTMLElement>('[data-anchor~="' + CSS.escape(token) + '"]');
}

/** A container's own fold arrow: not one belonging to something inside it. */
function ownToggle(element: HTMLElement): HTMLButtonElement | null {
    return [...element.querySelectorAll<HTMLButtonElement>(".strategy-box-toggle, .label-arrow")]
        .find(toggle => toggle.closest("[data-anchor]") === element) ?? null;
}

/** Clear of the fixed app header, with a little room above. */
function headerClearance(): number {
    const header = document.querySelector<HTMLElement>(".app-header");
    return (header?.getBoundingClientRect().height ?? 0) + 24;
}

/**
 * A section tile (SectionTiles): the section it names is drawn in a dialog
 * only while open, so a jump to anything inside it presses the tile first.
 * Nothing is pressed while a dialog is already open.
 */
function openTile(tile: HTMLElement | null) {
    if (tile && tile.hasAttribute("data-tile") && !document.querySelector(".section-tile-dialog, .floating-card-host")) {
        tile.click();
    }
}

function scrollToElement(element: HTMLElement) {
    // Inside a dialog the dialog scrolls, not the page behind it.
    if (element.closest("[role=dialog][aria-modal=true]")) {
        element.scrollIntoView({ block: "center", behavior: "auto" });
        return;
    }
    // Page 3 (Infrastructure & Capability): each card's body scrolls on its own and the
    // page stays; the card body that holds the element scrolls to it.
    const body = element.closest<HTMLElement>(".card-scroll");
    if (body && body.scrollHeight > body.clientHeight + 1) {
        element.scrollIntoView({ block: "center", behavior: "auto" });
        return;
    }
    window.scrollTo({
        top: element.getBoundingClientRect().top + window.scrollY - headerClearance(),
        left: 0,
        behavior: "auto"
    });
}

export function land(target: HTMLElement) {
    // (A part drawn by its children, with no box of its own -- a question's pair, a frozen field -- is framed by the first box that holds it: its band.)
    let element = target;
    // (An empty marker that only carries the key -- a Financial page's section -- is framed by what holds it.)
    while (element.parentElement && (getComputedStyle(element).display === "contents" || (element.childElementCount === 0 && !(element.textContent ?? "").trim() && !(element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement || element instanceof HTMLSelectElement)))) {
        element = element.parentElement;
    }
    /* Instant, and once more after the page settles: a page still
       laying itself out can move the card after the first scroll. */
    scrollToElement(element);
    window.setTimeout(() => scrollToElement(element), 250);
    element.classList.remove("jump-highlight");
    // Restarts the animation when the same card is jumped to twice.
    void element.offsetWidth;
    element.classList.add("jump-highlight");
    window.setTimeout(() => element.classList.remove("jump-highlight"), HIGHLIGHT_MS);
}

/**
 * Scrolls to the first token of `path`, opening whatever folds above
 * it; falls back to the innermost container found, or to the top of
 * the page when nothing is.
 */
export function jumpTo(path: readonly string[]) {

    const started = Date.now();

    const attempt = () => {

        const target = find(path[0]);

        if (target) {
            // (A Segment the page is not showing is shown first, then looked for again: segmentPage.ts.)
            if (revealSegmentOf(target) && Date.now() - started < GIVE_UP_MS) {
                window.setTimeout(attempt, STEP_MS);
                return;
            }
            // A closed box that opens its card in place (a founder's master tile): pressed, then
            // the card that replaces it is the target.
            if (target.hasAttribute("data-opens") && Date.now() - started < GIVE_UP_MS) {
                target.click();
                window.setTimeout(attempt, STEP_MS);
                return;
            }
            // A tile is opened: the point is to see what it holds.
            openTile(target);
            // A folded card is opened too: the point is to see it.
            const toggle = ownToggle(target);
            if (toggle?.getAttribute("aria-expanded") === "false") {
                toggle.click();
            }
            window.setTimeout(() => land(target), STEP_MS);
            return;
        }

        // A card inside a closed tile: the tile that holds it is pressed (its dialog draws the card) -- its Segment shown first, where the page hides it.
        const holder = document.querySelector<HTMLElement>('[data-tile][data-holds~="' + CSS.escape(path[0]) + '"]');
        if (revealSegmentOf(holder) && Date.now() - started < GIVE_UP_MS) {
            window.setTimeout(attempt, STEP_MS);
            return;
        }
        openTile(document.querySelector<HTMLElement>('[data-tile][data-holds~="' + CSS.escape(path[0]) + '"]'));

        // ... and, inside the dialog, the subcategory box that holds it (SubcategoryBoxes): it opens
        // its cards in place of the grid, then the card is found.
        document.querySelector<HTMLElement>('.section-tile-dialog [data-opens][data-holds~="' + CSS.escape(path[0]) + '"]')?.click();

        const container = path.slice(1).map(find).find((element): element is HTMLElement => element !== null);

        if (container) {
            openTile(container);
            const toggle = ownToggle(container);
            if (toggle?.getAttribute("aria-expanded") === "false") {
                toggle.click();
            }
        }

        if (Date.now() - started > GIVE_UP_MS) {
            if (container) {
                land(container);
            } else {
                window.scrollTo({ top: 0, left: 0, behavior: "auto" });
            }
            return;
        }

        window.setTimeout(attempt, STEP_MS);

    };

    window.setTimeout(attempt, STEP_MS);

}

/*
    A LINK LANDS ON ITS CARD (owner, 2026-12-11: "I have already said to fix the internal links, to open the cards, on the specific parts"; Design 2 s10,
    "Every internal link opens the exact card"): a card that floats (a Resource, an Activity, a Partner or Supplier, a Founder, an Expense: Design 2 s8, "One
    way to present a card") is not on the page until it is opened, so a link to it, or to a field or an answer on it, asks the page's tiles for the card
    (OPEN_EVENT, the same way a press on its box opens it), then lands on the field. A card is named by its id as saved or with its kind's prefix, as the
    tile holds it ("founder-<id>").
*/

/** The card a page tile holds by this id, or null. */
function heldCard(id: string): string | null {
    for (const tile of document.querySelectorAll<HTMLElement>("[data-tile][data-holds]")) {
        const token = (tile.dataset.holds ?? "").split(/\s+/).find(held => held === id || held.endsWith("-" + id));
        if (token) {
            return token;
        }
    }
    return null;
}

/** Whether a field's key is on the card of this id (its first segment the id, or the id after its anchor's prefix: "legal-expense-<id>"). */
function onCard(key: string, card: string): boolean {
    const first = key.replace(/^[^:]*:/, "").split("/")[0];
    return first === card || first.endsWith("-" + card);
}

/** The open floating card of this id, or null. */
function floatingCard(card: string): HTMLElement | null {
    const field = [...document.querySelectorAll<HTMLElement>(".floating-card-host [data-field-key]")].find(element => onCard(element.dataset.fieldKey ?? "", card));
    return field?.closest<HTMLElement>(".floating-card-host") ?? null;
}

/** The first of `ids` (innermost first) that a page tile holds, asked for as a floating card where it is not open yet; null where no tile holds one. */
function openHeldCard(ids: readonly string[]): string | null {
    for (const id of ids) {
        const card = heldCard(id);
        if (card) {
            if (!floatingCard(card)) {
                document.dispatchEvent(new CustomEvent<OpenRequest>(OPEN_EVENT, { detail: { card } }));
            }
            return card;
        }
    }
    return null;
}

/** The path segments of a field key that can name a card ("3.3:professional-lawyer/end-date" names "professional-lawyer"), innermost first. */
function keyCards(key: string): string[] {
    return key.replace(/^[^:]*:/, "").split("/").slice(0, -1).reverse();
}

/**
 * Opens a card on the page open now and lands on it: the floating card asked for from its tile, then, where `field` names one of its fields (the end of its
 * key: "end-date", "payment-plan"), that field scrolled to, focused and framed; else the card itself framed. A card that is not drawn as a floating card is
 * jumped to (jumpTo). Waits for the page as long as a jump does.
 */
export function focusCard(ids: readonly string[], field?: string) {

    const started = Date.now();
    let jumped = false;
    let floatedAt: number | null = null;

    const attempt = () => {

        const card = openHeldCard(ids);
        const host = card ? floatingCard(card) : null;

        if (host) {
            // (A pair stacked, a parent and its child, holds two cards: the field is the one on this card.)
            const fields = [...host.querySelectorAll<HTMLElement>("[data-field-key]")];
            const own = fields.filter(element => onCard(element.dataset.fieldKey ?? "", card as string));
            const ending = (end: string) => own.find(element => (element.dataset.fieldKey ?? "").endsWith(end)) ?? null;
            const target = field ? ending("/" + field) ?? ending("-" + field) : null;
            floatedAt ??= Date.now();
            // (A card of another kind or status that does not show the field: the card itself, once it has drawn.)
            if (target || !field || Date.now() - floatedAt > STEP_MS * 10) {
                const shown = target ?? own[0] ?? host;
                land(getComputedStyle(shown).display === "contents" ? (shown.firstElementChild as HTMLElement | null) ?? shown : shown);
                if (target) {
                    controlOf(target)?.focus({ preventScroll: true });
                }
                return;
            }
        } else if (!card && !jumped && ids.length > 0 && Date.now() - started > STEP_MS * 10) {
            // (No tile holds it: a card drawn on the page itself, jumped to by its anchor.)
            jumped = true;
            jumpTo(ids);
            return;
        }

        if (Date.now() - started <= GIVE_UP_MS) {
            window.setTimeout(attempt, STEP_MS);
        }

    };

    window.setTimeout(attempt, STEP_MS);

}

/*
    OPENING ONE FIELD (Review's "Go there", search results, the lender
    check, "Changed in scenario"): the card it sits in is jumped to as
    above -- folds opened from the inside out -- and then the field
    itself, marked `data-field-key` by the shared label components
    (see FieldKeys.ts), is scrolled to, its control focused and the
    field briefly highlighted. Without the card path the field is
    looked for on the page as it stands.
*/

function findField(key: string): HTMLElement | null {
    return document.querySelector<HTMLElement>('[data-field-key="' + CSS.escape(key) + '"]') ?? chapterOf(key);
}

/** A page section drawn as a chapter of the page (the Business System's Infrastructure, its Offering's Capability): the chapter its rail names, never a tile. */
function chapterOf(key: string): HTMLElement | null {
    const path = key.replace(/^[^:]*:/, "").split("/");
    return path.length === 1
        ? [...document.querySelectorAll<HTMLElement>('[data-rail="' + CSS.escape(path[0]) + '"]')].find(element => !(element instanceof HTMLButtonElement) && !element.closest(".section-tile-dialog")) ?? null
        : null;
}

/** The control a person types or chooses in, inside a field. */
function controlOf(field: HTMLElement): HTMLElement | null {
    const controls = "input:not([type=hidden]), textarea, select, .option-picker-trigger, .month-picker-trigger";
    // A field marked on its control itself (fieldMarks.tsx) is that control.
    return field.matches(controls) ? field : field.querySelector<HTMLElement>(controls);
}

/** A page section's key ("1.3:formation-registration"): the part of the open dialog that the section's rail names, else null. */
function sectionInDialog(key: string): HTMLElement | null {
    const path = key.replace(/^[^:]*:/, "").split("/");
    if (path.length !== 1) {
        return null;
    }
    const token = CSS.escape(path[0]);
    return document.querySelector<HTMLElement>('.section-tile-dialog [data-rail="' + token + '"], .section-tile-dialog [data-anchor~="' + token + '"]');
}

/** The page tile whose key holds the field's ("1.1:organization" holds "1.1:organization/opening-date"), the nearest first; null where none does. */
function tileHolding(key: string): HTMLElement | null {
    let best: HTMLElement | null = null;
    for (const tile of document.querySelectorAll<HTMLElement>("button.section-tile[data-field-key]")) {
        const own = tile.dataset.fieldKey ?? "";
        if (key.startsWith(own + "/") && own.length > (best?.dataset.fieldKey ?? "").length) {
            best = tile;
        }
    }
    // (A section of a page that a tile stands for: the tile its rail names, "formation-registration".)
    const section = key.replace(/^[^:]*:/, "").split("/")[0];
    // (Else the tile that also holds it: a pair's second text, a section drawn in another tile's dialog; `data-also`, SectionTileTypes.)
    return best ?? document.querySelector<HTMLElement>('button.section-tile[data-rail="' + CSS.escape(section) + '"], button.section-tile[data-also~="' + CSS.escape(section) + '"]');
}

/** Scrolls to, focuses and highlights the field `key` names on the page open now. */
export function focusField(key: string, anchors: readonly string[] = []) {

    const started = Date.now();
    let jumped = false;
    let pressed = false;

    const attempt = () => {

        const field = findField(key) ?? (pressed ? sectionInDialog(key) : null);

        // (A field on a floating card: the card is asked for first, Design 2 s10; else the cards on the way are unfolded, once.)
        if (!field && openHeldCard([...anchors, ...keyCards(key)]) === null && !jumped && anchors.length > 0 && Date.now() - started > STEP_MS * 5) {
            jumped = true;
            jumpTo(anchors);
        }

        // (A field in a tile's dialog, drawn only while it is open: the tile whose key holds the field's is pressed, once.)
        if (!field && !pressed && !jumped && Date.now() - started > STEP_MS * 5) {
            const tile = tileHolding(key);
            if (tile) {
                pressed = true;
                if (!tile.closest(".section-tile-dialog") && document.querySelector(".section-tile-dialog, .floating-card-host")) {
                    document.dispatchEvent(new CustomEvent("section-tiles:close"));
                }
                window.setTimeout(() => tile.click(), STEP_MS);
            }
        }

        if (field) {
            if (revealSegmentOf(field) && Date.now() - started <= GIVE_UP_MS) {
                window.setTimeout(attempt, STEP_MS);
                return;
            }
            // A folded card: opened first, so its first control can
            // take the focus.
            const toggle = !controlOf(field) && field.matches("[data-anchor]") ? ownToggle(field) : null;
            if (toggle?.getAttribute("aria-expanded") === "false" && Date.now() - started <= GIVE_UP_MS) {
                toggle.click();
                window.setTimeout(attempt, STEP_MS);
                return;
            }
            // A holder that draws no box of its own (display:
            // contents) is landed on by its first part.
            land(getComputedStyle(field).display === "contents" ? (field.firstElementChild as HTMLElement | null) ?? field : field);
            controlOf(field)?.focus({ preventScroll: true });
            return;
        }

        if (Date.now() - started <= GIVE_UP_MS) {
            window.setTimeout(attempt, STEP_MS);
        } else if (pressed) {
            // (The dialog the tile opened, where nothing in it names the field: the dialog itself is framed.)
            const dialog = document.querySelector<HTMLElement>(".section-tile-dialog");
            if (dialog) {
                land(dialog);
            }
        }

    };

    window.setTimeout(attempt, STEP_MS * 2);

}

/*
    OPENING AN ANSWER (a search result, "Your answers"): the cards it
    is in are named by their ids, innermost first, and a card's anchor
    holds its id ("profile-<id>", or the id itself) -- so the innermost
    one on the page is unfolded, then the next, until a control holding
    the text shows. That control is scrolled to, focused and briefly
    highlighted; failing that, the innermost card found is landed on.
*/

/** Lower case, accents off: how an answer's text is looked for. */
function folded(text: string): string {
    return text.normalize("NFD").replace(/\p{M}+/gu, "").toLowerCase().replace(/\s+/g, " ").trim();
}

/** The element whose anchor holds a card's id, or null. */
function cardWithId(id: string): HTMLElement | null {
    for (const element of document.querySelectorAll<HTMLElement>("[data-anchor]")) {
        const tokens = (element.dataset.anchor ?? "").split(/\s+/);
        if (tokens.some(token => token === id || token.endsWith("-" + id))) {
            return element;
        }
    }
    return null;
}

/** A shown control whose answer holds `text`. */
function controlHolding(text: string, within: ParentNode): HTMLElement | null {
    const wanted = folded(text);
    for (const control of within.querySelectorAll<HTMLElement>("input:not([type=hidden]):not([type=checkbox]):not([type=radio]), textarea, .option-picker-trigger, .month-picker-trigger, [contenteditable=true]")) {
        if (control.offsetParent === null) {
            continue;
        }
        const value = control instanceof HTMLInputElement || control instanceof HTMLTextAreaElement
            ? control.value
            : control.textContent ?? "";
        if (folded(value).includes(wanted)) {
            return control;
        }
    }
    return null;
}

/** Scrolls to, focuses and highlights the control holding `text`, in the cards `ids` names (innermost first). */
export function focusText(text: string, ids: readonly string[] = []) {

    const started = Date.now();

    const attempt = () => {

        // (An answer on a floating card: the card is asked for from its tile, then the answer is looked for in it; Design 2 s10.)
        const held = openHeldCard(ids);
        const host = held ? floatingCard(held) : null;
        if (held && !host && Date.now() - started <= GIVE_UP_MS) {
            window.setTimeout(attempt, STEP_MS);
            return;
        }

        const cards = host ? [host] : ids.map(cardWithId);
        const innermost = cards.find((card): card is HTMLElement => card !== null) ?? null;
        if (revealSegmentOf(innermost) && Date.now() - started <= GIVE_UP_MS) {
            window.setTimeout(attempt, STEP_MS);
            return;
        }
        const control = controlHolding(text, cards[0] ?? document);

        if (control) {
            land(control);
            control.focus({ preventScroll: true });
            return;
        }

        // (An answer in a tile's dialog, which is drawn only while open: the page's tiles are opened in turn until one shows it; Design 2 s10.)
        if (!held && !innermost && Date.now() - started > STEP_MS * 5 && document.querySelector("button.section-tile[data-tile]")) {
            void findInTiles(text);
            return;
        }

        // Unfold the innermost card there is, and look again.
        const toggle = innermost ? ownToggle(innermost) : null;
        if (toggle?.getAttribute("aria-expanded") === "false") {
            toggle.click();
        }

        if (Date.now() - started > GIVE_UP_MS) {
            if (innermost) {
                land(innermost);
            }
            return;
        }

        window.setTimeout(attempt, STEP_MS);

    };

    window.setTimeout(attempt, STEP_MS * 2);

}

/** One step for a dialog to open or close. */
const settle = (ms: number) => new Promise<void>(resolve => window.setTimeout(resolve, ms));

/** Opens the page's tiles one by one, as a reader would, and lands on the first control in a dialog that holds `text`; the page is left as it was where none does. */
async function findInTiles(text: string): Promise<void> {
    const ids = [...document.querySelectorAll<HTMLElement>("button.section-tile[data-tile]")].map(tile => tile.dataset.tile ?? "");
    for (const id of ids) {
        const tile = document.querySelector<HTMLElement>("button.section-tile[data-tile=\"" + CSS.escape(id) + "\"]");
        if (!tile) {
            continue;
        }
        document.dispatchEvent(new CustomEvent("section-tiles:close"));
        await settle(STEP_MS);
        revealSegmentOf(tile);
        tile.click();
        let dialog: HTMLElement | null = null;
        for (let waited = 0; !dialog && waited < 1000; waited += STEP_MS) {
            await settle(STEP_MS);
            dialog = document.querySelector<HTMLElement>(".section-tile-dialog[data-tile=\"" + CSS.escape(id) + "\"]");
        }
        const control = dialog ? controlHolding(text, dialog) : null;
        if (control) {
            land(control);
            control.focus({ preventScroll: true });
            return;
        }
    }
    document.dispatchEvent(new CustomEvent("section-tiles:close"));
}

/*
    A CARD INSIDE A TILE THAT STANDS IN ANOTHER TILE'S DIALOG (a channel's card: the Segment's Channels & Journey tile, then its category's tile, then the card;
    owner, 2026-12-16: "The links to channels do not work properly"). Neither tile is on the page until the one before it opens, so each is waited for, then
    opened, and the last one asked for the card (OPEN_EVENT, as a press on its box does). Works from another page too: the steps wait for it to draw.
*/

/** Opens `tiles` one inside the other, outermost first, then asks the last for `card` as a floating card. */
export function openNestedCard(tiles: readonly string[], card: string) {

    const started = Date.now();
    let step = 0;

    const attempt = () => {
        if (step === tiles.length) {
            // (Asked for once its tile is drawn.)
            document.dispatchEvent(new CustomEvent<OpenRequest>(OPEN_EVENT, { detail: { tile: tiles[tiles.length - 1], card } }));
            return;
        }
        const tile = document.querySelector<HTMLElement>('.section-tile[data-tile="' + CSS.escape(tiles[step]) + '"]');
        if (tile) {
            // (The last tile holds the card: asked for it directly, its own dialog is not opened first.)
            if (step < tiles.length - 1) {
                document.dispatchEvent(new CustomEvent<OpenRequest>(OPEN_EVENT, { detail: { tile: tiles[step], box: "open" } }));
            }
            step += 1;
            window.setTimeout(attempt, STEP_MS * 3);
            return;
        }
        if (Date.now() - started <= GIVE_UP_MS) {
            window.setTimeout(attempt, STEP_MS);
        }
    };

    window.setTimeout(attempt, STEP_MS);

}
