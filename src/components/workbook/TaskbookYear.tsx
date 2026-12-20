import CardFrame from "../controls/CardFrame.tsx";
import CardTitleRow from "../controls/CardTitleRow.tsx";
import DayButton from "../controls/DayButton.tsx";
import NavArrow from "../controls/NavArrow.tsx";
import { dayWords, hoursFigure } from "../../framework/engine/capability/taskbookLog.ts";
import { YEAR_MONTHS } from "../../framework/engine/capability/activityPlacement.ts";
import type { OverviewDay, OverviewEntry } from "../../services/TaskbookService.ts";

const WEEK_HEADS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/** An entry's hours: worked where the Log has it (before today), planned from today on. */
const entryHours = (entry: OverviewEntry) => entry.done ?? entry.planned;

/** A day's shade by its hours a person shown (under 1, 1 to 2, 2 to 4, 4 or more): the timeline's day levels. */
function level(hours: number): number {
    return hours <= 0 ? 0 : hours < 1 ? 1 : hours < 2 ? 2 : hours < 4 ? 3 : 4;
}

/**
 * THE YEAR (owner, 2026-12-20: "The overview should have the proper annual calendar"): the twelve months of a year as a wall calendar, a month a block, Monday
 * to Sunday, each day a `DayButton` shaded in the Workbook's hue by the hours of the people the funnel shows (worked before today, planned from today), grey
 * when the business is closed or on a public holiday, framed where someone is on leave, today framed and bold. The year's arrows step a year; a day pressed
 * shows its week on the timeline under it, with that day's work.
 */
export default function TaskbookYear({ year, days, shown, kinds, today, picked, onYear, onPick }: {
    year: number;
    days: readonly OverviewDay[];
    /** The people the funnel shows, by id. */
    shown: ReadonlySet<string>;
    kinds: { activities: boolean; sessions: boolean; leave: boolean };
    today: string;
    picked: string;
    onYear: (year: number) => void;
    onPick: (date: string) => void;
}) {
    const byDate = new Map(days.map(day => [day.date, day]));
    const people = Math.max(1, shown.size);
    const counted = (entry: OverviewEntry) => shown.has(entry.personId) && (entry.kind === "session" ? kinds.sessions : kinds.activities);
    return (
        <CardFrame className="taskbook-card taskbook-year" data-anchor="year">
            <CardTitleRow className="taskbook-card-title">
                <span className="org-calendar-month-nav">
                    <NavArrow className="page-arrow org-calendar-month-arrow" direction="previous" label="Previous year" onClick={() => onYear(year - 1)} />
                    <h3 className="taskbook-card-name org-calendar-month-label">{year}</h3>
                    <NavArrow className="page-arrow org-calendar-month-arrow" direction="next" label="Next year" onClick={() => onYear(year + 1)} />
                </span>
            </CardTitleRow>
            <div className="taskbook-year-months">
                {YEAR_MONTHS.map((month, index) => {
                    const first = new Date(Date.UTC(year, index, 1));
                    const blanks = (first.getUTCDay() + 6) % 7;
                    const length = new Date(Date.UTC(year, index + 1, 0)).getUTCDate();
                    return (
                        <div className="taskbook-year-month" key={month.id} role="group" aria-label={month.label + " " + year}>
                            <p className="taskbook-year-month-name">{month.label}</p>
                            <div className="taskbook-year-days">
                                {WEEK_HEADS.map(head => <span className="taskbook-year-head" key={head} aria-hidden="true">{head.slice(0, 1)}</span>)}
                                {Array.from({ length: blanks }, (_, at) => <span key={"blank" + at} aria-hidden="true" />)}
                                {Array.from({ length }, (_, at) => {
                                    const date = year + "-" + String(index + 1).padStart(2, "0") + "-" + String(at + 1).padStart(2, "0");
                                    const day = byDate.get(date);
                                    const hours = (day?.entries ?? []).filter(counted).reduce((sum, entry) => sum + entryHours(entry), 0);
                                    const away = kinds.leave && !!day?.leave.some(person => shown.has(person));
                                    const words = dayWords(date) + ": " + hoursFigure(hours) + " hours" + (day?.holiday ? ", " + day.holiday : day?.closed ? ", closed" : "") + (away ? ", someone on leave" : "");
                                    return (
                                        <DayButton
                                            key={date}
                                            className="taskbook-year-day"
                                            selected={picked === date}
                                            today={today === date}
                                            data-level={level(hours / people)}
                                            data-closed={day?.closed ? "true" : undefined}
                                            data-leave={away ? "true" : undefined}
                                            aria-label={words}
                                            title={words}
                                            onClick={() => onPick(date)}
                                        >
                                            {at + 1}
                                        </DayButton>
                                    );
                                })}
                            </div>
                        </div>
                    );
                })}
            </div>
            <p className="business-capability-total">Darker means more hours a person. Grey: closed or a public holiday. Framed: someone on leave.</p>
        </CardFrame>
    );
}
