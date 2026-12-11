/**
 * THE RESOURCES' SYMBOLS (owner, 2026-11-23 23:21 UTC+2, the responsive layout approved: docs/14-archive/proposals/responsive-layout-2026-11-23.md, section 4.4): one
 * symbol for each of the nine Resource categories (approved 2026-11-26; Interface 11, section 11): one adaptive SVG each, its eight drawings (20 to 120px)
 * chosen inside the file by the size it is shown at. A Resources tile too small to list its categories shows these instead (TileList, data-symbols), and its
 * dialog where the titles do not fit, each named in its tooltip; drawn by SymbolMark in their card's hue (Interface 11, section 8.1), in Infrastructure and the Offering alike.
 *
 * Icons live in assets/resource-icons, one SVG per category, named after it ("documents-rights.svg" for "Documents & Rights").
 */
const iconFiles = import.meta.glob(
    "../assets/resource-icons/*.svg",
    {
        eager: true,
        import: "default"
    }
) as Record<string, string>;

/** The file name a category's symbol has: its words in lower case, joined by hyphens ("Materials & Inventory" -> "materials-inventory"). */
export function resourceIconName(category: string): string {
    return category.toLowerCase().replace(/&/g, " ").trim().split(/[^a-z0-9]+/).filter(Boolean).join("-");
}

/** The files' own drawings, for the empty symbol (below). */
const iconTexts = import.meta.glob(
    "../assets/resource-icons/*.svg",
    {
        eager: true,
        query: "?raw",
        import: "default"
    }
) as Record<string, string>;

/**
 * AN EMPTY CATEGORY'S SYMBOL IS DRAWN EMPTY (owner, 2026-11-28 19:25 UTC+2, phone round 6, point 7: "The icons do not follow the rules. Empty one should look
 * empty"; Interface 11, section 11): the same drawing with its lines alone -- every fill (the solid parts and the 18% and 40% tints) taken out, a tint that has
 * no line of its own not drawn --, so a category with no card reads as empty beside one that holds cards, which keeps its fills. Made once from the file itself.
 */
export function emptySymbol(svg: string): string {
    return svg
        .replace(/style="fill:currentColor;fill-opacity:\.(?:18|4);stroke:none"/g, 'style="display:none"')
        .replace(/style="fill:currentColor(?:;fill-opacity:\.(?:18|4))?"/g, 'style="fill:none"');
}

const emptyIcons = new Map<string, string>();

/** The symbol of a Resource category, or undefined for a category of the founder's own; `empty` for a category that holds no card (its lines alone). */
export function getResourceIcon(category: string, empty = false): string | undefined {
    const name = resourceIconName(category);
    const found = Object.entries(iconFiles).find(([path]) => path.endsWith("/" + name + ".svg"));
    if (!found || !empty) {
        return found?.[1];
    }
    const text = Object.entries(iconTexts).find(([path]) => path.endsWith("/" + name + ".svg"))?.[1];
    if (!text) {
        return found[1];
    }
    if (!emptyIcons.has(name)) {
        emptyIcons.set(name, "data:image/svg+xml;charset=utf-8," + encodeURIComponent(emptySymbol(text)));
    }
    return emptyIcons.get(name);
}
