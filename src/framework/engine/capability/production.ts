/**
 * PRODUCTION ON AN ACTIVITY CARD (owner, 2026-12-20 03:58 UTC+2, "Resources that run by themselves" s7): a Production activity can name the Unit a run takes
 * (a machine, a device, a booked room or a space), the Unit's hours for the card's period and its Rate (units made in hours). What it makes is whole runs
 * only: the Unit's hours over the Rate's hours, rounded down, times the Rate's units, times how many of the Unit there are (its card's Qty).
 */
import { activityHoursPeriod, routineMonthFactor } from "./activityHours.ts";
import type { OpeningHoursValue } from "./openingHours.ts";
import type { BusinessActivityProduction, BusinessActivityValue, BusinessResourceSlotValue } from "./types.ts";

/** The groups whose cards can be a Unit: each is busy for a time with each run. */
export const PRODUCTION_UNIT_GROUPS: readonly string[] = ["production-machinery", "devices-tools", "site-hire", "workshop-storage"];
/** The groups whose cards can be an input: materials take an amount a unit, utilities are named only (their own consumption prices them). */
export const PRODUCTION_INPUT_GROUPS: readonly string[] = ["materials-stock", "process-utilities"];

export function emptyProduction(): BusinessActivityProduction {
    return { unitId: "", hours: "", rateUnits: "", rateHours: "", inputs: [] };
}

/** A saved Production section, or undefined where there is none. */
export function asProduction(value: unknown): BusinessActivityProduction | undefined {
    if (typeof value !== "object" || value === null || Array.isArray(value)) {
        return undefined;
    }
    const source = value as Record<string, unknown>;
    const text = (entry: unknown) => typeof entry === "string" ? entry : typeof entry === "number" ? String(entry) : "";
    const number = (entry: unknown) => /^\d*\.?\d*$/.test(text(entry).trim()) ? text(entry).trim() : "";
    const inputs = (Array.isArray(source.inputs) ? source.inputs : []).map(text)
        .filter((id, at, all) => id === "" || all.indexOf(id) === at);
    return { unitId: text(source.unitId), hours: number(source.hours), rateUnits: number(source.rateUnits), rateHours: number(source.rateHours), inputs };
}

/** Whether the card can carry a Production section: a Production activity of Offering's Capability. */
export function productionAllowed(activity: Pick<BusinessActivityValue, "category">): boolean {
    return activity.category === "production";
}

const positive = (text: string): number | null => {
    const value = Number(text.trim());
    return text.trim() !== "" && Number.isFinite(value) && value > 0 ? value : null;
};

/** How many of the Unit there are: its card's Qty (a whole count), 1 where not said. */
function unitCount(slot: Pick<BusinessResourceSlotValue, "quantity"> | undefined): number {
    const count = slot ? Math.floor(Number(slot.quantity.trim())) : NaN;
    return Number.isFinite(count) && count > 0 ? count : 1;
}

/**
 * What a Production section makes in the card's period (whole runs only) and in an average month; null while the Unit, its hours or the Rate are missing.
 * A one-off's period is the whole card ("in all"), so it has no month figure.
 */
export function productionMakes(
    activity: Pick<BusinessActivityValue, "timing" | "frequency" | "production">,
    unit: Pick<BusinessResourceSlotValue, "quantity"> | undefined,
    openingHours?: OpeningHoursValue
): { runs: number; perPeriod: number; perMonth: number | null } | null {
    const production = activity.production;
    const hours = production ? positive(production.hours) : null;
    const units = production ? positive(production.rateUnits) : null;
    const runHours = production ? positive(production.rateHours) : null;
    if (!production || !production.unitId || !unit || hours === null || units === null || runHours === null) {
        return null;
    }
    // (A little room for typing: 6 hours over 0.42 is 14.29 runs, 14 whole ones; 20 over 4 is 5, never 4.9999.)
    const runs = Math.floor(hours / runHours + 1e-9);
    const perPeriod = runs * units * unitCount(unit);
    const perMonth = activity.timing === "one-off" ? null : Math.round(perPeriod * routineMonthFactor(activity, openingHours) * 100) / 100;
    return { runs, perPeriod, perMonth };
}

/** A count as the card says it: whole, or with two decimals (Design 2, decimals app-wide). */
const countText = (count: number): string => Number.isInteger(count)
    ? count.toLocaleString("en-GB")
    : count.toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/**
 * WHAT A PRODUCTION SECTION MAKES, in words: "Makes 6 Handwoven Throws a week, about 26 a month." The card's own line and the Business Plan's Operations say it
 * the same way (one owner); "" while productionMakes has nothing to say.
 */
export function productionMakesText(
    activity: Pick<BusinessActivityValue, "timing" | "frequency" | "endDate" | "production">,
    unit: Pick<BusinessResourceSlotValue, "quantity"> | undefined,
    offeringName: string,
    openingHours?: OpeningHoursValue
): string {
    const makes = productionMakes(activity, unit, openingHours);
    if (!makes) {
        return "";
    }
    const period = activityHoursPeriod(activity) ?? "a month";
    return "Makes " + countText(makes.perPeriod) + " " + offeringName + " " + period
        + (makes.perMonth !== null && period !== "a month" ? ", about " + countText(Math.round(makes.perMonth)) + " a month" : "") + ".";
}

/**
 * WHAT AN OFFERING'S PRODUCTION CARDS MAKE A MONTH, as its sales limit (owner's go 2026-12-20 03:58 UTC+2, the proposal's s7.3): every running routine
 * Production activity linked to it alone, with a Unit, Hrs and a Rate, added up (two printers' cards make as much as both); their Units' names. Null where
 * none says.
 */
export function productionLimit(
    capability: { offering: { activities: readonly BusinessActivityValue[]; resources: readonly BusinessResourceSlotValue[] }; openingHours?: OpeningHoursValue },
    offeringId: string
): { name: string; sales: number } | null {
    const parts = capability.offering.activities
        .filter(activity => !activity.completed && activity.timing === "routine" && activity.offeringIds.length === 1 && activity.offeringIds[0] === offeringId)
        .flatMap(activity => {
            const unit = capability.offering.resources.find(slot => slot.id === activity.production?.unitId);
            const makes = productionMakes(activity, unit, capability.openingHours);
            return makes && makes.perMonth !== null && unit ? [{ name: unit.name.trim() || "Unnamed Resource", perMonth: makes.perMonth }] : [];
        });
    return parts.length === 0 ? null : {
        name: [...new Set(parts.map(part => part.name))].join(", "),
        sales: Math.floor(parts.reduce((sum, part) => sum + part.perMonth, 0) + 1e-9)
    };
}

/** An ISO date's day number (days since 1970), or null where it is not a date. */
function dayOf(iso: string): number | null {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
    return match ? Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])) / 86_400_000 : null;
}

/** The days in an average month (365.25 / 12). */
const DAYS_A_MONTH = 30.4375;

/**
 * WHAT ONE PRODUCTION CARD HAS READY BY THE OPENING (owner's go 2026-12-21 13:45 UTC+2, "Plan: opening stock in Tiles" C1): its runs spread evenly over the
 * card's days; a run's units are ready when the run has ended and the Delivery card's Calendar Time has passed since it started, whichever comes later. A
 * one-off counts the runs ready by the Opening Date; a routine that starts before the opening counts what it makes a month over the days before it, less the
 * Calendar Time. Whole units only.
 */
export function madeBeforeOpening(
    activity: Pick<BusinessActivityValue, "timing" | "frequency" | "startDate" | "endDate" | "production">,
    unit: Pick<BusinessResourceSlotValue, "quantity"> | undefined,
    openingDate: string,
    calendarWeeks: number,
    openingHours?: OpeningHoursValue
): number {
    const opening = dayOf(openingDate);
    const start = dayOf(activity.startDate);
    const makes = productionMakes(activity, unit, openingHours);
    if (opening === null || start === null || makes === null || start >= opening) {
        return 0;
    }
    const calendar = Math.max(0, calendarWeeks) * 7;
    if (activity.timing === "one-off") {
        // (The card's days, its End date's included: 10 to 31 March is 22 days.)
        const span = Math.max(1, (dayOf(activity.endDate) ?? start) - start + 1);
        const each = makes.runs > 0 ? makes.perPeriod / makes.runs : 0;
        let ready = 0;
        for (let run = 0; run < makes.runs; run++) {
            const runStart = start + run * span / makes.runs;
            const runEnd = start + (run + 1) * span / makes.runs;
            if (Math.max(runStart + calendar, runEnd) <= opening + 1e-9) {
                ready += each;
            }
        }
        return Math.floor(ready + 1e-9);
    }
    const days = opening - calendar - start;
    return makes.perMonth === null || days <= 0 ? 0 : Math.floor(makes.perMonth * days / DAYS_A_MONTH + 1e-9);
}

/**
 * EACH OFFERING'S OPENING STOCK, in units (owner's go 2026-12-21 13:45 UTC+2, "Plan: opening stock in Tiles" C1 and C1b): only for an Offering whose Type is
 * Physical product (`physical`). Made: what its Production cards (linked to it alone) have ready by the Opening Date. Bought in or made by a supplier (it has
 * no Production card): the sales its Materials & Stock cards dated before the opening can serve, each card's Qty over what one sale needs of it (DV17, one
 * where not said), the fewest of them -- 120 raincoats and 100 boxes serve 100 sales. Materials a Production card uses are never stock of their own: their
 * cost goes into the units made. Offerings with none are left out.
 */
export function openingStock(
    capability: {
        offering: { activities: readonly BusinessActivityValue[]; resources: readonly BusinessResourceSlotValue[] };
        delivery: Readonly<Record<string, { duration?: string; needs?: Record<string, string> } | undefined>>;
        openingHours?: OpeningHoursValue;
    },
    physical: ReadonlySet<string>,
    openingDate: string
): Record<string, number> {
    const opening = dayOf(openingDate);
    if (opening === null) {
        return {};
    }
    const stock: Record<string, number> = {};
    physical.forEach(offeringId => {
        const delivery = capability.delivery[offeringId];
        const calendarWeeks = positive(delivery?.duration ?? "") ?? 0;
        const cards = capability.offering.activities.filter(activity => productionAllowed(activity) && activity.production?.unitId
            && activity.offeringIds.length === 1 && activity.offeringIds[0] === offeringId);
        if (cards.length > 0) {
            const made = cards.reduce((sum, activity) => sum + madeBeforeOpening(activity,
                capability.offering.resources.find(slot => slot.id === activity.production?.unitId), openingDate, calendarWeeks, capability.openingHours), 0);
            if (made > 0) {
                stock[offeringId] = made;
            }
            return;
        }
        const serves = capability.offering.resources
            .filter(slot => slot.group === "materials-stock" && slot.offeringIds.includes(offeringId) && (dayOf(slot.startDate) ?? opening) < opening)
            .map(slot => {
                const quantity = positive(slot.quantity) ?? 0;
                const need = positive(delivery?.needs?.[slot.id] ?? "") ?? 1;
                return Math.floor(quantity / need + 1e-9);
            });
        const least = serves.length > 0 ? Math.min(...serves) : 0;
        if (least > 0) {
            stock[offeringId] = least;
        }
    });
    return stock;
}

/**
 * SALES FROM THE STOCK FIRST (C2): each month's units, less what the opening stock still holds; what is left of the stock carries to the next month. The
 * months' units beyond the stock are what the hours and the Production cards must make.
 */
export function salesBeyondStock(volumes: readonly number[], stock: number): number[] {
    let held = Math.max(0, stock);
    return volumes.map(volume => {
        const drawn = Math.min(held, Math.max(0, volume));
        held -= drawn;
        return Math.round((volume - drawn) * 1e6) / 1e6;
    });
}

/** An ISO date as the app writes it in a sentence: 10/03/2025. */
const dateText = (iso: string): string => {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
    return match ? match[3] + "/" + match[2] + "/" + match[1] : iso;
};

/**
 * DATES THAT CANNOT WORK (owner's go 2026-12-21 13:45 UTC+2, "Plan: opening stock in Tiles" C7): what a Production card uses must be there when it starts.
 * - C7a: a running or completed Production card that starts before its Unit, one of its Inputs or the earliest Workspace card does.
 * - C7b: a Materials & Stock card whose Supplier's lead time (Lead weeks, DV13) has it arrive after the first Production card that uses it starts, or, for
 *   an Offering with no Production card, after the Opening Date.
 * Each finding names the card to change, by its id, in one sentence.
 */
export function productionDateFaults(
    capability: {
        offering: { activities: readonly BusinessActivityValue[]; resources: readonly BusinessResourceSlotValue[]; providers: readonly { id: string; name: string; leadWeeks?: string }[] };
        providers: readonly { id: string; name: string; leadWeeks?: string }[];
        resources: Readonly<Record<string, readonly { slots: readonly BusinessResourceSlotValue[] }[]>>;
    },
    openingDate: string
): { id: string; text: string }[] {
    const faults: { id: string; text: string }[] = [];
    const named = (name: string, fallback: string) => "“" + (name.trim() || fallback) + "”";
    const cards = capability.offering.activities.filter(activity => productionAllowed(activity) && activity.production && dayOf(activity.startDate) !== null);
    const workspaces = (capability.resources["workspace"] ?? []).flatMap(subsection => subsection.slots).filter(slot => dayOf(slot.startDate) !== null);
    const firstWorkspace = workspaces.length > 0 ? workspaces.reduce((first, slot) => (dayOf(slot.startDate) ?? 0) < (dayOf(first.startDate) ?? 0) ? slot : first) : undefined;
    cards.forEach(activity => {
        const starts = dayOf(activity.startDate) ?? 0;
        const uses = [
            capability.offering.resources.find(slot => slot.id === activity.production?.unitId),
            ...(activity.production?.inputs ?? []).map(id => capability.offering.resources.find(slot => slot.id === id)),
            firstWorkspace
        ];
        const late = uses.filter((slot): slot is BusinessResourceSlotValue => slot !== undefined && (dayOf(slot.startDate) ?? -Infinity) > starts);
        // (One finding a card, naming everything it starts before: "before “Floor looms” (10/03/2025) and “Yarn” (10/03/2025) start".)
        const each = late.filter((slot, at) => late.indexOf(slot) === at).map(slot => named(slot.name, "a resource") + " (" + dateText(slot.startDate) + ")");
        if (each.length > 0) {
            const list = each.length === 1 ? each[0] : each.slice(0, -1).join(", ") + " and " + each[each.length - 1];
            faults.push({
                id: activity.id,
                text: named(activity.name, "A Production card") + " starts on " + dateText(activity.startDate) + ", before " + list
                    + (each.length === 1 ? " starts" : " start") + ": change the dates."
            });
        }
    });
    const suppliers = [...capability.providers, ...capability.offering.providers];
    const opening = dayOf(openingDate);
    capability.offering.resources.filter(slot => slot.group === "materials-stock" && slot.providerId && dayOf(slot.startDate) !== null).forEach(slot => {
        const supplier = suppliers.find(entry => entry.id === slot.providerId);
        const weeks = positive(supplier?.leadWeeks ?? "");
        if (!supplier || weeks === null) {
            return;
        }
        const arrives = (dayOf(slot.startDate) ?? 0) + weeks * 7;
        const users = cards.filter(activity => activity.production?.inputs.includes(slot.id));
        const needed = users.length > 0 ? Math.min(...users.map(activity => dayOf(activity.startDate) ?? Infinity))
            : slot.offeringIds.length > 0 && opening !== null ? opening : null;
        if (needed !== null && arrives > needed + 1e-9) {
            const by = users.length > 0 ? named(users.find(activity => dayOf(activity.startDate) === needed)?.name ?? "", "its Production card") + " starts" : "the opening";
            faults.push({
                id: slot.id,
                text: named(slot.name, "A stock card") + " arrives about " + Math.ceil(arrives - needed) + " days after " + by + ", with " + named(supplier.name, "its supplier")
                    + "'s lead time of " + weeks + (weeks === 1 ? " week" : " weeks") + ": order it earlier."
            });
        }
    });
    return faults;
}
