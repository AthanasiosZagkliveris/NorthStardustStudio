# 3. Business System — the pages and their specifications

Status: **index**, written 2026-09-27. The pages of the Business System (System 3 of the Foundation): its five sections, drawn on three pages (Sections 1 and 2 are one page, Foundation & Engagement; Sections 4 and 5 one page, Financials), the file that specifies each, the editor and the data module that build it, and what crosses between the pages.

**The Offering's answers since 2026-12-22** (the plan "Offering cards: Physical, Digital and Service"): O1, O2, O3, O3b, O6, O10, O14, O18 and O24 are retired, and the readers here read their successors: one sale (O25) and how they buy it (O28, O28f) for the terms, Customers Buy, Charged and Per; how they pay (O30) for the Payment Timing; how they get it (O29 and its follow-ups) for the channels; Ready From on the Sales Forecast for every Offering in place of O2. Questions 16, "Retired codes", maps each old answer to the new one; a mention of a retired code below is the design as it stood when written.

The sections are numbered 1 to 5 as the saved answer numbers them; the app's pages rail shows three pages: 1. Foundation & Engagement, which holds Sections 1 and 2, one Segment at a time, each Segment a chapter of two subchapters side by side, Business Foundation and Engagement (owner, 2026-11-20 13:28 UTC+2: "Segment - chapter, Business Foundation, and Engagement - subchapters") (layout rules section 13); 2. Infrastructure & Capability; and 3. Financials, which holds Sections 4 and 5 as one chapter, Financial Foundation (`PageGroups.ts`, `oneChapter`; Questions 20, section 11). Below, "Section 1" to "Section 5" name the five sections, and each file is named by the page it is drawn on (page-1 Foundation & Engagement, page-2 Infrastructure & Capability, page-3 Financials; owner, 2026-11-20 22:54 UTC+2: "Business has 3 pages"): a page's number in the rail is worked out when it is drawn, never kept (01-ai-collaboration-rules.md, "Read the app's structure by what a thing is"). Section 1's questions (the Segment's, the Profile's, the Competitor's, the Value Proposition's and the Offering's) are kept in Questions 12 to 16 (`05-questions/`), not here. Each file holds the requirement as the owner wrote it and, where the app does it differently, an **As built** section that wins. The layout of the pages (tiles, cards, measures) is not specified here: it is the rulebook's (`08-design/02-layout-rules.md`), and the page of Customer Engagement is its section 11. The open requirements for the pages are in Records 2, section 5.5; this folder says what the pages do, that one what they could do.

**The old page numbers.** The owner's requirements in these files were written when each section was a page of its own, and they keep those numbers: Page 1 is Section 1 (Foundation), Page 2 Section 2 (Customer Engagement), Page 3 Section 3 (Infrastructure & Capability), Page 4 Section 5 (Costs, Funding & Position) and Page 5 Section 4 (Revenue & Pricing). Every other text names the section.

## The pages

| Page | Title | Specification | Editor | Data and calculations (`src/framework/engine/`) |
|---|---|---|---|---|
| 1 (Section 1) | Foundation & Engagement: Foundation, the chapter Foundation | `01-foundation.md` | `BusinessFoundationEditor` | `AnswerBusinessFoundation.ts` |
| 1 (Section 2) | Foundation & Engagement: Customer Engagement, the chapter Engagement | `02-channels.md` (section 1), `03-customer-relationships.md` (section 2, with a worked example in section 18) | `BusinessEngagementEditor` | `AnswerBusinessFoundation.ts`, `DemandCapacity.ts` |
| 2 (Section 3) | Infrastructure & Capability | `04-infrastructure-and-capability.md` | `BusinessCapabilityEditor` | `AnswerBusinessCapability.ts`, `CardCompleteness.ts` |
| 3 (Section 4) | Financials: Revenue & Pricing, drawing the page's one chapter, Financial Foundation (its tiles: Questions 20, section 14) | `05-revenue-and-pricing.md` | `FinancialSustainabilityEditor` | `FinancialModel.ts` |
| 3 (Section 5) | Financials: Costs, Funding & Position, its two tiles, Costs and Funding, in that chapter (the records in the Workbook's Financial Documents, Questions 20 §14) | `06-costs-funding-and-position.md` | `FinancialFoundationEditor` | `FinancialModel.ts` |

The editors are in `src/components/interview/editors/`. Each page is one Structure of the System's content (`src/assets/system-answers/03_BusinessSystemAnswer.md`: Foundation, Customer Engagement, Infrastructure & Capability, Financial Foundation, Sustainability), so each is one editor, not a `MultiPart` of columns. The System is answered before the Strategy System: a founder describes the business before choosing a strategy for it.

Section 2 has three parts in the app, and only two are specified here: **1. Customer Channel** and **2. Customer Relationship**. The third, **Sales Forecast** (for each Offering, how its customers come, and so the expected sales), is described in Questions 17, 7.5 and laid out in `08-design/02-layout-rules.md`, section 11; Section 5 reads its figures.

## What opens the pages (owner, 2026-12-23 15:51 and 15:58 UTC+2; built with the plan "Segment card & Business System unlock", U1 to U4)

The Segment is part of Positioning, so the Business System opens only once Identity holds the minimum it reads (`src/framework/engine/BusinessUnlock.ts`).

| Pages | Wait for (in Identity's words and order) |
|---|---|
| 1, Foundation & Engagement (Sections 1 and 2) | **List A:** Country; Activities (a first row with a code or a name); Seller & Buyer Relationship; Buyer's Life-Stage (B2C) or Audience Specialisation & Scale (B2B); Buyer's category for each relationship; for a Proxy or Dual-Intent buyer, Buyer & End User relationship and, for a B2C one, End User's Life-Stage (set for the founder where only one fits). |
| 2 and 3, Infrastructure & Capability and Financials (Sections 3 to 5) | **List B:** list A, then Legal Form and Founders & Ownership (a named founder). |

- **The System's tile** (System Selection) waits while page 1 waits: flat and muted (Interface 4, R12, the master tile's row), its name read with "Answer ... in Identity first.", and where it has room it lists the answers under "Answer first", each a link to its Identity tile. A press opens page 1's waiting page.
- **A waiting page** (`BusinessWaiting.tsx`) stands in place of the page's content, whatever opened it (the tile, Continue, Search, the Pages rail, a link): one line, "Answer X, Y and Z in Identity first.", then one row per answer with **Go there**, which opens its Identity tile (`goToReviewPlace`, as the Review's items do).
- **Nothing is removed:** answers given before stay saved and show again, as they were, once Identity holds the list again.

## What crosses between the pages

1. **Offerings** are defined on Section 1 and referenced, by id and never copied (an Offering removed is unticked on every card that ticks Offerings -- Section 2's channels, Section 3's cards, the Legal Entity's expenses -- when the System is next saved: owner, 2026-11-19; `offeringRemoval.ts`), by Section 2 (channels and relationships), Section 3 (every card of Offering's Capability is linked to Offerings), Section 4 (revenue streams) and Section 5 (Offering costs). The pages read Section 1's value directly; `dynamicSource` is not used inside the Business System (it serves other Systems' columns, as the Finance System's below).
2. **Journey Stages** are the same five on both sections of Section 2: Discover (stored as `discovery`), Evaluation, Purchase, Delivery, Support & Follow Up.
3. **Section 3's cards link to one another by id** (a resource to the activity it needs and to its partner or supplier; an activity to its performers and resources). **Section 3's costs are read by Section 4**, and the channel expenses of Section 2 create cards on Section 3.
4. **Section 5 reads Section 4** (Questions 20, section 11): Costs, Funding & Position (Section 5) reads Revenue & Pricing (Section 4) for the revenue its Funding Need and Break Even count; Section 4 reads Section 1 for the Offerings, Section 2 for the Expected Sales and Section 3 for the capacity and the cost of each sale. Each page reads only the pages before it.
5. **The Legal Entity feeds Section 5's costs** (its expenses and its founders), and **its country sets the currency** of Section 3's prices and of every total: the two cross-System reads. The currency is resolved in `src/pages/Conversation.tsx` (`organisationCurrency`) and handed down; it is the one currency of the app, its symbol in each money field's label and never chosen (owner, 2026-11-29 21:11 UTC+2: "Currencies -yes apply the changes"; Research 15).
6. **Section 5's fees read Section 2's Purchase channels** (owner, 2026-11-17 09:09 UTC+2, option (a): "Fees follow where they pay"): a fee is charged where the customers pay, each Offering's revenue (Section 4) shared equally among the Purchase-stage subchannels that serve it, the founder's own sales through the Segment's payment services; a commission, on the Customer Sources that name it (Questions 17, section 5).
7. **The Opening Date** (Identity, Organisation tile) and the **Settings** (`/settings`) feed Sections 3 to 5; the plan's start month is worked out, never typed (Section 4, "As built").
8. **The Workbook records what the pages work out** (Questions 20, section 14; owner, 2026-11-20 20:46 UTC+2): its **Business Documents** (Business Plan, Business Model Canvas) and, under them, its **Financial Documents** (Financial Forecast with its cash charts, Funding Request, Financial Plan), each a tab, exported as Markdown and PDF (the Forecast as CSV too); the Business Plan's export ends with the Financial Documents as its appendix (owner, 20:47). The pages ask; the documents record.

### What each later page reads from Section 1 (owner, 2026-11-08)

The one owner of this map: each row is one input a later page needs, where Section 1 asks it, and its status. **Read**: the later page reads the Section 1 answer. **Starts from**: the later page starts its own field from the Section 1 answer (the starts, below). **Asked, not read**: Section 1 asks it but the later page does not read it (it may ask again). **Missing**: no question asks it. The questions' own "Comes from / Read by" lines in Questions 12 to 14 and 16 link here for what concerns Sections 2 to 5; this table is by later section. No question is added here.

| Later page | Input it needs | Section 1 question | Status |
|---|---|---|---|
| 2. Channels | The Segments and Offerings (ids, names) | Segment, Offering cards (names) | Read |
| 2. Channels | Segment, Profile, Offering reference columns | The boxes' Notes | Read (Notes only); the choice answers (Questions 12 `reach`, `setting`, `pay`, `discover`; Questions 13 A to D; Questions 16 O6, O14, O15; O7, O16 and O17 until 2026-12-17): asked, not read |
| 2. Channels | Journey-stage proposals (Questions 17, 7.4) | Questions 12 `discover` (and Box 4, 3a), `setting`, `marketplaces`, `shops`, `pay`, `authorise`; Questions 13 C2 to C4, D1; Questions 16 O1, O6, O20 to O22 and the Segment's Support & Communication (help, keep; O7 and O23 until 2026-12-17) | Read: each makes its channel (`journeySuggestions`, `withAnswerChannels`; Questions 17) |
| 2. Channels | Channel order (comfort, reach, industry) | Questions 12 Box 4 Q1, Box 2 Q1, Box 3 Q4 | Read in part: a Segment in one city puts In Person and Community first; comfort and reach order Box 4, 3's options (2026-11-16); the industry is not read |
| 2. Channels | Physical Delivery and Retail & Wholesale hidden without a physical item (Questions 2, 11.7) | Offering Type; Questions 16 O1 | Read (below) |
| 2. Relationships | Which Profiles each Offering serves | Questions 16 Functional Needs Addressed (by need id) | Read |
| 2. Relationships | Relationship type suggestion | Questions 13 D2, C3; Questions 16, Support & Communication, 1 (O7 until 2026-12-17); Questions 12 `authorise` | Read (`autoRelationshipTypes`) |
| 2. Sales Forecast | Customers Buy, one sale at a time or every month (Questions 17, 7.5) | Questions 16 O3 | Read: set by O3 and shown read-only where O3 says one-off or recurring; asked where it does not |
| 2. Sales Forecast | The tender row, the repeat row, the time to buy | Questions 12 Box 4 Q9 (`authorise`), Box 4 Q6 (`path`) (Questions 16 O17 until 2026-12-17) | Read (`demandSuggestions`, `monthsToClose`) |
| 2. Sales Forecast | Expected customers against the market size | Questions 12 Box 5 Q1 | Read: the market-size check under Expected Sales, a check, never a cap (2026-11-17; Questions 18, 2.6) |
| 3. Delivery | The Offerings | Offering card | Read |
| 3. Delivery | Delivered, per unit or every month (Questions 2, 10.1) | Questions 16 O3 | Starts from |
| 3. Delivery | Calendar Time (weeks) | Questions 16 O15 | Starts from |
| 3. Delivery | Constraints (what the customer provides) | Questions 16 O10 | Asked, not read: the Constraints box (DV5) retired on 2026-11-17 for What can hold up delivery? (DV12), which O10 does not start (W3's ticks, Questions 2, 10.1, are not built) |
| 3. Capacity and resources | Every card linked to an Offering | Offering card (ids) | Read |
| 3. Capacity and resources | Delivery vehicles, stock and logistics hidden without a physical item (Questions 2, 11.7) | Offering Type; Questions 16 O1 | Read (below) |
| 5. Costs, Funding & Position | Each Offering's costs | Offering card (ids) | Read |
| 5. Costs, Funding & Position | Stock, cost of goods and shipping lines | none of its own | Section 5 has no such line of its own: they are the costs of Section 3's cards, so they follow what Section 3 shows |
| 4. Revenue streams | One stream per Offering | Offering card (ids) | Read |
| 4. Pricing | Charged (the revenue model is read from it, Questions 2, 10.2) | Questions 16 O3 | Starts from |
| 4. Pricing | Payment Timing | Questions 16 O3, second row (O3b) | Starts from |
| 4. Pricing | Packages or tiers | Questions 16 O14 | Asked, not read: waits for Revenue & Pricing, step 7 (Questions 20, section 11); Made to order already skips DV9 |
| 4. Pricing | The price; the pricing basis; whether the price includes tax | none | Missing on Section 1 by design (Questions 2, 10.2): Section 4 asks the price; the basis and tax are asked nowhere |

**The starts** (`offeringStarts`, `src/framework/engine/answers/EffectiveAnswers.ts`, which reads the Offering's answers as its card shows them). A later page shows them on an Offering's card it has not saved yet, and saves them with the first thing written on that card; from then on the later page's own answer wins and a change on Section 1 no longer moves it. A card not saved holds no figures, so a start never changes a calculation by itself. The starts narrow nothing: every option of the later field stays.

| Section 1 answer (O3) | Customers Buy (Section 2) | Delivered (Section 3) | Charged (Section 4) |
|---|---|---|---|
| One purchase; Per session / per hour; Rent / hire; Commission on each sale | One sale at a time | Per unit | Per sale |
| A project or contract | One sale at a time | Per unit | Per project |
| A subscription / membership; A monthly retainer; Pay as they go | Every month, until they cancel | Every month | Monthly |
| A licence | Every month, until they cancel | Every month | Annually |
| Free to them, or no answer | no start | no start | no start |

- **Calendar Time** (Section 3, weeks, for an Offering delivered per unit) from O15, the band's upper end less the sending (O20, about a week by post, courier or a fulfilment service; a week at least; (owner, 2026-11-17 08:38: "Bugs plus the first batch" of the review)): Within a week → 1; One to four weeks → 4 (3 by courier); One to three months → 13; Straight away and Longer start nothing.
- **Payment Timing** (Section 4) from O3b: Before they get it → Upfront; A deposit, then the rest → Split; When it is done / delivered → On completion; On invoice terms → On completion (the months after are the user's); In instalments / monthly → Milestones where the charge is paid once, and When earned (the default, so no start) where it is monthly or annual.
- Questions 2, 10.2 proposed Per sale for Pay as they go; it is Monthly here, as Section 2's start makes it a monthly purchase, so the two pages agree.

**Without a physical item** (Questions 2, 11.7; `noPhysicalOffering`): when Section 1 has Offerings and none has a physical item (each one's Type is Service, or its form, O1, is A digital file, An app / online tool, Online access, A live online session, Project work or An ongoing service), Section 3 hides, in the Offering's Capability, the Vehicles category (Delivery Vehicles, Delivery Running Costs) and the Materials & Inventory category (Materials & Stock) from the Resources and from a card's Category list, and Logistics & Fulfilment from the Partners & Suppliers' groups and their "i"; Section 2 hides the Physical Delivery and Retail & Wholesale channels, as tiles and in the Channel list, where the Segment has no channel under them (`channelCategoryHidden`, 2026-11-09). Each is hidden only while it holds no card, so no cost is ever hidden; nothing is deleted, and each shows again when an Offering's Type or form changes. An Offering with no Type or form yet counts as possibly physical.

**Required today** (`OpenItems.ts`): one named Segment with a named Profile, one named Competitor and one named Offering (in any Segment), and the Value Proposition text of each named Segment. Once those are there, each named Segment with no named Offering and no named competitor of its own is an open item, and so is each Offering with no Type ("Type: not chosen yet") or no O3 answer ("the terms they pay on: not chosen yet"), as the later pages read them. No question on a Section 1 card is otherwise required, and no card marks a field as required. The required answers of Questions 2, 6.9 are undecided. Gap left for the owner: the Functional Needs Addressed are read later but not required.

### Known gaps (the whole-app check, 2026-11-16; open, each waits for the owner's decision)

Each is one place where two answers can disagree, or an answer goes unread; the fix is the owner's choice of which answer owns the fact.

- **O15 and Delivery's Calendar Time (DV4)** can disagree: O15 only starts DV4, and a saved Delivery card no longer follows it. Since 2026-11-17 the Delivery card says so where making and sending take longer than O15 allows (Questions 19, 10).
- **I11 (Market Structure)** is mapped but read by nothing beyond the export: single-sided in the first version, so no question needs it yet (Questions 2, I11).

**Closed 2026-11-18 (the review's second batch):** A8 and End user, 8 (A8 is retired, End user, 8 owns it; the gap was drift, owner, 2026-11-17); O10 read by nothing (it names the in-person delivery channel); Box 1, 7 read by nothing (it orders O3).

**Closed 2026-11-17 (the open decisions and gaps, Groups 4b and 4c):** reach and O6 (the note under O6, Questions 16); K1 to K10 (the Business Plan's competitor table, and K2's opening, Questions 14).

### Known gaps in the checks (2026-11-17; older than the branch feat/owner-points-2026-11-16b, reported, the baseline unchanged)

Replaced: the baselines were rewritten on 2026-11-22 (Records 1); today's counts are in Records 2, Open now. The counts below are the record of 2026-11-17.

- **The full layout check** (`tools/scripts/layout-check/run.mjs` without `--quick`, light and dark, the floating cards opened) finds 150 on Infrastructure (the Activity's Responsible 4.6px off the 12px gap, 68; the floating cards at 768px, 29 on their tile row, 10 out of the window, 8 not opening; the founder card's Start date margin and cells, 29; an activity resource's x 8px from its cell, 3; the + box focus at 768px, 3), 36 on Legal Entity (a floating card over its dialog's tiles at 768px, 16; the + box stroke, 10; the Sales Tax row's tick and "i", 6; a list over its + box, 4) and 91 on Foundation (a floating card off its anchor's centre at 1920px, 48; K5's sub-picker cut, 18; the + box stroke, 15; the cards at 768px, 10). Customer Engagement and Sustainability: none.
- **The library runner** (`tools/scripts/library/run.mjs`): the Dropdown's hug sample (482px against 113, 126), the Fold arrow (its triangle measured 0 x 0, 792) and the Back button (its rail sample under another's pointer area: the run stops). The page could not be measured from 2026-11-16 20:22 until 2026-11-17 (a variant with no sample).

## Section numbers past 5 are retired

The System is exactly Sections 1 to 5. Answers keyed to Sections 6 to 14 (the nine pages of an earlier version: Business Plan, Business Model, Revenue Model, Revenue Matrix, Product Register, Customer Profiles, Competitor Analysis, Pricing Strategy, Revenue Roadmap) are not shown by any page. `StorageService.retireLegacyBusinessPages` runs once per Organisation (flag `legacyBusinessPagesRetired`): it moves whatever was answered on those Sections out of the Business System into the Organisation's `retiredBusinessResponses`, set aside rather than deleted, so no page later given one of those numbers can open showing them, and it puts a reader last seen on one of them on Section 5, which opens Financials. Anything that looks for one of these pages must find it **by title or Answer Structure, never by number**; the shared Product Register binding in `src/pages/Conversation.tsx` binds only the Product Development System's Register.

**The Finance System's Revenue Stream column** (owner, 2026-11-21 21:36 UTC+2: "fix whatever is not correct") reads `Dynamic Field (Business System / Revenue & Pricing: Revenue Streams)`: its options are Section 4's Revenue Streams, each by its Offering's name (`bespokeDynamicOptions`, `src/framework/engine/answers/dynamicSources.ts`). It pointed at the retired Revenue Model page until then, and offered nothing.
