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
