import { leaveNotes } from "../framework/engine/financial/parentalLeave.ts";
import type { DateAwayKind } from "../framework/engine/capability/datesAway.ts";
import { StorageService } from "./StorageService";
import { AnswerType } from "../framework/enums/AnswerType.ts";
import { asBusinessCapabilityValue, withLegalEntityFounders, type BusinessCapabilityValue } from "../framework/engine/answers/AnswerBusinessCapability.ts";
import { asLegalEntityValue } from "../framework/engine/answers/AnswerLegal.ts";
import type { DateAwayValue } from "../framework/engine/capability/datesAway.ts";
import type { OpeningHoursValue } from "../framework/engine/capability/openingHours.ts";
import type { BusinessActivityValue, BusinessResourceSlotValue } from "../framework/engine/capability/types.ts";
import { todayIsoDate } from "../framework/engine/answers/AnswerProcess.ts";
import type { InterviewSession } from "../framework/interview/InterviewSession.ts";
import { OrganizationService } from "./OrganizationService";
import { asObject, asText, randomId } from "../framework/engine/answers/Readers.ts";
import { asGlobalSettings } from "../framework/engine/GlobalSettings.ts";
import { holidayPlaceOfOrganisation, publicHolidaysBetween } from "../framework/engine/legal/PublicHolidays.ts";
import { DATE_AWAY_KINDS } from "../framework/engine/capability/datesAway.ts";
import { WEEKDAYS } from "../framework/engine/capability/openingHours.ts";
import { leastTimeOffWeeks } from "../framework/engine/legal/LegalFigures.ts";
import { workPlaceOf } from "../framework/engine/legal/PlaceOfWork.ts";
import { addDays, dayHours, leaveDays, minutes, placeSessions, sessionWindow, workingDay, type ActivityPlacementValue, type PlacingContext, type SessionPlacementValue } from "../framework/engine/capability/activityPlacement.ts";
import { breakRuleOf, type BreakRule } from "../framework/engine/legal/BreakRules.ts";
import { breakTaken, type TaskbookBreaksValue } from "../framework/engine/capability/taskbookBreaks.ts";
import { changedSessions, planPerson, sectionBefore, sectionOf, withUnitLane, type PlanBlock, type PlacementSlot, type TaskbookChange, type TaskbookSectionId } from "../framework/engine/capability/taskbookPlan.ts";
import { PRODUCTION_UNIT_GROUPS, productionLanes } from "../framework/engine/capability/production.ts";
import { asTaskbookLog, hoursText, type LogRecordValue, type TaskbookLogValue } from "../framework/engine/capability/taskbookLog.ts";
import type { LinkTarget } from "../types/linkTarget";

/**
 * THE TASKBOOK'S PEOPLE (the Taskbook, T1 to T3; owner, 2026-12-17 09:50 UTC+2, "Proposal go"; Workbook spec, "The section: Taskbook"): every founder, then the
 * Delivery Team, then the Admin Team, each with their Leave, kept on the person's own card value on Infrastructure & Capability (`datesAway`), so the
 * Calendar, the examples and every saved answer read it where it always was; the Workbook is where it is written. (Their tasks became One-off Activity cards,
 * 2026-12-19.)
 */

const BUSINESS_SYSTEM = 3;
const FOUNDATION_SYSTEMS = [1, 2, 3, 4];

type TaskbookGroup = "Founder" | "Delivery Team" | "Admin Team";

export interface TaskbookPerson {
    id: string;
    name: string;
    group: TaskbookGroup;
    leave: DateAwayValue[];
}

function load(organizationId: string, systemNumber: number): InterviewSession | null {
    try {
        return StorageService.loadInterview(organizationId, systemNumber);
    } catch {
        return null;
    }
}

/** The Business System's session and its Infrastructure & Capability section, with the founders as the Legal Entity names them (as the page draws them). */
function capabilityOf(organizationId: string): { session: InterviewSession; sectionNumber: number; capability: BusinessCapabilityValue; organisation: ReturnType<typeof asLegalEntityValue>["organisation"] } | null {
    const session = load(organizationId, BUSINESS_SYSTEM);
    const section = session?.getSections().find(candidate => candidate.answer?.type === AnswerType.BusinessCapability);
    if (!session || !section) {
        return null;
    }
    let entity = asLegalEntityValue(undefined);
    for (const number of FOUNDATION_SYSTEMS) {
        const other = number === BUSINESS_SYSTEM ? session : load(organizationId, number);
        const legal = other?.getSections().find(candidate => candidate.answer?.type === AnswerType.LegalEntity);
        if (other && legal) {
            entity = asLegalEntityValue(other.getResponse(legal.number));
            break;
        }
    }
    return { session, sectionNumber: section.number, capability: withLegalEntityFounders(asBusinessCapabilityValue(session.getResponse(section.number)), entity.founders), organisation: entity.organisation };
}

/** The staff cards: the Delivery Team (an Offering's Human Resources), then the Admin Team (the organisation's), in their cards' order. */
function staffOf(capability: BusinessCapabilityValue) {
    return [
        ...capability.offering.resources.filter(slot => slot.category === "hr").map(slot => ({ slot, group: "Delivery Team" as const })),
        ...(capability.resources["hr"] ?? []).flatMap(subsection => subsection.slots).map(slot => ({ slot, group: "Admin Team" as const }))
    ];
}

/** Every person of the Organisation, founders first; none where the Business System has not been opened yet. */
export function taskbookPeople(organizationId: string): TaskbookPerson[] {
    const found = capabilityOf(organizationId);
    if (!found) {
        return [];
    }
    const { capability } = found;
    return [
        ...capability.founders.map(founder => ({ id: founder.id, name: founder.name.trim() || "Founder", group: "Founder" as const, leave: founder.datesAway ?? [] })),
        ...staffOf(capability).map(({ slot, group }) => ({ id: slot.id, name: slot.name.trim() || "Unnamed staff", group, leave: slot.datesAway ?? [] }))
    ];
}

/** Writes one person's Leave onto their card value and saves the Business System. An empty list is taken away, as the page does. */
export function saveTaskbookPerson(organizationId: string, personId: string, patch: { leave?: DateAwayValue[] }): void {
    const found = capabilityOf(organizationId);
    if (!found) {
        return;
    }
    const { session, sectionNumber, capability } = found;
    const apply = <T extends { id: string; datesAway?: DateAwayValue[] }>(entry: T): T => {
        if (entry.id !== personId) {
            return entry;
        }
        const next: T = { ...entry };
        if (patch.leave) {
            if (patch.leave.length) {
                next.datesAway = patch.leave;
            } else {
                delete next.datesAway;
            }
        }
        return next;
    };
    const updated: BusinessCapabilityValue = {
        ...capability,
        founders: capability.founders.map(apply),
        resources: Object.fromEntries(Object.entries(capability.resources).map(([group, subsections]) => [group, subsections.map(subsection => ({ ...subsection, slots: subsection.slots.map(apply) }))])),
        offering: { ...capability.offering, resources: capability.offering.resources.map(apply) }
    };
    session.saveResponse(sectionNumber, updated);
    StorageService.saveInterview(organizationId, session);
}

/** A person of the Taskbook's Activities: a founder or a member of staff (a partner's hours are the partner's, out of the Taskbook since 2026-12-21), or a Production card's Unit. */
export interface TaskbookActivityPerson {
    id: string;
    name: string;
    group: TaskbookGroup | "Partner" | "Unit";
    /** Their Usual Start ("HH:MM", "" not set). */
    usualStart: string;
    /** A member of staff's Working Hours a week (the Staff card's hours a month x 12 / 52); none for a founder or a partner. */
    weekHours?: number;
    /** The activities whose Team they are in, still running (not Completed, a one-off not ended), in the cards' order: Infrastructure's, then the Offerings'. */
    activities: BusinessActivityValue[];
}

/** THE TASKBOOK'S ACTIVITIES (T6, T7, T9): the Opening Hours, the section that holds them, and each person with their running activities. */
export function taskbookActivities(organizationId: string): { openingHours: OpeningHoursValue | undefined; breaks: TaskbookBreaksValue | undefined; rule: BreakRule | null; sectionNumber: number; people: TaskbookActivityPerson[]; changes: TaskbookChange[]; country: string; holidays: Record<string, string>; machines: BusinessResourceSlotValue[] } | null {
    const found = capabilityOf(organizationId);
    if (!found) {
        return null;
    }
    const { capability, sectionNumber } = found;
    // (From today on: a one-off whose End date has passed is the Log's, not the plan's.)
    const today = todayIsoDate();
    const running = [...capability.activities.flatMap(category => category.activities), ...capability.offering.activities]
        .filter(activity => !activity.completed && !(activity.timing === "one-off" && activity.endDate !== "" && activity.endDate < today))
        .map(activity => withUnitLane(activity, capability.offering.resources));
    const units = unitsOf(capability);
    const people: Omit<TaskbookActivityPerson, "usualStart" | "activities">[] = [
        ...capability.founders.map(founder => ({ id: founder.id, name: founder.name.trim() || "Founder", group: "Founder" as const })),
        ...staffOf(capability).map(({ slot, group }) => {
            const week = Math.round((Number.parseFloat(slot.hoursAvailable) || 0) * 12 / 52 * 100) / 100;
            return { id: slot.id, name: slot.name.trim() || "Unnamed staff", group, ...(week > 0 ? { weekHours: week } : {}) };
        }),
        // (The Production cards' Units, each in its own lane after the people (P4).)
        // (Another of the same Unit is a lane of its own, "Gas kiln 2"; a helper with Hrs of its own too (production.ts, productionLanes).)
        ...[...new Map(running.flatMap(activity => activity.production ? productionLanes(activity.production, capability.offering.resources) : [])
            .map(lane => [lane.lane, lane])).values()]
            .flatMap(lane => {
                const unit = units.find(slot => slot.id === lane.id);
                return unit ? [{ id: lane.lane, name: (unit.name.trim() || "Unnamed Resource") + (lane.copy > 1 ? " " + lane.copy : ""), group: "Unit" as const }] : [];
            })
    ];
    return {
        openingHours: capability.openingHours,
        breaks: capability.breaks,
        // (The law's break of the Organisation's place: its state's or province's where it has one (legal/BreakRules.ts).)
        rule: breakRuleOf(found.organisation.country, found.organisation.subdivision),
        sectionNumber,
        // (The machines and devices of the Offerings: the Production cards' flags read who works them; production.ts, productionFlags.)
        machines: capability.offering.resources.filter(slot => slot.machine !== undefined),
        changes: capability.taskbookChanges ?? [],
        country: found.organisation.country,
        // (The public holidays of the Organisation's place in the year ahead, by date: the planner's grids shade them and name them.)
        holidays: Object.fromEntries(placingOf(found, today, addDays(today, 365)).holidayNames),
        people: people.map(person => ({
            ...person,
            usualStart: capability.usualStarts?.[person.id] ?? "",
            activities: running.filter(activity => activity.performerIds.includes(person.id))
        }))
    };
}

/** Writes the Taskbook's Activities onto Infrastructure & Capability and saves the Business System: the Opening Hours, a Usual Start, an activity's Start Time. */
export function saveTaskbookActivities(organizationId: string, patch: { openingHours?: OpeningHoursValue; breaks?: TaskbookBreaksValue; usualStart?: { person: string; time: string }; startTime?: { activity: string; person: string; time: string } }): void {
    const found = capabilityOf(organizationId);
    if (!found) {
        return;
    }
    const { session, sectionNumber, capability } = found;
    const timed = (activity: BusinessActivityValue): BusinessActivityValue => {
        const change = patch.startTime;
        if (!change || activity.id !== change.activity) {
            return activity;
        }
        const startTimes = { ...(activity.startTimes ?? {}) };
        if (change.time) {
            startTimes[change.person] = change.time;
        } else {
            delete startTimes[change.person];
        }
        const next: BusinessActivityValue = { ...activity, startTimes };
        if (Object.keys(startTimes).length === 0) {
            delete next.startTimes;
        }
        return next;
    };
    const usualStarts = { ...(capability.usualStarts ?? {}) };
    if (patch.usualStart) {
        if (patch.usualStart.time) {
            usualStarts[patch.usualStart.person] = patch.usualStart.time;
        } else {
            delete usualStarts[patch.usualStart.person];
        }
    }
    const updated: BusinessCapabilityValue = {
        ...capability,
        ...(patch.openingHours ? { openingHours: patch.openingHours } : {}),
        ...(patch.breaks ? { breaks: patch.breaks } : {}),
        usualStarts,
        activities: capability.activities.map(category => ({ ...category, activities: category.activities.map(timed) })),
        offering: { ...capability.offering, activities: capability.offering.activities.map(timed) }
    };
    if (Object.keys(usualStarts).length === 0) {
        delete updated.usualStarts;
    }
    session.saveResponse(sectionNumber, updated);
    StorageService.saveInterview(organizationId, session);
}

/** The Offerings sold as sessions (their Delivery card has people a session): their id, name and the hours each person gives a session. */
function sessionOfferings(session: InterviewSession, capability: BusinessCapabilityValue): { id: string; name: string; hours: Record<string, string> }[] {
    const names = new Map<string, string>();
    for (const section of session.getSections()) {
        const value = asObject(session.getResponse(section.number));
        for (const segment of Array.isArray(value.segments) ? value.segments : []) {
            for (const offering of Array.isArray(asObject(segment).offerings) ? asObject(segment).offerings as unknown[] : []) {
                const row = asObject(offering);
                if (asText(row.id)) names.set(asText(row.id), asText(row.name).trim());
            }
        }
    }
    return Object.entries(capability.delivery)
        .filter(([, delivery]) => delivery.perSession.trim() !== "" && Object.values(delivery.hours ?? {}).some(text => Number.parseFloat(text) > 0))
        .map(([id, delivery]) => ({ id, name: names.get(id) || "Unnamed Offering", hours: delivery.hours }));
}

/** A session Offering of the Taskbook's Activities: its name, the people and their hours a session, and its day and turn as placed. */
export interface TaskbookSession {
    id: string;
    name: string;
    hours: Record<string, string>;
    placement: SessionPlacementValue;
}

/** The session Offerings, each with its day in the week and its turn (Workshops on Saturdays, Maya or Oliver by turn). */
export function taskbookSessions(organizationId: string): TaskbookSession[] {
    const found = capabilityOf(organizationId);
    if (!found) {
        return [];
    }
    return sessionOfferings(found.session, found.capability).map(offering => ({ ...offering, placement: found.capability.sessions?.[offering.id] ?? { day: "", byTurn: false } }));
}

/** The working days' context (the Opening Hours, the public holidays of the Organisation's place around the dates) and each person's days of leave. */
function placingOf(found: NonNullable<ReturnType<typeof capabilityOf>>, from: string, to: string): { context: PlacingContext; away: (person: string) => ReadonlySet<string>; holidayNames: Map<string, string> } {
    const { capability, organisation } = found;
    const place = holidayPlaceOfOrganisation(organisation);
    const holidays = place ? publicHolidaysBetween(place.lists, addDays(from, -40), addDays(to, 40)) : [];
    const leaveOf = new Map<string, Set<string>>([
        ...capability.founders.map(founder => [founder.id, leaveDays(founder.datesAway)] as const),
        ...staffOf(capability).map(({ slot }) => [slot.id, leaveDays(slot.datesAway)] as const)
    ]);
    const holidayNames = new Map(holidays.map(holiday => [holiday.date, holiday.name]));
    return {
        context: { openingHours: capability.openingHours, holidays: new Set(holidays.map(holiday => holiday.date)), holidayNames },
        away: (person: string) => leaveOf.get(person) ?? new Set<string>(),
        holidayNames
    };
}

/** A day of work in the plan: a block of an activity or a session, its name and what it is. */
export interface PlannedDay extends PlanBlock {
    name: string;
    kind: "activity" | "session";
}

/** The cards a Production section can name as its Unit (production.ts): the Offerings' machines, devices, sites and spaces. */
function unitsOf(capability: BusinessCapabilityValue): BusinessCapabilityValue["offering"]["resources"] {
    return capability.offering.resources.filter(slot => PRODUCTION_UNIT_GROUPS.includes(slot.group));
}

/** The staff of the Organisation, by id: the people whose breaks and extra hours the law sets (the staff rights document). */
function staffIds(capability: BusinessCapabilityValue): Set<string> {
    return new Set(staffOf(capability).map(({ slot }) => slot.id));
}

/**
 * THE PLANNER'S BLOCKS (the organisation planner, taskbookPlan.ts): every block of every activity for each person between two dates, both included, in the
 * section order and fitted after the time taken, with the staff's breaks, the removed and not-placed work and the flags; then the session Offerings. The
 * working days follow the Opening Hours and the public holidays of the Organisation's place (Questions 19 s4.16).
 */
export function taskbookPlanBlocks(organizationId: string, from: string, to: string, typical = false, upTo?: TaskbookSectionId): (PlanBlock & { name: string; kind: "activity" | "session" | "break" })[] {
    const found = capabilityOf(organizationId);
    if (!found || from > to) {
        return [];
    }
    const { capability, session, organisation } = found;
    const placing = placingOf(found, from, to);
    // (A TYPICAL plan (owner, 2026-12-20: "The day and week time grid does not need to belong to any date. It is just a typical day and week. Same for the
    // monthly"): the routines alone, every one running, with no public holiday, no special day, no leave and no change of one date.)
    const context: PlacingContext = typical ? { openingHours: capability.openingHours ? { ...capability.openingHours, special: [] } : undefined, holidays: new Set<string>() } : placing.context;
    const away = typical ? () => new Set<string>() : placing.away;
    const all = [...capability.activities.flatMap(category => category.activities), ...capability.offering.activities].map(activity => withUnitLane(activity, capability.offering.resources));
    // (A section's typical grid holds its own work and the earlier sections' (owner, 2026-12-22: Weekly showed Monthly's change of the first Tuesday): a
    // later section's work and changes are not in it (`upTo`).)
    const within = (section: TaskbookSectionId | null) => !upTo || !section || !sectionBefore(upTo, section);
    const activities = typical
        ? all.filter(activity => activity.timing === "routine" && !activity.completed && within(sectionOf(activity))).map(activity => ({ ...activity, startDate: "1900" + (activity.startDate.slice(4) || "-01-01") }))
        : all;
    const changes = (capability.taskbookChanges ?? []).filter(change => !typical || !change.date && within(change.section));
    const names = new Map(activities.map(activity => [activity.id, activity.name.trim() || "Unnamed activity"]));
    const partners = new Set([...capability.professionals, ...capability.providers, ...capability.offering.professionals, ...capability.offering.providers].map(partner => partner.id));
    const units = new Set(unitsOf(capability).map(unit => unit.id));
    const staff = staffIds(capability);
    const rule = breakRuleOf(organisation.country, organisation.subdivision);
    const shared = breakTaken(capability.breaks, staff.size > 0) ? capability.breaks : undefined;
    const out: (PlanBlock & { name: string; kind: "activity" | "session" | "break" })[] = [];
    // (The sessions first, from the Opening Date (before it no session is sold): each runs at its own hours, and the person's other work is laid around it.)
    const sessions: (PlanBlock & { name: string; kind: "session" })[] = [];
    const opening = asGlobalSettings(OrganizationService.getGlobalSettings(organizationId)).openingDate;
    const sessionsFrom = !typical && opening && opening > from ? opening : from;
    for (const offering of sessionOfferings(session, capability)) {
        const placement = capability.sessions?.[offering.id];
        // (Inside the Deliver card's Start and End dates too: sessionWindow.)
        const runs = typical ? { from: sessionsFrom, to } : sessionWindow(offering.id, capability.offering.activities, sessionsFrom, to);
        if (placement && runs) {
            sessions.push(...changedSessions(placeSessions(offering.id, placement, offering.hours, runs.from, runs.to, context, away), changes).map(day => ({ ...day, section: "weekly" as const, slotId: "session", name: offering.name, kind: "session" as const })));
        }
    }
    out.push(...sessions);
    const busy = new Map<string, Map<string, { start: string; end: string }[]>>();
    for (const day of sessions.filter(entry => !entry.skipped && !entry.removed)) {
        const person = busy.get(day.personId) ?? new Map<string, { start: string; end: string }[]>();
        person.set(day.date, [...(person.get(day.date) ?? []), { start: day.start, end: day.end }]);
        busy.set(day.personId, person);
    }
    // (A partner's hours are not the organisation's: they stay on the Activity card, out of the Taskbook (owner, 2026-12-21).)
    for (const person of new Set(activities.flatMap(activity => activity.performerIds).filter(id => !partners.has(id)))) {
        const blocks = planPerson({
            personId: person, activities, changes, context, away: away(person),
            partner: partners.has(person) || units.has(person), unit: units.has(person), usualStart: capability.usualStarts?.[person] ?? "", breaks: staff.has(person) ? rule : null, busy: busy.get(person),
            ...(shared && !units.has(person) ? { sharedBreak: shared } : {}), ...(staff.has(person) ? { staffBreak: capability.breaks?.staff[person] } : {})
        }, from, to);
        out.push(...blocks.map(block => ({ ...block, name: block.isBreak ? "Break" : names.get(block.activityId) ?? "", kind: block.isBreak ? "break" as const : "activity" as const })));
    }
    return out.sort((a, b) => a.date.localeCompare(b.date) || a.start.localeCompare(b.start));
}

/**
 * THE PLAN'S DAYS (the Taskbook, T8, T9, R1): the planner's blocks of work, without the breaks and the work a change removed or that was not placed; a day on
 * leave or a closed holiday is kept, marked Skipped.
 */
export function taskbookPlanDays(organizationId: string, from: string, to: string): PlannedDay[] {
    return taskbookPlanBlocks(organizationId, from, to)
        .filter((block): block is PlanBlock & { name: string; kind: "activity" | "session" } => block.kind !== "break" && !block.removed && block.hours > 0);
}

/** Writes a session Offering's day or turn onto Infrastructure & Capability and saves the Business System. */
export function saveTaskbookSession(organizationId: string, offeringId: string, placement: SessionPlacementValue): void {
    const found = capabilityOf(organizationId);
    if (!found) {
        return;
    }
    const { session, sectionNumber, capability } = found;
    session.saveResponse(sectionNumber, { ...capability, sessions: { ...(capability.sessions ?? {}), [offeringId]: placement } });
    StorageService.saveInterview(organizationId, session);
}

/** Writes one person's placing of an activity (T8) onto Infrastructure & Capability and saves the Business System; an empty placing is taken away. */
export function saveActivityPlacement(organizationId: string, activityId: string, personId: string, placement: ActivityPlacementValue): void {
    const found = capabilityOf(organizationId);
    if (!found) {
        return;
    }
    const { session, sectionNumber, capability } = found;
    const placed = (activity: BusinessActivityValue): BusinessActivityValue => {
        if (activity.id !== activityId) {
            return activity;
        }
        const placements = { ...(activity.placements ?? {}) };
        if (Object.keys(placement).length) {
            placements[personId] = placement;
        } else {
            delete placements[personId];
        }
        const next: BusinessActivityValue = { ...activity, placements };
        if (!Object.keys(placements).length) {
            delete next.placements;
        }
        return next;
    };
    session.saveResponse(sectionNumber, {
        ...capability,
        activities: capability.activities.map(category => ({ ...category, activities: category.activities.map(placed) })),
        offering: { ...capability.offering, activities: capability.offering.activities.map(placed) }
    });
    StorageService.saveInterview(organizationId, session);
}

/** How far back the Log reaches the first time it is written: a year, as the Calendar (CalendarTaskService, SCHEDULE_WINDOW_PAST_MONTHS). */
const LOG_FIRST_DAYS = 365;

/**
 * THE LOG, BROUGHT UP TO YESTERDAY (T13): each day from the last one written to yesterday gets its records, once: each placed day of work (not the Skipped
 * ones), each task due that day (its Done tick as it stands) and each day of leave. A day already written is never written again, so a later change to the
 * plan never rewrites the past.
 */
export function taskbookLog(organizationId: string, today: string = todayIsoDate()): TaskbookLogValue {
    const log = asTaskbookLog(OrganizationService.getTaskbookLog(organizationId));
    const yesterday = addDays(today, -1);
    const from = log.loggedTo ? addDays(log.loggedTo, 1) : addDays(today, -LOG_FIRST_DAYS);
    if (from > yesterday || !capabilityOf(organizationId)) {
        return log;
    }
    const records: LogRecordValue[] = taskbookPlanDays(organizationId, from, yesterday)
        .filter(day => !day.skipped && day.hours > 0)
        .map(day => ({ id: randomId("record"), personId: day.personId, date: day.date, kind: day.kind, ref: day.activityId, name: day.name, planned: Math.round(day.hours * 100) / 100, hours: hoursText(day.hours), start: day.start, end: day.end, done: true, note: "" }));
    for (const person of taskbookPeople(organizationId)) {
        for (const row of person.leave) {
            for (const date of leaveDays([row])) {
                if (date >= from && date <= yesterday) {
                    records.push({ id: randomId("record"), personId: person.id, date, kind: "leave", ref: row.id, name: DATE_AWAY_KINDS.find(kind => kind.id === row.kind)?.label ?? "Leave", planned: 0, hours: "", start: "", end: "", done: true, note: "" });
                }
            }
        }
    }
    // (A record already kept for the same person, day and work -- one an example brings, edited -- is not written twice.)
    const kept = new Set(log.records.map(record => record.personId + "|" + record.date + "|" + record.kind + "|" + record.ref));
    const next = { loggedTo: yesterday, records: [...log.records, ...records.filter(record => !kept.has(record.personId + "|" + record.date + "|" + record.kind + "|" + record.ref))] };
    OrganizationService.saveTaskbookLog(organizationId, next);
    return next;
}

/** The Log as saved, read only: for a first draw, which must not write (the Taskbook brings it up to yesterday after it is drawn, with taskbookLog). */
export function savedTaskbookLog(organizationId: string): TaskbookLogValue {
    return asTaskbookLog(OrganizationService.getTaskbookLog(organizationId));
}

/** Saves the Log's records as edited (a record changed, added or taken away), keeping the last day written. */
export function saveTaskbookLog(organizationId: string, records: LogRecordValue[]): void {
    const log = asTaskbookLog(OrganizationService.getTaskbookLog(organizationId));
    OrganizationService.saveTaskbookLog(organizationId, { loggedTo: log.loggedTo, records });
}

/** A piece of work on a day of the Overview: planned from the plan (today on), or recorded in the Log (before today). */
export interface OverviewEntry {
    personId: string;
    name: string;
    /** The activity's or the session Offering's id; "" for added work. */
    ref: string;
    kind: "activity" | "session" | "added";
    start: string;
    end: string;
    planned: number;
    /** Before today: the hours worked, as the Log records them where Done (0 where Not done). */
    done?: number;
}

/** One day of the Overview. */
export interface OverviewDay {
    date: string;
    /** Not a working day: a closed weekday, a Closed special day, or a public holiday the business is closed on. */
    closed: boolean;
    /** The public holiday's name ("" none). */
    holiday: string;
    /** Who is on leave. */
    leave: string[];
    /** Each person's open hours that day (the day's opening hours; none on leave or a closed day). */
    open: Record<string, number>;
    entries: OverviewEntry[];
}

/**
 * THE OVERVIEW (the Taskbook, T10, A6, R3; a linear timeline since the owner's 2026-12-18 14:03 UTC+2): every day from `from` to `to`, its work planned (today on, from the plan) or recorded (before today, from the Log), whether it
 * is closed or a holiday, who is on leave, and each person's open hours, for the hours left for making and delivery.
 */
export function taskbookOverview(organizationId: string, from: string, to: string, today: string = todayIsoDate()): { people: { id: string; name: string }[]; days: OverviewDay[] } | null {
    const found = capabilityOf(organizationId);
    const work = taskbookActivities(organizationId);
    if (!found || !work || to < from) {
        return null;
    }
    const { context, away, holidayNames } = placingOf(found, from, to);
    const people = work.people.filter(person => person.group !== "Partner").map(person => ({ id: person.id, name: person.name }));
    const planFrom = today > from ? today : from;
    const planned = planFrom <= to ? taskbookPlanDays(organizationId, planFrom, to).filter(day => !day.skipped) : [];
    const records = asTaskbookLog(OrganizationService.getTaskbookLog(organizationId)).records
        .filter(record => record.date >= from && record.date <= to && record.date < today && (record.kind === "activity" || record.kind === "session" || record.kind === "added"));
    const byDate = new Map<string, OverviewEntry[]>();
    const push = (date: string, entry: OverviewEntry) => (byDate.get(date) ?? byDate.set(date, []).get(date)!).push(entry);
    planned.forEach(day => push(day.date, { personId: day.personId, name: day.name, ref: day.activityId, kind: day.kind, start: day.start, end: day.end, planned: day.hours }));
    records.forEach(record => push(record.date, { personId: record.personId, name: record.name || "Unnamed work", ref: record.ref, kind: record.kind as OverviewEntry["kind"], start: record.start, end: record.end, planned: record.planned, done: record.done ? Number.parseFloat(record.hours) || 0 : 0 }));
    const days: OverviewDay[] = [];
    for (let date = from; date <= to; date = addDays(date, 1)) {
        const closed = !workingDay(date, context);
        const leave = people.filter(person => away(person.id).has(date)).map(person => person.id);
        const span = dayHours(date, context.openingHours, holidayNames.get(date));
        const length = Math.max(0, (minutes(span.to) - minutes(span.from)) / 60);
        days.push({
            date,
            closed,
            holiday: holidayNames.get(date) ?? "",
            leave,
            open: Object.fromEntries(people.map(person => [person.id, closed || leave.includes(person.id) ? 0 : length])),
            entries: (byDate.get(date) ?? []).sort((a, b) => a.start.localeCompare(b.start))
        });
    }
    return { people, days };
}

/** Writes a person's rows of an activity (the organisation planner, section 3); none takes the person's placing away (the defaults come back). */
export function saveActivitySlots(organizationId: string, activityId: string, personId: string, slots: PlacementSlot[] | null): void {
    saveActivityPlacement(organizationId, activityId, personId, slots ? { slots } : {});
}

/** Writes the planner's changes (section 2) onto Infrastructure & Capability and saves the Business System; none takes them away. */
export function saveTaskbookChanges(organizationId: string, changes: TaskbookChange[]): void {
    const found = capabilityOf(organizationId);
    if (!found) {
        return;
    }
    const { session, sectionNumber, capability } = found;
    const next: BusinessCapabilityValue = { ...capability, taskbookChanges: changes };
    if (!changes.length) {
        delete next.taskbookChanges;
    }
    session.saveResponse(sectionNumber, next);
    StorageService.saveInterview(organizationId, session);
}

/** A person's Leave as the Taskbook shows it: the rows, each row's days, and a member of staff's days a year by law. */
export interface TaskbookLeave {
    id: string;
    name: string;
    leave: DateAwayValue[];
    /** Each row's days away: its working days (open, not a public holiday the business is closed on), by row id. */
    days: Record<string, number>;
    /** Staff: the days the law gives a year; null for a founder. */
    allowance: { days: number } | null;
    /** Staff: what each kind of leave means for the pay in the business's country (parentalLeave.ts, Questions 19 s4.29); empty for a founder. */
    notes: Partial<Record<DateAwayKind, ReturnType<typeof leaveNotes>>>;
}

/**
 * THE PLANNER'S LEAVE (section 5; owner, 2026-12-20: "next to the dates should exist the sum of that leave, and at the end a sum of the total days in that
 * year ... for the staff, should exist the legal holidays per country, and the remaining"): each founder and member of staff with their Leave, each row's
 * working days, and a member of staff's days a year by law (the least paid leave, in weeks of their working week: the open days a week) with the days of
 * Holiday used this year.
 */
export function taskbookLeave(organizationId: string, today: string = todayIsoDate()): TaskbookLeave[] {
    const found = capabilityOf(organizationId);
    if (!found) {
        return [];
    }
    const year = today.slice(0, 4);
    const people = taskbookPeople(organizationId);
    const dates = people.flatMap(person => person.leave.flatMap(row => [row.from, row.to].filter(Boolean)));
    const first = [year + "-01-01", ...dates].sort()[0];
    const last = [year + "-12-31", ...dates].sort().reverse()[0];
    const { context } = placingOf(found, first, last);
    // (The province's or territory's own least leave, "CA-SK": the law by place proposal, 2026-12-27.)
    const place = workPlaceOf(found.organisation);
    const weeks = leastTimeOffWeeks(found.organisation.country, today, place);
    const openDays = WEEKDAYS.filter(day => found.capability.openingHours ? found.capability.openingHours.days[day.id].open : day.id !== "sat" && day.id !== "sun").length;
    return people.map(person => {
        const days = Object.fromEntries(person.leave.map(row => [row.id, [...leaveDays([row])].filter(date => workingDay(date, context)).length]));
        return {
            id: person.id, name: person.name, leave: person.leave, days,
            allowance: person.group !== "Founder" && weeks !== null && weeks > 0 ? { days: Math.round(weeks * openDays * 10) / 10 } : null,
            notes: person.group === "Founder" ? {} : Object.fromEntries((["holiday", "parental", "training"] as const).map(kind => [kind, leaveNotes(found.organisation.country, kind, place)]))
        };
    });
}


/**
 * WHERE A CARD THE APP MAKES FOR A CHANNEL'S WORK STANDS (the bookkeeping proposal, change 5: "Done in: Bookkeeping" on each return's card): the Activity card
 * of that work on Infrastructure & Capability, the founder's own card where it stands in: its name, and the place a link opens (LinkTarget). Null where
 * there is none.
 */
export function channelActivityPlace(organizationId: string, channelActivity: string): { name: string; place: LinkTarget } | null {
    const found = capabilityOf(organizationId);
    const card = found ? [...found.capability.activities.flatMap(category => category.activities), ...found.capability.offering.activities].find(activity => activity.channelActivity === channelActivity) : undefined;
    return found && card ? { name: card.name.trim() || "Unnamed activity", place: { kind: "card", organizationId, systemNumber: BUSINESS_SYSTEM, sectionNumber: found.sectionNumber, card: card.id } } : null;
}
