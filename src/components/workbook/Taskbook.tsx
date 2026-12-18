import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import TabList from "../controls/TabList.tsx";
import CardFrame from "../controls/CardFrame.tsx";
import CardTitleRow from "../controls/CardTitleRow.tsx";
import DatesAway from "../interview/cards/DatesAway.tsx";
import TaskRows from "../interview/cards/TaskRows.tsx";
import ResponsibilityFilter from "../interview/fields/ResponsibilityFilter.tsx";
import WorkbookTools from "./WorkbookTools.tsx";
import { land } from "../interview/tiles/jumpTo.ts";
import FoldHead from "../controls/FoldHead.tsx";
import { OpeningHoursCard, PersonActivities, SessionsParts } from "./TaskbookActivities.tsx";
import PersonLog from "./TaskbookLog.tsx";
import TaskbookOverview from "./TaskbookOverview.tsx";
import { saveActivityPlacement, saveTaskbookActivities, saveTaskbookLog, saveTaskbookPerson, saveTaskbookSession, taskbookActivities, taskbookLog, taskbookPeople, taskbookOverview, taskbookPlanDays, taskbookSessions, type PlannedDay, type TaskbookPerson } from "../../services/TaskbookService.ts";
import { addDays, type ActivityPlacementValue, type SessionPlacementValue } from "../../framework/engine/capability/activityPlacement.ts";
import { stepWindow, windowOf, type TimelineZoom } from "../../framework/engine/capability/timelineWindow.ts";
import type { LogRecordValue } from "../../framework/engine/capability/taskbookLog.ts";
import { todayIsoDate } from "../../framework/engine/answers/AnswerProcess.ts";
import { tasksByDue } from "../../framework/engine/capability/tasks.ts";

/** Where a link lands: a task's or a leave row's group, an activity's, the Log or the Overview. */
type TaskbookTab = "tasks" | "leave" | "activities" | "log" | "overview";

/** The page's views: the Plan (each person's activities, tasks and leave on one page; owner, 2026-12-18 13:36 UTC+2), the Log, the Overview. */
type TaskbookView = "plan" | "log" | "overview";

const VIEWS: readonly { id: TaskbookView; label: string }[] = [{ id: "plan", label: "Plan" }, { id: "log", label: "Log" }, { id: "overview", label: "Overview" }];

/** A person's three groups on the Plan, in this order. */
type PlanGroup = "activities" | "tasks" | "leave";

const viewOf = (tab: TaskbookTab): TaskbookView => tab === "log" || tab === "overview" ? tab : "plan";

/** The plan the Activities show: the year ahead, from today. */
function planAhead(organizationId: string, today: string): PlannedDay[] {
    return taskbookPlanDays(organizationId, today, addDays(today, 365));
}

/** The Tasks funnel's first set: the rows by their Done tick. */
const OPEN = "Open";
const DONE = "Done";
/** The Overview funnel's first set: the kinds of work on the timeline (owner, 2026-12-18 14:03 UTC+2: "Use filters"). */
const ACTIVITIES = "Activities";
const SESSIONS = "Sessions";
const LEAVE = "Leave";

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
    landing?: { tab: TaskbookTab; person: string; row: string };
}) {
    const today = todayIsoDate();
    const [tab, setTab] = useState<TaskbookView>(viewOf(landing?.tab ?? "tasks"));
    // (The person's groups folded on the Plan, "<person>:<group>"; all shown at first. The Opening Hours & Sessions folded at first.)
    const [folded, setFolded] = useState<ReadonlySet<string>>(new Set());
    const [hoursOpen, setHoursOpen] = useState(false);
    const fold = (key: string) => setFolded(current => {
        const next = new Set(current);
        if (!next.delete(key)) {
            next.add(key);
        }
        return next;
    });
    const [people, setPeople] = useState<TaskbookPerson[]>(() => taskbookPeople(organizationId));
    const [work, setWork] = useState(() => taskbookActivities(organizationId));
    const [sessions, setSessions] = useState(() => taskbookSessions(organizationId));
    const [plan, setPlan] = useState(() => planAhead(organizationId, today));
    // (The Log: brought up to yesterday when the Taskbook opens, then as edited.)
    const [log, setLog] = useState(() => taskbookLog(organizationId, today).records);
    // (The Overview's timeline: its zoom and window, this month at first; "period" where From and To were chosen.)
    const [zoom, setZoom] = useState<TimelineZoom | "period">("month");
    const [span, setSpan] = useState(() => windowOf("month", today));
    const overview = useMemo(() => tab === "overview" ? taskbookOverview(organizationId, span.from, span.to, today) : null,
        // (Read again when the tab opens, the window changes or the plan or the Log changes.)
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [tab, span, organizationId, plan, log]);
    // (The funnel: the rows ticked off by their Done tick and the people ticked off, by name; every one shows at first.)
    const [off, setOff] = useState<ReadonlySet<string>>(new Set());
    const section = useRef<HTMLElement | null>(null);

    useEffect(() => {
        setPeople(taskbookPeople(organizationId));
        setWork(taskbookActivities(organizationId));
        setSessions(taskbookSessions(organizationId));
        setPlan(planAhead(organizationId, todayIsoDate()));
        setLog(taskbookLog(organizationId, todayIsoDate()).records);
    }, [organizationId]);

    // A link from the Calendar: its tab, then its row in view and framed (Design 2 s10, "Every internal link opens the exact card").
    useEffect(() => {
        if (!landing) {
            return;
        }
        setTab(viewOf(landing.tab));
        setOff(new Set());
        if (landing.tab === "tasks" || landing.tab === "leave" || landing.tab === "activities") {
            const group: PlanGroup = landing.tab;
            setFolded(current => new Set([...current].filter(key => key !== landing.person + ":" + group)));
        }
        const timer = window.setTimeout(() => {
            const card = section.current?.querySelector<HTMLElement>("[data-anchor=\"" + landing.person + "\"]");
            if (!card) {
                return;
            }
            const person = people.find(entry => entry.id === landing.person);
            if (!person || landing.tab === "activities" || landing.tab === "log" || landing.tab === "overview") {
                land(card.querySelector<HTMLElement>("[data-group=\"activities\"]") ?? card);
                return;
            }
            const at = landing.tab === "tasks" ? tasksByDue(person.tasks).findIndex(row => row.id === landing.row) : person.leave.findIndex(row => row.id === landing.row);
            const group = card.querySelector<HTMLElement>("[data-group=\"" + landing.tab + "\"]") ?? card;
            const row = group.querySelectorAll<HTMLElement>(".business-capability-plan-stage")[at];
            land(row ?? group);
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
        setPlan(planAhead(organizationId, today));
    };
    const place = (activityId: string, personId: string, placement: ActivityPlacementValue) => {
        saveActivityPlacement(organizationId, activityId, personId, placement);
        setWork(taskbookActivities(organizationId));
        setPlan(planAhead(organizationId, today));
    };
    const saveSession = (offeringId: string, placement: SessionPlacementValue) => {
        saveTaskbookSession(organizationId, offeringId, placement);
        setSessions(taskbookSessions(organizationId));
        setPlan(planAhead(organizationId, today));
    };
    const saveLog = (personId: string, records: LogRecordValue[]) => {
        const next = [...log.filter(record => record.personId !== personId), ...records];
        setLog(next);
        saveTaskbookLog(organizationId, next);
    };

    // (The Plan's people: the founders, the staff, then the partners in an activity's Team (taskbookActivities); a founder or staff member's tasks and leave
    // beside their activities. With no Infrastructure & Capability answer yet, the people alone.)
    const planPeople = work ? work.people.map(person => ({ id: person.id, name: person.name, work: person, own: people.find(entry => entry.id === person.id) }))
        : people.map(person => ({ id: person.id, name: person.name, work: undefined, own: person }));
    const names = (work?.people ?? people).map(person => person.name);
    const shownRow = (done: boolean) => !off.has(done ? DONE : OPEN);
    const sets = [...(tab === "plan" ? [[OPEN, DONE]] : tab === "overview" ? [[ACTIVITIES, SESSIONS, LEAVE]] : []), ...(names.length > 1 ? [names] : [])];
    const workPeople = (work?.people ?? []).filter(person => !off.has(person.name));
    const shownPlan = planPeople.filter(person => !off.has(person.name));
    const group = (person: { id: string; name: string }, id: PlanGroup, name: string, count: number, body: ReactNode) => {
        const open = !folded.has(person.id + ":" + id);
        return (
            <div className="taskbook-group" data-group={id}>
                <FoldHead open={open} label={name + " of " + person.name} name={name} count={count} onToggle={() => fold(person.id + ":" + id)} />
                {open && body}
            </div>
        );
    };

    return (
        <section className="glossary-section taskbook" aria-label="Taskbook" ref={section}>

            {sets.length > 0 && people.length > 0 && (
                <WorkbookTools>
                    <ResponsibilityFilter
                        key={tab}
                        off={off}
                        sets={sets}
                        label={tab === "plan" ? "Choose which tasks and people show" : tab === "log" ? "Choose whose records show" : "Choose which work and people show"}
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

            <TabList label="Taskbook" tabs={VIEWS} value={tab} onChange={setTab} />

            {tab === "overview" ? (
            <div className="taskbook-page" role="tabpanel" aria-label="Overview">
                {!overview && <p className="glossary-empty">Nothing to show yet. The timeline of the activities of 3. Business System → Infrastructure & Capability shows here.</p>}
                {overview && work && (
                    <TaskbookOverview
                        organizationId={organizationId}
                        sectionNumber={work.sectionNumber}
                        zoom={zoom}
                        from={span.from}
                        to={span.to}
                        onZoom={(next, anchor) => { setZoom(next); setSpan(windowOf(next, anchor ?? span.from)); }}
                        onWindow={(from, to) => { setZoom("period"); setSpan({ from, to }); }}
                        onStep={(direction) => setSpan(stepWindow(zoom, span.from, span.to, direction))}
                        onToday={() => { const next = zoom === "period" ? "month" : zoom; setZoom(next); setSpan(windowOf(next, today)); }}
                        days={overview.days}
                        people={work.people.map(person => ({ id: person.id, name: person.name }))}
                        shown={new Set(workPeople.map(person => person.id))}
                        kinds={{ activities: !off.has(ACTIVITIES), sessions: !off.has(SESSIONS), leave: !off.has(LEAVE) }}
                        today={today}
                    />
                )}
            </div>
            ) : tab === "log" ? (
            <div className="taskbook-page" role="tabpanel" aria-label="Log">
                {!work && <p className="glossary-empty">Nothing to show yet. The days that have passed of the activities, tasks and leave of 3. Business System → Infrastructure & Capability show here.</p>}
                {work && workPeople.map(person => (
                    <CardFrame key={person.id} className="taskbook-card" data-anchor={person.id}>
                        <CardTitleRow className="taskbook-card-title">
                            <h3 className="taskbook-card-name">{person.name}</h3>
                        </CardTitleRow>
                        <div className="taskbook-rows">
                            <PersonLog personId={person.id} personName={person.name} records={log.filter(record => record.personId === person.id)} today={today} onChange={(records) => saveLog(person.id, records)} />
                        </div>
                    </CardFrame>
                ))}
            </div>
            ) : (
            <div className="taskbook-page" role="tabpanel" aria-label="Plan">
                {planPeople.length === 0 && <p className="glossary-empty">No one to show yet. The founders and the staff of 3. Business System → Infrastructure & Capability show here.</p>}
                {planPeople.length > 0 && shownPlan.length === 0 && <p className="glossary-empty">No one to show: the funnel leaves them all out.</p>}
                {shownPlan.map(person => (
                    <CardFrame key={person.id} className="taskbook-card" data-anchor={person.id}>
                        <CardTitleRow className="taskbook-card-title">
                            <h3 className="taskbook-card-name">{person.name}</h3>
                        </CardTitleRow>
                        <div className="taskbook-rows">
                            {person.work && work && group(person, "activities", "Activities", person.work.activities.length, (
                                <PersonActivities
                                    organizationId={organizationId}
                                    sectionNumber={work.sectionNumber}
                                    person={person.work}
                                    onUsualStart={(time) => saveWork({ usualStart: { person: person.id, time } })}
                                    onStartTime={(activity, time) => saveWork({ startTime: { activity, person: person.id, time } })}
                                    openingHours={work.openingHours}
                                    plan={plan.filter(day => day.personId === person.id)}
                                    onPlace={(activity, placement) => place(activity, person.id, placement)}
                                />
                            ))}
                            {person.own && group(person, "tasks", "Tasks", person.own.tasks.filter(task => !task.done).length, (
                                <TaskRows what={person.name} rows={person.own.tasks} shown={(task) => shownRow(task.done)} onChange={(tasks) => change(person.own!, { tasks })} />
                            ))}
                            {person.own && group(person, "leave", "Leave", person.own.leave.length, (
                                <DatesAway what={person.name} rows={person.own.leave} onChange={(leave) => change(person.own!, { leave })} />
                            ))}
                        </div>
                    </CardFrame>
                ))}
                {work && (
                    <OpeningHoursCard
                        value={work.openingHours}
                        onChange={(openingHours) => saveWork({ openingHours })}
                        open={hoursOpen}
                        onToggle={() => setHoursOpen(current => !current)}
                        sessions={<SessionsParts sessions={sessions} plan={plan} onChange={saveSession} />}
                    />
                )}
            </div>
            )}

        </section>
    );
}
