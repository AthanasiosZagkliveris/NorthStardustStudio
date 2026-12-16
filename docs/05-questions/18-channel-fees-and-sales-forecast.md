# 18. Channel fees on Customer Engagement, and what Sales Forecast could add

Status: **specification**, written 2026-11-14. Channel fees on Customer Engagement and what Sales Forecast adds, built as recommended (1.4, 2.5, 2.6): the UK fee rows (PayPal marked not checked), the match by name (`channelFeeFor`), the Fees line on a paying subchannel's card with the fee on each Offering's sale and the link to Settings; "Tried it (%)" (`funnelIsTrial`), the read-only time to buy (`monthsToClose`), the typical ranges, the market-size check, Ready From and the Identity answers in the source suggestions. The time to buy is shown and kept out of the forecast (Sustainability's ramp starts sales slowly); the seasons wait for step 7. The dates of each step are in the log.

Related: Questions 17 (Customer Engagement), Questions 20 (the Financial pages), `src/framework/engine/GlobalSettings.ts` (the Channel Fee Table), `src/framework/engine/financial/CalculatedLines.ts` (`channelFeeRowFor`), `src/framework/engine/DemandCapacity.ts` (`DEMAND_SOURCES`).

## 1. The Channel Fee Table on Customer Engagement

### 1.1 What it is today

- **Where:** Settings, "Channel Fee Table": one row per channel or platform (Stripe, PayPal, "Wolt, Amazon"), each with a commission (% of the channel's revenue), a fixed fee for each order, a chargeback allowance (%) and a note. The rates are examples the founder edits once.
- **What reads it:** the Financial Foundation's calculated fee lines. A percentage-cost card (a "% of Rev" supplier such as Shopify Payments or SumUp) takes the row whose channel its name contains (`channelFeeRowFor`), and the line is revenue × (commission + chargeback) + orders × fixed fee, shared between the Offerings it serves.
- **What Customer Engagement knows:** the channels and subchannels (Direct Payment › Card, Website › Online Store, Marketplace › Etsy) and, through the Inventory's Channel Costs, the cards a channel holds.

### 1.2 Where it could stand

| Option | What the founder sees | One owner per fact |
|---|---|---|
| **A. A read-only Fees band on a subchannel's card** (recommended) | On Direct Payment, Website and Marketplace subchannels: "Fees: 2% + £0.25 an order + 0.5% chargeback (Stripe)", read from the row that matches the subchannel's name or its payment card, with a link "Change in Settings". Where no row matches a payment or marketplace subchannel: "No fee set for Etsy: add it in Settings". | Yes: Settings stays the owner; the card only reads it. |
| B. A field band on the Purchase stage's table | A Fees column in the Purchase stage's table. | Yes, but the fees are a channel's, not a stage's: the other stages would show nothing. |
| C. Editable fees on the card | The same figures, typed on the card. | No: two places for one figure. |

### 1.3 Recommendation

Option A, read only. A subchannel the founder sells through is where the fee is felt; the figure stays in Settings, where the Financial Foundation reads it. Shown only on the categories that take a fee (Direct Payment, Website, Marketplace), so no other card grows a band. It also closes a gap: a marketplace subchannel made from the answers (Questions 17, the marketplace option) now says whether its fee is set.

### 1.4 Making the fees easier (owner, 2026-11-14 11:15: "How could it be optimised better the channel fees, so to improve the user experience")

- **Start from today's UK rates.** The table's examples are out of date: Stripe's standard UK-card rate is now about 1.5% + 20p (premium cards 1.9% + 20p), not 2% + 25p. Ship the main UK platforms as rows, each with its rate, the date it was checked and its pricing page:

  | Platform | What it takes (checked 2026-11-14) | Where from |
  |---|---|---|
  | Stripe | 1.5% + 20p (UK cards); 2.5% + 20p (EEA) | Stripe's pricing page, as quoted by Wise and Airwallex |
  | SumUp | 1.69% in person; 2.5% online (payment links, invoices) | SumUp UK pricing |
  | Shopify Payments | 2.0% + 25p in person on Basic (to 1.5% + 25p on Advanced) | Shopify UK pricing, as quoted by SumUp |
  | Etsy | 6.5% transaction + 4% + 20p payment processing; about 16p a listing | Etsy's fee pages, as quoted by A2X and Elver Accountants |
  | Stripe Terminal | 1.4% + 10p in person (UK cards) | Stripe's UK pricing page |
  | PayPal | its UK rates, to be read from PayPal's merchant fees page | (not checked yet: its row says so) |

  Each rate is to be read again from the platform's own page before it is shipped (the search returned third-party copies of them).

  **Read again on 2026-11-15 from the platforms' own pages** (the rows in `GlobalSettings.ts`, `exampleChannelFees`, own the figures): PayPal 2.9% + 30p for UK commercial transactions (chargeback allowance 1% kept); Stripe's premium UK cards 2.8% + 20p, EEA cards 2.5% + 20p, international cards 3.15% + 20p; SumUp's 1.69% is the rate for AmEx, premium, credit and non-EU cards. Built the same day (owner, 15:10 and 15:11): a row for each provider in each of the six countries (`ChannelFeeData.ts`), each row's country and currency, the Legal Entity country's rows read (`channelFeeFor`), and Settings showing only the rows the answers name. Then (15:54): a subchannel the user names under a paying channel gets its own row, "Entered by you", and the table a Reset that restores the country's rows from the data. Then (16:26 to 16:43): the payment services a Segment names (Box 4, 8a) and the marketplaces (Box 4, 7a) bring their rows; Square, eBay, Not On The High Street and Folksy join the data, not checked; a payment service's card with no price is charged from its row; the table's rows appear from the channels alone (no add, no x), and the combined "Wolt, Amazon" row is gone.
  **Checked on 2026-11-17** (owner, 2026-11-17 07:16: "Yes to all"; each against the provider's own page, Library `proposals/2026-11-17-fee-rows-check.md`; the rows in `ChannelFeeData.ts` own the figures, each with its page and "checked 17/11/2026"): Square (GB, IE, US, CA, AU); SumUp NZ; Amazon Handmade US and CA; Amazon IE; eBay in two UK rows, a private seller (0%) and a business one (12.9% + £0.30, the 0.35% regulatory fee), and US, CA, AU; Not On The High Street and Folksy (the UK); TikTok Shop GB and US; Fiverr (20%) and Upwork (15%, 0% to 15% by plan) everywhere; Zettle in the US as PayPal Point of Sale (2.29% + $0.09), its own provider, matched before PayPal. Not available (no row is charged, and the Segment's marketplaces and payment services leave the provider out there, `providerOffered`): Square NZ, Zettle US, Amazon Handmade IE, AU and NZ, eBay NZ, Not On The High Street and Folksy outside the UK, TikTok Shop CA, AU and NZ, Wolt GB. Still not checked: Zettle IE, CA, AU and NZ (no official page found), eBay IE, TikTok Shop IE, Meta checkout US (checkout moved to the seller's website in 2025). A table saved before takes the new values once in each row of the app's data it left untouched (the data's version 3); a row the founder changed keeps what it holds.
- **Match by the name, as the cost lines already do.** A subchannel named after a platform (Etsy, Shopify, SumUp) and a supplier card named after one take its row (`channelFeeRowFor`); no step for the founder.
- **Show it where it is paid** (option A above): the subchannel's card reads "Fees: 10.98% + £0.35 a sale (Etsy, checked 14 Dec 2026)", and what that comes to on the Offering's price ("on a £95 sale: about £10.78"), with the link to Settings.
- **One place to change it:** Settings, as now; the card's line says "Change in Settings".
- **As the totals charge it (2026-11-16):** the "on a sale" line is the fee as the forecast charges it, for each Offering that sells through the subchannel (an Offering with no sales there has no line, where a Customer Source names the subchannel); a fixed fee in another currency is shown in it and left out, with the line "The US$0.50 per order is in US dollars, so the totals leave it out." (FinancialModel.ts's rule for every cost in another currency; no exchange rates).

- **The tax on a marketplace's fee (owner, 2026-12-14 10:27 UTC+2: "we need to find a way to calculate the fees per marketplace"):** where a marketplace adds VAT or GST to its fees and the Legal Entity is not registered for it, the forecast, the card's Fees line and the Inventory's fee add the country's standard rate (the register's `consumption-tax-rate`: GB 20%, IE 23%, CA 5% GST, AU 10%, NZ 15%) and say "Plus VAT at 20%: the business is not VAT registered." A registered business reclaims it, so nothing is added. The marketplaces that add it (`FEE_TAXED` in `ChannelFeeData.ts`, checked 14/12/2026): Etsy in GB, IE, CA, AU and NZ ([help 360040584433](https://help.etsy.com/hc/en-us/articles/360040584433-How-VAT-Is-Collected-on-Seller-Fees)); in the UK eBay (sellers not VAT registered, since 2017), Amazon and Amazon Handmade (since 1 August 2024), Not On The High Street and Folksy ("plus VAT"). TikTok Shop's UK 9% already includes it.

- **A marketplace with no fee card (owner, 2026-12-14 10:27 UTC+2):** a Marketplace subchannel named after a row of the table (Etsy, eBay, Amazon) takes its fee in the forecast even when it holds no fee card: the marketplace keeps it from every sale. It is charged from the row on what is paid there (`offeringPayingRevenue`), as "Etsy fees", with the tax above where it applies. A fee card on the subchannel is charged instead, so the fee is never counted twice.

- **A marketplace's selling plan and joining fee (owner, 2026-12-14 10:27 UTC+2):** a marketplace sold through pays its plan each month, the amount per item sold or the monthly plan, whichever is less that month, as a seller would choose (Amazon: Individual £0.75 an item or Professional £25 a month in the UK; €0.99 or €39 in Ireland; $0.99 or $39.99 in the US; C$1.49 or C$29.99 in Canada; A$0.99 or A$49.95 in Australia), and its joining fee in the first month it sells (Not On The High Street £199), each plus VAT or GST where the business is not registered (`marketplacePlan` in `ChannelFeeData.ts`, checked 14/12/2026 on each marketplace's own page). Etsy's shop setup fee varies by seller, so it is not held.

**Recommendation:** all four, in that order: the UK rows with their dates and sources, the match by name, the line on the card with the amount on a sale, Settings the one owner.

### 1.5 The team's hours on a channel (channel cards, B8; owner, 2026-12-15 10:03 UTC: "Yes"; built)

- **On a subchannel's card**, under its Expenses and Fees: "Working Hours a Month", a row for each founder and each Staff card, a number of hours a month each (the Activity card's "Working Hours a Month, by person" layout, Questions 19 s4.7). Blank is none. A partner's time is its own cost, so partners have no row. The "i" says to leave it empty where an activity already holds the same time, so it is counted once.
- **Stored** on the channel as `hours`, by person id, numbers only (`asBusinessChannel`).
- **Counted as one more ongoing activity** (`channelActivities`, `withChannelHours` in `activityHours.ts`): out of that person's working hours before delivery (Questions 19 s4.9), in their time budget (s4.10), and in the full cost of the Offerings the channel serves (s4.11); "All Offerings" is shared by every Offering by the delivery hours each uses.
- **On the Sales Forecast's source** that names the channel (C9 below): "Its channels take about 12 hours of the team's time a month." (`channelsMonthlyHours`).
- **The examples** (his order 2026-12-16 07:46 UTC+2, examples follow every change): the channel time moved from activities to the channel cards, so nothing is counted twice. Lumen: Instagram (the homeware Segment), Oliver 20 hours; the "Instagram content calendar" activity keeps its plan, no hours. Quillfield: LinkedIn, Jordan 10; Newsletter, Jordan 6; their activities keep no hours. Each person's hours are as before; the Instagram hours are now shared by every Offering, as the channel serves them all.
- Checks: `activityHours.test.ts`, `ChannelResources.test.ts`, the Lumen card test in `examplePages.lumen.test.tsx`, `offeringEconomics.test.ts` (the hours in the full cost), the golden figures (`FounderPeriod.test.ts`, its frozen engagement page given the same channel hours).

## 2. Sales Forecast: what the sources measure, and what the app asks

### 2.1 What the app asks today

- **Customer Source, by kind:** Referrals (introductions a month, Buy %); Sales funnel (prospects a month, Qualified %, Buy %); Repeat customers (Buy Again %, Times Each); Contracts or tenders (bids a year, Won %, units a contract); Visitors, formerly "Marketplace or walk-in" (visitors a month, Buy %; renamed 2026-11-14, its id `marketplace` kept); Other (a figure). Each with its Channel, Estimated (Calculate or a figure) and a Basis.
- **Customers Buy:** one sale at a time, or every month until they cancel, read from the Offering's terms (O3); Cancel / Month (%) for the second.
- **Expected Sales** and **Assumptions**; the ramp, price, items per order and delivery charge are on Sustainability.

### 2.2 What the sources build a forecast from

- **A bottom-up forecast** builds revenue from its drivers, each source on its own: traffic or leads by source, the conversion from each stage to the next, the customers won, then churn and retention; a transactional shop as traffic × conversion × average order value, a services business as pipeline × close rate × project size. Its rates should be the business's own, tested against a market-size ceiling (LaunchRock, *Bottoms Up Forecast*; Forecastr, *How to build a great forecast*).
- **AARRR** (Dave McClure, *Startup Metrics for Pirates*, 2007): Acquisition, Activation, Retention, Referral, Revenue, with a conversion metric at each stage (ProductPlan, *AARRR framework*).
- **UK guidance:** a sales forecast for 12 to 18 months with the cash flow (NI Business Info, *Financial forecasts for your business plan*); plan for seasons and for quiet and busy periods (Start Up Loans, *What is a cash flow forecast?*); a new business tends to forecast over-optimistic sales, and readers discount for it (South Tyneside Council, *Prepare a business plan*).

### 2.3 What is missing, and whether it is asked elsewhere

| Missing | Why it matters | Asked elsewhere? | Proposal |
|---|---|---|---|
| **Activation** (a free trial, sample or first session that turns into paid) | AARRR's second stage; the step a subscription or a service often loses most at | Partly: an Offering's terms can be a trial (Questions 16); no rate is asked | A source kind "Trial or sample": trials a month, Paid (%) |
| **The time to buy** (from first contact to sale) | A B2B funnel or a tender takes months: sales arrive later than the contacts | No | A "Months to close" figure on Sales funnel and Contracts; the forecast shifts the sales by it |
| **Seasons** | UK guidance asks for quiet and busy periods | Partly: the Profiles' "When does {s} usually buy?" (D3) and "Sales, seasons or planned gifts" | Read D3 into a monthly pattern on Sustainability's ramp; no new question |
| **Cost per customer, per source** | Whether a source pays for itself (CAC against what a customer brings) | Partly: the channel costs (Inventory, Channel Costs) and the sources' channels | Worked out, not asked: each channel's monthly cost ÷ the customers its sources bring (Questions 17, step two) |
| **A ceiling from the market** | A forecast tested against how many customers there are | Partly: Market Size is text on the Foundation | A figure "Customers in reach" on the Segment, read as a check, never a cap |
| **A low and a high case** | Rates for a new business are guesses: three scenarios are the usual answer | Yes: the Financial Foundation's stress test and "What it would take" | None: link to them from Assumptions |
| **Average order value** | Traffic × conversion × order value | Yes: Sustainability's price, items per order and delivery charge | None |

### 2.4 Recommendation

Add the two that change a figure the app writes and that nothing else asks: **Activation** (a "Trial or sample" source kind) and **the time to buy** ("Months to close"). Read **seasons** from D3 and work out **cost per customer** from what is already recorded, with no new question. Leave the market ceiling for the Strategy pages.

### 2.5 The two proposals rechecked (owner, 2026-11-14 11:15: "check if the proposed options could be improved, optimised or if they could be covered by existed options")

- **"Trial or sample" is covered by the Sales funnel.** Its three steps are the funnel's own (AIDA: attention, interest, desire, action; AARRR: acquisition, activation, revenue): Prospects are the acquisition, **Qualified** the activation, Buy the revenue. Where the Profiles compare options by "A demo, trial or sample" (D1), the Qualified step's label and "i" say "Tried it (%)": the people who took the trial or sample. No new kind of source.
- **"Months to close" comes from the answers.** "Who decides to buy?" (`authorise`): one person deciding, or the team agreeing, about a month; a manager signing off or several departments checking, two to three months; formal procurement, three to six months. "How do your customers usually decide to buy?" (`path`): on impulse or out of habit, none. Applied as a start, shown on the Sales funnel and Contracts sources as a read-only line ("Sales arrive about 3 months after first contact, as your buyers decide"), changed only by changing those answers. No new question.

**Recommendation (simplified):** no new source kind and no new question. Word the funnel's Qualified step from D1, and work the time to buy out from `authorise` and `path`; seasons from D3 and cost per customer from the channel costs, as in 2.4.

### 2.6 Built (owner, 2026-11-17; the open decisions and gaps, Group 4d)

- **Typical ranges in a rate's "i"** (Questions 2, rule 6; `demandFieldShown`), each with its reference last, the placeholder the typical figure, nothing filled in:
  - Visitors, Buy (%), through a Website channel (not a Landing Page): "Most online shops turn about 1.3% of visits into a sale; one in five is below 0.5% and one in five above 2.8%." Based on: Littledata (2026), conversion rates of 450 Shopify stores; McDowell, Wilson and Kile (2016), Journal of Business Research 69(11). Placeholder e.g. 1.3.
  - Sales funnel, Prospects / Month, through a Landing Page: "A typical landing page turns about 6.6% of visits into an enquiry." Based on: Unbounce (2024), Conversion Benchmark Report, 41,000 landing pages. (Its placeholder stays: it is a count.)
  - Sales funnel, Buy (%): "Sellers win about 1 in 5 of their qualified opportunities." Based on: HubSpot (2024), Sales Trends Report, 1,400 sales professionals. Placeholder e.g. 20.
  - Contracts or tenders, Won (%): "Small firms win about 1 tender in 4." Based on: Flynn and Davis (2016), Journal of Small Business and Enterprise Development 23(3). Placeholder e.g. 25.
  - None for cancellations, shop footfall, marketplaces, trials or buying again.
- **The market-size check** (2.3, "A ceiling from the market"; `marketShareLine`): under Expected Sales, "Your expected customers are 4% of the market you described.": the customers a year (a one-off Offering's sales a month, a recurring one's new clients a month, times 12) against the Segment's "How many potential customers are there?" at its band's upper end (1,000; 50,000; 500,000; the mass market 500,000), so a large share is a real warning. A check, never a cap. No new question: the Segment's band is the figure.
- **Ready From** (Questions 16, O2): an Offering that is "Just an idea" or "Still being built" asks, under Customers Buy, the month it is ready, with "This Offering is still an idea. Its sales start once it is ready." ("still being built" for the second). Its revenue on Sustainability begins no earlier (`withDemand` moves Begins to it, as a record, while O2 says so).
- **The Identity answers** reach the source suggestions as they reach the channels (every call now passes them), and selling to government (I3, B2G) proposes Contracts or tenders, as a buyer deciding by formal procurement does.
- **Visitors from where they buy** (owner, 2026-11-17 08:38: "Bugs plus the first batch" of the review): a Purchase channel the answers make -- a marketplace, an Online Store, a Studio / Shop, a stockist -- brings Visitors, so the Visitors source lists it beside the Discover channels (`demandSuggestions`).
- **Held:** seasons (2.3). The monthly pattern exists only on Sustainability (`streamVolumes`), which waits for step 7 (Questions 1, section 10, phase 7a); D3's reading is recorded in Questions 20's Revenue & Pricing list.

**Sources for the funnel's stages** (read in excerpt): Singapore Management University Academy, *Marketing funnel*; University of Newcastle Business School, Marketing Technology Lab, *The Marketing Funnel*; Santa Clara University, *Digital marketing and marketing funnel*; Elias St. Elmo Lewis's AIDA (as cited by MasterClass, *AIDA Model*).

**Sources** (each read in excerpt through a search; opened in full before an "i" cites it): LaunchRock, *Bottoms Up Forecast* and *Revenue Forecast*; Forecastr, *How to build a great forecast: key startup metrics and techniques*; ProductPlan, *AARRR framework*; Dave McClure, *Startup Metrics for Pirates* (2007); NI Business Info, *Financial forecasts for your business plan*; Start Up Loans, *What is a cash flow forecast?*; South Tyneside Council, *Prepare a business plan*. University sources for the funnel's stages are in 2.5.

## 3. Expected Sales by route to a sale (owner, 2026-12-15 10:03 UTC: "Yes")

The approved proposal "Financials, Channels and Expected Sales" (part C, with R1 to R8). Which sources the answers make is Questions 17, 7.5; this section owns what each source asks and works out. No new question: every figure below is a source's own, like today's.

| # | Part | Rule | Based on |
|---|---|---|---|
| R1 | Repeat customers: how often | "Comes Back" takes the Strategy Metric's frequency options (Interface 3: Weekly, Monthly, Quarterly, Semiannually, Annually) in place of Repeat Purchases Each; a regular is counted over the first year, so repeat sales a month = customers won a month x Buy Again (%) x purchases in a year (52, 12, 4, 2, 1): each month's new regulars buying through their year. **Built** (`REPEAT_FREQUENCIES`); answers saved before still read Repeat Purchases Each. | Lightspeed's e-commerce model: returning customers come from each month's earlier buyers |
| R5 | New visitors | Where the Offering has a Repeat customers source, Visitors / Month reads "New Visitors / Month" and its "i" says to leave out the regulars. **Built.** | Repeat purchases are never counted inside the first sale's rate (same) |
| C1, R8 | A line for each place | A Visitors source holds a line for each place where people buy (its Purchase channels): Visitors / Month and Buy (%). A place's visitors are typed once for the Segment; each Offering sold there types its own Buy (%). **Built:** the Estimated choice "By place" (only where the source lists a place); each place's figures sit in `inputs` as "visitors:<channel>", "buy:<channel>" (`placeKey`); typing a place's visitors writes them to every Offering's Visitors source by place that lists it, and a source switched to By place takes the visitors already typed. Blended figures stay for "Calculate". | Start Up Loans, *Sales forecasts*: sales split by channel; Forecastr: new customers counted once, split across streams |
| R6 | Stockists | A Retail & Wholesale place serving a business Segment asks Stockists, Orders / Month (each) and Units / Order in place of visitors. **Built:** a Retail & Wholesale place of a business Segment asks Stockists (typed once, as visitors), Orders / Month and Units / Order; sales = stockists x orders x units. | SBA, *What makes a new business forecast realistic?*: stores carrying it x units a store |
| C2, R2 | Shares of the feeders | Each channel in Channels That Bring Them may take a share (%) of the source's visitors or prospects; the place itself is one of them ("Found on Etsy"). Optional; read only by the cost per customer. | SBA: traffic split by source |
| C5 | After another Offering | Cross-sell Rate (%) of another Offering's sales (a dropdown of the Segment's other Offerings); sales a month = that Offering's expected sales x the rate. | Cross-sell rate = cross-sell conversions / customers (Wall Street Prep) |
| R7 | Capacity | Capacity / Month x Filled (%). **Built:** the founder types the capacity (places, seats, tables or appointments, which Capacity & Delivery does not count); where Capacity & Delivery gives the founders' hours over the hours a sale takes (`capacityCeiling`), that figure is the field's example and its "i". | ProjectionHub's capacity approach; IdeaBuddy's occupancy model |
| C6 | Adds no sales | A source at 0 says so under its figure. | |
| C8 | One term | A source's figure is "Sales a Month" ("New Clients a Month" where bought every month), its value the figure alone ("About 0.6"); "Expected Sales" is the sum only. **Built.** | Accessibility audit 2026-12-14 |
| C9 | Cost per customer | On each source: its channels' costs a month (Inventory, by channel; each feeder's share where typed) / the customers it brings a month, e.g. "About £3 to win a customer", plus the founders' hours on those channels (B8) as time. **Built** (`channelsMonthlyCost`, and `channelsMonthlyHours` for the hours): the running costs only (a month, a quarter / 3, a year / 12, every two years / 24), each card once; one-time and per-sale costs are not the cost of winning a customer. Two lines on the source: "Its channels cost about £48 a month." and "About £4.80 to win each customer." With B8, a third line: "Its channels take about 12 hours of the team's time a month." (section 1.5). | Indie Hackers founders' discussion (time is a cost); Brixx (cost per customer as a figure to watch) |
| C10 | Seasons | Built: a folded Seasons section under Assumptions, one cell a month as a percentage of a usual month (100 usual, 0 closed, 150 half as busy again; blank counts as usual; one "i" on January). Sustainability's volumes (steady and gradual) follow it; a month-by-month Offering keeps its typed figures. Closed months are 0. **D3 read (2026-12-16):** where a Profile of the Segment buys "Around seasons / holidays", Seasons starts open, and while no month is typed one line says "Its customers buy around seasons and holidays (Profiles): give the busy and the quiet months." Nothing is typed for the founder, as D3 names no month. | Start Up Loans: seasonality and closed periods; Forecastr's seasonality multiplier |
| C11 | What if | A line under Assumptions to the levers on Costs ("What it would take"). | Research 16, M7 |
