import DayButton from "../controls/DayButton.tsx";
import { useEffect, useRef, useState } from "react";

import AddButton from "../controls/AddButton.tsx";
import CardTitleRow from "../controls/CardTitleRow.tsx";
import { useEscapeCloses } from "../interview/fields/useEscapeCloses";
import TextLink from "../interview/fields/TextLink.tsx";
import NavArrow from "../controls/NavArrow.tsx";
import { CalendarTaskAnnotation, OrganizationService } from "../../services/OrganizationService";
import { NotepadService } from "../../services/NotepadService";
import { CalendarTask, getCalendarTasks, getUserCalendarTasks } from "../../services/CalendarTaskService";
import { DateFormat, PreferencesService, type WeekStart } from "../../services/PreferencesService.ts";
import { isoToDisplay } from "../interview/fields/DateCellInput.tsx";
import NotesField from "../interview/fields/NotesField.tsx";
import CalendarFunnel, { CALENDAR_INCLUDES } from "./CalendarFunnel.tsx";
import { CARD_DATE_KINDS, type CardDateKind } from "../../framework/engine/cards/CalendarCardDates.ts";
import { type CalendarPeriod, loadCustomPeriods, presetPeriods, saveCustomPeriods, userPeriods } from "../../services/CalendarPeriods.ts";

import { Capability } from "../../types/capability";
import { FrameworkSystem } from "../../types/system";
import { getCapabilityColor } from "../../data/capabilities";

import { OPEN_CALENDAR } from "./calendarOpen";
import { useRuleLevel } from "../../hooks/useRuleLevel";
import { USER_CALENDAR_ID, loadUserAnnotations, organizationColor, saveUserAnnotation } from "../../services/UserCalendar";

interface OrganizationCalendarPanelProps {

    /**
     * The currently selected Organization -- the Calendar is an
     * Organization-wide concept (its tasks are derived fresh from
     * every System's own saved data, see CalendarTaskService.ts;
     * only the lightweight per-task annotations -- time + notes --
     * live on the Organization document itself, see
     * OrganizationService's task-annotation methods), not tied to
     * any one System/Section, so this is the only thing the panel
     * needs from its host page. Rendered as nothing at all when
     * there isn't one yet (e.g. mid-navigation), the same "nothing
     * selected yet" guard every other Organization-scoped piece of
     * UI already follows.
     */
    organizationId: string | null;

    /**
     * Every Capability, in the same order System Selection's own
     * sidebar (`CapabilityList.tsx`) presents them in -- the
     * Capabilities flyout below just lists them in this order,
     * unfiltered/unsorted.
     */
    capabilities: Capability[];

    /**
     * Every System across every Capability, in flat numerical
     * order (not grouped by Capability) -- the Systems flyout
     * below sorts defensively by `number` regardless of the
     * order it's given in.
     */
    systems: FrameworkSystem[];

    /**
     * Opens the SAME Capability description window System
     * Selection's own sidebar opens on a click -- this rail is a
     * second entry point to that one dialog, not a second dialog.
     */
    onCapabilityOpen: (capability: Capability) => void;

    /**
     * Marks a Capability "active" -- the SAME thing the sidebar's
     * own click does alongside opening the dialog (see
     * CapabilityList.tsx's onClick, which fires both). Without
     * this, picking a Capability from the rail would open its
     * dialog but leave the main page's own System list showing
     * whatever Capability (if any) was already active, which
     * isn't "as it does now when we press on the capability".
     */
    onCapabilitySelect: (capabilityId: string) => void;

    /**
     * Opens the chosen System immediately -- the SAME thing a
     * System tile's own click does on System Selection's main page
     * (see SystemSelection.tsx's `handleSystemSelection`): navigates
     * straight into its interview, resuming wherever it was last
     * left. There is no confirmation step to open a second entry
     * point to anymore; this rail is just another way to trigger
     * the same immediate navigation.
     */
    onSystemOpen: (system: FrameworkSystem) => void;

    /**
     * Jumps straight into a specific System's specific Section --
     * the Calendar's own "Open" link on a task (see
     * CalendarTaskService.ts), so someone looking at a date can go
     * straight to whatever Table row or Operational Log entry
     * actually produced it. Optional: the link only renders when
     * this is provided.
     */
    onOpenTask?: (systemNumber: number, sectionNumber: number, organizationId?: string) => void;

    /**
     * Reports whenever this rail's own flyout opens or closes
     * (any of the 3 handles), so the host page can fold that into
     * its own Escape-key handling ("Escape closes whichever
     * sliding/pop-up window is open, then acts as Back") without
     * this component needing to know anything about Escape or
     * Back itself.
     */
    onOpenChange?: (open: boolean) => void;

    /**
     * Bumping this (to any new value) force-closes the rail's
     * flyout from the OUTSIDE -- e.g. the host page's own Escape
     * handler. A plain boolean would work just as well right up
     * until the rail is already closed and Escape is pressed
     * again with nothing else open; a monotonically-changing
     * signal always re-fires the effect, a repeated `false` would
     * not.
     */
    closeSignal?: number;

    /**
     * True while a "child window" this rail itself opened -- the
     * "Start Interview" confirmation or the Capability description
     * dialog, both reachable from a click inside this rail's own
     * Systems/Capabilities flyout -- is still open. Those dialogs
     * render as their own full-page overlays, OUTSIDE this rail's
     * own DOM subtree, so a plain click-outside-closes-the-rail
     * check would otherwise see every click inside them as "outside
     * the rail" and close it out from under the dialog it just
     * opened. While this is true, every one of this rail's own
     * close triggers (mouse leaving, focus leaving, clicking
     * outside) is suppressed -- the rail only closes once the child
     * dialog itself closes and the mouse/focus/click genuinely
     * leaves afterward.
     */
    suppressClose?: boolean;
    /**
     * THE CALENDAR ALONE, on any page (owner, 2026-11-21 04:05 UTC+2: "Selecting the Calendar should not move back to the beginning, but should open the side
     * panel"): the rail with its Calendar handle and flyout only, drawn while the Calendar is open and nothing at all while it is closed; it closes as the
     * rail does (a press outside, the pointer leaving, Escape). The header mounts it on every page but System Selection, which has the whole rail.
     */
    alone?: boolean;

}

const WEEKDAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
// (The names a screen reader says for a day: "Thursday 10 December 2026".)
const WEEKDAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const MONTH_LABELS = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
];

// A day cell only has room for so many indicator dots before it
// starts fighting the day number for space -- beyond this many
// tasks on one date, the rest collapse into a small "+N" badge
// instead (still counted, never silently dropped).
//
// Three rather than four: the dots now sit in a row beside each
// other rather than stacked (see `.org-calendar-day-dots`), so
// what limits them is the cell's WIDTH, shared with the "+N"
// badge that appears the moment they are limited at all.
const MAX_VISIBLE_DOTS = 3;

// Which of the rail's flyouts (if any) is currently showing in
// the shared content pane -- `null` means the rail is fully
// collapsed to just its three handles.
type RailTab = "calendar" | "capabilities" | "systems" | null;

/** What opens the Calendar from the Menu (ToolsMenu.tsx): `calendarOpen.ts`. */
export { openCalendar } from "./calendarOpen";

function pad2(value: number): string {
    return String(value).padStart(2, "0");
}

function toIsoDate(year: number, month: number, day: number): string {
    return `${year}-${pad2(month + 1)}-${pad2(day)}`;
}

function todayIso(): string {
    const now = new Date();
    return toIsoDate(now.getFullYear(), now.getMonth(), now.getDate());
}

/** Every task landing on exactly `iso` -- every discovered task is a single specific date, never a range. */
function tasksOnDate(tasks: CalendarTask[], iso: string): CalendarTask[] {
    return tasks.filter(task => task.date === iso);
}

// A schedule-derived task's own taskId always ends in "-YYYY-MM-DD"
// (see CalendarTaskService.ts's own construction) -- stripping
// exactly that trailing 11 characters ("-" + 10-digit ISO date)
// leaves the stable part every occurrence of the SAME recurring
// Process/SOP shares, regardless of which specific date this one
// occurrence landed on. Used to find "every other occurrence of
// this recurring task" when offering to apply a Time to all of
// them (see handleTimeChange below).
function recurringSeriesPrefix(taskId: string): string {
    return taskId.slice(0, Math.max(0, taskId.length - 11));
}

// Only these three presets get the "apply to every occurrence"
// prompt, per the user's own explicit list -- Weekly/Bi-Weekly/
// Quarterly/Annually/Custom recurring tasks keep their own
// independent per-occurrence Time instead.
const RECURRING_TIME_PROMPT_FREQUENCIES = ["Daily", "Monthly", "Semi-Annually"];

/**
 * A slide-in navigation rail docked to the left edge of the
 * window, between the fixed AppHeader and AppFooter (never
 * covering either one) -- System Selection page only. Three
 * independently-hoverable/focusable handles stack vertically down
 * the rail (Calendar / Capabilities / System); hovering OR
 * keyboard-focusing one opens its own flyout in the shared pane to
 * its right, closing again once the mouse/focus leaves the whole
 * rail:
 *
 *   - Calendar: READ-ONLY and auto-filled -- the Organization's
 *     own month grid, marking every date that has a Date-typed
 *     value ANYWHERE in ANY of this Organization's Systems (see
 *     CalendarTaskService.ts -- every Operational Log entry's
 *     date, every "...Date" Table column's value), each with a dot
 *     indicator in that task's own System's Capability color.
 *     Clicking a day lists that day's tasks (origin + what they're
 *     about, read-only) -- the only thing editable per task is a
 *     time-of-day + a free-text note layered on top of it (see
 *     OrganizationService.setTaskAnnotation); there is no way to
 *     add a whole new task from here. Also carries the date-
 *     display preference (US MM/DD/YYYY vs EU DD/MM/YYYY) -- the
 *     same shared, app-wide setting (PreferencesService) every
 *     other Date field in the app reads.
 *   - Capabilities: every Capability, in the same order System
 *     Selection's own sidebar presents them. Clicking one opens
 *     the same Capability description dialog the sidebar's own
 *     click already opens, AND marks that Capability active on the
 *     main page too -- full parity with the sidebar's own click,
 *     not just a shortcut to the dialog.
 *   - Systems: every System across every Capability, in flat
 *     numerical order. Clicking one opens that System immediately,
 *     the same thing a System tile's own click does on the main
 *     page -- again, a second way to reach the same action, not a
 *     duplicate.
 *
 * Each handle's own flyout is rendered as its own DOM sibling
 * (`.org-calendar-content`, absolutely positioned so it always
 * appears in the same place regardless of which handle it's
 * attached to -- see organization-calendar.css) immediately
 * following THAT handle, not bundled after all three handles --
 * that's what makes Tab, not just a mouse, able to reach a flyout's
 * own items right after its handle instead of skipping over the
 * remaining handles first.
 */
export default function OrganizationCalendarPanel({

    organizationId,
    capabilities,
    systems,
    onCapabilityOpen,
    onCapabilitySelect,
    onSystemOpen,
    onOpenTask,
    onOpenChange,
    closeSignal,
    suppressClose

}: OrganizationCalendarPanelProps) {

    const [activeTab, setActiveTab] = useState<RailTab>(null);

    // (Calendar in the Menu, on the page it is pressed on: the rail here opens its Calendar tab; owner, 2026-11-21 04:05 UTC+2.)
    useEffect(() => {
        const open = () => setActiveTab("calendar");
        window.addEventListener(OPEN_CALENDAR, open);
        return () => window.removeEventListener(OPEN_CALENDAR, open);
    }, []);

    // (Alone, Escape closes it -- and only it, as the Notes panel's: the key goes no further, so the interview page does not take it as Back. System
    // Selection's own Escape closes the whole rail there, through closeSignal.)
    useEscapeCloses(activeTab !== null, () => setActiveTab(null), () => suppressCloseForFlyout);

    const panelRef = useRef<HTMLElement | null>(null);
    // (Its head's rule level with the page title's: useRuleLevel.)
    const sideHead = useRef<HTMLDivElement | null>(null);
    useRuleLevel(sideHead, activeTab === "calendar");

    /**
     * Holds the "apply to every other occurrence?" question while
     * it's showing -- which sibling task ids it would apply `time`
     * to on confirmation. `null` means the dialog is closed. A
     * custom in-app dialog (rendered further down, styled like
     * every other popup in the app -- see `.confirmation-overlay`/
     * `.confirmation-dialog` in system-confirmation.css) instead of
     * the browser's own `window.confirm`, which renders as a
     * generic OS dialog bearing the dev server's own address
     * ("localhost:1420 says") -- jarringly out of place next to the
     * app's own styled pop-ups. See `handleTimeChange` below for
     * where this gets set.
     */
    const [timeConfirmPrompt, setTimeConfirmPrompt] = useState<{ time: string; siblingTaskIds: string[]; howOften: string } | null>(null);

    // While the "apply to every occurrence?" dialog is open, none of
    // the rail's usual close triggers (mouse leaving, focus leaving,
    // clicking outside) should fire -- same reasoning as the existing
    // `suppressClose` prop (see its own doc comment above): the
    // dialog renders centered on the whole viewport (`.confirmation-
    // overlay` is `position:fixed; inset:0`), so reaching its own
    // buttons routinely means moving the pointer OFF of the rail's
    // own on-screen box, which would otherwise read as "the mouse
    // left the rail" and close it out from under the dialog it just
    // opened.
    const suppressCloseForFlyout = suppressClose || timeConfirmPrompt !== null;

    // (A press outside no longer closes it: it stays open while you work beside it, as the Notes panel does; its arrow and Escape close it. Owner, 2026-11-22.)

    useEffect(() => {

        onOpenChange?.(activeTab !== null);

        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activeTab]);

    // (Only a NEW signal closes it: the first value, as the panel mounts, is no request -- it closed the Calendar the Tools menu had just asked for.)
    const firstCloseSignal = useRef(closeSignal);
    useEffect(() => {

        if (closeSignal === undefined || closeSignal === firstCloseSignal.current) {
            return;
        }
        firstCloseSignal.current = undefined;

        setActiveTab(null);

        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [closeSignal]);

    const [tasks, setTasks] = useState<CalendarTask[]>([]);
    const [annotations, setAnnotations] = useState<Record<string, CalendarTaskAnnotation>>({});

    const today = todayIso();
    const [viewYear, setViewYear] = useState(() => Number(today.slice(0, 4)));
    const [viewMonth, setViewMonth] = useState(() => Number(today.slice(5, 7)) - 1);

    // (TODAY, CHOSEN, WHEN IT OPENS (Research 21, C2): its entries listed under the month, as Apple's List view and Google's schedule open on today.)
    const [selectedDate, setSelectedDate] = useState<string | null>(today);

    // THE FUNNEL: the period listed (none: the month grid alone), the periods the user made, and the kinds of card date shown (the recommended ones to begin with).
    const [periodId, setPeriodId] = useState<string | null>(null);
    const [customPeriods, setCustomPeriods] = useState<CalendarPeriod[]>([]);
    // (All of them to begin with: owner, 2026-11-23 15:32 UTC+2, "add an ALL option, as default".)
    const [kinds, setKinds] = useState<ReadonlySet<CardDateKind>>(() => new Set(CARD_DATE_KINDS.map(kind => kind.id)));
    // Which cards the dates are included from (all to begin with).
    const [includes, setIncludes] = useState<ReadonlySet<string>>(() => new Set(CALENDAR_INCLUDES.map(entry => entry.id)));
    // (THE USER'S CALENDARS (owner, 2026-11-23 16:19 UTC+2): on the user's own Calendar, which calendars show -- their own notes and each Organisation's dates, all to
    // begin with -- as a personal calendar shows or hides each of its calendars; the card kinds an Organisation's Calendar offers ("Include") are that Organisation's.)
    const userCalendar = organizationId === USER_CALENDAR_ID;
    const calendarOptions = userCalendar ? [{ id: "", label: "User" }, ...OrganizationService.list().map((entry, index) => ({ id: entry.id, label: entry.name, color: organizationColor(index) }))] : [];
    const [calendarsShown, setCalendarsShown] = useState<ReadonlySet<string> | null>(null);
    // (The user's own calendar to begin with (owner, 2026-11-23 17:28 UTC+2: "Rename Your Notes to User. User Calendar should be the default option"); each
    // Organisation's is a tick away, or All.)
    const calendars = calendarsShown ?? new Set([""]);
    useEffect(() => {
        setCustomPeriods(organizationId ? loadCustomPeriods(organizationId) : []);
    }, [organizationId]);

    const [dateFormat, setDateFormat] = useState<DateFormat>(PreferencesService.getDateFormat());
    // (The week's first day, Monday unless Sunday was chosen; the date popups follow it too: Research 21, C1.)
    const [weekStart, setWeekStart] = useState<WeekStart>(PreferencesService.getWeekStart());

    useEffect(() => {

        return PreferencesService.subscribe(() => {
            setDateFormat(PreferencesService.getDateFormat());
            setWeekStart(PreferencesService.getWeekStart());
        });

    }, []);

    // (Each time the Calendar opens, it opens on today, chosen, in today's month (Research 21, C2).)
    useEffect(() => {
        if (activeTab === "calendar") {
            const now = todayIso();
            setSelectedDate(now);
            setViewYear(Number(now.slice(0, 4)));
            setViewMonth(Number(now.slice(5, 7)) - 1);
        }
    }, [activeTab]);

    // (THE ARROW KEYS MOVE BETWEEN DAYS (Research 21, C6; WAI-ARIA date grid): the day reached is chosen and takes the focus once drawn.)
    const focusDay = useRef<string | null>(null);
    useEffect(() => {
        if (focusDay.current) {
            document.querySelector<HTMLElement>(`.org-calendar-day[data-iso="${focusDay.current}"]`)?.focus();
            focusDay.current = null;
        }
    });

    function reloadTasks() {

        if (!organizationId) {
            setTasks([]);
            setAnnotations({});
            return;
        }

        setTasks(organizationId === USER_CALENDAR_ID ? getUserCalendarTasks() : getCalendarTasks(organizationId));
        // (The user's own Calendar keeps its words apart from every Organisation's: UserCalendar.ts.)
        setAnnotations(organizationId === USER_CALENDAR_ID ? loadUserAnnotations() : OrganizationService.getTaskAnnotations(organizationId));

    }

    useEffect(() => {

        // (Read when the Calendar opens (owner, 2026-12-03 02:34 UTC+2, "a total thorough check if there is space to improve the speed"): its dates are drawn only
        // in the open Calendar, and reading them -- every System's answers -- took a twentieth of a second at every page opened.)
        if (activeTab !== "calendar") {
            return;
        }

        reloadTasks();

        // Also re-scan every time the Calendar tab is actually
        // opened -- Table rows / Operational Log entries can
        // change from elsewhere in the app (a different System
        // entirely) between one glance at the Calendar and the
        // next, and this stays cheap (localStorage reads, no
        // network) even opened often.

        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [organizationId, activeTab === "calendar"]);

    // (A NOTE ON ANY DAY, WRITTEN IN PLACE (owner, 2026-12-06 21:17 and 2026-12-07 05:56 UTC+2: "I click on Empty, and on ADD Note, nothing happens. Do online
    // research about how popular and common calendars work"): as Google Calendar's quick create and Apple Calendar's New Event, a day's "+ Add note" opens a new
    // note right in the day, its words and time ready to type, and a note pressed opens there too, to read, change or remove; no other panel is needed, so it
    // works on every screen (the Organisations screen has no Notes panel). The note is the Notes' own (dated that day), so an Organisation's Notes list it too.
    // A note left with no words and no link goes when it closes, as every empty new card. The Calendar redraws whenever the notes change.)
    const calendarShown = useRef(false);
    calendarShown.current = activeTab === "calendar";
    const [openNote, setOpenNote] = useState<string | null>(null);
    // (The card date open in the day, by its task id: one entry open at a time, a note or a card date.)
    const [openCard, setOpenCard] = useState<string | null>(null);

    function openEntry(noteId: string | null, taskId: string | null): void {
        setOpenNote(current => noteId && current !== noteId ? noteId : null);
        setOpenCard(current => taskId && current !== taskId ? taskId : null);
    }
    useEffect(() => NotepadService.subscribe(() => {
        if (calendarShown.current) {
            reloadTasks();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }), [organizationId]);
    useEffect(() => {
        const shown = openNote;
        return () => {
            const note = NotepadService.notes().find(entry => entry.id === shown);
            if (shown && note && note.text.trim() === "" && note.links.length === 0) {
                NotepadService.removeNote(shown);
            }
        };
    }, [openNote]);
    // (An entry pressed in a period's list chooses its day and opens there: pendingEntry carries it over the day's change.)
    const pendingEntry = useRef<{ note: string | null; card: string | null } | null>(null);
    useEffect(() => {
        setOpenNote(pendingEntry.current?.note ?? null);
        setOpenCard(pendingEntry.current?.card ?? null);
        pendingEntry.current = null;
    }, [selectedDate, activeTab]);

    function addDayNote(date: string): void {
        const made = NotepadService.addNote(userCalendar || !organizationId ? "" : organizationId);
        NotepadService.setDate(made, date);
        setOpenNote(made);
        setOpenCard(null);
        window.setTimeout(() => document.querySelector<HTMLTextAreaElement>(".org-calendar-note-open textarea")?.focus(), 60);
    }

    function updateAnnotation(taskId: string, patch: { time?: string; notes?: string }): void {

        if (!organizationId) {
            return;
        }

        const next = { ...(annotations[taskId] ?? {}), ...patch };

        if (organizationId === USER_CALENDAR_ID) {
            saveUserAnnotation(taskId, next);
        } else {
            OrganizationService.setTaskAnnotation(organizationId, taskId, next);
        }

        setAnnotations(previous => ({ ...previous, [taskId]: next }));

    }

    /**
     * Setting a Time on a Daily/Monthly/Semi-Annually task (the
     * user's own explicit list -- every other recurring frequency,
     * and any non-recurring task, always keeps its own independent
     * Time) offers to copy that SAME time onto every other
     * occurrence of that same recurring Process/SOP -- most people
     * setting "9:00 AM" on one occurrence mean the whole series, not
     * just that one date. The clicked task's own Time always applies
     * immediately either way; only the SIBLINGS' Time waits on the
     * dialog's answer (see `timeConfirmPrompt` above).
     */
    function handleTimeChange(task: CalendarTask, time: string): void {

        updateAnnotation(task.taskId, { time });

        if (time.trim().length === 0 || !task.howOften || !RECURRING_TIME_PROMPT_FREQUENCIES.includes(task.howOften)) {
            return;
        }

        const seriesPrefix = recurringSeriesPrefix(task.taskId);

        const siblingTaskIds = tasks
            .filter(candidate => candidate.taskId !== task.taskId && candidate.taskId.startsWith(`${seriesPrefix}-`))
            .map(candidate => candidate.taskId);

        if (siblingTaskIds.length === 0) {
            return;
        }

        setTimeConfirmPrompt({ time, siblingTaskIds, howOften: task.howOften });

    }

    /** Applies the pending `timeConfirmPrompt`'s time to every sibling occurrence, then closes the dialog. */
    function confirmApplyTimeToSiblings(): void {

        if (!timeConfirmPrompt) {
            return;
        }

        timeConfirmPrompt.siblingTaskIds.forEach(siblingTaskId => updateAnnotation(siblingTaskId, { time: timeConfirmPrompt.time }));

        setTimeConfirmPrompt(null);

    }

    if (!organizationId) {
        return null;
    }

    // SWIPE BETWEEN MONTHS (Research 21 C8, owner's choice 2026-12-07): on a touch screen a finger moving sideways on the month at least 60px, twice as far as up
    // or down, shows the next month (to the left) or the previous one (to the right), as Google, Apple and Outlook's calendars do; the page's own swipe
    // (usePhonePage) leaves the month to it (data-swipe-own).
    const swipe = useRef<{ x: number; y: number } | null>(null);
    function swipeStart(event: React.TouchEvent) {
        swipe.current = event.touches.length === 1 ? { x: event.touches[0].clientX, y: event.touches[0].clientY } : null;
    }
    function swipeEnd(event: React.TouchEvent) {
        const from = swipe.current;
        swipe.current = null;
        if (!from || event.changedTouches.length === 0) {
            return;
        }
        const dx = event.changedTouches[0].clientX - from.x;
        const dy = event.changedTouches[0].clientY - from.y;
        if (Math.abs(dx) >= 60 && Math.abs(dx) >= 2 * Math.abs(dy)) {
            goToMonth(dx < 0 ? 1 : -1);
        }
    }

    function goToMonth(delta: number) {

        let nextMonth = viewMonth + delta;
        let nextYear = viewYear;

        if (nextMonth < 0) {
            nextMonth = 11;
            nextYear -= 1;
        } else if (nextMonth > 11) {
            nextMonth = 0;
            nextYear += 1;
        }

        setViewMonth(nextMonth);
        setViewYear(nextYear);

    }

    // (A day chosen in another month, a faded day around the month or one reached by the keys, brings its month into view.)
    function selectDay(iso: string) {

        setSelectedDate(iso);
        setViewYear(Number(iso.slice(0, 4)));
        setViewMonth(Number(iso.slice(5, 7)) - 1);

    }

    function shiftDay(iso: string, days: number): string {
        const date = new Date(Number(iso.slice(0, 4)), Number(iso.slice(5, 7)) - 1, Number(iso.slice(8, 10)) + days);
        return toIsoDate(date.getFullYear(), date.getMonth(), date.getDate());
    }

    function shiftMonth(iso: string, months: number): string {
        const year = Number(iso.slice(0, 4));
        const month = Number(iso.slice(5, 7)) - 1 + months;
        const last = new Date(year, month + 1, 0).getDate();
        const date = new Date(year, month, Math.min(Number(iso.slice(8, 10)), last));
        return toIsoDate(date.getFullYear(), date.getMonth(), date.getDate());
    }

    // (Arrows by day and week, Home and End to the week's ends, Page Up and Down by month: the WAI-ARIA date grid's keys.)
    function dayKey(event: React.KeyboardEvent, iso: string) {
        const weekday = (new Date(Number(iso.slice(0, 4)), Number(iso.slice(5, 7)) - 1, Number(iso.slice(8, 10))).getDay() - (weekStart === "monday" ? 1 : 0) + 7) % 7;
        const next = event.key === "ArrowLeft" ? shiftDay(iso, -1)
            : event.key === "ArrowRight" ? shiftDay(iso, 1)
            : event.key === "ArrowUp" ? shiftDay(iso, -7)
            : event.key === "ArrowDown" ? shiftDay(iso, 7)
            : event.key === "Home" ? shiftDay(iso, -weekday)
            : event.key === "End" ? shiftDay(iso, 6 - weekday)
            : event.key === "PageUp" ? shiftMonth(iso, -1)
            : event.key === "PageDown" ? shiftMonth(iso, 1)
            : null;
        if (next) {
            event.preventDefault();
            focusDay.current = next;
            selectDay(next);
        }
    }

    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    // (From the week's first day: how many days of the month before stand in the first row.)
    const lead = (new Date(viewYear, viewMonth, 1).getDay() - (weekStart === "monday" ? 1 : 0) + 7) % 7;

    // (THE DAYS OF THE MONTHS AROUND, FADED (Research 21, C4): the first row's days before the 1st and the last rows' after the month's end, as every common
    // calendar shows them, so no row stands empty; pressing one goes to its month.)
    const cells: Array<{ day: number; iso: string; outside: boolean }> = [];

    for (let before = lead; before > 0; before--) {
        const date = new Date(viewYear, viewMonth, 1 - before);
        cells.push({ day: date.getDate(), iso: toIsoDate(date.getFullYear(), date.getMonth(), date.getDate()), outside: true });
    }

    for (let day = 1; day <= daysInMonth; day++) {
        cells.push({ day, iso: toIsoDate(viewYear, viewMonth, day), outside: false });
    }

    // Always pad out to a full 6-row grid (42 cells), not just the
    // nearest multiple of 7 -- most months only need 5 rows (or 4),
    // but a handful (any 31-day month starting on a Friday or
    // Saturday, e.g. August 2026) need 6. Leaving the grid at
    // whatever row count each month actually needs made the whole
    // Calendar flyout visibly grow/shrink height as you navigated
    // between months, and made a 6-row "today" month look
    // noticeably bigger than its 5-row neighbors right when the
    // panel first opens. Padding every month out to the same fixed
    // 6 rows (with the extra trailing cells rendered blank, same as
    // the leading ones) keeps the grid -- and the whole panel -- an
    // identical size no matter which month is showing.
    for (let after = 1; cells.length < 42; after++) {
        const date = new Date(viewYear, viewMonth + 1, after);
        cells.push({ day: date.getDate(), iso: toIsoDate(date.getFullYear(), date.getMonth(), date.getDate()), outside: true });
    }

    // (Card dates of a kind the funnel leaves out are not shown; every other task always is.)
    const shown = tasks.filter(task => (!userCalendar || calendars.has(task.organizationId ?? "")) && (!task.kind || (kinds.has(task.kind) && (userCalendar || CALENDAR_INCLUDES.some(entry => includes.has(entry.id) && (!task.noun || entry.nouns.includes(task.noun)) && (task.noun !== undefined))))));
    const periods = [...(organizationId === USER_CALENDAR_ID ? userPeriods(today) : presetPeriods(today)), ...customPeriods];
    const period = periods.find(candidate => candidate.id === periodId) ?? null;
    const periodTasks = period
        ? shown.filter(task => task.date >= period.from && task.date <= period.to).sort((one, other) => one.date.localeCompare(other.date) || one.description.localeCompare(other.description))
        : [];

    function choosePeriod(id: string | null) {
        setPeriodId(id);
        const chosen = periods.find(candidate => candidate.id === id);
        if (chosen) {
            setViewYear(Number(chosen.from.slice(0, 4)));
            setViewMonth(Number(chosen.from.slice(5, 7)) - 1);
        }
    }

    const selectedDateTasks = selectedDate ? tasksOnDate(shown, selectedDate) : [];

    const orderedSystems = [...systems].sort((a, b) => a.number - b.number);

    // The one shared flyout pane -- which of the three bodies below
    // actually renders is driven entirely by `activeTab`, so it's
    // safe to drop this same element under whichever handle is
    // currently active (see the 3 handle groups in the JSX below);
    // only one of those three placements is ever non-empty at once.
    const flyoutContent = (

        <div
            className={
                "org-calendar-content" +
                (activeTab === "calendar" ? " org-calendar-content-main" : "") +
                (activeTab === "capabilities" || activeTab === "systems" ? " org-calendar-content-child" : "")
            }
        >

            {activeTab === "calendar" && (

                <>

                    <CalendarFunnel
                        periods={periods}
                        periodId={periodId}
                        onPeriod={choosePeriod}
                        onAddPeriod={(made) => {
                            const next = [...customPeriods, made];
                            setCustomPeriods(next);
                            if (organizationId) {
                                saveCustomPeriods(organizationId, next);
                            }
                        }}
                        onRemovePeriod={(id) => {
                            const next = customPeriods.filter(candidate => candidate.id !== id);
                            setCustomPeriods(next);
                            if (periodId === id) {
                                setPeriodId(null);
                            }
                            if (organizationId) {
                                saveCustomPeriods(organizationId, next);
                            }
                        }}
                        kinds={kinds}
                        onKinds={setKinds}
                        includes={includes}
                        onIncludes={setIncludes}
                        calendars={userCalendar ? { options: calendarOptions, shown: calendars, onChange: setCalendarsShown } : undefined}
                        dateFormat={dateFormat}
                        onDateFormat={(next) => PreferencesService.setDateFormat(next)}
                    />

                    <div className="org-calendar-month-nav">

                        <NavArrow className="page-arrow org-calendar-month-arrow" direction="previous" label="Previous month" onClick={() => goToMonth(-1)} />

                        <span className="org-calendar-month-label">
                            {MONTH_LABELS[viewMonth]} {viewYear}
                        </span>

                        <NavArrow className="page-arrow org-calendar-month-arrow" direction="next" label="Next month" onClick={() => goToMonth(1)} />

                    </div>

                    <div className="org-calendar-grid org-calendar-weekday-row">
                        {(weekStart === "monday" ? [...WEEKDAY_LABELS.slice(1), WEEKDAY_LABELS[0]] : WEEKDAY_LABELS).map(label => (
                            <div key={label} className="org-calendar-weekday">{label}</div>
                        ))}
                    </div>

                    <div className="org-calendar-grid" data-swipe-own="" onTouchStart={swipeStart} onTouchEnd={swipeEnd}>

                        {cells.map(cell => {

                            const dayTasks = cell.outside ? [] : tasksOnDate(shown, cell.iso);
                            const visibleDots = dayTasks.slice(0, MAX_VISIBLE_DOTS);
                            const overflowCount = dayTasks.length - visibleDots.length;

                            return (

                                <DayButton
                                    key={cell.iso}
                                    className={"org-calendar-day" + (cell.outside ? " org-calendar-day-outside" : "")}
                                    data-iso={cell.iso}
                                    today={cell.iso === today}
                                    selected={cell.iso === selectedDate}
                                    // (One day in the tab order, the chosen one; the arrow keys move from it: Research 21, C6.)
                                    tabIndex={cell.iso === (selectedDate ?? today) ? 0 : -1}
                                    onKeyDown={(event) => dayKey(event, cell.iso)}
                                    // (What a screen reader says: the whole day, today, and how many entries it holds.)
                                    aria-label={WEEKDAY_NAMES[new Date(Number(cell.iso.slice(0, 4)), Number(cell.iso.slice(5, 7)) - 1, cell.day).getDay()] + " " + cell.day + " " + MONTH_LABELS[Number(cell.iso.slice(5, 7)) - 1] + " " + cell.iso.slice(0, 4)
                                        + (cell.iso === today ? ", today" : "")
                                        + (cell.outside ? "" : ", " + (dayTasks.length === 0 ? "nothing on it" : dayTasks.length === 1 ? "1 entry" : dayTasks.length + " entries"))}
                                    onClick={() => selectDay(cell.iso)}
                                >

                                    <span className="org-calendar-day-number">{cell.day}</span>

                                    {dayTasks.length > 0 && (

                                        <span className="org-calendar-day-dots">

                                            {visibleDots.map(task => (
                                                <span
                                                    key={task.taskId}
                                                    className="org-calendar-day-dot"
                                                    style={{ backgroundColor: task.color }}
                                                />
                                            ))}

                                            {overflowCount > 0 && (
                                                <span className="org-calendar-day-dot-overflow">+{overflowCount}</span>
                                            )}

                                        </span>

                                    )}

                                </DayButton>

                            );

                        })}

                    </div>

                    {period && (

                        <div className="org-calendar-agenda">

                            <h3 className="org-calendar-selected-title">
                                {period.label}
                                <span className="org-calendar-agenda-range">
                                    {period.from === period.to ? isoToDisplay(period.from, dateFormat) : isoToDisplay(period.from, dateFormat) + " - " + isoToDisplay(period.to, dateFormat)}
                                </span>
                            </h3>

                            {periodTasks.length === 0 && (
                                <p className="org-calendar-selected-empty">Nothing in this period.</p>
                            )}

                            {periodTasks.map(task => (
                                <div key={task.taskId} className="org-calendar-agenda-row" style={{ "--capability-color": task.color } as React.CSSProperties}>
                                    <span className="org-calendar-agenda-date">{isoToDisplay(task.date, dateFormat)}</span>
                                    {task.label && <span className="org-calendar-task-kind">{task.label}</span>}
                                    {/* (Pressed: its day chosen and the entry open there, the one way an entry opens: Research 21, C5.) */}
                                    <TextLink className="org-calendar-task-link" onClick={() => {
                                        pendingEntry.current = { note: task.noteId ?? null, card: task.noteId ? null : task.taskId };
                                        if (selectedDate === task.date) {
                                            openEntry(task.noteId ?? null, task.noteId ? null : task.taskId);
                                            pendingEntry.current = null;
                                        } else {
                                            selectDay(task.date);
                                        }
                                    }}>{task.name ?? task.description}</TextLink>
                                </div>
                            ))}

                        </div>

                    )}

                    {selectedDate && (

                        <div className="org-calendar-selected">

                            <h3 className="org-calendar-selected-title">
                                {isoToDisplay(selectedDate, dateFormat)}
                                {/* (TODAY (Research 21, C3): back to today's month and day, at the right end of the chosen day's line, shown only while another day
                                    or month is in view, as Apple Calendar keeps Today under its month.) */}
                                {(selectedDate !== today || viewYear !== Number(today.slice(0, 4)) || viewMonth !== Number(today.slice(5, 7)) - 1) && (
                                    <AddButton className="org-calendar-today" onClick={() => selectDay(today)}>Today</AddButton>
                                )}
                            </h3>

                            {selectedDateTasks.length === 0 && (
                                <p className="org-calendar-selected-empty">Nothing on this date.</p>
                            )}

                            {/* (ONE WAY TO OPEN AN ENTRY (Research 21, C5): pressing any entry opens it here, as a common calendar opens an event's details where it
                                stands. A note: its x, Time and words. A card date: its Time and Note, and a link to its page. Only "+ Add note" adds.) */}
                            {[...selectedDateTasks].sort((one, other) => (annotations[one.taskId]?.time ?? "99:99").localeCompare(annotations[other.taskId]?.time ?? "99:99")).map(task => {

                                const annotation = annotations[task.taskId] ?? {};
                                const open = task.noteId ? openNote === task.noteId : openCard === task.taskId;

                                return (

                                    <div key={task.taskId} className="org-calendar-task" style={{ "--capability-color": task.color } as React.CSSProperties}>

                                        <CardTitleRow className="org-calendar-task-line"
                                            onRemove={task.noteId && open ? () => {
                                                NotepadService.removeNote(task.noteId as string);
                                                setOpenNote(null);
                                            } : undefined}
                                            removeLabel="Remove note">

                                            {task.label && <span className="org-calendar-task-kind">{task.label}</span>}

                                            {/* (An entry's time stands before its words, as a calendar's entry.) */}
                                            {annotation.time && <span className="org-calendar-task-kind">{annotation.time}</span>}

                                            <TextLink
                                                className="org-calendar-task-link"
                                                title={task.noteId ? undefined : task.originLabel + " " + task.sectionTitle}
                                                aria-expanded={open}
                                                onClick={() => task.noteId ? openEntry(task.noteId, null) : openEntry(null, task.taskId)}
                                            >
                                                {task.name ?? task.description}
                                            </TextLink>

                                        </CardTitleRow>

                                        {open && (
                                        <div className={"org-calendar-task-annotation" + (task.noteId ? " org-calendar-note-open" : "")}>

                                            {!task.noteId && onOpenTask && (
                                                <TextLink className="org-calendar-task-page" onClick={() => onOpenTask(task.systemNumber, task.sectionNumber, task.organizationId)}>
                                                    Open page
                                                </TextLink>
                                            )}

                                            <label className="org-calendar-task-annotation-time">
                                                <span>Time</span>
                                                <input
                                                    type="time"
                                                    className="interview-input"
                                                    value={annotation.time ?? ""}
                                                    onChange={(event) => handleTimeChange(task, event.target.value)}
                                                />
                                            </label>

                                            <label className="org-calendar-task-annotation-notes">
                                                <span>Note</span>
                                                <NotesField
                                                    value={task.noteId ? NotepadService.notes().find(note => note.id === task.noteId)?.text ?? "" : annotation.notes ?? ""}
                                                    onChange={(next) => task.noteId ? NotepadService.setText(task.noteId, next) : updateAnnotation(task.taskId, { notes: next })}
                                                />
                                            </label>

                                        </div>
                                        )}

                                    </div>

                                );

                            })}

                            {/* (A note of the user's own on this day, after what it holds: the Notes panel's "+ Add note".) */}
                            <AddButton className="org-calendar-day-add" onClick={() => addDayNote(selectedDate)}>+ Add note</AddButton>

                        </div>

                    )}

                </>

            )}

            {activeTab === "capabilities" && (

                <>

                    <div className="org-calendar-header">
                        <div className="org-calendar-title">Read a Capability</div>
                    </div>

                    {/*
                        No descriptive hint paragraph here by design
                        (see the user's own "no other text" request)
                        -- just the Capabilities themselves, each in
                        its own colour, exactly like the sidebar's
                        own Capability list.
                    */}
                    <div className="org-rail-capability-list">

                        {capabilities.map(capability => (

                            <button
                                type="button"
                                key={capability.id}
                                className="org-rail-capability-item"
                                style={{ "--capability-color": capability.color } as React.CSSProperties}
                                onClick={() => {
                                    onCapabilitySelect(capability.id);
                                    onCapabilityOpen(capability);
                                }}
                            >
                                <span className="hover-width-reserve" data-reserve={capability.title}>
                                    {capability.title}
                                </span>
                            </button>

                        ))}

                    </div>

                </>

            )}

            {activeTab === "systems" && (

                <>

                    <div className="org-calendar-header">
                        <div className="org-calendar-title">Select a System</div>
                    </div>

                    {/*
                        No descriptive hint paragraph here either --
                        same "no other text" request as Capabilities
                        above. Every System shown here spans every
                        Capability (not just the currently active
                        one, unlike the sidebar's own filtered System
                        list), so each one carries ITS OWN parent
                        Capability's colour individually rather than
                        one shared colour for the whole list.
                    */}
                    <div className="org-rail-system-list">

                        {orderedSystems.map(system => (

                            <button
                                type="button"
                                key={system.id}
                                className="org-rail-system-item"
                                style={{ "--system-color": getCapabilityColor(system.capability) } as React.CSSProperties}
                                onClick={() => onSystemOpen(system)}
                            >
                                <span className="org-rail-system-number">{pad2(system.number)}.</span>
                                <span className="org-rail-system-title hover-width-reserve" data-reserve={system.title}>{system.title}</span>
                            </button>

                        ))}

                    </div>

                </>

            )}

        </div>

    );

    // THE CALENDAR IS A SIDE PANEL AS NOTES IS (owner, 2026-11-22 19:31 UTC+2: "the calendar should have it title on top. Redesign it so to look like the Notes right
    // panel style and behaviour"): opened from the Menu on every page, System Selection too; on the left, between the header and the window's foot; its title
    // "Calendar" on top with the closing arrow beside it and the dividing line under them (the Notes panel's own head, notepad.css); it stays open while you work
    // in it and closes with its arrow or Escape. Closed, nothing of it is on the page (no handle).
    if (activeTab !== "calendar") {
        return null;
    }

    return (

        <aside
            ref={panelRef}
            className="org-calendar-panel org-calendar-panel-open org-calendar-side"
            aria-label="Calendar"
        >

            <div className="notepad-head" ref={sideHead}>
                <h2 className="notepad-title">{organizationId === USER_CALENDAR_ID ? "Your Calendar" : "Calendar"}</h2>
                <NavArrow direction="previous" label="Close calendar" className="page-arrow notepad-close" onClick={() => setActiveTab(null)} />
            </div>

            {flyoutContent}

            {/*
                The "apply to every occurrence?" dialog (see
                `handleTimeChange`/`timeConfirmPrompt` above) --
                deliberately nested INSIDE this ref'd panel div (not
                rendered as a page-level sibling) so the outside-click
                check above (`panelRef.current.contains(target)`)
                still treats a click anywhere on it, including the
                dimmed backdrop, as "inside the rail", never as the
                outside click that would close the whole rail out
                from under it.
            */}
            {timeConfirmPrompt && (

                <div className="confirmation-overlay" onClick={() => setTimeConfirmPrompt(null)}>

                    <div className="confirmation-dialog" onClick={(event) => event.stopPropagation()}>

                        <h2 className="confirmation-title">
                            This is a {timeConfirmPrompt.howOften.toLowerCase()} reminder.
                        </h2>

                        <p className="confirmation-question">
                            Apply this timing to all?
                        </p>

                        <div className="confirmation-actions">

                            <AddButton look="confirmation-button secondary"
                                onClick={() => setTimeConfirmPrompt(null)}>
                                No, just this one
                            </AddButton>

                            <AddButton look="confirmation-button primary"
                                onClick={confirmApplyTimeToSiblings}>
                                Yes, apply to all
                            </AddButton>

                        </div>

                    </div>

                </div>

            )}

        </aside>

    );

}
