/*
    WHAT A NUMBER BOX ACCEPTS, in one place: every figure the Business
    System and the Legal Entity ask for keeps only what could be that
    figure. A keystroke (or a paste) that would make it something else
    is refused, and the box keeps what it had.
*/

export interface NumberLimit {
    /** The largest value the box accepts. */
    max: number;
    /** Digits after the point; 0 for a whole number. Default 2, never more (owner, 2026-12-08: "A decimal should appear only 2 digits"). */
    decimals?: number;
    /** A count of years or months, or a size in pixels, its unit standing beside the box: with up to 3 whole characters it is the square box (Design 7,
     *  TXT.SQR.001.005; Design 2 s4, Heights, "Square": "the Text Hierarchy's px boxes"). */
    unit?: "years" | "months" | "px";
    // No box takes a minus sign.
}

/** Digits after the point the box takes: the field's own, never more than 2. */
const decimalsOf = (limits: NumberLimit): number => Math.min(limits.decimals ?? 2, 2);

/**
 * THE WIDTH STEP of a number box (Design 7, VAR019 width step; Design 2 s4): picked by what its field allows, never by its page
 * (owner, 2026-12-08). The characters are the digits of its largest value, and the point with its decimals: a count of years or
 * months of up to 3 whole characters is the square; XS to six characters ("100.00"); Code to ten ("9999999.99"); S beyond.
 */
export function numberStep(limits: NumberLimit): "square" | "xs" | "code" | "s" {
    const decimals = decimalsOf(limits);
    const characters = String(Math.floor(limits.max)).length + (decimals > 0 ? decimals + 1 : 0);
    if (limits.unit && decimals === 0 && characters <= 3) {
        return "square";
    }
    return characters <= 6 ? "xs" : characters <= 10 ? "code" : "s";
}

/**
 * A number box rounds what was typed when it is left (owner, 2026-12-08: "If a user type 39.258 - it would turn 39.26"):
 * half up, to the field's decimals. A text that is not a number, or already short enough, is returned as it is; a point left
 * at the end ("12.") is dropped.
 */
export function roundedNumberText(text: string, limits: NumberLimit): string {
    const decimals = decimalsOf(limits);
    if (!/^\d*\.?\d*$/.test(text) || text === "" || text === ".") {
        return text;
    }
    if (text.endsWith(".")) {
        return text.slice(0, -1);
    }
    const typed = text.split(".")[1]?.length ?? 0;
    if (typed <= decimals) {
        return text;
    }
    const factor = 10 ** decimals;
    const rounded = Math.round((Number(text) + Number.EPSILON) * factor) / factor;
    return Math.min(rounded, limits.max).toFixed(decimals).replace(/\.$/, "");
}

/**
 * How a number shows at rest (owner, 2026-12-08: "A decimal should appear only 2 digits"): a decimal always with exactly 2
 * digits (5.5 shows as 5.50), a whole number as it is (20 stays 20). The value kept is what was typed.
 */
export function shownNumberText(text: string): string {
    return /^\d*\.\d+$/.test(text) ? Number(text).toFixed(2) : text;
}

/** The limits each kind of figure is typed within. */
export const NUMBER_LIMITS = {
    percent: { max: 100, decimals: 2 },
    /** Cancel / Month: 100% would empty the Offering in a month. */
    cancelPercent: { max: 99.9, decimals: 2 },
    /** Two decimals, as every figure (owner, 2026-12-08): three equal owners show 33.33% each and make 100% (legalEntityOwnershipComplete). */
    ownership: { max: 100, decimals: 2 },
    /** Prospects, referrals or visitors a month: an average, so 1.5 is fine. */
    perMonth: { max: 1_000_000, decimals: 2 },
    /** Bids a year: a whole count of 4 digits, XS (owner, 2026-12-12: "Agreed", the units cells' sizes). */
    bidsPerYear: { max: 9_999, decimals: 0 },
    /** Times each, units per contract. */
    perItem: { max: 9_999, decimals: 0 },
    /** The units of a resource an activity takes, and the people of a Team row that stands for several: a whole count of 4 digits (up to 9,999), the XS cell
     *  of every percent (owner, 2026-12-12: "On the resources, the units input cell should be a 4 digit (same size as the %)"; Design 7, VAR019, XS 80px). */
    rowCount: { max: 9_999, decimals: 0 },
    /** How many at once -- customers in one session, units in a batch: whole counts in the XS cell, as the card's other number cells (owner, 2026-12-10:
     *  "All the cells same size, change the last one"). */
    atOnce: { max: 9_999, decimals: 0 },
    /** Items in an average order: an average, so 2 decimals, up to 99.99, XS (owner, 2026-12-12). */
    itemsPerOrder: { max: 99.99, decimals: 2 },
    /** Sales, clients or units a month. */
    volume: { max: 1_000_000, decimals: 2 },
    money: { max: 1_000_000_000, decimals: 2 },
    /** A person's or a space's extra -- an Allowance, a Bonus, a charge -- a month or a year: up to 9,999,999.99, so its cell is the Code step and the tick, the cell and
     *  its unit stand on one row (layout rules section 8, "A field on one row, its cell at its step"; owner, 2026-11-19 13:34 UTC+2). */
    moneyExtra: { max: 9_999_999, decimals: 2 },
    /** A Settings amount -- a channel's fee per order, the capitalisation limit: up to 9,999,999.99, the Code step, so every money
     *  cell of Settings is one size (owner, 2026-12-10: "At the Settings page, all the related cells (money £) should have the same size"; Design 7, VAR019). */
    settingsMoney: { max: 9_999_999, decimals: 2 },
    /** A floated card's amount -- a Revenue Stream's Price and Delivery Charge, a funding source's Total (or Principal) Amount and Received So Far: up to
     *  9,999,999.99, the Code step, as Settings' money cells (owner, 2026-12-10: "The price cells needs to get smaller (like the settings)"; Design 7, VAR019). */
    cardMoney: { max: 9_999_999, decimals: 2 },
    /** A competitor's price for a similar offer, From and To (K15): a price a start-up compares with its own, up to 9,999,999.99, so its cells are the Code step
     *  and the range stands on one row (owner, 2026-12-09: "From, and To. Their cells need alignment, and they seem too large."). */
    competitorPrice: { max: 9_999_999, decimals: 2 },
    /** How many parts a row of the Taskbook's planner takes that day (Times, the organisation planner): a whole count up to 24, the XS cell. */
    timesDay: { max: 24, decimals: 0 },
    /** What each participant of a session uses of a material, in its own unit (DV17): up to 730, one decimal, the XS cell. (Hours are typed in the Time cell,
     *  HoursCell, hoursInput.ts.) */
    perParticipant: { max: 730, decimals: 1 },
    /** Number of payments or periods. */
    payments: { max: 600, decimals: 0 },
    months: { max: 60, decimals: 0, unit: "months" },
    /** A useful life or an amortisation period: whole years, in the square box (Design 7, TXT.SQR.001.005: years; owner, 2026-10-15 and 2026-12-08). */
    years: { max: 100, decimals: 0, unit: "years" },
    weeks: { max: 520, decimals: 1 },
    /** A delivery time in whole days: a supplier's Days to deliver and an Offering's Calendar Time (owner, 2027-01-02 19:50 UTC+2: "Change to days, do not mixed up
     *  information"), up to 999, the XS cell of every count. */
    days: { max: 999, decimals: 0 },
    /** A Custom Paid term's days after delivery: whole days up to 120, the XS cell of every count (owner, 2027-01-02: "The custom should be an input for the number of days"). */
    paidDays: { max: 120, decimals: 0 },
    /** Weeks a year away from work (Time Off, Questions 19 s4.8): up to 52, one decimal (5.6 weeks), the XS cell. */
    weeksYear: { max: 52, decimals: 1 },
    /** A Resource's or a Partner's Qty: a whole count of 4 digits, XS (owner, 2026-12-12: "Agreed"); a unit that can be split takes `measured`. */
    quantity: { max: 9_999, decimals: 0 },
    /** A count of hours, metres, litres or kWh (businessUnitIsMeasured): up to 999.99, so still the XS cell (owner, 2026-12-12). */
    measured: { max: 999.99, decimals: 2 },
    /** A text size in the Text Hierarchy: whole pixels, "px" beside the box, in the square box (Design 2 s4, Heights, "Square"). */
    pixels: { max: 120, decimals: 0, unit: "px" }
} satisfies Record<string, NumberLimit>;

function fits(text: string, limits: NumberLimit): boolean {
    const decimals = decimalsOf(limits);
    const pattern = decimals === 0
        ? /^\d+$/
        : new RegExp("^(\\d+\\.?\\d{0," + decimals + "}|\\.\\d{0," + decimals + "})$");
    return pattern.test(text) && (text === "." ? 0 : Number(text)) <= limits.max;
}

/**
 * What a number box keeps of `next`: `next` itself when it is a
 * number within the limits (or empty, or on its way to one, as "12."
 * is), rounded to the field's decimals when it has more (39.258 turns
 * into 39.26), and `previous` otherwise -- letters, a minus sign, a
 * second point or too large a value.
 *
 * A value saved before the limits existed ("1,200") can still be
 * shortened, so it can be corrected: by deleting characters from it,
 * or to digits, separators and spaces alone.
 */
export function limitedNumberText(next: string, previous: string, limits: NumberLimit): string {
    if (next === "" || fits(next, limits)) {
        return next;
    }
    // More decimals than the field takes: rounded to its own, typed or pasted (owner, 2026-12-08: "If a user type 39.258 - it would turn 39.26").
    if (decimalsOf(limits) > 0 && /^\d*\.\d+$/.test(next)) {
        const rounded = roundedNumberText(next, limits);
        if (fits(rounded, limits)) {
            return rounded;
        }
    }
    const shortening = !fits(previous, limits) && next.length < previous.length &&
        (deletedFrom(next, previous) || /^[0-9.,\s]*$/.test(next));
    return shortening ? next : previous;
}

/** Whether `shorter` is `longer` with some of its characters deleted. */
function deletedFrom(shorter: string, longer: string): boolean {
    let position = 0;
    for (const character of longer) {
        if (position < shorter.length && shorter[position] === character) {
            position++;
        }
    }
    return position === shorter.length;
}

/** The keypad a box asks for: whole numbers or decimals. */
export function numberInputMode(limits: NumberLimit): "numeric" | "decimal" {
    return decimalsOf(limits) === 0 ? "numeric" : "decimal";
}

/** What a HEX box keeps: an optional "#" and up to six hex characters. */
export function limitedHexText(next: string, previous: string): string {
    return /^#?[0-9a-f]{0,6}$/i.test(next) ? next : previous;
}
