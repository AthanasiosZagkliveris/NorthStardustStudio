/*
 * EVENT SALES COME IN THE EVENT'S MONTH (the stock line's S7; owner's go 2026-12-28 13:47 UTC+2, "start the stock line"; the doc "Stock in Tiles", section 3):
 * a fair, a market or a pop-up sells when it runs. Its places count Visitors / Event (EVENT_FIGURE), and what each run sells falls in the months of the activity
 * that runs the event: the card the channels made for "Markets, fairs and events" (A5), or the founder's own card in its place.
 */
import type { BusinessCapabilityValue, StrategyMonthValue } from "../answers/AnswerUtils.ts";
import { ACTIVITY_FREQUENCIES, type BusinessActivityValue } from "../capability/types.ts";
import { channelActivityOf } from "../channels/channelActivities.ts";

/** The card the channels make for markets, fairs and events. */
export const EVENT_ACTIVITY = "A5";

/** Whether a channel's customers come at an event: an In Person subchannel that stands under the events card (a stall, a fair, a pop-up). */
export function isEventChannel(channel: { category: string; name: string }): boolean {
    return channel.category.trim() === "In Person" && channelActivityOf(channel.category, channel.name) === EVENT_ACTIVITY;
}

/** Whether a channel hands over free samples (S8): its place counts Given Away / Month, taken from the stock. */
export function isGiftChannel(channel: { category: string; name: string }): boolean {
    return channel.category.trim() === "Samples & Trials" && channel.name.trim() === "Free Sample";
}

/**
 * When the events run: dated runs, each month's share of one run (a fair over 31 October and 1 November is half in each); or, for a card that runs every day,
 * week or month, the runs a month. Without a card, one run a month.
 * (A card running every month or more often and dated runs together are not expected: the dated runs win.)
 */
export type EventRuns = ({ dated: { month: StrategyMonthValue; share: number }[] } | { perMonth: number }) & {
    /** The runs in a year (a one-off card's run counts as one): what an average month's sales count an event's at, a twelfth of a year's. */
    perYear: number;
};

const dayOf = (iso: string): number | null => {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
    return match ? Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])) / 86_400_000 : null;
};

const monthOf = (day: number): StrategyMonthValue => {
    const date = new Date(day * 86_400_000);
    return { month: String(date.getUTCMonth() + 1).padStart(2, "0"), year: String(date.getUTCFullYear()) };
};

/** One run from `start` to `end` (both days counted): each month it touches, with its share of the run's days. */
function oneRun(start: number, end: number): { month: StrategyMonthValue; share: number }[] {
    const days = Math.max(1, end - start + 1);
    const out: { month: StrategyMonthValue; share: number }[] = [];
    for (let day = start; day <= Math.max(start, end); day++) {
        const month = monthOf(day);
        const last = out[out.length - 1];
        if (last && last.month.month === month.month && last.month.year === month.year) {
            last.share += 1 / days;
        } else {
            out.push({ month, share: 1 / days });
        }
    }
    return out;
}

/** The plan's longest reach, in years: quarterly and annual runs are listed this far from their first. */
const YEARS_LISTED = 10;

/** When an Organisation's events run (EventRuns), from its events card. */
export function eventRuns(capability: Pick<BusinessCapabilityValue, "activities" | "offering">): EventRuns {
    const cards: BusinessActivityValue[] = [...capability.activities.flatMap(category => category.activities), ...capability.offering.activities]
        .filter(activity => activity.channelActivity === EVENT_ACTIVITY && !activity.completed);
    const dated: { month: StrategyMonthValue; share: number }[] = [];
    let perMonth = 0;
    let perYear = 0;
    cards.forEach(card => {
        const start = dayOf(card.startDate);
        if (start === null) {
            return;
        }
        const end = dayOf(card.endDate);
        if (card.timing === "one-off") {
            dated.push(...oneRun(start, end ?? start));
            perYear += 1;
            return;
        }
        const step = card.frequency === "quarterly" ? 3 : card.frequency === "annually" ? 12 : 0;
        if (step === 0) {
            perMonth += ACTIVITY_FREQUENCIES.find(entry => entry.id === card.frequency)?.perMonth ?? 1;
            return;
        }
        perYear += 12 / step;
        // (A run every quarter or year, on the Start date's day, until the End date.)
        const first = new Date(start * 86_400_000);
        for (let at = 0; at < YEARS_LISTED * 12; at += step) {
            const day = Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + at, first.getUTCDate()) / 86_400_000;
            if (end !== null && day > end) {
                break;
            }
            dated.push({ month: monthOf(day), share: 1 });
        }
    });
    if (dated.length > 0) {
        return { dated, perYear };
    }
    return { perMonth: perMonth > 0 ? perMonth : 1, perYear: (perMonth > 0 ? perMonth : 1) * 12 };
}
