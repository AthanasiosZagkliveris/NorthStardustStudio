# 20. Financials & the Inventory: the tiles, the questions, the pricing inputs and each Offering's margin

Status: **specification**, written 2026-11-12. The page Financials: Revenue & Pricing (Section 4) and Costs, Funding & Position (Section 5) drawn as one chapter, **Financial Foundation** (`PageGroups.ts`, `oneChapter`, `joinedChapter.ts`), of three Master Tiles that ask, Revenue Streams, Cost of each Offering and Funding (section 14, the one owner of the chapter's tiles), with the Offering Economics card, the questions RV1 and FN1, the Inventory's changes IN1 to IN5 and the owner's decisions D12 to D15. Each section keeps its number, its title and its saved answer (section 11). Built in part: the page, its order and its tiles (sections 1, 2, 11 and 14); still to build, in phase 7a: the Offering Economics card (section 3), RV1 (section 4), O19 and K15 as a record (section 12), the fee on a VAT-inclusive price (section 11), FN1, the dialogs' nested sub tiles and the Cash Timeline as a Diagram tile, with IN1 to IN4; IN5 comes with phase 6 (Questions 1, section 10). The dates of each step are in the log.

**The Offering's answers since 2026-12-22** (the plan "Offering cards: Physical, Digital and Service"): O1, O2, O3, O3b, O6, O10, O14, O18 and O24 are retired, and the readers here read their successors: one sale (O25) and how they buy it (O28, O28f) for the terms, Customers Buy, Charged and Per; how they pay (O30) for the Payment Timing; how they get it (O29 and its follow-ups) for the channels; Ready From on the Sales Forecast for every Offering in place of O2. Questions 16, "Retired codes", maps each old answer to the new one; a mention of a retired code below is the design as it stood when written.

Related: Questions 1, section 11 (the form), the two Financials specifications (`03-specifications/03-business-system/05-revenue-and-pricing.md` and `06-costs-funding-and-position.md`), Records 2 (5.3, I7, I9, K1), `08-design/02-layout-rules.md` (section 12, the Inventory), Questions 17 (the Offering's four faces), Questions 21 (Strategy reads these figures).

**Contents**

- [1. Financial Foundation: the costs, the funding and the position](#1-financial-foundation-the-costs-the-funding-and-the-position)
- [2. Revenue and Break Even: the Master Tiles](#2-revenue-and-break-even-the-master-tiles)
- [3. The Offering Economics card (read-only)](#3-the-offering-economics-card-read-only)
- [4. Two questions](#4-two-questions)
- [5. The Review](#5-the-review)
- [6. The Inventory](#6-the-inventory)
- [7. Codes](#7-codes)
- [8. Decided](#8-decided)
- [9. Phrases for the Business Plan](#9-phrases-for-the-business-plan)
- [10. Sources](#10-sources)
- [11. The order of the Financial pages](#11-the-order-of-the-financial-pages)
- [12. Pricing inputs](#12-pricing-inputs)
  - [12.3 The Revenue card, 2026-11-20](#123-the-revenue-card-2026-11-20)
- [13. The Financials chapter: one proposal for the page (2026-11-20)](#13-the-financials-chapter-one-proposal-for-the-page-2026-11-20)
- [14. Inputs on the page, records in the Workbook (owner, 2026-11-20 18:35 UTC+2)](#14-inputs-on-the-page-records-in-the-workbook-owner-2026-11-20-1835-utc2)
- [15. Each Offering's sales, cost, price and margin (the round of 2026-11-21 00:56 UTC+2)](#15-each-offerings-sales-cost-price-and-margin-the-round-of-2026-11-21-0056-utc2)

## 1. Financial Foundation: the costs, the funding and the position

| Master Tile | Its face lists | Dialog: nested sub tiles | Cards |
|---|---|---|---|
| **Costs** | Launch budget, running costs a month (cash to break even moved to the Funding dialog's head, 2026-12-15, A1; no "cost of each sale" since 2026-12-14: with several Offerings it added their costs of one sale into a figure that is no sale's; each Offering's direct cost is on its own card, Design 2 s16, "Reading for everyone") | Launch: before the opening; Running costs: every month; Cost of each sale; One-time costs after the opening; Not counted yet (shown while it holds a line) | each sub tile opens **the Inventory's table** filtered to its heading (section 6); a line opens its card |
| **Funding Need** | Establishment, Operating, Offering with amounts | Establishment (Pre-operational Budget, Startup Contingency, Cash to raise), Operating (Operational Contingency Fund), Offering | read-only cards |
| **Capital & Funding** | the sources by status | Internal (Founder's Capital), External (Non-repayable, Equity, Debt), Other | one card per source (3 a row, "+ Add card"); a loan's card holds its schedule |
| **Financial Position** | the headline (the gap, or Covered with the runway) | six figure tiles, Funding Mix, Upcoming Obligations, Decision Signals; **Cash Timeline** as a Diagram tile | none |

**Costs by group** (owner, 2026-12-13 22:16 UTC+2: "maybe some data or a table with % of total costs"; 23:29 UTC+2: the costs grouped, as Brixx groups them, with a drill from a group to its lines, each line a % of the total; replaces the five-largest table of that evening): the Costs dialog shows, under its three totals, two tables of one shape, **Launch costs by group** (what is spent before the opening, opening stock apart; its Total is the Launch budget) and **Running costs by group** (a month; its Total is the Running costs a month). Columns Cost, Amount or A month, Share. A group is what the money is for, not where the cost was recorded (owner, 2026-12-14 10:17 UTC+2: "is the grouping the proper one according to your research?"): a launch cost by its nature, as the Launch budget counts it (Startup Expense, Pre-Operating Expense, CapEx; `COST_NATURE_LABELS`), and a running cost under the heading HMRC's self-employment return gives it (owner, 2026-12-15 07:31 UTC+2, "Where did you get the groups?"; `expenseNature`, by nature as IFRS for SMEs 5.11 allows; HMRC, SA103F Notes 2026, boxes 17 to 30): Goods and materials (17), Staff and subcontractors (19, subcontract labour included), Travel and vehicles (20), Premises, power and insurance (21), Repairs and maintenance (22), Phone, office and software (23, postage and software included), Advertising and marketing (24), Bank and payment charges (26), Professional fees (28), Other business expenses (30); loan interest (25) and depreciation (29) are the profit and loss's own lines. The heading follows where the card is filed (its group: a landlord under Property, Vehicles & Facilities is Premises, a payment gateway a bank charge, a technician repairs), then its name where the group cannot tell. The dialog and the documents name every group alike. Its "i" cites the HMRC notes. Groups stand largest first, folded; opened, a group lists its own costs, largest first, each with its share of the table's whole total; then Total at 100%. Each share as a common-size statement reads it (CIMA, 2005).

**Largest expenses** (owner, 2026-12-13 22:35 and 22:55 UTC+2: point out the highest expenses so the founder can look for cheaper alternatives): under Running costs by group, one line names the three largest running costs besides the founders' pay (pay is not bought from anyone), each with its amount a month; each name is a link that opens the card where the cost was recorded (its page, then the card floated: `focusCard`, Design 2 s10). Its "i" says their share of the running costs a month and to look for another supplier, plan or quantity there first.

**Moved to the Funding dialog's head (A1 of the Financials proposal, owner's yes 2026-12-15 10:03 UTC: a dialog carries the whole of its subject, a floated card one item, never both; what is missing and how it is covered is Funding's):** the two paragraphs below now describe the head of the Funding dialog, above the Founders' Capital, not the Costs dialog. The tile is named **Total Funding Need**, the name the Funding tile's face gives the same figure; its levers say to record the amount below. Its "i" names each need with its amount (Establishment, Operating, Offering); a funding source's card, under Linked Funding Need, ticks only which need it pays for, by name, without the amounts again (A2).

**A loan's repayment to the penny** (A7 of the Financials proposal, owner's yes 2026-12-15): a loan card's repayment, what it pays back, its total interest and its schedule's rows give pence, as the Survival Budget's Loan repayments does (£483.32 on both, it read £483 on the card): one figure, one form.

**Cash to break even** (owner, 2026-12-13 22:35 UTC+2: show the money an organisation needs to be sustainable, to survive until profit without extra money; 22:55 UTC+2: a short label, the detail in its "i"): a fourth figure tile beside the Costs dialog's three totals, the Total Funding Need (`financialPosition().need`, the same figure as the Funding tile's), with "Until <month>" under it, the month the cash stops falling (the end of the Operating need's span). Its "i" says what it is, names each need with its amount and when (Establishment, Operating, Offering), and that the money covering it is recorded on the Funding tile. Shown only when there is a need.

**Cash runs out** (owner, 2026-12-14 07:59 UTC+2: "what can I do for the last 2 warnings"): where the money recorded falls short of the cash to break even (`position.gap`), the tile takes the risk tone with "£X not covered yet" under it, and up to three notes follow the tiles, never blocking: the amount still to find (ask for at least it, recorded on the Funding tile; or, where the funding being sought would cover it, that it does once confirmed); the smallest single change that keeps the cash above zero, each lever on its own (`whatItWouldTake`: prices, sales, costs, the first sales earlier); the largest launch cost besides the founders' pay, only where it is at least a tenth of the amount not covered: spending less on it, or later, lowers the cash needed.

**Less risk while sales are unproven** (owner, 2026-12-14 07:40 UTC+2, "a connection between resources per product", point 4): two notes under the largest expenses, never blocking, no question asked. The largest asset bought outright (a launch cost of the CapEx nature): renting, leasing or paying per use until the sales are proven lowers the first payments and the fixed costs (OpenStax, *Entrepreneurship*, 12.3). The opening stock: how many months of the expected sales it lasts (`openingStockMonths`, from the stock bought before the opening reaching the cost of sales), or that it is not used up within the plan; buying it closer to when it is needed keeps the cash free (just-in-time).

**Pricing lines** (owner, 2026-12-13 22:16 UTC+2: "Start working on the costs and pricing"; 23:29 UTC+2: beside each price the full cost, the competitors' range and what an hour earns, all three always): in a Revenue Stream's This Offering's Economics, the Price tile carries three lines under its value, one under the other: (1) "Full cost £X", or "£Y below the full cost of £X" when the price is under it; (2) "Market £a to £b" from the competitors' prices, or "Market: no competitor prices yet"; (3) "Earns £h a delivery hour, running costs £r" (the contribution of one sale ÷ the founders' hours it takes, beside the shared rate), or "Earned an hour: no delivery hours yet". The tile turns to risk when the price is under the full cost or an hour earns less than the rate. Its "i" says what each line means. (The separate "Earned a delivery hour" tile of that evening is folded into line 3: one place for the figure.)

The page title is its name alone, "3. Financials", with no period after it (owner, 2026-12-11: "Remove the · Feb 2025 – Jan 2028"; the plan's dates stood there since 2026-11-18); the plan's period is shown and chosen in the Financial Foundation; VAT and the plan settings sit in the Cost of each Offering dialog's head. A page of one chapter stands at the left at half width, so its tiles are the size of every chapter's.

**As built (2026-11-20, section 11; superseded by section 14):** Financials is one chapter, Financial Foundation, of six Master Tiles. Section 5 hands it three of them, after Revenue Streams: Costs, Capital & Funding and Financial Position, the Funding Need inside Financial Position (owner, 2026-11-18 16:55). The title says "3. Financials" and the plan's months.

## 2. Revenue and Break Even: the Master Tiles

| Chapter | Master Tiles | Nested |
|---|---|---|
| **Revenue** | Revenue Streams (one card per Offering); Offering Economics (section 3); Delivery Check (per Offering); Revenue Summary | the stream card's Revenue Timeline as a Diagram tile |
| **Break Even** | Break-Even Point; Break-Even Time (Diagram tile); Sustainability (status, buffer, summary, signals); Stress Test (the four worse cases and What It Would Take) | none |

**As built (2026-11-20, section 11; superseded by section 14):** Section 4's editor draws Financials' one chapter, Financial Foundation, with three Master Tiles of its own: Revenue Streams first (its dialog holds the Delivery Check and the Revenue Summary; owner, 2026-11-18 10:38), then, after Section 5's three, Break-Even (the Point and the Time) and Sustainability (with the Stress Test; owner, 2026-11-18 16:55). The tiles keep their ids, so a note or a link saved on one still lands.

## 3. The Offering Economics card (read-only)

One floating card per Offering that joins its four faces. It owns nothing; every figure is a link to its owner.

- **Where:** a Master Tile of Financials' one chapter, Financial Foundation, beside Revenue Streams (section 2), one card tile per Offering; also reached from the Offering's card on Page 1 by a link "See its economics".
- **Bands, each shown once its figures exist:**
  1. **Demand:** expected sales a month, Customers Buy, Cancel / Month.
  2. **Delivery:** hours per unit or client, hours needed a month, the share of delivery capacity.
  3. **Price:** the price, how it is charged, the payment timing, RV1's basis.
  4. **Cost:** the variable cost per unit, the fixed costs linked to it a month.
  5. **Result:** margin per unit, contribution a month, its own break-even volume.
  With no price yet, the Price and Result bands read "Set a price on Revenue Streams to see the margin."
- **Signals:** "Expected sales need more delivery hours than the founders have"; "The price sits below the cost of each sale"; "Expected sales are above the Segment's market size band".
- **Needs:** the Inventory's Offering column and filter (section 6).

## 4. Two questions

The tax in a price needs no question: Financial Foundation's VAT basis (Excluding VAT, Including VAT, Not VAT registered) already covers every amount on both Financial pages.

### RV1 (Financials, Revenue Streams: a stream's card, the band under the Price)

- **Label:** How did you set this price?
- **Control:** one choice.
- **Asked when:** a price is entered.
- **Options**, each with its own "i" and its plan phrase:

  | id | Label | Its "i" | Plan phrase |
  |---|---|---|---|
  | `cost-plus` | My costs plus a margin | Your cost of each sale, on Financial Foundation, with a margin added. | its costs plus a margin |
  | `market` | The prices of similar offers | What customers pay today for something close to it. | the prices of similar offers |
  | `value` | What it is worth to my customers | The value of what it does for them. | its worth to customers |
  | `launch` | A launch price to win first customers | A lower opening price, raised once customers know you. | a launch price to win first customers |

- **"i":**
  - The method behind this price. It shows on your Offering's economics and in your Business Plan.
  - Based on: a source still to open (section 10). Nothing is cited until it is read.
- **Saved as:** `revenueStream.priceBasis`.
- **Read by:**
  - The Offering Economics card.
  - The Business Plan's Products and Services: "Priced on [plan phrase]."
  - The Review: "[Offering]: a launch price; plan when it rises". It shows once `launch` is chosen and the Development field holds no rise.
- The SWOT Weakness "[Offering] is priced below its cost of each sale" reads the price and the cost only, whatever RV1 says.

### FN1 (Financials, Capital & Funding dialog head)

- **Label:** How much of the business would you offer investors?
- **Control:** one choice.
- **Asked when:** the Legal Entity's form can have shareholders. It is hidden for a form matching `NO_REGISTRY_FORM` (sole trader, self-employed, freelance; `AnswerLegal.ts`). It shows while no form is entered.
- **Options:**
  - `none` – None
  - `minority` – Less than half
  - `majority` – Half or more
- **"i":**
  - Investors buy a share of the business. Loans, grants and your own capital leave it all with you.
  - Your answer orders the funding types when you add a card.
  - Based on: SBA, *Write your business plan* (Funding request).
- **Saved as:** `financialFoundation.equityLimit`.
- **Read by:**
  - The "+ Add card" order. With `none`, Non-repayable and Debt come first.
  - Strategy's "Apply for [source]" suggestions, in the same order.
  - The Review: "Equity cards give [n]% of the business, above your limit". It shows when the Equity cards' shares add up to more than the answer allows: above 0% for `none`, 50% or more for `minority`.
  - The Business Plan's Funding Request.

## 5. The Review

- "[Offering]: priced below its cost of each sale", whatever RV1 says.
- "[Offering]: a launch price; plan when it rises" (RV1, above).
- "Equity cards give [n]% of the business, above your limit" (FN1, above).

## 6. The Inventory

### 6.1 What it is

A page-wide help tile on Infrastructure & Capability (footer band; layout rules, section 12; the Infrastructure & Capability specification, section 8). It lists every Resource, Activity, Partner, Supplier, the Founders and the Legal Entity's expenses, as tiles or a table (Name, Type, Section, Category, Group, Cost, Frequency, Cost Nature, Behaviour, Status, Linked), with a funnel (Include, Sort, Belongs to, Status, Frequency, Linked, Costs, Columns), a legend for the four links and three text sizes. Cost Nature and Behaviour follow the Financial Foundation's rules (`InventoryClassification.ts`).

### 6.2 Decided

- **The funnel's blocks start folded** (Thanos, 2026-11-12 13:44). The code does this (`CapabilityOverview.tsx`); the layout rules, section 12, say "open by default" and were corrected on 2026-11-12 (PR #32).

### 6.3 Proposed

| # | Change | Why | With |
|---|---|---|---|
| IN1 | An **Offering** column (the Offerings with their shares) and an **Offering** block in the funnel | the Offering Economics card and the Metric "margin per unit" need each Offering's costs together; Records 2, I7 | phase 7 |
| IN2 | **Each currency's total** shown apart | a cost in another currency is listed and left out of every total; Records 2, I9 | phase 7 |
| IN3 | An optional column **"A month"** (the monthly equivalent Costs, Funding & Position already works out), off by default in Columns | a monthly, a yearly and a per-project cost compare at a glance | phase 7 |
| IN4 | **The Financial Costs tile opens this table** filtered to its heading | one register of costs, two ways in: one owner, one component | phase 7 |
| IN5 | The Linked column gains an **Objective** circle | once an Initiative links to an Activity (phase 6), the Inventory shows which work serves a Strategy Objective | phase 6 |

## 7. Codes

New prefixes **RV** (revenue) and **FN** (funding). RV1 and FN1 enter the register (Questions 6) when built (section 12). **RV2 is withdrawn** (2026-11-12, before registration): the tax in a price is answered once for both Financial pages by Financial Foundation's VAT basis (`VAT_BASES`, `src/framework/engine/financial/stored.ts`); never reused.

## 8. Decided

| # | Decision | Approved (owner, 2026-11-12 14:10) |
|---|---|---|
| D12 | Price questions | RV1 only, four options; RV2 withdrawn |
| D13 | FN1 | Three options, the Review check, hidden for sole traders |
| D14 | Inventory IN1 to IN4 | Yes; IN3 optional |
| D15 | Funnel blocks folded | Decided 13:44; Brief 1 fixes the documentation |

The decisions below are as built on 2026-11-17 and 2026-11-18; the chapter as it is now is section 14 (the Delivery Check, the Revenue Summary, the Uses and the Financial Position are records of the Workbook's Financial Documents, and Funding asks the Founders' Capital, External and Other).

- **Fees follow where they pay** (owner, 2026-11-17 09:09 UTC+2, option (a): "Fees follow where they pay"): the forecast's Channel fees line charges an Offering's revenue a fee only where its customers pay: it is shared equally among the Purchase-stage subchannels of its Segment that serve it (an Online Store, a marketplace, a Studio / Shop, a market, a stockist or wholesale account), and the Discover subchannels take none. A marketplace takes the money and its own fee only. The part paid on the founder's own subchannels that no fee of their own covers goes through the Segment's payment services (Direct Payment), equally; with no paying subchannel, the payment services share it all (`offeringPayingRevenue`). A commission -- a cost held by referral and affiliate subchannels only, a sales agent's or an affiliate's -- is still charged on the revenue of the Customer Sources that name it (`offeringChannelRevenue`). Revenue, volumes and revenue lines do not move; only the fee and commission lines do. The Inventory's Cost per Offering reads the same split, and its "i" says so. Lumen & Loom: Shopify Payments falls on the Online Store's half of the Homeware Collection's and the Weaving Workshops' revenue, SumUp's card fees on the market's half (no Customer Source named the Card, so they had fallen on the whole); its channel fees £185.55 to £107.02 a month, its break-even revenue £11,339 to £11,204. The rule in full: Questions 17, section 5.

- **Revenue in one card, its streams as tiles** (owner, 2026-11-18 10:38: "Revenue streams should be tiles. Place the Revenue Summary and Delivery Check in the same card as the Revenue Stream Tiles"): the Revenue chapter is one tile, Revenue Streams; its dialog holds a tile for each stream (the dialog's card list, three in a row: its price and how it is charged), then the Delivery Check and the Revenue Summary, each under its band. A stream's card floats from its tile, one side-label row a field, its groups the shared boxes of bands, as a Customer Engagement card (owner, same message: "fix the style of the dialogue and the floated cards to fit the other"): Price, Sales Volume, Begins and Payment, Orders & Delivery where the Offering has a cost per order, then Results with the Assumptions (`EngagementBox`). Its label column is as wide as its longest label and "i" (10.5 times the body size: owner, 2026-11-18 12:41, "Fix the layout of the Revenue Streams floating cards"), the rest to the answers, so a picker shows its whole option; "from Demand & Conversion" is read in full, on two lines where it needs them.
- **The funding sources as tiles** (owner, 2026-11-18 12:41: "At the Capital & Funding, make the Funding Sources into tiles"): in the Capital & Funding dialog each category -- Internal, External, Other -- lists its sources as tiles (the dialog's card list, three in a row: its type, amount and status), the Add tile after them; the Founders' Capital stays as its summary. A source's card floats from its tile in three boxes of the shared bands -- Source & Amount ("&" in headings, owner 2026-10-29/30, 2026-11-19 00:24), When It Arrives (a loan: Loan Terms), What It Is For --, each field under its label (the card's own rows: a funding type, a lender's name and a loan's terms are longer than a side column holds), its dropdowns as wide as their longest option.
- **Break Even in two tiles** (owner, 2026-11-18 16:55: "Do all 8", the review's proposals 1 and 2): **Break-Even** -- the Break-Even Point and the Break-Even Time, which read the same costs and margins; its face the break-even revenue and the expected month; its dialog each block under its band -- and **Sustainability** -- the Sustainability and the Stress Test, which both say when the money could run out; its face the status, the Financial Exhaustion, the Sustainability Buffer and the Worst shortfall, the Stress Test's hardest case (the "as planned" shortfall is the Sustainability's own, said once). Its tile ids are the first block's (`point`, `sustainability`); nothing saved names the tiles.
- **Funding Need inside Financial Position** (owner, 2026-11-18 16:55, proposal 4): Financial Foundation has three tiles -- Costs, Capital & Funding, Financial Position --; Financial Position's dialog opens on its headline and figures, then the Funding Need's blocks under their band (Establishment, Operating, Offering, the cash to raise before the opening, the Operational Contingency Fund, the total). Its face adds the Total Funding Need. `FINANCIAL_FOUNDATION_SECTIONS` and its empty checks lose the Funding Need (it asked nothing: calculated from the costs); the Business Plan and the exports keep their own Funding Need heading.
- **Revenue Streams, one tile** (owner, 2026-11-18 16:55, proposal 5): Revenue & Pricing's part of Financials is one tile, Revenue Streams, the first of the one chapter's six Master Tiles (section 11); phase 7a's Offering Economics card (section 3) joins it as a tile beside it. All six are master tiles (the owner's rule: master tiles never change their size or layout).
- **The Delivery Check, its verdict** (owner, 2026-11-18 16:55, proposal 3): in the Revenue Streams dialog the Delivery Check says whether the expected sales fit the founders' capacity, its busiest month, and who delivers outside it, with a link to Capacity & Delivery on Infrastructure & Capability, where the founders' table is (one owner: Questions 19, section 4).
- **The Revenue Summary without its Price** (owner, 2026-11-18 16:55, proposal 6): Revenue Stream, Expected Volume, Expected Revenue, Share; each stream's tile says its price.
- **The Cost of each Offering tile says the share of revenue** (owner, 2026-11-18 16:55, proposal 7): each cost counted with revenue named with its share ("Shopify Payments 2%", "SumUp in-person card fees 1.69%"; one alone, "Share of revenue 2%"); never added up, as each is paid on its own part of the revenue. The Costs total says the same: "£2,589 + 2% (Shopify Payments) · 1.69% (SumUp in-person card fees)".
- **Founders' Capital as a tile** (owner, 2026-11-18 16:55, proposal 8): in Capital & Funding's Internal category the founders' capital is the first tile, as the sources beside it (its total and each founder's); its card floats as theirs do, read only -- each founder's capital and the total under one band --, with the way to the Legal Entity's Founders & Ownership, where it is answered.
- **The tiles next to each other** (owner, 2026-11-18 10:38: "The chapter tiles should be next to each other"): Financials' six tiles stand together in one frame, the one chapter Financial Foundation (2026-11-20, section 11).
- **The financial cards reviewed** (owner, 2026-11-18 10:38): both pages' titles show the plan's period as the pages work it out, from the Opening Date and the earliest dated cost (Revenue & Pricing had shown a start saved before); the Sustainability tile says the status, when the money runs out and the buffer; the Stress Test tile says the plan as planned and in the hardest case; Costs says the cost of each sale and, on its own line, how many costs are a share of revenue ("% of Rev" retired from the words: "2% of revenue", "2 shares of revenue").

## 9. Phrases for the Business Plan

**The documents print what the app holds** (owner, 2026-12-13: "Values, and texts should be the same"; the documents are an output, built by the app's code from the answers, with no AI and no internet). A name the founder typed (a Segment, Profile, Offering, Competitor or funding source) is printed exactly as typed, never with its capitals changed. A figure reads the same in every document and on the page that holds it: where a figure adds something to a typed one, the typed one stays in view ("£184 (£180 + £4 delivery)": the price with its share of the delivery charge, `priceShown`). One thing has one label across the app (a Competitor's channels, K5, are named as the channel categories). An option's words may start with a small letter inside a sentence, as written English does. The app may hold answers the documents do not print. Check: `documentsAsTyped.test.ts`, on both examples. **Each figure says what it counts**: the cash-runs-out line counts the funding available or confirmed, and the Stress Test names the funding it counts; the contingency fund's months to its target are a number within the plan, or what it holds by the plan's end (`monthsToTargetText`); "Cash to Raise Before the Opening" counts what is paid before the opening, and a line under it says what the Establishment need adds (the one-time costs paid at or after the opening, the need then running "By" the opening month). The Financial Plan's parts are not numbered inside its numbered title, and the Appendix shows the logo, the icon and each brand image once. **A part with nothing to say is left out**, as real plans do: a heading the answers cannot fill ("Not covered by the Foundation answers.") is dropped from every document (`withoutGaps`), and the Review still lists each one so the founder can fill it; a document part with no blocks is left out and the parts are numbered after. Risks names the SWOT's Internal Weaknesses and External Threats themselves, then the Financial Signals. **Expected Sales is a table**: each Offering's sales a month at the normal level, its price (as `priceShown`) and its revenue a month, the figures of Sustainability and Each Offering's Economics; under it, **Where the Sales Come From**, a table a row each customer source that brings sales: the Offering, the source, its sales a month and what it is based on (the founder's note, else the working), the Offering's own assumptions listed under it (Start Up Loans' template: each key promotional activity with its expected results; owner, 2026-12-14, the documents compared with real published plans). **The Executive Summary opens with the problem**: each Segment's challenges as typed on its Profiles (one Segment: one line; several: one line each, by name), then who the business is and what it offers. **The Funding Request's Use of Funds gives each need its share** of the funding need, and a **Milestones** table follows: the opening (the Establishment need paid), the break even and, where the funding sought still leaves a shortfall, the lowest cash, each from the plan's own months. **The PDF opens with a contents list** (`documentContentsHtml`): under the cover lines of a document of three sections or more, every numbered section as a link to its heading, then a new page; the Workbook's preview has none (its tabs lead to each part). **Marketing and Sales names the channels by kind**: a row a channel category, its channels named in it and the stages they serve together (`channelKinds`); each channel in full, with the Offerings it carries, is in the Appendix's "Channels in Full" (`channelsInFull`). **The Business Model Canvas keeps a few short items a block** (Strategyzer: a crystal-clear canvas; owner, 2026-12-14, compared with real published canvases: UT Tyler's "the partners you can't do business without"): the channels by kind, one line a kind, its first three and how many more ("Social Media: Instagram, Pinterest, TikTok and 3 more"), a payment channel left out (how a sale is taken, not how customers are reached); the partners by kind (Professionals, Providers), only those whose work goes into an Offering, with the Offering in brackets, and the workspace's landlord: not a payment service (a cost of each sale) nor an adviser such as the accountant (both in the plan's Operations); Key Activities' marketing line names its first three channel kinds and how many more; Key Resources' Physical is the workspace and the equipment, the Offerings' own first, its first five and how many more (not materials, utilities, furniture, licences, insurance or certificates), and its systems the Offerings' own software first; the costs by main group: the fixed and one-time totals, the founders' pay as one line, the two largest other running costs, and each sale's own costs in one line. **What Start Up Loans' template asks** (owner, 2026-12-14, the documents compared with real published plans): Operations lists each **Insurance** with its cost and how often; each Objective's When ends with its **term**, from the plan's first month to the month it is due by (the first 12 months short term, the next 12 medium term, then long term); Risks ends with a **Back-up Plan** in words (`whatItWouldTake`, the funding sought counted): where the plan holds, how much lower the sales, how much later the first sales or how much higher the costs can be; where it does not, the shortfall and each single change that keeps the cash above zero. A figure below zero reads "£X below zero", never "-£X"; the competitors' Growing reads in words ("Slightly growing"). **Each Segment's answers under a short name** (owner, 2026-12-14: compare the documents with real published plans; Start Up Loans' template asks "Demographic details: age, gender, income"): the Business Plan's "What we know of them" gives each answer under its question's short name ("Age", "Household income", "Market trend"; `segmentDocumentLines`), never the app's question, and a rating as words from its "i" ("Above the median", "More women than men", "Growing fast"), never "4 of 5"; the per-System export keeps the questions. **The Business Plan's Financial Documents part opens with the key figures** (`financialSummaryBlocks`): the funding need, what is available or confirmed, the gap, the amount sought, the expected revenue and the fixed costs a month, and the break even, each as the Funding Request and the Financial Plan state it, then the line naming where each is set out in full.

| Answer | Option → phrase |
|---|---|
| RV1 (plan) | cost-plus → its costs plus a margin; market → the prices of similar offers; value → its worth to customers; launch → a launch price to win first customers |
| FN1 (Funding Request) | none → "The founders keep the whole business; the funding comes from their own capital, loans and grants."; minority → "The founders would offer investors less than half of the business."; majority → "The founders would offer investors half or more of the business." |

## 10. Sources

- U.S. Small Business Administration (no date) *Write your business plan*. Available at: https://www.sba.gov/business-guide/plan-your-business/write-your-business-plan (Accessed: 12 November 2026). Opened in part (FN1: the funding request says whether debt or equity).
- A source on pricing methods for RV1 is still to find and open; RV1's "i" cites nothing until then.

## 11. The order of the Financial pages

Recorded 2026-11-12 (owner, 15:37; Questions 1, section 10, phase 7). The Financial sections stand in this order: **Revenue & Pricing first, then Costs, Funding & Position**, so each reads only what stands before it: the Funding Need reads its revenue from Revenue & Pricing.

| Page | Holds | Reads |
|---|---|---|
| **4. Revenue & Pricing** | the Revenue Streams with the price and RV1; the Offering Economics card (section 3); the pricing questions' ranges (section 12) | pages 1 to 3: value and competitors, Expected Sales, the cost of each sale (`offeringCosts`) |
| **5. Costs, Funding & Position** | Costs (section 1), Funding Need (net of revenue), Capital & Funding with FN1, Financial Position; **Break-even and the Stress Test beside Financial Position** | pages 1 to 4 |

- **Tile order, 2026-12-13** (owner, 22:16 UTC+2: "Start working on the costs and pricing"; documents plan part 3): in the one Financials chapter, **Costs (then named Cost of each Offering) comes first, then Revenue Streams, then Funding**, so a price is set knowing what one sale costs. This replaces the order above (Revenue first) for the tiles only; the pricing lines (section 1) read the full cost on the Revenue Stream card.
- The saved keys stay as they are, as with the Purpose chapter (Questions 9): only where the sections stand changes.
- The Offering Economics card stands on the Revenue & Pricing page.
- Break-even stands beside Financial Position: it needs the margin per unit (Revenue & Pricing) and the fixed costs (Costs, Funding & Position).
- Status: built 2026-11-17 (owner, 2026-11-17 07:36: "Rearrange the financial parts (Financial Foundation and Sustainability) according to the documents"), layout only: the pages' order and their chapters; Funding Need reads the revenue of the page before it.
- **One page, Financials** (built 2026-11-19; the owner's approved plan of 2026-11-18, step 1): the two sections are one page of the pages rail, "3. Financials" (`PageGroups.ts`, as Identity's Definition & Purpose), drawn as one chapter (the next point). The sections keep their numbers, titles and saved answers, and the order of reading above: no data moved, no migration; `swapFinancialPages` and `retireLegacyBusinessPages` are as they were. A note, a link or a Glossary place on either section opens Financials; the title keeps the plan's months (section 1). Break-Even reads both sections.
- **One chapter** (built 2026-11-20; owner, 02:11 UTC+2: "The financials should be in a single page. Maybe they should all be under only one chapter."): rule | was | now: each part reads only what stands before it | Revenue & Break Even (Revenue Streams, Break-Even, Sustainability) before Financial Foundation (Costs, Capital & Funding, Financial Position), so Break-Even and Sustainability read the chapter after them | one chapter, Financial Foundation (this document's own name for it, section 1; the page's title, Financials, is not repeated): Revenue Streams, Costs, Capital & Funding, Financial Position, Break-Even, Sustainability. Ids, saved keys and dialogs unchanged. **Three Master Tiles that ask** (section 14, the one owner of the chapter's tiles): Costs, Revenue Streams and Funding (Costs first since 2026-12-13), each reading only what stands before it, the records in the Workbook's Financial Documents; the merged tiles keep their ids and anchors, so a note or a link lands in them.
- **Waiting for Revenue & Pricing, the fee on a VAT-inclusive price** (owner, 2026-11-17 07:16: "Yes to all"; a calculation, named without a code: the code C1 is the founder's skill area, Questions 2, section 9.3): the channel fees on a price that includes VAT (the fee is taken of the whole price the customer pays, VAT included), read where the price is set.
- **Waiting for Revenue & Pricing** (owner, 2026-11-17; the open decisions and gaps, Group 4d): O14's job there (Questions 16): Packages / tiers, a price row per tier on the Offering's revenue stream; Add-ons / extras, an add-on stream beside it (Made to order already skips DV9, the batch's set-up, Questions 19). Seasons are not read (Questions 18, C10, removed 2026-12-17): every month counts the same.

## 12. Pricing inputs

Status: **proposal**, written 2026-11-12; the wording is for the owner's approval. A price reflects three things: its cost, its customer and its competition (MIT OpenCourseWare 15.818 *Pricing*; Penn State Extension, *Choosing a pricing method*).

### 12.1 What the app holds today

| The three Cs | What the app has | Where |
|---|---|---|
| **Cost** | the cost of each sale and each Offering's monthly costs, by its shares | `offeringCosts` (`src/framework/engine/financial/offeringCosts.ts`), from the Infrastructure & Capability cards and the Legal Entity's expenses; available before Costs, Funding & Position is opened |
| **Customer** | how price-sensitive customers are: *Lower price* rated (B1), "It costs too much" (E2), "The price or their budget" (E3), *Save time / money* (E1); the household income (Box 1, 8, `income`); the organisation's size (Box 3, 2, `size`); who holds the budget (Box 4, 9, `authorise`); how they decide (Box 4, 6, `path`); how they pay (Box 4, 8, `pay`); the Offering's terms and timing (O3, O3b) | Segment and Profile (page 1), Offering (page 1) |
| **Competition** | a rating on Affordability where a Profile chose *Lower price* (K8); the opening "Offer lower prices" (K10); the Differentiation *Cost-driven* or *Status & Premium* (K14) | Competitor card (page 1) |

The app knows how much price matters and how customers pay; it holds no amount: no competitor's price and no price customers expect.

### 12.2 Two proposed questions

#### K15 (Competitor card, Questions 14)

- **Built (owner, 2026-11-18 03:08 UTC+2: "Build K15 and P7 now"):** on the Competitor card (Questions 14, K15); the price's "i" on Revenue & Pricing says the Segment's competitors' range, last (P7); nothing is written into the price. O19 stays proposed. From and To stand in one row, each half of it (owner, 2026-11-18 12:41).

- **Placed (owner, 2026-11-17 07:16: "Yes to all"):** asked on the Competitor card, since it describes the competitor; the Revenue & Pricing section shows it beside the price as a record.

- **Label:** What do they charge for a similar offer?
- **Control:** an amount range (From, To) in the organisation's currency, and Per (owner, 2026-12-15, superseding round 3's "no per line"; Questions 14, K15); no "Not known yet" tick (owner, 2026-12-09, round 3). Beside a stream's price only ranges per the same unit count.
- **"i":**
  - The price range customers see today. It helps you place your own price.
  - Based on: MIT OpenCourseWare 15.818 *Pricing*; Penn State Extension, *Choosing a pricing method*.
- **Judged on the competitor's own facts** (the start-up rule): never compared with the founder's own price.

#### O19 (Revenue & Pricing, beside the price; Questions 16)

- **Placed (owner, 2026-11-17 07:16: "Yes to all"):** asked in the Revenue & Pricing section beside the price, no longer on the Offering card; its code O19 is kept.

- **Label:** What would your customers expect to pay?
- **Control:** an amount range (From, To) in the organisation's currency (no "Not known yet" tick: owner, 2026-12-09, round 3, no not-sure options).
- **"i":**
  - Your best estimate of what customers would pay for it. Asking a few of them gives the surest answer.
  - Based on: MIT OpenCourseWare 15.810, lecture 10, *Principles of Pricing* (Hauser, 2015); Penn State Extension, *Product pricing: what do I charge?*.

**RV1** stays as specified (section 4), asked in the Revenue & Pricing section beside the price (owner, 2026-11-17 07:16: "Yes to all").

**Read by:** the Offering Economics card (the price against both ranges); the Business Plan's Products and Services; the Review: "[Offering]: price above what customers expect", shown only when the price and O19's range both exist.

**Codes:** K15 and O19 are the next free codes of their cards (K11 to K13 are retired, never reused; Questions 6). They enter the register when built.

**Sources** (each read in excerpt; opened in full before an "i" cites it): MIT OpenCourseWare 15.818 *Pricing* (Spring 2010), lecture 1; MIT OpenCourseWare 15.810 *Marketing Management*, lecture 10, *Principles of Pricing* (Hauser, Fall 2015); Penn State Extension, *Product pricing: what do I charge?* and *Choosing a pricing method*.

### 12.3 The Revenue card, 2026-11-20

Built (owner, 2026-11-20 12:49 UTC+2: "proceed to changes"): rule | was | now.

| Rule | Was | Now |
|---|---|---|
| The start-up rule: the competitors' range is shown, never compared with the price (section 12.2) | Last in the Price's "i" | A line under the price: "Your competitors charge about [From] to [To] for a similar offer."; out of the "i", one owner |
| A card's lists fold alike (layout rules section 6, `FoldList`) | Volume from Each Month always open | Folded under Sales Volume with its count; open while it holds no month |
| Affirmative voice; a note that names a fix offers it | "... customers buy this Offering every month, but it is charged once here ..." | "On Customer Engagement, customers buy this Offering every month. Charged monthly, its active clients count as clients each month." and the link "Charge it monthly" (or per sale), which sets Charged |

### 12.4 The suggested price range (2026-12-14)

Asked (owner, 2026-12-14 07:21 to 07:34 UTC+2): "find a way to shape the price: it can never be lower than its costs; combine ... competitors' price and SWOT analysis, to position the price according competitors ... more than 1 offerings (same type), how to connect them with their direct competitors; how the price should be in order to be sustainable"; "is it possible to define it automatically, by filtering existed information? ... Without adding any extra question"; "combine information from expected sales, to adjust the price too"; "recommend some changes too. For example if it is required more working hours to cover the demand". Rule | was | now: the competitors' range is never compared with the price (12.2, 2026-11-18) | the range positions the price (this section; the latest decision).

In each Revenue Stream's This Offering's Economics, beside the Price tile (`priceRange.ts`, `offeringCompetitors` and `marketPosition` in `CompetitorQuestions.ts`); nothing is written into the price:

- **The Offering's own competitors, found automatically** (no new question): of its Segment's competitors that ask K15, those that meet at least one of its needs (K16; while none of the Segment ticks K16, every one); a direct competitor also of the same kind (K1 against the Offering's category; no K1, kept). An indirect competitor or a substitute sells another kind for the same need by definition, so its Type is never checked (2026-12-24, the plan "Competitor card: what they offer"; until then one of another Type was dropped); the like-for-like Per keeps its range comparable. Where the Segment has other Offerings of the same kind, each competitor goes to the one it is closest to: a direct competitor of the same kind (K17 against O31 or O34), closer still of the same which (K18 against O32); then the most needs shared, then the most of the Offering's strengths (O4) it is rated on (K8); a tie keeps it with each. The line under the price ("Competitors meeting the same needs charge about ...") reads the same competitors.
- **Suggested price**: never under the floor, the full cost of one sale, nor under the **sustainable price**, the break-even price at the expected sales (Sales Forecast): its direct cost + (its own running costs + its share of the shared running costs, by the delivery hours its expected sales take, else by its revenue) ÷ its sales a month, so every shared cost is carried, hours left over too (AgMRC). Then the market's lower, middle or upper third: lower where O4 ticks a lower price; upper where it is strong on a criterion its competitors rate weak (an average under 3 of 5, K10's "weak (1 or 2)"), the criteria named in its "i"; else the middle (McKinsey, the customer value map: on the value line "you get what you pay for"). Founders' hours fully booked by the expected sales move it up a third. Its lines: the position, and "Sustainable at N a month: £X". With no market: "From £X".
- **Sales needed**: the sales a month at this price that carry the same share ÷ what one sale gives towards it (Mississippi State University Extension), with "Expects N" under it; above the expected sales, the risk tone.
- **What to change**, at most three notes under the tiles, never blocking: the founders' delivery hours full, the Offerings by what one delivery hour of each earns, the most first ("give the hours to the first, and add hours as its sales are confirmed"; `rankedByEarnedAnHour`, CIMA BA2 limiting factor analysis; owner, 2026-12-14 07:40 UTC+2, point 3); delivery hours short of what the expected sales need ("add hours, someone paid by the hour, or raise the price"); sales needed above expected (the sustainable price, or the largest costs on Costs); a sustainable price above what the competitors charge (lower the largest costs, sell more, or set it apart).
- **The other price factors the answers hold** (owner, 07:34 UTC+2: "Check, if there are other extra factors that could influence the offering's price"; OpenStax, the five Cs of pricing; LibreTexts, factors that affect pricing decisions): a Segment whose household income is low or lower-middle (1 or 2) keeps the range out of the market's upper third (the customers' ability to pay); said in the suggested price's "i", never counted: a charge made again and again (O3: subscription, retainer, rent, licence) is compared with competitors' prices for the same period; an Offering not on sale yet (O2: idea, being built, trial) has an introductory price that must still reach the sustainable price; growing competitors (K4 4 or 5); the economy rated a threat to them (K9 1 or 2); prices kept without VAT (Financial Foundation's VAT basis) against consumer prices that usually include it. Channel fees are already in the direct cost; alternatives (substitutes) already count in the market.
- Not counted (they cannot be worked out offline without guessing): price elasticity (it needs real sales at several prices or a customer survey), economic conditions (no live data offline), law (by country, the founder's own check).

### 12.5 A price never under its full cost (2026-12-15)

Asked (owner, 2026-12-15 11:02 UTC+2): "I have said price cannot be lower that its cost, it should change automatically." Superseding 12.4's "nothing is written into the price" for the floor alone:

- **Typed under it:** a Price, or a price option, left under its floor -- the full cost of one sale (Cost of each Offering, 15.2) less the delivery charge the price counts -- is raised to it, to the penny above, when the cell is left (`raisedPrice` in `priceRange.ts`). The Price's "i" says the floor and that it is raised.
- **A cost rises over it:** when a cost moves the full cost over a price already typed (a hire, a dearer material), the price rises to it by itself, while the Revenue page is open. Only where the running costs are shared by delivery hours: shared by revenue, the full cost moves with the price itself, so there it is raised only when typed.
- With price options, each option is raised to the floor and the Price stays their average.
- The suggested range above the floor (12.4) is still a guide: nothing above the floor is written.
- Checks: `priceRange.test.ts` (raisedPrice), `FundsBlock.test.tsx` (Lumen's Homeware at £180 rises by itself; the Trade Collection's £90 stands).
- Lumen's prices were raised to stand over their full cost with the apprentice paid: Homeware Collection £225 (was £180), Trade Collection £90 (was £68).
- **The floor covers its own fees (P5 of the merged time & cost plan, 2026-12-16):** a fee taken as a share of the price grows with the price, so the floor is (the full cost less the fees at today's price) / (1 - the fees' share of the price), the share break even counts on each sale (`floorOf` in `priceRange.ts`). Without it, a price raised from £100 to a £152.16 floor with a 2% fee was £1.04 short.
- **The floor says when it is incomplete (P4):** where a cost of this Offering, or a shared running cost, is not counted yet (no price, another currency, a detail missing: the Costs tile's "Not counted yet"), the first of the notes under This Offering's Economics says "The full cost leaves out N costs not counted yet: give each a price in the Costs tile."
- Lumen's Trade Collection rose from £115 to £132 once its two trade fairs were counted (15.2, dated project costs).

## 13. The Financials chapter: one proposal for the page (2026-11-20)

The chapter as it is now is section 14, which took Cash Flow and Break-Even & Sustainability to the Workbook and left three Master Tiles; this section keeps the proposal and its sources as built that morning.

Asked by the owner (2026-11-19 21:44 UTC+2: review the financial master cards for a logical sequence; 2026-11-20 02:13: "Did you review the existing financial tiles, and their content? Did you do also an online research?"; 02:14: "Do not make a proposal for each tile, but for all the financial page/chapter."). Read field by field in the code and on the Lumen & Loom and Quillfield examples, and against four sources (below). **Built 2026-11-20** (owner, 12:49 UTC+2: "proceed to changes"): steps 1, 3, 4 and 5, and decisions (a), (b), (c) and (e); step 2 and decision (d) the same day, in their own change; the Master Tiles stand four and one, the shape this section names first, and three and two stays the alternative for the owner. Built before them: the one chapter and its order (section 11, "One chapter"), the Sustainability Buffer said in words, the Launch budget line only where there is one.

**Why.** A founder who has not sold anything yet needs four answers from this page, in this order: what the business could earn, what it costs to start and to run, how the money in covers the money out month by month, and when it pays for itself and how long the money lasts. The four sources run the same way: revenue, then costs, then break-even and funding, then a cash table (BU); revenue, start-up costs, variable, fixed, labour and owner pay, then financing, with a 3 to 6 months' cover of expenses (UW-Madison SBDC); a bottom-up budget padded by 10 to 20% and 18 to 24 months of runway (NYU); a 12-month cash flow forecast with the owner's minimum pay and loan repayments as expenses, and a personal survival budget (Start Up Loans). Today's page holds almost all of these, but spread across six tiles that repeat each other, with two standard parts missing and the month-by-month cash table only in the exported documents.

**The proposed chapter: five steps, each reading only what stands before it.**

1. **Revenue** (Revenue Streams; built 2026-11-20: "Not priced yet" on the face). One card per Offering: what it is charged per, the price, the expected sales and their build-up, when it begins and when the customer pays; the Delivery Check and the Revenue Summary as now. *Auto-filled*: the charge and the unit from the Offering's terms and form (O3, O1), when the customer pays from O3t (asked once: the stream shows it, never asks it again), the sales from Sales Forecast, the hours from Capacity & Delivery. *For a founder with no price yet*: the card opens on the competitors' price range (K15) and the customers' expected range (O19) as the starting point, says "Not priced yet" on the face, and the rest of the chapter still shows the costs and the funding (each step says what it waits for).
2. **Costs** (Costs; the owner's minimum pay built 2026-11-20). Unchanged in what it reads (Legal Entity expenses, Founders, Workspace, Resources, Partners and Suppliers, the Offerings' resources, the calculated lines); its face says the Launch budget, the Running costs a month and the Cost of each sale. *Add*: **the owner's minimum pay** as a line of its own where no founder salary is set (Start Up Loans: the owner's minimum pay is an expense; SBDC: owner pay by legal form), read from a **personal survival budget** (below).
3. **Funding** (Capital & Funding and Financial Position, MERGED into one tile, `financial-funding`; built 2026-11-20: its dialog reads Sources, Uses, then Financial Position). The money in (the founders' capital, read from Founders & Ownership, then each source) and what it is for, side by side: **Sources & Uses** (SBDC's exhibit; BU's amount required, use of funds and type of funds), which takes over the separate Funding Need band and the Linked Funding Need ticks. *Drop*: "Founder's Capital" as a type a founder can add (it is read from Founders & Ownership: one owner per fact). *Pad*: the contingency on the launch budget stays (Settings), and its range is said with NYU's 10 to 20%. The face: Funding Gap or Covered, and the Runway.
4. **Cash Flow** (NEW, from what is computed today; built 2026-11-20 in the shared `ForecastTable`). The first 12 months, month by month: money in (revenue, funding received), money out (costs, the owner's pay, loan repayments), net, and the closing balance (Start Up Loans' forecast; BU's cash table; SBDC's 3-year horizon on the documents). It takes over the two cash charts (Financial Position's Funding Timeline and Break-Even's Revenue-Adjusted Financial Position, one chart) and the Operating need's first-year table. The forecast already computes it for the documents (`FinancialForecast.ts`); the page shows it.
5. **Break-Even & Sustainability** (Break-Even and Sustainability, MERGED into one tile, `sustainability-break-even-point`; built 2026-11-20). When it pays for itself (BU: fixed costs / (price - variable cost)) and how long the money lasts: the break-even revenue, the Expected Break Even, the Financial Exhaustion and the Buffer said in words, the Stress Test and What It Would Take. *Drop*: the five figures said twice in the Sustainability dialog (its table repeats its own tiles), and the third runway in Break-Even's "i" (the Runway is Funding's, one figure). *Read the 3 to 6 months of cover* (SBDC) as the Buffer's goal.

**The personal survival budget** (NEW; Start Up Loans; built 2026-11-20; **superseded 2026-12-14 by the Survival Budget tile, s18**: the founder's card no longer asks it, and the owner's minimum pay reads the tile). A short card on the Founders & Ownership founder (not on this page: it is the founder's, not the business's): the household's money in a month and its costs, giving the minimum the founder must take from the business. It feeds step 2's owner's minimum pay and step 5's question, "can the founder live until break-even?". Asked only where the founder takes no salary from the business. **As built:** a band of the founder's card in the Founders & Ownership dialog, **Personal Survival Budget**, two optional amounts a month side by side, *Household income* (what the household has without the business: a partner's pay, benefits, savings drawn) and *Household costs* (rent or mortgage, bills, food, travel, debts), then one line in the band: "You need about £X a month from the business." (the costs less the income, never below nothing). Saved on the Legal Entity's founder, beside the capital the founder puts in (`householdIncome`, `householdCosts`: one owner, the founder's own money; a founder saved before has neither). Asked only where Infrastructure & Capability sets that founder no salary; a founder given a salary keeps what was typed, unasked and uncounted. **The owner's minimum pay** is then a cost line of its own in Costs, "Owner's minimum pay: [name]", in Founders, a month from the founder's start, Operating and Fixed, with no employer's on-costs (drawings, not a salary; `owner-pay-` + the founder's id), so the running costs, the Cash Flow, the break-even and the runway all carry it, and step 5's question is answered by the Expected Break Even and the Financial Exhaustion read with it.

**From six tiles to five** (built 2026-11-20): Revenue, Costs, Funding, Cash Flow, Break-Even & Sustainability. The Master Tiles keep their size: five in the two groups of the chapter, four and one, the order left to right; three and two stays the alternative for the owner.

**What stays as it is**: every saved answer and id (a merged tile holds the two tiles' ids, so a note or a link still lands); the documents' forecast; Settings rates.

**Decided** (owner, 2026-11-20 12:49 UTC+2: "proceed to changes"; (a) to (e) built): (a) the five steps and their order; (b) merging Capital & Funding with Financial Position, and Break-Even with Sustainability; (c) adding the Cash Flow tile; (d) the personal survival budget and the owner's minimum pay; (e) "Not priced yet" with the price ranges as the start.

**Sources** (each read in full on 2026-11-20):
- Rana K. Gupta, *Building a Financial Plan: The Numbers* (slides), Boston University, 2020: the income statement, fixed costs, break-even "Fixed costs / (Price per unit - Variable cost per unit)", the cash table, then milestones, amount required, use of funds, type of funds.
- UW-Madison Small Business Development Center (Wisconsin School of Business), *Beginner's Guide to Financial Projections Workbook*, 2023: revenue, start-up costs, variable and fixed costs, labour and owner pay; working capital "3-6 months of expense coverage"; the Sources and Uses of Funds exhibit.
- Frank Rimalovski, *The Runway Equation: How Much to Raise and When to Spend It*, NYU Entrepreneurship, 22 Nov 2025: a bottom-up budget padded by 10 to 20%, 18 to 24 months of runway, founders' survival pay, revenue as the best non-dilutive capital.
- Start Up Loans (the UK government-backed programme, British Business Bank): the business plan, the cash flow forecast template (12 months; money in minus money out; the owner's minimum salary and loan repayments as expenses) and the personal survival budget template (read 2026-11-20 by the cloud session; startuploans.co.uk refuses automated reading from this computer).

## 14. Inputs on the page, records in the Workbook (owner, 2026-11-20 18:35 UTC+2)

Asked: "At the Financial Page, Funding, remove the Internal section, and optimise the remaining section." "Check if any information/section is already covered (Cash Flow VS Financial Forecast, etc.)." "The app should have tiles/sections that require inputs or answers (radio, multiple, drop down etc). Any doc that are just records (especially when it is a final output), should be placed in the Business Documents, in the Workbook."

**Read, tile by tile** (what each asks, and where the Workbook already says it):

| Tile | Asks for | Records it shows | Already in the Workbook |
|---|---|---|---|
| Revenue Streams | each stream's price, charge, volume build-up, begins, payment | the Delivery Check, the Revenue Summary | Business Plan, Financial Plan, "1. Revenue" (the streams table, the expected revenue) and "Capacity" |
| Costs | each cost's classification (group, behaviour, frequency where Other), own costs | the launch budget, running costs and cost of each sale | Business Plan Appendix "Costs"; Financial Forecast |
| Funding | each source (type, amount, status, schedule) | Uses (the Funding Need), Financial Position | Business Plan "Funding Request": need, available, gap, Use of Funds, Sources of Funds |
| Cash Flow | nothing | the twelve months, the Funding Timeline, the Revenue-Adjusted Financial Position | Financial Forecast: the Cash-Flow Forecast (the same table); the two charts are not there yet |
| Break-Even & Sustainability | nothing | point, time, exhaustion, buffer, Stress Test | Business Plan "2. Break Even" (all but the Stress Test) |

This section is the one owner of the Financials chapter's tiles: every other document names them in a line and links here.

**The page after this change** (rule | was | now: a page asks; the documents record | five Master Tiles, two of them records only | three, each asking):

1. **Revenue Streams**: the stream cards. Its Delivery Check and Revenue Summary leave the dialog: the Business Plan says both.
2. **Costs** (named Cost of each Offering from section 15.2 to 2026-12-13; owner, 2026-12-13 23:29 UTC+2): the totals and costs on top, then the Offerings' costs under their own section band, **Cost of each Offering** (`DialogSectionBand`, the Themes' pattern): the running-cost rate and a tile for each Offering sold.
3. **Funding**: the sources only. **Internal is removed**: the founders' own money is the Founders' Capital, read from Founders & Ownership (one owner per fact). **Its "i"** (owner, 2026-12-28 21:51 UTC+2, "Improve the i") says what the capital does: the founders' own money, in hand from the plan's first month and spent on the costs like any other money, none set aside (`founderCapitalSources`); the owners' share, with no repayments, no interest and never revenue; it pays towards the Total Funding Need and lengthens the runway, and the break even stays where the sales and costs set it (Specification 3.6, section 25); reinvested revenue is the forecast's own (the cash the business keeps), never a source to add; existing organisational funds are an Other source. A source saved under Internal is read under Other, its type and figures kept (nothing is lost). The sections then: Founders' Capital (read only), External, Other. Uses and Financial Position leave the dialog: the Business Plan's Funding Request says them.

**To the Workbook**: Cash Flow (the Financial Forecast holds the table, the Loan Repayments under it where a loan is recorded (owner, 2026-11-27); its two charts, the Funding Timeline and the Revenue-Adjusted Financial Position, stand under the Cash-Flow Forecast, each once) and Break-Even & Sustainability (the Business Plan's "2. Break Even"; the Stress Test table is added there, its four cases and their shortfalls).

The chapter keeps its name and frame, Financial Foundation, its three Master Tiles (Costs, Revenue Streams, Funding) in the 2 x 2, the fourth place empty (layout rules section 23, "three leave its fourth place empty"). No saved answer changes: the records hold no input. As built: a link or note made to the Uses or the Financial Position lands on the Funding tile (their anchors kept on it); the Glossary's places for the break even, the contribution margin, the cash runway and the funding gap open the Workbook's Financial Documents at the tab that says them; a note made to the Cash Flow or Break-Even tile opens the Financials page.

**Bracketed details** (round of 18:35, item 9) on the three tiles that stay go into their "i".

**The Workbook's two kinds of document** (owner, 2026-11-20 20:46 UTC+2: "At the Workbook separate the Business and the Financial Documents. Make the Financial Documents with tabs just like the Business Documents."). Rule | was | now: each record has one place | one section, Business Documents, with the Business Plan, the Business Model Canvas and the Financial Forecast, the plan repeating the Funding Request, the Financial Plan and the Projections | two sections of the Workbook's rail, one under the other, each the same panel, title, "i", text sizes, Export and tabs (`BusinessDocumentsView`):

| Section | Tabs |
|---|---|
| Business Documents | Business Plan, Business Model Canvas, One-Page Summary (s26) |
| Financial Documents | Financial Forecast (its tables, then the Loan Repayments, the Funding Timeline and the Revenue-Adjusted Financial Position under the Cash-Flow Forecast), Funding Request (the need, what is available, the gap, Use of Funds, the Cash to Raise Before the Opening and the Operational Contingency Fund, Sources of Funds; then the Financial Projections), Financial Plan (the costs, the revenue, the break even with its Stress Test, each Offering's economics, the costs in full; the capacity is the Business Plan's, in its Operations) |

The Business Plan keeps every part that is not a figure of money and, where its financial parts stood, one section, **Financial Documents**, that names where they are (one owner per fact): the Funding Request, the Financial Plan and the Financial Forecast of the Workbook. Its Executive Summary still says the plan's figures in a sentence (the funding sought, the expected revenue, the break even). Each Financial Document exports on its own, as Markdown and PDF (the Forecast also as CSV). A link, note or search result made to a moved record lands on its tab.

**The Business Plan's export carries the Financial Documents as its appendix** (owner, 2026-11-20 20:47 UTC+2, his decision: "the appendix"). On screen the plan names where they are; its Markdown and PDF end, after its own Appendix, with "Financial Appendix A: Funding Request" and "Financial Appendix B: Financial Plan" (and the Financial Forecast, where the Workbook exports it), written by the Financial Documents' own code, no second copy (`businessPlanForExport`, `plan.ts`). A document whose parts carry their own headings gives one appendix section a part ("Financial Appendix A: Funding Request, Financial Projections"), so every heading keeps its level. One switch turns it off (`PLAN_EXPORT_WITH_FINANCIAL_APPENDIX`): the plan then exports alone and each Financial Document on its own.

**What left the Funding tile is said in the Funding Request** (rule | was | now: nothing a record showed is lost | the Uses card showed the cash to raise before the opening and the Operational Contingency Fund | the Funding Request's "Cash to Raise Before the Opening" (the budget's three parts, the Total Pre-operational Budget, the Startup Contingency Fund, the opening inventory, the total) and "Operational Contingency Fund" (the target, the running costs a month, what is set aside each month, what is held at the opening, the months to reach the target), from the same engine (`contingencyFunds`), once there is an Opening Date). Their three inputs -- the two rates and the target months -- are Settings' and stay there. The Financial Plan's Funding Need keeps its Loan repayments column while a loan is recorded. While there is no Opening Date, the Costs tile says where it is given ("Give the Opening Date, on the Organization tile (Identity System), ..."), the words the Funding tile used.

## 15. Each Offering's sales, cost, price and margin (the round of 2026-11-21 00:56 UTC+2)

Asked (owner, 2026-11-21 00:56 UTC+2): "Review the Revenue Streams and Funding sections; which parts could be covered by existing answers from previous parts." "There is a wide price range in competitors' offerings, without filtering them … That way we could narrow down the price range." "I do not want the cost to present the same information with the inventory. It would have been better to define the costs of each offering." "Having a better idea of the competitors offering's price, and the app user's offering's costs we could calculate better the revenue of each offering." Decided (owner, 23:44 UTC+2): "2. Do an online research and find the best answer." "3. I think they should be compared according the profile's needs and answers." "4. and 5." built as proposed; "6. a. Demand & Conversion to Expected Sales (do also online research …)" — the research found **Sales Forecast** the established term, and the owner chose it (23:49); "b. stay as it is: Capacity does not mean only hours but also skills and expenses."

### 15.1 One owner for each figure

| Figure | Owner (asked once) | Read, never asked again, by |
|---|---|---|
| An Offering's normal monthly sales and the months to reach them | **Sales Forecast** (Customer Engagement; formerly "Demand & Conversion"): potential customers × reached × converted × buying, built up month by month | the Revenue Stream (shown), the Capacity & Delivery cards, the forecast |
| When its sales begin | the **Revenue Stream**'s Begins, a record: the Opening Date's month for an Offering on sale now, else its Ready From on Sales Forecast (O2) | Sales Forecast's build-up starts there |
| Its price and how it is charged | the **Revenue Stream** (its charge and unit start from the Offering's O3 and O1) | the market price range beside it (information only) |
| How many sales the founders' hours allow | **Capacity & Delivery** (the founders' delivery hours ÷ the hours one sale takes) | a warning beside the Sales Forecast and the stream where the sales need more hours: never a second figure for the sales |
| A loan: amount, month received, term, rate, repayment holiday | **Funding**, one source a loan | the cash flow: in the month received; repayments from the month after, or after the holiday (interest only during it) |
| The founders' capital: amount | **Founders & Ownership** (the capital switch on) | Funding (read only), the cash flow: in the plan's first month (in hand when the plan starts) |
| The founders' pay and hours | **Infrastructure & Capability** (the Founders) | the costs, the cash flow, the running-cost rate below |

Rule | was | now: a figure is asked once | the stream asked its own monthly volume, its First Month and its Months to Normal beside Sales Forecast's (C2; the stream's volume, when Sales Forecast answered, was an unread second copy) | the stream shows Sales Forecast's figures with a link to where they are changed; where Sales Forecast has no answer for an Offering, the stream keeps asking them (an Offering sold without a forecast still counts). Saved answers stay valid: a stream's saved volume, First Month and Months to Normal are kept and read only where Sales Forecast is silent.

**An ongoing Offering's build-up** (owner, 2026-12-28, his go on the corrections of "Check Sales Forecast and Capacity & Delivery"): its clients add up as each month's joining less the share cancelling, active = last month's × (1 − cancelling) + joining, so the stream reaches normal × (1 − (1 − cancelling)^months): fast at first, slowly at the end, never a straight line (`streamVolumes`, the stream's `leaving`, set by `withDemand`, never stored). Months to Normal still names the month it passes nine tenths. With 0.5 clients joining a month and 10% cancelling: 2.34 clients in month 6, where the straight line gave 1.57. Source: Fader and Hardie (2007), the shifted-geometric retention model.

**Repeat purchases build up over the first year** (same go): a one-off Offering's repeat customers (Questions 18, section 3, R1) are each month's new regulars buying through their first year, so the first month has none and the full level comes in month 13; until then the stream adds a twelfth of the repeat share each month (`streamVolumes`, the stream's `repeatShare`, set by `withDemand`, never stored). Lumen's Handwoven Throws (a quarter of buyers buy again within a year): about 3.78 of the 18.88 a month are repeat purchases, none in April 2025, all from April 2026.

Sources: SBA (2017; n.d.), driver-based forecasts built from reach and conversion; Aulet (2013) and Disciplined Entrepreneurship (n.d.), bottom-up market sizing; SCORE (2020) and University of Wisconsin SBDC (n.d.), the projections templates; Start Up Loans (n.d.-a; n.d.-b) and GOV.UK (n.d.), the 12-month cash-flow forecast and the loan repayments.

### 15.2 The cost of each Offering

The **Costs** tile became **Cost of each Offering** (since 2026-12-14 the tile is **Costs** again, the Offerings' part under its own section band of that name: section 14) (rule | was | now: one owner for a list | the Costs dialog listed every cost card, the Inventory's lines again (C5), with its filters | the three totals (Launch budget, Running costs a month, Cost of each sale) and the Total Pre-operational Budget stay on top, then **Running costs shared** (the rate, with its working in the "i"), a card for each Offering sold, and the costs not counted yet; every cost in full is the Inventory's and the Workbook's Financial Plan's, "Costs in Full"). Nothing on the tile takes an answer: its Opening Date is a note pointing to the Organisation tile; the ledger's filters were a view only, saved nowhere. Its face: each Offering sold, its full cost of one (none sold yet: the running costs a month). Each card: the Offering's name, then its figures as the totals are drawn (`FigureTiles`): Price, Direct cost, Contribution, Full cost (its running share under it, the working in its "i"), Margin; a contribution or margin below nothing in the risk tone (`offeringEconomics`, `FinancialFoundationEditor.tsx`). (A table of seven columns ran past the dialog's edge at 1920: the cards wrap at any width.)

**Each Offering is a tile** of the dialog (owner, 2026-11-22 18:58 UTC+2: "For the Offerings Costs make a tile for each offering with its cost"): its number and name, its full cost of one sale, its price and its margin, as Revenue Streams' tiles are; pressed, its card floats over the dialog with the figures below (`offeringCostCard`, the master tile's `cardFor`).

**What one sale costs, and only that (A5 and A6 of the Financials proposal, owner's yes 2026-12-15 10:03 UTC: a dialog carries the whole, a floated card one item, each figure in its subject's place):** an Offering's tile gives its full cost only; its floated card is one sum in words, "One sale costs": Its own costs, Add its share of the running costs, and the result, Full cost of one sale (`SumSteps`; since 2026-12-29 "Its variable costs" and "Add its share of the fixed costs", below). The share's "i" links to **Running costs shared** in the same dialog (A6). The price and what is left of it are the Revenue Stream's: its tile adds "Margin 30%", and This Offering's Economics adds **Left from one sale** (or Lost on each sale, in the risk tone), its share of the price under it. This supersedes the tile's price and margin above and the card's price-first sum of 2026-12-14.

Each Offering's card (time-driven activity-based costing with the founders' delivery hours as the one driver: Kaplan and Anderson, 2004; HBS Working Knowledge, 2004; Garrett, n.d.):

```
Direct cost of one          = its own costs per sale (materials, per-order and per-project costs, the fees of the channels it sells through) — as the break even counts them
Running costs to share      = the running costs a month, less the costs that serve this Offering alone
Rate (per delivery hour)    = running costs to share ÷ the founders' delivery hours available a month
Running cost of one         = the hours one sale takes (Capacity & Delivery) × the rate
                              + its own running costs a month ÷ its sales a month (Sales Forecast)
Full cost of one            = direct cost of one + running cost of one
Contribution of one         = price − direct cost of one
Margin                      = (price − full cost of one) ÷ price
```

- The denominator is the hours **available**, not the hours sold: each Offering carries only the time it takes; hours left over are capacity still free, said as such (Kaplan and Anderson, 2004).
- A cost that serves one Offering alone (its equipment, its own tool) is charged to it, never shared (Garrett, n.d.).
- An Offering with no hours per sale yet takes its share by its revenue, and its card says so in its "i".
- **Equipment wear (P2 of the merged time & cost plan, 2026-12-16; IAS 2 paras 12-13):** the depreciation and amortisation the forecast works out (each asset's cost over its useful life or amortisation period, Settings' lives where the card gives none) join the running costs a month, as "Equipment wear (depreciation & amortisation)"; an asset linked to Offerings is their own running cost, in the card's shares, the rest shared by hours. Before, the wear of the tools one sale uses never reached its full cost (Lumen's looms and kit: £136 a month).
- **Dated project costs of the Offerings (P1 of the merged time & cost plan, 2026-12-16):** a Per project card with a Start date or a payment plan, linked to Offerings (trade fairs, market pitches, meetups), is paid in the cash flow on its dates, and break even and the cost of each Offering count its total, price x Qty, as a year's projects: over 12 months, from the plan's first month, a cost of the Offerings it is linked to in the card's shares (`isOfferingProjectCost` in `costs.ts`, `lineMonthly` in `natures.ts`). Break even names it "Dated project costs, a year's by the month". One linked to no Offering (a lawyer, a web designer for the launch) stays a one-off launch cost. Before, both counted £0 a month, so a fair never reached a price (Lumen's two fairs, £3,000, and 24 market pitches, £1,440: £370 a month).
- **When a supplier is paid (S1, owner's go 2026-12-28 13:24 UTC+2, the delivery and supplier terms proposal):** an Offering Producers & Wholesalers or Contractors & Advisers card's **Paid** (On delivery, On order, 7, 14, 21 or 30 days after delivery; `PAID_TERMS`, `paidDays`) moves only its cash: the cost stays in the month it falls, the cash flow pays it that many days later, split by 30-day months, and the balance sheet holds what is still owed as Payments due to suppliers. On order pays the card's Weeks to deliver ahead, a Prepaid expense meanwhile. Example: £600 of wool a month paid 30 days after delivery: nothing paid in month 1, £600 owed at each month end. Before, every bought cost was paid in the month it fell.
- **A supplier's delivery charge, and when stock orders are paid (S2, owner's pick 2026-12-29 00:26 UTC+2, the delivery and supplier terms proposal):** a Producers & Wholesalers card's **Delivery charge** and **Free over** extras are read on the orders the stock line places with it (`supplierDeliveries`): one charge for its orders placed in a month, none where together they reach Free over, a cost of sales in the month they are delivered. A stock card's supplier is its own, or the one a second status (Partners & Suppliers) names. The stock line's orders are booked when placed and paid when delivered, the supplier's Weeks to deliver later, or as its Paid terms say from the delivery (On order: when placed). Example: yarn ordered in May with 4 Weeks to deliver, paid 30 days after delivery: booked in May, delivered in June, paid in July, owed meanwhile.
- **The card reads as a sum in words** (owner, 2026-12-14: "They are in a mess, optimise them"; `SumSteps`, Interface 9 s5, Design 2 s16): the price (its typed figure and its delivery charge named), "Take away its own costs" (the direct cost), "Take away its share of the running costs", then the one result, "Left from one sale" or "Lost on each sale", and one sentence: its share of the price, or, when a sale loses money, what it still gives towards the running costs. The five tiles it had (Price, Direct cost, Contribution, Full cost, Margin) said the sum in pieces for the reader to add, and the Revenue Stream said them again; the Revenue Stream now keeps its pricing (price, suggested price, sales needed) and no cost figure.
- What the contribution says stays said: a sale whose price is below its full cost but above its direct cost still helps cover the running costs (the sentence under a loss); the full cost is for planning and long-run pricing (CIMA, 2005; Kaplan and Anderson, 2004). How the running costs are shared changes each Offering's cost, never the total profit.
- A price below the direct cost is said plainly under the result, in the risk tone: "Each sale costs more than its price, before the running costs." (On the Revenue Stream, a risk tile "Each sale: Costs more than its price".) The price stays the founder's. (Lumen's Trade Collection, £48 a product, has a direct cost of £22 and a full cost of £159: a margin of -232%, its contribution £26 still towards the running costs; the earlier proposal's £72 counted the founders' hours as a direct cost.)

- **A made Offering's cost by the units produced (owner's go 2026-12-29, his words: "Total opening hours - admin (breaks including) = production hours"; "follow the terms and formulas"; Questions 19 s4.35):** the card's words follow the documented terms (Business System 6 s5.2, Business System 5 s9-10): "Its variable costs", "Add its share of the fixed costs", "Full cost of one sale". Where any Offering is made for stock (a Production Allowed card that fills the opening hours), the fixed costs are carried in full and split as the owner split the week (2026-12-28 22:16 UTC+2: "5 days (8 hours working per day) for throws and admin, and 1 day (2.5 hrs each) for the workshop"): every other Offering carries its delivery hours alone (a class: its class hours, hours a place x places), and the made Offerings carry the rest, their production (hours a unit x units produced) and all the activities (the admin), shared between them by their production hours. A made Offering's share goes over the units **produced**, not the units sold; any other Offering's share goes over its sales (`offeringEconomics`, `sharedBy: "produced"`, `unitsProduced` in `stockLine.ts`: the average made a month over the plan's last 12 months). A class is costed as a class first, then over its places (OpenStax, 2022, s6.1 and s6.5):

```
Hours it carries (made)      = its production hours + all activities' hours x its production / all production
Hours it carries (other)     = its delivery hours a month (a class: its class hours)
Share of the fixed costs     = fixed costs a month x (its hours carried / all hours carried)
Fixed cost of one (made)     = (its share + its own fixed costs a month) / its units produced a month
Fixed cost of one (other)    = (its share + its own fixed costs a month) / its sales a month
Full cost of one             = its variable costs + its fixed cost of one
```

  The made card's share says it: "Its share: the fixed costs it carries, £X a month, over its N units produced a month." The variable costs keep the channel fees and the courier, as the break even counts them; OpenStax (2022, s6.5) leaves selling costs out of a unit's cost of production, so the two differ by those costs only. Lumen: a throw £98.70 + £193.00 = £291.70 (£4,278.69 of fixed costs a month over 22.92 throws produced; margin 11% of £327.95), a workshop place £30.82 + £20.53 = £51.35 (its class hours carry £276.13 a month over 13.8 places). The plan's £297.13 and £50.76 counted 22.33 throws a month; the Taskbook's filled year makes 22.92; Quillfield makes nothing for stock, so its figures stay.

### 15.3 The price customers already pay elsewhere

A Competitor card gains **K16, "Which of the Profile's needs do they meet?"** (ticks of the same need items an Offering ticks, by id; Questions 14, K16). Beside each Revenue Stream's price, the **market price range**: the lowest From to the highest To (K15) of the Segment's competitors that meet at least one need this Offering meets, their count and names in its "i"; while no competitor ticks K16, every competitor of the Segment, said in the "i". It is the price customers already pay for these needs (value-based pricing's reference value: ICAEW, n.d.; MIT OpenCourseWare, 2010), never a price the app sets and never compared with the founder's own past prices (a start-up has none; the owner's rule of 2026-11-04). Sources: Osterwalder et al. (2014) and Strategyzer (n.d.), the Value Proposition Canvas; Christensen et al. (2016), jobs to be done.

### 15.4 Each Offering's revenue

Each Revenue Stream's card closes with **This Offering's economics**: its price, the market price range, its direct cost, contribution, full cost and margin, and its sales a month from the Sales Forecast; the stream's tile face keeps its price. The Workbook's Financial Plan gains the same table, one row an Offering.

### 15.5 The examples

Rule | was | now: an example's data agrees with itself | Lumen's DPD and Royal Mail couriers, "one parcel per order" on their cards, were priced per parcel and counted per item; the weaving tutor's cost card paid 0.4 of an hour a participant ("a six-hour workshop for about fifteen") while the Workshops' Delivery card gives the tutor 0.8 of an hour a session of eight | the couriers priced per order (the unit "order", which the costs count per order); the tutor paid 0.1 of an hour a participant, £2.35, as the Delivery card says (Maya leads the workshops: "Heavy reliance on Maya for weaving and teaching"; the tutor covers the evening course when she is on commissions). Lumen's funding gap £25,864 -> £23,724. Trade Collection keeps its £48.

### 15.6 Sources

Aulet, B. (2013) *Disciplined Entrepreneurship: 24 Steps to a Successful Startup*. Hoboken, NJ: Wiley.

Christensen, C.M., Hall, T., Dillon, K. and Duncan, D.S. (2016) 'Know your customers' "jobs to be done"', *Harvard Business Review*, 94(9), pp. 54–62. Available at: https://hbr.org/2016/09/know-your-customers-jobs-to-be-done (Accessed: 21 November 2026).

CIMA (2005) *Management Accounting Official Terminology*. 2nd edn. Oxford: CIMA Publishing.

Disciplined Entrepreneurship (n.d.) *Step 4: Calculate the total addressable market size for the beachhead market*. Available at: https://www.d-eship.com/step4/ (Accessed: 21 November 2026).

Garrett, K. (n.d.) *Activity-based costing*. ACCA technical article. Available at: https://www.accaglobal.com/uk/en/student/exam-support-resources/fundamentals-exams-study-resources/f5/technical-articles/ABC.html (Accessed: 21 November 2026).

GOV.UK (n.d.) *Apply for a Start Up Loan for your business*. Available at: https://www.gov.uk/apply-start-up-loan (Accessed: 21 November 2026).

HBS Working Knowledge (2004) *Adding time to activity-based costing*. Harvard Business School. Available at: https://www.library.hbs.edu/working-knowledge/adding-time-to-activity-based-costing (Accessed: 21 November 2026).

ICAEW (n.d.) *Financial strategy: value-based pricing*. Available at: https://www.icaew.com/technical/business-and-management/boards-and-committees/general/financial-strategy-value-based-pricing-the-driver-to-increased-short-term-profits (Accessed: 21 November 2026).

Kaplan, R.S. and Anderson, S.R. (2004) 'Time-driven activity-based costing', *Harvard Business Review*, 82(11), pp. 131–138. Available at: https://hbr.org/2004/11/time-driven-activity-based-costing (Accessed: 21 November 2026).

OpenStax (2022) *Principles of Managerial Accounting*. Houston, TX: Rice University, sections 2.2 (variable, fixed and mixed costs), 6.1 (predetermined overhead rate) and 6.5 (fixed overhead in each unit). Available at: https://openstax.org/details/books/principles-managerial-accounting (Accessed: 28 December 2026).

Kotler, P. and Keller, K.L. (2016) *Marketing Management*. 15th edn. Harlow: Pearson.

MIT OpenCourseWare (2010) *15.818 Pricing, Lecture 2: Economic value to the customer*. Available at: https://ocw.mit.edu/courses/15-818-pricing-spring-2010/ (Accessed: 21 November 2026).

Osterwalder, A., Pigneur, Y., Bernarda, G. and Smith, A. (2014) *Value Proposition Design*. Hoboken, NJ: Wiley.

SBA (2017) *What makes a new business forecast realistic?* Available at: https://www.sba.gov/blog/what-makes-new-business-forecast-realistic (Accessed: 21 November 2026).

SBA (n.d.) *Write your business plan*. Available at: https://www.sba.gov/business-guide/plan-your-business/write-your-business-plan (Accessed: 21 November 2026).

SCORE (2020) *Financial Projections Template Guide*. Available at: https://www.score.org/resource/template/financial-projections-template (Accessed: 21 November 2026).

Start Up Loans (n.d.-a) *What is a cash flow forecast?* Available at: https://www.startuploans.co.uk/cash-flow-forecast-template (Accessed: 21 November 2026).

Start Up Loans (n.d.-b) *Loan repayments*. Available at: https://www.startuploans.co.uk/support-and-guidance/frequently-asked-questions/loan-repayments (Accessed: 21 November 2026).

Strategyzer (n.d.) *Value Proposition Canvas*. Available at: https://www.strategyzer.com/canvas/value-proposition-canvas (Accessed: 21 November 2026).

University of Wisconsin SBDC (n.d.) *Financial projections templates*. Available at: https://projections.sbdc.wisc.edu/ (Accessed: 21 November 2026).

### 15.7 Every input of a Revenue stream, against the earlier answers (2026-11-22)

Asked by the owner (2026-11-22 20:35 UTC+2: "check the revenue streams and its inputs, if they can auto filled by previous parts. Make a proper analysis, I am sure that at least, the offering card, has many answers"). Each input of a stream's card, what earlier answer can say it, and what the app does with it now. **Record**: shown, not asked (one owner). **Start**: written in until the founder changes it. **Narrowed**: the choices cut to what the earlier answer allows.

| Input | Earlier answer that can say it | Now (built 2026-11-22 unless said) |
|---|---|---|
| Charged | The Offering's terms, O3 (one purchase, per session, rent, commission: per sale; a project: per project; a subscription, a retainer, pay as you go, a licence: ongoing) | **Narrowed**, as Questions 2, 10.2 proposed: a one-off term leaves its one charge (a record); an ongoing term Monthly, Quarterly or Annually, the stream choosing the period (the terms do not say it). A charge saved outside the terms counts as the terms' own (`chargeOf`, read by `withDemand`, so the documents agree). |
| Price | Nothing says the founder's own price. The Segment's competitors' prices (K15) by the needs met (K16) | The competitors' range under the price (built 2026-11-20). O19, what customers expect to pay, is still a proposal (Questions 16): it would be a second line beside it. |
| Per (the unit) | The terms (O3) and the form (O1) | **Record** where they leave one unit, else a choice among those they leave (owner, 2026-12-16 17:12 UTC: "the revenue stream cards requires already given information"; `OfferingStarts.units`): one purchase of a physical item, a digital file, an app or online access a Product, project work a Project; per session a Session, a Participant or an Hour; a project a Project, a Day or an Hour; rent a Day or an Hour; a commission an Order or a Product; a subscription, pay as they go or a licence a Client or a User; a retainer a Client. |
| Unit Name | Only where Per is Other | Asked. |
| Expected Sales | Sales Forecast | **Record** (built 2026-11-21). |
| Build-up, First Month, Months to Normal | Sales Forecast's clients joining and leaving (an ongoing Offering) | **Record** for an ongoing Offering (built 2026-11-21). For a one-off sale Sales Forecast works out no ramp: asked. *Proposed:* start Months to Normal from the channels' time to buy (`monthsToClose`, Questions 18), kept out of the forecast on 2026-11-14; the owner's decision. |
| Begins | The Opening Date and the Offering's readiness (O2, Ready From) | **Record**, never typed (owner, 2026-12-16 17:30 UTC, his card "Record, Ready From sets later starts"; `withDemand`): an Offering on sale now begins in the Opening Date's month (the plan's first where it is earlier); one Almost ready, Still being built or Just an idea at its Ready From on Sales Forecast. A later start (a build after audits) is the Offering's Ready From. |
| Customer Pays | When they pay, O3t | **Record** (built 2026-11-16). |
| Upfront (%) | O3t says a deposit is taken, not how much | Asked. |
| Paid After / Rest After | O3t "On invoice terms (for example 30 days)" | **Start**: one month, where the stream leaves it empty (`OfferingStarts.paymentDelay`). |
| Items per Order | Nothing asks how many go in one order | Asked (only where the Offering has a cost per order). |
| Delivery Charge | How they receive it (O6), how it is sent (O20) say a delivery is made, not what the customer pays for it | Asked (only where the Offering has a cost per order). |
| Free Over | Nothing asks the order value from which delivery is free | Asked, beside the Delivery Charge (D3, owner’s go 2026-12-28 13:24 UTC+2, the delivery and supplier terms proposal; `deliveryChargeOf`): an average order, the Price times Items per Order, at or above it pays no Delivery Charge. Empty is always charged. Example: a £60 throw, 2 an order, Free Over £100: the £120 order pays nothing for delivery. |
| Assumptions | Free text | Asked. |

Not yet read and worth a decision: the Offering's Packages / tiers and Add-ons / extras (O14) could open a price per tier or an extra on the stream (Questions 20, section 11, waiting); a minimum order (O18) could start Items per Order where its amount is written.

## 16. The Revenue stream card: the first design

(Moved here from Questions 2, section 10.2, on 2026-11-21: the tile's design and its reasons stand with what was built. The sub-section numbers are Questions 2's, so a citation such as "Questions 2, 10.2" finds its text here.)

### 10.2 Revenue stream card (page 5)

The price stays here: price, unit, "Charged", payment timing, volume. The stream already owns them, and moving them means a migration for both examples and every consumer. Changes: **"Charged" is narrowed by O3** (proposed mapping: one purchase → Per sale; project or contract → Per project; subscription, membership, retainer → Monthly, Quarterly, Annually; licence → Annually or Per sale; pay for what they use → Per sale); new:

| Id | Question (plain) | Component | Options | Tier |
|---|---|---|---|---|
| R1 | Does your price include {tax name}? (VAT, GST or sales tax, from the Legal Entity's country) | Radio | Yes, the price includes it; No, it is added on top. Default: the price includes it when the customers are people (I3) in the UK, Ireland, Australia or New Zealand; it is added on top for businesses and in the USA and Canada | Core |
| R2 | What is your price based on? | Dropdown | L16 (the sales and website options appear once the stage is earning, as in D1) | Core |

R1 is the only answer that changes the arithmetic: the plan's VAT basis is display-only today, so a gross price typed under an "excluding VAT" plan gives wrong figures. The defaults follow the regulators (table Research 3, 5.1: TAX-01 to TAX-11). The registration thresholds could also feed a Review item (expected sales above the threshold while the consumption-tax tick is off) **[D]**. **Pricing methods** in official guidance (the US SBA, Canada's BDC, New Zealand's business.govt.nz) are cost-plus, hourly, competitor-based and value-based [PRC-01 to PRC-03]; **no official source in the six countries names a retainer or a project fee as a method**, so those are the app's own categories. A setup fee plus a recurring price needs a second charge on the stream and is **not** included **[D]**.

## 18. The Survival Budget (owner, 2026-12-14)

What each owner needs from the business a month to live on, as Start Up Loans' Personal Survival Budget asks it. Built from the preview rounds of 2026-12-14 (09:13 to 13:39 UTC+2; "Anyway, start creating it"). Code: `survivalBudget.ts` (the sums), `SurvivalBudget.tsx` (the tile's card), saved as `survival` on the Financials answer, one budget for each Legal Entity founder.

- **Shown** where the plan holds a loan (Funding, a debt source; 2026-12-13 21:55 UTC+2: no work for the founder without a reason), in every country (14:12 UTC+2: "required only in the UK, but should work for all the countries"; it supersedes 13:26, UK only). The UK names it a **Survival Budget**, as Start Up Loans does; elsewhere it is a **Personal Budget** (the official guides ask the same in other words: business.govt.nz "the least amount of money you need", Moneysmart "an amount to pay himself", US lenders' global cash flow). A tile beside Funding; one owner's card stands straight in its dialog, several owners each float from a box, as the funding sources do. Under them, **What the Business Must Pay**: the owners' minimum pay and the loans' repayments a month.
- **Lives** (dropdown beside its label): Alone, With a partner, With parents or family, In a shared home. With a partner the household's costs count and the owner's half goes into the sum; with family or in a shared home the owner types their own share and no least applies.
- **Dependants, Income, Debts**: a tick beside the label; ticked, rows stand under it, each a dropdown, its cell beside it, then + (the first row) or x. Dependants: Child under 16, Young person 16 to 19 in education, Disabled child, Adult I care for 35 hours a week or more, Other adult who relies on me, each with How Many. Income: Earnings from a job, Benefits, Pension, Child maintenance received, Other income (a partner's earnings are not counted: the half is). Debts: Citizens Advice's priority debts, then the others; under each, Remaining (£), Months, Monthly (£). A list of more than two rows ends with its total. A row's dropdown keeps the step of its longest option (Design 2 s4, the closed set; a debt's the L step), never stretched across the row (layout probe, 2026-12-15).
- **Living Costs**, always shown, fixed rows only (13:35 UTC+2): Rent or mortgage (typed); Living expenses, at least the country's least to live on for one person or a couple (the UK: the Universal Credit standard allowance, aged 25 or over); one row for each kind of dependant counted, named by how many ("2 children under 16"), at least the government's child amount for that many (an adult has no figure). By country (Research 25, F10 and F11): UK Universal Credit (a disabled child adds the lower disability addition); Ireland Jobseeker's Allowance and the Child Support Payment (a child under 16 at the under-12 rate, a young person at the 12-and-over); Australia JobSeeker and Family Tax Benefit Part A; New Zealand Jobseeker Support after tax and the Family Tax Credit (the first child, then each next); the United States the IRS National Standards by the household's size (the children share the rise from the adults' size); Canada none (the founder types it). Weekly and fortnightly figures are turned into a month (52 or 26 divided by 12). A row shows its least until raised; a figure typed below it goes back up to it. The figures are read from the register (`uc-standard-allowance`, `uc-child-amounts`) on the day the budget is made, or at the plan's first month where that is later.
- **Minimum Pay**, last, one result (13:38 UTC+2, "Keep only the result line"): the living costs (with a partner, the half) and the debt repayments, less the income, never below £0; where the income covers it, "The income covers it, with £X to spare." Each step is rounded to the penny before the next uses it, so the figures shown add up (Interface 9 s5, a sum reads in words).
- **One card for each owner**: several owners each have a box in the tile's dialog, its card floating from it, and under them "What the Business Must Pay" (the owners' minimum pay added up and the loans' repayments a month). A sole owner (a sole proprietorship): the tile opens that one card straight away, with no dialog (a single floated card has no dialog); its Minimum Pay is the whole, and the repayments are on the Funding tile.
- **One budget, not two** (owner's rule, "optimise": no duplicate fields): the tile replaces the Personal Survival Budget's two cells on the founder's card (household income and costs a month, s13). A founder the business pays no salary still has their Minimum Pay counted in Costs as the owner's minimum pay (s13 step 2), now read from the tile; a household typed on the card before still counts until a budget is made.
- **The owner's pay held to it** (owner, 2026-12-14 17:33 UTC+2, "owner's salary turns to the minimum pay, if it is lower than it", superseding 14:50's warning; 17:34, "It requires to have active a funding"): with a loan (`hasLoan`, lists.ts), a founder's Salary typed below that owner's Minimum Pay is raised to it, for the card's Frequency, when the cell is left (`useCapabilityPeopleCards.tsx`, test `ownerPayFloor.test.tsx`). A rule, as the staff's lowest legal wage is: the Salary's plain "i" gives the Minimum Pay and says so, no red "!". In every country. Without a loan nothing is held, and a founder with no salary counts the budget's Minimum Pay in Costs only with a loan.
- **Its gaps** (owner, 2026-12-15, "Check the gaps, use the design system"; Design 2 s3, "Gaps are 12px or 6px"): a list's rows stand 6px under its label, as a cell under its label, in every list (Living Costs and Minimum Pay too, which have no tick); a list's names (the small heading over its amounts) 6px over its first row; the rows 12px apart. Layout check "survival-gaps".
- **Not yet**: the lender's page in the documents is the funding work's.

## 19. Staff pay and the minimum wage (owner, 2026-12-14 11:5x UTC+2)

His words: "No need any age band, there are specific wadges. 1. Cannot go lower that the minimum. 2. If the wadges are above the legal (above 21) no need to ask anything. 3. If goes between minimum (total) and the minimum (above 21), just appear a warning message."

- **Read from the register only:** the rates come from `minimumWageRange(country, date, region)` in LegalFigures.ts (Research 25): the lowest rate in force (in GB the under-18 and apprentice rate) and the adult rate (in GB 21 and over), for the Organisation's country and region on the card's Start date (today where it has none). No rate is held anywhere else.
- **The hourly pay:** a price per hour as typed; a monthly pay over the Staff card's Working Hours (`hourlyPayOf`; Questions 19 s4.13). Without hours a monthly pay is not checked.
- **Never below the lowest rate:** leaving the cell, a pay under it is raised to it (a month: the lowest rate times the hours, rounded up to the pound).
- **At or above the adult rate:** nothing shown.
- **Between the two:** the price's label carries the red "!" (Interface 9 s7): the pay an hour against the adult rate, "legal only for someone younger or an apprentice", the figure's in-force date (`figureNote`) and its source.
- No age is asked: the founder knows who they hire. Partners and Suppliers are independent and not checked; a founder's own pay is the survival budget's and fair pay's.

## 20. Break even with a fair pay (owner, 2026-12-13 21:23 UTC+2; built 2026-12-14)

A founder may plan to take little or nothing at first, which brings the planned break even forward. Beside it the app shows the month the business would break even if each founder were paid at least the adult minimum wage for the hours they give.

- **Where:** (since 2026-12-15, A3 of the Financials proposal) the Revenue Streams dialog, a tile "Break even with a fair pay" after Revenue a month and Break even, under the streams' tiles, with Revenue by stream (each stream's revenue a month and share, the Costs dialog's table part `ShareTable`; A4); shown with two Offerings or more (R4). Until then: the Costs dialog, after Cash to break even; in the Business Plan's Milestones and key figures, the row "Break even with a fair pay" after "Break even". Shown only where a founder gives working hours (Infrastructure → Founders).
- **The sum:** for each founder, the adult minimum wage of the month (`minimumWageRange(country, month, region).adult`, the figures register, Research 25) times their working hours a month, less the pay they take (the salary typed, or else the owner's minimum pay counted in Costs, or nothing), never below £0, from the month their pay starts. That top-up is added to each month's costs before the income tax, and the first month at or above break even is the fair one (`fairPayTopUp` in fairPay.ts; `sustainability(..., fairPay)` returns `fairBreakEvenMonth`).
- **The tile:** its month, or "Not in the plan"; where it differs from the planned month, the risk tone and "Planned: <month>" beside it. Its "i": what it counts, the adult rate today, the rate's in-force note and source.
- No new question; nothing is changed in the cash flow.


## 21. What funders check (owner, 2026-12-14 21:58 UTC+2: "focus on completing the costs and funding"; the funding doc, section 5)

The Funding dialog ends with a titled section, "What Funders Check": a figure tile for each check that a recorded source asks, its source in its "i". Nothing shows without such a source, and nothing is asked.

- **Loan repayments** (any Debt source with repayments, whatever its status): a lender lends where the business's own cash can repay (SBA, 13 CFR 120.150, "the earnings or cashflow of applicant"; Start Up Loans, "generate enough money to help you meet your monthly loan repayments"). Counted a year at a time from the break even month: the year's revenue less its costs (the break even's months, tax included, the confirmed loans' interest they hold added back, and the equipment's wear added back as no cash, IAS 7 para 20(b): section 31.5) against every loan's repayments that year. The repayments before break even come from the money raised, which Cash to break even counts (`loanCover` in funderChecks.ts).
- **The tile:** "Covered"; or the risk tone with "£X short" and "In <first month> – <last month>" beside it; or "Not covered" with "No break even in the plan".
- No minimum cover ratio (1.25 or another): no official source gives one number.
## 22. What raising the money costs (owner, 2026-12-14, "focus on completing the costs and funding"; the funding doc, section 7)

- **The cell:** "Fees (£)" on the Source & Amount band of a loan's card (any Debt type) and of a Reward or Equity Crowdfunding card, after Received So Far; empty is none. Its "i": a loan's arrangement fee, or what the platform keeps and the card payments cost, paid when the money arrives.
- **Counted** (`fundingFee` in funding.ts): only a confirmed source's (planned money is not money, nor are its fees). Money in hand when the plan starts: the fee comes out of the opening money (and is a loss before the plan starts). Money still to come: paid in the month of its first arrival.
- **Where it shows:** the cash timeline (Funding, Cash to break even, runway); the forecast's profit and loss as "Finance costs (funding fees)" after the loan interest, and its cash flow as "Funding fees paid" among the operating payments. Break even leaves it out, as it leaves out the funding.

## 23. A grant's share of the costs, and match funding (owner, 2026-12-14, "focus on completing the costs and funding"; the funding doc, sections 5 and 7)

- **The cell:** "Share of the Costs (%)" on a grant's card (any Non-repayable type), after Received So Far; empty is all of them (today's behaviour). Its "i": the rest is the business's own, its match funding, with the worked line "a grant paying 70% of £10,000 leaves £3,000 to find", and its source, GOV.UK's grants glossary ("intervention rate", "match funding").
- **The check** (What Funders Check, s21): a tile "Match funding" where a grant pays less than all of its costs: each grant's own share (its amount × (100 − share) ÷ share), summed, against the other money recorded, every source that is not a grant or in kind, the founders' capital among it, whatever its status (`matchFunding` in funderChecks.ts). "Covered", or the risk tone and "£X short"; beside it "The business's share £Y".
- **Paid after the costs** (the funding doc's tick) is not asked: a grant paid in arrears is recorded by its arrival months (When It Arrives), and the cash timeline already counts the costs paid before it comes.

## 24. Reward crowdfunding is pre-sales (owner, 2026-12-14, "focus on completing the costs and funding"; the funding doc, section 7)

- Backers pay for a reward, so a Reward Crowdfunding source's money is income, as a grant's is, not the owners' capital: the forecast's profit and loss counts it as "Other income (crowdfunding pre-sales)" in the month it arrives, its cash flow as "Crowdfunding pre-sales received" among the operating receipts; in hand before the plan, it is retained earnings. The cash timeline counts it as before.
- Its fees (s22) are the platform's and the card payments'. Making and sending the rewards is a cost the founder records with the others.
- VAT: a reward with value is a supply for VAT (HMRC VATFIN5550); a VAT-registered business types the amount before VAT. The Fees cell's "i" on a reward crowdfunding card says both, with the source.

## 25. The Funding Request: what funders check, and what else to gather (owner, 2026-12-14; the funding doc, section 9)

- **What Funders Check:** after Sources of Funds, a table Check | Result | Based on, each row in its tile's words (s21, s23): "Loan repayments, from the business's own cash" (Covered, "£X short, in <months>", or "Not covered: no break even in the plan"; SBA, 13 CFR 120.150; Start Up Loans) and "Match funding, the business's share £Y" (Covered or "£X short"; GOV.UK, Grants glossary). Nothing where no source asks a check.
- **Terms:** a grant's "pays N% of the costs" and a source's "fees £X" join its Terms cell, as its card holds them.
- **Other Documents to Gather** (the app never collects documents, it reminds): with a loan, in the UK, the business plan and cash flow forecast on Start Up Loans' own templates, each owner's personal survival budget (the Survival Budget on Financials), three months of personal bank statements, proof of identity and proof of address (Start Up Loans, The application process); in the US, for an SBA 7(a) or 504 loan, each owner's Personal Financial Statement, SBA Form 413 (SBA Information Notice 5000-813332). No other country: no official page found to say it.

## 26. The One-Page Summary (owner, 2026-12-14: "focus on completing the costs and funding, and updating the examples, documents and code"; the documents doc, "Other documents start-ups are asked for")

- **What it is:** a third Business Document, after the Business Model Canvas (`onePageSummary`, `GROUP_TABS.business`): what an investor or lender reads first. One page, in the order of SETsquared's executive summary guidelines (2022: the pitch deck's story on one page): The Problem, The Offer (the Mission, then each Offering, its Segment, its price as `priceText` and its pricing model), Competition (each Segment's competitors by name), Milestones, Team (the founders' table), Key Figures (the Business Plan's key figures), The Ask (the Funding Request's sentence and its Use of Funds, only where there is a gap). The SBA asks the same of a summary when financing is sought ("what your company is and why it will be successful", with financial information and growth plans; SBA, Write your business plan).
- **Nothing of its own:** each part is a part of the Business Plan or the Funding Request, built by the same code (`problemBlocks`, `milestonesTable`, `founderTable`, `keyFiguresTable`, `useOfFundsTable`), so every figure and name reads the same in every document. A part with nothing to say is left out.
- **The lean plan:** the one-page lean plan the SBA describes (key partnerships, activities, resources, value proposition, customer relationships, segments, channels, costs, revenue streams) is the Business Model Canvas, already a Business Document; no second lean plan.
- Check: `documentsAsTyped.test.ts` (its parts in order, the same figures as the Funding Request; names as typed).

## 27. Funding you can apply for (owner, 2026-12-15 08:25 UTC+2: "a filter on what funding the app user is able to apply for, according the information, or what he has to change to be able to apply")

- **Where:** the Funding dialog's last section, "Funding You Can Apply For", only when the plan seeks money (a Total Funding Need, or any source recorded); a founder who seeks none sees nothing new. Nothing is asked.
- **What it reads** (`fundingYouCanApplyFor` in fundingSchemes.ts): the organisation's country and legal form; the months traded at the plan's first month (the opening date; 0 before it opens); the people paid (each founder, and the staff on the team pay lines); the first twelve months' revenue.
- **The schemes,** each rule from its own official page (checked 2026-12-15): UK Start Up Loan (trading under 5 years; £500 to £25,000 a person, 7.5%; GOV.UK), SEIS (a company limited by shares, trade 3 years or less, fewer than 25 people; HMRC), EIS (shares, within 7 years of the first sale, fewer than 250; HMRC); Ireland Microfinance Ireland (fewer than 10 people, turnover under €2 million; Department of Enterprise); US SBA Microloan (up to $50,000, repaid within 7 years; SBA, read again 2026-12-28, as 13 CFR 120.707(b) sets it since its amendment of 30 April 2024; an older copy of the SBA's page said 6) and Regulation Crowdfunding (not a sole proprietor or general partnership; up to $5 million a year; SEC); Canada Futurpreneur (open 24 months or less; up to $75,000; Futurpreneur). None for Australia (the Industry Growth Program closed on 11 December 2026) or New Zealand (its training fund pays for courses, not the plan).
- **The tile:** the scheme's name; "You can apply" with what it gives, or the risk tone, "Not yet" and what to change ("Form a company limited by shares"). Its "i": what it gives, every rule, each change, each check the app cannot make (age, residence, credit, gross assets, control), and the source.
- Amounts are shown, never matched against the gap: a founder can use several. Check: `fundingSchemes.test.ts`.

### 27.1 A loan card's scheme rules (owner, 2026-12-28 21:51 UTC+2: "check conditions for the loan (do they provide a fixed, relative to something, or what?). Also make sure the requirements are filled, and also the funding cards would present them"; plan and prototype of 2026-12-28 22:39 UTC+2; his go 2026-12-29 18:32 UTC+2, "Finish and merge it", with the panel named "{scheme} rules" so it does not read as a second Loan Terms)

- **Where:** a loan card (a debt funding type) whose name holds the name of one of its country's schemes ("Start Up Loans", "SBA Microloan"), in Loan Terms, in a second panel under the repayment summary, titled "Start Up Loan rules", "SBA Microloan rules" (the same `financial-loan-summary` panel and `financial-list`, Design 2 s16 "Reading for everyone", items 3 and 4). Nothing is asked.
- **What it lists** (`loanConditions` in fundingSchemes.ts, the terms in `FUNDING_SCHEMES[].loan`): each of the card's Loan Terms the scheme sets, one a line, ending in "Fits", "Check" or "Does not fit": the amount (per person where each partner borrows apart), the years of repayment, the rate (fixed by the scheme and read from the register on the loan's start, each lender's range, tied to a bank's base rate, or set in the offer), months of interest only, the repayment method and the fees; then "To send:" what the application sends. Its "i": the rules the scheme sets for every loan, where who may borrow is, and the source.
- **The terms:** Start Up Loan £500 to £25,000 a person, 1 to 5 years, the register's `start-up-loan-rate` (6% until 5 April 2026, 7.5% from 6 April 2026; Research 25 F33), no fees, a business plan, a cash flow forecast and a Personal Survival Budget; Microfinance Ireland up to €50,000, rate in the offer; SBA Microloan up to $50,000, up to 7 years, each lender 8% to 13%, collateral and a personal guarantee as most lenders ask; Futurpreneur up to $25,000, 4 years after 12 months of interest only, equal principal, RBC prime + 3% (at most 9% while prime is above 6%), a 1% fee, a business plan and a 24-month cash flow.
- **One owner per fact:** who may borrow (trading time, legal form, people) stays in Funding You Can Apply For; the card's own Conditions text stays the founder's.
- **The Total Funding Need's other side:** once the money in hand and confirmed within the plan covers the need, the tile's detail says what is left over ("£6,272 left over"; `financialPosition().surplus`), as it says "not covered yet" while there is a gap. Check: `fundingSchemes.test.ts`, `fundingAndPosition.test.ts`.

## 28. Before and after the funding, and one combined change (owner's go, 2026-12-15 08:33 UTC+2; the funding doc, sections 4 and 6)

- **Before and after:** the Financial Forecast's Revenue-Adjusted Financial Position chart draws a second line, "Balance without the funding", in the risk hue: the same months with no source at all, the founders' capital included (`withoutFundingTimeline` in breakEven.ts). Its lowest point is what the funding has to cover; the Balance line beside it is the plan with the money recorded.
- **One combined change:** where the cash runs out and no single change (prices, sales or costs) within reach keeps it above zero, the Costs dialog's notes give the smallest same step on all three together: "prices up N%, sales up N% and costs down N%" (`together` in whatItWouldTake.ts). Where one change is enough, nothing more shows. Still at most three notes.
- **Sources equal uses** is the Funding Gap (Total Funding Need less the money recorded), already on the Funding tile and the Cash to break even tile; no second figure.
- **An investor's check** is not added: no official source sets a number an investor asks of a plan; break even is already a key figure.
## 29. Price options (owner's pick 2026-12-15 09:32 UTC+2: the price proposal "How a price is shaped: five scenarios", P4)

- **What:** one Offering's price may hold up to three options (`MAX_PRICE_OPTIONS`), each a name, a price and its share of the sales: software tiers (Starter 70%, Pro 30%), a clinic's first visit and follow-up, a block of sessions. No option: one price, as before. No new question to an Offering.
- **The card:** "+ Add Price Option" under Price makes two options, the first with the price already typed and 100%. The options are drawn on the Payment Plan's milestone rows (`MilestoneRows`, noun "price option"): the name with the "+" or the x, then its price and its share in the plan's amount and percent columns; the Total under the shares, in the alarm's colour until 100%. Down to one option, the options go and its price is the price.
- **One price for every figure:** with options, the Price cell is worked out, not typed: their average by share, out of the shares given (`optionsAverage`), kept as the stream's price, so the forecast, the economics and the documents read one price. Its "i" says so.
- **Against competitors:** each priced option has its own line under the competitors' range: below, within or above what competitors charge per the same unit (s12.2).
- **Documents:** the Business Plan's Expected Sales lists each Offering's options under the table, as the card holds them (`optionsSentence`): "Its price is the average of its options: Starter £8.00 for 70% of the sales, Pro £14.00 for 30%."
- Checks: `FinancialModel.test.ts` (average, three at most, words), `FinancialEditors.test.tsx` (two options, the average, back to one price).

## 30. Starting inventory in the documents (owner's go 2026-12-21 13:45 UTC+2, "Plan: opening stock in Tiles", PR 3: C4, X2)

- **Why:** a business plan's start-up costs name the starting inventory as an asset, apart from the start-up expenses, and its operations say what is ready on the first day (Questions 19 s4.25).
- **Business Plan, Operations:** "Ready at the Opening", a table of each Physical product's opening stock (`openingStockReady`, Questions 19 s4.25): the Offering, its units, and the day they are ready (made by a Production card linked to it alone, a row for each day, 01/04/2025 for the opening) or "Bought before the opening". Placed after Production, before Launch and Setup Tasks. With no opening stock the table is not printed (Quillfield).
- **Funding Request, Cash to Raise Before the Opening:** one sentence under the table (`startingInventoryNote`): "Starting inventory at cost: £1,355, the stock bought (£797) and the production costs before the opening it carries (£557), moved from the Pre-Operating Expenses." With stock bought only: "..., the stock bought before the opening." The figures are the forecast's (`inventory.purchased`, `inventory.absorbed`; Foundation 1, C14).
- **One figure everywhere (X2):** the export's Total Funding Need reads the Global Settings as the documents do (£31,613 for Lumen).
- Checks: `documentsAsTyped.test.ts`, `ExportRenderers.test.ts`.

## 31. The financial cards counted as the forecast counts them (owner's go 2026-12-28 13:24 UTC+2, "A - Go on": the review "Check Costs, Revenue & Funding figures", errors 1 to 6 and its wording)

One plan, one cash: every card reads the same calculated lines (channel fees, royalties, partner commissions, employer on-costs, key-person insurance, the equipment's wear and the opening stock) as the Financial Forecast. Checks: `financialCardsAgree.test.ts`, `taxLosses.test.ts`, `funderChecks.test.ts`, `BusinessForecast.test.ts`, `documentsAsTyped.test.ts`.

- **31.1 The Stress Test and What It Would Take** (`planCase` in stressTest.ts, `whatItWouldTake`): every case is worked out with the calculated lines, so "As planned" is the plan Break Even shows (Lumen: Feb 2026, its lowest cash the forecast's, £11,235 in Apr 2026). A case that changes prices, sales, timing or costs moves the fees with its revenue (each stream's own fee share, 31.4) and the running costs and the wear with its cost change; founders' pay stays.
- **31.2 The Funding Need's operating months** (`fundingNeeds` in position.ts): the variable costs less the opening stock already counted in the Establishment need (it is counted once), plus the channel fees, commissions, employer on-costs and insurance. Its first-year months before any funding are the forecast's net change in cash.
- **31.3 A cost paid ahead before the opening** (`paidAheadAtOpening` in natures.ts; ContingencyFunds F6): an annual or quarterly payment dated before the opening is paid in full then. Its share for the months before the opening stays in the Pre-Operating Expenses; the rest is a **Prepaid expenses** part of the Establishment need and of the Funding Request's Cash to Raise (Quillfield: its cyber insurance, $1,406). This matches the prepaid expense the forecast's balance sheet already holds.
- **31.4 Each Offering's own fees** (`streamFeeShares` in breakEven.ts, `byOffering` on the fee lines in CalculatedLines.ts): an Offering's cost of one sale carries the fees of the channels its customers pay through, as section 2 "Fees follow where they pay" charges them, not the plan's average fee. Only fees that reach no stream are spread at the average. (Lumen: Throws £89 a sale direct, Workshops £30.)
- **31.5 Loan cover** (`loanCover` in funderChecks.ts, section 21): the business's own cash adds the equipment's depreciation back, as a cash flow statement does (IAS 7 para 20(b)); the lender's test is cash (13 CFR 120.150). Lumen: covered.
- **31.6 Tax on profit, after the earlier losses** (taxLosses.ts, FinancialForecast.ts): each plan year's tax is on its profit less the losses of the earlier plan years still held, in all six countries, until they are used (Research 25, "Tax losses carried forward"). The United States relieves at most 80% of a year's profit (IRS). The tests of the same owners or the same business (AU, NZ) are taken as met: the founders keep the business through the plan. The row is named by the legal form (`profitTaxName`): Corporation tax (GB, IE), Corporation income tax (US, CA), Company tax (AU), else, and for a sole trader or a partnership, Income tax. **Left as it was:** the tax is still paid in the first month of the next plan year; each country's own payment date differs and is a separate change.
- **31.7 Wording:** the running costs a month have one name and one figure, "fixed costs a month, as Break Even counts them" (the running costs, the equipment's wear and the loan interest) in the Running costs shared "i" and the Business Plan's economics; where the funding sought still leaves the cash short, the Funding notes say "With the funding you are seeking, the cash still falls short from {first month short}, {shortfall} at the lowest, its repayments counted. Ask for more, or on longer terms." (Quillfield: from Jun 2027, $3,517 at the lowest, as the Funding Request's "Still short after repayments"); a Revenue Stream tile keeps the pence of its price (£58.33), as Design 2's money rule asks.

## 32. Event sales in the event's month, and the Stock table (owner's go 2026-12-28 13:47 UTC+2, "start the stock line", on the doc "Stock in Tiles", S3 and S7)

- **Event sales:** an event place's sales (Questions 18, S7) come in the months its events card runs. A stream's figure a month is its normal level, the other months' sales; the event months add each event's sales on top (`RevenueStreamValue.dated`, worked out, never stored; `withDemand`, `streamVolumes`). The Sales Forecast's figure a month is the year's average, with a twelfth of a year's events in it. So the year's revenue counts each event once, in its month, and the cash flow, the break even and the funding need see the event month as it comes.
- **Business Plan, Operations:** "Stock", a table under "Ready at the Opening" for each Physical product, a row a year: Made, Sold, Given away (only where something is given), In stock at the end (Questions 19 s4.34).
- **Lumen:** Handmade Chelsea, 600 visitors each November, about 24 throws there; the normal level 16.88 throws a month, with the fair buyers counted in the Recommended and Repeat customers.
- **Money follows stock (S2):** the materials of what is made after the opening are bought for the making, not for the sales (`materialOrders` in CalculatedLines.ts). Each stock card priced a unit and linked to a made Offering (Materials & Stock, per unit, or one whose main status is Partners & Suppliers, priced a unit on that supplier's card) is ordered for each month's making its Supplier's Lead weeks ahead (in whole months), never less than its Min order, and what an order leaves over serves the next months; what the opening stock's cards bought beyond the opening stock is used first. The cash flow pays the orders ("Stock bought") and no longer pays those materials as each unit sells; the cost of sales stays the units sold at their cost; the balance sheet's Inventory holds the materials not yet sold. Units given away cost their materials when given. The minimum order rule for sales (X6) stays only for cards not ordered this way. Break Even's cash, the Stress Test and the Funding Need's months count the same (`financialCardsAgree.test.ts`).
- Checks: `stockLine.test.ts`, `documentsAsTyped.test.ts`, the golden figures.

## 33. Each sale pays where it is made (the sales plan's D9, owner's go 2026-12-28 15:30 UTC+2: "follow it for calculating precisely the stocks, sales, and break even")

- A fee is charged on the sales made at its place. The paying places share an Offering's revenue by the sales its Customer Sources make there (`offeringPayingSplit`), in place of equally. The rule in full: Questions 17, section 5.
- An event's sales pay the event's place in the months it runs (section 32). In those months the forecast charges the marketplace only on the month's other sales (`monthPart`).
- Lumen & Loom: Etsy now takes its fee on about 76% of the throws in an ordinary month and none of the fair's (it was a third of every month). Figures moved: the throws' margin 16% to 13%, the funding need £32,481 to £35,969 (until Oct 2027), the loan cover £1,523 to £3,644 short, the back-up plan's sales 10% to 6% lower and costs 11% to 7% higher. Break even stays Nov 2025. Quillfield unchanged (its sources name no paying place).
- Checks: `CalculatedLines.test.ts` ("each sale pays where it is made"), the documents' tests, the Lumen page snapshots.

## 34. What is made follows the Taskbook, and Lumen's fair on its real days (the sales plan's D2 and the Taskbook check, owner's go 2026-12-28 15:30 UTC+2: "fix properly the taskbook (dates, times, etc), and follow it for calculating precisely the stocks, sales, and break even")

- **Made each month:** the stock line reads each routine Production card's month from the hours the Taskbook lays (Questions 19 s4.34), so leave, public holidays and dated changes make less in their month, and cards in turn each count their own months.
- **Lumen's weaving follows the sales:** three cards in turn (Questions 19 s4.34) in place of one card at 68 Hrs a week from March 2025, which made about 295 throws in the first year against 149 sold.
- **Lumen's Handmade Chelsea on its own days each year** (Handmade in Britain, 2024): set-up and the preview on the second Wednesday of November from 13:00, the stand Thursday to Saturday 10:30 to 18:30, one founder a day, clearing from 17:30 on the Saturday. The Saturday workshop stays (owner, 2026-12-28 15:35 UTC+2: "Workshop every Saturday"): Maya teaches, then clears; Oliver runs the stand (owner, 2026-12-31: both founders work the Saturday's 5 hours, Maya usually teaching). The studio work those days moves or stops by dated changes. The fair's costs now include the stand lighting (£120 a year) and the taxi and Tube trips (£133 a year).
- **Quillfield's Taskbook** (added 2026-12-28): the monthly Bookkeeping (4 Hrs) moves from the first working day to the first Friday and the social media (6 Hrs) from the second Thursday to the third Friday, the lightest days, so nothing runs past the 17:30 closing (both had run to 19:45 or 20:45 on a full day of delivery). Its figures are unchanged. Check: `Taskbook.test.tsx` ("lays nothing of Quillfield's past the 17:30 closing").
- **Figures with section 33:** funding need £36,728 (£43,000 available), Starting inventory at cost £4,413 (the production costs it carries £940, at the settled card's normal capacity), loan cover £3,897 short in Nov 2025 to Oct 2026, the back-up plan's sales 6% lower or costs 6% higher. Break even stays Nov 2025. Quillfield unchanged.
- Checks: `stockLine.test.ts` ("what is made each month follows the Taskbook"), `Taskbook.test.tsx` (Handmade Chelsea's days), `OpeningStockCost.test.ts`, `ChannelResources.test.ts`, the documents' tests, the golden figures, the Lumen page snapshots.

## 35. The money sells no more than the stock holds (the sales plan's D3; owner, 2026-12-28 15:03 UTC+2: "sales cannot be more that the number that the organisation can produse"; go 15:30 UTC+2)

- Each Physical product's expected sales are held, month by month, to what its stock line serves: a month that runs short sells only the stock it has (`withSalesHeld`, stockLine.ts; `held` on the stream, worked out, never stored; `streamVolumes` applies it). The forecast, the break even, the funding need and the documents read the held sales; the stock line itself reads the expected sales, so it says what is missed.
- The Stock band's and the Review's warning names the sales missed in the first year (Questions 19 s4.34).
- Lumen and Quillfield unchanged: Lumen's stock serves every expected sale, and Quillfield makes nothing.
- Checks: `stockLine.test.ts` ("the money sells no more than the stock holds", Lumen at three times the Etsy visits).

