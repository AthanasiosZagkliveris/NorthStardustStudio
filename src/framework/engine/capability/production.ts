/**
 * PRODUCTION ON AN ACTIVITY CARD (owner, 2026-12-20 03:58 UTC+2, "Resources that run by themselves" s7; rebuilt on his go 2026-12-22 03:29 UTC+2,
 * "Production activity cards: improvement plan"): a Production activity names the Unit its runs take (a machine, a device, a booked room or a space), the
 * Unit's hours for the card's period beside it, more of the same Unit or helper machines in further rows, and the Inputs each unit uses up. The machine's own
 * card holds how it works (`machine`): what it uses an hour, who works it and its Production rate for each Offering. What a card makes is whole runs only,
 * except a run longer than the hours it has, which gives a steady flow.
 */
import { activityHoursPeriod, routineMonthFactor } from "./activityHours.ts";
import type { OpeningHoursValue } from "./openingHours.ts";
import type { BusinessActivityProduction, BusinessActivityValue, BusinessMachineValue, BusinessMachineWorks, BusinessRateTime, BusinessResourceSlotValue } from "./types.ts";

/** The groups whose cards can be a Unit: each is busy for a time with each run. */
export const PRODUCTION_UNIT_GROUPS: readonly string[] = ["production-machinery", "devices-tools", "site-hire", "workshop-storage"];
/** The groups whose cards say how the machine works (`machine`): the machines and the devices. Spaces ask none of it. */
export const MACHINE_GROUPS: readonly string[] = ["production-machinery", "devices-tools"];
/**
 * The groups whose cards can be an input: what each unit uses up, an amount a unit (the plan's "Resources on a Production card"): materials, a service
 * called for each unit (one image call a portrait) and a licence priced for each copy. Process Utilities are no input: they follow the Units' hours.
 */
export const PRODUCTION_INPUT_GROUPS: readonly string[] = ["materials-stock", "platforms-apis", "licences"];

/** The answers of "Who works it?", in the order the card shows them. */
export const MACHINE_WORKS: readonly { id: Exclude<BusinessMachineWorks, "">; label: string }[] = [
    { id: "one", label: "One person at a time" },
    { id: "crew", label: "A crew together" },
    { id: "shared", label: "Shared by several" },
    { id: "self", label: "Runs by itself" }
];

/** The times a Production rate is given in, and their hours (a month is 730 hours, as the Taskbook's; no Years). */
export const RATE_TIMES: readonly { id: BusinessRateTime; label: string; hours: number }[] = [
    { id: "mins", label: "Mins", hours: 1 / 60 },
    { id: "hrs", label: "Hrs", hours: 1 },
    { id: "days", label: "Days", hours: 24 },
    { id: "weeks", label: "Weeks", hours: 168 },
    { id: "months", label: "Months", hours: 730 }
];

export function emptyProduction(): BusinessActivityProduction {
    return { unitId: "", hours: "", rateUnits: "", rateHours: "", inputs: [] };
}

export function emptyMachine(): BusinessMachineValue {
    return { powered: false, uses: [], works: "", crew: "", upTo: "", mixed: "", rated: false, rates: {}, floor: "" };
}

const textOf = (entry: unknown) => typeof entry === "string" ? entry : typeof entry === "number" ? String(entry) : "";
const numberOf = (entry: unknown) => /^\d*\.?\d*$/.test(textOf(entry).trim()) ? textOf(entry).trim() : "";
const objectOf = (entry: unknown): Record<string, unknown> => typeof entry === "object" && entry !== null && !Array.isArray(entry) ? entry as Record<string, unknown> : {};

/** A saved Production section, or undefined where there is none. */
export function asProduction(value: unknown): BusinessActivityProduction | undefined {
    if (typeof value !== "object" || value === null || Array.isArray(value)) {
        return undefined;
    }
    const source = value as Record<string, unknown>;
    const inputs = (Array.isArray(source.inputs) ? source.inputs : []).map(textOf)
        .filter((id, at, all) => id === "" || all.indexOf(id) === at);
    const unitId = textOf(source.unitId);
    const rows = (Array.isArray(source.more) ? source.more : []).map(entry => {
        const row = objectOf(entry);
        return { id: textOf(row.id), hours: numberOf(row.hours), ...(row.linked === true ? { linked: true } : {}) };
    });
    // (Another of the same Unit was a row of its own until 2026-12-22; it is the Unit's Qty now, each running the Unit's Hrs.)
    const same = unitId === "" ? 0 : rows.filter(row => row.id === unitId).length;
    const more = rows.filter(row => unitId === "" || row.id !== unitId);
    const qty = numberOf(source.qty) || (same > 0 ? String(same + 1) : "");
    return {
        unitId, hours: numberOf(source.hours), rateUnits: numberOf(source.rateUnits), rateHours: numberOf(source.rateHours), inputs,
        ...(more.length > 0 ? { more } : {}),
        ...(qty ? { qty } : {})
    };
}

/** A machine's saved facts, or undefined where none is answered. */
export function asMachine(value: unknown): BusinessMachineValue | undefined {
    if (typeof value !== "object" || value === null || Array.isArray(value)) {
        return undefined;
    }
    const source = value as Record<string, unknown>;
    const works = textOf(source.works);
    const mixed = textOf(source.mixed);
    const rates: BusinessMachineValue["rates"] = {};
    Object.entries(objectOf(source.rates)).forEach(([offeringId, entry]) => {
        const rate = objectOf(entry);
        const per = textOf(rate.per);
        rates[offeringId] = { units: numberOf(rate.units), time: numberOf(rate.time), per: RATE_TIMES.some(time => time.id === per) ? per as BusinessRateTime : "hrs" };
    });
    return {
        powered: source.powered === true,
        uses: (Array.isArray(source.uses) ? source.uses : []).map(entry => {
            const row = objectOf(entry);
            return { id: textOf(row.id), amount: numberOf(row.amount) };
        }),
        works: MACHINE_WORKS.some(entry => entry.id === works) ? works as BusinessMachineWorks : "",
        crew: numberOf(source.crew),
        upTo: numberOf(source.upTo),
        mixed: mixed === "yes" || mixed === "no" ? mixed : "",
        rated: source.rated === true,
        rates,
        floor: numberOf(source.floor)
    };
}

/** The one Offering-made card that runs a machine: Make the products. */
const OFFERING_MADE_PRODUCTION = "make";

/**
 * Whether the card can carry a Production section: a Production activity of Offering's Capability. Of the cards an Offering makes, only Make the
 * products runs a machine, so the others (Suppliers & stock, Prepare the service, Deliver the session, the software and the writing) offer none (owner, 2026-12-27 11:25 UTC+2,
 * "The offering generated activity cards that do not require production (with machine), they should not have it as option").
 */
export function productionAllowed(activity: Pick<BusinessActivityValue, "category" | "offeringActivity">): boolean {
    const made = activity.offeringActivity ?? "";
    return activity.category === "production" && (made === "" || made.startsWith(OFFERING_MADE_PRODUCTION + ":"));
}

const positive = (text: string): number | null => {
    const value = Number(text.trim());
    return text.trim() !== "" && Number.isFinite(value) && value > 0 ? value : null;
};

/** How many of the Unit there are: its card's Qty (a whole count), 1 where not said. */
export function unitCount(slot: Pick<BusinessResourceSlotValue, "quantity"> | undefined): number {
    const count = slot ? Math.floor(Number(slot.quantity.trim())) : NaN;
    return Number.isFinite(count) && count > 0 ? count : 1;
}

/**
 * WHETHER A UNIT HAS HRS OF ITS OWN (the plan's rule 7): a powered machine or device, a booked room or a space does; a machine worked by hand or foot (its
 * card says how it works, and needs no electricity, gas or fuel) does not -- the people of the card's Team carry it.
 */
export function unitHasHours(slot: (Pick<BusinessResourceSlotValue, "machine"> & Partial<Pick<BusinessResourceSlotValue, "group">>) | undefined): boolean {
    return !(slot?.machine && !slot.machine.powered) && !(slot && SPACE_UNIT_GROUPS.includes(slot.group ?? ""));
}

/** A Unit that is a space, not a machine (a drying room, a cellar of casks): it holds the work the whole run, so it takes no Hrs (the plan's "Settled" 1). */
const SPACE_UNIT_GROUPS: readonly string[] = ["workshop-storage"];

/** A Unit busy the whole period with nobody at it: a machine that runs by itself and needs nothing to work, or a space. */
function holdsTheWholePeriod(unit: Pick<BusinessResourceSlotValue, "machine"> & Partial<Pick<BusinessResourceSlotValue, "group">>): boolean {
    return unit.machine?.works === "self" || SPACE_UNIT_GROUPS.includes(unit.group ?? "");
}

/** How many of the Unit the card runs: its Qty cell, whole, at least one and never more than the Unit's card holds (`unitQty`, where known). */
export function productionQty(production: Pick<BusinessActivityProduction, "qty">, unitQty?: number): number {
    const typed = Math.floor(Number((production.qty ?? "").trim()));
    const qty = Number.isFinite(typed) && typed > 0 ? typed : 1;
    return unitQty === undefined ? qty : Math.max(1, Math.min(qty, unitQty));
}

/**
 * A Unit row as the card holds it: the Unit, once for each of its Qty (each runs the Unit's Hrs), then the helpers; a linked helper's Hrs are the Unit's.
 */
function productionRows(production: BusinessActivityProduction, resources?: readonly Pick<BusinessResourceSlotValue, "id" | "quantity">[]): { id: string; hours: string; linked: boolean; first: boolean }[] {
    const unit = resources?.find(slot => slot.id === production.unitId);
    const qty = productionQty(production, unit ? unitCount(unit) : undefined);
    return [
        ...Array.from({ length: qty }, (_, at) => ({ id: production.unitId, hours: production.hours, linked: false, first: at === 0 })),
        ...(production.more ?? []).map(row => ({ id: row.id, hours: row.linked ? production.hours : row.hours, linked: row.linked === true, first: false }))
    ];
}

/**
 * A CARD'S UNIT LANES IN THE TASKBOOK (the plan's task 10): each row with Hrs of its own is a lane -- another of the same Unit is "<id>#2", "<id>#3" --;
 * a linked helper runs inside the first row's blocks and a hand machine's hours are its people's, so neither has a lane.
 */
export function productionLanes(
    production: BusinessActivityProduction,
    resources: readonly Pick<BusinessResourceSlotValue, "id" | "machine" | "quantity">[]
): { lane: string; id: string; copy: number; hours: string }[] {
    const seen: Record<string, number> = {};
    return productionRows(production, resources).flatMap(row => {
        if (!row.id || row.linked || !unitHasHours(resources.find(slot => slot.id === row.id))) {
            return [];
        }
        const copy = (seen[row.id] ?? 0) + 1;
        seen[row.id] = copy;
        return [{ lane: copy === 1 ? row.id : row.id + "#" + copy, id: row.id, copy, hours: row.hours }];
    });
}

/**
 * THE RATE A CARD MAKES AT (the plan's rule 5): the Unit's card's Production rate for the card's Offering, in hours; an older card with none keeps the Rate
 * typed on it. Null while neither says.
 */
export function productionRate(
    activity: Pick<BusinessActivityValue, "production"> & Partial<Pick<BusinessActivityValue, "offeringIds">>,
    unit: Pick<BusinessResourceSlotValue, "machine"> | undefined
): { units: number; hours: number; fromCard: boolean } | null {
    const offeringId = activity.offeringIds?.length === 1 ? activity.offeringIds[0] : "";
    const rate = unit?.machine?.rated ? unit.machine.rates[offeringId] : undefined;
    if (rate) {
        const units = positive(rate.units);
        const time = positive(rate.time);
        const per = RATE_TIMES.find(entry => entry.id === rate.per)?.hours ?? 1;
        return units !== null && time !== null ? { units, hours: time * per, fromCard: true } : null;
    }
    const units = positive(activity.production?.rateUnits ?? "");
    const hours = positive(activity.production?.rateHours ?? "");
    return units !== null && hours !== null && !unit?.machine ? { units, hours, fromCard: false } : null;
}

/** A machine card's run time for an Offering, in words: "12 Hrs", "3 Days" ("" where it has none). */
export function rateTimeWords(unit: Pick<BusinessResourceSlotValue, "machine">, offeringId: string): string {
    const rate = unit.machine?.rates[offeringId];
    return rate && rate.time.trim() ? rate.time.trim() + " " + (RATE_TIMES.find(entry => entry.id === rate.per)?.label ?? "Hrs") : "";
}

/** What the figures read of a Production card. */
type ProductionCard = Pick<BusinessActivityValue, "timing" | "frequency" | "production"> & Partial<Pick<BusinessActivityValue, "startDate" | "endDate" | "offeringIds" | "performerIds" | "hours">>;

/** The hours of the card's period (a day 24 ... a year 8,760; a one-off its days, its End date's included). */
function periodHours(activity: ProductionCard): number {
    if (activity.timing === "one-off") {
        const start = dayOf(activity.startDate ?? "");
        const end = dayOf(activity.endDate ?? "");
        return start !== null && end !== null && end >= start ? (end - start + 1) * 24 : 24;
    }
    return ({ daily: 24, weekly: 168, monthly: 730, quarterly: 2190, annually: 8760 } as Record<string, number>)[activity.frequency] ?? 730;
}

/** The runs some hours hold: whole runs, or a steady share of one where the run is longer than the hours (rule 10). */
const runsIn = (hours: number, runHours: number): number => runHours > hours + 1e-9 ? hours / runHours : Math.floor(hours / runHours + 1e-9);

/**
 * What a Production section makes in the card's period and in an average month; null while the Unit or its rate, or the hours that drive it, are missing.
 * A one-off's period is the whole card ("in all"), so it has no month figure. (The plan's rule 10.)
 * - A Unit with Hrs: the whole runs of each row of the Unit (another of the same Unit is a row of its own), added up; helpers add nothing. An older card
 *   with one row and no machine facts counts its Qty, as before.
 * - A hand machine: each person's whole runs in their Hrs, added up; a crew's runs are the Team's hours over the crew.
 * - A machine that needs no one and nothing (fermenting crocks): busy the whole period, a steady flow, times its Qty.
 */
export function productionMakes(
    activity: ProductionCard,
    unit: (Pick<BusinessResourceSlotValue, "quantity" | "machine"> & Partial<Pick<BusinessResourceSlotValue, "group">>) | undefined,
    openingHours?: OpeningHoursValue
): { runs: number; perPeriod: number; perMonth: number | null } | null {
    const production = activity.production;
    if (!production || !production.unitId || !unit) {
        return null;
    }
    const rate = productionRate(activity, unit);
    if (!rate) {
        return null;
    }
    let runs: number;
    let count = 1;
    if (unitHasHours(unit)) {
        const rows = productionRows(production, [{ id: production.unitId, quantity: unit.quantity }]).filter(row => row.id === production.unitId);
        const hours = rows.map(row => positive(row.hours));
        if (hours.every(value => value === null)) {
            return null;
        }
        runs = hours.reduce<number>((sum, value) => sum + (value === null ? 0 : runsIn(value, rate.hours)), 0);
        if (!unit.machine && rows.length === 1) {
            count = unitCount(unit);
        }
    } else if (holdsTheWholePeriod(unit)) {
        runs = periodHours(activity) / rate.hours;
        // (Each of the Units the card runs, its Qty cell where typed; else every one its card holds, as before the cell.)
        count = (production.qty ?? "").trim() ? productionQty(production, unitCount(unit)) : unitCount(unit);
    } else {
        const people = (activity.performerIds ?? []).map(id => positive(activity.hours?.[id] ?? "")).filter((value): value is number => value !== null);
        if (people.length === 0) {
            return null;
        }
        const crew = unit.machine?.works === "crew" ? positive(unit.machine.crew) ?? 1 : 1;
        runs = crew > 1
            ? runsIn(people.reduce((sum, value) => sum + value, 0) / crew, rate.hours)
            : people.reduce((sum, value) => sum + runsIn(value, rate.hours), 0);
    }
    const perPeriod = Math.round(runs * rate.units * count * 100) / 100;
    const perMonth = activity.timing === "one-off" ? null : Math.round(perPeriod * routineMonthFactor(activity, openingHours) * 100) / 100;
    return { runs, perPeriod, perMonth };
}

/**
 * WHAT A CARD'S UNITS USE (the plan's rule 11): by Process Utility card id, the amount in the card's period -- each row's Hrs times what its machine uses
 * an hour, added up across the rows (the kiln's 0.20 kWh and its vent's 0.07 kWh an hour, over 24 Hrs, are 6.48 kWh a week).
 */
export function productionUses(
    activity: Pick<BusinessActivityValue, "production">,
    resources: readonly Pick<BusinessResourceSlotValue, "id" | "machine" | "quantity">[]
): Record<string, { hourly: number; amount: number }> {
    const uses: Record<string, { hourly: number; amount: number }> = {};
    if (!activity.production) {
        return uses;
    }
    productionRows(activity.production, resources).forEach(row => {
        const machine = resources.find(slot => slot.id === row.id)?.machine;
        const hours = positive(row.hours);
        if (!machine?.powered || hours === null) {
            return;
        }
        machine.uses.forEach(use => {
            const amount = positive(use.amount);
            if (!use.id || amount === null) {
                return;
            }
            const before = uses[use.id] ?? { hourly: 0, amount: 0 };
            uses[use.id] = { hourly: before.hourly + amount, amount: Math.round((before.amount + amount * hours) * 100) / 100 };
        });
    });
    Object.values(uses).forEach(use => { use.hourly = Math.round(use.hourly * 100) / 100; });
    return uses;
}

/**
 * WHAT A PROCESS UTILITY'S CARD USES A MONTH (rule 11: "the utility's own card adds up every machine and prices it"): every running routine Production
 * card's use of it, a month. Null where no machine uses it, so the card keeps its own Qty.
 */
export function utilityUseAMonth(
    capability: { offering: { activities: readonly BusinessActivityValue[]; resources: readonly BusinessResourceSlotValue[] }; openingHours?: OpeningHoursValue },
    utilityId: string
): number | null {
    let used = false;
    const total = capability.offering.activities
        .filter(activity => !activity.completed && activity.timing === "routine" && activity.production)
        .reduce((sum, activity) => {
            const use = productionUses(activity, capability.offering.resources)[utilityId];
            if (!use) {
                return sum;
            }
            used = true;
            return sum + use.amount * routineMonthFactor(activity, capability.openingHours);
        }, 0);
    return used ? Math.round(total * 100) / 100 : null;
}

/**
 * A MACHINE'S HOURS BOOKED ACROSS ITS CARDS (the plan's task 8, one machine on several cards): every running routine Production card's rows of it -- a
 * helper's linked row counts its Unit's hours -- an average month, against what its Qty can run in a month (730 Hrs each). Null where no card books it.
 */
export function bookedHours(
    capability: { offering: { activities: readonly BusinessActivityValue[]; resources: readonly BusinessResourceSlotValue[] }; openingHours?: OpeningHoursValue },
    unitId: string
): { booked: number; of: number } | null {
    let used = false;
    const booked = capability.offering.activities
        .filter(activity => !activity.completed && activity.timing === "routine" && activity.production)
        .reduce((sum, activity) => {
            const rows = productionRows(activity.production as BusinessActivityProduction, capability.offering.resources).filter(row => row.id === unitId);
            const hours = rows.reduce((total, row) => total + (positive(row.hours) ?? 0), 0);
            if (rows.length === 0) {
                return sum;
            }
            used = true;
            return sum + hours * routineMonthFactor(activity, capability.openingHours);
        }, 0);
    const unit = capability.offering.resources.find(slot => slot.id === unitId);
    return used ? { booked: Math.round(booked * 100) / 100, of: unitCount(unit) * 730 } : null;
}

/** The spaces whose card holds a Floor area: the Workspaces (premises) and the Offerings' Workshop & Storage. */
export const FLOOR_GROUPS: readonly string[] = ["premises", "workshop-storage"];

/** The room walkways and working space take beside the machines: a quarter more than their own floor (the plan's task 11). */
const WALKWAYS = 1.25;

/**
 * WHETHER THE MACHINES FIT (the plan's task 11): the floor every machine and device takes (its Floor space × Qty, and a quarter more for walkways and working
 * room) against the floor of every Workspace and Workshop & Storage card. Null until a machine has Floor space and a space has a Floor area.
 */
export function floorFit(capability: { resources: Record<string, readonly { slots: readonly BusinessResourceSlotValue[] }[]>; offering: { resources: readonly BusinessResourceSlotValue[] } }): { machines: number; area: number } | null {
    const machines = capability.offering.resources.reduce((sum, slot) => sum + (positive(slot.machine?.floor ?? "") ?? 0) * unitCount(slot), 0) * WALKWAYS;
    const spaces = [...Object.values(capability.resources).flat().flatMap(entry => entry.slots), ...capability.offering.resources];
    const area = spaces.filter(slot => FLOOR_GROUPS.includes(slot.group)).reduce((sum, slot) => sum + (positive(slot.floorArea ?? "") ?? 0), 0);
    return machines > 0 && area > 0 ? { machines: Math.round(machines * 100) / 100, area: Math.round(area * 100) / 100 } : null;
}

/** A count as the card says it: whole, or with two decimals (Design 2, decimals app-wide). */
export const countWords = (count: number): string => countText(count);
const countText = (count: number): string => Number.isInteger(count)
    ? count.toLocaleString("en-GB")
    : count.toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/**
 * WHAT A PRODUCTION SECTION MAKES, in words: "Makes 6 Handwoven Throws a week, about 26 a month." The card's own line and the Business Plan's Operations say it
 * the same way (one owner); "" while productionMakes has nothing to say.
 */
export function productionMakesText(
    activity: ProductionCard,
    unit: (Pick<BusinessResourceSlotValue, "quantity" | "machine"> & Partial<Pick<BusinessResourceSlotValue, "group">>) | undefined,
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
 * WHAT AN OFFERING'S PRODUCTION CARDS LET IT SELL A MONTH (the plan's rule 14, "Limited by is the lowest card"): every running routine Production card linked
 * to it alone, each a step of the making (a bisque firing, then a glaze firing), and the Offering can sell no more than its slowest step makes. More of the
 * same machine are rows of one card, so a card already holds all of them. The slowest card's Unit names the limit. Null where none says.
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
    if (parts.length === 0) {
        return null;
    }
    const lowest = parts.reduce((low, part) => part.perMonth < low.perMonth ? part : low);
    return { name: lowest.name, sales: Math.floor(lowest.perMonth + 1e-9) };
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
    activity: ProductionCard & Pick<BusinessActivityValue, "startDate" | "endDate">,
    unit: Pick<BusinessResourceSlotValue, "quantity" | "machine"> | undefined,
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

/** A block of placed work, as the Taskbook flags read it. */
interface FlagBlock { date: string; activityId: string; personId: string; start: string; end: string }

const minutesOf = (time: string): number | null => {
    const match = /^(\d{1,2}):(\d{2})$/.exec(time);
    return match ? Number(match[1]) * 60 + Number(match[2]) : null;
};
const spanOf = (block: FlagBlock): [number, number] | null => {
    const from = minutesOf(block.start);
    const to = minutesOf(block.end);
    return from === null || to === null ? null : [from, to > from ? to : to + 24 * 60];
};

/**
 * THE TASKBOOK'S FLAGS ON A PRODUCTION CARD (the plan's rule 13: warnings appear only in the Taskbook), in words, each once:
 * - the Team's hours placed outside the machine's runs (a machine that needs electricity, gas or fuel carries its own runs);
 * - fewer people than its crew; more people than "Up to";
 * - another Offering's run on it at the same time when it takes one Offering a run (Mixed runs? No);
 * - more people at its hand machines at once than its Qty.
 */
export function productionFlags(
    activity: Pick<BusinessActivityValue, "id" | "production" | "performerIds" | "hours" | "offeringIds">,
    activities: readonly Pick<BusinessActivityValue, "id" | "production" | "offeringIds">[],
    machines: readonly Pick<BusinessResourceSlotValue, "id" | "name" | "quantity" | "machine">[],
    blocks: readonly FlagBlock[]
): string[] {
    const unit = machines.find(slot => slot.id === activity.production?.unitId);
    const machine = unit?.machine;
    if (!activity.production || !unit || !machine) {
        return [];
    }
    const name = unit.name.trim() || "Unnamed Resource";
    const people = activity.performerIds.filter(id => id !== "" && (positive(activity.hours?.[id] ?? "") ?? 0) > 0);
    const flags: string[] = [];
    const lanes = new Set(productionLanes(activity.production, machines).map(lane => lane.lane));
    if (machine.powered && lanes.size > 0) {
        const runs = blocks.filter(block => block.activityId === activity.id && lanes.has(block.personId));
        const outside = blocks.some(block => {
            const span = block.activityId === activity.id && people.includes(block.personId) ? spanOf(block) : null;
            return span !== null && !runs.some(run => {
                const of = run.date === block.date ? spanOf(run) : null;
                return of !== null && of[0] <= span[0] && span[1] <= of[1];
            });
        });
        if (outside) {
            flags.push("Team hours placed outside the " + name + "'s runs: move them inside a run");
        }
    }
    const crew = positive(machine.crew);
    if (machine.works === "crew" && crew !== null && people.length < crew) {
        flags.push("The " + name + " takes a crew of " + countText(crew) + ": the Team has " + countText(people.length));
    }
    const upTo = positive(machine.upTo);
    if (machine.works === "shared" && upTo !== null && people.length > upTo) {
        flags.push("The " + name + " takes up to " + countText(upTo) + " at once: the Team has " + countText(people.length));
    }
    if (machine.works === "self" && machine.mixed === "no" && lanes.size > 0) {
        const offeringOf = (id: string) => activities.find(entry => entry.id === id)?.offeringIds.join(",") ?? "";
        const own = blocks.filter(block => block.activityId === activity.id && lanes.has(block.personId));
        const mixed = blocks.some(block => block.activityId !== activity.id && block.personId.split("#")[0] === unit.id && offeringOf(block.activityId) !== offeringOf(activity.id)
            && own.some(run => {
                const a = run.date === block.date ? spanOf(run) : null;
                const b = spanOf(block);
                return a !== null && b !== null && a[0] < b[1] && b[0] < a[1];
            }));
        if (mixed) {
            flags.push("Another Offering runs on the " + name + " at the same time: it takes one Offering a run");
        }
    }
    if (!machine.powered && machine.works === "one") {
        // (Everyone at these hand machines at once, from every card that makes with them: never more than its Qty.)
        const cards = new Set(activities.filter(entry => entry.production?.unitId === unit.id).map(entry => entry.id));
        const at = blocks.filter(block => cards.has(block.activityId) && !block.personId.startsWith(unit.id)).map(block => ({ block, span: spanOf(block) }))
            .filter((entry): entry is { block: FlagBlock; span: [number, number] } => entry.span !== null);
        const most = Math.max(0, ...at.map(({ block, span }) => at.filter(other => other.block.date === block.date && other.span[0] <= span[0] && span[0] < other.span[1]).length));
        if (most > unitCount(unit)) {
            flags.push(countText(most) + " people at the " + name + " at once: it has " + countText(unitCount(unit)));
        }
    }
    return flags;
}
