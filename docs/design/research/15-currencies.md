# 15. Currencies: one currency, set by the country of registration

Status: **research**, written 2026-11-29. How similar apps handle currencies, the practice most used, how the country of registration sets the currency in the six countries of the first version, how an occasional cost paid in another currency can fit, and a recommendation for removing the currency field and its list of currencies. Nothing in the app is changed by this document. Asked by the owner on 2026-11-29 (17:51 UTC+2): "Do online research, and check: 1. Similar apps how they deal with the currencies. 2. Generally best and the most popular ways. 3. How the country of registration ... effects the selection of a currency in the app. 4. If a few specific expenses are related to other currencies ... how these expenses (currency) could fit in the app. 5. The idea is to remove the currency field, and all the different currency options."

Related: the Business System's specifications (README, item 5; Section 3, section 10; Section 5, "Currency"), Identity System Definition (Country), Interface 1 (`CurrencyPicker`), Research 2 (R10.5, "Currency override"), Records 2 (A7, I9), Questions 4 section 3 (the six countries).

## 1. What the app does today

| Place | What it shows | Where it is written |
|---|---|---|
| The Legal Entity's **Country** | Sets the organisation's currency (`countryCurrency`, one currency per country in `COUNTRIES`, 188 countries). Changing the country changes the currency. | Identity System Definition, Country; Business System README, item 5 |
| The **cost row** of a Resource, Partner, Supplier or Provider card and of Delivery's resources (Section 3, Infrastructure & Capability) | `[Qty] [Price] [currency] ... [Frequency]`: a searchable dropdown of **144 currency codes** (every currency of the 188 countries), defaulting to the organisation's | Section 3, section 10; AI 9, "The cost row"; Interface 1, `CurrencyPicker` |
| A **money Metric** of the Strategic Period (Strategy System) | The same picker beside a Currency Unit | AI 6, `metric-unit` |
| The **Channel Fee Table** (Global Settings) | Each provider row has its own currency for its fixed fee per order; a fixed fee in another currency is left out of the totals, with a note | Settings README, "What a row is"; `foreignFixedFee` |
| The **Financials' Costs** and every total | In the organisation's currency. A price in another currency is listed, flagged "Other currency: not counted", and **left out of every total**: there are no exchange rates | Section 5, "Currency" |
| Labels that cannot be changed | Show the currency's mark in the label: "Salary (£)", read aloud as "Salary (GBP)" (`labelWithCurrency`, `nameWithCurrency`) | Interface 1; `Currencies.ts` |

Two open items already point at this: Records 2, **A7** (an organisation-level currency, or a stated rate for cards of another currency) and **I9** (Inventory totals per currency). Today a founder who picks another currency on a card makes that cost **vanish from the totals**: the Funding Need and the Break Even are then too low, without the founder noticing unless they read the flag.

## 2. How similar apps handle currencies

| App | Kind | One currency or per line | Set where, and can it change | Costs in another currency | Source |
|---|---|---|---|---|---|
| **Upmetrics** | business plan | One per company | Company Details, "Country & Currency": choosing a country sets its currency; also Finance Forecasting > Settings. Changeable; the change "applies to all financial reports and projections" | Not offered | [1][2] |
| **Bizplan** | business plan | One per plan | Finance > Settings: the founder types a **country** and the currency follows; changeable "at any time" | Not offered | [3] |
| **ProjectionHub** | financial projections | One per business | Business Info, "Business Currency" (USD, EUR, GBP, INR, AUD, CAD) | Not offered | [4] |
| **Brixx** | financial projections | One per plan | Chosen when the plan is created; shown in "the plan's inputs, reports and dashboard"; the symbol can be changed later | Not offered | [5] |
| **OnePlan** | financial planning (enterprise) | A default currency (USD) | Advanced settings | Other currencies converted by **exchange rates the user types**, each with start and end dates | [6] |
| **Wave** | bookkeeping | One per business | Recommended from the business's location at set-up; "cannot be changed once set"; USD and CAD only | Not in the plan's figures | [7] |
| **QuickBooks Online** | bookkeeping | A home currency; Multicurrency is an option to turn on | Set automatically at set-up; "Once multicurrency is turned on, you can no longer change your home currency" | Each supplier or account has one currency; a bill is entered with "the exchange rate your bank provides" and converted to the home currency | [8] |
| **Xero** | bookkeeping | A base currency; multi-currency on the higher plan only | Set "when you set up your Xero account"; users report it can be changed only by starting again | Rates fetched hourly and applied, with an override on any transaction | [9][10] |

**What this shows.** Every **business-plan and projection app** read (Upmetrics, Bizplan, ProjectionHub, Brixx) keeps **one currency for the whole plan**, set once (most often from the country), with **no currency on a line**. Per-line currencies appear only in **bookkeeping** apps (QuickBooks, Xero) and in an enterprise planning tool (OnePlan), and there they always come with an **exchange rate**, so that every line is still converted into the one home currency before it is added up. No app read lets a line keep another currency and leave it out of the totals, as Tiles does today.

## 3. The practice most used

1. **One currency for the organisation** (the home, base or functional currency), taken from where it is registered and set once. Accounting standards say the same: a company keeps its books in its **functional currency**, the currency of its "primary economic environment" (in Ireland written into law, s.402 TCA 1997), and translates each foreign amount into it at the rate of the day it arises [11][12].
2. **Every figure of the plan in that currency**, so that totals, the Funding Need and the Break Even add like with like [1][3][5].
3. **A foreign amount is converted, never left out.** Where a tool accepts another currency it converts it at once, with a rate typed by the user (QuickBooks, OnePlan) or fetched (Xero) [6][8][9].
4. **The currency is shown, not chosen**, wherever it cannot change: its symbol by the amount or in the label, and its ISO code for screen readers. Tiles already does this for the Salary ("Salary (£)").

## 4. The country of registration, in the six countries

In each of the six countries the accounts and the tax figures are kept in the national currency, and an amount paid in another currency is **converted into it**; every tax authority accepts a reasonable rate (the bank's, or an average it publishes) when it is used consistently.

| Country | Currency | The rule | The rate accepted | Source |
|---|---|---|---|---|
| United Kingdom | GBP (£) | Profits are worked out in sterling from accounts under UK GAAP; foreign payments are translated into sterling | London closing rates, "an exchange rate quoted by their bank", or HMRC's monthly average rates; any rate used consistently | [13][14] |
| Ireland | EUR (€) | The functional currency is the currency of the company's primary economic environment, the euro for an Irish trader | The spot rate on the day of the transaction; for capital allowances, the Central Bank of Ireland rate on the day the cost "becomes payable" | [11][12] |
| United States | USD ($) | Tax amounts are expressed in US dollars; the functional currency is generally the dollar | "The exchange rate prevailing when you receive, pay, or accrue the item"; the IRS publishes yearly averages | [15] |
| Canada | CAD (CA$) | Tax results are worked out in Canadian dollars (s.261(2)); a corporation may elect another functional currency (USD, EUR, GBP, JPY, AUD) on Form T1296, which a start-up rarely does | The Bank of Canada rate of the day, or another source used consistently; an average in some cases | [16] |
| Australia | AUD (A$) | Every tax amount in a foreign currency is translated into Australian dollars | The rate at the time the cost is incurred or paid; average rates are often allowed | [17] |
| New Zealand | NZD (NZ$) | Amounts are converted into New Zealand dollars for income tax and GST | Inland Revenue's published rates; "for most purposes, we accept the mid-month rate" for any day in that month | [18] |

**What it means for Tiles.** The country of registration fully decides the currency: a founder registered in any of the six never needs to choose one, and the app already works it out (`countryCurrency`). The same holds for **Other**: the founder still picks the real country, and its currency follows. The one exception (a Canadian corporation's functional-currency election) is a tax election made with an accountant, not a choice for a start-up plan.

## 5. A cost paid in another currency, without a currency field

Typical cases: a software subscription billed in US dollars to a UK founder, a supplier in the euro area for an Australian founder, a channel fee charged abroad.

| Way | What the founder does | For | Against |
|---|---|---|---|
| **A. Typed in the home currency** | Types what the cost comes to in their own currency, as the bank statement or the card shows it; the "i" of Price says so | What every business-plan app does (section 2); what every tax authority accepts (section 4: the bank's rate is accepted); no new field; every cost counted | The founder converts once by hand; a rate change is not followed |
| B. Original amount and a rate | Ticks "Paid in another currency", types the amount and a rate; the app converts | What QuickBooks and OnePlan do [6][8] | Three more fields on a row the phone already wraps (AI 9, the cost row); a rate the founder must still find |
| C. Rates fetched live | Picks a currency; the app fetches the day's rate | What Xero does [9] | A rate service and the network for every page; figures that move day to day in a plan that is an estimate; Xero keeps it for its higher plan |

**The exchange risk** (the rate moving after the plan is made) is the same kind of uncertainty as any estimated cost: the Global Settings' contingency rates already cover estimates, and the founder can price a foreign cost a little higher. Nothing more is needed for a plan.

## 6. Recommendation

**Remove the currency field and the list of currencies (way A).** Every amount in the app is in the organisation's currency, set by the Legal Entity's Country and shown, never chosen:

1. **The currency's symbol stands in the label of every money field** (owner, 2026-11-29 19:03 UTC+2: "Also place next to the cost/price or salary the relative currency symbol"; one way for every field (owner, 2026-11-30 07:16 UTC+2: "Use the currency symbol. Generally keep consistency on presenting similar fields", then "In the label")): the organisation's symbol (£, €, $, CA$, A$, NZ$; `currencyMark`) after the label, "Price (£)", "Deposit (£)", "Salary (£)", "Capitalisation limit (£)", and in a money column's heading, "Cost (£)" (`labelWithCurrency`); a screen reader hears the code, "Price (GBP)" (`nameWithCurrency`). The code itself is never shown, in a label, a heading or a placeholder. The cost row becomes `[Qty] [Price (£)] [Frequency]`: the currency picker goes, and the Frequency takes the room it leaves.
2. **A money Metric** of the Strategic Period shows the organisation's currency in its Unit's label, "Unit (£)", with no picker.
3. **The "i" of Price** gains one point: "A cost paid in another currency: type what it comes to in [pounds], as your bank shows it." (Interface 9, wording for the owner.)
4. **The Channel Fee Table's** row currency follows the row's country, so a fixed fee is no longer left out for being foreign.
5. **The rule "Other currency: not counted"** goes, with `CurrencyPicker`, `CURRENCY_CODES` and `CURRENCY_SEARCH_ALIASES`; Records 2 **A7** and **I9** are closed by it.
6. **Answers already saved with another currency** (the Beta opened on 2026-11-28, so very few): the amount is kept and counted in the organisation's currency from then on. The owner may prefer a one-time Review item listing those cards.

**Why.** It is what every business-plan app read does (section 2), what the law of all six countries expects (section 4), it ends the costs that drop silently out of the totals (section 1), and it removes a field from the busiest row of the app. Way B can be added later, if the Beta founders ask for it (Research 8 could ask); it is written here as a future option, not planned.

**What it changes, for a later brief** (code waits for the owner's decision): `useCapabilityCardFields.tsx` (the cost row), `StrategicPeriodEditor.tsx` (the Metric), `fields/CurrencyPicker.tsx`, `financial/Currencies.ts`, the "Other currency" checks in the Financials and the Inventory, `foreignFixedFee` (Global Settings), and the documents that describe them: Section 3 section 10, Section 5 "Currency", the Settings README, AI 9 (the cost row), Interface 1, Library 2 and 4 (FLD.011), Research 2 (R10.5).

## 7. What the owner decided

Applied (owner, 2026-11-29 21:11 UTC+2: "Currencies -yes apply the changes"): section 6, items 1 to 5; saved answers with another currency counted in the organisation's currency (item 6, without a Review item).

Then one way for every money field (owner, 2026-11-30 07:16 UTC+2: "Use the currency symbol. Generally keep consistency on presenting similar fields", then "In the label"): the symbol in the label, never after the box and never the code (item 1).

## 8. Sources

1. Upmetrics (n.d.) *How to change the currency in your business plan?* Available at: https://help.upmetrics.co/article/226-how-to-change-currency-for-your-business-plan (Accessed: 29 November 2026).
2. Upmetrics (n.d.) *How to change the currency in your business plan?* (Help Scout copy). Available at: https://business-plan.helpscoutdocs.com/article/403-how-to-change-the-currency-in-your-business-plan (Accessed: 29 November 2026).
3. Bizplan (n.d.) *International settings*. Available at: https://www.bizplan.com/support/international-settings (Accessed: 29 November 2026).
4. ProjectionHub (n.d.) *New ProjectionHub feature: multiple currencies*. Available at: https://blog.projectionhub.com/new-projectionhub-feature-multiple-currencies (Accessed: 29 November 2026).
5. Brixx (n.d.) *Change currency*. Available at: https://support.brixx.com/articles/change-currency (Accessed: 29 November 2026).
6. OnePlan (n.d.) *Financial Plan advanced settings*. Available at: https://support.oneplan.ai/hc/en-us/articles/4408030088717-Financial-Plan-Advanced-Settings (Accessed: 29 November 2026).
7. Wave (n.d.) *Why can't I change my business currency?* Available at: https://support.waveapps.com/hc/en-us/articles/208621316 (Accessed: 29 November 2026).
8. Intuit (n.d.) *Turn on and use multicurrency in QuickBooks Online*. Available at: https://quickbooks.intuit.com/learn-support/en-global/help-article/chart-accounts/turn-use-multicurrency-quickbooks-online/L3D099eZQ_ROW_en (Accessed: 29 November 2026).
9. Xero (n.d.) *Multi-currency accounting software*. Available at: https://www.xero.com/accounting-software/use-multiple-currencies/ (Accessed: 29 November 2026).
10. Xero Product Ideas (2023 to 2026) *Organisation settings: change base currency* (users' request, not Xero's documentation). Available at: https://productideas.xero.com/forums/939198-for-small-businesses/suggestions/48977447-organisation-settings-change-base-currency (Accessed: 29 November 2026).
11. Ireland (1997) *Taxes Consolidation Act 1997*, section 402. Available at: https://www.irishstatutebook.ie/eli/1997/act/39/section/402/enacted/en/html (Accessed: 29 November 2026).
12. PwC Ireland (2017, updated 2024) *The taxation of foreign-currency transactions in companies*. Available at: https://pwc.ie/services/tax/publications/taxation-of-foreign-currency-transactions-in-companies.html (Accessed: 29 November 2026).
13. HM Revenue & Customs (n.d.) *BIM39515: foreign exchange: exchange rate for tax purposes*, Business Income Manual. Available at: https://www.gov.uk/hmrc-internal-manuals/business-income-manual/bim39515 (Accessed: 29 November 2026).
14. HM Revenue & Customs (n.d.) *CFM12070: exchange rates used in company accounts*, Corporate Finance Manual. Available at: https://www.gov.uk/hmrc-internal-manuals/corporate-finance-manual/cfm12070 (Accessed: 29 November 2026).
15. Internal Revenue Service (n.d.) *Foreign currency and currency exchange rates*. Available at: https://www.irs.gov/individuals/international-taxpayers/foreign-currency-and-currency-exchange-rates (Accessed: 29 November 2026).
16. Canada Revenue Agency (n.d.) *Income Tax Folio S5-F4-C1, Income tax reporting currency*. Available at: https://www.canada.ca/cra-income-tax-reporting-currency (Accessed: 29 November 2026).
17. Australian Taxation Office (2016) *Translation (conversion) rules*. Available at: https://ato.gov.au/business/foreign-exchange-gains-and-losses/translation-(conversion)-rules (Accessed: 29 November 2026).
18. Inland Revenue (2026) *Overseas currency conversion to NZ dollars*. Available at: https://www.ird.govt.nz/managing-my-tax/overseas-currency-conversion-to-nz-dollars (Accessed: 29 November 2026).
