/* Part of FinancialSustainabilityEditor.tsx (moved out as it was, 2026-11-11: the owner, "can you do them all?"; FinancialSustainabilityEditor.tsx imports it). */

import { paletteHueNamed } from "../../../framework/engine/Palette.ts";
import { type InfoPoint } from "../fields/InfoNote.tsx";

/** How to estimate each group of a revenue stream: the "i" beside its title. */
export const STREAM_HELP: Record<"price" | "volume" | "timing", InfoPoint[]> = {
    price: [
        "Start from what competitors publish (listed on Foundation) and what clients pay today to solve the same problem.",
        "Check it covers the costs of each sale and leaves enough towards the running costs: the card shows what is left from each sale.",
        "Enter prices on the basis chosen under Amounts in Settings. If you are registered, the tax you collect is not revenue.",
        "Allow for discounts: launch offers and first-client prices are common."
    ],
    volume: [
        "Few organisations sell at the normal level from the first month: a gradual build-up over 6 to 12 months is usual.",
        "For seasons (quieter summers, busy end-of-year gifts), set Build-up to Month by month and enter the months that differ.",
        "Allow for refunds and returns: a share of sales comes back."
    ],
    timing: [
        "Revenue begins after the sales cycle, the time from first contact to a signed sale: for services to businesses it is often 4 to 12 weeks.",
        "One sale often leads to another, such as a build after an audit: the later Offering is Almost ready on its Offering card, with its Ready From on Sales Forecast.",
        "Money arrives when the customer pays, which can be well after the sale: invoices are often paid 30 days after they are sent, and some later.",
        "Ask for deposits on larger projects: part at signing, the rest on completion."
    ]
};

/**
 * RETURNS ARE NOT TAKEN OFF (Questions 4, section 18; owner, 2026-12-19 16:30 UTC+2, "add a warning"): the warning on Expected Sales where the Offering is
 * goods sent to the customer (offeringIsSentGoods), whom the law lets send them back.
 */
export const RETURNS_WARNING: InfoPoint[] = [
    "Returns are not taken off: these sales count every product as kept.",
    "Customers who buy at a distance can send goods back, in the UK within 14 days of delivery. Online clothing and footwear see the most returns.",
    "To allow for them, add a cost card for refunds with the Frequency % of Rev, at the share you expect back."
];

/** Orders & Delivery's "i": asked only where the Offering has a cost per order. */
export const ORDERS_HELP: InfoPoint[] = [
    "Asked because this Offering has a cost per order, such as delivery, on Infrastructure & Capability.",
    "Items per Order shares that cost between the items in one order; the Delivery Charge is what the customer pays towards it."
];

/** Expected Monthly Revenue's own tile "i" -- the only headline tile
    that had none, sitting beside figures that all carry one. Nothing
    to cite: it is added up from the Offerings' own prices and sales,
    not read from outside the plan. */

/** The "i" of a revenue stream's Assumptions (moved from the Revenue Streams tile's "i", owner, 2026-12-16; Interface 9 s3.7). */
export const ASSUMPTIONS_HELP = ["Write down what each figure rests on: lenders read those first."];

export const SECTIONS = {
    revenue: {
        title: "Revenue",
        instructions: [
            // (The card's fields say the rest, each in its own "i": Price, Expected Sales, Begins and Payment, Assumptions; owner, 2026-12-16; Interface 9 s3.7.)
            "Each Offering has its revenue stream below."
        ],
        info: [
            { title: "Revenue", text: "Money generated through the organisation's Offerings." },
            "Funding, loans, founder capital, grants and investment are financing, and this list counts revenue only.",
            "Revenue may be zero at first. That is a valid model for an organisation under development."
        ] as InfoPoint[]
    },
    breakEven: {
        title: "Break Even",
        instructions: [
            "Read how much your organisation must sell to cover its costs, when it is expected to get there, and whether that is before its money runs out."
        ],
        info: [
            { title: "Break-Even Point", text: "The level of revenue or activity at which revenue covers costs." },
            { title: "Break-Even Time", text: "When the organisation is expected to reach that level." },
            { title: "Financial Exhaustion", text: "When available resources are expected to run out, with expected revenue included." },
            "All results are estimates based on the assumptions entered, not guarantees."
        ] as InfoPoint[]
    }
};

/**
 * The section's own palette colour: lavender for Revenue. (Break Even's teal went with its tile, a record in the Workbook since 2026-11-20: Questions 20, section 14.)
 */
export const SECTION_HUES: Record<string, number> = {
    "sustainability-revenue": paletteHueNamed("lavender")
};
