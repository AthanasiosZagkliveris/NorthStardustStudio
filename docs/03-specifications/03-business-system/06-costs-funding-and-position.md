# Business System: Costs, Funding & Position (Financials)

**Where it stands (Questions 20, section 11):** Section 5 of the saved answer, drawn on Page 3, Financials, after Section 4, so each section reads only the sections before it: its Funding Need reads revenue from Section 4, Revenue & Pricing; the dates of the move are in the log. Its answer moved once to Section 5 (`storageMigrations.swapFinancialPages`), every key inside it as it was. In the requirement below, "Page 4 — Financial Foundation" is this section, Section 5, and "Page 5" is Section 4, Revenue & Pricing (all the old page numbers: `README.md`).

**One page, Financials (as built since the round of 2026-11-20 18:35 UTC+2):** this section is drawn on one page with Section 4: the pages rail's "3. Financials" (`PageGroups.ts`), the title "3. Financials" and the plan's months. Its editor draws no frame and hands its tiles, Costs and Funding, to the page's one chapter, Financial Foundation; the chapter's tiles, Funding's sources and the records that left them for the Workbook's Financial Documents are Questions 20, section 14. The section keeps its number, its title and its saved answer; nothing saved moved. The history: Questions 20, sections 11 to 14, and the log.

Status: **specification**, written 2026-09-27. The requirement as written (sections 1 to 29) is preceded by "As built", which wins where they differ; section 30 gives the rules of the cost nature, the funds and the scheduling.

> **3. Business System — Section 5 of 5, drawn on Page 3 of 3, Financials.**
> The second of the two Financial sections; it follows **Section 4 — Revenue & Pricing**, in Financials' one chapter, Financial Foundation.

## Contents

- [As built](#as-built)
- [1. Purpose](#1-purpose)
- [2. Core Design Principles](#2-core-design-principles)
- [3. Page Structure](#3-page-structure)
- [4. Section 1 — Costs](#4-section-1--costs)
- [4.1 Cost Groups](#41-cost-groups)
- [5. Cost Analysis](#5-cost-analysis)
- [5.1 Cost Group](#51-cost-group)
- [5.2 Cost Behaviour](#52-cost-behaviour)
- [5.3 Frequency and Charged](#53-frequency-and-charged)
- [6. Cost Record](#6-cost-record)
- [7. Section 2 — Funding Need](#7-section-2--funding-need)
- [7.1 Funding Need Categories](#71-funding-need-categories)
- [7.2 Funding Need Record](#72-funding-need-record)
- [8. Section 3 — Capital & Funding](#8-section-3--capital--funding)
- [9. Internal](#9-internal)
- [10. External](#10-external)
- [11. Other](#11-other)
- [12. Funding Record](#12-funding-record)
- [13. Funding Status](#13-funding-status)
- [14. Funding Schedules](#14-funding-schedules)
- [15. Investment](#15-investment)
- [16. Loans](#16-loans)
- [17. Loan Repayment Schedule](#17-loan-repayment-schedule)
- [18. Loan → Costs / Expenses](#18-loan--costs--expenses)
- [19. Section 4 — Financial Position](#19-section-4--financial-position)
- [20. Financial Overview](#20-financial-overview)
- [21. Funding Gap](#21-funding-gap)
- [22. When There Is No Funding Gap](#22-when-there-is-no-funding-gap)
- [23. Financial Timeline](#23-financial-timeline)
- [24. Funding Mix](#24-funding-mix)
- [25. Upcoming Obligations](#25-upcoming-obligations)
- [26. Decision Support](#26-decision-support)
- [27. Important Financial Distinctions](#27-important-financial-distinctions)
- [28. Page layout](#28-page-layout)
- [29. Scope Boundary](#29-scope-boundary)
- [30. Cost nature, funds and scheduling (as built)](#30-cost-nature-funds-and-scheduling-as-built)
- [30.1 Opening Date and Settings](#301-opening-date-and-settings)
- [30.2 Cost nature (rules C1 to C16)](#302-cost-nature-rules-c1-to-c16)
- [30.3 Funds (rules F1 to F6)](#303-funds-rules-f1-to-f6)
- [30.4 Calculated lines](#304-calculated-lines)
- [30.5 Scheduling a per-project card](#305-scheduling-a-per-project-card)
- [30.6 Dates, rates and floors](#306-dates-rates-and-floors)
- [30.7 Not built](#307-not-built)

## As built

**As built since the round of 2026-11-20 18:35 UTC+2: the page asks, the documents record** (the one owner: Questions 20, section 14). Section 5 hands two tiles to the chapter, Cost of each Offering (the Costs tile, named in Questions 20, 15.2) and Funding; Funding asks the sources only (section 9 below stands for the Internal category that was). The paragraph below is the chapter as built before that round.

**The section as tiles (Questions 20, sections 1, 11 and 13).** Section 5 hands two Master Tiles to Financials' one chapter, Financial Foundation, after Revenue Streams: Cost of each Offering (Questions 20, 15.2) and Funding; Section 4's editor draws Cash Flow after them, from the one forecast (built 2026-11-20; Questions 20, section 13). Each tile opens its section, as described below, in a dialog; the section's help (its instructions and its "i") is the "i" beside the dialog's heading. **Funding** (`financial-funding`) holds Capital & Funding and Financial Position in one tile; its dialog reads, in order, **Sources** (the founders' capital, read from Founders & Ownership, then the External and Other sources as tiles (Internal removed: Questions 20, section 14)), **Uses** (the Funding Need: Establishment, Operating and Offering with their amounts, the cash to raise and the contingency) and **Financial Position** (headline, figures, coverage, mix, timeline, obligations, signals). Old links to Financial Position or the Funding Need land in it, their anchors kept. **Cash Flow** shows the first twelve months of the documents' Cash-Flow Forecast (operating, investing and financing activities, the net change, and the cash at the start and end of each month) in the shared `ForecastTable` component, the Workbook's too (sources: Start Up Loans, cash flow forecast; Gupta (2020), Boston University). The faces: Cost of each Offering, each Offering sold with its full cost of one (none sold yet: the running costs a month, Questions 20, 15.2); Funding, the Funding Gap, or Covered with the Runway, and the Total Funding Need; Cash Flow, the cash after 12 months and the lowest month. The plan's months and currency stay in the page title; the plan's settings, the VAT basis among them, stay on Settings screen; the notes on a missing currency or Offerings stand at the head of the Cost of each Offering dialog. No field, calculation or saved key changed.

**The section and the model it shares with Section 4.** Section 5 is a Structure of its own, `Financial Foundation` (editor `FinancialFoundationEditor`); Section 4 is `Financial Sustainability`. Every calculation on either page lives in one module of pure functions, `src/framework/engine/financial/FinancialModel.ts`, tested in `FinancialModel.test.ts` against the specifications' own worked examples. The two editors share their month field, figure tiles and cash timeline chart (`FinancialParts.tsx`). The four sections (`**Numbering:** Nested`) open from the tiles above: Costs from Costs; Funding Need, Capital & Funding and Financial Position from Funding (Uses, Sources, Financial Position).

- **Time.** The month the plan starts is never typed: it is worked out from the Opening Date (set on the Identity System's Organisation tile) and the earliest cost, a card's or a legal expense's. That is Month 1; the plan length is set in Settings, and every date on either page is a month picked within it.
- **Currency.** Every total is in the organisation's currency (the Legal Entity country's), the one currency of the app (owner, 2026-11-29 21:11 UTC+2: "Currencies -yes apply the changes"; Research 15): every cost is counted, none is left out for its currency.

| Section | What the specification asks | How it is built |
|---|---|---|
| 1. Costs | A consolidated view of costs that originate elsewhere, each with its source and a link back; per cost a group, an amount, a frequency, a behaviour and an Offering | **Generated only: nothing is typed here, there is no "+ Add Cost".** Read from the Legal Entity's Expenses, the founders' salaries, and every priced card of Section 3 (Infrastructure and Offering's Capability, partners and suppliers). The page opens with three figures (Launch budget, Running costs a month, Cost of each sale), the Total Pre-operational Budget line, filters (Group, Offering, Nature, Order) and one table: Cost (with its source, a link back), Group, When (for costs with a place in the calendar), Amount, Nature, Offering, under four headings: *Launch: before the opening*, *Running costs: every month*, *Cost of each sale*, *One-time costs after the opening*; a cost with no price, in another currency or on a card that lacks a detail is listed under *Not counted yet*. A read cost's amount and frequency stay where they were recorded; only its classification (group, behaviour, Offering, and from the opening its cost nature) is stored here, under its source id (`classified`). Starting classification: an Offering's cost as Offering, a one-time cost as Establishment, anything else Operating; Fixed. There are three cost groups (Establishment, Operating, Offering); semi-variable costs take a fixed part and a variable part per unit |
| 2. Funding Need | Name or purpose, amount, required date or period, linked costs, description; four categories | **Calculated, not typed.** Three needs: Establishment (with an Opening Date, the cash to raise before the opening; the funds block stands under it), Operating (the running costs, only until revenue covers them; lenders call it working capital) and Offering (to develop or launch an Offering). The budget lines the Establishment need counts are not counted again as running costs |
| 3. Capital & Funding | Internal, External, Other; fields revealed by funding type; schedules (one-time, periodic, milestone); a calculated loan repayment schedule | Funding's Sources (Questions 20, section 13): the founders' capital first, read from Founders & Ownership (only its status and month are asked here), then the External and Other sources as tiles (Internal removed: Questions 20, section 14). "Founder's Capital" is offered as a type for a new source nowhere else (one owner per fact); a saved source keeps it. Each source: Type (External grouped Non-repayable, Equity, Debt), Provider, Amount, Status (Planned, Preparing, Requested / Applied, Approved / Agreed, Received / Available, Completed / Closed), Received so far; a schedule for anything but debt; Ownership % for equity; for debt the loan terms and a calculated schedule (payment, principal and interest, total interest, and every repayment on request) |
| 4. Financial Position | Calculated: Funding Need, Available Now, Confirmed Future, Pending, Funding Gap, Financial Runway, funding mix, timeline, upcoming obligations, decision signals | A headline (the gap, or Funding Requirement Covered with the runway), six figure tiles, Funding Need Coverage, Funding Mix, the month-by-month cash timeline, the next six months' obligations and Decision Signals. **Pending money is never counted**; confirmed money counts when it is scheduled to arrive; loan repayments are outflows from their first month |

Money is entered once, where it belongs (Infrastructure & Capability, the Legal Entity, the founders); this page reads it. A Workspace Deposit is entered on Infrastructure & Capability only.

## 1. Purpose

Design and develop **Page 4 — Financial Foundation** of the Business System.

The page establishes the organisation's financial requirements and financing capacity. It should allow a founder or small organisation to record the financial information necessary to understand:

- what the organisation needs to pay for,
- how much financial support is required,
- where the money will come from,
- when money will become available,
- what financial obligations are created,
- whether the identified funding is sufficient, and
- how long the organisation can continue operating if funding is sufficient but revenue is not yet enough.

The page is a **financial model-building and decision-support tool**, not an accounting application.

The page follows this logic:

**Costs → Funding Need → Capital & Funding → Financial Position**

The Financial Position is calculated from the information entered in the previous sections. It should identify either a **Funding Gap** or, when the identified requirement is covered, an estimated **Financial Runway**.

---

## 2. Core Design Principles

#### 2.1 Build on information already recorded

Do not ask the user to re-enter costs that already exist in other systems.

Costs should be consolidated from relevant existing records, including:

- Legal Entity — 1. Identity System, page 2 (Legal Entity)
- Infrastructure — Page 3, Infrastructure
- Founders — Page 3, Infrastructure › Founders
- Offering's Capability — Page 3, Offering's Capability

Where a cost originates elsewhere, show its **source** and provide a link/reference back to the originating record.

#### 2.2 Separate data entry from analysis

The page has two jobs:

1. **Capture the information required to shape the financial model.**
2. **Analyse that information and present the financial picture clearly.**

Users enter the underlying financial information. The system calculates totals, funding positions, schedules, gaps and runway where possible.

#### 2.3 Progressive disclosure

Do not expose every financial parameter to every user.

The required information should depend on the selected cost or funding type.

For example:

- Founder's Capital requires relatively little information.
- A Grant may require a payment schedule and conditions.
- An Investment may require ownership/equity information.
- A Loan requires interest, repayment timing and repayment terms.

Only reveal additional fields when they are relevant.

#### 2.4 Conservative complexity

The target audience is founders and small organisations, particularly organisations in development and their early years.

Do not turn this page into professional accounting or treasury software.

---

## 3. Page Structure

**As built (Questions 20, section 11):** the four sections are three Master Tiles of Financials' one chapter, Financial Foundation, after Revenue Streams: Costs, Capital & Funding, Financial Position (the Funding Need inside it).

The page contains four sequential sections:

1. **Costs**
2. **Funding Need**
3. **Capital & Funding**
4. **Financial Position**

The visual flow should communicate:

**What does it cost?**
↓
**What needs to be financed?**
↓
**Where will the money come from?**
↓
**Are we financially covered?**

---

## 4. Section 1 — Costs

### Purpose

Identify and consolidate the costs required to establish, operate and deliver the organisation's Offerings.

The section should primarily be a **consolidated view**, rather than another independent cost-entry system.

### 4.1 Cost Groups

Use four primary cost groups:

#### Establishment

Costs required to establish or launch the organisation.

#### Operating

Ongoing costs required to keep the organisation functioning independently of a particular Offering.

#### Offering

Costs directly associated with creating, delivering or supporting a particular Offering.

Offering costs should link to the relevant Offering where applicable.

#### Other

A controlled fallback for costs that do not reasonably fit the previous groups.

---

## 5. Cost Analysis

Each cost should have three distinct dimensions.

### 5.1 Cost Group

**Establishment / Operating / Offering / Other**

This answers:

> What does this cost support?

### 5.2 Cost Behaviour

**Fixed / Variable / Semi-variable**

This answers:

> How does this cost change as organisational activity changes?

#### Fixed
A cost that does not materially change with the level of activity over the relevant period.

#### Variable
A cost that changes with production, sales, projects or usage.

#### Semi-variable
A cost containing both a fixed component and a variable component.

Where possible, semi-variable costs should be separated into their fixed and variable components for analysis.

This classification supports the later Break-Even model.

### 5.3 Frequency and Charged

How a cost is paid, chosen on its card's cost row (`BUSINESS_COST_FREQUENCIES`, saved as `frequency`). The choices:

- One-time
- Monthly
- Quarterly
- Annually
- Every two years
- Per unit, one choice per unit of the group (Per hour, Per kg, Per parcel)
- Per project
- % of Rev

**The label names what the list holds** (owner, 2026-12-21 23:35 UTC+2: "Whatever does not express any time (one time, period, etc) name it as Charged"). A cost row holding a time (One-time, Monthly, Quarterly, Annually, Every two years) is labelled **Frequency**; one holding a choice that is no time (Per unit, Per project, % of Rev) is labelled **Charged**, the word the Revenue Stream card uses for the same kind of list (`costFrequencyLabel`); the label follows the choice as it changes. A row with nothing chosen yet reads Frequency where every choice offered is a time, else Charged, and the missing-detail tooltip names it the same way. A table that holds the costs of every card, times and the rest (the Costs table's column and filter, the Plan's and the export's cost tables), reads **Frequency / Charged** (`COST_FREQUENCY_COLUMN`); Settings' Assets table holds bought items, priced per unit, so it reads **Charged**. A Legal Entity expense (One time, Monthly, Annually, Every two years) and a founder's salary period (Weekly, Monthly, Annually) are times alone and keep **Frequency**, as an Activity's Frequency does.

**A Staff card paid Per hour** (Admin Team or Delivery Team; owner, 2026-12-27 05:26 UTC+2: "its card has frequency costs per hour and per month, not per unit") is pay for the hours worked: its price an hour times its Working Hours a month and the people on the card (Qty) is one monthly pay line, counted in Staff and subcontractors, the same as that pay typed Monthly (`staffHours` in costs.ts; check: `staffPerHour.test.ts`). It is never a cost for each item sold. A card with no Working Hours yet has no pay line. **A Staff card paid Weekly or Annually** (Questions 19 s4.27) is paid each month too: a week's pay x 52 / 12 and a year's / 12, times the Qty, one monthly line in Staff and subcontractors, never a payment once a year (`staffCost` with `payAMonth`). Weekly is offered on a Staff card alone.

Do not confuse Cost Group with Frequency or Charged.

---

## 6. Cost Record

A cost record should contain, where applicable:

| Field | Purpose |
|---|---|
| Name | Identify the cost |
| Source | Identify where the cost originates |
| Cost Group | Establishment / Operating / Offering / Other |
| Amount | Cost value |
| Frequency or Charged | How often it is paid, or per what (5.3) |
| Cost Behaviour | Fixed / Variable / Semi-variable |
| Offering | Relevant Offering, if applicable |
| Description | Optional additional information |

**There is no "+ Add Cost".** The Costs section is generated only: every cost is read from the record that owns it (a Page 3 card, a Legal Entity expense, a founder's salary), shows its source with a link back, and is edited there. A cost with no home is added as a card on Page 3 (or an expense on the Legal Entity), never typed on this page. Only the classification of a read cost (group, behaviour, offering, and from the opening on its cost nature) is stored here.

A Workspace Deposit recorded on Page 3 (a Resource card of the Workspace category, status Buy or Costs) is gathered here as a **Workspace deposit** line: one-time, Establishment, Treat As Deposit (an asset, never a cost, returned later), paid in the plan's first month. It is entered once, on Page 3, and is not added again here.

A **possible duplicate** is warned of ("Also recorded as ... Counted twice?") only when ALL hold: the names are similar (equal, one the other plus whole words, or at least 60% of their significant words shared); the amount (after quantity), currency and frequency are the same; and the two lines come from the same source (the same record, the same page and section, or, across pages, equal names). The same name with a different price is never a duplicate.

---

## 7. Section 2 — Funding Need

### Purpose

Translate the identified costs into a clear understanding of **how much financial support is required, for what purpose and when**.

Do not simply calculate one total number.

### 7.1 Funding Need Categories

Use:

#### Establishment
Money required to establish and launch the organisation.

#### Initial Operating Requirement
Money required to support operations before revenue becomes sufficient.

#### Offering Development / Launch
Money required to develop, prepare or launch an Offering before it can generate sufficient revenue.

#### Other
For relevant requirements outside the above.

### 7.2 Funding Need Record

Support:

- Name / Purpose
- Amount
- Required Date or Period
- Linked Costs
- Description / Conditions

Funding needs may be one-time or distributed across periods.

**Funding Needs are calculated, not typed** (there is no "+ Add Funding Need"): Establishment, Operating and Offering are derived from the costs and their timing. With an Opening Date, the **Establishment** need is the **cash to raise before the opening** (see "Cost nature, funds and scheduling" below), and the budget lines it counts are not counted again as running costs.

Example:

**Product Development**

- January: €3,000
- February: €2,000
- March: €1,000
- Total: €6,000

The system must support both simple and scheduled requirements.

---

## 8. Section 3 — Capital & Funding

### Purpose

Identify how the organisation intends to finance its financial requirements.

The main categories are:

#### Internal
#### External
#### Other

These categories describe the **origin of financial resources**.

They should not be confused with the specific funding type.

---

## 9. Internal

(Removed from the Funding tile in the round of 2026-11-20 18:35 UTC+2: Questions 20, section 14 says where the founders' own money stands and how a source saved under Internal is read.)

Possible types:

- Founder's Capital
- Reinvested Revenue
- Existing Organisational Funds

### Founder's Capital

Where founder information and capital already exist in the Legal Entity, reference that information rather than duplicating it.

Founder's Capital is not Revenue.

---

## 10. External

Use a conservative set of funding types.

#### Non-repayable

- Grant
- Subsidy
- Award / Competition
- Other Non-repayable Funding

#### Equity

- Angel Investment
- Venture Investment
- Equity Investment
- Equity Crowdfunding

#### Debt

- Bank Loan
- Business Loan
- Microloan
- Credit Facility
- Other Debt

The system must distinguish these because they have different consequences.

---

## 11. Other

Possible types:

- Reward Crowdfunding
- Friends & Family
- In-kind Contribution
- Other

Keep this category deliberately limited.

---

## 12. Funding Record

Every funding source should capture the information necessary to understand its real financial effect.

Common fields:

| Field | Purpose |
|---|---|
| Name | Who funds it: the provider, investor or lender (owner, 2026-12-13, "Name is who funds it") |
| Source Category | Internal / External / Other |
| Funding Type | Grant / Investment / Loan / etc. |
| Total Amount | Total expected/agreed amount |
| Status | Current state |
| Availability | Amount currently available |
| Timing | When funds become available |
| Funding Schedule | How funds are received |
| Purpose | What the funding supports |
| Linked Funding Need | What requirement it addresses |
| Conditions | Restrictions or requirements |

---

## 13. Funding Status

Do not treat planned funding as available money.

Use statuses such as:

- Planned
- Preparing
- Requested / Applied
- Approved / Agreed
- Received / Available
- Completed / Closed

The important distinction is:

**Expected ≠ Confirmed ≠ Available**

For example, a €12,000 grant may be approved but only €4,000 may have been received.

The model should therefore show:

- Total Award: €12,000
- Received: €4,000
- Confirmed Future: €8,000

---

## 14. Funding Schedules

How each kind of funding actually arrives in the six countries, and this section checked against it: Research 24.

**As built since 2026-12-11 (owner, 10:19 UTC+2: "so, you can built it, similarly to the payment plan"; Research 24 s8):** the schedule takes the Payment Plan's shapes and words (Design 2 s11, "The payment plan"), drawn by the same parts (`PlanParts.tsx`, `MilestoneRows`).

#### One-time
A single payment: its Expected month.

#### Instalments
Several payments: the number of instalments beside the type (1 to 99), then a numbered row each, its amount, its percent of the source's amount (one figure: typing either sets the other) and its month; the first and the last month are chosen, the ones between follow them evenly. A new number makes the rows again, equal. The Total stands under the percents, in the alarm colour while it is not 100%. A held-back last payment or a second phase is a row's own amount. (Was Periodic, with one amount for every period; a saved Periodic source opens as its Instalments, nothing lost.)

#### Milestones
Funding released when a defined condition or milestone is reached: two milestones to start, each its condition, then its amount, percent and month on the Instalments' columns; the Total under the percents. (Was Milestone-based.)

Other (removed 2026-12-11) counted as One-time: a saved Other source opens as One-time at its month, its words in its Conditions. Deposit & Balance is not offered: an advance and its balance are two Instalments (owner, 2026-12-11 10:11 UTC+2).

The system should calculate resulting availability over time.

---

## 15. Investment

For equity investment, capture only the information needed by the Business System:

- Investor (the card's name)
- Amount
- Date / Timing
- Status
- Ownership / Equity, if applicable
- Conditions
- Purpose

Do not build a full shareholder-management system here.

The Legal Entity (1. Identity System, page 2) remains the authoritative location for legal ownership information.

---

## 16. Loans

When the user selects **Loan**, progressively reveal:

- Lender (the card's name)
- Principal Amount
- Interest Rate
- Interest Type, where relevant
- Loan Start Date
- Repayment Start Date
- Repayment Frequency
- Term / Number of Payments
- Repayment Method, where necessary
- Conditions
- Purpose

The system should calculate the repayment schedule where sufficient information is available.

---

## 17. Loan Repayment Schedule

A loan should be modelled as:

**Loan Received**
↓
**Principal + Interest**
↓
**Repayment Schedule**
↓
**Future Financial Obligations**

Where possible, calculate:

- Payment amount
- Principal component
- Interest component
- Payment dates
- Remaining principal
- Total interest

Do not require the user to manually create every repayment.

---

## 18. Loan → Costs / Expenses

Loan principal and interest must be treated differently.

#### Principal

Repayment of borrowed money.

It is a financing cash outflow, not an operating cost of producing an Offering.

#### Interest

The cost of borrowing.

It should be available as a financial expense.

When automatic repayment integration is enabled, create or link the relevant future expense records automatically.

Example:

**Monthly repayment: €430**

- Principal: €380
- Interest: €50

The user should not have to manually enter 24 repayment expenses.

Use the relationship:

**Loan → Repayment → Expense**

---

## 19. Section 4 — Financial Position

### Purpose

Provide the user with the **big picture** required to make financial decisions.

It should answer:

- How much do we need?
- How much do we have?
- How much is confirmed?
- How much is still expected?
- When will money arrive?
- When will money leave?
- Do we have a Funding Gap?
- If not, how long can we continue?
- What major financial obligations are approaching?

This section should primarily be calculated rather than manually entered.

---

## 20. Financial Overview

Primary indicators:

#### Funding Need
Total identified financial requirement.

#### Available Now
Financial resources currently available.

#### Confirmed Future
Financial resources confirmed but not yet available.

#### Pending
Funding expected but not yet confirmed.

#### Funding Gap
Remaining amount required after considering available/confirmed financing.

#### Financial Runway
Estimated period for which available financial resources can support the organisation before they are exhausted.

---

## 21. Funding Gap

Calculate the remaining uncovered requirement while considering timing.

If the organisation requires €20,000 and has €15,000 of confirmed financing:

**Funding Gap = €5,000**

Display:

> **Additional financing required: €5,000**

The user should be able to trace the gap back to relevant funding needs and costs.

---

## 22. When There Is No Funding Gap

If identified financing covers the requirement:

Display:

> **Funding Requirement Covered**

Do not stop at:

> Funding Gap: €0

Instead calculate:

#### Financial Runway

Estimate how long the organisation can continue operating before its available financial resources are exhausted.

Consider:

- Available funds
- Timing of incoming funding
- Timing of outgoing costs
- Recurring operating costs
- Known financial obligations
- Loan repayments
- Other scheduled payments

---

## 23. Financial Timeline

Drawn in the Workbook's Financial Forecast since the round of 2026-11-20 18:35 UTC+2, under the Cash-Flow Forecast, as the Funding Timeline (Questions 20, section 14); shown once.

Provide a visual timeline of incoming and outgoing money.

Example:

```text
JAN        FEB        MAR        APR        MAY        JUN        JUL
│          │          │          │          │          │          │
▼          ▼          ▼          ▼          ▼          ▼          ▼
Grant      Costs      Costs      Grant      Costs      Costs      Loan
€4k        -€1k       -€1.5k     €4k        -€1.2k     -€1.2k     -€430
```

The timeline should reveal cash-pressure periods even when total funding is sufficient.

---

## 24. Funding Mix

Show where financial resources originate.

Example:

- Founder's Capital
- Grant
- Investment
- Loan
- Other

Allow the user to understand dependence on different sources.

Avoid turning this into an automatic recommendation engine.

---

## 25. Upcoming Obligations

Automatically surface significant future financial events, such as:

- Grant instalment expected
- Loan repayment begins
- Annual software renewal
- Insurance payment
- Large production payment
- Workspace payment
- Other significant scheduled costs

---

## 26. Decision Support

The Financial Position should provide useful financial signals, not just totals.

Examples:

#### Funding Gap
> Additional financing of €6,000 is required.

#### Funding Timing
> Available funds may fall below the identified operating requirement before the next scheduled funding payment.

#### Loan
> Loan repayments begin in July and create an estimated monthly obligation of €430.

#### Runway
> Based on current available funds and identified financial requirements, the organisation can operate for approximately 8 months before available funds are exhausted.

#### Funding Dependency
> A significant proportion of planned financing depends on funding that has not yet been received.

These are decision-support observations, not financial advice.

---

## 27. Important Financial Distinctions

Use `i` information controls to explain:

#### Cost
Money the organisation needs to spend.

#### Funding Need
Money the organisation needs to obtain to support its financial requirements.

#### Capital
Money contributed to the organisation, particularly by founders or investors.

#### Funding
Financial resources provided by another source to support the organisation.

#### Loan
Borrowed money that creates a repayment obligation.

#### Revenue
Money generated through the organisation's Offerings.

#### Funding Gap
The amount of identified financial requirement not covered by available/confirmed financing.

#### Financial Runway
The estimated period for which available financial resources can support the organisation under current assumptions.

Capital and funding are **not revenue** and should not be used to artificially improve operating performance or the core Break-Even calculation.

---

## 28. Page layout

Use the existing North Stardust visual language and progressive structure. The page is headed "3. Business System" and "3. Financials"; the four sections stand in the order of the logic (1. Costs, 2. Funding Need, 3. Capital & Funding, 4. Financial Position) as three Master Tiles of Financials' one chapter, Financial Foundation, after Revenue Streams: Costs, Capital & Funding and Financial Position, the Funding Need inside Financial Position, each tile with its "i". What each holds, as built, is the "As built" table at the top; the funds that stand under the Funding Need are section 30.3.

## 29. Scope Boundary

This page should **not** become a full accounting or financial-management system.

Keep the following outside this page unless a future Finance System requires them:

- Detailed bookkeeping
- Invoices
- Accounts receivable/payable management
- Bank reconciliation
- Tax accounting
- Full financial statements
- Payroll management
- Detailed cash accounting
- Investment portfolio management
- Full debt management
- Professional financial forecasting

The Financial Foundation should provide a **structured financial model for business planning and decision-making**.

### Final Outcome

The page should help the founder move from:

> "I think I need some money to start this."

to:

> "I know what the organisation costs, what needs to be financed, when the money is required, where the financing will come from, what obligations it creates, whether there is a funding gap, and how long the organisation can operate under the current financial assumptions."


---

## 30. Cost nature, funds and scheduling (as built)

### 30.1 Opening Date and Settings

- **Opening Date** is a field of the Identity System's Organisation tile (it moved from this page on 2026-10-24); Settings show it. **Plan Start is never typed**: it is the earlier of the Opening Date's month and the earliest cost, a costed card's or a legal expense's. Until the Opening Date is given, the funds block asks for it; with it, costs are split into what falls before and from the opening.
- **Settings** ([its specification](../07-settings/README.md#the-settings-screen)) are kept per organisation on `/settings` (the header's Menu, its Settings row), never on this page: the business stages' durations, channel fee table ([Settings](../07-settings/README.md#the-settings-screen)), royalty 10%, affiliate 15%, agent 10%, capitalisation limit (empty, it takes the country's low-value limit where the tax authority sets one: US $2,500, the IRS de minimis safe harbour; Canada $500, Class 12 small tools; New Zealand $1,000, low-value assets; the United Kingdom, Ireland and Australia set none, so it stays the founder's, with no limit every bought item an asset; `COUNTRY_CAPITALISATION_LIMITS`, 2026-12-20, Questions 19 s4.24), useful life by six asset groups, target reserve months (3), Startup Contingency rate (10%), Operational Contingency rate (4%). The income tax basis and rate are this page's, in its Plan Settings (Records 2, section 5.5.6); Settings screen shows the same Plan Settings and holds no rate of its own.

### 30.2 Cost nature (rules C1 to C16)

Each cost line has a nature, shown in its own column (header "Cost nature", with an i): **Startup**, **Pre-Operating**, **CapEx**, **OpEx**, **COGS** or **Inventory**. Before the opening the nature follows the rules (a dated cost before the opening is in the budget; an asset above the capitalisation limit, tested on one unit with its bundled services, is CapEx). From the opening on, the row has a dropdown to choose CapEx, OpEx or COGS, or "Set by the rules"; the months before the opening stay in the budget. The Amount column header carries the currency, "Amount (EUR)", and the rows hold the figures alone.

### 30.3 Funds (rules F1 to F6)

Under Funding Need, with an Opening Date:

- **Total Pre-operational Budget** = CapEx + Startup + Pre-Operating (the Costs dialog's Launch budget, its parts in its "i").
- **Startup Contingency Fund** = the Startup rate of that budget.
- **Cash to raise before the opening** = budget + Startup Contingency + opening inventory (kept outside the contingency base).
- **Operational Contingency Fund**: after the opening, the Operational rate of monthly OpEx is set aside until the fund equals the target reserve months of OpEx; the card shows OpEx a month, the target, and the months to reach it.
- The **Establishment** funding need is the cash to raise.

### 30.4 Calculated lines

Lines the page computes and the forecast uses, with no record behind them: employer on-costs, key-person or health cover (the headcount × the card's own price), channel fees, royalties and commissions, depreciation (cost plus services over useful life; COGS for Offering, OpEx for Infrastructure), amortisation (franchise fee), opening inventory released to COGS, an accumulated Start-up and Pre-Operating row, and income tax. The balance sheet gains Inventory, Intangible assets, Pre-launch costs to be written off and **Payments due under payment plans**.

**Channel fees (2026-11-15).** A "% of revenue" card is a rate of each Offering's own revenue, never shared out by its Offering shares; an expense a subchannel holds is charged on what each Offering's customers pay there (owner, 2026-11-17 09:09 UTC+2, option (a): "Fees follow where they pay"): the Offering's revenue shared equally among its Segment's Purchase-stage subchannels, none to Discover, a marketplace's sale paying its own fee only and the rest of the founder's own sales paying through the Segment's payment services (`offeringPayingRevenue`); a commission held by referral and affiliate subchannels only, on what the Customer Sources naming them bring (`offeringChannelRevenue`); the whole revenue where no subchannel holds it, or none of them serves the Offering (`revenueFractions`, as the Inventory). A card whose name takes the Legal Entity country's row of the Channel Fee Table is charged from that row; a payment service's card with no price is charged from its row too; a card is never charged twice. The table and its rows: [Settings](../07-settings/README.md#the-settings-screen).

### 30.5 Scheduling a per-project card

A Per project card with a Start date or a ticked payment plan is a dated payment: the cost (price x Qty) is counted in full in the month of the Start date; the cash leaves by the plan (Deposit & Balance, Instalments, Milestones). The difference is held as prepaid (paid ahead) or as a payment due (paid after). Payments dated before the plan start come off opening cash. A per-project card with neither remains a cost of each project sold. The cost row's When says "Paid in full, May 2027" or "N payments, A to B". A Per unit cost follows the units sold.

### 30.6 Dates, rates and floors

- **Dates place the cost.** A card's Start date puts a one-time cost in its month, starts a recurring one (monthly, quarterly, annually) in that month, and its End date stops it; a Per project card with a Start date or a plan is one dated payment.
- **A rate is shown as a rate**: a Percentage cost (a payment fee, a royalty, a commission) reads "4%" under "Amount" and "% of Rev" under Charged, never as money.
- **Rate and floor extras**: Customs duty and Other duties add a line of the goods' own kind (price times the rate); a person's Commission is a calculated line of the revenue it follows; a Minimum order makes a month's purchases at least that many units, the excess carried as stock.
- **The examples** (Lumen & Loom, Quillfield) are in the current structure: every card in its category and group, dated, linked to its Offerings, with their suppliers, activities, Opening Date and Settings.

### 30.7 Not built

The Repair Record (the use of the contingency fund against actuals), and the plan against actual; VAT as a pass-through and import VAT included, and the rates in Settings (Records 2, section 5.2 (K1), and Guide 2, section 10 (K2)).
