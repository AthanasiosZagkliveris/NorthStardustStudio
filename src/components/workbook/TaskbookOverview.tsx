import { useState } from "react";
import { useNavigate } from "react-router-dom";

import CardFrame from "../controls/CardFrame.tsx";
import CardTitleRow from "../controls/CardTitleRow.tsx";
import CardBody, { type CardPart } from "../interview/cards/CardBody.tsx";
import OptionPicker from "../interview/fields/OptionPicker.tsx";
import TextLink from "../interview/fields/TextLink.tsx";
import { openPlace } from "../interview/tiles/openPlace.ts";
import { dayWords, hoursFigure } from "../../framework/engine/capability/taskbookLog.ts";
import type { OverviewDay } from "../../services/TaskbookService.ts";

const BUSINESS_SYSTEM = 3;
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const WEEKDAY_LETTERS = ["M", "T", "W", "T", "F", "S", "S"];
/** A month's row is 37 days long: a month starting on a Sunday runs to the 6th weekday of its sixth week. */
const SLOTS = 37;

function hoursWords(hours: number): string {
    const text = hoursFigure(hours);
    return text + (text === "1" ? " hour" : " hours");
}

/** The shade of a day: by the hours placed or worked a person (none, under 1, 1 to 2, 2 to 4, 4 or more: a person's activities take an hour or two of most days). */
function level(hours: number, people: number): number {
    const each = hours / Math.max(1, people);
    return hours <= 0 ? 0 : each < 1 ? 1 : each < 2 ? 2 : each < 4 ? 3 : 4;
}

/** Hours on a day: worked where the Log has it, planned from today on. */
function dayHours(day: OverviewDay, shown: ReadonlySet<string>): number {
    return day.entries.filter(entry => shown.has(entry.personId)).reduce((sum, entry) => sum + (entry.done ?? entry.planned), 0);
}

/**
 * THE OVERVIEW (the Taskbook, T10, A6, R3; owner, 2026-12-18 09:46 UTC+2: "a place for the total view"): the year in 12 month rows, the days in a line with
 * the weekdays aligned (as Lindar), each day shaded by the hours of the people the funnel shows (worked before today, planned from today), closed days and
 * public holidays greyed, leave framed, today ringed. Pressing a day lists its work with its times and hours, each a link to its Activity card. Under it, each
 * month's hours Planned beside Done (R3) and the hours Left for Making and Delivery (A6): the open hours of the people shown less their activities. Read only.
 */
export default function TaskbookOverview({ organizationId, sectionNumber, year, years, onYear, days, people, shown, today }: {
    organizationId: string;
    sectionNumber: number;
    year: number;
    years: readonly number[];
    onYear: (year: number) => void;
    days: readonly OverviewDay[];
    people: readonly { id: string; name: string }[];
    /** The people the funnel shows, by id. */
    shown: ReadonlySet<string>;
    today: string;
}) {
    const navigate = useNavigate();
    const [picked, setPicked] = useState(today);
    // (A day's shade is its hours a person who keeps opening hours: the founders and the staff shown; a partner's hours count, the partner not.)
    const count = Object.keys(days[0]?.open ?? {}).filter(person => shown.has(person)).length;
    const name = (id: string) => people.find(person => person.id === id)?.name ?? "Partner";
    const selected = days.find(day => day.date === picked) ?? days.find(day => day.date === today) ?? days[0];

    const months = MONTHS.map((label, index) => {
        const own = days.filter(day => Number(day.date.slice(5, 7)) === index + 1);
        const offset = own.length ? (new Date(own[0].date + "T00:00:00Z").getUTCDay() + 6) % 7 : 0;
        return { label, own, offset };
    });

    const summary: CardPart[] = months.map(({ label, own }) => {
        const planned = own.reduce((sum, day) => sum + day.entries.filter(entry => shown.has(entry.personId)).reduce((total, entry) => total + entry.planned, 0), 0);
        const past = own.filter(day => day.date < today);
        const done = past.reduce((sum, day) => sum + day.entries.filter(entry => shown.has(entry.personId)).reduce((total, entry) => total + (entry.done ?? 0), 0), 0);
        const open = own.reduce((sum, day) => sum + Object.entries(day.open).filter(([id]) => shown.has(id)).reduce((total, [, hours]) => total + hours, 0), 0);
        const placed = own.reduce((sum, day) => sum + day.entries.filter(entry => shown.has(entry.personId) && people.some(person => person.id === entry.personId)).reduce((total, entry) => total + (entry.done ?? entry.planned), 0), 0);
        return {
            field: label, side: true, by: "business" as const, control: (
                <span className="taskbook-month-hours">
                    {"Planned " + hoursFigure(planned) + (past.length ? " · Done " + hoursFigure(done) : "") + " · Left for Making and Delivery " + hoursWords(Math.max(0, open - placed))}
                </span>
            )
        };
    });

    const entries: CardPart[] = (selected?.entries ?? []).filter(entry => shown.has(entry.personId)).map((entry, index) => ({
        field: name(entry.personId) + ": " + entry.name, side: true, by: "business" as const, control: (
            <span className="taskbook-activity" key={index}>
                <span>{(entry.start ? entry.start + " to " + entry.end + ", " : "") + (entry.done === undefined ? hoursWords(entry.planned) : "planned " + hoursFigure(entry.planned) + ", done " + hoursWords(entry.done))}</span>
                {entry.kind === "activity" && entry.ref && (
                    <TextLink aria-label={"Open " + entry.name} onClick={() => openPlace(navigate, { kind: "card", organizationId, systemNumber: BUSINESS_SYSTEM, sectionNumber, card: entry.ref })}>Open</TextLink>
                )}
            </span>
        )
    }));

    return (
        <>
            <CardFrame className="taskbook-card taskbook-overview" data-anchor="overview">
                <CardTitleRow className="taskbook-card-title">
                    <h3 className="taskbook-card-name">The Year</h3>
                </CardTitleRow>
                <div className="taskbook-rows">
                    <CardBody parts={[{ field: "Year", side: true, by: "business", control: (
                        <OptionPicker label="Overview year" fill="fit" options={years.map(String)} value={String(year)} onChange={(next) => onYear(Number(next))} />
                    ) }]} />
                    <div className="taskbook-year" role="group" aria-label={"The year " + year}>
                        <div className="taskbook-year-row" aria-hidden="true">
                            <span className="taskbook-year-month" />
                            {Array.from({ length: SLOTS }, (_, index) => <span className="taskbook-year-weekday" key={index}>{WEEKDAY_LETTERS[index % 7]}</span>)}
                        </div>
                        {months.map(({ label, own, offset }) => (
                            <div className="taskbook-year-row" key={label}>
                                <span className="taskbook-year-month">{label.slice(0, 3)}</span>
                                {Array.from({ length: offset }, (_, index) => <span className="taskbook-year-blank" key={"blank" + index} />)}
                                {own.map(day => {
                                    const hours = dayHours(day, shown);
                                    const away = day.leave.filter(id => shown.has(id));
                                    const words = dayWords(day.date) + ": " + (day.holiday ? day.holiday + ", " : day.closed ? "closed, " : "") + hoursWords(hours) + (away.length ? ", leave: " + away.map(name).join(", ") : "");
                                    return (
                                        <button
                                            type="button"
                                            key={day.date}
                                            className="taskbook-year-day"
                                            data-level={level(hours, count)}
                                            data-closed={day.closed ? "true" : undefined}
                                            data-leave={away.length ? "true" : undefined}
                                            data-today={day.date === today ? "true" : undefined}
                                            aria-pressed={day.date === selected?.date}
                                            aria-label={words}
                                            title={words}
                                            onClick={() => setPicked(day.date)}
                                        >
                                            {Number(day.date.slice(8))}
                                        </button>
                                    );
                                })}
                            </div>
                        ))}
                    </div>
                    <p className="business-capability-total">Shaded by the hours a person: under 1, 1 to 2, 2 to 4, 4 or more. Grey: closed or a public holiday. Framed: leave. Ringed: today.</p>
                </div>
            </CardFrame>
            {selected && (
                <CardFrame className="taskbook-card taskbook-overview-day" data-anchor="overview-day">
                    <CardTitleRow className="taskbook-card-title">
                        <h3 className="taskbook-card-name">{dayWords(selected.date)}</h3>
                    </CardTitleRow>
                    <div className="taskbook-rows">
                        {selected.holiday && <p className="business-capability-total">{selected.holiday}</p>}
                        {entries.length ? <CardBody parts={entries} /> : <p className="glossary-empty">No activities on this day.</p>}
                    </div>
                </CardFrame>
            )}
            <CardFrame className="taskbook-card taskbook-overview-months" data-anchor="overview-months">
                <CardTitleRow className="taskbook-card-title">
                    <h3 className="taskbook-card-name">Hours by Month</h3>
                </CardTitleRow>
                <div className="taskbook-rows">
                    <CardBody parts={summary} />
                </div>
            </CardFrame>
        </>
    );
}
