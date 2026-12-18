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
export function fewestToCover(row: SaleOfOne | undefined, delivery: DeliveryValue | undefined): number | null {
    if (!row || row.price === null) {
        return null;
    }
    const left = row.price - row.direct;
    const session = row.runningOfOne * customersPerSession(delivery);
    if (!(left > 0.005) || !(session > 0.005)) {
        return null;
    }
    return Math.max(1, Math.ceil(session / left - 1e-9));
}

/** Each Offering's minimum (fewestToCover), for the Offerings delivered in sessions with participants: its first stream's sale. */
export function sessionMinimums(rows: readonly SaleOfOne[], delivery: Readonly<Record<string, DeliveryValue | undefined>>): Record<string, number> {
    const out: Record<string, number> = {};
    for (const row of rows) {
        if (row.offeringId in out || !delivery[row.offeringId]) {
            continue;
        }
        const least = fewestToCover(row, delivery[row.offeringId]);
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
