# The Workbook — the page and its sections

Status: **current design**, written 2026-11-20. The Workbook is one page of the app drawn as a dialog (layout rules, section 7, "The Workbook"): the title "Workbook" over its rule, one framed panel with the carousel arrows and a tab of bullets, a section a bullet. It opens from the header's **Workbook** button on every page with an Organisation open; on the Landing page the same code draws the **Handbook** (below), opened from the header's Handbook button (`src/pages/Workbook.tsx`).

Each file here describes the app as it is; where it and the code differ, both are mended in one commit with a row in the log (`09-records/01-log.md`). The documents' contents are the engine's (`src/framework/engine/businessDocuments/`); their rules are Questions 20, section 14, for the financial ones, and the Business System's specifications for what each page feeds them.

## The sections

| Section | Shown | Specification | Built by |
|---|---|---|---|
| Business Documents | an Organisation open | [the section below](#the-section-business-documents) | `BusinessDocumentsView` (`group="business"`) |
| Financial Documents | an Organisation open; second, under Business Documents (owner, 2026-11-20 20:46 UTC+2) | [the section below](#the-section-financial-documents) | `BusinessDocumentsView` (`group="financial"`) |
| Review | an Organisation open; in the Handbook, the Total review of every Organisation | [the section below](#the-section-review) | `OrganizationReview` |
| Taskbook | an Organisation open; after the Review (owner, 2026-12-17) | [the section below](#the-section-taskbook) | `Taskbook` |
| References | the Handbook only (below) | [the section below](#the-section-references-and-glossary) | `Workbook.tsx` |
| Glossary | always; in the Handbook, the app's terms alone | [the section below](#the-section-references-and-glossary) | `GlossaryList` |
| Card Notes | an Organisation open; last | [the section below](#the-section-card-notes) | `Workbook.tsx` |

The rail's order is the order above with an Organisation open (`["documents", "financial-documents", "review", "taskbook", "glossary", "card-notes"]`). A section's title is the panel's heading, with its "i" (`GLOSSARY_INFO`) for the Glossary, the References, both kinds of document and the Taskbook.

## The Handbook: the Landing page's book

**The Handbook** (owner, 2026-11-22 18:58 and 19:31 UTC+2: "I want a 'workbook' (possibly different name) for the app, that would exist at the landing page. So the references would exist only in this one, Glossary App only, and the App Guide, Specs & Limitations, and Future Features"; "Handbook sounds good"; "the extra tabs text are necessary for the app user, not the founders!"; rule | was | now: one owner for each fact | the Landing page's Workbook held the Total review, the References and every Organisation's Glossary, and each Organisation's Workbook held the References again | the Handbook, the Landing page's header button, holds the **App Guide**, **Specs & Limitations**, **Future Features** (their text in `src/data/handbook.ts`, written to the app's user), the **Glossary** of the app's terms alone and the **References**, which leave the Organisation's Workbook; a source asked for inside an Organisation (an "i"'s citation, a Glossary citation) opens the Handbook's References, Back returning there; the Total review left the Landing page, each Organisation's Review being in its own Workbook; it came back into the Handbook on 2026-11-22 at 20:35 UTC+2 (Records 1), as below). The same code draws both (`landing` in `Workbook.tsx`); Back returns to where it was opened from.

## What the Workbook reads

Every System's saved answers, Settings and the Organisation's name (`OrganizationService`); it writes nothing but the reader's choices (the tab, the funnels, the text size, the Forecast's period), none of them saved with the answers, and the Taskbook's rows, which are answers of the Business System (below).

## The section: Business Documents

The Workbook's first section: the documents the Foundation's answers write that are not figures of money. The financial ones are the next section, Financial Documents ([the section below](#the-section-financial-documents)).

> **Keep this document true:** whoever changes a document's parts, a tab or an export changes this file in the same commit and writes the change in the log.

### The panel

- **Tabs:** Business Plan, Business Model Canvas, One-Page Summary (`GROUP_TABS.business`, `BusinessDocumentsView.tsx`), the same tab component, title and "i" as Financial Documents.
- **The title row** (`WorkbookTools`): three text sizes (Aa) and **Export**, one button with its symbol (owner, 2026-11-09), its menu the formats the document has: Markdown and PDF (a PDF, never HTML: the owner's rule for downloads).
- The document shown below the tabs, as its export prints it, the organisation's name and logo on its cover (`brandPictures`, the Brand System).

### The Business Plan

`businessPlan` (`businessDocuments/plan.ts`), in the standard order: 1. Executive Summary, 2. Company Description, 3. Market Analysis, 4. Products and Services, 5. Marketing and Sales, 6. Operations, 7. Management and Organisation, 8. Strategy and Milestones, 9. Risks, 10. **Financial Documents** (one paragraph naming where they are: the Funding Request, the Financial Plan and the Financial Forecast of the Workbook; one owner per fact, Questions 20, section 14), 11. Appendix (the Brand Style Guide).

- What each part reads: the Identity System (the Organisation, the Positioning, Founders & Ownership, Mission, Vision, Values and Principles, Philosophy, Manifesto), the Brand System (the Ambassador's texts, the Style), the Business System (the Segments, Offerings, Competitors, Value Propositions, channels and relationships, capability, the Skills and Cover), the Strategy System (the situation, SWOT, Compass, Themes and their cards). Where the answers collect nothing, the part is left out of the document, never made up; the Review lists it (Questions 20, section 9).
- Its Executive Summary says the plan's figures in a sentence (the funding sought, the expected revenue, the break even).
- **Its export carries the Financial Documents as its appendix** (owner, 2026-11-20 20:47 UTC+2, his decision; Questions 20, section 14): the Markdown and the PDF end with "Financial Appendix A: Funding Request", "Financial Appendix A: Funding Request, Financial Projections", "Financial Appendix B: Financial Plan" and "Financial Appendix B: Financial Plan, Costs in Full", and the Financial Forecast at its period, each written by its own code (`businessPlanForExport`); a document whose parts have their own headings takes one appendix section a part, so every heading keeps its level. One switch turns it off (`PLAN_EXPORT_WITH_FINANCIAL_APPENDIX`).
- Formatting: whole amounts, one date format, bold labels (the documents' tests).

### The Business Model Canvas

`businessModelCanvas` (`businessDocuments/canvas.ts`): the nine blocks (Key Partners, Key Activities, Key Resources, Value Propositions, Customer Relationships, Channels, Customer Segments, Cost Structure, Revenue Streams), each a list read from the Business System: the partners and suppliers with their kind, the activities, the resources by kind, each Segment's Value Proposition, the relationships by Offering, the channels by kind, the Segments with their Profiles, the costs by group, the revenue streams with their prices.

### Where it is in the code

`src/components/workbook/BusinessDocumentsView.tsx`, `src/framework/engine/businessDocuments/plan.ts`, `canvas.ts`, `reading.ts`, `src/framework/engine/export/ExportRenderers.ts`; its tests `src/framework/engine/BusinessDocuments.test.ts`, the golden file of `FounderPeriod.test.ts`.

## The section: Financial Documents

The Workbook's second section (owner, 2026-11-20 20:46 UTC+2: "At the Workbook separate the Business and the Financial Documents. Make the Financial Documents with tabs just like the Business Documents."): the records the Financials page works out, which the page no longer shows (Questions 20, section 14: the page asks, the documents record).

> **Keep this document true:** whoever changes a document's parts, a tab or an export changes this file and Questions 20, section 14, in the same commit, with a row in the log.

### The panel

The same panel, title, "i", text sizes, Export and tabs as Business Documents (`BusinessDocumentsView`, `group="financial"`). **Tabs:** Financial Forecast, Funding Request, Financial Plan (`GROUP_TABS.financial`). Each exports as Markdown and PDF; the Forecast as CSV too. A Glossary place for the break even, the contribution margin, the cash runway or the funding gap opens this section at its tab (`glossary.ts`, `document`).

### Financial Forecast

`businessForecastContent` (`businessDocuments/forecast.ts`) at the period chosen in the panel's title row: **Annually** (the default), **Quarterly** or **Monthly**, and up to the year chosen beside it (**Year 1** to the plan's last, its end month in the radio's name), two radio groups (`RadioChoice`) in the title row's funnel card ("Choose the Forecast's period and years", the shared `ResponsibilityFilter` holding them as its `content`, the card's line between the groups, the funnel marked while a choice differs from Annually and the last year; owner, 2026-12-15 13:32 UTC+2: "Create a funnel and place them in"; before that two radio groups before the "Aa", and until then two pickers on the sheet beside the logo); on a phone they stand in the panel of buttons, as the other tabs' funnels do. Its tables, each in the shared `ForecastTable` (its caption kept in view while a monthly table scrolls sideways): the Profit & Loss, the Profit Kept in the Business (the owner's drawings where the legal form takes them), the Balance Sheet, the Cash-Flow Forecast, then, where a loan is recorded, the **Loan Repayments** under it (each loan, its status and whether its repayments are counted in the table, then the rule that decides it: `loanRepaymentNotes`, `engine/financial/position.ts`; owner, 2026-11-27 03:16 UTC+2), then **two charts under the Cash-Flow Forecast**: the **Funding Timeline** and the **Revenue-Adjusted Financial Position** (`CashTimelineChart`), each once; then the Notes. The figures: the one forecast (`FinancialForecast.ts`), the same the Business Plan's summary and the golden file read.

### Funding Request

`fundingRequest` (`businessDocuments/plan.ts`), two parts:

1. **Funding Request:** a sentence (what is sought towards what gap, or the need covered); the funding need, what is available now, what is confirmed still to arrive, the gap, the amount sought and what is still short after it; **Use of Funds** (Establishment, Operating, Offering with their amount and months, the total); **Cash to Raise Before the Opening** (the Capital Expenditure, Startup Expenses, Pre-Operating Expenses, the Total Pre-operational Budget, the Startup Contingency Fund, the opening inventory, the total) and the **Operational Contingency Fund** (the target, the running costs a month, what is set aside each month, what is held at the opening, the months to reach the target), once there is an Opening Date (`contingencyFunds`; their rates and target are inputs of Settings); **Sources of Funds** (each source's type, amount, status, received and terms; the debt and equity; the period covered; the repayment).
2. **Financial Projections:** Year 1 by quarter, then by plan year, from the forecast: the Profit & Loss, the Profit Kept in the Business, the Balance Sheet, the Cash Flow, the Capital Expenditure and the Assumptions.

### Financial Plan

`financialPlan` (`businessDocuments/plan.ts`), three parts:

1. **Financial Plan:** the Funding Need (with its month-by-month table, its Loan repayments column only while a loan is recorded), the Capital & Funding, the Financial Position, the Revenue, the **Break Even** (the point, the time, the sustainability) with the **Stress Test** table (its four cases, each with its break even, lowest cash and shortfall).
2. **Each Offering's Economics** (2026-11-21; Questions 20, 15.4): how the running costs are shared (each Offering's own, then a rate for each of the founders' delivery hours available), then a row an Offering sold: Price, Direct cost, Contribution, Full cost, Margin, Sales a month (`offeringEconomicsOf`). Left out where no Offering is sold yet.
3. **Costs in Full:** the costs by group, with their subtotals and the total, without their source.

### Where it is in the code

`src/components/workbook/BusinessDocumentsView.tsx`, `src/components/workbook/ForecastTable.tsx`, `src/framework/engine/businessDocuments/forecast.ts`, `plan.ts`, `reading.ts`, `src/framework/engine/export/ExportRenderers.ts`, `ContingencyFunds.ts`; the tests `src/framework/engine/BusinessDocuments.test.ts`, `src/pages/Workbook.test.tsx`.

## The section: Review

The Workbook's Review section: what is still to answer, worth a second look, missing from the documents, and the dates that matter, for the open Organisation; in the Handbook, the **Total review** of every Organisation.

> **Keep this document true:** whoever changes a group, an item's rule or "Go there" changes this file in the same commit, with a row in the log.

### What it shows

One column (`.glossary-page`), each Organisation a section headed by its name, then five groups (`OrganizationReview.tsx`):

| Group | What it lists |
|---|---|
| Still open | the questions and cards not answered yet, page by page |
| Worth a second look | answers that contradict or outrun others (an Objective outside the Strategic Period, the period beside the Financial Plan, a skill not covered …) |
| Key dates | the Opening Date, the business stage and the dates the answers set; the next confirmation statement of a UK company and the next change of the minimum wage where the business pays anyone (Questions 2, "Key dates") |
| Figures in force | the figures the law sets for the Organisation's country and, where the Legal Entity names one, its state or province: the minimum wage by band, the VAT/GST registration threshold, the company registry fees and the activity-code edition (with the newer edition and its status). Each is one sentence: the value on the day (or the expected value and its basis), when it came into force, the next value, when it was checked, and its Source (`FiguresInForce.ts`, read from the figures register; Research 25 s6, R5, owner 2026-12-14 10:17 UTC+2: in the Workbook, as each country differs) |
| Missing from the documents | what a document part needs and the answers do not hold yet |

Each item's **Go there** opens the page, card or field it is about (the field keys: `FieldKeys.ts`). An item about a figure the law sets (a registration threshold) ends with when the figure came into force and when the app last checked it, before its Source link ("In force from 1 Apr 2024. Checked 14 Dec 2026.": `figureNote`, the figures register, Research 25 s6 R3); the official fees' item says when the fees of the Organisation's country were checked (R4). Every gap, head and count is a token of the layout (layout rules, the Review: section 7, "The Review"); an Organisation's head and a group's head are the shared `FoldHead`, one count style; a group's count that repeats the Organisation's is left out; the key dates and the figures in force are never counted.

### The Total review (in the Handbook)

The header is the Landing page's (the Menu and the Handbook button); every Organisation in the Landing page's order, each its own section; with two Organisations or more, the Glossary's funnel chooses which show (`ResponsibilityFilter`). "No Organisations to show: the funnel leaves them all out." when none is ticked. Organisations in one country share their figures in force: each figure shows once, under the first Organisation shown that uses it (`figuresOnceEach`).

### Where it is in the code

`src/components/workbook/OrganizationReview.tsx`, `src/framework/engine/ReviewItems.ts`, `src/pages/Workbook.tsx`; the tests `src/pages/Review.test.tsx`, `src/pages/Workbook.test.tsx`.

## The section: Taskbook

**The Taskbook** (owner, 2026-12-17 08:14 UTC+2, "Let's create a Taskbook in the workbook. There could add the leaves, and the tasks. No need to have the holidays in the founders card. The taskbook should be connected with the organization calendar."; the proposal "Taskbook in the Workbook", his go 09:50 UTC+2; Questions 19 s4.22): the organisation's planner. Its **Plan** sets when the Activity cards' hours happen (rows and a time grid a section) and holds each person's Leave; its **Log** keeps each passed day; its **Overview** shows everyone's time on one timeline; work and leave stand on the Organisation Calendar too. Was each person's tasks and leave (2026-12-17); one organisation planner since 2026-12-19, its tasks now One-off Activity cards.

### What it shows

- **Three tabs** (`TabList`): **Plan**, **Log** and **Overview** (owner, 2026-12-18 13:36 UTC+2: "Tasks leave activites should be under a single page optimised and well organised and structured"; the doc "Taskbook on one page: review and proposal"). Was five tabs (Tasks, Leave, Activities, Log, Overview), each person's card drawn on four of them.
- **The Plan: the organisation planner** (`TaskbookPlanner.tsx`, `taskbookPlan.ts`; owner, 2026-12-19 12:49 to 15:45 UTC+2, the doc "Taskbook: one organisation planner", v4; was a card per person): the tab's groups after **Opening Hours** (owner, 2026-12-20 18:02 UTC+2: "Opening hours should exist before the plan"; "Right now there is a plan card in a plan page, simplify it": no card of its own since), in this order: **Daily**, **Weekly**, **Monthly**, **Quarterly**, **Annually**, **Events & one-time**, then **Leave**. A section with nothing in it is hidden. Each section's head is a `FoldHead` with its count; hovering it lists its activities, a line each, "Name: 2.40 Hrs" (the P4 tip, `useAboveTip`). The Plan only **arranges the hours of the Activity cards**: the card says why and how many Hrs, the Taskbook says when; Leave is its only item of its own. Tasks are One-off Activity cards (below).
    - **An activity's row** (`PressRow` and `FoldArrow`, the pointer's ground `--theme-bg-hover`): "Name: 2.40 Hrs" ("1 Hr" for exactly one, `hrsText`), then a dot a person in their colour (`PALETTE`'s seven hues in order: founders, staff, partners), then "Open the Activity card". An activity with no Hrs on its card shows a warning "!" ("No Hrs on its Activity card yet: it counts no time and cannot be arranged here"), and the Review lists it (`activitiesWithoutHrs`; owner, 2026-12-20: "There are activities without hrs. Actually, that should be a warning already"). Open, each person's **rows** on their colour's wash (`MilestoneRows`, +/x): **When** (Daily: "Every open day"; Weekly: the weekday; Monthly: the key day; Quarterly and Annually: the month and the key day; a one-off: the date), **Total Hrs** (`NUMBER_LIMITS.hoursDay`), **Times** (the Hrs split into equal parts that day, `NUMBER_LIMITS.timesDay`) and **Start** (`TimeCell`). Under them: "Placed 2.40 of 2.40 Hrs" (no row takes more than the card's Hrs left), "Due on leave or a closed day: ..." and "Runs past closing: choose below" with **At closing**: Start earlier, Split, Drop, Move (to a date).
    - **Defaults:** nothing is placed for the founder: Daily stands on every open day and a one-off on its dates, untimed (spread evenly over its open days, none on the person's leave); Weekly and later wait with no rows until arranged. A placing saved before the rows came (hours by weekday, a key day, dates) is read as rows.
    - **Lowering a row's Total Hrs** leaves the rest on a new row directly below, its other cells empty (`lowerSlot`).
    - **The time grid** (`TimeGrid`, `TaskbookSectionGrid.tsx`; the doc, section 8): an opened section shows its grid over its rows. The routine sections' grids are **typical**, tied to no date (owner, 2026-12-20 18:02 UTC+2: "The day and week time grid does not need to belong to any date. It is just a typical day and week. Same for the monthly. Which dates of the month are important? No need to have a specific month"; `taskbookPlanBlocks(..., typical)` on `TYPICAL_YEAR`, no holidays, leave or dated changes): Daily one column, "Every open day"; Weekly Monday to Sunday; Monthly, Quarterly and Annually a column for each key day their rows use ("First Monday", "2nd month, Day 1", "March, Last day"; key days that fall together share one), no arrows ("Nothing arranged yet" where none). Events & one-time shows the date chosen. A lane a person, the person's initials over it; its own work in the person's colour, the sections' before it faded, staff breaks grey; outside the opening hours or past a member of staff's Working Hours ringed red; closed hours and days grey, leave framed, a public holiday named under its day. Weekly says "Name: 39:00 of 37:30 Hrs this week" for each member of staff. **The hours** run from the earliest at the top to the latest at the bottom, a mark at every hour (as Google Calendar, Outlook and FullCalendar's time grid); **the grid fits the screen** (owner, 2026-12-20): its days share the card's width and its hours the height of the box it is seen in, so it is never scrolled. **Blocks** have rounded corners; their start and length are shown in 10-minute steps, never under 10 minutes, and every time on the grid is hours and minutes ("02:30 Hrs"), never decimals. **A Production card's Unit** (Questions 19 s4.24, 2026-12-20) has its own lane after the people, placed like a person with the Production section's Hrs; it runs any time of day, with no breaks or leave, and a run another card on the same Unit pushes from its Start is ringed red ("the Unit is busy with another card then"; its rows say "The Unit is busy with another card then: change a Start"). **On the grid:** drag a block to move it (10-minute steps; Weekly's own work to another day too), drag its lower edge to change its Hrs, x to remove it; each writes the rows (a section's own work: its row's Start, Day, Total Hrs; earlier work on Weekly that weekday's change, on Events & one-time that date's change; x on earlier work is Total Hrs 0). A click or a tap opens the activity's rows (earlier work: its own section's, Events & one-time's date line). A finger picks a block up after about half a second; moving sooner scrolls. (The Zoom picker went on 2026-12-20: the grid is fitted to the screen.) A phone shows one day with Previous day and Next day.
    - **Time is never taken twice:** each person's day is filled in the section order; a session takes its own hours first; each work is laid after the time already taken and split around it. Staff take their breaks by the country's law (GB 20 minutes after 6 Hrs; IE 15 after 4.5 and 15 after 6; Ontario and AU 30 after 5; NZ 10 paid after 2, 30 unpaid after 4, 10 paid after 6; US none), inside the hours. Partners work at their own place: closing time does not limit them; founders have no limit of hours.
    - **Changes to earlier work** (Weekly and after, each section's "+ Change earlier work"): a row of the activity and person, its When, the new **Total Hrs** ("0" removes that work) and **Start**; "The work above changed since" when the work it changed was rearranged after. **Events & one-time**: pick a **Date**, the day's work is listed with its times; open one to give it a new Total Hrs, **Move to** a date or a new Start; "Undo this change". A change never alters the Activity card. Saved as `taskbookChanges` on Infrastructure & Capability's answer.
    - **Leave** (`TaskbookLeave.tsx`; owner, 2026-12-20 18:02 UTC+2: "Optimise the Leave section"): a person's rows **by kind** (Holiday, Parental, Training, Other; Sick is written in the Log or on the Calendar), the kind's name once and its rows numbered under it; a row is its From, To, its working days ("5 days"), "+" (another of that kind under it) and x. **Add leave** opens a kind not listed yet. Under them "Total in 2026: 9 days" for this year and each later one; for staff "Holiday by law: 28 days a year. Remaining in 2026: 19 days" (the law's least weeks off x the open days a week). A row whose last day has passed is frozen (no x, dates locked); rows of earlier years are in the **Log** ("Leave in earlier years", read only). Leave and public holidays take the place of the work of their days; nothing moves on its own: work due that day (Monthly and later, a one-off) is flagged "Due on leave or a closed day".
    - **What it costs** (`taskbookCosts.ts`, read by the Costs, so every financial document): a member of staff's hours placed in a week past their card's Working Hours, at their hourly pay, and past the country's overtime week at its rate (`overtime-week`); a public holiday worked at the law's premium (Ontario and NZ); a supplier paid by the hour for the Hrs a change adds, by the day for each day it adds work to (a partner: nothing; per project, visit, month, item or a share of revenue: nothing); an Offering utility priced by use (kWh, litre, m³) for its units x added Hrs / the card's Hrs (premises utilities and a per-bill price: a fixed contract, nothing). One line a card a month; staff lines count as pay for the employer's on-costs. A plan with no staff and no added Hrs costs nothing (both examples).
- **Opening Hours** (`OpeningHoursCard`, the Plan tab's first group, folded at first; `openingHours.ts`, kept as `openingHours`): **Usual Hours** (From and To) for every open weekday; each weekday with its **Open** tick and its From and To; **Open on Public Holidays**; then the **Special Days** (a name, its date and a **Closed** tick; open, its own hours); "+ Add Special Day". Its "i" (`InfoNote`, `shopHoursLaw`) says what the country's law says of shop hours (GB, IE, US, CA, AU, NZ). **Sessions** (an Offering sold as sessions) stand in the Weekly section: each session Offering, its day and **By Turn** with two people or more; saved as `sessions`.
- **Tasks** (2026-12-17 to 2026-12-19): each saved task (`tasks` on a person) is read as a One-off Activity card, category Operational, its Start and End dates the Due day, Completed once that has passed (`withTasksAsActivities`); the list goes.
- **Log** (PR 2; Questions 19 s4.7c; `TaskbookLog.tsx`, `taskbookLog.ts`): a card per person, their records newest day first, the last 14 days at first and 28 more with each **Show earlier**. Each day a line with its date, then a row a record: a work record's **Hours**, **Start** and **End** (labels over the cells), **Done** and its **Notes** (`OptionalNote`); a task saved before 2026-12-19 its Done and Notes ("Task: ..."); a day of leave its Notes ("Leave: Holiday"). **+ Add Record** adds unplanned work on yesterday: its name, its date (before today), hours, times, Done, Notes, and "Take away". Written when the Taskbook opens, kept on the Organisation's document (`taskbookLog`). Then each person's **Leave in earlier years** (owner, 2026-12-20: "Holidays from previous years should not be here, but in the log page"), by kind, with each year's total.
- **Overview** (`TaskbookOverview.tsx`, `taskbookOverview`, `timelineWindow.ts`; owner, 2026-12-18 14:03 UTC+2: "The taskbook is for the organisation, that owners and maybe other staff included. Use filters. I prefer linear the timeline, and able to focus in months weeks or periods, even by zoom in/out or by selecting"; the doc "Taskbook on one page: review and proposal", section 9): three cards. **Year** (`TaskbookYear.tsx`; owner, 2026-12-20 18:02 UTC+2: "The overview should have the proper annual calendar"): the year's twelve months as month blocks of `DayButton`s, its arrows a year each; a day shaded by the hours a person, grey closed or a public holiday, framed on leave; pressing a day shows its week on the Timeline and the day's card. **Timeline**: the Calendar's month arrows (`.org-calendar-month-nav`, `NavArrow`) round the window's name ("December 2026", "14 to 20 Dec 2026", "Q4 2026", "2026"), then **Today**; **Zoom** (Week, Month, Quarter, Year; a typed window reads "Period"), **From** and **To** (`DateCellInput`; typing either makes a Period, the arrows then move it by its own length). Then one grid, time left to right: a column a day, or a week once the window passes 100 days; the names' column (label step, 160px, staying in view while the grid scrolls sideways), then **Total**. Rows: **Organisation** (closed days and public holidays grey, named at Week), then each person the funnel shows (founders, staff, partners in a Team). Each cell is a button shaded in the Workbook's hue by its hours (`data-level` 1 to 4; a day under 1, 1 to 2, 2 to 4, 4 or more; a week under 5, 5 to 10, 10 to 20, 20 or more), grey when closed, framed (dashed) on leave, ringed today; at Week it lists its work, "<activity> <hours>", and Leave; wider windows show the shade only, so the whole window fits the card (day numbers over up to 45 days, else the months only). Its words name the person, the day or week and the hours. Pressing a day opens it; pressing a week zooms to it; Ctrl with the mouse wheel zooms in and out. Two lines under the grid say what a cell and the shades mean. **The day pressed** (today at first): its date as title, its holiday, then each person's name over their work: the activity, its start and end and hours (before today "planned 0.28, done 1.50 hours"), "Open card" to its Activity card. The funnel: **Activities**, **Sessions**, **Leave**, and the people. Read only. (Was: the year in 12 month rows and Hours by Month, PR 3.)
- **The funnel** (`ResponsibilityFilter`, in the panel's tools): with two people or more, the people; on the Plan also the sections that hold work, with two or more (2026-12-19: "The funnel narrows it to chosen people or sections"). None left: "No one to show: the funnel leaves them all out."
- **The "i":** "The Plan arranges the Activity cards' hours, from Daily to Events & one-time. A later section changes the earlier ones, never the other way round.", "Leave and public holidays replace the work of their days. Staff hours past their Working Hours, and Hrs a change adds, are costed in the documents." and "The Log keeps each passed day, to edit; the Overview shows everyone's time on one timeline. Work and leave stand on the Calendar too."

### The Calendar

Kinds **Activities** and **Leave** (`CalendarCardDates.ts`, both recommended); a one-off (a task) stands on its End date as an **Activity deadline**. An activity's entry: each placed day from today to a year ahead, "Activity" or "Session", "<Person>: <activity>" and its start and end; a record of work before today, "Done, 0.75 h" or "Not done". "Open Taskbook" opens the Taskbook's Plan, or its Log, at the person. A day of leave: "Leave (<Kind>)" and "Open leave". Both open the Taskbook on their tab and land on the person's row (`openPlace`, kind `taskbook`; the Workbook's state `taskbook`).

### Where it is in the code

`src/components/workbook/Taskbook.tsx`, `src/components/workbook/TaskbookPlanner.tsx`, `src/components/workbook/TaskbookSectionGrid.tsx`, `src/components/workbook/TimeGrid.tsx`, `src/components/workbook/TaskbookActivities.tsx`, `src/components/workbook/TaskbookLog.tsx`, `src/components/workbook/TaskbookOverview.tsx`, `src/components/interview/fields/TaskbookLink.tsx`, `src/framework/engine/capability/openingHours.ts`, `src/framework/engine/capability/activityPlacement.ts`, `src/framework/engine/capability/taskbookPlan.ts`, `src/framework/engine/financial/taskbookCosts.ts`, `src/framework/engine/capability/taskbookLog.ts`, `src/components/workbook/TaskbookLeave.tsx`, `src/components/workbook/TaskbookYear.tsx`, `src/services/TaskbookService.ts`, `src/framework/engine/capability/tasks.ts`, `src/styles/pages/taskbook.css`; the tests `src/components/workbook/Taskbook.test.tsx`, `src/framework/engine/capability/tasks.test.ts`, `src/framework/engine/capability/activityPlacement.test.ts`, `src/framework/engine/capability/taskbookPlan.test.ts`, `src/framework/engine/financial/taskbookCosts.test.ts`.

## The section: References and Glossary

Two sections of the Workbook that explain the app's words and its sources.

> **Keep this document true:** whoever changes a term, a place, a source or a funnel changes this file in the same commit, with a row in the log.

### References

Every source the app cites, as a Harvard reference list, from A to Z, filed by the first letter of its first author (`letterOf`). The funnel chooses the letter ranges. Its "i": "Every source the app cites, from A to Z. The funnel shows the letter ranges you choose." (`GLOSSARY_INFO`). The sources are the one list of `src/framework/engine/Sources.ts`; the rule for which sources an option may cite is the collaboration rules' rule 14 (official government documents for classification inputs; business-school or university documents for plain options). A citation in the Glossary opens its reference here.

### Glossary

Every term from A to Z, in two kinds (`GlossaryList.tsx`):

- **The app's words**, in blue, each with its meaning and its sources (`src/data/glossary.ts`) and, where a page or a document says it, its **places**: a place on a page opens that page at its tile; a place in a Financial Document (the break even, the contribution margin, the cash runway, the funding gap) opens the Workbook's Financial Documents at its tab (`document`; "Workbook, Financial Documents").
- **The names the founder gave**, in terracotta (an Organisation, a Segment, an Offering, a card), each with "Open the …"; shown in an Organisation's Workbook only (the Handbook's Glossary holds the app's terms alone).

The funnel chooses the kinds and the letter ranges. Its "i": "Every word the app uses and every name you gave, from A to Z. The funnel shows either kind, or both, and the letter ranges." Wording: UK English, affirmative (the help texts' rules, Interface 9).

### Where it is in the code

`src/components/workbook/GlossaryList.tsx`, `src/data/glossary.ts`, `src/framework/engine/Sources.ts`, `src/pages/Workbook.tsx`; the test `src/pages/Workbook.test.tsx`.

## The section: Card Notes

The Workbook's last section, with an Organisation open: the Notes field of every card, page by page.

> **Keep this document true:** whoever changes what a card note holds or where a press leads changes this file in the same commit, with a row in the log.

- **What it lists:** each card's Notes that holds text (a card's last field; layout rules, section 7, rule 11), under its page and its card's name (`CardNotesService`, `WorkbookCardNotes`; Interface 2).
- **The funnel** chooses the pages shown.
- **A press** on a note opens its card, on its page, floating where the card floats (layout rules, section 8, "One way to present a card").
- **Kept apart:** the Notes panel of the header holds the person's own notes, each linked to a page, card or field; it is not this section (layout rules, section 7, "Notes (the side window)").

### Where it is in the code

`src/components/notepad/Notepad.tsx` (`WorkbookCardNotes`), `src/services/CardNotesService.ts`, drawn by `src/pages/Workbook.tsx`; the tests `src/services/cardServices.test.ts`, `src/pages/Workbook.test.tsx`.
