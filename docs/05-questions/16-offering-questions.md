# 16. The Offering card: every question and option, as built in part

Status: **specification**, as built in part (O12 not built), written 2026-11-03. Every question of the Offering card (Business System, page 1, tile "Offerings"), in the order it is asked. For each: its control, when it is asked, its options, what its "i" says and what it connects to. The Type, the needs addressed and the text boxes are built; the questions O1 to O4, O3b, O6 to O8, O10 and O14 to O18 are **built** too (owner, 2026-11-07: "Update the Value Proposition and Offering card according to their docs"; `OfferingQuestions.ts`), O12 is not.

Related: Questions 12 (the Segment: age, how they pay, the kind of area), Questions 13 (the Profile: the needs, B1, D2, E3), Questions 8 (Positioning: the Differentiation and the buyer's outcome saved there before 2026-11-08), Questions 14 (K14, the Segment's Differentiation), Questions 14 (the Competitor: K8), Questions 15 (the Value Proposition, which reads O1, O4 and O8), Research 3 (the lists L1 and L11, the value crosswalk 5.2a), Questions 7 (the Organisation's fields: the Opening Date for O2; the activities and the country for O12), Questions 2 (6.8, 7.4, 10.1 to 10.3 and 11.7, the design this refines), `src/framework/engine/answers/AnswerBusinessFoundation.ts` (the card today).

**The card's order:** Questions 6 (the questions register) lists the Offering's questions box by box in the card's order; the codes O1 to O18 are permanent ids, not positions.

**Where it stands.** The Offerings are the third tile of the Segment's frame, after the Segment Description and the Competitors and before the Value Proposition, which is drafted from them (owner, 2026-11-08; built the same day). The tile's instructions: "Turn customer problems and functional needs into practical product features and solutions." and "Make sure each one answers your Profiles' needs." (it pointed forward to the Value Proposition until 2026-11-08).

**What the card is.** An Offering belongs to its Segment, as a Profile does. Sections 2 to 5 read it by id and never copy it (the page specifications' README, point 1). The card has these parts, in order:
- **The head:** the number, the name cell and the one x (built).
- **The Type** (built; since 2026-12-18, owner, "Build it" on the Offering description proposal): **Physical product, Digital product or Service**. Hybrid is gone: a product and a service sold together are two Offerings, one for each part. A category splits into groups only where the groups carry different facts on this card (owner, 2026-12-18 14:17 UTC+2), so no Type has groups; a Service asks O1, one tick, Classes & events (owner, 16:21 UTC+2: "So no groups at all"). The Types are ordered by the Organisation's activity codes (`offeringOrder`, `OfferingActivities.ts`) and the one that fits alone starts; none is hidden. No "Other" (owner, 2026-11-04; built 2026-11-08: a saved "Other" still shows until it is changed). An Offering with no Type is an open item on the Review ("[Offering]: Type: not chosen yet.", 2026-11-09), as Infrastructure & Capability reads it (Questions 2, 11.7).
  - *Saved answers, read once (`offeringTypeRead`, `businessFoundation/offeringTypes.ts`):* a Product takes the Type of its old form (A physical item, Physical product; A digital file, An app / online tool or Online access, Digital product; no form, Physical product); a Hybrid takes the Type of its form (no form, Service) and the Review asks, as a second look, to add an Offering for the other part; the old Service forms read as a Service (A live online session ticks Classes & events; the rest no tick). A competitor's K1 "Product" reads Physical product and "Hybrid" is cleared (Questions 14).
- **Functional Needs Addressed** (built; since 2026-11-08 the first band of the Customer Benefit box, owner, P6): ticks of the Segment's Profiles' functional needs. **Built 2026-11-07** (owner: "Update the app"): one tick list, the Profiles' numbered functional items, ticked by each item's id (the same words on two Profiles are one tick, holding both ids), so editing an item's words keeps the tick; a tick saved as words is read as the item's id (`businessSegmentFunctionalItems`, `AnswerBusinessFoundation.ts`); the export and the Customer Engagement page match by id. The functional categories (L17) are read from the Profile, not ticked again here. O13 is retired (it was never built).
  - *A Segment with an end user (Questions 13, 2.4; owner, 2026-11-08):* the functional tasks are the end user's there, kept on the Profile with the same ids, so the ticks are unchanged; O8 reads the worries (E3), which are the buyer's.
- **The six boxes, in two sections** (owner, 2026-11-07: "Approve Decisions 2, 3, and 4 as proposed, and for Decision 1, approve Q1–Q6 with two targeted adjustments"; built the same day; the two sections, owner, 2026-11-09): **Description** holds Function, Customer Benefit and Content & Scope; **Terms & Service** holds Purchase & Delivery and Requirements & Conditions (Support & Communication until 2026-12-17). Each section is a band with its title and its fold, the shared double rule between the two, as the Profile's sections (Questions 13). Each box is a band with its title and "i", then its questions, one band each, then an optional **Notes** (`OptionalNote`) for what no question says; the Notes open when they hold text. The two separate boxes of questions of earlier on 2026-11-07 are gone. The box's prompt is its "i".
  - **Function:** the activities check (section "Offerings against the activity codes" below), O1 (a Service), then, when Classes & events is ticked, Participants (Min, Max) and Duration; O24 (a Physical product). Notes: what it is, by name (the Business Plan reads it).
  - **Customer Benefit:** the Functional Needs Addressed, then O8, then O4 (owner, 2026-11-08, P6: what it answers before what it does best). Notes: the benefit in the customers' words (the Business Plan reads it).
  - **Content & Scope:** O14. Notes: counts, inclusions and limits.
  - **Purchase & Delivery:** O2 (owner, 2026-11-08, P7: whether it can be bought today opens the purchase); O3; O3b, "When do they pay?", a band of its own straight after O3's (owner, 2026-11-09: one question per band); O6, then its follow-ups O20 to O22 where asked (owner, 2026-11-15 16:26); then O15 (built; owner, 2026-11-18 00:46, the review's second batch, 1.7: how long until they have it starts from how it reaches them, so it comes after them; O15's "i" points above). Notes: packaging, the steps and what comes with it (a guarantee, repairs, training: O17 retired 2026-12-17).
  - **Support & Communication** (until 2026-12-17: O7, O17, O23, O16, retired or moved): now the Segment's, asked once in the Offerings dialog (section "Support & Communication" below).
  - **Requirements & Conditions:** O10, O18. Notes: care instructions and standards.
  - Saved text of the boxes is kept: it is the Notes. A question no longer asked, or an option no longer offered, loses its answer; a starting value (O2, O4, O6) shows until that field is changed (another answer does not fix it), and the Business Plan, the export and the Value Proposition read it too (built 2026-11-08).
  - The Business Plan's Offerings table reads "What it does" from the Function Notes, else the form (O1), and "Customer benefit" from the Customer Benefit Notes, else what it does best (O4); the export prints every answer with its question.

**Who it is about, where the buyer is Proxy (2026-11-09; `offeringWho`):** how it reaches them, how long until they have it and what they give you are the end user's: O6 "How do your end users receive it?", O15 "How long until your end users have it?", O10 "What do your end users need to give you?"; the terms are the buyer's: O3 "On what terms do your buyers pay for it?", O3b "When do your buyers pay?"; and what matters most is the buyer's, who chooses (owner, 2026-11-09, as K8): O4 "Which of what matters most to your buyers does it do best?". A Dual-Intent buyer uses it too, so the card keeps "your customers" and "they" there. The documents keep the words as written.

**One term per subject (owner, 2026-11-08, P10):** the card says "your customers" for the customers everywhere (O2, O4, O6, O10, the "i" of O18), never "the customer" or a bare "customers"; the legal rules quoted in O18's "i" keep their own words ("a consumer").

**The rules of the card** are the Segment's (Questions 12):
- A radio is one choice; ticks are several, with the limit shown.
- An example goes in the "i".
- An answer to an option no longer offered is removed on the next choice.
- There is no "Not sure" option (owner, 2026-11-02).
- A slash joins similar things and "or" joins different things. Spelling is UK English.

**What the Offering shapes later.** O3 is the one place that says how customers pay over time; O6 proposes Customer Engagement's channels, as the Segment's Support & Communication does at Support & Follow Up; O1 and the Type decide the goods options of Sections 2 and 3 (Questions 2, 11.7).

## Contents

- [Box. Function](#box-function)
- [Box. Customer Benefit](#box-customer-benefit)
- [Box. Content & Scope](#box-content--scope)
- [Box. Purchase & Delivery](#box-purchase--delivery)
- [Support & Communication (the Segment's, once in the Offerings dialog)](#support--communication-the-segments-once-in-the-offerings-dialog)
- [Box. Requirements & Conditions](#box-requirements--conditions)
- [What changes when an answer above changes](#what-changes-when-an-answer-above-changes)
- [Decided, and still to decide](#decided-and-still-to-decide)
- [The minimum ages to buy (O12): the design and its reasons](#the-minimum-ages-to-buy-o12-the-design-and-its-reasons)

## Box. Function

### O1. Classes & events

*Until 2026-12-18 "What form does it take?", asked of every Type with eight forms; then, the same day, a Service's three groups (Classes & events, Projects, Appointments & ongoing services). Since 16:20-16:21 UTC+2 one tick, no groups (owner: "Instead of asking for a group, lets ask if it is a Classes & Events and place a tickbox. Then the participants and duration, would appear." / "So no groups at all").*

- **Control:** one tick beside the label (`tick`, the shared label tick), saved as `["classes"]`, empty when not ticked.
- **Asked when:** the Type is Service.
- **The "i" says:** Tick it for a class, workshop, event or course: a group of people at a set time. The card then asks its participants and duration. A product and a service sold together: make one Offering for each.
- **The form the readers see (`offeringFormOf`):** a Physical product reads `physical`, a Digital product `digital`, a Service `classes` when ticked, else `service`; the card's starts and filters below read it.
- **Saved answers, read once (`offeringTypeRead`):** a saved Classes & events group stays ticked; a saved Projects or Appointments & ongoing services group, and the old Service forms (an in-person service, an ongoing service, project work), read as a Service with no tick; a live online session reads ticked.
- **Connections:**
  - *Read by:* O6's start (physical: Posted / shipped; digital: Sent automatically online); O3's start (Classes & events: Per session; products: One purchase); O15's start (digital: Straight away); O10's order (Classes & events: Their time or attendance first).
  - *Read by:* Sections 2 and 3 (Questions 2, 11.7): while no Offering is a Physical product, Customer Engagement hides the Physical Delivery and Retail & Wholesale channels where the Segment has none, and Infrastructure & Capability the Offering's Vehicles and Materials & Inventory categories and the Logistics & Fulfilment group where they hold no card; hidden, not deleted (`noPhysicalOffering`). Map: [what each later page reads](../03-specifications/03-business-system/README.md#what-each-later-page-reads-from-section-1-owner-2026-11-08).
  - *Read by:* the Booking / Registration Page at Purchase for Classes & events, and for a Service paid per session; the ways the Offering can be tried first (`segmentTrials`, Questions 17): a Physical product, a free sample and a catalogue (a demo too for a business Segment); a Digital product, a free trial and a demo; Classes & events, a taster session; any other Service, a demo or a taster session; the marketplaces (Fiverr, Upwork for a Service); the units of Revenue & Pricing (Classes & events: Participant or Session; any other Service: Session, Project or Hour).
- **Every list O1 filters shows everything until every Offering has its Type** (built; owner, 2026-11-18 00:46): the marketplaces and D1's ways to try it first; an Offering with no Type yet counts every way.

### Classes & events: participants and duration

*Owner, 2026-12-18 14:36 and 14:49 UTC+2. Asked after O1 when Classes & events is ticked. Saved on the Offering's Capacity & Delivery record (`sessionLeast`, `perSession`, `sessionHours`), which the Delivery card reads; edited only here.*

- **What kind is it?** (Class, Workshop, Event, Course): removed 2026-12-18 21:51 UTC+2 (owner, "Remove it"): it changed only one word on the Delivery card. A saved kind is ignored; the Delivery card says "session".
- **Participants** (owner, 2026-12-18 16:13 UTC+2: "Make participants as subsection with min and max only in the same line. The delivery card would choose the average"): one band, **Min** and **Max** side by side on one row (the Competitor's From and To layout, `business-demand-range`). The plan counts their average, rounded (`sessionMiddle`); with no Min, the Max. The typed usual number (DV16) is retired; a saved one is ignored.
- **Min** (DV15, Fewest until 16:13 UTC+2): never lower than the number whose places cover one session's costs: `fewestToCover` = one session's running costs ÷ (the price less the cost of each place), from Cost of each Offering (`sessionMinimum.ts`, `SessionMinimumService.ts`). A lower number typed is raised to it when the field is left, and it rises with the costs, as a price is floored at its full cost. "i" (owner, 2026-12-18 23:12 UTC+2: "When the least number or participants is defined, this information could in the min i"): At least N: fewer would not cover a session's costs (Cost of each Offering). The plan counts the average of the Min and the Max. The cell's own rule (never 0, never above the Max) is not said (owner, 2026-12-19 01:12 UTC+2: "This information is a rule for the cell how it should work, not an advice to the user").
- **Min and Max kept in order** (owner, 2026-12-18 23:12 UTC+2: "the max should be at least equal, but not smaller than the min. The min cannot be bigger than the max, also it cannot be zero"; `settledParticipants`, `sessionMinimum.ts`), as a field is left: the Min never under 1 nor under the cost floor; a Min above the Max comes down to it, unless the floor needs more, when the Max rises to it; a Max under the Min rises to the Min.
- **Max** (DV6, Most until 16:13 UTC+2): typed; no message is shown. Its "i" says in a few words what to keep in mind, by the Organisation's country (owner, 2026-12-18 16:08 UTC+2: "only place an i next to the max, as information to check"; 23:12 UTC+2: "does not need to have that many details, just a few word on what he should have in mind and pay attention"; `mostParticipantsHelp`, `RoomCapacity.ts`):
  - GB, IE and NZ: "The most the space holds safely: its fire risk assessment, the room for each person and the exits."
  - US: "Never above the room's posted occupant load." CA: "Never above the number the room is designed for, posted on its sign where there is one." AU: "The most the space holds safely under your state's rules." Any other country: "The most the space holds safely under your local fire rules."
  - Every country ends: "A venue, licence or lease may set a lower number." Sources: the Claude Doc "Workspace size and storage: proposal", Research.
- **Aligned** (owner, 23:12 UTC+2: "Fix the alignment"; 2026-12-19 01:15 UTC+2: "Are you sure this is the design's system alignment?"): Participants is a side-label row on the card's grid (Design 2 s4, "One grid in a floated card": label 160 | 12 | XS 80 | 12 | Date 160). "Participants" takes the label column; Min and Max stand side by side, each label over its cell (s4, "Rows that keep their own layout"), the Min cell at 172 under Duration's, the Max cell at 264; "Participants" on the cells' centre line (s5, "A label on its cell's centre line"); on an upright phone at 124 and 216 (`.offering-participants`, demand.css).
- **Duration (hr)**: the length of one session.
- **The Delivery card** shows one line, "Each session: 5 to 8 people, 7 on average, 4 hours." Unticking Classes & events clears the participants and duration from the Delivery card, so the plan no longer counts it in sessions (owner, 2026-12-18 21:49 UTC+2, "edit different parts ... to see the reactions")., with "Change it on the Offering card" linking here (Questions 19).

### Travels up to (miles or km)

- **Asked when:** a Service whose O10 ticks Access to their home or site; after O10 (owner, 2026-12-18). Miles in the UK and the US, km elsewhere. One number, saved on the Offering (`travelsUpTo`).

### Offerings against the activity codes

*Owner, 2026-12-18 14:49 UTC+2: "Make a mechanism to detect and require changes when an offering does not match the existing activities."*

- **Detects:** each Type, and Classes & events, has the activity code families it fits (`KIND_CODES`, `OfferingActivities.ts`: UK SIC 2007 and NACE by division, NAICS, ANZSIC, NZ BIC); an Offering whose kind none of the Organisation's codes fits gets, first in its Function box, a warning naming the codes that fit (for Classes & events in the UK, SIC 85520 Cultural education first) with a button for each that adds it to the Organisation's activities (at most four; a UK company is told to add it to Companies House on its next confirmation statement). No code at all, or a code the tables do not know, is not flagged. A class or event is a service too: an education or events code also covers a Service left unticked (owner, 2026-12-18 21:48 UTC+2, unticking Classes & events brought the warning up).
- **Required:** until fixed, the Review keeps an open item: "[Offering] is a class or event, and your activities have no education or events code: add one on its Offering card." (`offeringItems`, `ReviewItems.ts`).

## Box. Customer Benefit

### O8. Which of their worries does it answer?

*The worry Support (after they buy) is not listed here (owner, 2026-11-07: "fix and optimise the cards, avoid overlapping and repetition"): the Segment's ways to reach you for help (Support & Communication, 1; O7, retired, until 2026-12-17) answer it; any tick counts as answering it on the Value Proposition. O8 is asked only when a Profile has another worry.*

- **Control:** ticks, as many as apply.
- **Asked when:** a Profile of the Segment has answered E3 (Questions 13).
- **Options:** the worries ticked in the Segment's Profiles' E3 (the list L2), in the order of the list.
- **The "i" says:**
  - The doubts that stop your customers buying from you, as your Profiles say. A worry left unanswered shows as an open item on the Value Proposition.
  - Support is answered by the ways customers reach you for help, in the Offerings' Support & Communication. (Until 2026-12-17 it pointed to O7, retired.)
- **Connections:**
  - *Comes from:* the Profiles' E3.
  - *Read by (built, 2026-11-07):* the Value Proposition's open items (Questions 15).
  - *Read by (not built yet):* the actions proposed at the Evaluation stage on Customer Engagement (Questions 2, 11.5, rule 8: price → a quote; trust → proof; fit → a demo). Map: [what each later page reads](../03-specifications/03-business-system/README.md#what-each-later-page-reads-from-section-1-owner-2026-11-08).

**The emotional and social needs are not asked here** (owner, 2026-11-06): the Value Proposition answers them (Questions 15, its one owner). An "Emotional and social needs addressed" question proposed here on 2026-11-03 is withdrawn.
- **Ordered by the Profiles' ratings** (built; owner, 2026-11-18 00:46, the review's second batch, 2.11): the worries the Profiles weigh most (E3's ticks, each by its rating, 1 unrated) first, the rest in their order. Order only.

### O4. Which of what matters most to your customers does it do best?

*Worded on 2026-11-08 (owner, P10) as one phrase with B1 ("What matters most to this person?") and K8 ("How do they do on what matters most to your customers?"), the three questions of list L1; it read "What does it do best for the customer?". The "i" keeps "The first you tick is the main benefit."*

- **Control:** ticks, up to 3. The first ticked is the main benefit.
- **Asked when:** always.
- **Wording by buyer (owner, 2026-11-09):** on a Proxy Segment "Which of what matters most to your buyers does it do best?", as K8 (the buyer chooses); a Dual-Intent or Direct one keeps "your customers" (`offeringWho`).
- **Options:** the list L1, the Profile's "What matters most" (Questions 13, B1):
  - Affordability
  - Speed
  - Convenience
  - Quality
  - Reputation
  - Expertise
  - Personalisation
  - Support
  - Safety / security
  - Values
- **The "i" says:**
  - The first you tick is the main benefit. The same list as "What matters most" on your Profiles and Competitors, so they can be compared.
  - The Segment's Differentiation (under its Competitors) starts the ticks; change them freely.
- **Connections:**
  - *Comes from:* the Segment's own Differentiation (K14, Questions 14; Positioning's, saved before 2026-11-08, where the Segment saved none), then the buyer's outcome saved on Positioning before 2026-11-08, through the value crosswalk (Research 3, 5.2a), as starting ticks (at most three). All seven differentiations start ticks: Performance & Innovation starts Quality and Expertise, Ecosystem & Integration starts Convenience (owner, 2026-11-08); Personal Service & Relationship starts Personalisation and Support (2026-11-08).
  - *Owns the buyer's outcome* (owner, 2026-11-08, "Move all three"): Positioning's question 9 (Questions 8) left the tile and is not asked twice; O4 is its one owner. Each of its four options has its value in L1 already (Lower costs: Affordability; Time saved: Speed, Convenience; Legal & data-protection cover: Safety / security, Reputation; Higher quality & prestige: Quality, Values), so no option was added; a saved `organisation.outcome` starts the ticks after the Differentiation's (`OUTCOME_CROSSWALK`, `OfferingQuestions.ts`).
  - *Read by (built, 2026-11-07):* the Value Proposition draft and its open items (Questions 15). The open item "Unwanted benefit" reads only the ticks the App User saved, never the starting ticks (owner, 2026-11-08).
  - *Read by (not built yet):* the Review (Questions 2, 11.5, rules 21 and 22: against the Profiles' B1 and the Competitors' K8).
- **Ordered by the Profiles' ratings** (built; owner, 2026-11-18 00:46, the review's second batch, 2.11): what the Profiles weigh most (B1's ticks by their ratings) first, as K8's bands; order only, so the "Unmet value" open item still shows.

### O13. What job does it do for them? (RETIRED 2026-11-07)

**Retired** (owner, 2026-11-07: "Approved. Please go ahead and write the updated specification sections"): merged into the Profile's functional ticks (Questions 13, Needs; L17, Research 3, 5.2c). The id is kept and not reused. What follows is the record.

- **Control:** ticks, up to 3.
- **Asked when:** always.
- **Options:** the list L17 (Research 3, 5.2):
  - Helps them earn money
  - Keeps things organised
  - Works with what they already use
  - Connects them with people
  - Teaches / informs them
  - Gives more choice
  - Appeals to the senses
- **The "i" says:**
  - The kind of job it does, beyond what it does best (O4).
  - Appeals to the senses: how it tastes, looks, sounds or feels.
  - Based on: Bain's Elements of Value (HBR).
- **Connections:**
  - *Comes from:* nothing. The Profiles' functional needs stay their own words (Questions 13, section 10); the owner proposed this list (2026-11-03) to compare the Offering with the Competitors; the Competitor's job question was withdrawn on 2026-11-04, so the comparison is gone and whether O13 stays is open.
  - *Read by (not built yet):* the Review. Questions 14's job question was withdrawn on 2026-11-04 as an Offering question, and with it the Value Proposition's open item "Job left to a competitor" (Questions 15); a Competitor chosen for the same thing (rated 4 or 5 in K8, Questions 14, against O4) is still a close rival, to be answered in its Insights. No Competitor question uses L17 now.

**Proposed (owner, 2026-11-06): the functional needs as choices, and O13 merged into them.** *Replaced by what was approved on 2026-11-07 (the head of this doc, Functional Needs Addressed; Questions 13, Needs; Research 3, 5.2c): the Profile ticks up to three of five functional jobs above its numbered list, and the Offering ticks only the numbered items, by id. The paragraph below is the record.* L17 is the rest of Bain's functional elements of value [FUN-48], those the Profile's "What matters most" (B1, L1) does not already hold: saves time is Speed, simplifies and avoids hassles are Convenience, reduces cost is Affordability, reduces risk is Safety / security, quality is Quality. So:
- The Profile's Functional needs (Questions 13, section 10) become ticks from L17, up to 3, each rated, as the Emotional and Social needs are, with the Notes under them for what no tick says (the specifics in the App User's words).
- The Offering's "Functional Needs Addressed" ticks those ticked needs, the ones the Segment's Profiles chose; O13 is merged into it and goes: one question, no overlap.
- Saved answers: the Profiles' typed functional needs stay as their Notes; an Offering's "needs addressed" that matched a typed line is kept until the App User ticks again.
- Not built: it changes the Profile's and the Offering's code.

## Box. Content & Scope

### O14. How is it offered?

*Added (owner, 2026-11-07: "Approve Decisions 2, 3, and 4 as proposed, and for Decision 1, approve Q1–Q6 with two targeted adjustments").* Box: Content & Scope.
- **Control:** ticks, up to 3.
- **Asked when:** always.
- **Options** (list L19, Research 3): A standard range; Made to order / custom; Packages / tiers; Limited / seasonal runs; Add-ons / extras.
- **The "i" says:**
  - How it is put together for sale: one range, made to each order, packages, limited runs or extras. Counts and what is included go in the Notes.
  - Based on: the product mix (Kotler and Keller).
- **Waiting ((owner, 2026-11-17; the open decisions and gaps, Group 4d)):** Packages / tiers and Add-ons / extras are read on Revenue & Pricing (Questions 20, section 11); Made to order already skips DV9 (Questions 19).
- **Connections:** *Read by:* the export. Source [FUN-73].

## Box. Purchase & Delivery

### O2. Can your customers buy it today?

- **Control:** one choice (a radio).
- **Asked when:** always.
- **Options:**
  - Yes, now
  - Almost ready
  - In a trial / beta
  - Still being built
  - Just an idea
- **Starts from the business stage** (owner 2026-11-06; `BusinessStage.ts`, from the Opening Date): Planning → "Still being built"; Launching → "Yes, now" (was "Almost ready" until 2026-11-08, the options-and-wording research: a business that is launching sells); Managing or Growing → "Yes, now". Only a starting value: an answer chosen is never overwritten, and every option stays (a growing business can still plan a new Offering, "Just an idea").
- **The "i" says:**
  - It starts from your business stage; change it for this Offering.
- **Read by (built (owner, 2026-11-17; the open decisions and gaps, Group 4d)):** Sales Forecast's Ready From, asked where it is Almost ready (since 2026-12-16), Still being built or Just an idea, with its note; the Revenue Stream's Begins is a record of it, or of the Opening Date's month where it is Yes, now (Questions 20, 15.7).
- **Connections:**
  - *Comes from:* the business stage (Organisation: the Opening Date and Settings' durations).
  - *Read by (not built yet):* the Review (a Demand estimate for an Offering that is not ready; a mismatch with the stage: Planning with an Offering "Yes, now", sales before the opening, or Managing with every Offering "Just an idea"); the Business Plan's product section. Map: [what each later page reads](../03-specifications/03-business-system/README.md#what-each-later-page-reads-from-section-1-owner-2026-11-08).

### O3. On what terms do they pay for it?

*Renamed (owner, 2026-11-07: "fix and optimise the cards, avoid overlapping and repetition"): "How do customers pay for it?" read as the Segment's "How do you take payments?" (card, invoice); this asks the terms. A minimum term is written in the Notes. Id kept.*

- **Control:** one choice (a radio).
- **Asked when:** always.
- **Options:**
  - One purchase
  - A subscription / membership (A membership merged in, 2026-11-08: the id `subscription` kept; a saved `membership` is read as it, `OFFERING_MERGED`, tested)
  - A licence
  - Pay as they go
  - Per session / per hour (`session`)
  - Rent / hire (`rent`)
  - A project or contract
  - A monthly retainer
  - Commission on each sale (`commission`)
  - Free to them (`free`: someone else pays; "paid by others" is in the "i", not in the option)
  - (The four added 2026-11-08, the options-and-wording research.)
- **The "i" says:**
  - How often they pay, and on what terms. How they pay (card, invoice) is the Segment's question.
  - Subscription / membership: regular payments until they cancel. Pay as they go: they pay for what they use.
  - Per session / per hour: a price for each session or hour. Rent / hire: they pay to use it for a time, then give it back.
  - Commission on each sale: a share of each sale you make for them. Free to them: someone else pays, such as an advertiser or a funder.
  - A minimum term: write it in the Notes.
- **Grouped (owner, 2026-11-17):** two headed groups, **One purchase** (one purchase, per session, rent, a project, commission, free) and **Ongoing** (a subscription, a licence, pay as they go, a retainer); A project or contract first in its group where the Segment pays by invoice or purchase order.
- **Connections:**
  - **Starts from O1 (2026-11-09):** Online access, A subscription / membership; Project work, A project or contract; An ongoing service, A monthly retainer; A live online session or An in-person service, Per session / per hour; the others start nothing. A saved answer wins.
  - *Comes from:* the Segment's "How do you take payments?" (Questions 12, Box 4, question 8). Invoice, bank transfer or purchase order puts A project or contract first, as an order only (found by its id, so the options added do not move it). It reads the Segment's **settled** answer (`segmentSettle`, in `offeringContextOf`; 2026-11-08): an invoice saved on a people Segment, where invoicing is not offered, no longer puts it first.
  - *Read by (built, 2026-11-09, as starts):* Demand's "Customers Buy" (Customer Engagement), Delivery's "Delivered" (Infrastructure & Capability) and the Revenue stream's "Charged" (Revenue & Pricing) start from it on a card those pages have not saved yet (`offeringStarts`, EffectiveAnswers.ts); a one-off term (One purchase, Per session / per hour, Rent / hire, Commission on each sale, A project or contract) is one sale at a time and per unit, a recurring one (A subscription / membership, A monthly retainer, Pay as they go, A licence) every month; Free to them starts nothing. The mapping, with Charged's, is the map's. Map: [what each later page reads](../03-specifications/03-business-system/README.md#what-each-later-page-reads-from-section-1-owner-2026-11-08).
  - *Read by (built, 2026-11-09):* the Review: an Offering with no answer here is an open item ("[Offering]: the terms they pay on: not chosen yet.", `OpenItems.ts`). *Not built yet:* the Review's rule 14 (Questions 2, 11.5).

**O3b. "When do they pay?"** (owner, 2026-11-07: "Approve Decisions 2, 3, and 4 as proposed, and for Decision 1, approve Q1–Q6 with two targeted adjustments": one commercial decision, terms and timing; built as O3's second row in O3's band, a band of its own since 2026-11-09, as every question: one question per band, the tints alternating). One choice (a radio), straight after the terms; saved as `o3t`; the code stays. **Read by (built 2026-11-16):** Revenue & Pricing's Customer Pays, as its record wherever O3b is answered (one owner; every reader of the revenue page takes it through `withDemand`).
- **Options:** Before they get it; A deposit, then the rest; When it is done / delivered; In instalments / monthly; On invoice terms (for example 30 days).
- **Starts from O3 (2026-11-09):** A subscription / membership or A monthly retainer, In instalments / monthly; A project or contract, A deposit, then the rest; One purchase, Before they get it. A saved answer wins.
- **The "i" says:** When the money comes in.
- **Connections:** *Read by (built, 2026-11-09, as a start):* the Revenue stream's "Customer Pays" (its payment timing, Revenue & Pricing; Questions 2, 10.2), on a stream not saved yet. Map: [what each later page reads](../03-specifications/03-business-system/README.md#what-each-later-page-reads-from-section-1-owner-2026-11-08).
- **Starts (built (owner, 2026-11-17 08:38: "Bugs plus the first batch" of the review)):** a physical item or a digital file (O1), One purchase; an app, A subscription; beside the starts of 2026-11-09 (online access, project work, an ongoing service, a session).
- **Ordered by how customers are paid** (built; owner, 2026-11-18 00:46, the review's second batch, 1.13): a fixed salary (Box 1, 7) puts the Ongoing group first; hourly or variable pay puts Per session first in One purchase.
- **O3b's starts** (built; owner, 2026-11-18 00:46, the review's second batch, 2.13): Per session and A licence, Before they get it; Commission on each sale, When it is done / delivered; beside the starts of 2026-11-09.
- **On a marketplace, what it offers** (2026-12-14, the conflicts found after the payment services question went; `MARKETPLACE_TERMS`): where the Segment shops on a marketplace, O3, O3b and O21 offer only what the marketplaces ticked offer (Research 1, PAY-16 to PAY-21). Every marketplace takes the money at checkout, so none offers a deposit or invoice terms. Other, or a marketplace written in, offers every option. A start that is not offered is not given.

  | Marketplace | O3 terms | O3b when they pay | Hands over the files (O21 not asked) |
  |---|---|---|---|
  | Etsy | One purchase | Before they get it | Yes |
  | Amazon | One purchase; A subscription / membership (Subscribe & Save) | Before they get it; In instalments / monthly | No |
  | eBay, Not On The High Street, Folksy | One purchase | Before they get it | No |
  | Gumroad | One purchase; A subscription / membership; A licence; Free to them | Before they get it; In instalments / monthly | Yes |
  | Fiverr | One purchase; A project or contract; Per session / per hour; A subscription / membership | Before they get it; When it is done / delivered; In instalments / monthly | Yes |
  | Upwork | One purchase; A project or contract; Per session / per hour | Before they get it; When it is done / delivered; In instalments / monthly | Yes |

- **On invoice terms only where they take invoices** (2026-12-14): O3b offers "On invoice terms" only where the Segment's "How do you take payments?" has Invoice or purchase order (Questions 12, Box 4, 8).

### O15. How long until they have it?

*Added (owner, 2026-11-07: "Approve Decisions 2, 3, and 4 as proposed, and for Decision 1, approve Q1–Q6 with two targeted adjustments"; placed in Purchase & Delivery, beside O6).*
- **Control:** one choice (a radio).
- **Asked when:** always.
- **Options** (L20): Straight away; Within a week; One to four weeks; One to three months; Longer.
- **Starts from O1 (2026-11-09):** A digital file, An app / online tool or Online access, Straight away. A saved answer wins.
- **The "i" says:**
  - The time from order to having it. How it reaches them is the question below (O6 follows O15 since 2026-11-08).
- **Starts (owner, 2026-11-17):** at One to four weeks where the Segment's customers are in several countries, whatever the form. **Read by:** the Delivery card (Capacity & Delivery), which says so where making and sending take longer: "Customers expect it within a week, and making and sending it takes about 3 weeks. Keep some ready-made stock, or tell customers 1 to 4 weeks." (the Calendar Time, the supplier's lead time, and about a week to send by post, courier or a fulfilment service).
- **Connections:** *Read by:* the export; *(built, 2026-11-09, as a start)* the Delivery card's Calendar Time (Infrastructure & Capability, weeks), for an Offering delivered per unit, on a Delivery not saved yet: the band's upper end (1, 4 or 13 weeks; Straight away and Longer start nothing). Map: [what each later page reads](../03-specifications/03-business-system/README.md#what-each-later-page-reads-from-section-1-owner-2026-11-08).
- **Starts from how they receive it (built (owner, 2026-11-17 08:38: "Bugs plus the first batch" of the review)):** after several countries (One to four weeks): Posted / shipped, Within a week; Sent automatically or Ongoing online access, Straight away; then the form, as before.

### O6. How do your customers receive it?

- **Control:** ticks, as many as apply, no limit (2026-11-09; a radio until then): one Offering is often delivered several ways (posted or collected; in person or online). A single answer saved before reads as one tick.
- **Asked when:** always.
- **Options:**
  - Sent automatically online
  - Sent by you online
  - In a live online session
  - In person
  - Posted / shipped to them
  - They collect it
  - Ongoing online access
- **The "i" says:**
  - How it reaches them once bought: tick each way, as one Offering is often delivered in several.
  - Sent automatically online: a download or an email sent by the shop. Sent by you online: a file you send when it is ready.
- **Filtered and ordered (owner, 2026-11-17):** by the form (O1): a physical item, Posted / shipped, They collect it, In person; a digital file, Sent automatically or by you online; an app or access, Ongoing online access; a session, In a live online session or In person; project work or an ongoing service, every way. A saved way outside it stays, with "Kept from your earlier answer. It sits outside the usual ways to receive this kind of Offering." Ordered by the Segment's reach: a city, In person and They collect it first; a country or several countries, Posted / shipped first; anywhere online, the online ways first. Under it, where the customers are in several countries or anywhere online and the Offering is only given in person or collected: "Your customers live in several countries, and this Offering is given in person. Add a live online session or shipping, or narrow where your customers are."
- **Connections:**
  - *Comes from:* O1, the starting value, the clearest way only (ticks since 2026-11-09: the others are ticked by hand, such as In person or They collect it for a physical item sold in a shop or café): a physical item → Posted / shipped to them; a digital file → Sent automatically online; a live online session → In a live online session; an app / online tool → Ongoing online access; online access → Ongoing online access; an in-person service → In person; project work → Sent by you online (2026-11-09); an ongoing service → none.
  - *Read by (built):* the Delivery stage's channels on Customer Engagement (Questions 17). *Read by (not built yet):* the Review (the Segment's "Rural / remote", Questions 12 Box 2 question 2, with In person or Posted / shipped: a delivery-cost check, rule 17). Map: [what each later page reads](../03-specifications/03-business-system/README.md#what-each-later-page-reads-from-section-1-owner-2026-11-08).
- **O20's start unticked to none stays none** (owner, 2026-11-18: a start follows its source until edited, and unticking every tick is an edit): the empty answer is saved and read back (`OFFERING_TICK_STARTS`).

### O20. How do you send it?

- **Control:** ticks, as many as apply, ending in Other, written in as a numbered list. **Asked when:** O6 has Posted / shipped to them. (O18 is this card's, and the next code is proposed for pricing in Questions 20: the follow-ups are O20 to O22.)
- **Options:** Courier · Postal service · Local delivery · A fulfilment service · Other.
- **The "i" says:** The way each order travels to them: each becomes a delivery channel on Customer Engagement. · Tick Other to write another.
- **Ordered (owner, 2026-11-17):** by the Segment's reach: a city, Local delivery first; a country, Postal service and Courier first; several countries, Courier and A fulfilment service first; a rural area (rated 1 or 2), Postal service and Courier first; never locked.
- **Ordered (built (owner, 2026-11-17; the open decisions and gaps, Group 4c)):** customers working at home (the Segment's Where do your customers mainly work?) put Local delivery first, after the reach's and the rural area's orders.
- **Connections:** *Read by (built):* Physical Delivery › Courier, Postal Service, Local Delivery, Third-party Fulfilment, or the name written in (Questions 17).
- **Starts with one way (built (owner, 2026-11-17 08:38: "Bugs plus the first batch" of the review)):** from the Segment's reach, where O20 is asked and never answered: a city, Local delivery; a country, Postal service; several countries, Courier. The order above still holds.

### O21. How do you send the files?

- **Control:** as O20. **Asked when:** O6 has Sent automatically online or Sent by you online. Not asked where every marketplace the Segment shops on hands over the files itself (Etsy, Gumroad, Fiverr, Upwork; O3's marketplace table, 2026-12-14).
- **Options:** Email attachment · WeTransfer · Google Drive · Dropbox · OneDrive · Client portal · Other (owner, 2026-11-16 16:31: each service by name; a saved "A download link" shows until it is unticked and suggests File Delivery until a service is ticked).
- **The "i" says:** The way they receive the files: each becomes a delivery channel on Customer Engagement. · Tick Other to write another.
- **Connections:** *Read by (built):* File Delivery › Email Attachment, WeTransfer, Google Drive, Dropbox, OneDrive or Client Portal (Questions 17).

### O22. Which tool do you meet them on?

- **Control:** as O20. **Asked when:** O6 has In a live online session.
- **Options:** Zoom · Google Meet · Microsoft Teams · Live stream · Other.
- **The "i" says:** The tool each live session runs on: each becomes a channel on Customer Engagement. · Tick Other to write another.
- **Connections:** *Read by (built):* Online / Live › Zoom, Google Meet, Microsoft Teams, Live Stream (Questions 17).

### O17. What comes with it? (retired 2026-12-17)

*Retired (owner, 2026-12-17 18:50 UTC+2, after the review "Plan what comes with each Offering": "Cool, so remove it").* It mixed what is free in the price (a cost) with what is sold later (a sale), and fed no cost or hours. Its code and L23 are not reused. What took its place, the reasons and the kinds of business it matters to: Questions 4, section 16. The plan for later: Guide 3, section 10.
- **Saved answers move once** (`moveComesWithToNotes`, storageMigrations.ts): the ticks, None left out, join the end of the Offering's Purchase & Delivery Notes as one line, "Comes with: Guarantee / warranty; Training.", and O17 leaves the Offering.
- **Its readers:** the Keep and Grow goals (`startGoals`) and the Repeat customers row (`demandSuggestions`) now read only the Segment's buying pattern (`path`, out of habit); the export no longer lists it.

## Support & Communication (the Segment's, once in the Offerings dialog)

*Owner, 2026-12-17 ("Place the Tiles above the SUPPORT & COMMUNICATION"; the support channels proposal): how customers reach the business for help, how fast it replies and how it keeps in touch are the same for every Offering of a Segment, so they are asked once, as the Competitors dialog asks the Differentiation once. The Offerings dialog reads: its title, the Offering tiles and "+ Add Offering", then the section band **Support & Communication** (its "i": the same for every Offering of this Segment; each way to reach you becomes a channel at Support & Follow Up), its last part, with the three questions below, one band each (`DialogSectionBand`). They are saved on the Segment (`questions.help`, `reply`, `keep`; box `support` of `SEGMENT_QUESTIONS`). The Offering card has no Support & Communication box any more. Codes: Support, 1 to 3 (Questions 6).*

*Retired the same day:* **O7** "What help do you give after they buy?" (the relationship types now come from where customers reach you for help), **O16** "How fast do you reply?" and **O23** "How do you keep in touch after the sale?" (both moved here). **Saved answers move once** (`moveSupportToSegments`, storageMigrations.ts): the Segment's reply time is the fastest of its Offerings' O16; keeping in touch is the union of their O23 ticks ("Only when they get in touch" kept only when nothing else is ticked); the help ticks start from O7 (Guides & how-tos: Help centre / FAQ; automatic, personal or dedicated help: Email; Other: Other with the names); the relationship types O7 made stay on each Offering's Customer Relationships; the box's Notes join the Purchase & Delivery Notes.

### Support, 1. Where can customers reach you for help?

- **Control:** ticks, up to three (I10, 2026-12-19); ends in Other, written in as a numbered list; a name written under Other counts as one.
- **Asked when:** always. **The options follow the answers** (`segmentOptions`, `segmentHelpReach`): Phone, text or messaging apps, Email and Other always; one tick for each social platform the Profiles name, "Messages on Instagram" (C2, with the names written in), and for each community, "Your community on Slack" (C3) (owner's plan, 2026-12-17: "Messages on [each named social platform] · [each named community]"; built the same evening); Live chat or contact form, and Help centre / FAQ, where they buy online (Box 4, 7 has Online; I2, 2026-12-19); one tick for each marketplace they buy on, "Messages on Etsy" (Box 4, 7a); Video call for a live online Offering (O6) or a business Segment; In person where they buy in your own shop or studio or at markets (Box 4, 7), or for an Offering received in person or collected (O6). With no Profile and no Offering yet, every option shows, the generic "Messages on social media", "Your community" and "Marketplace messages" among them. A tick saved on a place no longer named, or a generic one, stays shown until unticked. A tick on one place is saved as `social:Instagram`, `community:Slack`, `marketplace:Etsy`, and makes that place's channel alone.
- **Options:** Phone, text or messaging apps (a call, a text, WhatsApp, Viber or Telegram) · Email · Messages on social media · Your community · Live chat or contact form (on your website) · Help centre / FAQ (pages they read to help themselves) · Marketplace messages · Video call · In person · Other. The words in brackets go to the "i" (`splitOption`).
- **Grouped** (owner's pick, 2026-12-19 12:49 UTC+2, on the proposal "filter these options from the previous answers, and check if there is space to group any without affecting their connections"): a call, a text and a messaging app are one tick, as are live chat and a contact form; each pair lands on one channel category, the same activity card (Customer communication) and the same relationship type (Personal Assistance), so nothing that follows changes. The phone tick makes Phone & Messaging › Phone Call and offers Text / SMS and WhatsApp as faded tiles in its dialog (`offered`, added only when pressed); the form tick makes Website › Contact Page and offers Live Chat. A saved Text / SMS or Messaging apps reads as the phone tick, a saved Live chat as the form tick (`helpMigrated`).
- **Order** (owner's pick, same day): by the help the Profiles want before buying (Box D2): to talk to a person or a formal demonstration puts the phone tick first; working it out alone, the Help centre / FAQ; nothing is hidden by it.
- **The "i" says:** Every way customers can ask for help, for every Offering of this Segment. Each one you tick becomes a channel at Support & Follow Up on Foundation & Engagement. · Tick Other to write another. · Choose up to three. A name written under Other counts as one.
- **Directly from you** (I2, 2026-12-19): where they buy directly from you (Box 4, 7), the phone tick (its Phone Call), an email and in person are Purchase channels too (Questions 17).
- **Connections:** *Read by (built):* the Support & Follow Up channels on Customer Engagement, each serving every Offering (Questions 17, section 3): Phone, text or messaging apps the Phone & Messaging channel (Phone Call; Text / SMS and WhatsApp offered); Email Direct Email; social media messages the Profiles' C2 platforms; community their C3 platforms; Live chat or contact form the Website's Contact Page (Live Chat offered); Help centre / FAQ the Website's subchannel of that name; marketplace messages the Segment's marketplaces; Video call Online / Live; In person the Studio / Shop; Other a channel of the Other category per name. The relationship types (`autoRelationshipTypes`): Help centre / FAQ Self-Service, Your community Community, any other tick Personal Assistance. The Value Proposition: any tick answers the Profiles' worry Support (O8 does not offer it).

### Support, 2. How fast do you reply?

- **Control:** one choice (a radio). **Asked when:** from Launching; held back while Planning, its saved answer kept.
- **Options** (L22): The same day; Within one working day; Within a few days; No set time.
- **The "i" says:** How soon your customers hear back, on every way to reach you above.
- **Connections:** *Read by (built):* each relationship block on Customer Engagement, "Support promise: you reply within one working day." (`supportPromise`), none with No set time; the relationship Purpose drafts (`RelationshipDrafts.ts`); the export.

### Support, 3. How do you keep in touch after the sale?

- **Control:** ticks, up to two (I10, 2026-12-19); "Only when they get in touch" stands alone; ends in Other, written in as a numbered list; a name written under Other counts as one. **Asked when:** always (I4, 2026-12-19: a founder plans how they keep in touch before opening; held back while Planning until then).
- **Options:** A newsletter · Offers & launches by email · Automatic emails (a thank-you, a reminder, a review request; added I4, 2026-12-19) · Posts on social media · Personal messages · Only when they get in touch · Other.
- **The "i" says:** How customers hear from you once they've bought: a newsletter, offers by email, posts or a personal note. · Only when they get in touch stands alone: ticking it clears the others. · Tick Other to write another. · Choose up to two. A name written under Other counts as one.
- **Connections:** *Read by (built):* at Support & Follow Up on Customer Engagement, Email › Newsletter, Email Campaign, Automated Email or Direct Email; posts on social media the Profiles' social platforms (C2); Other a channel of the Other category per name (Questions 17).

### O24. Is it any of these?

- **Box:** Function, after O1 (built 2026-11-19; Questions 10, stage 4; owner, 2026-11-19 20:59 UTC+2: only the questions no earlier answer settles).
- **Asked when:** a Physical product, and only where the activity code does not say what it is (`productKindsFromCode`, `LegalFacts.ts`).
- **Control:** ticks; None of these stands alone.
- **Options:** Toys / Electrical or electronic / Cosmetics / Protective equipment / None of these. Food or drink left on 2026-12-18 (owner, "remove food and drinks"): Tiles does not cover food (Questions 4); a saved tick is dropped and the Review says, as a second look, that its rules and its waste are left out of the plan.
- **"i":** each has rules of its own before it is sold and carries a safety marking such as UKCA or CE.
- **Feeds:** the Review's UKCA or CE marking (GB16) suggestion (Questions 10).

## Box. Requirements & Conditions

### O10. What do your customers need to give you?

*"A minimum commitment / term" and "Payment upfront" left the list (owner, 2026-11-07: "fix and optimise the cards, avoid overlapping and repetition"): they are payment terms (O3, Purchase & Delivery). Six options remain.*

- **Control:** ticks, as many as apply.
- **Asked when:** the Type is Service.
- **Options:** the list L11 (Research 3, 5.2):
  - Access to their systems or information
  - A clear brief
  - Approval within an agreed time
  - A place to work
  - Their own equipment or software
  - Access to their home or site (`home`; added 2026-11-08, the options-and-wording research)
  - Their time or attendance (`attendance`; added 2026-11-08)
  - ("To meet certain conditions" left on 2026-11-07, owner, 2026-11-07: "Approve Decisions 2, 3, and 4 as proposed, and for Decision 1, approve Q1–Q6 with two targeted adjustments": the conditions of sale are O18.)
- **Order from O1 (2026-11-09; the Classes & events tick since 2026-12-18; an order, never a lock):** Classes & events puts Their time or attendance first (`offeringOptionsWith`). Access to their home or site asks Travels up to.
- **The "i" says:**
  - What you need from them before or during the work. The details go in the Notes.
  - A place to work: a desk or a room for you to use. Access to their home or site: the work is done there, such as a repair or a fitting.
  - Their time or attendance: they must take part or be there, such as at a session or a fitting.
- **Connections:**
  - *Read by (built, 2026-11-09, as a start):* the Delivery card's Constraints (Infrastructure & Capability) start with the options ticked, in their words, on a Delivery not saved yet. *Not built yet:* the Delivery card's "What could slow the work down?" (Questions 2, 9.3, W3) ticks. Map: [what each later page reads](../03-specifications/03-business-system/README.md#what-each-later-page-reads-from-section-1-owner-2026-11-08).
- **Its job** (built; owner, 2026-11-18 00:46, the review's second batch, 1.12): where the Offering is given in person (O6), "Access to their home or site" (or nothing said yet) makes In Person › Customer Location its delivery channel; anything else, In Person › Studio / Shop. Lumen's Bespoke Commissions ticks access to the site: it is installed there.

### O18. Which conditions of sale apply?

*Added (owner, 2026-11-07: "Approve Decisions 2, 3, and 4 as proposed, and for Decision 1, approve Q1–Q6 with two targeted adjustments").* Box: Requirements & Conditions. It replaces O10's "To meet certain conditions". "An age limit" is not offered: the legal age is O12's, derived, not ticked; until O12 is built, an age limit is written in the box's Notes (the Weaving Workshops' 16+).
- **Control:** ticks, as many as apply.
- **Asked when:** always.
- **Options** (L24): A minimum order; Trade / account only; Non-refundable once made (unless faulty); Notice to cancel; A booking / cancellation fee.
- **The "i" says** (built 2026-11-08, the options-and-wording research: only the Organisation's country's rule, `offeringInfo`, the country from the Organisation tile through `OfferingContext.country`):
  - The terms your customers agree to.
  - **On a business Segment** (the Segment's frame is business, passed as `OfferingContext.frame`; 2026-11-08): "Between businesses, your contract terms set the cancellation rules." in place of the country's rule and its source.
  - Otherwise the country's rule, one of:
    - **United Kingdom (GB):** "In the UK, a consumer can cancel most online, phone and doorstep sales within 14 days (goods: from delivery; services: from the contract)." Then "Exceptions: goods made to their specification or personalised, perishable goods, and leisure, catering or accommodation booked for a set date."
    - **Ireland (IE):** the same, beginning "In Ireland and the EU, …".
    - **United States (US):** "No general right to cancel. The FTC Cooling-Off Rule gives 3 business days for sales made at the customer's home or at a temporary location." Then "Online, phone and shop sales are not covered. State laws can add more."
    - **Canada (CA):** "Set by each province, with no general right to cancel an online purchase (Ontario: 10 days for door-to-door sales)."
    - **Australia (AU):** "No change-of-mind right for shop or website purchases; 10 business days to cancel an unsolicited sale of $100 or more."
    - **New Zealand (NZ):** "No change-of-mind right; 5 working days to cancel an uninvited direct sale over $100."
    - **No country, or another:** "Cancellation rights differ by country; check the rules where you sell." (no source line)
  - For an age limit, write it in the Notes.
  - The source, last: GB "Based on: the Consumer Contracts Regulations 2013, regulation 28 (UK)." [FUN-74]; IE "Based on: the Consumer Rights Directive 2011/83/EU, Article 16 (EU)." [FUN-75]; US "Based on: the FTC Cooling-Off Rule (US)." [FUN-76]; CA "Based on: Ontario's Consumer Protection Act (CA)." [FUN-77]; AU "Based on: the Australian Consumer Law (ACCC)." [FUN-78]; NZ "Based on: the Fair Trading Act 1986, section 36M (NZ)." [FUN-79].
  - (Each point is within 160 characters, tested.)
- **Read by (built (owner, 2026-11-17; the open decisions and gaps, Group 4c)):** the Business Plan, each Segment's "Conditions of sale" after its Offerings table, one line an Offering with its ticks.
- **Connections:** *Comes from:* the Organisation's country (the "i" only). *Read by:* the export. Sources [FUN-74] to [FUN-79].


### O19. What would your customers expect to pay? (proposed; asked in Revenue & Pricing)

- **Placed (owner, 2026-11-17 07:16: "Yes to all"):** O19 is asked in the Revenue & Pricing section beside the price, not on this card (Questions 20, 12.2); its code is kept. Not built yet: it waits for step 7 (Questions 1, section 10, phase 7a).
### O12. Is a minimum age to buy it set by law? (no longer a question; proposed, owner 2026-11-06)

The answer is already in the app: the Organisation's business activities (Questions 2, 6.1, I1; their codes, Research 3, 5.4), the Segment's age group and end user's age (Questions 12, Box 1, question 1; the end user's 1), the Profiles' ages (Questions 13, A1) and the Organisation's country (the ages, Questions 2, 10.3). So nothing is asked: the app derives it.

- **The check:** an activity of an age-restricted kind (the table) and a Segment, end user or Profile younger than the country's age for that kind → a Review item, "Alcohol: the legal age is 18 in the United Kingdom; your Segment includes Young adults (18 to 24)", and a read-only line on each of the Segment's Offerings.
- **The ages:** Research 4 owns the activity-to-age research (the ages by country, D or P, and their sources); this section keeps only the codes the app reads, which Research 4 does not hold.
- **Before O12 is built:** add second-hand goods and pawnbroking, spray paint and cannabis (Research 4).
- **Where the activity tells** (NACE Rev. 2 codes, to be checked against the country schemes and NACE Rev. 2.1 through the crosswalk, Research 3, 5.4):

  | Kind | Activities that tell |
  |---|---|
  | Alcohol | 11.01 to 11.05 (making drinks), 46.34 (wholesale of drinks), 47.25 (shops for drinks), 56.30 (bars) |
  | Tobacco, vapes or nicotine | 12.00, 46.35, 47.26 |
  | Gambling, betting or lotteries | 92.00 |
  | Fireworks | 20.51 (explosives) |
  | Knives or blades | 25.71 (cutlery) |
  | Films or games with age ratings | 59.11 to 59.13 (films), 58.21 (computer games), 47.63 (shops for films and games) |
  | Credit, loans or Buy Now, Pay Later | 64.92 (other credit) |
  | Tattoos, sunbeds or cosmetic treatments | 96.02 (beauty), 96.04 (sunbeds and well-being) |
  | Pets | 47.76 (pet shops) |
  | Medicines | 21.20 (making medicines), 46.46, 47.73 (pharmacies) |

- **Where the activity cannot tell:** general shops and online sellers (47.11, 47.19, 47.78, 47.91, 47.99), markets, wholesale of mixed goods (46.90), and adult content (no code of its own). Proposed, still without a question: the app looks for the kind's words (beer, wine, vape, knife, firework, …) in the Offering's name and its Function and Content & Scope notes; a match makes the same Review item, worded as a check ("Does Craft Beer Tasting include alcohol? The legal age is 18 …"). A false match is cleared on the Review, not by a question.
- **Withdrawn:** the ticks, their "None of these" and the condition on the Segment's age (the question of 2026-11-03).
- **Connections:**
  - *Comes from:* the activities, the ages and the country above.
  - *Read by (not built yet):* the Review.

## What changes when an answer above changes

- A change of the Type asks or drops O1 (a Service only). An O1 answer no longer offered is removed on the next choice, and O10 is no longer asked of a Product.
- A change of O1 changes only O6's starting value, never an O6 already chosen.
- A change of a Profile's E3 changes O8's options. A worry no longer ticked on any Profile is removed from O8 on the next choice.
- A change of an activity, an age or the country changes O12's derived Review item at once (proposed).
- A change of the business stage changes O2's starting value only, never an answer chosen.
- A change of the Organisation's country changes only what O18's "i" says (2026-11-08).

## Decided, and still to decide

**Decided (owner, 2026-11-03):** Offerings belong to their Segment; no "Not sure" options. **(owner, 2026-11-06):** the emotional and social needs are the Value Proposition's, not an Offering question. **(owner, 2026-11-04):** no "Other" Type (not built yet: the card still offers Other). **(built 2026-11-07):** the option words of O1, O2, O3 ("Pay as they go"), O6 and O7, as listed above (Questions 2, rule 3.6).

**Still to decide:**
- O13 and L17: decided 2026-11-07. O13 is retired; L17 is the five functional jobs (Research 3, 5.2c).
- O11, what they spend on (Questions 2, 6.8): it is not asked here, because nothing would read it yet. Keep it as a thought, or drop it.
- **Not asked:**
  - O5 (merged into O4, 2026-10-26).
  - O9: what else is included is written in Content & Scope.

## The minimum ages to buy (O12): the design and its reasons

(Moved here from Questions 2, section 10.3, on 2026-11-21: the tile's design and its reasons stand with what was built. The sub-section numbers are Questions 2's, so a citation such as "Questions 2, 10.3" finds its text here.)

### 10.3 Minimum ages to buy, by product and country (O12)

> **Research 4 owns the age limits by activity** (the kinds of business, six countries, direct or possible, with their sources) and its section 4 holds the corrections to this table and the open conflicts; where the two differ, Research 4 is right. This table is kept because it holds what Research 4 does not: the kinds of goods behind O12 with a source id ([S1] to [S24]) and a status for each cell, and what O12 does with them.

What the founder needs: **if your customers include people under a certain age, you cannot lawfully sell some products to them.** In the UK the seller commits the offence even if the buyer lies, unless it took reasonable steps to check age [S1]. The table is the lookup behind O12. **Status:** *Opened* = the official page was read in full; *Excerpt* = a search summary of an official page, to be re-checked by a person; *Not found* = no official page surfaced (this does not mean there is no rule). **Only Opened and Excerpt rows from an official source may drive a Review check**; Not found cells show "check the rule for your area" and drive nothing.

| Kind | UK | USA | Canada | Australia | Ireland | New Zealand |
|---|---|---|---|---|---|---|
| Alcohol | 18 [S1, opened] | 21 in every state [S12, excerpt] | 18 in AB, MB, QC; 19 elsewhere [S14, opened] | 18 [S17, excerpt]; rules on adults supplying a minor vary by state | 18 [S19, excerpt] | 18 [S22, excerpt] |
| Tobacco | 18; from 1 Jan 2027 not to anyone born on or after 1 Jan 2009 [S2, opened] | 21 federal [S11, opened] | 18 federal baseline; some provinces 19 or 21 [S13, opened] | Not found (state laws) | 18; 21 from 1 Feb 2028 [S20, excerpt] | 18 [S21, excerpt] |
| Vapes | 18 in England and Wales [S3, opened]; **all vapes and nicotine products, pouches included, 18, in force since 29 Oct 2026** (Tobacco and Vapes Act 2026 s.10); single-use vapes banned in England from 1 Jun 2025 (SI 2024/1216 [Research 4, opened]) | 21 federal [S11, opened] | 18 federal baseline; provinces may go higher [S13, opened] | Pharmacy only; under 18 needs a prescription [S16, excerpt] | 18 [S19, excerpt] | 18 [S21, excerpt] |
| Gambling, betting, lotteries | Most 18; National Lottery 18 since 2021 [S4 opened, S5 excerpt] | Not found (state-set) | Not found (provincial) | Not found (state and territory) | 18 [S23, excerpt] | Not found |
| Knives and blades | 18; Scotland 16 for domestic knives [S1, S6, opened] | Not found | Not found | Not found | Not found | Not found |
| Fireworks | F2 and F3 18 [gov.uk, opened]; F1 and party poppers: no age stated on that page (the earlier "16" is unconfirmed, Research 4) | Not found | Not found | Not found | F1 not sold under 12 [S19, excerpt] | Not found |
| Films and games with ratings | Legal ratings 12, 15, 18 for video recordings; PEGI 12, 16, 18 enforced [S1, opened] | Not found (the ESRB system is voluntary, not verified) | Not found | Enforced by state and territory law; R18+ not to under 18; MA15+ not to under 15 without a parent [S18, excerpt, NSW only] | Not found | Not found |
| Credit, loans, BNPL | 18 [non-official excerpt] | Credit card under 21 needs own income or a co-signer [S10, excerpt] | Primary cardholder of age [FCAC, opened] | Not found | Not found | Not found |
| Tattoos, sunbeds, fillers | Tattoo 18 [S8, opened]; sunbeds 18; Botox and fillers 18 in England [S1, opened] | Not found | Not found | Not found | Not found | Not found |
| Pets | **12** (Pet Animals Act 1951 s.3; England, Wales and Scotland; 16 only in some councils' licence conditions) [Research 4, opened] | Not found | Not found | Not found | Not found | Not found |
| Medicines | No legal age found; paracetamol pack limits [S7, excerpt] | Not found | Not found | Under-18 vapes need a prescription [S16] | Not found | Not found |
| Adult content, online age checks | "Highly effective" age assurance, enforceable from 25 Jul 2025 [S15, excerpt] | Not found (state laws exist, not researched) | Not found | Social media minimum age 16 from 10 Dec 2025; platforms must take reasonable steps, no penalty on children or parents [S16b, excerpt] | Online Safety Code: self-declaration is not enough [S24, excerpt] | Not found |

**Where it varies:** Canada by province (alcohol 18 or 19; tobacco and vapes can be higher); the USA by state (gambling, knives, fireworks); Australia by state and territory (classification, supply to minors); the UK by nation (Scotland's knives, England's cosmetic rules; the Tobacco and Vapes Act 2026 has separate Scottish and Northern Irish sections). **Recent changes:** UK generational tobacco ban from 1 Jan 2027 and vape sale rules in force since 29 Oct 2026; Ireland's tobacco age rises to 21 on 1 Feb 2028; Australia's social media age of 16 started 10 Dec 2025. Not covered: driving; gambling outside the UK and Ireland; knives and fireworks outside the UK and Ireland; financial products outside the UK, USA and Canada.

**What O12 does with it.** (1) Ticks a kind: shows that kind's age for the main country (G3) with its status. (2) Review: "Offering X is restricted to age N in the UK; Segment Y starts at M." (3) When someone else uses it (the audience Proxy Buyers / Gifters, I7b, for example a gift) and the kind is alcohol, tobacco or vapes: a note that selling to an adult who buys for a child can still be an offence in some places. (4) For an online seller of an age-restricted kind: the age-check note. (5) For another country (G3): "check the law of that country". The sale restriction concerns the **customer** (G6); the restriction on use concerns the **user** (the second Profile, P21 "They will use it"; G25 is withdrawn).
