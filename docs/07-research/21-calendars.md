# 21. Calendars

Status: **research**, written 2026-12-07; C1 to C9 built the same day (the owner chose steps 1 and 2: User Guide 4.7, Design 2 s10 and s15), C10 and C11 not yet. How the most used online calendars look and work, what the TILES Calendar is and does today (gathered from the documents and the code into one place), the two compared, and a proposal of what to fix, change and optimise, in priority order. Asked by the owner on 2026-12-07 (07:27 UTC+2): "Do online research, and describe how the most popular and common online calendars look like. Check if there is already a file in the docs folder, for the app's calendar. Get all the information, combine the information from the research and create a new document. Compare that document with the current calendar design and function. Check what could be improved, change, optimised. Report back with a proposal."

Related: Guide 1 s4.7 (how a founder uses the Calendar), Design 2 s6 (a card's x), s10 (the side panels, the funnel), s13 (a phone's Calendar, round 13) and s15 (dates, the Calendar's lists, notes), Design 4 (`DayButton`, `CardTitleRow`), Interface 4 (the day buttons' reactions), Interface 6 (the Calendar as a layer, its funnel as a panel).

## Contents

1. [How the research was done](#1-how-the-research-was-done)
2. [How the common calendars look and work](#2-how-the-common-calendars-look-and-work)
3. [The pattern they share](#3-the-pattern-they-share)
4. [The TILES Calendar today](#4-the-tiles-calendar-today)
5. [Compared](#5-compared)
6. [The proposal](#6-the-proposal)
7. [Sources](#7-sources)

## 1. How the research was done

There was no Calendar document in `docs/`: its rules are spread over the User Guide (4.7), the layout rules (Design 2 s6, s10, s13, s15), Design 4, Interface 4 and 6, and the code (`src/components/calendar/`, `CalendarCardDates.ts`, `CalendarTaskService.ts`, `CalendarPeriods.ts`, `organization-calendar.css`). Section 4 gathers them. The common calendars were read from their makers' help pages and from reports of their latest designs: Google Calendar (web and Android, Material 3 Expressive, 2025), Apple Calendar (iOS 18), Microsoft Outlook, and the PatternFly design system's month calendar guidance (S1 to S7). Two pages could not be read (SAP Fiori, React Aria); nothing below rests on them.

## 2. How the common calendars look and work

| | Google Calendar | Apple Calendar (iOS 18) | Outlook |
|---|---|---|---|
| Month | Days as separate rounded boxes (Android, 2025) (S2) | The month name large and bold at the top left; three densities: dots, thin pills, titles; pinch to change (S3) | Day, Work week, Week, Month, Schedule views (S4) |
| A day with entries | Entry chips in the day (web) | Dots in the calendar's colour (compact), pills or titles (S3) | Entries in the day, coloured by category (S4) |
| Today and the chosen day | Today marked; a Today button returns to it | Today marked; Today returns to it | A Today control returns to the current day (S4) |
| Days of the next and last month | Shown, fainter | Shown, fainter | Shown, fainter (PatternFly: "subtle text colours") (S5) |
| A day's list | Schedule (agenda) view | List view: "the month with the selected day's events listed below" (S3) | Schedule view (S4) |
| Adding | Create, or click an empty slot: a quick-create card where you are; Shift+C (S1) | "+" opens a New card (Event, Reminder) (S3, S6) | New event, or click a slot |
| Opening and changing | Click the entry: its details over the calendar, then Edit, Save (S1) | Tap the entry: its details, then Edit; Delete at the end; touch and hold to move (S6) | Click: details, edit in place |
| An entry's fields | Title, date, time or All day, place, guests, colour of its calendar (S1) | Title, place, start and end, travel time, invitees, alert, notes (S6) | Title, time, place, category colour (S4) |
| Several calendars | Each its own colour, ticked on or off ("My calendars") (S1) | Dots take each calendar's colour (S3) | Two or more calendars overlaid or side by side (S4) |
| Keyboard and focus | Shortcuts (S1) | | |
| | PatternFly: today always highlighted, the chosen day and the keyboard focus are separate states (S5) | | |

## 3. The pattern they share

1. **A month of separate day boxes**, the week's days named over them, today always marked, the chosen day marked differently, the days of the months around faded rather than blank.
2. **A mark on a day that holds something**: dots (or chips) in the colour of the calendar each entry belongs to, with a count when they do not fit.
3. **Today is where it opens**, and one press (Today) brings you back.
4. **The chosen day's entries listed under the month** on a phone (Apple's List view; Google and Outlook's schedule).
5. **One way to add**, where you are: a "+" or a press on the day opens a small card for the new entry, in the calendar itself.
6. **One way to open**: press an entry, its details open over or in the calendar, with its time, its words and its delete; nothing sends you to another tool.
7. **Each calendar its own colour**, ticked on or off in one list.
8. **Weeks start on the reader's first day** (the region's setting: Monday in the UK and most of Europe, after ISO 8601; Sunday in the US).
9. **Move by month with arrows, and by swiping** on a touch screen.
10. **Reminders** before an entry, and **sharing** an entry or a calendar with others, are standard (out of TILES' scope for now).

## 4. The TILES Calendar today

- **Where:** Menu > Calendar. On an Organisation's page it opens that Organisation's Calendar as a side panel at the left (Notes opens at the right); on the Organisations screen it opens **Your Calendar**, every Organisation's dates laid over your own general notes (Guide 1 s4.7, Design 2 s10). On an upright phone it is one full layer: Back at the left, the title in the middle, the funnel at the right (Design 2 s13, round 13).
- **What it lists:** every date the cards hold (`CalendarCardDates.ts`): Key dates, Warranty ends, Payment due, Contract or supply ends, Activity deadline, Legal fee, Starts, and (not recommended, so off unless chosen in the list) Activity starts and Founder starts; each payment of a cost that comes again (a Monthly, Quarterly, Annually or Every two years price on a resource, partner or supplier card, or a Legal Entity fee due again) as a Payment due or Legal fee, on its Start date's day of the month, from its Start to its End (owner, 2026-12-16: "Why the monthly expenses are not shown on the calendar?"; a payment plan keeps its own dates; each entry says the amount due, "Payment due £1,250", and a landlord's monthly service charge falls due with the rent: owner, 2026-12-17, "I wanted to see the scheduled expenses on the calendar"); the public holidays of the organisation's place, and on the user's own Calendar those of where the user is (Questions 19 s4.16); each day a founder or member of staff is away (Questions 19 s4.17); and the user's dated notes (Design 2 s15).
- **The month:** a 7 by 6 grid of `DayButton`s (Design 4), the week starting on **Sunday**, the trailing cells **blank**; up to three dots per day in the System's colour, then "+N"; today framed and bold, the chosen day with a 2px line (Interface 4). The month name between two arrows; the name opens a month and year chooser, the date cell's month list (owner, 2026-12-16 18:59 UTC+2, "I need a way to navigate per month and year").
- **The funnel** (`FunnelButton`, Design 2 s10): Show (Month, Today, Tomorrow, This week, Next week, This month, This year, Xmas, or a period of your own: **Other**), Dates (the kinds), Include (the cards they come from) or Calendars (on Your Calendar: User and each Organisation), Date presentation (DD/MM or MM/DD). A period lists its entries under the month.
- **A day:** nothing is chosen when it opens. Pressing a day lists its entries under the month: a card date's kind and name (a link to its page), its own **Add Note** (a Time and a Note under it; shown on hover, always on touch), "Expand all" over two card dates or more; a dated note ("Note", its time, its first line) opens in the day to change its words and time, its x on its title line (`CardTitleRow`, Design 2 s6); "+ Add note" under the day makes a dated note in the day itself; an empty one goes when it closes (2026-12-06 and 2026-12-07).
- **A repeating date's time** asks once whether to set it on every occurrence (Daily, Monthly, Semi-Annually).
- **Accessibility:** the day buttons are real buttons with the shared focus ring; their names are the day number alone, and the arrow keys do not move between days.

## 5. Compared

| Pattern (s3) | Common calendars | TILES today | Gap |
|---|---|---|---|
| 1. Day boxes, today, chosen day | Yes | Yes (`DayButton`) | The days of the months around are blank, so a 5-week month leaves an empty row (the phone's gap under the month) |
| 1. Week start | The reader's region | Always Sunday | A UK and European app (UK English) starts on Sunday |
| 2. Dots in the calendar's colour, a count | Yes | Dots in the System's colour, "+N" | On Your Calendar every Organisation's dots look alike |
| 3. Opens on today; a Today button | Yes | Opens on the month, nothing chosen; no Today button | Two presses to see today; no way back after moving months but the arrows |
| 4. The day's list under the month | Yes | Yes | None |
| 5. One way to add, where you are | Yes | "+ Add note" in the day | Two buttons read "Add Note" (an item's note and the day's new note) |
| 6. One way to open an entry | Press: details in place | A note opens in place; a card date opens its page, its time and note come from a separate Add Note | Two behaviours for the same row |
| 7. Calendars coloured and ticked | Yes | Calendars ticked in the funnel, no colour | See 2 |
| 8. Region's week start | Yes | No | See 1 |
| 9. Swipe between months | Yes | Arrows only | No swipe on touch |
| Keyboard and screen readers | Focus distinct; arrow keys in a date grid (S5, S7) | Focus ring; no arrow keys; a day is read as its number | WCAG 2.2 (1.3.1, 2.1.1): the day and its count are not announced |
| 10. Reminders, sharing | Yes | No | Later (needs notifications; the apps plan) |

## 6. The proposal

Every change uses the existing components (`DayButton`, `AddButton`, `TextLink`, `RemoveButton` through `CardTitleRow`, `FunnelButton`, `RadioChoice`), the tints and gaps of Design 2, and the same behaviour on laptop, tablet and phone unless said.

**First, the faults and the quick matches (about 3 hours with the checks):**

| # | Change | Why (s3, s5) | Size |
|---|---|---|---|
| C1 | Weeks start on **Monday**, with "Week starts on: Monday, Sunday" in the funnel's Date presentation | 8; UK and EU practice (ISO 8601) | S |
| C2 | The Calendar **opens on today, chosen**, its entries listed under the month | 3, 4 | S |
| C3 | A **Today** button beside the month name, shown only when another month is in view | 3 | S |
| C4 | The **days of the months around shown faded** (their numbers, no dots), pressable to go there; no empty row | 1 | S |
| C5 | **One way to open an entry**: pressing any entry opens it in the day (as a note does now): a card date shows its Time and Note and an **Open page** link (since 2026-12-11 "Open card", opening the card at the date's field: Design 2 s10, "Every internal link opens the exact card"); the item's own Add Note and Expand all go. Only "+ Add note" adds | 5, 6 | M |
| C6 | **A day says what it holds** to a screen reader ("Thursday 10 December, 2 entries"), and the **arrow keys** move between days (Home and End to the week's ends, Page Up and Down by month) | WCAG 2.2, S5, S7 | S |

**Then (about 3 hours):**

| # | Change | Why | Size |
|---|---|---|---|
| C7 | On Your Calendar, **each Organisation its own colour** for its dots and its entries' bar, the colour shown beside its tick under Calendars (a hue of the app's palette, as the shared and linked tints) | 2, 7 | M |
| C8 | **Swipe** left or right on the month to change it, on touch screens | 9 | S |
| C9 | **Split the Calendar's code** (one 1,046-line component, one 1,663-line stylesheet) into the month, the day's list and the entry row, each with its library contract and a layout walk row (Research 20) | keeps fixes from coming back | M |

**Later, with the apps (not now):**

| # | Change | Why | Size |
|---|---|---|---|
| C10 | **Reminders** before a Payment due, Warranty ends or Legal fee | 10 | L (needs notifications) |
| C11 | **Export or subscribe** (an .ics file) so the card dates show in Google, Apple or Outlook | the founder's own calendar | M |

**Kept as they are:** the funnel and its periods (Outlook's Schedule view in one list), the dots and "+N", the side panel on a laptop and the full layer on a phone, notes written in the day.

## 7. Sources

- S1. Google Calendar Help, "Create an event": https://support.google.com/calendar/answer/72143
- S2. 9to5Google, "Google Calendar Material 3 Expressive redesign" (2025-08-07): https://9to5google.com/2025/08/07/google-calendar-material-3-expressive-redesign/
- S3. MacRumors, "iOS 18: Calendar app design changes" (2024-06-18): https://www.macrumors.com/2024/06/18/ios-18-whats-new-in-the-calendar-app/
- S4. Microsoft Support, "Customize your calendar in Outlook for Windows": https://support.microsoft.com/en-us/article/a4da6a6c-6f6f-4d4e-b117-f0ed65095009
- S5. PatternFly, "Calendar month: design guidelines": https://patternfly.org/components/date-and-time/calendar-month/design-guidelines
- S6. Apple, iPhone User Guide, "Create and edit events in Calendar": https://support.apple.com/en-asia/guide/iphone/create-and-edit-events-iph3d110f84/15.0
- S7. W3C WAI-ARIA Authoring Practices, "Date Picker Dialog" (the arrow, Home, End and Page keys of a date grid): https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/examples/datepicker-dialog.html
