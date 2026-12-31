/*
    AN OFFERING SWITCHED OFF WITH ITS EYE (owner, Thanos, 2026-12-27: "each offering card could be deactivated, and automatically hide and not include / count any
    information related to this offering"; his pick: it stays in its box, grey). The Offering keeps `inactive: true` on its card and nothing else is saved
    differently: every other page READS the answers without it, and every save keeps it, so switching it back on brings every answer and link back as it was.

    - countedFoundation: the Business System's Foundation with the switched-off Offerings left out of their Segments (the Foundation's own page reads it as saved).
    - countedAnswer: any other answer read as if those Offerings were not there. The fields are found by their NAME wherever they stand, as offeringRemoval.ts
      finds them: a list of Offering ids (`offeringIds`, `offerings`) loses them, a split (`offeringShares`) loses their shares, a row kept for an Offering
      (`offeringId`, or a Taskbook change to its session by `activityId`) and a figure kept under an Offering's id (its demand) go. Following each Offering's chain of links (owner, 2026-12-27 04:15 UTC+2: "Follow how
      each offering card is linked to other, gather them"): a card that served Offerings and serves none once they are left out is left out too -- a resource only
      the Offering uses, the activities its Status made, the cards the Offering made (they carry its id); a card shared with a counted Offering stays.
    - withSwitchedOffKept: THE SAVE GUARD. A page edits the answer it read without the switched-off Offerings; before it is saved, everything they held is put back
      -- a card left out, an id on a card, a share, a row, a figure -- so a page can never untick or delete them by not seeing them (tested on the examples: without
      it, Infrastructure & Capability's own clean-up of gone Offerings untick them from 10 of Lumen & Loom's cards and 13 of Quillfield's for good).
    An Offering removed for good (its card's x) is not switched off: offeringRemoval.ts clears it as before.
*/
import { asObject } from "./answers/Readers.ts";

type Json = unknown;

/** The ids of the Offerings switched off in a saved Foundation answer, in the Segments' order. */
export function switchedOffOfferingIds(foundation: unknown): string[] {
    const segments = asObject(foundation).segments;
    if (!Array.isArray(segments)) {
        return [];
    }
    return segments.flatMap(segment => {
        const offerings = asObject(segment).offerings;
        return Array.isArray(offerings) ? offerings.map(asObject).filter(offering => offering.inactive === true && typeof offering.id === "string").map(offering => offering.id as string) : [];
    });
}

/** The Foundation answer with the switched-off Offerings left out of their Segments; the same value where none is switched off. */
export function countedFoundation<T>(foundation: T): T {
    const off = switchedOffOfferingIds(foundation);
    if (off.length === 0) {
        return foundation;
    }
    return remembered(foundation, "foundation", () => foundationWithout(foundation));
}

/** THE SAME VALUE FOR THE SAME ANSWER: a value read without the switched-off Offerings is kept for its saved answer, so a page drawn again gets the same object
 * (an effect that follows it does not run again for nothing). */
const readBefore = new WeakMap<object, Map<string, unknown>>();

function remembered<T>(saved: T, key: string, read: () => T): T {
    if (!saved || typeof saved !== "object") {
        return read();
    }
    const kept = readBefore.get(saved) ?? new Map<string, unknown>();
    readBefore.set(saved, kept);
    if (!kept.has(key)) {
        kept.set(key, read());
    }
    return kept.get(key) as T;
}

function foundationWithout<T>(foundation: T): T {
    const source = asObject(foundation);
    return {
        ...source,
        segments: (source.segments as unknown[]).map(segment => {
            const value = asObject(segment);
            return Array.isArray(value.offerings) ? { ...value, offerings: value.offerings.filter(offering => asObject(offering).inactive !== true) } : segment;
        })
    } as T;
}

/** Whether a key names a switched-off Offering: its id, or its id and a part ("offering-…|purchase", a relationship's stage). */
const offKey = (key: string, off: ReadonlySet<string>): boolean => off.has(key) || (key.includes("|") && off.has(key.slice(0, key.indexOf("|"))));

const isIdList = (key: string, field: unknown): field is string[] =>
    (key === "offeringIds" || key === "offerings") && Array.isArray(field) && field.every(entry => typeof entry === "string");

/** Whether a card served Offerings (by id, not "every Offering") and serves none once the switched-off ones are left out. */
function servesOnlyThese(node: Record<string, unknown>, off: ReadonlySet<string>): boolean {
    const ids = node.offeringIds;
    if (!Array.isArray(ids) || ids.length === 0 || !ids.every(entry => typeof entry === "string")) {
        return false;
    }
    return (ids as string[]).every(id => off.has(id));
}

/** Whether a node is left out of what a page reads: a row kept for a switched-off Offering, or a card serving only switched-off Offerings. */
function leftOut(node: unknown, off: ReadonlySet<string>): boolean {
    if (!node || typeof node !== "object" || Array.isArray(node)) {
        return false;
    }
    const value = node as Record<string, unknown>;
    // (A Taskbook change to a switched-off Offering's session names it by `activityId`: changedSessions in taskbookPlan.ts.)
    return (typeof value.offeringId === "string" && off.has(value.offeringId)) || (typeof value.activityId === "string" && off.has(value.activityId)) || servesOnlyThese(value, off);
}

function counted(node: Json, off: ReadonlySet<string>): Json {
    if (Array.isArray(node)) {
        return node.filter(entry => !leftOut(entry, off)).map(entry => counted(entry, off));
    }
    if (!node || typeof node !== "object") {
        return node;
    }
    const out: Record<string, unknown> = {};
    for (const [key, field] of Object.entries(node as Record<string, unknown>)) {
        if (offKey(key, off)) {
            continue;
        }
        if (isIdList(key, field)) {
            out[key] = field.filter(id => !off.has(id));
        } else if (key === "offeringShares" && field && typeof field === "object" && !Array.isArray(field)) {
            out[key] = Object.fromEntries(Object.entries(field as Record<string, unknown>).filter(([id]) => !off.has(id)));
        } else {
            out[key] = counted(field, off);
        }
    }
    return out;
}

/** An answer (Customer Engagement, Infrastructure & Capability, the Financials, the Legal Entity ...) read without the given switched-off Offerings. */
export function countedAnswer<T>(value: T, off: readonly string[]): T {
    return off.length === 0 || value === undefined || value === null ? value : remembered(value, off.join(" "), () => counted(value, new Set(off)) as T);
}

/** A node's key for matching it in the saved answer: its id, else the Offering it is kept for. */
function keyOf(node: unknown): string | undefined {
    if (!node || typeof node !== "object" || Array.isArray(node)) {
        return undefined;
    }
    const value = node as Record<string, unknown>;
    const name = KEY_FIELDS.find(field => typeof value[field] === "string" && value[field] !== "");
    return name ? name + ":" + (value[name] as string) : undefined;
}

/** The fields that name an entry of a list, in the order they are tried. */
const KEY_FIELDS = ["id", "segmentId", "offeringId", "channelId"] as const;

function kept(before: Json, after: Json, off: ReadonlySet<string>): Json {
    if (Array.isArray(before) && Array.isArray(after)) {
        const afterKeys = new Map(after.map(entry => [keyOf(entry), entry] as const).filter(([key]) => key !== undefined));
        // (Each entry as saved now, matched to its saved self; an entry the page never saw is put back after the entry saved before it.)
        // (An entry with no name is matched by its place, where the list kept its length.)
        const byPlace = before.length === after.length;
        const result: unknown[] = after.map((entry, index) => {
            const key = keyOf(entry);
            const was = key ? before.find(old => keyOf(old) === key) : byPlace && keyOf(before[index]) === undefined ? before[index] : undefined;
            return was === undefined ? entry : kept(was, entry, off);
        });
        let at = 0;
        before.forEach(old => {
            const key = keyOf(old);
            if (key && afterKeys.has(key)) {
                at = result.indexOf(result.find(entry => keyOf(entry) === key)) + 1;
                return;
            }
            if (leftOut(old, off)) {
                result.splice(at, 0, old);
                at += 1;
            }
        });
        return result;
    }
    if (!before || typeof before !== "object" || Array.isArray(before) || !after || typeof after !== "object" || Array.isArray(after)) {
        return after;
    }
    const was = before as Record<string, unknown>;
    const out: Record<string, unknown> = { ...(after as Record<string, unknown>) };
    for (const [key, field] of Object.entries(was)) {
        if (offKey(key, off) && !(key in out)) {
            out[key] = field;
            continue;
        }
        if (!(key in out)) {
            // (A list or a map that held only what the switched-off Offerings held, dropped by the page as empty: put back.)
            if (onlyTheirs(field, off)) {
                out[key] = field;
            }
            continue;
        }
        if (isIdList(key, field) && isIdList(key, out[key])) {
            const now = out[key] as string[];
            const back = field.filter(id => off.has(id) && !now.includes(id));
            out[key] = back.length === 0 ? now : field.filter(id => now.includes(id) || back.includes(id)).concat(now.filter(id => !field.includes(id)));
        } else if (key === "offeringShares" && field && typeof field === "object" && out[key] && typeof out[key] === "object") {
            const now = out[key] as Record<string, unknown>;
            const back = Object.entries(field as Record<string, unknown>).filter(([id]) => off.has(id) && !(id in now));
            // (With its shares come back the split's own settings the page dropped with them, such as its basis.)
            const settings = Object.entries(field as Record<string, unknown>).filter(([name]) => name.startsWith("~") && !(name in now));
            out[key] = back.length === 0 ? now : { ...Object.fromEntries(settings), ...now, ...Object.fromEntries(back) };
        } else {
            out[key] = kept(field, out[key], off);
        }
    }
    return out;
}

/** Whether a list or a map holds something and only what switched-off Offerings hold (rows kept for them, cards serving only them, figures under their ids). */
function onlyTheirs(field: unknown, off: ReadonlySet<string>): boolean {
    if (Array.isArray(field)) {
        return field.length > 0 && field.every(entry => leftOut(entry, off));
    }
    if (field && typeof field === "object") {
        const keys = Object.keys(field);
        return keys.length > 0 && keys.every(key => offKey(key, off));
    }
    return false;
}

/** THE SAVE GUARD: what a page saves, with everything the switched-off Offerings held in the answer as saved before put back. */
export function withSwitchedOffKept<T>(before: unknown, after: T, off: readonly string[]): T {
    return off.length === 0 || before === undefined || before === null ? after : kept(before, after, new Set(off)) as T;
}

/**
 * THE SAVE GUARD OF THE FOUNDATION: a Foundation saved by a page that read it without the switched-off Offerings gets them back, in their places, in every Segment
 * that still stands. The Foundation's own page reads and saves them itself; an Offering is removed for good only from its own card, switched on.
 */
export function withSwitchedOffOfferingsKept<T>(before: unknown, after: T): T {
    const off = switchedOffOfferingIds(before);
    if (off.length === 0 || !after || typeof after !== "object" || !Array.isArray(asObject(after).segments)) {
        return after;
    }
    const segmentsBefore = (asObject(before).segments as unknown[]).map(asObject);
    let changed = false;
    const segments = (asObject(after).segments as unknown[]).map(segment => {
        const value = asObject(segment);
        const was = segmentsBefore.find(old => typeof old.id === "string" && old.id === value.id);
        if (!was || !Array.isArray(was.offerings) || !Array.isArray(value.offerings)) {
            return segment;
        }
        const now = value.offerings as unknown[];
        const ids = new Set(now.map(offering => asObject(offering).id));
        const missing = was.offerings.filter(offering => asObject(offering).inactive === true && !ids.has(asObject(offering).id));
        if (missing.length === 0) {
            return segment;
        }
        changed = true;
        // (Each back after the Offering saved before it, else first.)
        const offerings = [...now];
        for (const offering of missing) {
            const at = (was.offerings as unknown[]).indexOf(offering);
            const previous = (was.offerings as unknown[]).slice(0, at).reverse().map(entry => asObject(entry).id).find(id => offerings.some(entry => asObject(entry).id === id));
            offerings.splice(previous === undefined ? 0 : offerings.findIndex(entry => asObject(entry).id === previous) + 1, 0, offering);
        }
        return { ...value, offerings };
    });
    return changed ? { ...asObject(after), segments } as T : after;
}

