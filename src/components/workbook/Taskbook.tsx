import { useEffect, useMemo, useRef, useState } from "react";

import TabList from "../controls/TabList.tsx";
import CardFrame from "../controls/CardFrame.tsx";
import CardTitleRow from "../controls/CardTitleRow.tsx";
import ResponsibilityFilter from "../interview/fields/ResponsibilityFilter.tsx";
import WorkbookTools from "./WorkbookTools.tsx";
import { land } from "../interview/tiles/jumpTo.ts";
import { BreaksParts, OpeningHoursCard, SessionsParts } from "./TaskbookActivities.tsx";
import TaskbookPlanner, { PLANNER_ORDERS, PLANNER_SHOW, withHues, type PlannerOrder, type PlannerShow } from "./TaskbookPlanner.tsx";
import RadioChoice from "../controls/RadioChoice.tsx";
import PersonLog from "./TaskbookLog.tsx";
import { EarlierLeave } from "./TaskbookLeave.tsx";
import TaskbookOverview from "./TaskbookOverview.tsx";
import TaskbookYear from "./TaskbookYear.tsx";
import { saveActivitySlots, saveTaskbookActivities, saveTaskbookChanges, saveTaskbookLog, saveTaskbookPerson, saveTaskbookSession, savedTaskbookLog, taskbookActivities, taskbookLeave, taskbookLog, taskbookPeople, taskbookOverview, taskbookPlanBlocks, taskbookPlanDays, taskbookSessions, type PlannedDay, type TaskbookPerson } from "../../services/TaskbookService.ts";
import { addDays, type SessionPlacementValue } from "../../framework/engine/capability/activityPlacement.ts";
import { stepWindow, windowOf, type TimelineZoom } from "../../framework/engine/capability/timelineWindow.ts";
import type { LogRecordValue } from "../../framework/engine/capability/taskbookLog.ts";
import { WEEKDAYS } from "../../framework/engine/capability/openingHours.ts";
import { sectionOf, TASKBOOK_SECTIONS, TYPICAL_YEAR, type TaskbookSectionId } from "../../framework/engine/capability/taskbookPlan.ts";

type TypicalSection = Exclude<TaskbookSectionId, "events">;
import { todayIsoDate } from "../../framework/engine/answers/AnswerProcess.ts";

/** Where a link lands: an activity's or a leave row's place on the Plan (a saved link to a task lands there too), the Log or the Overview. */
type TaskbookTab = "tasks" | "leave" | "activities" | "log" | "overview";

/** The page's views: the Plan (the organisation planner; owner, 2026-12-19 12:49 UTC+2), the Log, the Overview. */
type TaskbookView = "plan" | "log" | "overview";

const VIEWS: readonly { id: TaskbookView; label: string }[] = [{ id: "plan", label: "Plan" }, { id: "log", label: "Log" }, { id: "overview", label: "Overview" }];

const viewOf = (tab: TaskbookTab): TaskbookView => tab === "log" || tab === "overview" ? tab : "plan";

/** The plan the Plan shows: the year ahead, from today. */
function planAhead(organizationId: string, today: string): PlannedDay[] {
    return taskbookPlanDays(organizationId, today, addDays(today, 365));
}

/** The planner's blocks: from this week's Monday (the Weekly grid's first day) to a year from today. */
function planBlocks(organizationId: string, today: string) {
    const monday = addDays(today, -((new Date(today + "T00:00:00Z").getUTCDay() + 6) % 7));
    return taskbookPlanBlocks(organizationId, monday, addDays(today, 365));
}

/** The typical plan (TYPICAL_YEAR): the grids of Daily to Annually, never dated, each with its own and the earlier sections' work and changes only. */
function typicalBlocks(organizationId: string): Record<TypicalSection, ReturnType<typeof taskbookPlanBlocks>> {
    const one = (section: TypicalSection) => taskbookPlanBlocks(organizationId, TYPICAL_YEAR + "-01-01", TYPICAL_YEAR + "-12-31", true, section);
    return { daily: one("daily"), weekly: one("weekly"), monthly: one("monthly"), quarterly: one("quarterly"), annually: one("annually") };
}

/** The Overview funnel's first set: the kinds of work on the timeline (owner, 2026-12-18 14:03 UTC+2: "Use filters"). */
/** A person's longest day of the typical week, in Hrs (their work and sessions): the day the law's least break is read for (BreaksParts). */
function longestDay(blocks: ReturnType<typeof taskbookPlanBlocks>, personId: string): number {
    const days = new Map<string, number>();
    for (const block of blocks) {
        if (block.personId === personId && block.kind !== "break" && !block.removed && !block.skipped) days.set(block.date, (days.get(block.date) ?? 0) + block.hours);
    }
    return Math.max(0, ...days.values());
}

const ACTIVITIES = "Activities";
const SESSIONS = "Sessions";
const LEAVE = "Leave";

/**
 * THE TASKBOOK (the Workbook's section after the Review; Workbook spec, "The section: Taskbook"): three tabs (the shared `TabList`), the **Plan** (the
 * organisation planner: the sections in their order, each activity's rows by person, the changes, Events & one-time, Leave; then the Opening Hours), the
 * **Log** and the **Overview**. The Activity cards say what the work is and how many Hrs; the Taskbook says when (TaskbookPlanner). Calendar links land here.
 */
export default function Taskbook({ organizationId, landing }: {
    organizationId: string;
    /** Where a Calendar link lands: the tab, the person and the row. */
    landing?: { tab: TaskbookTab; person: string; row: string };
}) {
    const today = todayIsoDate();
    const [tab, setTab] = useState<TaskbookView>(viewOf(landing?.tab ?? "activities"));
    // (The Opening Hours folded at first: set once and rarely changed.)
    const [hoursOpen, setHoursOpen] = useState(false);
    const [people, setPeople] = useState<TaskbookPerson[]>(() => taskbookPeople(organizationId));
    const [work, setWork] = useState(() => taskbookActivities(organizationId));
    const [sessions, setSessions] = useState(() => taskbookSessions(organizationId));
    const [plan, setPlan] = useState(() => planAhead(organizationId, today));
    const [blocks, setBlocks] = useState(() => planBlocks(organizationId, today));
    const [typical, setTypical] = useState(() => typicalBlocks(organizationId));
    const [leave, setLeave] = useState(() => taskbookLeave(organizationId, today));
    // (The Log: as saved at the first draw, brought up to yesterday just after it (the effect below), then as edited. Never written while drawing: a write
    // then updates the header's saved signal in the middle of this draw, which React refuses (react.dev, "setState in render").)
    const [log, setLog] = useState(() => savedTaskbookLog(organizationId).records);
    // (The Overview's timeline: its zoom and window, this month at first; "period" where From and To were chosen.)
    const [zoom, setZoom] = useState<TimelineZoom | "period">("month");
    const [span, setSpan] = useState(() => windowOf("month", today));
    // (The Overview's Year: this year at first, and the day pressed on it.)
    const [year, setYear] = useState(() => Number(today.slice(0, 4)));
    const [chosen, setChosen] = useState("");
    const yearDays = useMemo(() => tab === "overview" ? taskbookOverview(organizationId, year + "-01-01", year + "-12-31", today)?.days ?? [] : [],
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [tab, year, organizationId, plan, log]);
    const overview = useMemo(() => tab === "overview" ? taskbookOverview(organizationId, span.from, span.to, today) : null,
        // (Read again when the tab opens, the window changes or the plan or the Log changes.)
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [tab, span, organizationId, plan, log]);
    // (The funnel: the people ticked off, by name, and on the Overview the kinds of work; every one shows at first.)
    const [off, setOff] = useState<ReadonlySet<string>>(new Set());
    // (The Plan's order of the activities in a section: the least Hrs first at first (owner, 2026-12-21: "The default sequence should be from least to most
    // hours activity. There should be option to arrange the order most, least, A-Z, Z-A").)
    const [order, setOrder] = useState<PlannerOrder>("least");
    // (The Plan by activity at first, or by team member, each with their activities (owner, 2026-12-27 00:39 UTC+2).)
    const [show, setShow] = useState<PlannerShow>("activity");
    const section = useRef<HTMLElement | null>(null);

    // (Everything read again after a change, so every part shows what was saved.)
    const refresh = () => {
        const now = todayIsoDate();
        setPeople(taskbookPeople(organizationId));
        setWork(taskbookActivities(organizationId));
        setSessions(taskbookSessions(organizationId));
        setPlan(planAhead(organizationId, now));
        setBlocks(planBlocks(organizationId, now));
        setTypical(typicalBlocks(organizationId));
        setLeave(taskbookLeave(organizationId, now));
    };

    useEffect(() => {
        refresh();
        setLog(taskbookLog(organizationId, todayIsoDate()).records);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [organizationId]);

    // A link from the Calendar: its tab, then its place in view and framed (Design 2 s10, "Every internal link opens the exact card").
    useEffect(() => {
        if (!landing) {
            return;
        }
        setTab(viewOf(landing.tab));
        setOff(new Set());
        const timer = window.setTimeout(() => {
            const root = section.current;
            const place = landing.tab === "leave"
                ? root?.querySelector<HTMLElement>("[data-group=\"leave\"]")
                : root?.querySelector<HTMLElement>("[data-activity=\"" + landing.row + "\"]") ?? root?.querySelector<HTMLElement>("[data-anchor=\"planner\"]");
            if (place) {
                land(place);
            }
        }, 80);
        return () => window.clearTimeout(timer);
    }, [landing]);

    // (The Opening Hours and Usual Starts: written onto Infrastructure & Capability, then read again.)
    const saveWork = (patch: Parameters<typeof saveTaskbookActivities>[1]) => {
        saveTaskbookActivities(organizationId, patch);
        refresh();
    };
    const saveSession = (offeringId: string, placement: SessionPlacementValue) => {
        saveTaskbookSession(organizationId, offeringId, placement);
        refresh();
    };
    const saveLog = (personId: string, records: LogRecordValue[]) => {
        const next = [...log.filter(record => record.personId !== personId), ...records];
        setLog(next);
        saveTaskbookLog(organizationId, next);
    };

    const names = (work?.people ?? people).map(person => person.name);
    // (The Plan's funnel also narrows it to chosen sections, so a large team stays readable: the sections that hold work.)
    const sections = tab === "plan" && work ? TASKBOOK_SECTIONS.filter(entry => work.people.some(person => person.activities.some(activity => sectionOf(activity) === entry.id))).map(entry => entry.label) : [];
    const sets = [...(tab === "overview" ? [[ACTIVITIES, SESSIONS, LEAVE]] : []), ...(sections.length > 1 ? [sections] : []), ...(names.length > 1 ? [names] : [])];
    const workPeople = (work?.people ?? []).filter(person => !off.has(person.name));

    return (
        <section className="glossary-section taskbook" aria-label="Taskbook" ref={section}>

            {(sets.length > 0 || (tab === "plan" && work)) && people.length > 0 && (
                <WorkbookTools>
                    <ResponsibilityFilter
                        key={tab}
                        off={off}
                        sets={sets}
                        label={tab === "plan" ? "Choose which sections and people show" : tab === "log" ? "Choose whose records show" : "Choose which work and people show"}
                        allOption
                        active={off.size > 0 || (tab === "plan" && (order !== "least" || show !== "activity"))}
                        after={tab === "plan" ? (
                            <>
                            <RadioChoice
                                className="workbook-forecast-choice"
                                label="Show by"
                                group="taskbook-show"
                                options={PLANNER_SHOW.map(entry => ({ id: entry.id, label: entry.label }))}
                                value={show}
                                onChange={(next) => setShow(next as PlannerShow)}
                            />
                            <RadioChoice
                                className="workbook-forecast-choice"
                                label="Order of the activities"
                                group="taskbook-order"
                                options={PLANNER_ORDERS.map(entry => ({ id: entry.id, label: entry.label }))}
                                value={order}
                                onChange={(next) => setOrder(next as PlannerOrder)}
                            />
                            </>
                        ) : undefined}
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
                    <TaskbookYear
                        year={year}
                        days={yearDays}
                        shown={new Set(workPeople.map(person => person.id))}
                        kinds={{ activities: !off.has(ACTIVITIES), sessions: !off.has(SESSIONS), leave: !off.has(LEAVE) }}
                        today={today}
                        picked={chosen}
                        onYear={setYear}
                        onPick={(date) => { setChosen(date); setZoom("week"); setSpan(windowOf("week", date)); }}
                    />
                )}
                {overview && work && (
                    <TaskbookOverview
                        chosen={chosen}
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
                            {leave.filter(entry => entry.id === person.id).map(entry => <EarlierLeave key={entry.id} person={entry} today={today} />)}
                        </div>
                    </CardFrame>
                ))}
            </div>
            ) : (
            <div className="taskbook-page" role="tabpanel" aria-label="Plan">
                {!work && <p className="glossary-empty">No one to show yet. The founders and the staff of 3. Business System → Infrastructure & Capability show here.</p>}
                {work && (
                    <OpeningHoursCard
                        value={work.openingHours}
                        onChange={(openingHours) => saveWork({ openingHours })}
                        open={hoursOpen}
                        onToggle={() => setHoursOpen(current => !current)}
                        country={work.country}
                        holidays={work.holidays}
                    />
                )}
                {work && (
                    <TaskbookPlanner
                        organizationId={organizationId}
                        sectionNumber={work.sectionNumber}
                        today={today}
                        people={withHues(work.people).filter(person => !off.has(person.name))}
                        openingHours={work.openingHours}
                        holidays={work.holidays}
                        hidden={off}
                        order={order}
                        show={show}
                        changes={work.changes}
                        blocks={blocks}
                        typical={typical}
                        leave={leave.filter(person => !off.has(person.name))}
                        machines={work.machines}
                        sessions={sessions.length ? <SessionsParts sessions={sessions} plan={plan} onChange={saveSession} /> : null}
                        breaks={(
                            <BreaksParts
                                value={work.breaks}
                                onChange={(breaks) => saveWork({ breaks })}
                                onUsualStart={(person, time) => saveWork({ usualStart: { person, time } })}
                                openDays={WEEKDAYS.filter(day => work.openingHours ? work.openingHours.days[day.id].open : day.id !== "sat" && day.id !== "sun").map(day => day.id)}
                                staff={work.people.filter(person => person.group === "Delivery Team" || person.group === "Admin Team").map(person => ({ id: person.id, name: person.name, usualStart: person.usualStart, dayHours: longestDay(typical.weekly, person.id) }))}
                                rule={work.rule}
                                opening={work.openingHours?.from || "09:00"}
                            />
                        )}
                        onSlots={(activity, person, slots) => { saveActivitySlots(organizationId, activity, person, slots); refresh(); }}
                        onChanges={(changes) => { saveTaskbookChanges(organizationId, changes); refresh(); }}
                        onLeave={(person, rows) => { saveTaskbookPerson(organizationId, person, { leave: rows }); refresh(); }}
                    />
                )}
            </div>
            )}

        </section>
    );
}
