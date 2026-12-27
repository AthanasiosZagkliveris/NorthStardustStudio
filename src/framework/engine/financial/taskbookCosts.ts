import { leaveDays, type PlacingContext } from "../capability/activityPlacement.ts";
import { planPerson, type PlanBlock } from "../capability/taskbookPlan.ts";
import { breakRuleOf } from "../legal/BreakRules.ts";
import { breakTaken } from "../capability/taskbookBreaks.ts";
import type { BusinessCapabilityValue, BusinessResourceSlotValue } from "../capability/types.ts";
import { figureOn, hourlyPayOf, overtimePremium, overtimeRuleOf } from "../legal/LegalFigures.ts";
import { contractOf, type ContractKind } from "../legal/Contracts.ts";

/**
 * WHAT THE TASKBOOK'S HOURS COST (the organisation planner, section 7; owner, 2026-12-19 12:46 UTC+2: "extra working hours counted and costed per country law,
 * included in the financial documents"; 15:41 UTC+2, U1 and U2). The Activity card says why and how many Hrs, which is the basis of every cost; the Taskbook
 * says when. Only what the arranging adds is costed here, a month at a time:
 *   - STAFF: the hours placed in a week past the Staff card's Working Hours, at the hourly pay, and past the country's overtime week at its rate (US and
 *     Ontario 1.5 times; GB, IE, AU and NZ none in law); a public holiday worked at the premium the law sets (Ontario and NZ time and a half).
 *   - SUPPLIERS paid by the hour: the Hrs a change adds, at their price; by the day, each day a change adds work to. Partners share the result: never.
 *   - OFFERING UTILITIES priced by use (kWh, litre, m³): the units an activity takes grow with the Hrs a change adds (units x added Hrs / the card's Hrs).
 *     Premises utilities and a per-bill price are a contract's fixed price: no change.
 * Founders have no limit and no pay cost.
 */

interface TaskbookCostLine {
    id: string;
    name: string;
    /** "YYYY-MM". */
    month: string;
    amount: number;
    /** The card the cost is on: a Staff card or a utility's. */
    cardId: string;
    kind: "staff-extra" | "staff-holiday" | "utility";
    offeringIds: string[];
}

/** The public holiday premium a worked hour carries over its pay (the register's `holiday-premium`, Research 25 F16: the times its regular rate, less the hour's own pay); 0 where the country sets none. */
function holidayPremium(country: string, date: string): number {
    const times = figureOn<number>("holiday-premium", country, date)?.value;
    return times ? times - 1 : 0;
}

function number(text: string | undefined): number {
    const value = Number.parseFloat((text ?? "").replace(/,/g, ""));
    return Number.isFinite(value) && value > 0 ? value : 0;
}

/** The Monday of a date's week. */
function mondayOf(date: string): string {
    const day = new Date(date + "T00:00:00Z");
    day.setUTCDate(day.getUTCDate() - ((day.getUTCDay() + 6) % 7));
    return day.toISOString().slice(0, 10);
}

/** The month of a week: its Thursday's (as the ISO week counts it). */
function monthOfWeek(monday: string): string {
    const day = new Date(monday + "T00:00:00Z");
    day.setUTCDate(day.getUTCDate() + 3);
    return day.toISOString().slice(0, 7);
}


/**
 * The Taskbook's cost lines from `from` to `to` (both included): nothing unless the Organisation has staff, or a change adds Hrs, so a plan with neither (both
 * examples) moves no figure.
 */
/**
 * THE HOURS THE TASKBOOK PLANS A STAFF CARD EACH WEEK (Questions 19 s4.28, the contract read from the plan): its weeks from `from` to `to`, Monday first,
 * each with its planned hours (0 for a week with none).
 */
export function staffWeeks(capability: BusinessCapabilityValue, slotId: string, country: string, holidays: ReadonlySet<string>, from: string, to: string, subdivision = ""): number[] {
    const staff = [...capability.offering.resources.filter(slot => slot.category === "hr"), ...(capability.resources["hr"] ?? []).flatMap(subsection => subsection.slots)];
    const slot = staff.find(entry => entry.id === slotId);
    if (!slot) {
        return [];
    }
    const activities = [...capability.activities.flatMap(category => category.activities), ...capability.offering.activities];
    const blocks = planPerson({
        personId: slotId, activities, changes: capability.taskbookChanges ?? [], context: { openingHours: capability.openingHours, holidays }, away: leaveDays(slot.datesAway), partner: false,
        usualStart: capability.usualStarts?.[slotId] ?? "", breaks: breakRuleOf(country, subdivision),
        sharedBreak: breakTaken(capability.breaks, true) ? capability.breaks : undefined, staffBreak: capability.breaks?.staff[slotId]
    }, from, to).filter(block => !block.skipped && !block.removed && !block.isBreak);
    const weeks = new Map<string, number>();
    for (let monday = mondayOf(from); monday <= to; monday = new Date(Date.parse(monday + "T00:00:00Z") + 7 * 86400000).toISOString().slice(0, 10)) {
        weeks.set(monday, 0);
    }
    for (const block of blocks) {
        weeks.set(mondayOf(block.date), (weeks.get(mondayOf(block.date)) ?? 0) + block.hours);
    }
    return [...weeks.values()];
}

/**
 * A STAFF CARD'S CONTRACT (Questions 19 s4.28): from its End date and the 13 weeks the Taskbook plans from its Start date (from `today` where it has none),
 * with a fixed term's length in whole months (holiday pay reads it, s4.29). Null for a card that is not staff, or while the plan is too short to tell.
 */
export function staffContract(capability: BusinessCapabilityValue, slotId: string, country: string, holidays: ReadonlySet<string>, today: string, subdivision = ""): { contract: ContractKind | null; termMonths: number | null } {
    const staff = [...capability.offering.resources.filter(slot => slot.category === "hr"), ...(capability.resources["hr"] ?? []).flatMap(subsection => subsection.slots)];
    const slot = staff.find(entry => entry.id === slotId);
    if (!slot) {
        return { contract: null, termMonths: null };
    }
    const iso = /^\d{4}-\d{2}-\d{2}$/;
    const from = iso.test(slot.startDate ?? "") ? slot.startDate : today;
    const to = new Date(Date.parse(from + "T00:00:00Z") + (13 * 7 - 1) * 86400000).toISOString().slice(0, 10);
    const contract = contractOf(slot.endDate ?? "", staffWeeks(capability, slotId, country, holidays, from, to, subdivision));
    // (Whole months from the Start date to the day after the End date: 1 January to 31 December is 12.)
    const after = iso.test(slot.endDate ?? "") ? new Date(Date.parse(slot.endDate + "T00:00:00Z") + 86400000).toISOString().slice(0, 10) : "";
    const termMonths = contract === "fixed-term" && after ? (Number(after.slice(0, 4)) - Number(from.slice(0, 4))) * 12 + Number(after.slice(5, 7)) - Number(from.slice(5, 7)) - (Number(after.slice(8)) < Number(from.slice(8)) ? 1 : 0) : null;
    return { contract, termMonths };
}

export function taskbookCosts(capability: BusinessCapabilityValue, country: string, holidays: ReadonlySet<string>, from: string, to: string, subdivision = "", place = ""): TaskbookCostLine[] {
    const staff = [...capability.offering.resources.filter(slot => slot.category === "hr"), ...(capability.resources["hr"] ?? []).flatMap(subsection => subsection.slots)];
    const changes = capability.taskbookChanges ?? [];
    const adds = changes.some(change => number(change.hours) > change.basis + 0.005);
    if (!staff.length && !adds) {
        return [];
    }
    const activities = [...capability.activities.flatMap(category => category.activities), ...capability.offering.activities];
    const partners = [...capability.professionals, ...capability.providers, ...capability.offering.professionals, ...capability.offering.providers];
    const context: PlacingContext = { openingHours: capability.openingHours, holidays };
    const awayOf = new Map<string, Set<string>>([
        ...capability.founders.map(founder => [founder.id, leaveDays(founder.datesAway)] as const),
        ...staff.map(slot => [slot.id, leaveDays(slot.datesAway)] as const)
    ]);
    const plan = (personId: string, isStaff: boolean): PlanBlock[] => planPerson({
        personId, activities, changes, context, away: awayOf.get(personId) ?? new Set(), partner: partners.some(partner => partner.id === personId),
        usualStart: capability.usualStarts?.[personId] ?? "", breaks: isStaff ? breakRuleOf(country, subdivision) : null,
        sharedBreak: breakTaken(capability.breaks, staff.length > 0) ? capability.breaks : undefined, staffBreak: isStaff ? capability.breaks?.staff[personId] : undefined
    }, from, to).filter(block => !block.skipped && !block.removed && (!block.isBreak || block.paid));
    const out: TaskbookCostLine[] = [];
    const add = (line: TaskbookCostLine) => {
        if (line.amount <= 0.005) return;
        const same = out.find(entry => entry.id === line.id && entry.month === line.month);
        if (same) same.amount = Math.round((same.amount + line.amount) * 100) / 100;
        else out.push({ ...line, amount: Math.round(line.amount * 100) / 100 });
    };

    // (Staff: the weeks' hours past the card's Working Hours and past the law's week or day where the business works; the public holidays worked.)
    const headcount = staff.reduce((sum, slot) => sum + Math.max(1, number(slot.quantity ?? "1")), 0);
    for (const slot of staff) {
        const hourly = hourlyPayOf(slot.cost, slot.hoursAvailable);
        if (hourly === null) continue;
        const contract = number(slot.hoursAvailable) * 12 / 52;
        const name = (slot.name.trim() || "Staff");
        const weeks = new Map<string, number>();
        const days = new Map<string, number>();
        const blocks = plan(slot.id, true);
        for (const block of blocks) {
            weeks.set(mondayOf(block.date), (weeks.get(mondayOf(block.date)) ?? 0) + block.hours);
            days.set(block.date, (days.get(block.date) ?? 0) + block.hours);
            if (holidays.has(block.date) && holidayPremium(country, block.date) > 0) {
                add({ id: slot.id + ":taskbook-holiday", name: name + ": public holidays worked", month: block.date.slice(0, 7), amount: block.hours * hourly * holidayPremium(country, block.date), cardId: slot.id, kind: "staff-holiday", offeringIds: slot.offeringIds ?? [] });
            }
        }
        for (const [monday, worked] of weeks) {
            const law = overtimeRuleOf(country, place, monday);
            const past = Math.max(0, worked - contract);
            let premium = 0;
            if (law) {
                // (A day's rule holds for this employer and pay: Alaska's from 4 employees, Nevada's under its hourly line.)
                const daily = law.dayHours !== undefined && (law.leastStaff === undefined || headcount >= law.leastStaff) && (law.dayUnder === undefined || hourly < law.dayUnder);
                const week = [...days].filter(([day]) => mondayOf(day) === monday).map(([, hours]) => hours);
                const overDays = daily ? week.reduce((sum, hours) => sum + Math.max(0, hours - law.dayHours!), 0) : 0;
                // (The greater of the hours past the day and past the week, less what the Staff card's own overtime line already pays: costs.ts, overtimeOf.)
                const hours = Math.max(0, Math.max(overDays, worked - law.hours) - Math.max(0, contract - law.hours));
                const twice = law.doubleHours !== undefined ? week.reduce((sum, day) => sum + Math.max(0, day - law.doubleHours!), 0) : 0;
                premium = hours * overtimePremium(law, hourly, country, place, monday) + twice * hourly * (2 - law.times);
            }
            add({ id: slot.id + ":taskbook-extra", name: name + ": extra hours", month: monthOfWeek(monday), amount: past * hourly + premium, cardId: slot.id, kind: "staff-extra", offeringIds: slot.offeringIds ?? [] });
        }
    }

    // (Hrs a change adds: the Offering utilities an activity takes by use.)
    if (adds) {
        const resources = new Map<string, BusinessResourceSlotValue>(capability.offering.resources.map(slot => [slot.id, slot]));
        const people = new Set(changes.filter(change => number(change.hours) > change.basis + 0.005).map(change => change.personId));
        for (const person of people) {
            // (A partner's hours are theirs, not the organisation's: out of the Taskbook, owner 2026-12-21: "Partners no need to be in the taskbook, once their
            // hours does not effect the organization"; what they cost is their card's.)
            if (partners.some(entry => entry.id === person)) continue;
            const blocks = plan(person, staff.some(slot => slot.id === person)).filter(block => (block.added ?? 0) > 0);
            for (const block of blocks) {
                const added = block.added ?? 0;
                const activity = activities.find(entry => entry.id === block.activityId);
                if (activity) {
                    const cardHours = Object.values(activity.hours ?? {}).reduce((sum, text) => sum + number(text), 0);
                    for (const use of activity.resources ?? []) {
                        const slot = resources.get(use.id);
                        if (!slot || slot.group !== "process-utilities" || slot.cost.frequency !== "per-unit" || slot.cost.unit === "bill" || !cardHours) continue;
                        const amount = number(use.units) * added / cardHours * number(slot.cost.price);
                        add({ id: slot.id + ":taskbook-added", name: (slot.name.trim() || "Utility") + ": added hours", month: block.date.slice(0, 7), amount, cardId: slot.id, kind: "utility", offeringIds: slot.offeringIds });
                    }
                }
            }
        }
    }
    return out;
}
