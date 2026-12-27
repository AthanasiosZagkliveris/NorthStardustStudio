# 19. Capacity & Delivery: the tile

Status: **specification**, written 2026-11-15. Capacity & Delivery: the Delivery tile of Business Capability (Offering's Capability) renamed, with Research 7's seven additions (Research 7, section 4) on the Delivery card, in the Delivery dialog and in Sustainability's check, with existing components only, a proposal for the Lumen & Loom Studio example (section 7) and the decisions. Built in part: the rename (section 1), the Skills band (section 9), the band's ceiling, its lines and the people's own bars (sections 4 and 10), DV1 as O3's record, DV6 to DV13 (section 10; DV12 and DV13 replace the retired DV5), the lead-time note on the Delivery card (section 10, Group 4b) and the Lumen example's option A (section 7); still to build: Sustainability's check (section 5). The dates of each step are in the log.

**The Offering's answers since 2026-12-22** (the plan "Offering cards: Physical, Digital and Service"): O1, O2, O3, O3b, O6, O10, O14, O18 and O24 are retired, and the readers here read their successors: one sale (O25) and how they buy it (O28, O28f) for the terms, Customers Buy, Charged and Per; how they pay (O30) for the Payment Timing; how they get it (O29 and its follow-ups) for the channels; Ready From on the Sales Forecast for every Offering in place of O2. Questions 16, "Retired codes", maps each old answer to the new one; a mention of a retired code below is the design as it stood when written.

Related: Research 7 (the research and the seven additions), Questions 18 (Sales Forecast, seasons from D3), Questions 16 (the Offering card: O1, O3, O10, O15), Questions 17 (Customer Engagement: the subchannels and the journey stage Delivery), Questions 20 (the Financial pages), Questions 1, section 11 (the form of a tile document), Questions 6 (the register); `src/components/interview/editors/capability/useCapabilitySections.tsx` (the tile), `src/components/interview/editors/capability/useCapabilityActivityAndDelivery.tsx` (the dialog and the cards), `src/components/interview/editors/BusinessCapabilityModel.ts` (`DELIVERY_HELP`), `src/framework/engine/DemandCapacity.ts` (`founderDeliveryHours`, `capacityCheck`), `src/framework/engine/export/ExportRenderers.ts` (`capacityBlocks`, the Business Plan's Operations, Capacity).

**Contents**

- [1. The rename](#1-the-rename)
- [2. What the tile is](#2-what-the-tile-is)
- [3. The Delivery card, one for each Offering](#3-the-delivery-card-one-for-each-offering)
- [4. The Delivery dialog: the Capacity band](#4-the-delivery-dialog-the-capacity-band)
- [5. Sustainability: "Can the Expected Sales Be Delivered?"](#5-sustainability-can-the-expected-sales-be-delivered)
- [6. Order of building](#6-order-of-building)
- [7. The Lumen example: Weaving Workshops sold through the Online Store](#7-the-lumen-example-weaving-workshops-sold-through-the-online-store)
- [8. Decisions for Thanos](#8-decisions-for-thanos)
- [9. The Skills band (LC1), built 2026-11-16](#9-the-skills-band-lc1-built-2026-11-16)
- [10. Built 2026-11-17: the band, the card, and what can hold up delivery](#10-built-2026-11-17-the-band-the-card-and-what-can-hold-up-delivery)
- [11. Decided 2026-11-18: the order a founder thinks in](#11-decided-2026-11-18-the-order-a-founder-thinks-in)
- [12. The Delivery card: the first design](#12-the-delivery-card-the-first-design)

## 1. The rename

- **Built:** the tile (`useCapabilitySections.tsx`, the tile with id `delivery`) and its dialog are titled **Capacity & Delivery**. The dialog's first part is the founders' capacity (and, with this proposal, the planning ceiling, the deliverable sales and when to add help); the cards below hold each Offering's delivery. The new name says both.
- **The floating card keeps "Delivery"** as its caption (the tile's `group`): it holds one Offering's delivery only **[decision 1, built as recommended]**.
- **It also separates the tile from the journey stage.** "Delivery" is also a stage of the customer journey on Customer Engagement (Questions 17). "Capacity & Delivery" on Business Capability reads as its own place.
- **What changes with it:** the tile's `title`, the dialog's heading, `DELIVERY_HELP.section`'s first line ("How much the founders can deliver, and how each Offering is delivered: …"), the tests that open the tile by name (`BusinessCapabilityEditor.test.tsx`, `openTile("Delivery")`), the examples' golden files, Interface 8 (help texts) and the Infrastructure & Capability specification. The tile's id (`delivery`), its anchor (`section-offering-delivery`) and the saved data (`capability.delivery`) stay as they are, so saved work opens unchanged.

## 2. What the tile is

- **Where:** Business System › Infrastructure & Capability › Offering's Capability, beside Activities and Partners & Suppliers.
- **The tile (closed):** its title and a link for each Offering; a link opens that Offering's Delivery card alone, floating; the rest of the tile opens the dialog. Unchanged.
- **The dialog, in order** (section 11, owner, 2026-11-18 10:38):
  1. **The Delivery tiles** (`CardBoxes`, one tile for each Offering, its `BusinessCard` floating from it). Each tile says how it is delivered and the hours it takes. Section 3 adds to the cards.
  2. **Capacity**, under its band (`DialogSectionBand`): the founders' delivery capacity line, the per-founder list, and each founder's month at the expected sales (the `delivery-budget-table` and its bar). Sections 4.1 to 4.4 add to it.
  3. **Skills**, under its band (section 9).
- **Components used:** only the ones the dialog and card already use: `BusinessCard`, `BusinessField` (side rows), `OptionPicker`, `NumberCell`, `OptionalNote`, `InfoText` with `InfoNote`, the `delivery-budget-table`, the `delivery-budget-bar`, `delivery-muted` lines and `CardBoxes`. The one addition to a look is a mark on the bar at the planning ceiling (section 4.1), made in the bar's own shared style **[decision 2]**.

## 3. The Delivery card, one for each Offering

The card's questions in the card's order, with proposed codes. The card has no codes yet (Questions 6 lists none for it); **DV** is free and would be added to `tools/scripts/docs/questions-register.mjs`. DV1 to DV5 are built; DV6 to DV11 are proposed.

### DV1. Delivered

- **Control:** one choice (`OptionPicker`, side row): Per unit, Every month. **Asked:** always. **Started from:** O3. Built.
- **A record of Customers Buy** (built; owner, 2026-11-18 00:46, the review's second batch, 1.2): where O3 leaves it open (unanswered or Free), Delivered is Sales Forecast's Customers Buy (every month, until they cancel: Every month), one fact with one owner; the note that said they disagree is gone. Asked only while neither says.
- **Working Hours by person lists only those who give working time** (owner, 2026-11-18 02:31): the founders and Staff, and the Partners and Suppliers in a group that does part of the job (Contractors & Advisers, Technical Support, Creative & IT Services, or none yet), never one charged as a share of revenue; and any card that says its hours a month, or already holds hours on the card (`givesWorkingHours`). A courier, a payment service, a materials seller and a revenue partner are costs, not people.
- **P3, the people who make it first** (owner, 2026-11-18 03:01 UTC+2: "All, P1 to P9"): Working Hours by person lists the Team of the Offering's Production activities first, in their order, then the other founders and people; the hours stay blank (no answer holds a time).
- **P5, Hours Given per month** (owner, 2026-11-18 03:01 UTC+2: "All, P1 to P9"): Per month is already where Hours Given starts for every Offering delivered every month (a dedicated person or team included); Per week only where the founder chooses it. Nothing to add; the hours are the founder's.

### DV2. Hours Given

- **Control:** one choice: Per month, Per week. **Asked:** when DV1 is Every month. Built.

### DV3. Working Hours per Unit, by person

- **Control:** a `NumberCell` for each founder and each External Professional linked to the Offering. **Asked:** always. Built.
- **With DV6 (proposed):** on a session card the label reads "Working Hours per Session, by person", and the total line adds "about N h a customer" (hours ÷ DV6).

### DV6. Customers in one session (proposed; Research 7, addition 5)

- **Control:** a number (`NumberCell`) under its label (the label is long for the side column; 2026-11-17, the layout check), starts at 1. **Asked:** when DV1 is Per unit and the Offering is delivered as a session, class, workshop or event **[decision 3: which O1 or O3 answers count]**.
- **What it changes:** the hours a sale takes are DV3 ÷ DV6; the budgets and Sustainability's check read the hours for the sessions needed (expected sales ÷ DV6, rounded up). With DV6 at 1 every saved card reads as today.
- **The "i" says:** "The most customers one session serves: a class of 8 in a 3-hour session takes about 23 minutes a customer. Expected sales count customers; the hours count sessions."
- **Lumen:** superseded by DV14 to DV17 below (2026-12-18): 4 to 8 a workshop, planned on their average, 6.
- **P4, its start** (owner, 2026-11-18 03:01 UTC+2: "All, P1 to P9"): on a card not yet saved, the Quantity of the one equipment or workspace Resource that serves this Offering alone, where it holds more than one (Lumen's eight frame looms for the workshops: eight places); blank otherwise.

### DV14 to DV17. A session's unit, its participants and what each one needs (owner, 2026-12-18 07:49 UTC+2; built)

Owner: "Workshop's unit is the same Workshop as a class. In order to have a workshop we need: 4 min, 8 max (5 the average session) participants; 4 hrs for the (unit) workshop/class + 1 hr to prepare it, for a total of 5 working hrs (Maya 2.50 h and Oliver 2.50 h); each participant needs a loom frame, a hot beverage (coffee or tea) and a piece of cake, and 100 g of yarn." 07:53 UTC+2: "Maya and Oliver swap each week"; "when the max is 8 ... let's set it to 5". The first part of the unit proposal (Claude Doc "Set each Offering's unit and needs in Capacity & Delivery", N1 and N3), for an Offering delivered in sessions.

- **DV14, Unit** (What Is Delivered, side row, one choice): Session, Class, Workshop or Event (DV6's own words). Asked where DV6 is. The card says the word: "Working Hours per Workshop, by person", "Total: 5 hours per workshop", the tile's "5 hours a workshop", "About 4.17 workshops a month, 5 in each". Blank reads Session.
- **DV15 Fewest participants, DV16 Usual participants, DV6 Most participants** (How Many at Once, three side rows, the "i" on the first). The hours a sale and the sessions a month count DV16, the usual number (no more than DV6); without it DV6, as before. DV6 stays the room's limit: the equipment's limit reads it. DV15 is the least a session runs with, said on the card.
- **DV17, What Each Participant Needs** (its own band, after Who Does It & How Long): a row for each Materials & Stock card priced per unit linked to this Offering, its quantity a participant in the card's own unit ("Workshop yarn: Woolyknit (kg)" 0.10). Each participant's cost is the card's price times it, in Each Sale Pays For and in every cost the plan counts (`costs.ts`, `needOf`; a card linked to one Offering); a blank row counts one, as before. The card's Qty stays its opening stock.
- **Moved to the Offering card (2026-12-18; owner, "Build it" on the Offering description proposal):** DV14 (as "What kind is it?": Class, Workshop, Event or Course; a saved Session reads Class), DV15, DV16 and DV6, with Duration (hr), are asked on the Offering card of a Classes & events Service (Questions 16) and saved here as before. The Delivery card asks none of them: it shows one line, "Each session: 5 to 8 people, 7 on average, 4 hours.", and "Change it on the Offering card" opens the Offering (`sessionFactsLine`). DV15 is floored at the fewest whose places cover one session's costs. DV17 stays on this card.
- **DV14 retired (owner, 2026-12-18 21:51 UTC+2, "Remove it"):** the class's kind changed only the word, so the card says "session" ("Working Hours per Session", "About 3 sessions a month"); a saved kind is ignored. The Min floor now reaches the Offering card (it was computed but not passed on): Lumen's workshops are 5 to 8 (5 covers a session's costs), planned on 7, Workshops £46, Throws £311.
- **DV16 retired, the plan counts the average (owner, 2026-12-18 16:13 UTC+2: "Make participants as subsection with min and max only in the same line. The delivery card would choose the average"):** the Offering card's Participants band holds Min (DV15) and Max (DV6) only, on one row; the hours a sale and the sessions a month count their average, rounded (`sessionMiddle`), or the Max with no Min. A saved usual number is ignored. Lumen's workshops now plan on 6 a session (they planned on a typed 5): fewer sessions a month, their full cost £51 to £48, the Throws' £306 to £309.
- **The "i"s (until 2026-12-18):** DV14 "What one session is called: a session, a class, a workshop or an event. The card's hours and counts use the word." DV15-16 and DV6: the fewest, usual and most, planned on the usual (a 5-hour workshop for 5 people takes 1 hour a person), the most the room's limit. DV17: each in the unit its card is priced by (100 g of yarn is 0.10 on a card priced a kg), a blank counts one.
- **Lumen:** Needle Weaving Workshops: Unit Workshop; 4, 5 and 8 participants; Maya Chen 2.50 h and Oliver Grant 2.50 h (one runs each workshop, swapping each week: 4 hours of class and 1 of preparation); each participant a Rico Design frame loom (£15.52, taken home), 0.10 kg of Woolyknit yarn (£56 a kg: £5.60) and tea, coffee and cake (£3). £70 a place with VAT (£58.33 without); about 21 places a month (50 Saturdays a year, 5 in each); the 12 studio frame looms are gone.

### DV4. Calendar Time (weeks)

- **Control:** a number. **Asked:** when DV1 is Per unit. **Started from:** O15. Built.
- **Its start, less the sending** (owner, 2026-11-17 08:38: "Bugs plus the first batch" of the review): O15's upper end less the weeks the sending takes (O20: about a week by post, courier or a fulfilment service), a week at least -- "One to four weeks" by courier starts 3. The lead-time note (section 10) is said once the card is the founder's own (saved), never on its starts alone.

### DV7 and DV8. Limited by, and Holds at once (retired 2026-12-20: a machine's limit is its Production activity card's, s4.24; Research 7, addition 4)

- **Control:** one optional side row: DV7 a one-choice `OptionPicker` of this Offering's Resource cards (equipment, workspace), DV8 a `NumberCell` beside it. **Asked:** when DV1 is Per unit and the Offering has at least one Resource card.
- **What it checks:** the card's "about N running at once" line adds "· the 3 floor looms hold 3", and where the running work is more than DV8: "About 4 running at once: the 3 floor looms hold 3. Plan for a longer Calendar Time or one more loom."
- **The "i" says:** "The equipment or room each unit needs while it runs, and how many units it holds at once. A loom, a kiln or a treatment room often sets the pace while the founders still have hours."
- **DV12's starts** (built; owner, 2026-11-18 00:46, the review's second batch, 2.10): on a card not yet saved, Equipment or a workspace where a Resource of that kind serves the Offering (the one, where there is one), and Materials from a supplier where a Supplier with a lead time serves it (the one, where there is one).
- **DV12's starts unticked to none stay none** (owner, 2026-11-18: a start follows its source until edited, and unticking every tick is an edit): the card is kept, saved with no ticks.

### DV9 and DV10. Set-up for a batch, and Units in a batch (proposed; Research 7, addition 7)

- **Control:** two optional numbers on one side row. **Asked:** when DV1 is Per unit and the Offering's category is a Product or Hybrid (Questions 16).
- **What it changes:** the hours a unit takes add DV9 ÷ DV10; the total line shows "set-up adds 0.5 h a unit".
- **The "i" says:** "The time one batch takes to set up (warping a loom, firing a kiln, preparing a kitchen) and the units it makes. Bigger batches spread the set-up over more units."
- **A physical item only** (owner, 2026-11-17 08:38: "Bugs plus the first batch" of the review): asked of a Product or Hybrid not made to order that is physical (`offeringIsPhysical`); a digital file, an app or online access has no batch.

### DV5. Constraints

- **Control:** `OptionalNote`, free text. **Started from:** O10. Built. With DV7 and DV8, it keeps what a figure cannot hold (lead times, availability).

### DV11. Hours a month they can give (proposed; Research 7, addition 7)

- **Where:** on the External Professional's card (Partners & Suppliers), one optional `NumberCell`; its one owner is that card. Listed here because the Delivery card and the dialog read it. Since 2026-11-19 (owner, 16:52, 3.5) in the card's Team section, and asked only on a card whose people do part of the job (`givesWorkingHours`); a Supplier's lead time is asked as "Weeks to deliver" on a producer's, a wholesaler's or a contractor's card (`LEAD_TIME_GROUPS`).
- **What it checks:** the dialog and Sustainability report a professional's hours above it: "Ana: 30 h needed a month, 20 h available."

## 4. The Delivery dialog: the Capacity band

Research 7's additions 1, 2, 3 and 6 add lines to the band. None asks a new question: each is read from answers already given. The quoted figures show the wording; they are illustrations, not Lumen's results (Lumen's 99% for Maya Chen is what the dialog shows today).

### 4.1 The planning ceiling at 85% (addition 1)

- **The bar:** a mark at 85% (section 2, decision 2). The line under the bar: "99% of Maya Chen's delivery hours at the expected sales. A plan holds best at 85% or less: that leaves room for a busy week or a day off." At 85% or less: "72% of Maya Chen's delivery hours at the expected sales: room for a busy week or a day off."
- **The "i" (`CAPACITY_UTILISATION_HELP`) adds:** "Above about 85%, waiting and late work grow fast (Choo, 2016, after Kingman)."
- **The ceiling is a constant** (`PLANNING_CEILING = 0.85` in `DemandCapacity.ts`) **[decision 4: fixed, or a figure in Settings]**.

### 4.2 The sales the capacity can deliver (addition 2)

- **One `delivery-muted` line per founder above the ceiling:** "At 85% of Maya Chen's hours, about 14 Bespoke commissions a month fit; the expected 18 leave about 4 a month, about £380, for more hours or help."
- **Which Offering gives way:** the last one in the budget (recurring work stays first, as today) **[decision 5]**.
- **Read by:** the Business Plan's risks and operations text (not built yet). The forecast stays as the founder set it.

### 4.3 When to start adding capacity (addition 3)

- **One line, from Sustainability's ramp:** "Maya Chen passes 85% in March 2027. To have help by then, start looking by January: hiring takes about 5 weeks in the UK, then notice and training (Totaljobs, 2025)."
- **The lead time:** 8 weeks in all (5 to hire, 3 for notice and training) **[decision 6]**. A first employee also needs PAYE registration and Employers' Liability insurance (GOV.UK): the line links to Legal Entity › Registrations.

### 4.4 The busiest times (addition 6)

- **Now:** where a Segment's D3 is Evenings or Weekends and the Offering is delivered live (In Person, Online / Live subchannels), one line: "Your customers buy in the evenings and at weekends: plan the delivery hours for those times."
- **Seasons:** not read (Questions 18, C10, removed 2026-12-17): every month counts the same.

### 4.5 What one sale uses, and what limits the sales (owner, 2026-12-14 07:40 UTC+2, built)

No new question: the Delivery card's Results read what is already given.

- **One sale uses:** the founders' hours and each Staff, Partner or Supplier's hours (the equipment line went with DV7, 2026-12-20). "One sale uses:" over "Founders 3 hours" and "8-shaft floor looms for 2 weeks", one a line.
- **Each sale pays for** (owner, 2026-12-14 12:40 UTC+2, "So to make that offering only this 2 things were required?"): every card linked to the Offering whose price comes with each sale, read as the cost model reads it (`oneSaleUses`): Per unit (materials, packaging), Per order or Per unit of "order" (a courier), Per project without a date, and a share of the price (a payment or marketplace fee). Assets bought, dated project payments and running costs are left out: one sale does not pay for them; they are in Cost of each Offering. Largest first, the percents last. A fee the Channel Fee Table charges reads as it is charged, its rate and its fixed fee an order (owner, 2026-12-17, the Shopify card's 25p). "Each sale pays for: Yarn £26 · DPD Local (courier) £7.50 an order · Packaging & care card £2.20 · Shopify Payments 2.5% of the price and £0.25 an order".
- **Limited by:** each resource on its own, the sales a month it allows, were this the only Offering (`offeringLimits`): the founders' delivery hours over their hours a unit (4.2), a person's hours a month they can give (DV11) over their hours a unit, and what the Offering's Production activity cards make a month (`productionLimit`, s4.24; DV8 retired 2026-12-20). The smallest is shown, "Limited by (i): Floor loom, about 2 a month" (the expected sales stand in the label above it); its "i" lists every resource, the formula and the source.
- **One note** when the expected sales pass the limit: give the limiting resource to the Offerings that earn most an hour first, then add to it in step with confirmed sales.
- **Their order** (owner, 2026-12-15, "review the content optimise, organise, and restructure it"): one sale first (One sale uses; While one runs, for N weeks, a line for each person's hours a week; Each sale pays for), then the month ("At the expected 10 a month (i):" the founders' hours, the units running at once, the equipment's room), then Limited by, then the advice, which no longer repeats the figures listed above it ("More run at once than there is room for on 8-shaft floor looms. Plan for a longer Calendar Time, or add to it."). Each label a line of its own with its list under it; an "i" stands before a label's colon (InfoText, every label that ends in a colon).
- **The same limit everywhere (K7 of the merged time & cost plan, 2026-12-16):** Expected Sales' Capacity source (its "i" and example) and its note read the smallest limit too, staff, partners or equipment (no founder's, s4.19), as the Delivery card does (`offeringLimitsOf`, `limitWords`): "The 8-shaft floor looms allow about 26 a month of this Offering alone." Each founder's own limit (K1) was dropped: founders' hours come from their Activities and the sales (owner's pick, 2026-12-16 12:10 UTC).
- **The Business Plan's verdict reads every limit (K5):** under Capacity, after the founders' hours (s4.19), "Limits the expected sales reach:" and each one reached: a Staff, Partner or Supplier needed for more hours than they can give, equipment that allows fewer sales than the busiest month needs (`capacityBlocks`, `salesCapacity`'s `equipment`). A Staff, Partner or Supplier card's End date within the plan hands their part back to the others (`capacityCheck`'s `ends`). Lumen's 8-shaft floor looms hold 12 pieces at once (4 on each warp; 2026-12-16, the example had 3), so they allow about 26 a month against 22 and the verdict names no limit.
- **Based on:** ACCA (2018) *Throughput accounting and the theory of constraints, part 2*: exploit the bottleneck first, elevate it only after.

### 4.6 Staff and partners: their hours and their start (owner, 2026-12-15 11:58 UTC+2; the staff proposal, his pick 13:10 UTC+2; built)

Asked: "Staff hrs is part of the resources. Are they related with any of the offering's capacity and delivery? Suppose similarly should behave for the partners."

- **Named on the Delivery card** (DV3), a Staff, Partner or Supplier card carries its hours a unit, checked against its own hours a month (DV11, its own bar) and its own "Limited by" line (4.5), as before.
- **From its start date:** in the months before a person's start date (their card's Start), their part of each sale is done by the others who deliver the Offering, each by their own share; with nobody else named, by the founders together (`capacityCheck`, `starts`, from `salesCapacity`). Their own bar counts only the months from their start.
- **To its End date (K1, 2026-12-16):** the same after a card's End date within the plan: from the month after it, their part is done by the others again (`capacityCheck`, `ends`).
- **Staff join the delivery hours:** a Staff (Human Resources) card is paid for its time as a founder is, so its hours a month join the founders' delivery hours that the shared running costs are spread over, and its hours a sale join theirs (`staffWithHours`, `offeringEconomicsOf`; Cost of each Offering, Questions 20 s15.2). At the plan's normal level, once all have started.
- **Partners and Suppliers stay out of that rate:** their time is bought by the job, a cost of its own on their card, so they never carry the shared running costs.
- **Only those named on a Delivery card:** a Staff card whose person delivers no Offering (a receptionist) keeps its hours out of the delivery hours (`staffWithHours` with the Delivery cards).
- **Its "i"** (Hours a Month They Can Give): the hours for delivering Offerings, holidays and an apprentice's off-the-job training left out (GOV.UK, `ukApprenticeOffTheJob`).
- Lumen: the Studio weaver (from January 2027, 52 hours a month) weaves 1.25 hours of each Homeware piece and 0.35 hours of each Trade piece, with Maya 1.25 and 0.4; before January 2027 the founders weave those parts, as before.
- Checks: `DemandCapacity.test.ts` (a part done by the others before the start; only staff named on a Delivery card), `offeringEconomics.test.ts` (staff hours in the rate).

### 4.7 The hours an activity takes, by person (the time budget, T1; owner's pick 2026-12-15 13:10 UTC+2, built)

From the Five-Step Proposal "Time budget for each person" (https://claude.ai/artifact/CkKSv4rsUKLodp9WxGZJ8i), change T1.

- **Where:** on every Activity card, in its Team: each person's hours in a box beside their dropdown, on the same row (owner, 2026-12-16 07:36 UTC+2: "place the team and their hours next to each other"; until then a band of its own under the Team). The section is named **Team** (owner, 2026-12-18 09:18 UTC+2: "change the section name should be just team"); each box's title says its period (Hours a week, Hours in all, s4.7a), and a line under the Team gives the total for the period ("Total: 6 hours a week, about 26 a month"). On an upright phone the hours stand under the dropdown, from the same x. Stored as `hours` by performer id (`BusinessActivityValue.hours`), numbers only, the key left out when none is given.
- **How it is read:** `activityHoursByPerson` (`src/framework/engine/capability/activityHours.ts`): a routine's hours times the times its Frequency comes round in an average month, every month from its Start (`routineMonthFactor`); a one-off's hours in all spread evenly over the months from its Start to its End.
- **What reads it:** the time budget (T3) takes them out of each person's working hours before the hours left for delivery.
- Checks: `activityHours.test.ts`, `ActivityPeriodAndResources.test.tsx`.

### 4.7a Routine or One-off (owner, 2026-12-18 09:18 UTC+2, built)

His words: "instead of start and end date let's create routine or event (or another more suitable word). If it is a routine, then there will be appeared a frequency cell to determine it (monthly, weekly, etc.). If it is event the it should have start and end date. All the cards, should contain the total number of hors in that period."

- **Timing**: Routine or One-off (`timing`), the first field of the dates band, with an "i" (a one-line label: "Routine or One-off" took two lines). "One-off" is the word for his "event": it covers set-up work that is not an event (registering a trade mark), and it is the plain UK word for work done once.
- **Routine:** a **Frequency** (`frequency`, `ACTIVITY_FREQUENCIES`): Daily (each open day of the Taskbook's Opening Hours, s4.7b; Monday to Friday, 21.67 times a month, where none are set), Weekly (52 ÷ 12 = 4.33), Monthly, Quarterly (1/3), Annually (1/12); and its **Start date**, from which it counts. No End date. Each person's hours are for one time round: a day, a week, a month, a quarter or a year.
- **One-off:** its **Dates**, the Start date and End date as one period (asked, not optional), booked by the period cell (`PeriodCell`; owner, 2026-12-21: "Events could be more that one day": a one-off is an event of one day or several; one day is the same day pressed twice); hours in all, spread over its months. Completed, only its End date stays to change (a date cell).
- Nothing chosen yet: no Frequency, no End date and no hours box; the card lacks "Timing" (a routine without its Frequency lacks "Frequency").
- **Cards saved before** (no `timing`): a one-off when they have an End date, else a monthly routine, so no figure moves (`activityTimingOf`).
- **Split work where it is done on different days** (owner, 2026-12-18 09:22 UTC+2): a post made one day and scheduled for another is two cards, or one weekly card whose Notes say the days (Lumen: "Instagram: make the Reel and the carousel", scheduled ahead in Meta Business Suite).
- **Examples:** Lumen's routine work is one card per job, at the weekly program of 18 December 2026 (Oliver about 14.3 hours a week, Maya about 2.7); every other card of both examples is a one-off with its dates, or a monthly routine.
- Checks: `ActivityPeriodAndResources.test.tsx` (Routine or One-off, Frequency, hours for the period, total line, cards saved before), `CardDatesAndStatuses.test.tsx`.

### 4.7b Completed, Ended on, and the rhythm on the tile (the Taskbook build, PR 1; owner's go 2026-12-18 10:06 UTC+2, built)

His words (09:59 UTC+2): "Next to the completed add a date input. So that way the user can set when it ends."

- **Ended on:** a routine ticked **Completed** takes a date beside the tick, Ended on (its `endDate`; today, or its Start date where that is later, when ticked). It comes round up to that day's month, that month included, and no more; a steady month leaves it out. Unticked, the date goes and it runs on. A one-off keeps its End date above; a routine Completed before the date was asked comes round no more. (Until this, a Completed routine was still counted every month.)
- **A one-off has no Completed tick** (owner, 2026-12-18 10:37 UTC+2: "activity cards with End date, do not need to have completed field. After the end date, that card moves to the completed tile, and the only editable part would be the end date"): it is Completed once its End date has passed (read so, whatever was saved), files under the Completed tile, and its fields are frozen but its End date, which stands outside them; moved to today or later, the card is active again. The examples' tests read them on a fixed day (10 November 2026), as the example pages do.
- **Daily** comes round on every open day of the Opening Hours (`openDaysAWeek`, `routineMonthFactor`): a studio open six days counts 26 a month; Monday to Friday where none are set.
- **Starts** (owner, 2026-12-18 10:27 UTC+2: "Routine activities could start as the Plan starts, or the Opening or a specific date"): a routine's first field after its Frequency: **Plan Start**, **Opening Date** or **On a date** (`startsOn`, absent for On a date; `ACTIVITY_STARTS`). The first two hide the Start date and keep it on that date, following it when it moves; On a date asks the Start date. Examples: Lumen's emails and bookings start with the Opening Date; Quillfield's sales calls and newsletter too.
- **The tile:** under its dates, its Frequency and the Team's hours for the period ("Weekly, 3 hours"; a one-off "12 hours in all"; `activityRhythmText`). A routine's date reads "From 01/09/2025".
- **Examples:** Lumen's three daily cards (stories and replies, packing, emails) are Weekly, their hours five days' worth (2.10, 1.40, 2.50), as the studio is open on Saturdays for the workshop: no figure moved.
- Checks: `ActivityPeriodAndResources.test.tsx` (Ended on), `Taskbook.test.tsx` (Daily on open days, Completed routines).

### 4.7c Placing the hours on days, and the Log (the Taskbook build, PR 2; owner's go 2026-12-18 10:06 UTC+2, built)

His words (09:39 UTC+2): "place the hours of each activity based on the frequency"; (09:46 UTC+2) "anything that has already past the current date should exist as a record to a log book, with an option to edit it". The rules live in `activityPlacement.ts` and `taskbookLog.ts`; the Taskbook draws them (Workbook spec, "The section: Taskbook").

- **A working day** is an open day of the Opening Hours (Monday to Friday where none are set) that is not a public holiday of the Organisation's place (unless Open on Public Holidays) nor a Closed special day; an open special day is a working day whatever its weekday.
- **Daily:** every open weekday, the hours typed. **Weekly:** the hours by weekday as placed (`placements`, by person: `days`); until placed, spread evenly over the open weekdays. A weekday the Opening Hours keep closed can be chosen: its line says "Outside opening hours".
- **Monthly, Quarterly, Annually:** on a **key day** (`on`): First working day, Last working day, Day 1 to 28, Last day, the First to Fourth or Last of each open weekday (`keyDayOptions`); First working day where none is chosen. Quarterly takes the month of the quarter (1st, 2nd, 3rd; calendar quarters), Annually the month (its Start date's month until chosen). A key day on a closed day moves to a working day: "First" ones after, the rest before (the pay-day rule). Day 29 to 31 are not offered (Last day covers them, as Outlook and Google do).
- **A one-off:** its hours spread evenly over the working days from its Start to its End that the person is not on leave (12 hours over 5 open days: 2.4 a day; a holiday among them: 3 a day); placed by date (`dates`), the days as typed.
- **Skips (R1):** a daily or weekly day on the person's leave or a closed holiday is kept, marked Skipped, and not worked; a key day on leave moves to the nearest working day not on leave. The hours the year ahead skips are said once a person, under their activities (the Taskbook review, 2026-12-18).
- **Times (T9):** each activity starts at its own Start Time, else the person's Usual Start, else the day's opening; those that share a start run one after the other in the cards' order. A key day's hours past the day's closing run on to the next working days, each from its opening.
- **Sessions:** an Offering sold as sessions (its Delivery card's people a session) is placed on a weekday (`sessions`, by Offering id: `day`), once a week from the Opening Date, at the day's opening, each person their Delivery hours; **By Turn** (two people or more): one person a week takes the whole session, in the card's order.
- **The Log (T13):** when the Taskbook opens, each day from the last one written (a year back the first time, as the Calendar's look-back) to yesterday becomes records, once: each placed day of work (not the Skipped ones), each task due (its Done as it stands) and each day of leave. Kept on the Organisation's document (`taskbookLog`: `loggedTo`, `records`), never written again, so a later change to the plan never rewrites the past. A record keeps the hours worked (the planned hours at first), start and end, Done and a note; "+ Add Record" takes unplanned work. Capacity does not read the Log.
- **The Calendars (T11):** kind **Activities** (recommended): each placed day from today to a year ahead ("<Person>: <activity>", its start and end), and each record of work in the Log before today ("Done, 0.75 h" or "Not done"); the link opens the Taskbook (the Plan, or the Log) at the person.
- **Examples:** Lumen at the proposal's program: emails Monday to Friday 0.5 h from 09:00, packing 0.28 h a day from 11:00, post drops Monday, Wednesday, Friday at 12:00, Instagram planning Monday 10:00, the Reel and carousel Tuesday 2 h and Wednesday 1 h, stories 0.42 h a day from 16:30, ordering Monday 10:30, listings Friday 14:00, upkeep Friday 15:30 and tidying Friday 16:30 (both), the workshop post Saturday 13:30; bookkeeping the First working day 10:00, stock count the Last Friday 15:30, colourways the Second Wednesday 13:00; the Workshops each Saturday by turn. Quillfield: the newsletter the First Tuesday, sales calls and admin the First working day, LinkedIn the Second Thursday. No figure moved: capacity and costs still read the average month.
- **Examples' working day (owner, 2026-12-26 20:59 UTC+2: "For the examples, let's place a break between 13:30-14:00 and the opening hours are until 17:30 (weekdays). Weekends is only the course"):** both examples open 09:00 to 17:30 on weekdays; Lumen opens on Saturday only for the workshop (10:00 to 15:00), Quillfield not at the weekend. The break is the Taskbook's own (Weekly's Breaks, saved as `breaks`, 2026-12-27): 13:30 to 14:00, ticked (owners only: Optional), so each row stays whole and its work is laid around the break (Lumen's weaving 7:30 Hrs from 09:00, upkeep Friday 15:30, tidying Friday 16:30, bookkeeping the First Tuesday 14:00, colourways the Second Wednesday from 12:30, the Handmade Chelsea Friday from 09:00; Quillfield's sales calls and admin and LinkedIn days from 09:15, the domain renewal 15:45). The hours on every card stay as they were (weaving 60 Hrs a week). On Maya's stock-count days the weaving gives up one hour to the count: 5 Hrs on the last Fridays, 6:30 Hrs on 23 December and 25 March. The Saturday workshop (5 Hrs) has no break row (its weekday is open, its break times follow the Usual Break, and the workshop ends before it).
- Checks: `activityPlacement.test.ts` (key days, weekly, one-off spread, skips, times, sessions), `Taskbook.test.tsx` (placing on screen, the Log written once and edited, the Calendar's entries).

**The Overview and the card's line (the Taskbook build, PR 3; T10, A6, R3):**

- **The Activity card** says where each person's hours go, a line a person under the Team's total, while it runs: "Oliver Grant: Tuesday 02:00 hours, Wednesday 01:00 hour, from 14:00. Taskbook" (`placementText`, every length in hh:mm as the Time cell shows it, 2026-12-22; the link opens the Taskbook's Activities at the person). Nothing is set on the card itself.
- **The Overview** (Workbook spec, "The section: Taskbook"): each day's hours are the Log's hours worked before today (0 where Not done) and the plan's from today; **Left for Making and Delivery** (A6) is each person's open hours (the day's opening hours on a working day they are not on leave) less their activities and sessions, read only: the time the sales' making and delivery take is not placed (capacity is not touched). **Planned beside Done** (R3): a month's planned hours (the Log's planned hours before today, the plan's after) and the hours Done. **The linear timeline** (owner, 2026-12-18 14:03 UTC+2): the Overview shows these hours on one timeline for the organisation, a row a person, zoomed to a week, month, quarter, year or a typed period (`timelineWindow.ts`); Hours by Month gave way to each row's Total for the window. Left for Making and Delivery stays in the engine (`taskbookOverview`) for the Log's proposal (the doc, sections 7 and 8).
- **The Log keeps a record an example brings:** a day's records are not written twice for the same person, day and work. Lumen brings five: Black Friday packing and post (27 November 2026), the November stock count, a Reel not made on 24 November, and Maya's Christmas market stall on Saturday 28 November (added work, 6 hours).
- Checks: `Taskbook.test.tsx` (the Overview, the example's records, the card's line).

### 4.8 Time Off, weeks a year (the time budget, T2; owner's pick 2026-12-15 13:10 UTC+2, built)

From the Five-Step Proposal "Time budget for each person", change T2.

- **Where:** **Weeks Off** on each Founder card (named "Time Off (weeks a year)" until 2026-12-16, when the owner's phone showed it on two lines, its "i" cut and its cell lower than Working Hours') (after Working Hours) and on each Staff card, the Offering's and the Admin Team's (after Working Hours, s4.13). Stored as `timeOff` (`BusinessFounderValue`, `BusinessResourceSlotValue`), the key left out when none is given; up to 52, one decimal (`NUMBER_LIMITS.weeksYear`).
- **Public holidays** (owner, 2026-12-16 07:49 UTC+2, "Did you add also public holidays?"; since holidays 5, s4.18): in GB the weeks hold the bank holidays; in the other five countries public holidays come on top, and both "i" say so by country. Whether the country's legal least already holds them is said in each country's note of `annual-leave-least`: GB, bank holidays can be counted in the 5.6 weeks; IE, CA (Ontario), AU and NZ, the public holidays are on top; US, no federal paid vacation or paid public holidays.
- **The legal least:** a Staff card's Time Off is raised to the country's least paid leave when the cell is left; its placeholder shows that least, and its "i" names the law and links the source. A founder is not an employee and types their own. Read from the figures register, `annual-leave-least` (`leastTimeOffWeeks`), checked 2026-12-15:

| Country | Least paid leave | Source |
| --- | --- | --- |
| GB | 5.6 weeks (bank holidays can be counted in it) | GOV.UK, Holiday entitlement |
| IE | 4 weeks (public holidays on top) | Workplace Relations Commission, Annual leave |
| US | none: no federal law requires paid vacation | U.S. Department of Labor, Vacation leave |
| CA | 2 weeks, Ontario (3 after five years; other provinces set their own) | Government of Ontario, ESA guide: vacation |
| AU | 4 weeks | Fair Work Ombudsman, Annual leave |
| NZ | 4 weeks, after 12 months | Employment New Zealand, Annual holidays |

- **What reads it:** the time budget (T3) and the worked-out delivery hours (T7) take it out of each person's working hours first.
- Checks: `LegalFigures.test.ts` (the least by country), `timeOff.test.tsx` (a founder's kept, a Staff card's raised).

### 4.9 Delivery hours worked out, not typed (the time budget, T7; owner, 2026-12-15 12:30 UTC+2, "they should be counted by existed activities, or other parts"; his pick 13:10 UTC+2, built)

From the Five-Step Proposal "Time budget for each person", change T7.

- **Working Hours stays the one hours figure typed** on a Founder card. The **Delivery Hours** box and the older "Delivering (%)" are gone; a saved value of either is dropped when the answer is read.
- **The delivery hours a month** = the working hours a month, less the Time Off's share of them (weeks ÷ 52), less the person's **ongoing** activities' hours a month (activities with no End date, Infrastructure's and the Offerings', `steadyActivityHours`). Never under 0 (`founderDeliveryHours`, `foundersWithActivityHours`). A dated activity's hours show month by month in the time budget (T3), not here.
- **A Staff card's** Working Hours (s4.13) are counted less its Time Off's share (`staffWithHours`, the capacity check).
- **Shown** as one muted line under the founder's hours: "About 129 hours a month for delivery: 160 working, less 17 for weeks off, less 14 for activities."
- **What reads it:** the capacity bars and limits (Capacity & Delivery), the cost of an hour (`offeringEconomicsOf`, TDABC: the running costs over the hours left for delivery), what the founders' hours allow (Expected Sales), the Business documents' founders table.
- **The examples:** Lumen, Time Off 5.6 weeks each; Maya 14 activity hours (Yarns, samples and photography), Oliver 74 (Instagram 20; Website, fairs, stockists and market days 54), Priya 20 (Monthly bookkeeping 8; Studio admin and loom repairs 12): about 129, 69 and 123 delivery hours; the Studio weaver 52 hours less 5.6 weeks, about 46. Quillfield: Jordan 2 weeks off, 49 activity hours (LinkedIn 10, newsletter 6; Discovery calls, proposals and admin 33): about 105.
- Checks: `DemandCapacity.test.ts`, `founders.test.tsx`, `BusinessCapabilityEditor.test.tsx`, the golden figures (`FounderPeriod.test.ts`), the example page snapshots.

### 4.10 The time budget on each Founder card (the time budget, T3; owner's pick 2026-12-15 13:10 UTC+2, built)

From the Five-Step Proposal "Time budget for each person", change T3.

- **What:** each founder's month, month by month over the plan (`timeBudget`, `src/framework/engine/capability/timeBudget.ts`): working hours, less the Time Off's share, less that month's activity hours (dated ones only in their months, `activityHoursByPerson`), leave the hours for delivery; the expected sales use some (the capacity check's load); the rest is free, or short.
- **Shown** under the delivery hours line, as a sum in words (`SumSteps`, Interface 9 s5): "<Name>'s busiest month, <Month Year>": Working hours; Weeks off take; Activities take (its "i" lists each activity's hours that month); The expected sales use; **Free** or **Short by** (in the risk ink). One sentence under it: the share used, and the first month above 85% (the planning ceiling, s4.1) or above 100%. Nothing before the expected sales use any of the founder's hours.
- **The busiest month** is the one with the highest share of the hours for delivery used.
- Quillfield: Jordan's busiest month, April 2029: 160 working, 6.15 Time Off, 49 activities, 77 used, 28 free (73%).
- Checks: `timeBudget.test.ts`, the example page snapshots.

### 4.11 The hours each Offering carries (the time budget, T8; owner's pick 2026-12-15 13:10 UTC+2, built)

From the Five-Step Proposal "Time budget for each person", change T8.

- **What:** each Offering's hours a month at the expected sales: delivering it (its Delivery card), its own ongoing activities (an activity linked to Offerings, split as its card says: `offeringFractions`), and its share of the shared ones (an activity linked to none, such as bookkeeping or admin, shared by the delivery hours each Offering uses, in equal parts where none is known). Only the founders' and the staff's hours: a partner's time is a cost of its own. Dated activities stay out (they show in the time budget, s4.10). `activityHoursByOffering`.
- **Shown** on each Delivery card, after the load at the expected sales, as a sum in words: "Hours for this Offering, a month at the expected sales": Delivering it; Its own activities add; Its share of the shared activities adds; **In all**; each step's "i" by person. One sentence: "One sale carries about 8.02 hours: 3 hours delivering it and 5.02 hours for its activities. Its full cost counts them all."
- **The full cost reads the same hours** (`offeringEconomicsOf`): the hours one sale carries are its delivery and its activities over its sales a month at the normal level; the rate is the shared running costs over the working hours less Time Off (founders and staff), so every hour given to the work is charged and only the free hours stay out (Kaplan and Anderson, 2004).
- **Lumen:** the Trade Collection's full cost rose to about £107, over its £90 price; its price is now about half the Homeware's £225, £115 (a whole pound, as the documents print it), the trade discount its description already used (Questions 20 s12.5, a price never under its full cost).
- Checks: `activityHours.test.ts`, `FundsBlock.test.tsx`, the golden figures, the example page snapshots.

### 4.12 Hours on the Links list, and partners' and staff's activities (the time budget, T4 and T5; owner's pick 2026-12-15 13:10 UTC+2, built)

From the Five-Step Proposal "Time budget for each person", changes T4 and T5.

- **T4, the Links list:** each activity line of a founder's Links (their Responsibilities) ends with that founder's hours on it, in the muted ink: "20 hours a month", or "30 hours in all" for one with an End date.
- **T5, partners and staff:** the hours a month a Staff, Partner or Supplier card can give are counted less a Staff card's Time Off and less their ongoing activities' hours, wherever the deliveries draw on them: their month in Capacity & Delivery (the sum gains "Time Off takes" and "Activities take"), "Limited by <name>" on a Delivery card, and the capacity check behind Expected Sales.
- Checks: `founders.test.tsx` (the hours' style), the example page snapshots.
- **The examples' dated activities** carry their hours in all (T6): Lumen, e.g. Weave the first collection, Maya 120 and Priya 40; Run first workshops, Maya 24 and Priya 12. Quillfield, e.g. Build component library, Jordan 60; Launch the website with booking, 20. They show month by month in the time budget.

### 4.13 Working Hours on every Staff card (the merged time plan, D2 and D3; owner's go 2026-12-16 11:00 UTC+2, "Do what is the best"; built)

From the merged time and cost plan (https://claude.ai/artifact/37WJKis87wPdUv252tPz3d), wave 1, changes D2 and D3.

- **D2, Working Hours:** every Staff card (the Offering's Delivery Team and Infrastructure's Admin Team) asks **Working Hours**, the hours a month the person is paid to work, in place of "Hours a month they can give". The hours that deliver are worked out as a founder's are (s4.9): Working Hours, less the Weeks Off's share, less their ongoing activities' hours (T5, s4.12). Work inside paid time that delivers no sale, such as travel between jobs or an apprentice's off-the-job training, is an activity. A monthly pay is checked against the minimum wage over the Working Hours (Questions 20, "The hourly pay").
- **Saved work:** stored as before (`hoursAvailable`), so a saved "Hours a month they can give" on a Staff card reads as its Working Hours and no figure moves.
- **Partners and Suppliers keep "Hours a month they can give"** (DV11): their time is bought by the job, a cost of its own, never a share of the running costs.
- **D3, the Admin Team:** an Admin Team card asks Working Hours and **Weeks Off** too, Weeks Off raised to the country's least paid leave when the cell is left, as on a Delivery Team card (s4.8). The time budget for staff (D4, wave 6) reads them.
- **Their month in Capacity & Delivery** starts from "Working hours" on a Staff card, "Hours available" on a Partner's or Supplier's.
- **The "i"** (Working Hours): "The hours a month they are paid to work. Their Weeks Off and activities come out first; the rest delivers their part of each sale, from their start date." With: "Add an apprentice's off-the-job training as an activity: paid working time, at least 187 hours over an apprenticeship, that delivers no sales." (GOV.UK, `ukApprenticeOffTheJob`).
- **The examples:** Lumen's Studio weaver keeps 52 Working Hours; Priya Shah gains the ongoing activity "Payroll and HR for the studio weaver", 4 hours a month from January 2027, so her delivery hours fall from about 123 to about 119. Quillfield has no Staff card: unchanged.
- Checks: `BusinessCapabilityEditor.test.tsx` (the Admin Team's Working Hours and Weeks Off), the golden figures (`FounderPeriod.test.ts`), the example page snapshots.

### 4.14 The public holidays register (the merged time plan, holidays 1; owner's go 2026-12-16 11:00 UTC+2, "Do what is the best"; built)

From the merged time and cost plan (https://claude.ai/artifact/37WJKis87wPdUv252tPz3d), wave 1, holidays 1. Nothing reads it yet: the place (holidays 2), the calendars (holidays 3) and the monthly Weeks Off (holidays 5) do.

- **Where:** `src/framework/engine/legal/PublicHolidays.ts`, beside the figures register (Research 25 s5) and kept the same way: one list per place, each citing its official page, the day it was read (`checked`) and its yearly review day; the nightly "figures due" check (`tools/scripts/figures/due.mjs`) lists the lists due with the figures. The app works the dates out itself, offline; it never fetches a calendar.
- **The lists (52):** GB, England & Wales, Scotland and Northern Ireland (GOV.UK, UK bank holidays); Ireland (Workplace Relations Commission); the United States' 11 federal holidays (OPM); Canada, the Canada Labour Code's list and each of the 13 provinces and territories from its own government's page; Australia, each of the 8 states and territories (Fair Work Ombudsman), with Queensland's show holidays: the City of Brisbane's Royal Queensland Show Wednesday by its rule and the 11 largest other areas by the year's published dates (Queensland Government, Show holiday dates); New Zealand's national holidays (Employment New Zealand), Matariki's dates to 2052 (Te Kāhui o Matariki Public Holiday Act 2022) and the 12 regional anniversary days.
- **A holiday is a rule or a date:** a fixed day, the nth weekday of a month, days from Easter, the Monday nearest a day; or dates a government sets each year (Matariki, Victoria's AFL Grand Final Friday, Queensland's local shows), read again at the review.
- **A holiday on a weekend** stays listed as the law lists it and takes no working hours; where the law gives a weekday, the list says how: moved to the next free weekday (GB, NZ, Ontario), a weekday added beside it (Australia), moved only from a Sunday (Queensland's and the Northern Territory's Anzac Day, Alberta's and Quebec's Canada Day), or to the Friday before or the Monday after (US federal). Ireland's holidays never move: the law gives another benefit, not a day.
- **Left out on purpose:** part-day holidays (Queensland's Christmas Eve from 6pm; South Australia's and the Northern Territory's Christmas Eve and New Year's Eve from 7pm), Tasmania's regional days, and the US states' own holidays: each list's "i" note says so.
- **What it gives:** `publicHolidaysBetween` (each holiday of the given lists between two days, a day two lists share given once) and `holidayWeekdays` (the weekdays they take).
- Checks: `PublicHolidays.test.ts` (each list against its official 2026 or 2027 dates; a failing row means a rule or a page changed).

### 4.15 Whose public holidays, read from the Legal Entity (the merged time plan, holidays 2; owner, 2026-12-16 10:49 UTC+2, "check what could be automatically be answered"; built)

- **Never asked:** a record on the Legal Entity, **Public Holidays**, under the Address, for the six countries only: GB's nation (England & Wales, Scotland, Northern Ireland) from the postcode's area (BT is Northern Ireland; AB, DD, DG, EH, FK, G, HS, IV, KA, KW, KY, ML, PA, PH, TD and ZE are Scotland, TD15 England); Ireland; the US federal list; the province already chosen (the federal list without one); Australia's state from Australia Post's postcode ranges, with Queensland's show area for its largest areas; New Zealand and its anniversary region from New Zealand Post's postcode ranges (`holidayPlaceOf`).
- **Without a postcode** (GB, AU, NZ) it reads "Read from the postcode once the address has one".
- **Its "i":** "The public holidays the organisation keeps, read from its place: the nation, state or region from the postcode in the address, or the state or province chosen above."
- **What reads it:** the Organisation Calendar (s4.16) and the monthly Weeks Off (s4.18).
- **The examples:** Lumen (E9 5LN) England & Wales; Quillfield (New York) United States (federal).
- Checks: `PublicHolidays.test.ts` (each country's place), `earlyPositioning.test.tsx` (the record under the Address), the example page snapshots.

### 4.16 Public holidays on both Calendars (the merged time plan, holidays 3; owner, 2026-12-16 10:40 UTC+2, "Your calendar would define the location from the user's location"; built)

- **The Organisation Calendar:** every holiday of the organisation's place (s4.15), from last year to three years on, each a day of its own: "Christmas Day · Public holiday"; a weekend holiday's weekday off reads "Public holiday (substitute day)", GOV.UK's words. It opens the Legal Entity page. A kind of date of its own in the funnel, **Public holidays** (recommended, so shown), from the Legal & Organisation cards.
- **The user's own Calendar:** the holidays of where the user is, on the User calendar, from the place the device's time zone tells (`zonePlace`, BrowserRegion.ts, from the IANA time zone database): one state, province or nation where the zone is kept in one (America/Vancouver: British Columbia); where it is kept in more (Europe/London, America/Toronto, Australia/Sydney, America/Halifax), the place of an Organisation in one of them, else the national list (Canada federal), or the zone's first place where the country has none (England & Wales, New South Wales). An Organisation in the same place also gives its show day or anniversary region. Nothing outside the six countries. Never asked.
- **The examples:** Lumen's Calendar shows England & Wales (Christmas Day 2027 on Saturday, its substitute day Monday 27 December); Quillfield's the US federal list.
- Checks: `PublicHolidays.test.ts` (the device's place, the Calendar's dates and substitute days), `GlobalSettings.test.ts` (the country a time zone suggests).

### 4.17 Dates Away on a person's card (the merged time plan, holidays 4; owner, 2026-12-16 10:49 UTC+2, "Create but do not use the extra leaves (sick etc)"; built)

- **Where:** every Founder card, under its Weeks Off, and every Staff card (the Delivery Team's and the Admin Team's), under its Weeks Off. "+ Add Dates Away" alone with none yet; then a row each on the Payment Plan's milestone rows (`MilestoneRows`, Layout rules "Milestones"): its number and its **Kind** (Holiday, Sick, Parental, Training, Other; Holiday to begin with) with its x, then its **From** and **To** on the plan's last two columns, each today when it appears, as every date field; "+ Add Dates Away" under the rows. Saved as `datesAway` (`datesAway.ts`).
- **Only a Holiday counts** against the Weeks Off (holidays 5 places its days in their months). Sick, Parental, Training and Other stand on the Calendar alone, never in a plan, a cost or a price (the owner's words).
- **The muted line** under the rows, for the year of the first dated Holiday: "In 2027, 10 of 20 holiday days dated; 10 spread over the year." The days to date are the Weeks Off at five working days a week, less the year's public-holiday weekdays where the leave holds them (GB: GOV.UK, "Holiday entitlement", the 5.6 weeks can include bank holidays); elsewhere public holidays come on top. A dated day that is a public holiday is not counted twice. More dated than given: "In 2027, 10 holiday days dated, more than the 5 the Weeks Off give."
- **The "i":** "The days they are away, with what for. A Holiday comes out of their Weeks Off on its own dates; the rest of the Weeks Off spread over the year." and "Sick, Parental, Training and Other days stand on the Calendar only."
- **On the Calendar:** each day away, a kind of date of its own, **Dates away** (recommended): "Away (Training)", from the Founders or Resources cards; it opens the card at its Dates Away. (Since 2026-12-17 the rows are in the Workbook's Taskbook and the kind is **Leave**: s4.22.)
- **The examples:** Lumen's Maya Chen, Holiday 9 to 20 August 2027 and Training 11 and 12 March 2027 (10 of 20 days dated); the Studio weaver, Holiday 26 July to 6 August 2027. Quillfield's Jordan Ellis, Holiday 5 to 9 July 2027 (4 of 10 dated: 5 July is the observed Independence Day) and Training 14 to 16 April 2027. No figure moves until holidays 5.
- Checks: `datesAway.test.ts` (kinds, weekdays, the line, the Calendar's days), `founders.test.tsx` (add and remove a row), the example page snapshots.

### 4.18 The Weeks Off, month by month, and the public holidays (the merged time plan, holidays 5; owner's go 2026-12-16 11:00 UTC+2; built)

- **Each month's days off** (`yearOff.ts`): the public holidays that fall in it (weekdays of the organisation's place, s4.15), its dated Holidays (s4.17, not counted twice), and a twelfth of the rest of the year's Weeks Off. Five working days a week: 260 a year, 21.67 a month; a month's time off is its days off over 21.67 of its working hours.
- **GB** (GOV.UK, "Holiday entitlement": the 5.6 weeks can include bank holidays): the Weeks Off hold the bank holidays, never fewer days off than the bank holidays closed. **Ireland, the US, Canada, Australia, New Zealand:** public holidays come on top of the Weeks Off. Any other country: the Weeks Off alone.
- **Open on Public Holidays:** one tick on the Legal Entity, under Public Holidays, unticked to begin with. Ticked, public holidays are working days and add nothing. Its "i": "Tick it if the business opens on public holidays. Unticked, everyone is off on them, and each month's working hours leave them out." and "In the UK, bank holidays count towards the 5.6 weeks of paid leave; in the other countries, public holidays come on top of it."
- **Founders follow the list:** a founder with no Weeks Off typed is still off on the public holidays the business closes on.
- **Where it counts:** a Founder card's busiest month takes that month's own time off ("Weeks off take"). Every figure that takes an average month -- a founder's delivery hours, a Staff card's hours, Capacity & Delivery, each Offering's cost of an hour, the documents -- takes the year's Weeks Off with the public holidays on top (`withPublicHolidayWeeks`, the plan's first year); the card keeps what was typed. A Partner's or Supplier's leave is theirs, never raised. The Expected Sales ceiling note (Foundation & Engagement) still reads the weeks as typed.
- **The founder's line:** outside GB, "less 13 for weeks off and public holidays".
- **The Weeks Off "i", by country** (`weeksOffInfo`): GB "The weeks a year you are away from work, bank holidays included."; IE, US, CA, AU, NZ "The weeks a year you are away from work. Public holidays come on top."; then "Each month takes its own public holidays and dated Holidays; the rest of the weeks spread over the year. They come out of your working hours before anything else." ("they" and "their" on a Staff card).
- **The examples:** Lumen (GB) moves no average figure; Maya's months follow her dated August Holiday and the bank holidays. Quillfield (US, 12 federal weekdays in 2027): Jordan's 2 Weeks Off become 4.4 for the averages, his delivery hours fall from about 105 to 97 a month, his busiest month is January 2029 (21 hours off).
- Checks: `yearOff.test.ts` (GB inside, on top elsewhere, the open tick, partners never raised, each month's share), the golden figures (`FounderPeriod.test.ts`), the example page snapshots.

### 4.19 A founder's month, from their work (owner, 2026-12-16 13:44 UTC+2, "Hide the working hours and weeks off on the founders cards"; his pick 14:10 UTC+2, "From their Activities and sales"; built)

Supersedes, for founders, the typed Working Hours and Weeks Off of s4.8 and s4.9, the delivery hours line of s4.9, the 85% and shortfall lines of s4.1 to s4.3 and s4.10, and the founders' limit in "Limited by" (s4.4). Staff, Partners and Suppliers keep theirs.

- **A Founder card asks no hours:** no Working Hours, no Weeks Off; the Frequency is the salary's alone ("<Name> frequency of salary"). Dates Away stay on the card for the Calendars; with no Weeks Off they count against nothing. Saved Working Hours and Weeks Off are left behind on reading (`AnswerBusinessCapability.ts`); the card is complete with its Start date and Salary (`CardCompleteness.ts`).
- **A founder's month** (`founderMonths`, `expectedSales.ts`), month by month over the plan: the hours of their activities that month (ongoing and dated, `activityHoursByPerson`) and the delivery the expected sales need of them (`capacityCheck`), delivery recorded without a founder's name shared equally by the founders. Nothing typed and no limit: a founder works the hours their work takes.
- **The Founder card** shows the busiest month as a sum in words (`SumSteps`): "<Name>'s busiest month, <Month Year>": Activities take (an "i" lists each activity's hours); The expected sales need; Hours that month. Nothing while their work takes no hours.
- **Capacity & Delivery:** each founder's "<Name>'s month at the expected sales": Activities take, then what each Offering uses, adding up to "Hours a month". No capacity line, no bar, no 85% line, no "what fits" and no "when to add help" for founders; a Staff card's, Partner's or Supplier's month keeps its bar. "Limited by" names staff, partners and equipment only (`offeringLimits`). Foundation & Engagement no longer says what the founders' hours allow (Questions 17 P2 retired).
- **The cost of an hour** (`offeringEconomicsOf`): the running costs are shared over the founders' hours their work takes at the plan's normal level (delivery at the expected sales and their ongoing activities) and the staff's Working Hours less Weeks Off. All of a founder's hours are charged, so the shared running costs sit in the Offerings' full costs in full.
- **Fair pay** (`fairPayTopUp`, Questions 20 s20): each month, the adult minimum wage for that month's hours of the founder's work.
- **Documents:** the Business Plan's commitment reads the busiest month ("Part-time (about 29 hours a week)"); its Capacity part lists each founder's recurring work, other Offerings and busiest month, with no capacity or shortfall; the Business System export drops the founders' hours columns and the capacity line.
- **The examples:** both lose the founders' typed hours and Weeks Off. Lumen: the hours the running costs are shared over fall from about 475 to 310 a month, an hour's share from £16.72 to £25.62; full costs Homeware £161 to £210, Workshops £35 to £44, Commissions £1,712 to £2,045, Trade £128 to £168, so the Trade price is raised from £132 to £170, a whole price over the new floor (Questions 20 s12.5). Busiest months: Maya 129 hours, Oliver 100, Priya 36. Quillfield: about 147 to 126 hours, $34.66 to $40.45 an hour; Jordan's busiest month (April 2029) is 125.5 hours, "Part-time (about 29 hours a week)" in the Plan. Break even and fair break even unchanged.
- Checks: `DemandCapacity.test.ts`, `fairPay.test.ts`, `offeringEconomics.test.ts`, `founders.test.tsx`, `BusinessCapabilityEditor.test.tsx`, `timeOff.test.tsx`, `CardCompleteness.test.ts`, the documents' tests, the golden figures, the example page snapshots.

### 4.20 Overtime: Working Hours past the law's week (the merged time plan, holidays 9; owner's go 2026-12-16 11:00 UTC+2, "Do what is the best"; built)

- **The law's week** (figures register `overtime-week`, checked 2026-12-16): the United States, 40 hours a week, each hour past them at 1.5 times the regular rate (the Fair Labor Standards Act, for employees not exempt; some states also count a day's hours); Canada, Ontario's 44 hours at 1.5 times (the provinces set their own). Great Britain, Ireland, Australia and New Zealand set no overtime rate in law (an Australian award may): no row, nothing changes there.
- **On a Staff card** (Delivery Team and Admin Team, paid): no field. Where its Working Hours a month, as a week (x 12 / 52), pass the law's week, a line under them says it: "About 46.15 hours a week: 6.15 over the 40-hour week, each paid at 1.5 times, so $266.67 a month more."
- **The cost** (`overtimeOf`, `LegalFigures.ts`; `consolidateCosts`): the hours past the week a month x the pay an hour x 0.5 (the pay already holds one time); the pay an hour is the Per hour price, or a Monthly salary over the Working Hours (`hourlyPayOf`). A monthly line of the card's own, "<Name>: overtime", with its dates and group: the employer's on-costs read it as pay, never as another person.
- **Founders** have no Working Hours (s4.19), so no overtime.
- **The examples:** neither changes. Lumen & Loom is in Great Britain; Quillfield (Colorado, US) has no staff.
- Checks: `overtime.test.ts`, `timeOff.test.tsx`, `LegalFigures.test.ts` (every row sourced).

### 4.21 No Weeks Off on Staff cards: the law's paid leave as information only (owner, 2026-12-16 16:09 UTC+2: "I said that their need and contract would be defined by the offering's delivery needs. So the time off should be removed from the human resource cards too. If later on would be required to know the working hrs per year or month for a worker we could calculate it according to his hours and contract. Keep as information only for now."; built)

Supersedes, for Staff cards, the Weeks Off of s4.8, the monthly Weeks Off and the public holidays on top of them (s4.18), and the Dates Away's count against the Weeks Off (s4.17).

- **A Staff card asks no Weeks Off.** Its Working Hours are the hours a month the Offerings' delivery needs of the person; their "i" names the country's least paid leave and its note (figures register `annual-leave-least`, `paidLeaveInfo`), with "For information: it is not taken out of the hours." A saved Weeks Off is left behind on reading.
- **No figure takes leave out of the hours:** the staff's hours the running costs are shared over (`staffWithHours`), what limits an Offering (`offeringLimits`), each Staff card's month in Capacity & Delivery (no "Weeks off take" step) and the capacity check read the Working Hours less ongoing activities only.
- **Dates Away stay**, on Founder and Staff cards, every kind on the Calendars only; no line counts holiday days against anything. The public holidays stay on both Calendars and on the Legal Entity's "Public Holidays" record. The Legal Entity's "Open on Public Holidays" tick is removed: it only fed the Weeks Off.
- **Later:** a worker's hours a year or a month will be worked out from their hours and their contract (the contracts proposal, K1 to K5).
- **The examples:** Lumen's studio weaver loses "5.6" Weeks Off; the staff hours the running costs are shared over rise a little, so full costs fall: Homeware £212 to £210, Workshops £45 to £44, Commissions £2,074 to £2,057, Trade £170 to £168 (its price, £170, stays over it). Quillfield has no staff: unchanged but for the tick.
- Checks: `timeOff.test.tsx`, `datesAway.test.ts`, the example page snapshots (`yearOff.test.ts` and `timeBudget.test.ts` retired with their files).

### 4.22 Leave and tasks in the Workbook's Taskbook (owner, 2026-12-17 08:14 UTC+2, "Let's create a Taskbook in the workbook. There could add the leaves, and the tasks. No need to have the holidays in the founders card. The taskbook should be connected with the organization calendar."; 09:50 UTC+2, "Proposal go. Check what is the most common wording"; built)

Supersedes the place of s4.17's rows (Founder and Staff cards) and the Calendar kind "Dates away".

- **One word, Leave:** the law of every country the app serves calls a person's days away leave (NZ employment.govt.nz "Leave and holidays"; Fair Work Australia "leave"; Ontario's ESA "leaves of absence"; US DOL "FMLA leave"; Acas "sick leave", "parental leave"); leave trackers say the same (Timetastic, Leave Dates), where HR suites say "Time Off" (BambooHR, Gusto). "Dates Away" leaves the app.
- **Where:** the Workbook's Taskbook (Workbook spec, "The section: Taskbook"); no Founder or Staff card holds the rows now. The rows are s4.17's, unchanged (Kind, From, To), "+ Add Leave"; saved as before, `datesAway` on the person.
- **Tasks:** a row each, its name, its **Due** date (today when it appears) and its **Done** tick, "+ Add Task", rows in Due order; saved as `tasks` on the person (`tasks.ts`). No priority, labels, reminders or repeats. (Since 2026-12-19 each task is a One-off Activity card: s4.23.)
- **On the Calendar:** kind **Tasks** (recommended): "Task" or "Task done", "Jordan Ellis: Renew the domain name", on its Due day, with a Done tick ticked in the Taskbook too, and "Open task"; kind **Leave** (was "Dates away"): "Leave (Training)", with "Open leave". Both open the person's row in the Taskbook (`openPlace`, kind `taskbook`).
- **The examples:** Lumen's Maya Chen 3 tasks (one done), Oliver Grant 2; Quillfield's Jordan Ellis 3 (one done). Leave rows as before. No figure moves.
- Checks: `tasks.test.ts`, `Taskbook.test.tsx`, `datesAway.test.ts` (the Calendar's leave), `founders.test.tsx` (no Leave on the card), the example page snapshots.

### 4.23 The organisation planner (owner, 2026-12-19 12:49 to 15:45 UTC+2, the doc "Taskbook: one organisation planner", v4; his go 15:45 UTC+2 "Make sure that the plan follows the app's design system, and start building it"; PR 1 and PR 2 built)

- **The Taskbook only arranges the Activity cards' hours** (12:46 UTC+2): the card says why and how many Hrs, the Taskbook says when. It never changes a card. Its sections, Daily, Weekly, Monthly, Quarterly, Annually, then Events & one-time, each change the ones before them, never the other way round (Workbook spec, "The section: Taskbook").
- **Tasks are One-off Activity cards** (12:46 UTC+2): a saved task is read once as a One-off card (category Operational, Start and End the Due day, Completed once that has passed); there is no "+ Add task". The rows of s4.22's Tasks, their Calendar kind and their Done tick are gone; a one-off stands on the Calendar on its End date (**Activity deadline**).
- **Placing** replaces s4.7c's hours by weekday and key day with rows (`slots` in `placements`, by person: When, Total Hrs, Times, Start, At closing, Move to); a placing saved before is read as rows. Nothing is placed for the founder: Daily on every open day and one-offs on their dates stand untimed; Weekly and later wait.
- **Time is not taken twice; breaks by country; leave and holidays take the work's place; due work is flagged, never moved on its own** (13:35 and 15:30 UTC+2).
- **Costs** (12:46 UTC+2 "extra working hours counted and costed per country law"; 15:41 UTC+2, U1 and U2): staff hours past their Working Hours and past the law's overtime week, public holidays worked (Ontario, NZ), a supplier's added Hrs by the hour or the day, an Offering utility priced by use (`taskbookCosts.ts`). Partners, founders, premises utilities, a per-bill price: nothing.
- **The time grid** (PR 2, the doc's section 8): a grid a section over its rows (`TimeGrid`), a lane a person; drag to move, drag the lower edge for the Hrs, x to remove, a click or tap opens the rows; touch and hold to pick up; fitted to the screen, the hours from the earliest at the top, a mark an hour (no zoom since 2026-12-20); blocks rounded, in 10-minute steps, never under 10 minutes, times as hours and minutes ("02:30 Hrs"); a phone one day at a time; the funnel also chooses sections; Weekly says each member of staff's "39:00 of 37:30 Hrs this week". A one-off's Hrs, until arranged, are spread over the open days the person is not on leave.
- **The examples, fully placed** (N9): Lumen's 5 tasks and Quillfield's 3 are One-off Activity cards (Quillfield's domain renewal dated 10 Dec 2026, done). Lumen: Oliver's Monthly bookkeeping on the First Tuesday (the accountant's on the First working day), the stock count the Last Friday from 10:00, the Saturday stories joined to Friday's (the workshop fills Saturday), and Events & one-time moves the stock count off Christmas Day, the January leave and Good Friday. Quillfield: rows for every Monthly activity (sales calls and proposals four days of 7.25 Hrs, the Second to Fourth Wednesday and the Third Friday; bookkeeping the First working day; LinkedIn the Second Thursday; the newsletter the Third Tuesday; online representation the Second Friday; events the Fourth Friday), and Events & one-time moves the work off the April training, Juneteenth, the July leave and Veterans Day. Nothing in either runs past closing or stands due on leave. Neither has staff or added Hrs: no figure moves.
- **Typical grids, Leave by kind, the Year** (owner, 2026-12-20 18:02 UTC+2): the routine sections' grids are a typical day, week or set of key days, tied to no date ("It is just a typical day and week. Same for the monthly. Which dates of the month are important?"); the Plan has no card of its own, Opening Hours first ("Opening hours should exist before the plan"); an activity with no Hrs is a warning on its row and in the Review ("that should be a warning already"); Leave by kind, numbered, each row's working days, "+" and x, a total a year, staff's holiday by law and what remains, past leave locked and earlier years in the Log; the Overview gains the Year, twelve months of days (Workbook spec, "The section: Taskbook"). No figure moves: the typical grid is a view of the same rows.
- **The round of 2026-12-21** (owner, 08:05 to 09:21 UTC; Workbook spec, "The section: Taskbook"): Opening Hours ticks in front of the days, a day not ticked turned off; **Public Holidays** a subsection, each holiday's tick, date and hours (`holidays` by name, `holidayHours`; `holidayNames` on the placing context); the fold arrow opens a row once; activities from the least Hrs (the funnel's Order: Most, A to Z, Z to A); the team side by side; the **Responsible** a line of words, never placed ("a supervisor ... It should not count in the taskbook"); **partners and suppliers out of the Taskbook** (no lane, rows, Log or Overview row; their added Hrs cost nothing: their card holds their Hrs and cost); Leave booked by period (`PeriodCell`), a waiting calendar under the last row, this year and the next, **Request Leave** (Holiday, Parental, Training); the grids' **Size** picker (Small, Medium, Large, Fit) and **legend**. Work with no Start of its own begins at the Usual Start, or at a later opening that day (a short Saturday). **The examples as plans** ("Add a daily activity in the examples ... gather all the same activities in a day together"): Customer communication is **Daily** in both (Lumen half an hour each open day, Quillfield a quarter of an hour each working day); Lumen's Weekly work is one block an activity a day, one after the other from 09:30, split only by the fixed Friday upkeep and tidy, its bookkeeping the First Tuesday from 13:00; Lumen's leave of 2028 goes. An event over several days (10:13 UTC: "Events could be more that one day"): Lumen's "Run the Handmade Chelsea stand", 5 and 6 November 2027, Oliver the Friday (his studio work that day removed in Events & one-time), Maya the Saturday while Oliver runs the workshop; Oliver's Saturday Customer communication waits for Monday (a Weekly change). No amount in the forecast moved; Lumen's running costs a delivery hour read £14 (was £15) and Quillfield's AI Workflow Audit costs $1,201 (was $1,202), the shared costs following the hours.
- Checks: `taskbookPlan.test.ts`, `taskbookCosts.test.ts`, `tasks.test.ts`, `Taskbook.test.tsx`, `PeriodCell.test.tsx`, the example page snapshots; layout `taskbook-time-grid`, `taskbook-leave-rows`, `taskbook-year`.

### 4.24 Production on a Production activity card (owner, 2026-12-20 02:07 to 03:58 UTC+2, the doc "Resources that run by themselves", section 7; his go 03:58 UTC+2 "remember to follow the app's design system, and i where it is necessary, after completing the changes, update the documents and examples"; PR 1 built)

- **The Production tick** stands only on a Production activity of Offering's Capability (`productionAllowed`), before the Team. It needs one linked Offering ("Link one Offering below first."): the Rate belongs to that Offering, so a machine that makes two Offerings has two cards.
- **Unit**: a dropdown of the Offering's Production Machinery, Devices & Tools, Site Hire and Workshop & Storage cards (`PRODUCTION_UNIT_GROUPS`): each is busy for a time with each run. With a Unit the Team may stay empty (CardCompleteness: no "Team" missing); people who work the whole run (a roaster, a loom) stay in the Team.
- **Hrs** (owner, 01:36 UTC+2: "the operational hrs are in the taskbook"): the Unit's hours for the card's period (a day, a week ... or in all), its own, as a Team row's; the Taskbook arranges them.
- **Rate** (owner, 01:36 UTC+2: "place 2 inputs for the rate"): units made in hours, two cells (the units, and the hours in the Time cell, hh:mm: 25 minutes is 00:25, up to 730:00). The hours include set-up, warm-up and cooling; the units count good ones only (the Rate's "i").
- **Inputs** (owner, 01:00 UTC+2, points 5 to 7; 01:36 UTC+2 "+ and x"): rows of dropdown cells with + and x, as the Resources'. A Materials & Stock card takes its amount a unit in its card's unit; that amount IS the Delivery card's DV17 figure (`delivery.needs`), so the cost a sale follows it (costs.ts `needOf`). A Process Utilities card takes no amount: its own consumption and price set its cost.
- **Makes**: whole runs only, `productionMakes`: the Hrs over the Rate's hours rounded down, times the Rate's units, times the Unit card's Qty; a routine adds an average month. "Makes 5 lamp shades a day, about 108 a month."
- **Financials** (unchanged; owner, 01:00 UTC+2, points 8 and 9): a Unit card is an Offering card, so a bought machine or device is an asset written off into the cost of sales over its useful life; materials and utilities are in the cost of sales.
- Kept as `production` on the activity (`BusinessActivityProduction`), only on a Production activity. Checks: `production.test.ts`, `CardCompleteness` tests, the example page snapshots.
- **Limited by** (PR 2, P3): the Delivery card, Expected Sales' Capacity source and the Business Plan's verdict read `productionLimit`: every running routine Production card linked to that Offering alone, with a Unit, Hrs and a Rate, its average month added up and rounded down, the Units named ("Limited by: Second-hand floor looms, about 26 a month"). DV7 and DV8 (Equipment or a workspace, Which one?, How many units can it hold at once?) are retired: a saved Equipment tick moves once into Other, "Equipment or a workspace, holds N at once" (`asDeliveryMap`); a rack or a tank becomes a batch Unit (Rate: 40 in 168 hours).
- **The Taskbook** (PR 2, P4): each Unit of a running Production card has its own lane after the people, placed like a person with the section's Hrs (`withUnitLane`, the Taskbook only: the card, its costs and the founders' hours keep the Team as typed). A Unit runs any time of day, as a partner does, with no breaks or leave. A run that cannot start where it is placed, because another card holds the Unit then, is flagged (`clash`): the grid outlines it ("the Unit is busy with another card then") and the rows say "The Unit is busy with another card then: change a Start". Hrs that do not fit the day are "not placed", as for a person.
- **The Business Plan** (PR 2, P5): Operations has a Production table, a row a running Production card: Activity, Unit (× its Qty), Makes ("6 Handwoven Throws a week, about 26 a month"), in the card's own words (`productionMakesText`, one owner with the card's line).
- **The activity's rhythm line** (its tile, the Inventory): a Production card with no Team says its Unit's Hrs ("Weekly, 36 hours").
- **Example:** Lumen's "Weaving on the looms" (weekly, the two second-hand floor looms 36 Hrs each, 1 throw in 12 hours: 6 a week, about 26 a month; yarn, labels and packaging as Inputs), placed Monday to Thursday 8 Hrs and Friday 4 Hrs from 09:00 in the looms' lane. Maya and Oliver's weaving hours stay on the Throws' Delivery card, so the card's Team is empty and no hour is counted twice.
- **Small machines and devices** (PR 3, P6): the Settings capitalisation limit, left empty, takes the country's low-value limit (US $2,500, CA $500, NZ $1,000; GB, IE and AU the founder's), so a cheap device is OpEx and a dearer machine an asset written off over its life; the field shows it and its "i" says where it comes from (Costs, Funding & Position spec, 30.6). Quillfield (US) now leaves it to the default: only the "Capitalisation limit" line moved, $500 to $2,500, no amount.

### 4.25 Opening stock: what is ready on the opening day serves the first sales (owner, 2026-12-21 13:26 UTC+2, "Make a well structured and detailed plan about these changes"; his go 13:45 UTC+2 on the doc "Plan: opening stock in Tiles", PR 1: C1, C1b, C2; built)

- **The rule** (the plan's section 2): whatever an Offering needs on day one starts before the work that uses it, and that work finishes by the Opening Date. Nothing new is typed: the opening stock is read from the cards.
- **Only a Physical product** (its Type, Page 1) has opening stock (`openingStockInputOf`); a Service's kits or a Digital product's content never do. Without an Opening Date nothing is counted.
- **Made** (C1, `madeBeforeOpening`): a Production card linked to that Offering alone. Its runs are spread evenly over the card's days; a run's units are ready when the run has ended and the Delivery card's Calendar Time has passed since it started, whichever comes later. A one-off counts the runs ready by the Opening Date ("in all"); a routine that starts before the opening counts its average month over the days before it, less the Calendar Time. Whole units only. A completed one-off still counts: it made them.
- **Bought in or made by a supplier** (C1b): an Offering with no Production card counts the sales its Materials & Stock cards dated before the opening can serve: each card's Qty over what one sale needs of it (DV17, one where not said), the fewest of them (120 raincoats and 100 boxes serve 100 sales). Materials a Production card uses are never stock of their own: their cost goes into the units made.
- **Sales from the stock first** (C2, `salesBeyondStock`): each month the expected sales take what the stock still holds; the rest carries to the next month. The founders' and others' delivery hours (`salesCapacity`, `founderMonths`) and the Production cards' limit count only the units beyond the stock, so a month passes the limit only where its sales pass the stock plus what is made.
- **Example:** Lumen's "Weave the first throws" (10 to 31 March 2025, 80 Hrs on the two looms, 1 throw in 12 hours, Calendar Time 0.4 weeks) has all 12 throws ready on 1 April; the first throws sold take no weaving hours. Quillfield sells no physical product: nothing is counted.
- **At cost** (PR 2, C3; Foundation 1, C14): Lumen's 12 throws are £797.40 of materials (£66.45 a throw) and £557.26 of March's studio costs at normal capacity (£1,288 a month, the throws' share by delivery hours, over 26 a month), £1,354.66; the materials of the throws sold from stock are no longer a variable cost again.
- **Dates that cannot work** (PR 2, C7, `productionDateFaults`, the Review's second look): a Production card that starts before its Unit, one of its Inputs or the earliest Workspace card; a Materials & Stock card whose Supplier's Lead weeks have it arrive after the first Production card that uses it starts (or, with none, after the opening). Each item opens the card. Neither example has one.
- **The documents** (PR 3, C4, X2): the Business Plan's Operations has "Ready at the Opening" (each Physical product's units and whether they were made or bought before the opening; Lumen: Handwoven Throws, 12, made before the opening), and the Funding Request says the starting inventory at cost under Cash to Raise Before the Opening (Lumen: £1,355, the stock bought £797 and the production costs it carries £557, moved from the Pre-Operating Expenses), as a plan's start-up assets name the starting inventory apart from the start-up expenses (Questions 20 s30). The export's Total Funding Need is the documents' own (£31,613): the difference seen in a check came from a test without the Global Settings, never the app.
- **The examples** (C5): Lumen's dates already follow the rule (the studio from 1 March 2025, looms and yarn 10 March, the first throws 10 to 31 March, routine weaving from 1 April); Quillfield sells no physical product. Neither changed.
- Checks: `production.test.ts` ("Opening stock", "Dates that cannot work"), `OpeningStockCost.test.ts`, `documentsAsTyped.test.ts` ("what is ready at the opening"), `ExportRenderers.test.ts` (X2).

### 4.26 The machine card and the Production card's Unit rows (owner, 2026-12-21 22:54 UTC to 2026-12-22 01:29 UTC, the doc "Production activity cards: improvement plan", its 14 rules; his go 01:29 UTC "Build it")

- **The machine card** (a Production Machinery or Devices & Tools card of an Offering, `machineParts`): each field its own line between dividing lines, its meaning in its "i" (`machineHelp.ts`). Kept as `machine` on the card (`BusinessMachineValue`, `asMachine`).
  - **Needs electricity, gas or fuel to work** (a tick): rows of a Process Utility (select, or "+ New Process Utility", a blank card linked to the machine's Offerings) and what one hour of running uses, in the utility card's unit, with + and x.
  - **Who works it?** (`RadioChoice` with `dim`: the options not chosen in the off look, and `beside`: what an option opens on its line): One person at a time; A crew together [n]; Shared by several ("i": glassblowers at one furnace) Up to [n]; Runs by itself, with "Mixed runs?" Yes/No and its "i" beside it when the card has two Offerings or more.
  - **Production rate** (a tick): a row an Offering ticked on the card, "[units] in [time] [Mins/Hrs/Days/Weeks/Months]" (`RATE_TIMES`). Clear for a helper that makes nothing (a kiln vent, a compressor).
  - "Booked 156 of 1,460 Hrs a month." (`bookedHours`): the hours every running Production card books of it against its Qty × 730.
  - **Floor space (m²)**, one machine's.
- **The Production card** (`productionSection`): the Unit rows replace the Unit, Hrs and Rate fields. A card makes with ONE kind of Unit: its first row; further rows are more of the same Unit up to its Qty, each with its own Hrs, or helpers (Production rate clear) whose Hrs follow the Unit's (the link symbol pressed, `LinkSymbol` `pressed`) or are their own. The Unit has an "i". The one line under the rows is the rate, "Gas kiln: 80 Stoneware Mugs in 12 Hrs, about 6.67 an hour.", read from the machine card; a space (Workshop & Storage) keeps its own Production rate cells and takes no Hrs. A Unit with no machine facts yet keeps its Hrs and its typed rate, as before.
- **The Unit's Qty** (owner, 2026-12-22: "place a Qty in front of the cell, if the machine card has more than 1. Its amount cannot go above the available numbers of the machines"): a cell in front of the Unit where its card holds more than one, never above that card's Qty (`productionQty`); each of them runs the Unit's Hrs, and each is a Taskbook lane ("Gas kiln 2"). On a floated card the Unit's list runs to the x column and its Qty and Hrs stand on the row under it (the 494px card left the list a few letters). The + under the Unit adds only helpers now; a saved second row of the same Unit reads as a Qty (`asProduction`). Lumen's weaving cards run both looms (Qty 2; a hand machine's people still carry the hours, so no figure moved).
- **Who carries it** (rule 7): a machine that needs electricity, gas or fuel has Hrs on its rows and its people stand in the Production section (the card's Team drawn there, the Responsible picking from it); a hand machine's people are the card's Team and its rows have no Hrs; a machine that runs by itself and needs nothing has neither.
- **Makes** (`productionMakes`, rule 10): the whole runs of each row of the Unit added up (helpers add nothing); a hand machine from each person's runs, a crew from the Team's hours over the crew; a machine or space busy the whole period with nobody at it gives a steady flow, also where the run is longer than the period.
- **Utilities** (rule 11): one read line a utility, every row's Hrs times what its machine uses an hour ("Electricity: 0.47 kWh an hour, 8.88 kWh a week."); the utility card's cost is that use a month × its price (`utilityUseAMonth`, costs.ts).
- **Inputs**: Materials & Stock, Platforms & APIs, Licences, and a Supplier priced per unit (bought-in work). A card with no Unit keeps its Inputs.
- **Hired by the hour** (task 9): a machine, device or Site Hire card priced Per hour costs the hours its Production cards book, a month.
- **Limited by** (rule 14, `productionLimit`): the slowest running card of the Offering, each a step of the making.
- **The Taskbook's flags** (rule 13, `productionFlags`, only in the Taskbook): Team hours placed outside the machine's runs; fewer people than the crew; more than "Up to"; another Offering's run at the same time when Mixed runs is No; more people at hand machines at once than their Qty. Lanes: a row with Hrs of its own is a lane, another of the same Unit "Gas kiln 2" (`productionLanes`).
- **Floor** (task 11): Workspace and Workshop & Storage cards have a Floor area (m²); they say "Machines take 4.50 of 50.00 m²." (the machines' Floor space × Qty and a quarter more for walkways, `floorFit`), and the Review asks a second look when the machines take more.
- **Examples:** Lumen's looms are hand machines (One person at a time, 1 throw in 12 Hrs, 2.5 m²): "Weaving on the looms" has Maya 36 and Oliver 24 Hrs a week in its Team, placed in the Taskbook (Oliver's afternoons from 13:00), so it makes 5 throws a week (was 6 from the looms' own 36 Hrs); "Weave the first throws" lost the looms' 80 Hrs. The warping mill and boat shuttles (now Devices & Tools) are both cards' Resources. The Delivery card keeps each throw's hours, where Capacity & Delivery counts the Offering's costs and needs (owner, 2026-12-22: "Capacity and delivery count an offerings costs and what it requires"), so a founder's month counts a Production card's Team hours only for people the Delivery card does not name (`founderMonths`). With the Global Settings' normal capacity, the studio costs' share moves: Throws £307 to £317, Workshops £46 to £37, funding need £31,613 to £31,352; the opening stock carries £690 of March's studio costs (was £557). A throw's full cost then passed its £310 price, which the Revenue Streams page raises (owner, 2026-12-15): the example now saves it at £312.35, so the pages and the documents read the same funding need, £31,352 (the documents had kept £31,613); `streamsRaisedToCost` (priceRange.ts) is the one raise both read, and `pricesAtCost.test.ts` checks that no saved price in either example waits for it. Quillfield has no Production card: nothing changed.
- Checks: `production.test.ts` ("Machines on Production cards"), `BusinessCapabilityEditor.test.tsx`, `CostRow.test.tsx`.

### 4.27 Staff cards: an Offering, pay by period, the law's least pay (owner, 2026-12-27 05:25 UTC+2: "If a staff is in delivery team (offering) it should have ticked an offering. Staff cards could be placed under the team in the activity cards. Also, their working hours will be distributed / arranged in the taskbook."; his go 07:49 UTC+2 on the doc "Staff cards: the build plan", PR 1: "Review and test the plan, if it passes the test go on ... even the helpful information should be tailored to each country, and any extra in its relative i")

- **A Delivery Team card always has an Offering ticked.** A new one starts with the first Offering; its last tick stays on. Left with nothing else written it is still an empty card and is taken away (Design 2 s11). A card made from an activity's Team takes the activity's Offerings.
- **Pay in the periods the country pays by.** A Staff card's Charged offers only its country's periods: Great Britain Monthly, Annually and Per hour; Ireland Weekly, Monthly, Annually and Per hour; the United States, Canada, Australia and New Zealand Weekly, Annually and Per hour (`staffPayPeriods` in LegalFigures.ts). A period already saved stays. A week's pay is counted as 52 / 12 of it each month and a year's as a twelfth each month, the same as a founder's pay (Business System 6 s5.3); the minimum-wage check reads every period as pay an hour over the Working Hours. Check: `deliveryTeamOffering.test.tsx`, `staffPayPeriods.test.ts`, `staffPerHour.test.ts`.
- **Every "i" by country.** Each help text on a Staff card says only what holds in the business's own country, with that country's figures, names and official page; anything more goes in the "i" of its own field.

## 5. Sustainability: "Can the Expected Sales Be Delivered?"

- **Today** (`capacityBlocks`, the Business Plan's Operations, Capacity, since the round of 2026-11-20 18:35 UTC+2, Questions 20, section 14): each founder's delivery hours, recurring work, what remains and the busiest month, then the first month short or the busiest month's hours, and who delivers outside the founders' hours.
- **Proposed, in the same `FigureTable` and verdict line:**
  - a column or row mark for the months above 85%, and the verdict names "the first month above 85%" beside "the first month short" (4.1);
  - the sales and revenue beyond the ceiling in the first such month (4.2);
  - the month to start adding capacity (4.3);
  - External Professionals' hours above their DV11, by name.
- **Reads:** `capacityCheck` gains the ceiling and returns `firstAboveCeiling`; nothing else on the page changes.

## 6. Order of building

1. The rename (section 1): words, tests, examples, docs.
2. 4.1, 4.2 and 4.3 with section 5: no new question, the largest gain for the plan.
3. DV6 (Customers in one session), then DV7 and DV8, then DV9 and DV10, then DV11.
4. 4.4 now for D3 (no seasons: Questions 18, C10, removed 2026-12-17).

Each step: tests, the examples (`src/data/examples/`), the golden files, Questions 6 (`npm run docs:index`), Interface 8, the Infrastructure & Capability specification and the log.

## 7. The Lumen example: Weaving Workshops sold through the Online Store

- **Today:** Weaving Workshops' two Customer Sources are a Sales funnel through Instagram (about 160 enquiries a month, 25% ask for dates, 50% book: 20 places) and Referrals (20 introductions, 60%: 12 places); 32 places a month. Its Purchase approach on Customer Engagement is "Simple online booking", and the Online Store (Website) serves every Offering. With the 20:25 rule (a channel's share of revenue split by what each Offering sells through the expense's own subchannels), Shopify Basic and Shopify Payments, shared 70/30 with the Workshops, fall wholly on the Collection: the Workshops sell nothing through the Online Store.
- **Proposed (A, recommended):** the funnel's subchannel becomes the Online Store, with its Basis: "About 160 people a month ask about workshops through Instagram and the Facebook group; one in four opens the dates in the online store, and half of those book there." The places stay at 32 a month; the Online Store's costs are then shared by what each Offering sells there.
- **B:** a third Customer Source, Online Store visitors who book without asking first (for example 200 visits, 2%: 4 places). It adds sales, so the forecast and every figure after it move.
- **[decision 7]** A or B; and whether the bookings go through the Shopify store or the Workshop booking app (£23 a month), in which case the subchannel is Website › Booking / Registration Page and the booking app is its expense.
- **Then:** the example JSON, its golden files and the Inventory's shares are rewritten and checked on the page.
- **Since 2026-12-23** (owner, 12:17 UTC: "It should not have a website at least at the beginning, so no domain expenses etc."): Lumen has no Online Store and no Shopify; the Workshops are booked and paid on ClassBento (20% a marketplace booking), its funnel's subchannel, and the throws sell on Etsy. This section is kept as the record of decision 7.

## 8. Decisions for Thanos

1. The floating card keeps the caption "Delivery" (recommended; built so on 2026-11-16), or takes "Capacity & Delivery" too.
2. A mark on the capacity bar at 85% (one addition to the bar's shared style), or the line under the bar only.
3. Which Offerings ask DV6: those whose O1 or O3 answer is a session, class, workshop or event (recommended), or every Per unit Service.
4. The ceiling fixed at 85% (recommended), or a figure in Settings.
5. Which Offering's sales give way above the ceiling: the last in the budget (recommended), or each in proportion.
6. The lead time to add help: 8 weeks (recommended), or asked once on the Founder cards.
7. The Lumen example: A (recommended) or B, and the Shopify store or the booking app.
8. The code prefix DV for the Delivery card's questions.

**Answered 2026-11-17:** each as recommended (decision 1 built 2026-11-16).

## 9. The Skills band (LC1), built 2026-11-16

The owner, 2026-11-16 20:25: "capacity and capability should be unified, and the capability section to be removed." The Legal Entity's Capability tile (its two texts, Gaps and Cover) is gone; what it asked is asked here, between the Capacity and the Delivery cards.

- **The dialog, in order:** 1. Capacity, as before; 2. **Skills**; 3. the Delivery cards, three a row.
- **LC1, "Which skills does the business still need?"** Ticks, one a line: Bookkeeping and tax; Legal & contracts; Marketing & social media; Selling; Design; Website & technology; Making or producing; Customer service; Delivery and logistics; Other (a numbered list, one skill a row). Its "i": "Skills the plan needs that the team lacks today. Each one's cover comes from the Team of its activities."
- **The cover, read, never typed.** Beside each ticked skill, "Covered by:" and the names on the Team of the activities in its group, each a link to that card: Marketing & social media from Marketing; Selling and Customer service from Sales & Customer; Making or producing and Delivery and logistics from Production; the rest, and every Other row, from Infrastructure's Pre-Operational and Operational. With no one there, "Not covered yet", a link to the Activities tile.
- **Notes:** one shared Notes field (`NotesField`), with no placeholder.
- **Saved as** `skillsNeeded` (the ticked ids), `skillsOther` (the rows) and `skillsNotes` on the Business Capability answer (`src/framework/engine/capability/skills.ts`).
- **Read once from the old answer.** While `skillsNeeded` has never been saved, every reader takes the Founders Profile's `teamGaps` as Other rows, one a sentence, and `teamCover` as the Notes; the page saves that the first time it can write, where that text is there (a page opened fresh is left as it is). `teamGaps` and `teamCover` are kept as legacy keys, read only.
- **Readers:** the Business Plan's "Skills and Cover" (each skill with its cover or "not covered yet", then the Notes; left out when there is nothing); the Business System's export (Offering's Capability, after Delivery); the Review (one item per skill not covered yet, linked to Capacity & Delivery). The Founders Profile's export holds the founders alone.
- **The code LC1** is this document's. Questions 6 registers the Foundation's cards only (page 1 of the Business System, the Organisation and the Positioning), so LC1 is not in it.

## 10. Built 2026-11-17: the band, the card, and what can hold up delivery

The open decisions and gaps, Group 3 (owner, 2026-11-16 21:51; the coordinator's brief). Codes are permanent; DV5 is retired.

- **The bar** (`delivery-budget-bar`, one for founders and the people beside them): a fixed mark at 85% (`PLANNING_CEILING`, `DemandCapacity.ts`).
- **The line under a founder's bar:** above 85%, "99% of Maya Chen's delivery hours at the expected sales. A plan holds best at 85% or less: that leaves room for a busy week or a day off."; at or below, "72% of Maya Chen's hours: room for a busy week or a day off." Its "i" adds the ceiling, after Choo (2016) and Kingman (1961).
- **What fits** (4.2): the last Offering in the budget gives way first, the one before it where the last cannot take all the excess. One Offering: "At 85% of Maya Chen's hours, about 14 Bespoke Commissions a month fit. The other 4 a month, about £380, need more hours or help." Several: "At 85% of Maya Chen's hours, 3 Trade Collection orders and 1 Bespoke Commission a month, about £2,832, need more hours or help." (`offeringCount`: a name said in the plural counts itself, any other counts orders.) The sales beyond stay in the forecast as the founder set them.
- **When to add help** (4.3): "Maya Chen passes 85% in June 2027. To have help by then, start looking by April." -- the plan's months at the expected sales (`salesCapacity`, `firstAboveCeiling`), 8 weeks ahead; its "i" cites Totaljobs (2025) and GOV.UK (PAYE, Employers' Liability insurance).
- **Busy times** (4.4): where a Profile answers D3 with Evenings or Weekends and an Offering of its Segment is delivered in sessions: "Your customers buy in the evenings and at weekends: plan the delivery hours for those times."
- **The people beside the founders:** a Staff, Partner or Supplier card with "Hours a month they can give" gets its own bar and line: "Ana Ruiz: 30 h needed a month, 20 h available."
- **DV1** is O3's record where O3 is answered (a saved card follows O3).
- **DV6, Customers in one session:** asked where the Offering is delivered in sessions (O1 A live online session or An in-person service, or O3 Per session) and DV1 is Per unit; DV3 then reads "Working Hours per Session, by person", the hours a customer are DV3 ÷ DV6, and the total line adds "about N h a customer". Its "i" as section 3.
- **DV9 and DV10, Set-up for a batch (hours) and Units in a batch:** asked for a Product or Hybrid, DV1 Per unit, unless O14 is Made to order; each unit carries DV9 ÷ DV10, each person in proportion to their own hours; the total line adds "set-up adds N h a unit".
- **DV12, What can hold up delivery?** (replaces DV5, Constraints; its Equipment tick retired 2026-12-20, s4.24): ticks -- Equipment or a workspace (DV7 "Which one?", this Offering's Resource cards; DV8 "How many units can it hold at once?", checked against the units running at once, Little's Law: "About 4 running at once: the floor looms hold 3. Plan for a longer Calendar Time, or add to the floor looms."); Materials or stock from a supplier (DV13 "Which supplier?", this Offering's Supplier cards; the Supplier card's Lead time is added to the Calendar Time, with "Linen yarn takes 3 weeks to arrive: order 3 weeks ahead of the busy months."); Other (a numbered list). Its "i": "Think about what slows you down when orders pick up: a machine or room, or materials arriving. Tick each one that applies." Partners' time, seasons, skills, licences and money are left out on purpose: the bars, Busy times, Skills, Registrations and Financial Position cover them. A saved Constraints text moves once into Other, one row a sentence; DV5 is retired, replaced by DV12, and its start from O10 with it.
- **Production activities** linked to an Offering show its Delivery hours as a record: "Homeware Collection delivery: 3 h a unit", a link that opens the Delivery card.
- **The export:** the Delivery table's last column is "What Can Hold Up Delivery".
- **Lumen:** Weaving Workshops hold 3.2 h (Maya Chen) and 0.8 h (the tutor) a session for 8 customers, the same 0.4 h and 0.1 h a participant; option A is in the example (section 7).
- **When customers expect it sooner** (Group 4b, 2026-11-17): the card says "Customers expect it within a week, and making and sending it takes about 3 weeks. Keep some ready-made stock, or tell customers 1 to 4 weeks." where the Calendar Time, a supplier's lead time and the sending (O20) take longer than O15 allows.
- **A needed skill's cover, skill by skill** (owner, 2026-11-18 02:31): Marketing and Making keep their group's Team (Marketing's, Production's); Selling the Sales activities but customer service; every other skill the activities whose name says it, in any group -- bookkeeping, a contract or a trade mark, the website, design, customer service, delivery (`skillCover`, `SKILL_WORDS`). Lumen's Website & technology: Oliver Grant, who launches the website (it had listed the lawyer and the accountant). Its "i" says so.

## 11. Decided 2026-11-18: the order a founder thinks in

Owner, 2026-11-18 10:38 UTC+2: "Check the Capacity & Delivery dialogue and the floated card's structure, layout, sequence, content and wording."

- **The dialog** opens on what is delivered: the Delivery tiles first, then the Capacity band, then the Skills band. Each band is the shared `DialogSectionBand`. Before this, the tiles stood last, under the Skills' Notes, with blank faces.
- **A Delivery tile's face:** how it is delivered (DV1, "Per unit" or "Every month") and the hours it takes, everyone together ("5.3 h a unit", "4 h a session", "6 h a client a month").
- **The card, in order:**
  1. What is delivered: DV1 (and DV2, Hours Given).
  2. Who does it and how long: DV3 by person and the total, then DV4, Calendar Time. The note on when customers expect it follows the Calendar Time it is about.
  3. How many at once: DV6, or DV9 and DV10.
  4. What can hold it up: DV12 and its DV7, DV8 and DV13.
  5. The results: "While one runs" and "At expected sales". These read every answer above them, so they come last; before this, they stood between DV3 and the Calendar Time.
- **The card's bands** (owner, same message: "fix the style of the dialogue and the floated cards to fit the other and follow the related rules"): each step above is a box of the shared bands, as a Customer Engagement card -- What Is Delivered, Who Does It & How Long, How Many at Once (where it is asked), What Can Hold It Up, Results -- its title band, then its questions in bands of their own, the tints alternating (`SingleColumn`, `EngagementBoxes`, `EngagementBox`). The card stands in the floating card's content box (`column-tile-content`), so its bands reach the card's edges.
- **The rows and their cells** (owner, 2026-11-18 12:41: "Fix the fields and their cells properly"): each person's hours fill the answer column to the content edge, the name in the label column, as the card's side-label rows. Customers in one session, Which one?, How many units can it hold at once? and Which supplier? stand under their labels -- their words, or a resource's own name, are longer than the side column holds --, a number cell short, a dropdown as wide as its longest option.
- **Wording:** the labels are unchanged. Field labels on the other pages use both cases ("Customers Buy", "Units in a batch"), so there is no shared rule to follow on this page alone.
- **One owner for the founders' month** (owner, 2026-11-18 16:55, "Do all 8"): the founders' table at the expected sales is this tile's Capacity band alone; the Delivery Check (Questions 20, section 8; since 2026-11-20 the Business Plan's Operations, Capacity, Questions 20, section 14) says only whether the expected sales fit, their busiest month and who delivers outside the founders' hours, with a link here.

## 12. The Delivery card: the first design

(Moved here from Questions 2, section 10.1, on 2026-11-21: the tile's design and its reasons stand with what was built. The sub-section numbers are Questions 2's, so a citation such as "Questions 2, 10.1" finds its text here.)

### 10.1 Delivery card

Kept: Delivered (Per unit; Every month), now **derived** from O3; Hours Given (Per month; Per week), recurring only; working hours per person; Calendar Time in weeks, one-off only; Constraints (now **W3** ticks plus the note). New: **W1**, **W2**. Delivery capacity counts founders only; employees and contractors are not modelled **[D]**.
