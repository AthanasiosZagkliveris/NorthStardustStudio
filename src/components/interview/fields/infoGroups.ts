/**
 * THE ORDER OF AN "i" (owner, 2026-12-15: "Lets place them in a logical and reasonable order. 1. Helpful app information, 2. Helpful information extracted from
 * previous parts, 3. Helpful information extracted from following parts, 4. Instructions, 5. References"; Interface 9, section 8).
 *
 * Every point of a note belongs to one of five groups, and the note draws them in this order, a hairline between two groups (InfoNote). A point names its group
 * where the words alone cannot tell it (`{ title: "", text, group }`, made by `inGroup`); otherwise its words say it, read here by the phrases the help texts
 * are written in (Interface 9, section 3.4, the standard phrases). One reader for every "i", so the same kind of sentence lands in the same place everywhere.
 */
export type InfoGroup = "app" | "before" | "after" | "how" | "watch" | "references";

/**
 * The groups, in the order a note draws them. "watch" (owner, 2026-12-19: "the warning / paying attention parts had a redish effect ... the instructions a
 * bluish"; Interface 9, section 8.8): a common mistake the app cannot see for itself, after the instructions and before the references; only a point that
 * names it (`watchOut`) is one.
 */
const INFO_GROUP_ORDER: readonly InfoGroup[] = ["app", "before", "after", "how", "watch", "references"];

/** A reference: a citation, or a line that names where an idea or a figure comes from. */
const REFERENCE = /^(Based on|Source|Sources)\s*:/;

/**
 * An instruction: what to do here, said as the standard phrases say it (Interface 9, section 3.4: "Choose one.", "Choose up to three.", "Select all that
 * apply.", "Optional."), a rating's ends ("1 = Weak, 5 = Strong."), or a sentence that tells the founder what to type, pick, add or leave.
 */
const INSTRUCTION = new RegExp(
    "^(?:1 = |Optional\\b|(?:If|For|With|Where|When) (?:it|they|you|the|a|an|another|this|one|there|seasons|each)\\b[^.]*?,\\s*(?:choose|select|tick|type|add|pick|make|leave|use|name|list|give|keep|set|put|enter|write|rate|upload|press|click|tap|open|change)\\b|" +
    "(?:Choose|Select|Tick|Untick|Type|Add|Pick|Press|Click|Tap|Upload|Leave|Use|Enter|Write|Rate|Drag|Name|List|Give|Keep|Fill in|Open|Make|Start with|Start from|Start each|Put|Include|Link|Move|Remove|Delete|Change|Count|Say|Think about)\\b)|" +
    "^[^.]*\\bgo(?:es)? in (?:the|its|their) (?:text|Notes|note)\\b"
);

/**
 * From a previous part: what the note shows or uses that the founder answered before this place, on this page or another ("From this Offering's Sales
 * Forecast on Foundation & Engagement: ...", "The age groups offered follow the life stage chosen in Positioning.", "Set from your Legal Entity's country.").
 */
const PREVIOUS = new RegExp(
    "^(?:From (?:this|the|your|its|their|each) [^:]*(?:'s|on|in) [A-Z]|Set (?:for you )?(?:from|by)\\b|Read from\\b|Taken from\\b|Filled (?:in )?from\\b|Counted from\\b|Worked out from\\b|Made from\\b|Drawn from\\b|Chosen from\\b|Comes? from\\b|It follows\\b|As (?:typed|recorded|chosen|set|answered) (?:in|on)\\b)|" +
    "\\b(?:follows? (?:your|the [A-Z]|the Offering's)\\b|follows? (?:the|what|its)\\b[^.]*\\b(?:chosen|typed|answered|recorded|set)\\b|(?:come|comes|read|taken|set|filled|counted|worked out|carried over|drawn) from (?:the|your|its|their|this|each|what you|[A-Z])|from your (?:answers?|Profiles?|Segments?|Offerings?|Positioning|Legal Entity|Settings|Founders?|business stage)\\b|starts? from your\\b|(?:you|your [A-Z]\\w*) (?:chose|named|ticked|typed|answered|recorded)\\b|your [A-Z][\\w ]* answers\\b|your answers above\\b|as (?:you )?(?:chose|typed|answered|recorded|set|ticked|chosen) (?:it )?(?:in|on)\\b|(?:chosen|typed|answered|recorded|ticked) (?:in|on|under) (?:the |your |their )?[A-Z]|, from the [A-Z]|\\(set on the\\b|starts (?:this|these|it|them)\\b|\\bstarts with the\\b)",
    ""
);

/**
 * To a following part: what this answer starts, fills or changes further on ("Your choice starts the ratings on Body Language ...", "The price beside each
 * of your Offerings on Financials then counts only ...", "Used in the Business Plan.").
 */
const FOLLOWING = new RegExp(
    "\\b(?:starts? (?:the|both|all|every|each|an?)\\b|feeds?\\b|is used (?:in|on|by)\\b|are used (?:in|on|by)\\b|used (?:in|on|by) the\\b|goes? (?:into|in) the\\b|shows? (?:on|in) the\\b[^.]*(?:page|plan|documents?|Calendar|Financials|Business Plan)|appears? (?:on|in)\\b|printed (?:in|on)\\b|(?:in|into) the (?:Business Plan|Business Model Canvas|documents?|Funding Request|Financial Documents)\\b|then (?:counts?|shows?|uses?|fills?|offers?|asks?)\\b|is (?:then )?offered (?:on|in)\\b|(?:later|next|further on)(?: pages?| parts?)?\\b[^.]*\\b(?:use|uses|show|shows|ask|asks)\\b|write the [\\w']+ draft|reads your\\b|every line that uses it\\b|Your [A-Z]\\w+ (?:tick|choose|use|read)\\b|\\w+s choose from these\\b|is rated on how\\b|questions? [^.]* follows?\\.$)"
);

/**
 * The group of one point. Its own `group` first; a citation (`source`) is a reference; a titled point whose title names an option or a parameter is app
 * information; otherwise its words decide.
 */
export function groupOf(point: string | { title?: string; text?: string; group?: InfoGroup; source?: unknown; onOpen?: unknown; links?: unknown; place?: unknown }): InfoGroup {
    if (typeof point === "object") {
        if (point.group) {
            return point.group;
        }
        if (point.source !== undefined || point.links !== undefined) {
            return "references";
        }
        if (point.onOpen !== undefined) {
            // A link to where something is answered names a part the founder answers elsewhere: a previous part.
            return "before";
        }
        if (point.title && REFERENCE.test(point.title + ":")) {
            return "references";
        }
        if (point.title) {
            // "Option: what it means", "Formula: ...": what the app means by a word, read before anything else.
            return "app";
        }
    }
    const words = typeof point === "string" ? point.trim() : (point.text ?? "").trim();
    if (REFERENCE.test(words)) {
        return "references";
    }
    // ("Keep: Maintain satisfaction ...": an option's name and what it means, Interface 9 s3.2, is app information, whatever its words begin with.)
    const named = /^([^:.!?()]{1,40}):\s/.exec(words);
    if (named && named[1].split(" ").length <= 4) {
        return "app";
    }
    if (INSTRUCTION.test(words)) {
        return "how";
    }
    if (PREVIOUS.test(words)) {
        return "before";
    }
    if (FOLLOWING.test(words)) {
        return "after";
    }
    return "app";
}

/**
 * The points in the note's order, grouped: each group's points in the order they were written, the groups in INFO_GROUP_ORDER, an empty group left out.
 */
export function inGroups<T extends string | { title?: string; text?: string; group?: InfoGroup; source?: unknown; onOpen?: unknown; links?: unknown; place?: unknown }>(points: readonly T[]): { group: InfoGroup; points: T[] }[] {
    return INFO_GROUP_ORDER
        .map(group => ({ group, points: points.filter(point => groupOf(point) === group) }))
        .filter(entry => entry.points.length > 0);
}

/**
 * A WATCH OUT (owner, 2026-12-19; Interface 9, section 8.8): a common mistake the app cannot catch, its lead phrase bold ("Tax counted as income") and one
 * sentence on why it is one. At most one in a note; a mistake the app can see is a red "!" on the figure instead (section 7).
 */
export function watchOut(lead: string, text: string): { title: string; text: string; group: InfoGroup } {
    return { title: lead, text, group: "watch" };
}

/** A sentence placed in a group by its writer, where its words alone would put it elsewhere. */
export function inGroup(group: InfoGroup, text: string): { title: string; text: string; group: InfoGroup } {
    return { title: "", text, group };
}

/**
 * THE KEY VALUES OF A POINT, BOLD (owner, 2026-12-15: "If there are key points (values, text), it could be used bold style (with the text spacing)"): an
 * amount of money ("£1,500", "$53.00"), a share ("85%", "7.5%"), a figure with its unit ("3 months", "50 KB", "24 hours"), and the words its writer marked
 * **so**. Each run is returned with whether it is bold; the bold runs take the app's bold tracking (5%, Interface 9, section 5).
 */
const KEY_VALUE = new RegExp(
    "\\*\\*[^*]+\\*\\*|" +
    "(?:[£$€]|A\\$|C\\$|NZ\\$)\\s?\\d[\\d,]*(?:\\.\\d+)?(?:\\s?(?:k|m|bn)\\b)?(?:\\s?(?:to|-|–)\\s?(?:[£$€]|A\\$|C\\$|NZ\\$)?\\s?\\d[\\d,]*(?:\\.\\d+)?)?|" +
    "\\b\\d[\\d,]*(?:\\.\\d+)?(?:\\s?(?:to|-|–)\\s?\\d[\\d,]*(?:\\.\\d+)?)?\\s?%|" +
    "\\b\\d[\\d,]*(?:\\.\\d+)?(?:\\s?(?:to|-|–)\\s?\\d[\\d,]*(?:\\.\\d+)?)?\\s(?:months?|weeks?|days?|years?|hours?|minutes?|KB|MB|GB|px)\\b",
    "g"
);

export function keyValueRuns(text: string): { text: string; bold: boolean }[] {
    const runs: { text: string; bold: boolean }[] = [];
    let at = 0;
    for (const match of text.matchAll(KEY_VALUE)) {
        const start = match.index ?? 0;
        if (start > at) {
            runs.push({ text: text.slice(at, start), bold: false });
        }
        const found = match[0];
        runs.push({ text: found.startsWith("**") ? found.slice(2, -2) : found, bold: true });
        at = start + found.length;
    }
    if (at < text.length) {
        runs.push({ text: text.slice(at), bold: false });
    }
    return runs;
}
