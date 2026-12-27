import { asObject, asText } from "../answers/Readers.ts";
import { holidayHours, WEEKDAYS, type OpeningHoursValue, type WeekdayId } from "./openingHours.ts";
import type { DateAwayValue } from "./datesAway.ts";
import type { BusinessActivityValue } from "./types.ts";

/**
 * PLACING AN ACTIVITY'S HOURS ON DAYS (the Taskbook, T8, R1, R2; owner, 2026-12-18 09:39 UTC+2: "place the hours of each activity based on the frequency ... the
 * monthly ones on a key day"; the go 10:06 UTC+2; Workbook spec, "The section: Taskbook"; Questions 19 s4.7c). A routine comes round by its Frequency: Daily on
 * every open day; Weekly on the weekdays its hours are placed on (spread evenly over the open weekdays until placed); Monthly, Quarterly and Annually on a key
 * day. A one-off's hours spread evenly over the open days from its Start to its End until its days are placed. A working day is an open day of the Opening
 * Hours that is not a public holiday (unless Open on Public Holidays) nor a Closed special day. A day that falls on leave or on a closed holiday is Skipped; a key
 * day there moves to the nearest working day (the pay-day rule: "first" after, the rest before). Kept on the activity, by person (`placements`).
 */

/** What to do with the Hrs that run past closing time (section 4): start earlier, split them (highlighted), drop them, or move them to a chosen date. */
export type AtClosing = "" | "earlier" | "split" | "drop" | "move";

/**
 * ONE ROW OF A PLACING: where (a weekday for Weekly; a key day for Monthly, with the month of the quarter or of the year for Quarterly and Annually; a date for
 * Events & one-time; nothing for Daily, every open day), the Total Hrs that day, the Times (how many equal parts that day) and the Start of the first part.
 * Every cell is as typed ("" not typed); a row whose Total Hrs is empty places nothing.
 */
export interface PlacementSlot {
    id: string;
    day?: WeekdayId;
    on?: string;
    month?: string;
    date?: string;
    hours: string;
    times: string;
    start: string;
    atClosing?: AtClosing;
    /** The date the Hrs past closing go to, with "move". */
    moveTo?: string;
}

const weekdayId = (text: string): WeekdayId | undefined => WEEKDAYS.some(day => day.id === text) ? text as WeekdayId : undefined;

const isoDateText = (text: string): string | undefined => /^\d{4}-\d{2}-\d{2}$/.test(text) ? text : undefined;

/** The slots as saved: only what was typed. */
export function asSlots(value: unknown): PlacementSlot[] | undefined {
    if (!Array.isArray(value)) {
        return undefined;
    }
    return value.map((entry, index) => {
        const row = asObject(entry);
        const slot: PlacementSlot = { id: asText(row.id) || "slot-" + index, hours: asText(row.hours), times: asText(row.times), start: asText(row.start) };
        const day = weekdayId(asText(row.day));
        if (day) slot.day = day;
        if (asText(row.on)) slot.on = asText(row.on);
        if (asText(row.month)) slot.month = asText(row.month);
        const date = isoDateText(asText(row.date));
        if (date) slot.date = date;
        const closing = asText(row.atClosing);
        if (closing === "earlier" || closing === "split" || closing === "drop" || closing === "move") slot.atClosing = closing;
        const moveTo = isoDateText(asText(row.moveTo));
        if (moveTo) slot.moveTo = moveTo;
        return slot;
    });
}

/** Where one person's hours of an activity go: a weekly routine's hours by weekday, a key day and its month, a one-off's hours by date (each "" or absent: not placed). */
export interface ActivityPlacementValue {
    days?: Partial<Record<WeekdayId, string>>;
    /** A key day's id (KEY_DAY_OPTIONS). */
    on?: string;
    /** A quarterly routine's month of the quarter ("1" to "3"), an annual one's month ("1" to "12"). */
    month?: string;
    dates?: Record<string, string>;
    /** The Taskbook's rows (the organisation planner, taskbookPlan.ts): once arranged there, they are the placing. */
    slots?: PlacementSlot[];
}

/** The placements as saved: by person id, only what was typed. */
export function asPlacements(value: unknown): Record<string, ActivityPlacementValue> | undefined {
    if (value === undefined || value === null) {
        return undefined;
    }
    const out: Record<string, ActivityPlacementValue> = {};
    for (const [person, entry] of Object.entries(asObject(value))) {
        const row = asObject(entry);
        const placement: ActivityPlacementValue = {};
        const days = asObject(row.days);
        const dayHours = Object.fromEntries(WEEKDAYS.map(day => [day.id, asText(days[day.id])]).filter(([, hours]) => hours !== ""));
        if (Object.keys(dayHours).length) placement.days = dayHours;
        if (asText(row.on)) placement.on = asText(row.on);
        if (asText(row.month)) placement.month = asText(row.month);
        const dates = Object.fromEntries(Object.entries(asObject(row.dates)).map(([date, hours]) => [date, asText(hours)]).filter(([date, hours]) => /^\d{4}-\d{2}-\d{2}$/.test(date) && hours !== ""));
        if (Object.keys(dates).length) placement.dates = dates;
        const slots = asSlots(row.slots);
        if (slots) placement.slots = slots;
        out[person] = placement;
    }
    return Object.keys(out).length ? out : undefined;
}

const ORDINALS = [{ id: "1", word: "First" }, { id: "2", word: "Second" }, { id: "3", word: "Third" }, { id: "4", word: "Fourth" }, { id: "last", word: "Last" }] as const;

/**
 * The key days (Key days, the proposal): First and Last working day, Day 1 to 28 (29 to 31 would skip the months without them: Last day covers them, as Outlook
 * and Google do), Last day, and the first to fourth or last of each open weekday.
 */
export function keyDayOptions(openingHours: OpeningHoursValue | undefined): { id: string; label: string }[] {
    return [
        { id: "first-working", label: "First working day" },
        { id: "last-working", label: "Last working day" },
        ...Array.from({ length: 28 }, (_, index) => ({ id: "day-" + (index + 1), label: "Day " + (index + 1) })),
        { id: "last-day", label: "Last day" },
        ...ORDINALS.flatMap(ordinal => WEEKDAYS.filter(day => weekdayOpen(day.id, openingHours)).map(day => ({ id: ordinal.id + "-" + day.id, label: ordinal.word + " " + day.label })))
    ];
}

/** A key day's words ("Second Wednesday", "Day 7"), whatever the Opening Hours. */
export function keyDayLabel(on: string): string {
    const nth = /^(1|2|3|4|last)-(mon|tue|wed|thu|fri|sat|sun)$/.exec(on);
    if (nth) {
        return ORDINALS.find(ordinal => ordinal.id === nth[1])!.word + " " + WEEKDAYS.find(day => day.id === nth[2])!.label;
    }
    return keyDayOptions(undefined).find(option => option.id === on)?.label ?? "";
}

export const QUARTER_MONTHS = [{ id: "1", label: "1st month of the quarter" }, { id: "2", label: "2nd month of the quarter" }, { id: "3", label: "3rd month of the quarter" }] as const;

export const YEAR_MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"].map((label, index) => ({ id: String(index + 1), label }));

/** What a working day is: the Opening Hours and the public holidays of the Organisation's place. */
export interface PlacingContext {
    openingHours?: OpeningHoursValue;
    holidays: ReadonlySet<string>;
    /** Each public holiday's name by its date: its own line of the Opening Hours (open, its hours) is found by it. */
    holidayNames?: ReadonlyMap<string, string>;
}

const DAY = 86_400_000;

function utc(iso: string): number {
    return Date.parse(iso + "T00:00:00Z");
}

export function addDays(iso: string, days: number): string {
    return new Date(utc(iso) + days * DAY).toISOString().slice(0, 10);
}

/** The weekday of a date (Monday first, as WEEKDAYS). */
export function weekdayOf(iso: string): WeekdayId {
    return WEEKDAYS[(new Date(utc(iso)).getUTCDay() + 6) % 7].id;
}

export function weekdayOpen(day: WeekdayId, hours: OpeningHoursValue | undefined): boolean {
    return hours ? hours.days[day].open : day !== "sat" && day !== "sun";
}

/** Whether a date is a public holiday the business is closed on, or a Closed special day: a day a routine skips. */
export function closedDay(date: string, context: PlacingContext): boolean {
    const special = context.openingHours?.special.find(row => row.date === date);
    if (special) {
        return special.closed;
    }
    return context.holidays.has(date) && !holidayHours(context.openingHours, context.holidayNames?.get(date) ?? "").open;
}

/** Whether a date is a working day: an open weekday (or an open special day) that is not closed. */
export function workingDay(date: string, context: PlacingContext): boolean {
    const special = context.openingHours?.special.find(row => row.date === date);
    if (special) {
        return !special.closed;
    }
    // (A public holiday is as its own tick says, on any weekday.)
    if (context.holidays.has(date)) {
        return !closedDay(date, context);
    }
    return weekdayOpen(weekdayOf(date), context.openingHours) && !closedDay(date, context);
}

/** A day's opening and closing ("HH:MM"): its special day's, its weekday's, the Usual Hours (09:00 to 17:00 where none are set). */
export function dayHours(date: string, hours: OpeningHoursValue | undefined, holiday = ""): { from: string; to: string } {
    if (!hours) {
        return { from: "09:00", to: "17:00" };
    }
    const special = hours.special.find(row => row.date === date && !row.closed);
    // (An open public holiday keeps its own hours, else the Usual Hours: not its weekday's.)
    const own = holiday && !special ? holidayHours(hours, holiday) : null;
    if (own?.open) {
        return { from: own.from || hours.from || "09:00", to: own.to || hours.to || "17:00" };
    }
    const day = hours.days[weekdayOf(date)];
    return { from: special?.from || day.from || hours.from || "09:00", to: special?.to || day.to || hours.to || "17:00" };
}

export function iso(year: number, month: number, day: number): string {
    return year + "-" + String(month).padStart(2, "0") + "-" + String(day).padStart(2, "0");
}

export function daysIn(year: number, month: number): number {
    return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

/** Steps to the nearest day that passes, forwards or back (at most a month away; the day itself where none does). */
function nearest(date: string, forward: boolean, passes: (date: string) => boolean): string {
    for (let step = 0; step <= 31; step++) {
        const candidate = addDays(date, forward ? step : -step);
        if (passes(candidate)) {
            return candidate;
        }
    }
    return date;
}

/** The date a key day falls on in a month, on a working day: "first" moves after, the rest before. "" for an unknown key day. */
export function keyDayIn(on: string, year: number, month: number, context: PlacingContext): string {
    const working = (date: string) => workingDay(date, context);
    const last = daysIn(year, month);
    if (on === "first-working") {
        return nearest(iso(year, month, 1), true, working);
    }
    if (on === "last-working") {
        return nearest(iso(year, month, last), false, working);
    }
    if (on === "last-day") {
        return nearest(iso(year, month, last), false, working);
    }
    const day = /^day-(\d+)$/.exec(on);
    if (day) {
        return nearest(iso(year, month, Math.min(last, Number(day[1]))), false, working);
    }
    const nth = /^(1|2|3|4|last)-(mon|tue|wed|thu|fri|sat|sun)$/.exec(on);
    if (!nth) {
        return "";
    }
    const matching = Array.from({ length: last }, (_, index) => iso(year, month, index + 1)).filter(date => weekdayOf(date) === nth[2]);
    const date = nth[1] === "last" ? matching[matching.length - 1] : matching[Number(nth[1]) - 1];
    return nearest(date, nth[1] === "1", working);
}

/** One day of an activity's hours for one person. */
interface PlacedDay {
    date: string;
    activityId: string;
    personId: string;
    hours: number;
    /** "HH:MM", worked out by `timeTheDays`. */
    start: string;
    end: string;
    /** Not worked: the person's leave, or a public holiday or a Closed special day. */
    skipped?: "leave" | "holiday";
    /** Placed on a weekday the Opening Hours keep closed. */
    outside?: boolean;
    /** The hours of a key day that ran past its closing time, carried on to this next working day (and the next, until they are placed). */
    carried?: boolean;
}

/** The days a person is on leave, each date once. */
export function leaveDays(leave: readonly DateAwayValue[] | undefined): Set<string> {
    const days = new Set<string>();
    for (const row of leave ?? []) {
        if (!row.from) continue;
        const to = row.to && row.to >= row.from ? row.to : row.from;
        for (let date = row.from, guard = 0; date <= to && guard < 400; date = addDays(date, 1), guard++) days.add(date);
    }
    return days;
}

function number(text: string | undefined): number {
    const value = Number.parseFloat(text ?? "");
    return Number.isFinite(value) && value > 0 ? value : 0;
}

/** A weekly routine's hours on each weekday: as placed, else spread evenly over the open weekdays. */
function weeklyDays(hours: number, placement: ActivityPlacementValue | undefined, openingHours: OpeningHoursValue | undefined): Partial<Record<WeekdayId, number>> {
    const placed = Object.entries(placement?.days ?? {}).map(([day, text]) => [day, number(text)] as const).filter(([, value]) => value > 0);
    if (placed.length) {
        return Object.fromEntries(placed);
    }
    const open = WEEKDAYS.filter(day => weekdayOpen(day.id, openingHours));
    return Object.fromEntries(open.map(day => [day.id, hours / Math.max(1, open.length)]));
}

/** A one-off's hours on each date: as placed, else spread evenly over the working days from its Start to its End that the person is not on leave. */
export function oneOffDates(activity: Pick<BusinessActivityValue, "startDate" | "endDate">, hours: number, placement: ActivityPlacementValue | undefined, context: PlacingContext, away: ReadonlySet<string>): Record<string, number> {
    const placed = Object.entries(placement?.dates ?? {}).map(([date, text]) => [date, number(text)] as const).filter(([, value]) => value > 0);
    if (placed.length) {
        return Object.fromEntries(placed);
    }
    const start = activity.startDate;
    if (!start) {
        return {};
    }
    const end = activity.endDate && activity.endDate >= start ? activity.endDate : start;
    const days: string[] = [];
    for (let date = start, guard = 0; date <= end && guard < 800; date = addDays(date, 1), guard++) {
        if (workingDay(date, context) && !away.has(date)) days.push(date);
    }
    if (!days.length) {
        days.push(start);
    }
    return Object.fromEntries(days.map(date => [date, hours / days.length]));
}

/** A routine's key day as placed (the First working day where none is), and the month it comes in for a quarterly or annual routine. */
function keyDayOf(activity: Pick<BusinessActivityValue, "frequency" | "startDate">, placement: ActivityPlacementValue | undefined): { on: string; month: number } {
    const fallback = activity.frequency === "annually" ? Number(activity.startDate.slice(5, 7)) || 1 : 1;
    const month = Number(placement?.month) || fallback;
    return { on: placement?.on || "first-working", month: activity.frequency === "quarterly" ? Math.min(3, month) : month };
}

/**
 * Every day of one activity's hours for one person between two dates (both included), before their times are worked out. A routine runs from its Start date
 * to its Ended on date when Completed; a one-off from its Start to its End.
 */
export function placeActivity(activity: BusinessActivityValue, personId: string, from: string, to: string, context: PlacingContext, away: ReadonlySet<string>): PlacedDay[] {
    const hours = number(activity.hours?.[personId]);
    if (!hours || !activity.performerIds.includes(personId) || !activity.startDate) {
        return [];
    }
    const placement = activity.placements?.[personId];
    const out: PlacedDay[] = [];
    const day = (date: string, value: number, extra: Partial<PlacedDay> = {}): PlacedDay => ({ date, activityId: activity.id, personId, hours: value, start: "", end: "", ...extra });
    if (activity.timing === "one-off") {
        for (const [date, value] of Object.entries(oneOffDates(activity, hours, placement, context, away))) {
            if (date >= from && date <= to) out.push(day(date, value, away.has(date) ? { skipped: "leave" } : {}));
        }
        return out.sort((a, b) => a.date.localeCompare(b.date));
    }
    const first = activity.startDate > from ? activity.startDate : from;
    const last = (activity.completed || activity.endsOn) && activity.endDate && activity.endDate < to ? activity.endDate : to;
    if (first > last) {
        return [];
    }
    if (activity.frequency === "daily" || activity.frequency === "weekly") {
        const each = activity.frequency === "daily"
            ? Object.fromEntries(WEEKDAYS.filter(entry => weekdayOpen(entry.id, context.openingHours)).map(entry => [entry.id, hours]))
            : weeklyDays(hours, placement, context.openingHours);
        for (let date = first, guard = 0; date <= last && guard < 4000; date = addDays(date, 1), guard++) {
            const value = each[weekdayOf(date)];
            if (!value) continue;
            const special = context.openingHours?.special.find(row => row.date === date);
            const skipped = closedDay(date, context) ? "holiday" as const : away.has(date) ? "leave" as const : undefined;
            out.push(day(date, value, {
                ...(skipped ? { skipped } : {}),
                ...(!special && !weekdayOpen(weekdayOf(date), context.openingHours) ? { outside: true } : {})
            }));
        }
        return out;
    }
    const step = activity.frequency === "monthly" ? 1 : activity.frequency === "quarterly" ? 3 : activity.frequency === "annually" ? 12 : 0;
    if (!step) {
        return [];
    }
    const { on, month } = keyDayOf(activity, placement);
    // (From the month before the first, as a key day can move back into it, to the month after the last.)
    let year = Number(first.slice(0, 4));
    let at = Number(first.slice(5, 7)) - 1;
    const lastYear = Number(last.slice(0, 4));
    const lastMonth = Number(last.slice(5, 7)) + 1;
    for (let guard = 0; guard < 600 && (year < lastYear || (year === lastYear && at <= lastMonth)); guard++, at++) {
        if (at < 1) { at += 12; year -= 1; }
        if (at > 12) { at -= 12; year += 1; }
        const comes = step === 1 || (step === 3 ? (at - 1) % 3 === month - 1 : at === month);
        if (!comes) continue;
        let date = keyDayIn(on, year, at, context);
        if (!date) continue;
        if (away.has(date)) {
            date = nearest(date, on === "first-working" || on.startsWith("1-"), candidate => workingDay(candidate, context) && !away.has(candidate));
        }
        if (date < first || date > last) continue;
        // (Hours past the day's closing run on to the next working day: timeTheDays carries them.)
        out.push(day(date, hours));
    }
    return out;
}

export function minutes(time: string): number {
    const [hours, mins] = time.split(":").map(Number);
    return hours * 60 + mins;
}

export function clock(total: number): string {
    // (Rounded to the minute first, so 12:59.6 reads 13:00, never "12:60".)
    const bounded = Math.max(0, Math.min(Math.round(total), 24 * 60 - 1));
    return String(Math.floor(bounded / 60)).padStart(2, "0") + ":" + String(bounded % 60).padStart(2, "0");
}

/**
 * The times of one person's days (T9): each activity starts at its own Start Time, else the person's Usual Start, else the day's opening; those that share a
 * start run one after the other in the cards' order (`order`). A key day's hours past the day's closing run on to the next working day, from its opening.
 */
export function timeTheDays(days: readonly PlacedDay[], order: readonly BusinessActivityValue[], usualStart: string, context: PlacingContext, keyDayIds: ReadonlySet<string>): PlacedDay[] {
    const rank = new Map(order.map((activity, index) => [activity.id, index]));
    const startOf = (entry: PlacedDay) => order[rank.get(entry.activityId) ?? -1]?.startTimes?.[entry.personId] || usualStart || dayHours(entry.date, context.openingHours, context.holidayNames?.get(entry.date)).from;
    const carried: PlacedDay[] = [];
    const out: PlacedDay[] = [];
    const byDate = new Map<string, PlacedDay[]>();
    for (const entry of days) {
        (byDate.get(entry.date) ?? byDate.set(entry.date, []).get(entry.date)!).push(entry);
    }
    for (const [date, entries] of [...byDate.entries()].sort(([a], [b]) => a.localeCompare(b))) {
        const next = new Map<string, number>();
        const close = minutes(dayHours(date, context.openingHours, context.holidayNames?.get(date)).to);
        for (const entry of [...entries].sort((a, b) => (rank.get(a.activityId) ?? 0) - (rank.get(b.activityId) ?? 0))) {
            if (entry.skipped) {
                out.push({ ...entry, start: "", end: "" });
                continue;
            }
            const start = startOf(entry);
            const begin = next.get(start) ?? minutes(start);
            let end = begin + entry.hours * 60;
            if (keyDayIds.has(entry.activityId) && end > close && begin < close && !entry.carried) {
                let rest = (end - close) / 60;
                end = close;
                out.push({ ...entry, hours: entry.hours - rest, start: clock(begin), end: clock(end) });
                // (On to the next working days, each from its opening to its closing, until the hours are placed.)
                for (let on = date, guard = 0; rest > 0 && guard < 60; guard++) {
                    on = nearest(addDays(on, 1), true, candidate => workingDay(candidate, context));
                    const { from: opening, to: closing } = dayHours(on, context.openingHours, context.holidayNames?.get(on));
                    const room = Math.max(0.25, (minutes(closing) - minutes(opening)) / 60);
                    const part = Math.min(rest, room);
                    carried.push({ ...entry, date: on, hours: part, carried: true, start: opening, end: clock(minutes(opening) + part * 60) });
                    rest -= part;
                }
            } else {
                out.push({ ...entry, start: clock(begin), end: clock(end) });
            }
            next.set(start, end);
        }
    }
    return [...out, ...carried].sort((a, b) => a.date.localeCompare(b.date) || a.start.localeCompare(b.start));
}

/** A session Offering's day in the week (the Taskbook; owner, 2026-12-18 09:59 UTC+2, "there are workshops every Saturday"), and whether its people take it by turn. */
export interface SessionPlacementValue {
    day: WeekdayId | "";
    byTurn: boolean;
}

export function asSessionPlacements(value: unknown): Record<string, SessionPlacementValue> | undefined {
    if (value === undefined || value === null) {
        return undefined;
    }
    const out: Record<string, SessionPlacementValue> = {};
    for (const [offering, entry] of Object.entries(asObject(value))) {
        const row = asObject(entry);
        const day = asText(row.day);
        out[offering] = { day: WEEKDAYS.some(option => option.id === day) ? day as WeekdayId : "", byTurn: row.byTurn === true };
    }
    return Object.keys(out).length ? out : undefined;
}

/** The number of the week a date is in (whole weeks since Monday 5 January 1970), for whose turn a session is. */
function weekNumber(date: string): number {
    return Math.floor((utc(date) - utc("1970-01-05")) / (7 * DAY));
}

/**
 * A session Offering's days (Workshops each Saturday): one session a week on its day from `from` to `to`, starting at the day's opening. Each person takes
 * their own hours of the Delivery card; by turn, one person a week takes them all, in the card's order. A closed holiday skips the session; leave skips that
 * person's hours.
 */
export function placeSessions(offeringId: string, session: SessionPlacementValue, hours: Record<string, string>, from: string, to: string, context: PlacingContext, away: (personId: string) => ReadonlySet<string>): PlacedDay[] {
    const people = Object.entries(hours).map(([person, text]) => [person, number(text)] as const).filter(([, value]) => value > 0);
    if (!session.day || !people.length || from > to) {
        return [];
    }
    const total = people.reduce((sum, [, value]) => sum + value, 0);
    const out: PlacedDay[] = [];
    let date = from;
    while (weekdayOf(date) !== session.day) date = addDays(date, 1);
    for (let guard = 0; date <= to && guard < 600; date = addDays(date, 7), guard++) {
        const opening = dayHours(date, context.openingHours, context.holidayNames?.get(date)).from;
        const takers = session.byTurn && people.length > 1 ? [[people[weekNumber(date) % people.length][0], total] as const] : people;
        for (const [person, value] of takers) {
            const skipped = closedDay(date, context) ? "holiday" as const : away(person).has(date) ? "leave" as const : undefined;
            out.push({ date, activityId: offeringId, personId: person, hours: value, start: skipped ? "" : opening, end: skipped ? "" : clock(minutes(opening) + value * 60), ...(skipped ? { skipped } : {}) });
        }
    }
    return out;
}

/** A length of time in the app's time style, hh:mm with the word, as the Time cell and every total show it (owner, 2026-12-21: "it should follow the app's time
    style"): "00:50 hours", "01:00 hour". */
function hoursPhrase(hours: number): string {
    const minutes = Math.round(hours * 60);
    const text = String(Math.floor(minutes / 60)).padStart(2, "0") + ":" + String(minutes % 60).padStart(2, "0");
    return text + (minutes === 60 ? " hour" : " hours");
}

/**
 * Where one person's hours of an activity go, in one line for the Activity card (the proposal: "the card shows them in one line ... with a link to the
 * Taskbook"): "Tuesday 02:00 hours, Wednesday 01:00 hour, from 14:00" (hh:mm, the app's time style); "First working day, from 10:00"; "Every open day"; "" with nothing to say.
 */
export function placementText(activity: BusinessActivityValue, personId: string): string {
    const hours = number(activity.hours?.[personId]);
    if (!hours || !activity.timing) {
        return "";
    }
    const placement = activity.placements?.[personId];
    // (Arranged in the Taskbook's rows: each row's when, its Hrs and its own Start.)
    if (placement?.slots) {
        return placement.slots.filter(slot => number(slot.hours) > 0).map(slot => {
            const when = slot.day ? WEEKDAYS.find(day => day.id === slot.day)!.label
                : slot.date ? slot.date.split("-").reverse().join("/")
                    : slot.on ? keyDayLabel(slot.on) + (slot.month && activity.frequency === "quarterly" ? ", " + (QUARTER_MONTHS[Number(slot.month) - 1]?.label ?? "") : slot.month && activity.frequency === "annually" ? ", " + (YEAR_MONTHS[Number(slot.month) - 1]?.label ?? "") : "")
                        : activity.frequency === "daily" ? "Every open day" : "No day chosen";
            return when + " " + hoursPhrase(number(slot.hours)) + (slot.start ? " from " + slot.start : "");
        }).join(", ");
    }
    let where = "";
    if (activity.timing === "one-off") {
        const dates = Object.entries(placement?.dates ?? {}).filter(([, text]) => number(text) > 0).sort(([a], [b]) => a.localeCompare(b));
        where = dates.length ? dates.map(([date, text]) => date.split("-").reverse().join("/") + " " + hoursPhrase(number(text))).join(", ") : "Spread over its open days";
    } else if (activity.frequency === "daily") {
        where = "Every open day";
    } else if (activity.frequency === "weekly") {
        const days = WEEKDAYS.filter(day => number(placement?.days?.[day.id]) > 0);
        where = days.length ? days.map(day => day.label + " " + hoursPhrase(number(placement?.days?.[day.id]))).join(", ") : "Spread over the open days";
    } else if (["monthly", "quarterly", "annually"].includes(activity.frequency)) {
        const { on, month } = keyDayOf(activity, placement);
        where = keyDayLabel(on)
            + (activity.frequency === "quarterly" ? ", " + QUARTER_MONTHS[month - 1].label : activity.frequency === "annually" ? ", " + YEAR_MONTHS[month - 1].label : "");
    }
    const start = activity.startTimes?.[personId];
    return where + (where && start ? ", from " + start : "");
}
