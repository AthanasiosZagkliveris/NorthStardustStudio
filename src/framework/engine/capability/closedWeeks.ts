import type { BusinessCapabilityValue } from "../answers/AnswerUtils.ts";
import { leaveDays, weekdayOf, weekdayOpen } from "./activityPlacement.ts";

/*
    CLOSED DAYS STOP SALES IN PERSON (the proposal "Busy & quiet periods in the forecast", B5; owner's go 2027-01-02 17:30 UTC+2; Questions 18 s3): a day the
    Opening Hours mark Closed (a special day), or a day every founder and member of staff is on leave (the Taskbook's Leave), sells nothing in person. Online
    and posted sales go on, and a booked session moves to the next open day, so only walk-in sales are lost (withDemand, expectedSales.ts).
*/

/** Each month ("YYYY-MM") with closed days: the share of its usual open days that are closed (0 to 1). Months with none are left out. */
export function closedMonths(capability: Pick<BusinessCapabilityValue, "openingHours" | "founders" | "offering" | "resources">): Record<string, number> {
    const hours = capability.openingHours;
    const people = [
        ...(capability.founders ?? []).map(founder => founder.datesAway),
        ...(capability.offering?.resources ?? []).filter(slot => slot.category === "hr").map(slot => slot.datesAway),
        ...(capability.resources?.["hr"] ?? []).flatMap(subsection => subsection.slots).map(slot => slot.datesAway)
    ].map(leave => leaveDays(leave));
    const closed = new Set((hours?.special ?? []).filter(day => day.closed && day.date).map(day => day.date));
    // (Every person away on the same day: the business stands closed.)
    if (people.length > 0) {
        for (const date of people[0]) {
            if (people.every(days => days.has(date))) {
                closed.add(date);
            }
        }
    }
    const byMonth: Record<string, number> = {};
    for (const date of closed) {
        if (weekdayOpen(weekdayOf(date), hours)) {
            byMonth[date.slice(0, 7)] = (byMonth[date.slice(0, 7)] ?? 0) + 1;
        }
    }
    const out: Record<string, number> = {};
    for (const [month, days] of Object.entries(byMonth)) {
        const [year, at] = month.split("-").map(Number);
        const length = new Date(Date.UTC(year, at, 0)).getUTCDate();
        let open = 0;
        for (let day = 1; day <= length; day++) {
            if (weekdayOpen(weekdayOf(month + "-" + String(day).padStart(2, "0")), hours)) {
                open++;
            }
        }
        if (open > 0) {
            out[month] = Math.min(1, days / open);
        }
    }
    return out;
}
