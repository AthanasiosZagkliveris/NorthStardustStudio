/* The fewest participants a class or event can run with and still cover its costs (owner, 2026-12-18 14:36 and 14:49 UTC+2; Questions 16, Classes & events). */

import { customersPerSession, type DeliveryValue } from "../DemandCapacity.ts";

/** One Offering's sale, as Cost of each Offering counts it (offeringEconomicsOf's rows). */
interface SaleOfOne {
    offeringId: string;
    price: number | null;
    direct: number;
    runningOfOne: number;
}

/**
 * THE FEWEST THAT COVER ONE SESSION ("Fewest should cover at least the class/event costs"; "if the fewest is lower than the minimum, the minimum should replace
 * the fewest and this number could not go lower"): one session's costs -- the people's hours at their cost rate and its share of the running costs, as Cost of
 * each Offering carries them for one participant, times the participants the plan counts on -- over what each place leaves (the price less what each participant
 * uses), rounded up. Null where the price leaves nothing over what a participant uses, or nothing is known.
 */
export function fewestToCover(row: SaleOfOne | undefined, delivery: DeliveryValue | undefined, people: number = customersPerSession(delivery)): number | null {
    if (!row || row.price === null) {
        return null;
    }
    const left = row.price - row.direct;
    const session = row.runningOfOne * people;
    if (!(left > 0.005) || !(session > 0.005)) {
        return null;
    }
    return Math.max(1, Math.ceil(session / left - 1e-9));
}

/** Each Offering's minimum (fewestToCover), for the Offerings delivered in sessions with participants: its first stream's sale, at the people a session `people` gives where it is known. */
export function sessionMinimums(rows: readonly SaleOfOne[], delivery: Readonly<Record<string, DeliveryValue | undefined>>, people: Readonly<Record<string, number>> = {}): Record<string, number> {
    const out: Record<string, number> = {};
    for (const row of rows) {
        if (row.offeringId in out || !delivery[row.offeringId]) {
            continue;
        }
        const least = fewestToCover(row, delivery[row.offeringId], people[row.offeringId] ?? customersPerSession(delivery[row.offeringId]));
        if (least !== null) {
            out[row.offeringId] = least;
        }
    }
    return out;
}

/** The fewest shown: as typed, raised to the minimum where it stands under it (as the price floor raises a price, raisedPrice); "" stays "". */
export function raisedFewest(typed: string, least: number | undefined): string {
    const value = Number.parseFloat(typed);
    return least !== undefined && Number.isFinite(value) && value < least ? String(least) : typed;
}

/**
 * MIN AND MAX KEPT IN ORDER (owner, 2026-12-18 23:12 UTC+2: "the max should be at least equal, but not smaller than the min. The min cannot be bigger than the max,
 * also it cannot be zero"), as a field is left: the Min is never under 1 nor under the number that covers a session's costs; a Min above the Max comes down to
 * it, unless the costs need more, when the Max rises to it; a Max under the Min rises to the Min. Empty stays empty.
 */
export function settledParticipants(min: string, max: string, least: number | undefined, left: "min" | "max"): { min: string; max: string } {
    const read = (text: string) => { const value = Number.parseFloat(text); return text.trim() !== "" && Number.isFinite(value) ? value : null; };
    const floor = Math.max(1, least ?? 1);
    let low = read(min);
    let high = read(max);
    if (low !== null) {
        low = Math.max(floor, low);
    }
    if (high !== null && high < 1) {
        high = low ?? 1;
    }
    if (low !== null && high !== null && low > high) {
        if (left === "min") {
            low = Math.max(high, floor);
            high = Math.max(high, low);
        } else {
            high = low;
        }
    }
    return { min: low === null ? min : String(low), max: high === null ? max : String(high) };
}
