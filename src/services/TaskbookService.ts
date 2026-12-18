import { StorageService } from "./StorageService";
import { AnswerType } from "../framework/enums/AnswerType.ts";
import { asBusinessCapabilityValue, withLegalEntityFounders, type BusinessCapabilityValue } from "../framework/engine/answers/AnswerBusinessCapability.ts";
import { asLegalEntityValue } from "../framework/engine/answers/AnswerLegal.ts";
import type { DateAwayValue } from "../framework/engine/capability/datesAway.ts";
import type { TaskValue } from "../framework/engine/capability/tasks.ts";
import type { OpeningHoursValue } from "../framework/engine/capability/openingHours.ts";
import type { BusinessActivityValue } from "../framework/engine/capability/types.ts";
import { todayIsoDate } from "../framework/engine/answers/AnswerProcess.ts";
import type { InterviewSession } from "../framework/interview/InterviewSession.ts";

/**
 * THE TASKBOOK'S PEOPLE (the Taskbook, T1 to T3; owner, 2026-12-17 09:50 UTC+2, "Proposal go"; Workbook spec, "The section: Taskbook"): every founder, then the
 * Delivery Team, then the Admin Team, each with their Leave and their tasks. Both are kept on the person's own card value on Infrastructure & Capability
 * (`datesAway`, `tasks`), so the Calendar, the examples and every saved answer read them where they always were; the Workbook is where they are written.
 */

const BUSINESS_SYSTEM = 3;
const FOUNDATION_SYSTEMS = [1, 2, 3, 4];

type TaskbookGroup = "Founder" | "Delivery Team" | "Admin Team";

export interface TaskbookPerson {
    id: string;
    name: string;
    group: TaskbookGroup;
    leave: DateAwayValue[];
    tasks: TaskValue[];
}

function load(organizationId: string, systemNumber: number): InterviewSession | null {
    try {
        return StorageService.loadInterview(organizationId, systemNumber);
    } catch {
        return null;
    }
}

/** The Business System's session and its Infrastructure & Capability section, with the founders as the Legal Entity names them (as the page draws them). */
function capabilityOf(organizationId: string): { session: InterviewSession; sectionNumber: number; capability: BusinessCapabilityValue } | null {
    const session = load(organizationId, BUSINESS_SYSTEM);
    const section = session?.getSections().find(candidate => candidate.answer?.type === AnswerType.BusinessCapability);
    if (!session || !section) {
        return null;
    }
    let legalFounders = asLegalEntityValue(undefined).founders;
    for (const number of FOUNDATION_SYSTEMS) {
        const other = number === BUSINESS_SYSTEM ? session : load(organizationId, number);
        const legal = other?.getSections().find(candidate => candidate.answer?.type === AnswerType.LegalEntity);
        if (other && legal) {
            legalFounders = asLegalEntityValue(other.getResponse(legal.number)).founders;
            break;
        }
    }
    return { session, sectionNumber: section.number, capability: withLegalEntityFounders(asBusinessCapabilityValue(session.getResponse(section.number)), legalFounders) };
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
        ...capability.founders.map(founder => ({ id: founder.id, name: founder.name.trim() || "Founder", group: "Founder" as const, leave: founder.datesAway ?? [], tasks: founder.tasks ?? [] })),
        ...staffOf(capability).map(({ slot, group }) => ({ id: slot.id, name: slot.name.trim() || "Unnamed staff", group, leave: slot.datesAway ?? [], tasks: slot.tasks ?? [] }))
    ];
}

/** Writes one person's Leave or tasks onto their card value and saves the Business System. An empty list is taken away, as the page does. */
export function saveTaskbookPerson(organizationId: string, personId: string, patch: { leave?: DateAwayValue[]; tasks?: TaskValue[] }): void {
    const found = capabilityOf(organizationId);
    if (!found) {
        return;
    }
    const { session, sectionNumber, capability } = found;
    const apply = <T extends { id: string; datesAway?: DateAwayValue[]; tasks?: TaskValue[] }>(entry: T): T => {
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
        if (patch.tasks) {
            if (patch.tasks.length) {
                next.tasks = patch.tasks;
            } else {
                delete next.tasks;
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

/** A task's Done tick, from the Calendar: the person's task by its id. */
export function setTaskDone(organizationId: string, personId: string, taskId: string, done: boolean): void {
    const person = taskbookPeople(organizationId).find(entry => entry.id === personId);
    if (person) {
        saveTaskbookPerson(organizationId, personId, { tasks: person.tasks.map(task => task.id === taskId ? { ...task, done } : task) });
    }
}

/** A person of the Taskbook's Activities: a founder, a member of staff, or a partner that is in an activity's Team (the review, A5). */
export interface TaskbookActivityPerson {
    id: string;
    name: string;
    group: TaskbookGroup | "Partner";
    /** Their Usual Start ("HH:MM", "" not set). */
    usualStart: string;
    /** The activities whose Team they are in, still running (not Completed, a one-off not ended), in the cards' order: Infrastructure's, then the Offerings'. */
    activities: BusinessActivityValue[];
}

/** THE TASKBOOK'S ACTIVITIES (T6, T7, T9): the Opening Hours, the section that holds them, and each person with their running activities. */
export function taskbookActivities(organizationId: string): { openingHours: OpeningHoursValue | undefined; sectionNumber: number; people: TaskbookActivityPerson[] } | null {
    const found = capabilityOf(organizationId);
    if (!found) {
        return null;
    }
    const { capability, sectionNumber } = found;
    // (From today on: a one-off whose End date has passed is the Log's, not the plan's.)
    const today = todayIsoDate();
    const running = [...capability.activities.flatMap(category => category.activities), ...capability.offering.activities]
        .filter(activity => !activity.completed && !(activity.timing === "one-off" && activity.endDate !== "" && activity.endDate < today));
    const partners = [...capability.professionals, ...capability.providers, ...capability.offering.professionals, ...capability.offering.providers];
    const people: Omit<TaskbookActivityPerson, "usualStart" | "activities">[] = [
        ...capability.founders.map(founder => ({ id: founder.id, name: founder.name.trim() || "Founder", group: "Founder" as const })),
        ...staffOf(capability).map(({ slot, group }) => ({ id: slot.id, name: slot.name.trim() || "Unnamed staff", group })),
        ...partners.filter(partner => running.some(activity => activity.performerIds.includes(partner.id)))
            .map(partner => ({ id: partner.id, name: partner.name.trim() || "Unnamed partner", group: "Partner" as const }))
    ];
    return {
        openingHours: capability.openingHours,
        sectionNumber,
        people: people.map(person => ({
            ...person,
            usualStart: capability.usualStarts?.[person.id] ?? "",
            activities: running.filter(activity => activity.performerIds.includes(person.id))
        }))
    };
}

/** Writes the Taskbook's Activities onto Infrastructure & Capability and saves the Business System: the Opening Hours, a Usual Start, an activity's Start Time. */
export function saveTaskbookActivities(organizationId: string, patch: { openingHours?: OpeningHoursValue; usualStart?: { person: string; time: string }; startTime?: { activity: string; person: string; time: string } }): void {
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
