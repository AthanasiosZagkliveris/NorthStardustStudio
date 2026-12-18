import { useEffect, useRef, useState } from "react";

import TabList from "../controls/TabList.tsx";
import CardFrame from "../controls/CardFrame.tsx";
import CardTitleRow from "../controls/CardTitleRow.tsx";
import DatesAway from "../interview/cards/DatesAway.tsx";
import TaskRows from "../interview/cards/TaskRows.tsx";
import ResponsibilityFilter from "../interview/fields/ResponsibilityFilter.tsx";
import WorkbookTools from "./WorkbookTools.tsx";
import { land } from "../interview/tiles/jumpTo.ts";
import { OpeningHoursCard, PersonActivities } from "./TaskbookActivities.tsx";
import { saveTaskbookActivities, saveTaskbookPerson, taskbookActivities, taskbookPeople, type TaskbookPerson } from "../../services/TaskbookService.ts";
import { tasksByDue } from "../../framework/engine/capability/tasks.ts";

type TaskbookTab = "tasks" | "leave" | "activities";

const TABS: readonly { id: TaskbookTab; label: string }[] = [{ id: "tasks", label: "Tasks" }, { id: "leave", label: "Leave" }, { id: "activities", label: "Activities" }];

/** The Tasks funnel's first set: the rows by their Done tick. */
const OPEN = "Open";
const DONE = "Done";

/**
 * THE TASKBOOK (the Workbook's section after the Review; owner, 2026-12-17 08:14 UTC+2: "Let's create a Taskbook in the workbook. There could add the leaves, and
 * the tasks ... The taskbook should be connected with the organization calendar"; his go 09:50 UTC+2; Workbook spec, "The section: Taskbook"): two tabs (the
 * shared `TabList`, as the Business Documents'), **Tasks** and **Leave**, and in each one card a person -- the founders, then the Delivery Team, then the Admin
 * Team --, their name on the card's title band and their rows under it (`TaskRows`, `DatesAway`). Both are written onto the person's own card value
 * (TaskbookService) and stand on the Calendar, whose links land here, at the row (`landing`).
 */
export default function Taskbook({ organizationId, landing }: {
    organizationId: string;
    /** Where a Calendar link lands: the tab, the person's card and the row. */
    landing?: { tab: "tasks" | "leave"; person: string; row: string };
}) {
    const [tab, setTab] = useState<TaskbookTab>(landing?.tab ?? "tasks");
    const [people, setPeople] = useState<TaskbookPerson[]>(() => taskbookPeople(organizationId));
    const [work, setWork] = useState(() => taskbookActivities(organizationId));
    // (The funnel: the rows ticked off by their Done tick and the people ticked off, by name; every one shows at first.)
    const [off, setOff] = useState<ReadonlySet<string>>(new Set());
    const section = useRef<HTMLElement | null>(null);

    useEffect(() => {
        setPeople(taskbookPeople(organizationId));
        setWork(taskbookActivities(organizationId));
    }, [organizationId]);

    // A link from the Calendar: its tab, then its row in view and framed (Design 2 s10, "Every internal link opens the exact card").
    useEffect(() => {
        if (!landing) {
            return;
        }
        setTab(landing.tab);
        setOff(new Set());
        const timer = window.setTimeout(() => {
            const person = people.find(entry => entry.id === landing.person);
            const card = section.current?.querySelector<HTMLElement>("[data-anchor=\"" + landing.person + "\"]");
            if (!person || !card) {
                return;
            }
            const at = landing.tab === "tasks" ? tasksByDue(person.tasks).findIndex(row => row.id === landing.row) : person.leave.findIndex(row => row.id === landing.row);
            const row = card.querySelectorAll<HTMLElement>(".business-capability-plan-stage")[at];
            land(row ?? card);
        }, 80);
        return () => window.clearTimeout(timer);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [landing]);

    const change = (person: TaskbookPerson, patch: Partial<Pick<TaskbookPerson, "leave" | "tasks">>) => {
        setPeople(current => current.map(entry => entry.id === person.id ? { ...entry, ...patch } : entry));
        saveTaskbookPerson(organizationId, person.id, patch);
    };

    // (The Activities: written onto Infrastructure & Capability, then read again, so every card shows what was saved.)
    const saveWork = (patch: Parameters<typeof saveTaskbookActivities>[1]) => {
        saveTaskbookActivities(organizationId, patch);
        setWork(taskbookActivities(organizationId));
    };

    const names = (tab === "activities" ? work?.people ?? [] : people).map(person => person.name);
    const shownPeople = people.filter(person => !off.has(person.name));
    const shownRow = (done: boolean) => !off.has(done ? DONE : OPEN);
    const sets = [...(tab === "tasks" ? [[OPEN, DONE]] : []), ...(names.length > 1 ? [names] : [])];
    const workPeople = (work?.people ?? []).filter(person => !off.has(person.name));

    return (
        <section className="glossary-section taskbook" aria-label="Taskbook" ref={section}>

            {sets.length > 0 && people.length > 0 && (
                <WorkbookTools>
                    <ResponsibilityFilter
                        key={tab}
                        off={off}
                        sets={sets}
                        label={tab === "tasks" ? "Choose which tasks and people show" : tab === "leave" ? "Choose whose leave shows" : "Choose whose activities show"}
                        allOption
                        onToggle={(option) => setOff(current => {
                            const next = new Set(current);
                            if (!next.delete(option)) {
                                next.add(option);
                            }
                            return next;
                        })}
                    />
                </WorkbookTools>
            )}

            <TabList label="Taskbook" tabs={TABS} value={tab} onChange={setTab} />

            {tab === "activities" ? (
            <div className="taskbook-page" role="tabpanel" aria-label="Activities">
                {!work && <p className="glossary-empty">Nothing to show yet. The Opening Hours and the activities of 3. Business System → Infrastructure & Capability show here.</p>}
                {work && <OpeningHoursCard value={work.openingHours} onChange={(openingHours) => saveWork({ openingHours })} />}
                {work && workPeople.map(person => (
                    <CardFrame key={person.id} className="taskbook-card" data-anchor={person.id}>
                        <CardTitleRow className="taskbook-card-title">
                            <h3 className="taskbook-card-name">{person.name}</h3>
                        </CardTitleRow>
                        <div className="taskbook-rows">
                            <PersonActivities
                                organizationId={organizationId}
                                sectionNumber={work.sectionNumber}
                                person={person}
                                onUsualStart={(time) => saveWork({ usualStart: { person: person.id, time } })}
                                onStartTime={(activity, time) => saveWork({ startTime: { activity, person: person.id, time } })}
                            />
                        </div>
                    </CardFrame>
                ))}
            </div>
            ) : (
            <div className="taskbook-page" role="tabpanel" aria-label={tab === "tasks" ? "Tasks" : "Leave"}>
                {people.length === 0 && <p className="glossary-empty">No one to show yet. The founders and the staff of 3. Business System → Infrastructure & Capability show here.</p>}
                {people.length > 0 && shownPeople.length === 0 && <p className="glossary-empty">No one to show: the funnel leaves them all out.</p>}
                {shownPeople.map(person => (
                    <CardFrame key={person.id} className="taskbook-card" data-anchor={person.id}>
                        <CardTitleRow className="taskbook-card-title">
                            <h3 className="taskbook-card-name">{person.name}</h3>
                        </CardTitleRow>
                        <div className="taskbook-rows">
                            {tab === "tasks"
                                ? <TaskRows what={person.name} rows={person.tasks} shown={(task) => shownRow(task.done)} onChange={(tasks) => change(person, { tasks })} />
                                : <DatesAway what={person.name} rows={person.leave} onChange={(leave) => change(person, { leave })} />}
                        </div>
                    </CardFrame>
                ))}
            </div>
            )}

        </section>
    );
}
