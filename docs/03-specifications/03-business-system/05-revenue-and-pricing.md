# Business System — Page 3, Financials: Revenue & Pricing

**Where it stands (Questions 20, section 11):** Section 4 of the saved answer, drawn on Page 3, Financials, before Section 5, so each section reads only the sections before it. Its answer moved once to Section 4 (`storageMigrations.swapFinancialPages`), every key inside it as it was; the dates of the move are in the log. Not built yet, the rest of phase 7a: RV1, O19, K15 as a record, the fee on a VAT-inclusive price, the Offering Economics card (Questions 20, sections 3, 4, 11 and 12). In the requirement below, "Page 5 — Financial Sustainability" is this section, Section 4, and "Page 4 — Financial Foundation" is Section 5, Costs, Funding & Position; both are drawn on Page 3, Financials.

**One page, Financials (as built since the round of 2026-11-20 18:35 UTC+2):** this section is drawn on one page with Section 5: the pages rail's "3. Financials" (`PageGroups.ts`), the title "3. Financials" and the plan's months. This editor draws the page's one chapter, Financial Foundation, its own Revenue Streams first (a stream with no price says "Not priced yet"); the chapter's tiles, and the records that left them for the Workbook's Financial Documents, are Questions 20, section 14. Sections 5.1 to 7 below keep the requirement as written; where they describe a block on the page, the block is now in those documents. The history of the page: Questions 20, sections 11 to 14, and the log.

Status: **specification**, written 2026-09-27. The requirement as written (sections 1 to 23) is preceded by "As built", which wins where they differ.

**The Offering's answers since 2026-12-22** (the plan "Offering cards: Physical, Digital and Service"): O1, O2, O3, O3b, O6, O10, O14, O18 and O24 are retired, and the readers here read their successors: one sale (O25) and how they buy it (O28, O28f) for the terms, Customers Buy, Charged and Per; how they pay (O30) for the Payment Timing; how they get it (O29 and its follow-ups) for the channels; Ready From on the Sales Forecast for every Offering in place of O2. Questions 16, "Retired codes", maps each old answer to the new one; a mention of a retired code below is the design as it stood when written.

> **3. Business System — Section 4 of 5, drawn on Page 3 of 3, Financials.**
> The first of the two Financial sections; **Section 5 — Costs, Funding & Position** follows it, in Financials' one chapter, Financial Foundation.

## Contents

- [As built](#as-built)
- [1. Page Purpose](#1-page-purpose)
- [2. Relationship with Financial Foundation](#2-relationship-with-financial-foundation)
- [3. Page Structure](#3-page-structure)
- [4. Section 1 — Revenue](#4-section-1--revenue)
- [4.1 Revenue Stream](#41-revenue-stream)
- [5. Revenue Development Over Time](#5-revenue-development-over-time)
- [6. Revenue Timing](#6-revenue-timing)
- [7. Revenue Summary](#7-revenue-summary)
- [8. Section 2 — Break Even](#8-section-2--break-even)
- [9. Break-Even Cost Inputs](#9-break-even-cost-inputs)
- [10. Break-Even Point](#10-break-even-point)
- [11. Break-Even Revenue](#11-break-even-revenue)
- [12. Multiple Offerings](#12-multiple-offerings)
- [13. Break-Even Time](#13-break-even-time)
- [14. Financial Exhaustion](#14-financial-exhaustion)
- [15. Sustainability Comparison](#15-sustainability-comparison)
- [16. Sustainability Buffer](#16-sustainability-buffer)
- [17. Revenue and Financial Runway Must Work Together](#17-revenue-and-financial-runway-must-work-together)
- [18. Early-Stage Organisations and Zero Revenue](#18-early-stage-organisations-and-zero-revenue)
- [19. Decision-Support Summary](#19-decision-support-summary)
- [20. Decision Signals](#20-decision-signals)
- [21. Important Financial Rules](#21-important-financial-rules)
- [22. Scope Boundaries](#22-scope-boundaries)
- [23. Final Concept](#23-final-concept)

## As built

Section 4 is a Structure of its own, `Financial Sustainability` (editor `FinancialSustainabilityEditor`). Its editor draws Financials' one chapter, Financial Foundation (its tiles: Questions 20, section 14), its own Revenue Streams first (5.1 Revenue below), then the tiles Section 5 hands it. What 5.2 Break Even below works out and the Revenue Summary of 5.1 are records of the Workbook's Financial Plan, and the Delivery Check of 5.1 is the Business Plan's Operations, Capacity (Questions 20, section 14). It shares its model, its month field, its time and its currency with Section 5 (`06-costs-funding-and-position.md`, "As built"). The revenue stream card is also described in Questions 2, 10.2.

| Section | How it is built |
|---|---|
| 5.1 Revenue | One stream card for each Offering, named by it. **How a stream is charged is one question**: Per sale, Per project, Monthly, Quarterly or Annually (the revenue model is derived from it: Sale, Project / Contract, Subscription / Retainer, Subscription / Licence); an earlier answer's one-time, usage-based or other is read as Per sale, and per contract as Per project. Revenue Unit (Per): Product, Project, Session, Participant, Hour, Day, Client, User, Order, Other, listed by how the stream is charged (Questions 20, 15.7); an earlier Subscription or Licence reads as Client. Volume is per month at the normal level (for a subscription, the number active). Development: steady from a start month, a gradual build-up, or month by month (each entry holds until the next). Payment timing moves cash, not revenue: on completion, split, or milestone, with a delay in months. **Customer Pays is the record of the Offering's O3b, "When do they pay?"** where it is answered (one option, read only, its "i" saying it follows the Offering; every reader takes it through `withDemand`); with O3b unanswered it is the stream's own choice. The variable cost per unit is read from Section 5's per-unit costs linked to the Offering and can be overridden ("Each Offering's Costs"). A note appears where the charging disagrees with how Customer Engagement says customers buy. **Can the Expected Sales Be Delivered?** compares the expected sales with the founders' delivery hours (Infrastructure & Capability, Delivery): a shortfall is reported, never corrected. **Revenue Summary**: the expected revenue a month, with each stream's share |
| 5.2 Break Even | Cost inputs read from Section 5 by behaviour (fixed, variable, semi-variable), and Section 5's calculated lines where Settings are given (`calculatedLines`): the channel fees, royalties and commissions charged month by month on the revenue (and taken from each sale's contribution as their share of the plan's revenue), the employer on-costs and key-person or health cover as fixed costs, and the income tax on a month's profit. The plan's first month is Section 5's (the earlier of the Opening Date's month and the earliest cost). The export reads the same, with Settings in its context. Fixed = the monthly equivalent of every recurring cost plus loan interest (principal and one-time costs excluded), with caveats where a semi-variable cost is unseparated. **Break-Even Point** for an Offering alone, and the organisation's on the expected mix scaled to cover the fixed costs. **Break-Even Time** month by month. Financial exhaustion from Section 5's timeline with the revenue and the variable costs laid over it (**Revenue-Adjusted Financial Position**). **Sustainability**: the status, the buffer, the summary table and the decision signals; the summary table keeps one row, the Break-Even Activity, since 2026-11-20, its other figures standing once in the tile's figure tiles (Questions 20, section 13). Zero revenue is valid. Two blocks go beyond the requirement: the **Stress Test** (the plan as it stands and four worse cases fixed for everyone: sales 20% lower, revenue 3 months later, costs 10% higher with the founders' pay aside, customers paying a month later, and all four together; the funding being sought counted as if it arrives as planned, its repayments included; it says whether the plan holds and, if not, how much more money would) and **What It Would Take** (the smallest single change that keeps the cash at zero or above in every month, each tried on its own; where the plan already holds, how far sales, the start of revenue or costs could go against it) |

## 1. Page Purpose

Create **Page 5 — Financial Sustainability** as the second of the two Financial pages of the Business System.

The page follows **Page 4 — Financial Foundation**, which establishes the organisation's costs, funding needs, capital and funding sources, and financial position.

Financial Sustainability answers a different question:

> **Can the organisation generate enough revenue, and generate it early enough, to sustain itself before its available financial resources are exhausted?**

The page should connect **Revenue** with **Break Even** and evaluate both against the organisation's financial timeline.

The page is intended primarily for organisations under development and organisations in their early years, from a single founder to small teams. It must work for organisations that have not launched yet, organisations beginning operations, and organisations that already have some early revenue.

### Design philosophy

**Simple by default, realistic when necessary.**

A one-person organisation should be able to complete the page with a small number of revenue assumptions and receive a useful result. More detailed controls should appear progressively when the organisation has multiple Offerings, staged revenue, project-based payments, or more complex cost structures.

Do not turn this page into accounting, bookkeeping, CRM, sales-management, or professional financial forecasting software.

---

## 2. Relationship with Financial Foundation

Page 5 must use information already established in Page 4 rather than asking the user to recreate it.

#### Page 4 — Financial Foundation

Answers:

> **What does the organisation need financially, how will it be funded, and how long can those resources support it?**

It establishes:

- Costs
- Funding Need
- Capital & Funding
- Financial Position
- Available and expected funds
- Funding timing
- Financial runway / exhaustion risk

#### Page 5 — Financial Sustainability

Answers:

> **Can revenue develop sufficiently and quickly enough for the organisation to become financially sustainable before its available resources are exhausted?**

It establishes:

- Revenue Streams
- Pricing and revenue model
- Expected revenue
- Revenue development over time
- Break-Even Point
- Break-Even Time
- Sustainability Buffer
- Sustainability status

Do not treat funding as revenue.

Grants, investments, founder capital, loans, and other funding sources remain financing sources. They may extend the organisation's financial capacity, but they must not artificially increase revenue or make the break-even calculation appear healthier.

---

## 3. Page Structure

Use two main sections:

1. **Revenue**
2. **Break Even**

The sections should be visually distinct but clearly connected.

Recommended flow:

**Offerings → Revenue Streams → Revenue Development → Break-Even Requirement → Break-Even Time → Financial Sustainability**

---

## 4. Section 1 — Revenue

### Purpose

Define how each existing Offering is expected to generate revenue and how that revenue is expected to develop over time.

The section should answer:

> **What generates revenue, how much does it generate, how is it priced, and when is the revenue expected to occur?**

Do not recreate Offerings here. Every revenue stream should reference an existing Offering.

---

### 4.1 Revenue Stream

Allow the user to add one or more Revenue Streams.

Each Revenue Stream should contain:

#### Offering
Select an existing Offering from the Foundation (Page 1).

#### Revenue Model
(As built it is derived from how the stream is charged, above.) Use a conservative predefined list:

- Product Sale
- Service Fee
- Subscription
- Licence
- Commission
- Usage-based
- Project / Contract
- Other

Do not create an unnecessarily long list. The purpose is to help the user identify the basic way money is generated.

#### Price
The amount charged for the relevant revenue unit.

#### Revenue Unit
Define what the price applies to, such as:

- Product
- Project
- Session
- Participant
- Client or User (a price paid again and again)
- Other

#### Frequency
Use a limited list:

- One-time
- Per sale
- Monthly
- Quarterly
- Annually
- Per project
- Per contract
- Usage-based
- Other

#### Expected Volume
The expected number of units within the selected period.

The system should calculate expected revenue from the defined price, volume, unit and frequency rather than requiring the user to manually calculate totals.

---

## 5. Revenue Development Over Time

Revenue must not be treated as a static mature-state number.

An organisation under development may initially have:

- no revenue
- a delayed first sale
- a gradual increase in customers
- irregular project revenue
- staged payments
- an expected operating level reached later

Therefore the page must account for **when revenue begins and how it develops**.

### Revenue Timeline

Allow the user to establish, at an appropriate level of simplicity:

- When revenue is expected to begin
- Initial expected volume
- Expected development toward normal operating volume
- Expected normal volume

For simple organisations, the system should allow a straightforward assumption such as:

> €2,000/month beginning in Month 3.

For organisations that need more detail, allow revenue to vary by period.

Example:

| Period | Expected Activity | Expected Revenue |
|---|---:|---:|
| Month 1 | 0 projects | €0 |
| Month 2 | 1 project | €800 |
| Month 3 | 2 projects | €1,600 |
| Month 4 | 3 projects | €2,400 |
| Month 5 | 4 projects | €3,200 |

The system should calculate the resulting revenue timeline automatically.

Do not require detailed monthly forecasting if the user does not need it. Use progressive disclosure.

---

## 6. Revenue Timing

Revenue generation and cash availability are not necessarily identical.

Where relevant, allow the user to define when payment is received.

For example:

- Full payment upfront
- Payment on completion
- Split payment
- Milestone payment
- Other

This is especially important for project-based organisations.

Example:

A €3,000 project may generate €3,000 of revenue but provide:

- €1,500 at project start
- €1,500 at completion

The system should not assume that the entire amount is immediately available when timing information is provided.

Keep this optional and progressive. Do not turn the section into an accounts-receivable system.

---

## 7. Revenue Summary

**As built (the round of 2026-11-20 18:35 UTC+2):** a record, no longer a page part: the Workbook's Financial Plan says it (Questions 20, section 14).

Provide a calculated summary of expected revenue.

Example:

| Revenue Stream | Price | Expected Volume | Expected Revenue |
|---|---:|---:|---:|
| Offering A | €800 / project | 3 / month | €2,400 |
| Offering B | €45 / sale | 15 / month | €675 |
| Offering C | €250 / session | 2 / month | €500 |
| **Total** | | | **€3,575 / month** |

Where multiple Offerings exist, show revenue by Offering and total expected revenue.

Optionally show each Offering's percentage of total expected revenue as a decision-support indicator.

Do not build a detailed analytics dashboard.

---

## 8. Section 2 — Break Even

### Purpose

Determine the level of revenue or activity required for the organisation's revenue to cover its costs.

The section should answer:

> **How much must the organisation sell or deliver before it covers its costs?**

And, critically:

> **When is it expected to reach that level?**

---

## 9. Break-Even Cost Inputs

Break-even calculations should use cost information from Page 4.

Do not ask the user to recreate the same costs.

Use the cost classification established in Financial Foundation:

- Fixed
- Variable
- Semi-variable

### Fixed Costs

Use costs identified as fixed.

These generally do not change with the level of sales or activity within the relevant period.

### Variable Costs

Use costs that vary with the level of activity.

For an Offering, determine the variable cost associated with one relevant revenue unit where possible.

### Semi-variable Costs

Where possible, encourage the user to separate semi-variable costs into fixed and variable components.

Do not force unnecessary complexity. If the cost cannot reasonably be separated, retain it as semi-variable and handle it conservatively in the calculation or flag that the break-even result is an estimate.

---

## 10. Break-Even Point

For a simple Offering, calculate:

**Break-Even Quantity = Fixed Costs ÷ (Price per Unit − Variable Cost per Unit)**

Where:

- **Fixed Costs (F)** = fixed costs for the selected period
- **Price per Unit (p)** = revenue received for one unit
- **Variable Cost per Unit (u)** = variable cost associated with one unit

The difference between price and variable cost is the **Contribution per Unit**.

Example:

- Fixed Costs = €2,000/month
- Price = €800/project
- Variable Cost = €100/project
- Contribution = €700/project
- Break-Even Quantity = approximately 2.86 projects

Therefore the organisation needs approximately **3 projects per month** to cover its costs.

The system should present the result in practical language rather than exposing the formula alone.

For example:

> **Break-even: approximately 3 projects per month**

---

## 11. Break-Even Revenue

Also calculate the revenue level required to cover costs.

For a simple model:

**Break-Even Revenue = Fixed Costs ÷ Contribution Margin**

The exact calculation should remain consistent with the selected period and revenue model.

All values used in a break-even calculation must refer to the same time period.

For example, do not compare annual fixed costs with monthly contribution without converting them to a common period.

Present both, where meaningful:

- Break-Even Revenue
- Break-Even Activity

Example:

> **Break-even revenue: €2,100/month**
>
> **Equivalent activity: approximately 3 projects/month**

---

## 12. Multiple Offerings

When an organisation has multiple Offerings, do not assume that each Offering independently represents the organisation's complete break-even position.

Provide two levels where appropriate:

#### Offering Break Even

Shows the contribution and break-even implications of an individual Offering.

#### Organisation Break Even

Shows the overall revenue/activity required for the organisation to cover its fixed costs.

When multiple Offerings contribute to the organisation's revenue, the overall result should consider the expected revenue mix rather than simply adding independent break-even quantities.

Keep the underlying calculation understandable and avoid building a complex financial modelling system.

---

## 13. Break-Even Time

This is a core requirement of the page.

A monthly break-even figure alone is not sufficient for an organisation under development.

The system must determine:

> **When is the organisation expected to reach break even?**

Use the Revenue Development timeline and the relevant costs to identify the first period in which expected revenue/activity is sufficient to cover the required costs.

Example:

| Month | Expected Revenue | Costs | Position |
|---|---:|---:|---|
| 1 | €0 | €2,000 | Below Break Even |
| 2 | €800 | €2,100 | Below Break Even |
| 3 | €1,600 | €2,200 | Below Break Even |
| 4 | €2,400 | €2,300 | Break Even |
| 5 | €3,200 | €2,400 | Above Break Even |

Result:

> **Expected Break-Even Time: Month 4**

The calculation must use the actual revenue and cost timing where such information has been provided.

---

## 14. Financial Exhaustion

The Page must use the financial position established in Page 4 to determine when the organisation's available financial resources are expected to be exhausted.

This should consider, where information exists:

- Available funds
- Confirmed future funding
- Funding timing
- Costs by period
- Expected revenue timing
- Loan repayments
- Other known financial obligations

The system should identify the point at which available financial resources would reach zero or become insufficient to continue operating under the current assumptions.

Call this:

**Financial Exhaustion Date / Period**

Do not confuse this with break even.

An organisation can:

- reach break even before financial exhaustion
- reach break even after financial exhaustion
- never reach break even under the current assumptions

---

## 15. Sustainability Comparison

The most important output of Page 5 is the comparison between:

#### Break-Even Time
When the organisation is expected to become self-sustaining from its operations.

#### Financial Exhaustion
When its available financial resources are expected to run out.

These two dates/periods must be compared.

### Scenario A — Sustainable Before Exhaustion

Example:

> Break Even: Month 5  
> Financial Exhaustion: Month 8

Result:

**Sustainable before financial exhaustion**

The organisation reaches break even approximately three months before its current financial resources are expected to be exhausted.

---

### Scenario B — Exhaustion Before Break Even

Example:

> Break Even: Month 8  
> Financial Exhaustion: Month 4

Result:

**Financial Risk**

The organisation is expected to exhaust its available financial resources before reaching break even.

This should indicate that additional funding, lower costs, earlier revenue, higher pricing, greater sales volume, or another change may be required.

Do not prescribe a single solution automatically.

---

### Scenario C — Already Sustainable

If expected revenue already covers the relevant costs:

> **Currently Above Break Even**

The system can still show the expected financial margin and the distance from exhaustion if applicable.

---

### Scenario D — Break Even Not Expected

If the current revenue assumptions never reach the break-even requirement within the defined planning period:

> **Break Even Not Reached**

The system should clearly state that the current assumptions do not show a path to break even within the selected period.

Do not claim that the organisation will fail. The result is based only on the current assumptions.

---

## 16. Sustainability Buffer

When break even occurs before financial exhaustion, calculate:

**Sustainability Buffer = Financial Exhaustion Period − Break-Even Period**

Example:

- Break Even: Month 5
- Financial Exhaustion: Month 8
- Sustainability Buffer: 3 months

Present this as a practical indicator:

> **3 months of financial buffer after expected break even**

This helps the founder understand how much time exists between becoming sustainable and exhausting current resources.

---

## 17. Revenue and Financial Runway Must Work Together

Page 4 may calculate a runway based on available funds and costs.

Page 5 should refine that picture by incorporating expected revenue.

Therefore distinguish between:

#### Gross / Funding Runway

How long the organisation can continue based on available funds and known outflows.

#### Revenue-Adjusted Financial Position

Drawn in the Workbook's Financial Forecast since the round of 2026-11-20 18:35 UTC+2, under the Cash-Flow Forecast, after the Funding Timeline (Questions 20, section 14); shown once.

How the financial position changes when expected revenue is received at the expected times.

The final sustainability assessment should use the revenue-adjusted position where sufficient information exists.

This is especially important when the organisation begins with low or zero revenue.

---

## 18. Early-Stage Organisations and Zero Revenue

The system must work correctly when:

**Expected Revenue = €0**

This is a valid situation for an organisation under development.

In that case:

- Break-Even Time cannot be reached from revenue
- Financial exhaustion can still be calculated
- Funding requirements remain visible
- The system can show how long the organisation can continue under its current financial position

Do not treat zero revenue as an invalid or incomplete model.

---

## 19. Decision-Support Summary

At the end of the page, provide a concise financial sustainability summary.

Example:

### Financial Sustainability

| Indicator | Result |
|---|---:|
| Expected Monthly Revenue | €3,575 |
| Break-Even Revenue | €3,200 |
| Break-Even Activity | 3 projects/month |
| Expected Break-Even | Month 5 |
| Financial Exhaustion | Month 8 |
| Sustainability Buffer | 3 months |

#### Status

**Sustainable before financial exhaustion**

> Based on the current assumptions, expected revenue is projected to reach break even in Month 5, approximately three months before available financial resources are expected to be exhausted.

---

## 20. Decision Signals

Use a small number of clear signals rather than a complex dashboard.

Potential signals:

- **Above Break Even**
- **Below Break Even**
- **Break Even Not Reached**
- **Sustainable Before Exhaustion**
- **Financial Risk**
- **Limited Sustainability Buffer**
- **Revenue Not Yet Established**
- **Funding Dependency**

These should be calculated from the information entered rather than manually selected by the user.

---

## 21. Important Financial Rules

The system must follow these rules:

1. **Funding is not Revenue.**
2. **Loans are not Revenue.**
3. **Founder capital is not Revenue.**
4. **Grants and investments are financing sources, not sales revenue.**
5. **Loan principal repayments are financing cash outflows, not operating costs.**
6. **Loan interest is a financial cost and should be treated separately from principal.**
7. **Break-even calculations must use consistent time periods.**
8. **Fixed and variable costs must remain distinguishable.**
9. **Revenue timing matters.**
10. **Funding timing matters.**
11. **Cost timing matters.**
12. **Revenue may initially be zero.**
13. **Break-Even Point and Break-Even Time are different measures.**
14. **Financial Exhaustion and Break-Even Time must be compared.**
15. **Calculated results should be presented as estimates based on the user's assumptions, not guarantees.**

---

## 22. Scope Boundaries

Do not turn Financial Sustainability into:

- bookkeeping
- accounting
- invoicing
- accounts receivable/payable
- bank reconciliation
- payroll management
- tax accounting
- detailed sales CRM
- detailed sales pipeline management
- investment portfolio management
- full debt management
- professional financial forecasting
- full financial statements

The page is a **decision-support model for founders and small organisations**, not an accounting or treasury system.

---

## 23. Final Concept

The two Financial pages should work as one connected model:

### Page 4 — Financial Foundation

**Costs → Funding Need → Capital & Funding → Financial Position**

Answers:

> **Can we establish and finance the organisation, and how long can our available resources support it?**

### Page 5 — Financial Sustainability

**Offerings → Revenue → Revenue Development → Break Even → Sustainability**

Answers:

> **Can the organisation generate enough revenue, soon enough, to become self-sustaining before its available resources are exhausted?**

The central relationship is:

**Financial Capacity ↔ Revenue Development ↔ Break Even**

The page should therefore not present break even as an isolated mathematical calculation. It should connect **how much revenue is required**, **how much revenue is expected**, **when that revenue is expected**, and **how long the organisation can financially survive**.

The final objective is to help a founder make a practical decision:

> **Under the current assumptions, can this organisation become financially sustainable before it runs out of money?**
