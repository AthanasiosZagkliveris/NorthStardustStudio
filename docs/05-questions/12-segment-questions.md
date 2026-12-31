# 12. The Segment's questions: every question and option

Status: **specification**, written 2026-11-01. Every question of the Segment card in the order it is asked, with its control, when it is asked, its options and what its "i" says. Since 2026-11-08 (owner, "Move all three") the end user's outcome was asked here (The end user, 9); the same day it moved on to each Profile's end-user part (Questions 13, 2.1, E4: owner, 2026-11-08, "If the buyer is proxy, the profile should contain questions for both buyer and end user."), where the answer saved here is its start. The Segment holds its Differentiation, asked once under its Competitors (Questions 14, K14). **Who the questions are about:** the questions are written for "your customers" (a direct buyer); when the buyer is a Proxy or Dual-Intent buyer, the buyer's boxes say "your buyers" and the end user's box says "your end users" (`segmentWho`).

Related: Questions 13 (the Profile's questions, in the same form), Questions 2 (6.3a, the Segment card in the specification), Research 5 (the age terms), Questions 4 (the first version; its section 15 holds the thoughts), `src/framework/engine/choices/SegmentQuestions.ts` (where these words are kept; where the two differ, the latest dated decision wins, `standard.md`, section 3).

The rules that hold for all of them: a radio is one choice, ticks are several (with a limit where stated; every question that makes channels has one, "Choose up to N." in its "i", a name written under Other counting as one, and a saved answer over its limit stays and is listed on the Review: I10, 2026-12-19); an option says its few words, and what is added in brackets or after a colon (an example, a range, an explanation, a platform or brand) is in the "i" of the question; a box has no free-text note; where they buy online ("Online"; "On a phone" until 2026-12-19) and no way of paying is chosen yet, "Digital wallets" starts ticked, a starting value the App User can change; a question that the answers above settle is **answered for the App User and not shown** (owner, 2026-11-01): the Positioning scale of a business buyer sets the organisation's type and size; a self-employed customer decides alone; a retiree is not working and retired; an end user's age sets the school stage and removes the work and tool questions that do not apply. A question with only one option left is likewise not shown (there is nothing to choose) and its answer is that option; an answer to a question that is no longer asked, or to an option no longer offered, is removed when the next choice is made. Where Identity chose both relationships, there is no Business Data tick (owner, 2026-11-02): a Segment of people has no Business Data and a Segment of businesses has it and no Demographics. Where Positioning chose both B2C and B2B, the first two Segment cards are made for the App User, with no question: the first of people (B2C), the second of businesses (B2B); one "+ Segment" button adds more, and a Segment added after them has one question that opens its first box, "Who is this Segment's customer?" (People (B2C), Businesses (B2B)). The kind is kept as the presence of the Business Data key in the Segment's Description and is asked the business's questions only (a Segment is one group, never both). What Positioning or the answers above have set in a box is said in one small line under its title ("Set for you from Positioning and your answers above: Size: no employees."), so an answer that is not asked is never silent. A radio of 2 to 6 options whose options are short (each of 24 characters or fewer, 90 in all) stands in one row where the whole row fits its column and in one column where it does not, never in a row that wraps; the others stand in one column. The starting values (the work situation from the age group, a wallet from Online) are said in the "i". Choosing an age term starts the work situation with the one that goes with it (a minor or a young adult: Student; an established, peak or mature adult: Employed; a retiree: Retired) where none is chosen; the App User changes it freely. The boxes are cut into two runs in their order (O1, the plan "Segment card & Business System unlock", owner's go 2026-12-23 16:44 UTC+2): the left column holds the first boxes and the right column the rest, at the cut that leaves the two columns nearest one height, so the boxes read in their order down the left column and on down the right (a people Segment: Demographics, the end user, Geographics, Buying Behaviour, Market Size & Outlook; a business Segment: Business Data, the end user, Geographics, Buying Behaviour, Market Size & Outlook). The card is laid out as the Positioning card is (two columns with a divider, each question a band, a double rule between boxes). The box titles are in capitals. **The documents word each question as the card does** (owner, 2026-11-16): on a Proxy or Dual-Intent Segment the end user's questions say "your end users" and the buyer's "your buyers" in the Business Plan and the export too (`segmentAnswerLines` with the Segment's context, `segmentWho`).




**Connections.** Under each question: *Comes from* is what it takes from Identity or from the Segment's own earlier answers (built); *Read by* is what reads it. Built: the Market document and the export list every answer as it stands once settled against Identity as it is now (an answer to a question Identity no longer asks, or to an option it no longer offers, is left out of them at once, and is removed from the Segment on its next choice), the Business Plan's Market Analysis counts as covered when a market question is answered, and the Segment's own questions follow one another as stated. *Not built yet* is what the design plans to read it (Questions 2, 6.3a and 6.5; Guide 2, section 8.3): until it is built, nothing else reads the answer.

**Built (2026-11-04; owner, 2026-11-04): degree and comfort questions use the 1 to 5 rating unless named ranges exist.** A question that asks how comfortable people are with something, or a level or degree (how high, how fast, how crowded), becomes a rating from 1 to 5 (`RatingScale`, Design 4): the numbers 1 to 5 over its five rounds, and what 1 and 5 mean in its "i" ("1 = Uneasy, 5 = Confident."; owner, 2026-11-04: an end word could stand over two rounds), after what the options mean and before the reference (owner, 2026-11-16). A question whose options name ranges or kinds keeps its options. Each changed question says how answers saved before it was a rating are read (`asSegmentAnswers`, `SegmentQuestions.ts`); the documents print a rating as "1 of 5 (Uneasy)" or "3 of 5", the word only at 1 and 5 (`ratingWords`).

| Question | Becomes | Kept as is, and why |
|---|---|---|
| Box 4, 1. and the end user's 8. Online comfort | rating: Uneasy to Confident | |
| Box 5, 2. Growing or shrinking | rating: Shrinking to Booming | |
| Box 5, 4. How crowded | rating: Open to Crowded | |
| Box 1, 8. Household income | rating: Low to High (owner, 2026-11-04, by request: its five bands were already a scale) | |
| Box 1, 9. Gender mix | rating: Mostly men to Mostly women (owner, 2026-11-04, by request); the shares stay in the "i" | |
| Box 2, 2. The kind of area | rating: Rural to Urban (owner, 2026-11-04, by request); three kinds saved before are read as 1, 3 and 5 | |
| Age, education, school stage | | named stages and ranges (Research 5) |
| Where they are | | named places |
| Size of their organisations | | named employee ranges (the EU's) |
| How many potential customers | | named ranges (under 1,000 to 500,000 or more) |
| Work, schedule, pay, socialising, deciding, where they shop | | kinds, not degrees |

## Contents

- [Box 1. Demographics](#box-1-demographics)
- [Box 2. Geographics](#box-2-geographics)
- [Box 3. Business Data](#box-3-business-data)
- [Box 4. Buying Behaviour](#box-4-buying-behaviour)
- [Box 5. Market Size & Outlook](#box-5-market-size--outlook)
- [The end user (a part of the same card)](#the-end-user-a-part-of-the-same-card)

## Box 1. Demographics

The people who pay (the buyer is people: B2C alone, or the first of the two Segments made where both are chosen). Questions that have no answer for Minors are skipped for them. The specialised needs (accessibility and caregiving) are not asked here: they belong to the Profile, which is specified in Questions 13.

### 0. Who is this Segment's customer?

- **Control:** one choice (a radio).
- **Asked when:** Positioning chose both B2C and B2B, and the Segment is the third or a later one (the first two are made for the user, people then businesses, and are not asked). It is the first question of the Segment's first box.
- **Options:**
  - People (B2C)
  - Businesses (B2B)
- **The "i" says:**
  - The Segment is one group: people, or businesses.
  - Choosing one changes the questions asked; answers that no longer apply are removed.
- **Connections:**
  - *Comes from:* Early Positioning: the seller and buyer relationship (both B2C and B2B).
  - *Read by (built):* the Segment's boxes and questions (people's, or the business's with Business Data); the choice is kept as the presence of the Business Data key.

### 1. How old are your customers?

- **Control:** one choice (a radio).
- **Asked when:** The buyer is people. The terms offered follow the buyer's life stage chosen in Positioning: Students / Young Adults: Minors, semi-dependent and Young adults; Workers / Professionals: Established, Peak, Mature; Seniors: Active Retirees and Dependent seniors. Choosing a term starts the work situation (below) where none is chosen.
- **Options:**
  - Minors, semi-dependent 13–17
  - Young adults 18–24
  - Established 25–39
  - Peak 40–54
  - Mature 55–64
  - Active Retirees 65–74
  - Dependent seniors 75+
- **The "i" says:**
  - Minors, semi-dependent: Mid and Late Adolescence, with limited buying power; mostly cash, wallets and gift cards.
  - Credit and long contracts are for adults. Look up the country's online-consent age and its minimum working age.
  - Choose the group that pays, even when another group uses it.
  - Each age group holds the years from its first number to its last, both included, so each age is in one group only (25–39, then 40–54).
- **Connections:**
  - *Comes from:* Early Positioning: the buyer's life stage (the terms offered) and the seller and buyer relationship (people).
  - *Read by (built):* The Market document and the export; the Profile's typical age (A1) is held to this group and cleared when it falls outside it; Minors makes the Profile ask A5 (role in buying) and, when every age chosen is Minors, skips A7 (Questions 13).
  - *Read by (not built yet):* The Profiles proposed follow this group; the Review checks the online-consent ages.

### 2. What is their highest level of education?

- **Control:** one choice (a radio).
- **Asked when:** The buyer is people, and the age is not Minors.
- **Options** (four levels, owner, 2026-11-17; saved answers read as their level: secondary school as School, vocational as College or vocational, bachelor's as University degree, master's and doctorate as Postgraduate degree):
  - Secondary school (named "School" until 2026-12-23; owner, 19:03 UTC+2: "Secondary school is ok"; the saved id is unchanged)
  - College or vocational
  - University degree
  - Postgraduate degree (master's or doctorate)
- **The "i" says:**
  - Each level includes the ones below it.
  - Postgraduate degree: master's or doctorate.
- **Connections:**
  - *Comes from:* This Segment's age (not asked of Minors).
  - *Read by (built):* The Market document and the export. **Postgraduate** puts Event / Talk first in the Profiles' C4, LinkedIn first in C2, Professional and Manager work first in A3, and offers Journals / trade magazines in the adverts follow-up (Box 4, 3a); **School** or **College or vocational** put Instagram and TikTok first in C2 (owner, 2026-11-17).
- **The "i" matches the options** (built; owner, 2026-11-18 00:46, the review's second batch, 1.15): each level includes the ones below; Secondary school, and College or vocational, named by their examples.

### 3. Are your customers working?

- **Control:** one choice (a radio).
- **Asked when:** The buyer is people. For Active Retirees and Dependent seniors it is set to No and not shown. Workers / Professionals is an age band, between Young adults and Seniors, and sets nothing here: Yes and No both stay (owner, 2026-12-23 19:03 UTC+2: "Workers / Professionals option was intented to define the age between the young adults and seniors"; T1, built in PR 717, withdrawn).
- **Options:**
  - Yes
  - No
- **The "i" says:**
  - Yes includes working full-time, part-time, on contract or self-employed.
  - No opens a second question about why they are not working.
  - Choosing an age group starts this with the one that goes with it; change it freely.
- **Connections:**
  - *Comes from:* This Segment's age: choosing the age term starts it. **Starts:** Established, Peak and Mature adults start Yes; Minors start No, with Student; Active Retirees and Dependent seniors No, with Retired. Young adults 18–24 start nothing (owner, 2026-11-09: most of them work; BLS, *Employment status of the civilian noninstitutional population by age*, 67.5% of 20 to 24 year-olds employed). A saved answer wins.
  - *Read by (built):* The Market document and the export; the Profile asks A3 (job) when this is Yes (Questions 13).
- **Starts follow their source** (owner, 2026-11-17 08:38: "Bugs plus the first batch" of the review): the start from the age term (Established, Peak, Mature working; Minors, Active retirees, the Dependent not, with Student or Retired) is worked out each time and saved only when answered (`segmentAnswerStarts`); a copy the choice saved before 2026-11-17, unchanged, was taken out once (`storageMigrations.followSegmentStarts`). The questions it makes asked (Where they work, the schedule, how they are paid) keep their answers (`segmentSettleSaved`).

### 4. Why are your customers not working?

- **Control:** one choice (a radio).
- **Asked when:** The answer to "Are your customers working?" is No. "Retired" is not offered to Minors. For Active Retirees and Dependent seniors it is set to "Retired" and not shown.
- **Options:**
  - Student
  - Homemaker or carer
  - Looking for work
  - Retired
  - Unable to work
- **The "i" says:**
  - Choose the main reason.
  - Unable to work: sidelined from the workforce by a chronic medical condition, long-term illness or disability. They typically live on fixed support incomes.
- **Read by (built (owner, 2026-11-17; the open decisions and gaps, Group 4c)):** the Profiles' starts: Student starts E3 at The price or their budget; Retired starts D3 at Weekday daytime (Questions 13). A saved answer counts only while the customers are not working.
- **Connections:**
  - *Comes from:* This Segment's work status and age ("Retired" not for Minors).
  - *Read by (built):* The Market document and the export.
  - *Read by (not built yet):* Nothing yet.

### 5. Where do your customers mainly work?

- **Control:** one choice (a radio).
- **Asked when:** The answer to "Are your customers working?" is Yes. **Held back while Planning (owner, 2026-11-08, P5):** not asked while the business stage is Planning (the stage from the Opening Date; no date is Planning), asked from Launching; a saved answer is kept, not removed (the settling keeps an answer held back only by the stage), and the documents still print it.
- **Options:**
  - At home
  - In an office
  - On site
  - On the road
- **The "i" says:**
  - Where they spend most of their working hours.
  - Remote workers are online through the day; frontline and field workers are mobile, with little screen time on shift.
  - At home: Desk-based, remote
  - On site: Retail, hospitality, healthcare, construction
  - On the road: Logistics, sales, field engineering
- **Read by (built (owner, 2026-11-17; the open decisions and gaps, Group 4c)):** On the road starts the Profiles' C1 at Smartphone where where they shop starts nothing (Questions 13); At home puts Local delivery first in the Offerings' O20 (Questions 16; Local delivery is O20's option, not O6's).
- **Connections:**
  - *Comes from:* This Segment's work status.
  - *Read by (built):* The Market document and the export.
  - *Read by (not built yet):* Channel order (desktop and daytime channels for remote workers) and the customer journey (a thought, Questions 4, row 7). Map: [what each later page reads](../03-specifications/03-business-system/README.md#what-each-later-page-reads-from-section-1-owner-2026-11-08).

### 6. What is your customers' work schedule?

- **Control:** one choice (a radio).
- **Asked when:** The answer to "Are your customers working?" is Yes.
- **Options:**
  - Standard daytime hours
  - Shifts / varying hours
  - Flexible / their own hours
- **The "i" says:**
  - When they are free to shop and to be reached. Standard daytime workers shop at lunch and in the evening; shift workers have a very different daily routine.
  - Standard daytime hours: Traditional 9-to-5, fixed weekdays
  - Shifts / varying hours: Nights, weekends, rotating rosters
  - Flexible / their own hours: Freelancers, business owners, autonomous professionals
- **Read by (built (owner, 2026-11-17; the open decisions and gaps, Group 4c)):** the Profiles' D3 start (Questions 13): Standard daytime hours, Evenings and Weekends; Shifts / varying hours, Weekday daytime and Weekends; Flexible / their own hours, Weekday daytime.
- **Connections:**
  - *Comes from:* This Segment's work status.
  - *Read by (built):* The Market document and the export.
  - *Read by (not built yet):* The times to reach them in the customer journey (a thought, Questions 4, row 7). Map: [what each later page reads](../03-specifications/03-business-system/README.md#what-each-later-page-reads-from-section-1-owner-2026-11-08).

### 7. How are your customers paid?

- **Control:** one choice (a radio).
- **Asked when:** The answer to "Are your customers working?" is Yes. **Held back while Planning (owner, 2026-11-08, P5):** not asked while the business stage is Planning (the stage from the Opening Date; no date is Planning), asked from Launching; a saved answer is kept, not removed (the settling keeps an answer held back only by the stage), and the documents still print it.
- **Options:**
  - Fixed salary
  - Hourly wage
  - Variable pay
- **The "i" says:**
  - How steady their pay is; how much they earn is the household income below.
  - A fixed salary suits regular subscriptions; variable or hourly earners feel sudden cash-flow dips.
  - Fixed salary: Predictable monthly or fortnightly pay
  - Hourly wage: Fluctuating based on scheduled shifts
  - Variable pay: Freelance invoices, commission, seasonal contracts
- **Connections:**
  - *Comes from:* This Segment's work status.
  - *Read by (built):* The Market document and the export.
  - *Read by (not built yet):* Payment terms the Offering suggests (a thought, Questions 4, row 7).
- **Read by** (built; owner, 2026-11-18 00:46, the review's second batch, 1.13): O3's order -- a fixed salary puts the Ongoing terms first, hourly or variable pay Per session first in its group (`offeringOptions`, `OfferingContext.workincome`).

### 8. How high is your customers' household income?

- **Control:** a rating, 1 to 5 (`RatingScale`; owner, 2026-11-04). Answers saved before are read as: Low 1, Lower-middle 2, Middle 3, Upper-middle 4, High 5.
- **Asked when:** The buyer is people, and the age is not Minors.
- **Options:** the points 1 to 5.
- **The "i" says:**
  - Compare with the typical household income in their country: rated 3, it is around the median.
  - Household income is what everyone in the home earns together.
  - 1 = Low, 5 = High.
- **Connections:**
  - *Comes from:* This Segment's age (not asked of Minors).
  - *Read by (built):* The Market document and the export.
  - *Read by (built):* the Profile's E3 starts with "The price / budget" when this is rated 1 (Questions 13).
  - *Read by (not built yet):* The Review: the price against what they earn.

### 9. What is the gender mix of your customers?

- **Control:** a rating, 1 to 5 (`RatingScale`; owner, 2026-11-04). Answers saved before are read as: Mostly men 1, Leans men 2, Balanced mix 3, Leans women 4, Mostly women 5.
- **Asked when:** The buyer is people.
- **Options:** the points 1 to 5.
- **The "i" says:**
  - Rated 1, 80% or more are men; 2, 60 to 80% men; 3, a balanced mix (40 to 60%); 4, 60 to 80% women; 5, 80% or more women.
  - Choose 3 when what you sell suits everyone alike.
  - 1 = Mostly men, 5 = Mostly women.
- **Connections:**
  - *Comes from:* Nothing; the seller and buyer relationship (people).
  - *Read by (built):* The Market document and the export.
  - *Read by (built):* the Profile's A2, asked unless this is 3, and started from it: 1 or 2 Man, 4 or 5 Woman (Questions 13).
  - *Read by (not built yet):* the Review: the Profile's gender should fit the mix.


## Box 2. Geographics

Both.

### 1. Where are your customers?

- **Control:** one choice (a radio).
- **Asked when:** Always.
- **Options:**
  - In my city / town
  - In my state / region
  - Across my country
  - In several countries
  - Anywhere online
- **The "i" says:**
  - The widest area most of your customers are spread over, now or as you plan it. If it is more than one, make another Segment.
- **Connections:**
  - *Comes from:* Nothing.
  - *Read by (built, 2026-11-04):* the Competitor's K2 takes this list as its options, this Segment's answer first (Questions 14).
  - *Read by (built):* The Market document and the export.
  - *Read by (built):* a Segment in one city or town puts the In Person and Community Discover channels first, and Box 4, 3's in-person and printed ways first (Questions 17); anywhere online puts Box 4, 3's online ways first. *Not built yet:* channel suggestions by country; the Review (distant customers and delivery). Map: [what each later page reads](../03-specifications/03-business-system/README.md#what-each-later-page-reads-from-section-1-owner-2026-11-08).

### 2. Where do your customers live or work?

- **Control:** a rating, 1 to 5 (`RatingScale`; owner, 2026-11-04). Answers saved before are read as: Rural / remote 1, Suburban 3, Urban 5.
- **Asked when:** From Planning (owner, 2026-11-18 00:46, the review's second batch, 1.11: the countryside's order reaches an early founder), and only when the answer above is the city or town, the state or region, or the country.
- **Options:** the points 1 to 5.
- **The "i" says:**
  - Rated 1, countryside or remote places; 3, the suburbs and towns around a city; 5, a city centre.
  - 1 = Rural, 5 = Urban.
- **Connections:**
  - *Comes from:* This Segment's reach, and the business stage (Organisation: the Opening Date).
  - *Read by (built):* The Market document and the export.
  - *Read by (not built yet):* The Review (remote customers and delivery in person).
- **Asked from Planning** (built; owner, 2026-11-18 00:46, the review's second batch, 1.11): wherever the reach is a city, a region or a country, so O20's order for the countryside reaches an early founder.

## Box 3. Business Data

The buyer is a business, or the Segment is of businesses where both relationships are chosen. For a business buyer this box comes before Geographics.

### 1. What kind of organisation are your customers?

- **Control:** one choice (a radio).
- **Asked when:** The buyer is a business. The types follow the scale chosen in Positioning: Solopreneurs & Freelancers: Self-employed only, so it is set and not shown; Startups & SMBs or Mid-Market: Private business and Non-profit; Enterprise or Public Sector adds Public body.
- **Options:**
  - Private business
  - Public body / Government agency
  - Non-profit / charity / NGO
  - Self-employed / freelancer / sole trader
- **The "i" says:**
  - Private business includes co-operatives. A social enterprise belongs here or under non-profit, by how it is owned.
  - Non-profit includes membership and professional bodies and religious organisations.
  - A public body is for example a government department, council, school or hospital.
  - Self-employed skips the question about size.
  - Private business: For-profit
- **Connections:**
  - *Comes from:* Early Positioning: the seller and buyer relationship (business), (Business Data has no tick).
  - *Read by (built):* The Market document and the export; Self-employed sets the Profile's A3b (job level) to Owner / partner and does not show it (Questions 13).
  - *Read by (not built yet):* The tender row for a public body on the Customer Engagement page; the Profile's kind of business. Map: [what each later page reads](../03-specifications/03-business-system/README.md#what-each-later-page-reads-from-section-1-owner-2026-11-08).

### 2. How big are your customers' organisations?

- **Control:** one choice (a radio).
- **Asked when:** As above, and the type is not self-employed. When the type is changed to self-employed, an answer already given here is removed at once. The sizes follow the scale chosen in Positioning: Startups & SMBs: Micro and Small; Mid-Market: Medium-sized only (set, not shown); Enterprise or Public Sector: Large only (set, not shown), except for a public body, which can be of any size (a school, a small council), so every size is offered (owner, 2026-11-08); Solopreneurs & Freelancers: not asked.
- **Options:**
  - Micro, 1–9 employees
  - Small, 10–49 employees
  - Medium-sized, 50–249 employees
  - Large, 250+ employees
- **The "i" says:**
  - The EU's definition of small and medium-sized enterprises: micro under 10 employees, small under 50, medium-sized under 250.
  - Countries define them a little differently; the United States and Canada use other limits.
  - The sizes follow the scale chosen in Positioning.
  - A public body can be of any size, so every size is offered for one.
- **Connections:**
  - *Comes from:* This Segment's type of organisation.
  - *Read by (built, 2026-11-04):* the Competitor's K3 takes this list as its options (Questions 14).
  - *Read by (built):* The Market document and the export.
  - *Read by (not built yet):* Channel suggestions by size. Map: [what each later page reads](../03-specifications/03-business-system/README.md#what-each-later-page-reads-from-section-1-owner-2026-11-08).

### 3. Which sector are your customers in?

- **Control:** one choice (a radio).
- **Asked when:** As the type.
- **Options:**
  - Resource extraction & energy
  - Manufacturing & construction
  - Consumer goods & retail
  - Infrastructure & finance
  - Tech, data & media, and business services
  - Human services & public sector, and other services
- **The "i" says:**
  - Six classes over the industries below. If they work in more than one industry, make another Segment.
- **Connections:**
  - *Comes from:* Early Positioning: the relationship (business).
  - *Read by (built):* The Market document and the export.
  - *Read by (not built yet):* The industry question.
- **A record of the industry** (built; owner, 2026-11-18 00:46, the review's second batch, 1.1): never asked; the industry (Box 3, 4) carries its sector, so one choice sets both. The sector is printed; a sector saved with no industry yet stays. No line under the box says what Positioning or the answers above have set (owner, 2026-12-13 08:06 UTC+2, his phone's Business Data: "Why is there this information?"; the "Set for you from Positioning …" line removed). The code stays Box 3, 3.

### 4. Which industry are your customers in?

- **Control:** one choice (a radio).
- **Asked when:** After a sector is chosen; offers the industries of that sector.
- **Options:**
  - Farming, forestry and fishing
  - Mining, oil, gas and quarrying
  - Energy, water and waste
  - Manufacturing
  - Construction
  - Wholesale and retail trade
  - Hospitality
  - Arts, sport and recreation
  - Transport, postal and logistics
  - Finance and insurance
  - Real estate and property
  - Software, IT, media and telecoms
  - Professional, scientific and technical services
  - Administrative and support services
  - Government and public administration
  - Education
  - Health and social care
  - Other services
- **The "i" says:**
  - The industries of the sector chosen, as the official schemes (SIC and NACE, NAICS, ANZSIC) name their sections.
  - Government and public administration includes embassies and international bodies.
  - Other services includes households that employ staff, such as cleaners and nannies.
- **Connections:**
  - *Comes from:* This Segment's sector.
  - *Read by (built):* The Market document and the export.
  - *Read by (not built yet):* The Profile's kind of business; competitor industry overlap; channel suggestions by industry. Map: [what each later page reads](../03-specifications/03-business-system/README.md#what-each-later-page-reads-from-section-1-owner-2026-11-08).
- **One list under the sectors' headings** (built; owner, 2026-11-18 00:46, the review's second batch, 1.1): asked of every business Segment, all eighteen industries under their six sectors' headings (`RadioChoice` headings); the sector is its record.

## Box 4. Buying Behaviour

**Order (owner, 2026-11-08, P3): the order of a purchase.** Online comfort (1) and how they socialise (2), what makes them shop (5), where they discover (3), how they decide (6; a business: who decides, 9), where they shop (7; how they pay, 8, moved to the Offering on 2026-12-23), then how they share it (4; moved up after what makes them shop on 2026-11-18, below). One box, as before; the numbers are the permanent codes (Questions 6), not positions. Every Segment is asked 1, 3 and 7; the buyer is people: 2, 4, 5 and 6 (since 2026-11-06); the buyer is a business: 9.

### 1. How comfortable are your customers online?

- **Control:** a rating, 1 to 5 (`RatingScale`). Answers saved before 2026-11-04 are read as: Not very comfortable 1, Fairly comfortable 3, Very comfortable 5.
- **Asked when:** Always.
- **Options:** the points 1 to 5.
- **The "i" says:**
  - How easily they use websites, apps and online payment.
  - 1 = Uneasy, 5 = Confident.
- **Connections:**
  - *Comes from:* Nothing.
  - *Read by (built, 2026-11-04):* the Profile's C2, not asked when this is rated 1, and D2's start: 4 or 5 starts "Works it out alone", 1 or 2 "Wants to talk to a person" (Questions 13).
  - *Read by (built):* The Market document and the export.
  - *Read by (not built yet):* Channel order (digital-only channels lower, personal help higher). Map: [what each later page reads](../03-specifications/03-business-system/README.md#what-each-later-page-reads-from-section-1-owner-2026-11-08).

### 2. How do your customers like to socialise?

- **Control:** a 1 to 5 rating (`RatingField`, Interface 1), from one end to the other as the gender mix is (owner's go 2026-12-26 23:16 UTC+2; Vagias, 2006).
- **Asked when:** The buyer is people.
- **Options:** 1 Online · 2 Mostly online · 3 Online & in person · 4 Mostly in person · 5 In person. A saved answer keeps its words: Mostly online reads as 2, Online & in person as 3, Mostly in person as 4.
- **The "i" says:**
  - Where they spend their free time. It decides how they meet brands and products.
  - Rated 1, online; 2, mostly online (gaming, community servers, chat apps); 3, online & in person; 4, mostly in person (events, hospitality, clubs, sports); 5, in person.
- **Connections:**
  - *Comes from:* Early Positioning: the relationship (people).
  - *Read by (built):* The Market document and the export; where they discover new products (3), ordered: 1 or 2 puts Online communities / forums and Creators / influencers / experts first, 4 or 5 Friends, family & colleagues, Events / trade shows and Seeing it in person / passing by first, 3 orders nothing (after share none and online comfort 1 or 2, before the reach); the Profile's C4 (events) is asked at 3 to 5, and C3 puts Discord and Reddit first at 1 or 2 (Questions 13).

### 5. What makes your customers go shopping?

- **Control:** ticks, up to 2. *Why two* '+PA+': two of the three reasons (a need, sales and seasons, boredom) say which matters; ticking all three says nothing about these customers.
- **Asked when:** The buyer is people.
- **Options:**
  - Boredom or entertainment (browsing feeds, window shopping)
  - A need / problem to solve
  - Sales, seasons or planned gifts
- **The "i" says:**
  - Choose up to two.
  - Boredom or entertainment: browsing feeds, window shopping
- **Connections:**
  - *Comes from:* Early Positioning: the relationship (people).
  - *Read by (built):* The Market document and the export.
  - *Read by (not built yet):* The customer journey. Map: [what each later page reads](../03-specifications/03-business-system/README.md#what-each-later-page-reads-from-section-1-owner-2026-11-08).

### 4. How do your customers share what they like?

- **Control:** ticks, as many as apply.
- **Asked when:** The buyer is people. **Held back while Planning (owner, 2026-11-08, P5):** not asked while the business stage is Planning (the stage from the Opening Date; no date is Planning), asked from Launching; a saved answer is kept, not removed (the settling keeps an answer held back only by the stage), and the documents still print it.
- **Exclusion:** choosing "They keep what they buy to themselves" clears every other choice, and choosing any other way clears it.
- **Options** (three, owner, 2026-11-17; private chats and telling people in person saved before are read as telling friends and family):
  - They post it publicly on social media
  - They tell friends and family
  - They keep what they buy to themselves
- **The "i" says:**
  - Telling friends and family includes private chats, such as WhatsApp. "They keep what they buy to themselves" excludes the other two.
- **Connections:**
  - *Comes from:* Early Positioning: the relationship (people).
  - *Read by (built):* The Market document and the export. **Posting publicly** and **telling friends and family** make Customer Referral a channel at Support & Follow Up (at Discover it comes from "Friends, family & colleagues" on where they discover, so the Referrals Customer Source stays; I8, 2026-12-19), where the answers make one action each, once: "Ask for a photo or review after each sale", "Invite them to refer a friend" (`withAnswerActions`). **Keeping it to themselves** makes no referral channel, and Discover (Box 4, 3) puts search, reviews and adverts first.
- **Asked before where they discover** (built; owner, 2026-11-18 00:46, the review's second batch, 1.6): its answer orders that list (keeping it to themselves puts search, reviews and adverts first). The code stays Box 4, 4. Its "i" matches the three options: telling friends includes private chat apps; keeping it to themselves stands alone.

**Box 4 in two sections (owner, 2026-11-16 16:31).** Finding & Choosing: questions 1, 2, 5, 4 (how they share, moved up), 3, 3a and 6, then 9 for a business; this document lists them in that order. Buying: 7, 7a, 7b (8a removed 2026-12-14; 8 moved to each Offering, O38, 2026-12-23). The codes stay; each section is headed as a group of fields.

### 3. Where do your customers discover new products?

- **Control:** ticks, up to 3.
- **Asked when:** Always.
- **Options:**
  - Friends, family & colleagues
  - Online communities / forums
  - Creators / influencers / experts
  - Media, reviews & comparison sites
  - Feeds, ads & marketplace suggestions
  - Search engines / maps
  - Seeing it in person / passing by
  - Events / trade shows
  - Sales calls or tenders (business customers only: `segmentOptions`; a saved tick of it on a people Segment is removed)
  - Adverts in newspapers, magazines, radio or TV (opens Box 4, 3a) · Flyers or posters · Letters or catalogues in the post · Free samples, tasters or trials (owner, 2026-11-16 17:38)
  - (The last four added 2026-11-08, the options-and-wording research. Checked for overlap first: none repeats an option here, and the Profile's D1 asks how they compare options, not where they first hear of one, so nothing was merged. Profile C4 asks which events a typical person attends; this asks whether events are where the Segment discovers products.)
- **The "i" says:**
  - Examples: communities such as Reddit, Discord and Facebook Groups; creators on TikTok, Instagram, YouTube and LinkedIn.
  - Seeing it in person / passing by: a shop window, a stall, a sign or a vehicle.
  - Flyers or posters: handed out, through the door or on a noticeboard.
  - Free samples, tasters or trials: a sample, a free class or a trial period that lets them try it first.
  - Choose up to three.
- **Hidden (owner, 2026-12-23 23:12 UTC+2: "if options could be hidden, then hide them"):** Seeing it in person / passing by, for a Segment reached Anywhere online (Box 2, 1): those customers never pass your door. Sales calls or tenders, for people. A saved tick stays. Every other way stays possible for any Segment, so it is ordered.
- **Order (owner, 2026-11-16 17:38):** online comfort (Box 4, 1) of 1 or 2 puts Seeing it in person, Flyers or posters, Letters or catalogues in the post, Adverts and Events first; a Segment in one city (Box 2, 1) Seeing it in person, Flyers or posters and Events; anywhere online the online ways (communities, creators, media, feeds, search, affiliate sites); Other stays last.
- **Grouped (owner, 2026-11-17):** two headed groups, **Online** (communities, creators, media, feeds, search, affiliates) and **In person, in print and on air** (the rest), each in the order above; the group holding the first-ranked way comes first; Other last. Customers who keep what they buy to themselves (question 4) put search and reviews first among the online ways, adverts first among the others.
- **Connections:**
  - *Comes from:* Nothing.
  - *Read by (built):* The Market document and the export; "Online communities / forums" makes the Profile ask C3 (Questions 13).
  - *Read by (built):* each option its Discover channel (Questions 17); the order of its options (comfort and reach, 2026-11-16). *Not built yet:* the Profile's related platforms first. Map: [what each later page reads](../03-specifications/03-business-system/README.md#what-each-later-page-reads-from-section-1-owner-2026-11-08).
- **The channels plan (2026-12-19):** Media, reviews & comparison sites → Online Reviews › Review Sites at Discover (I13: one subchannel listing Google and the competitors' review sites that fit, Questions 17); Events / trade shows makes no channel of its own, the Profiles' events (C4) make theirs (I12, owner 2026-12-19 02:00 UTC+2); Feeds, ads & marketplace suggestions also makes each marketplace they buy on (question 7a) a channel at Discover (I12).
- **Added 2026-11-16 (owner, 16:31):** Partner businesses → Referral & Affiliates › Referral Partner; Affiliate sites / blogs → Affiliate; Other, written in as a numbered list → a channel of the Other category at Discover per name. The "i" adds: Partner businesses: a shop, venue or firm that sends its customers to you. The most ticks stay three.

- **Added 2026-11-16 (owner, 17:38):** Adverts in newspapers, magazines, radio or TV → Box 4, 3a; Flyers or posters → Print & Mail › Flyers / Posters; Letters or catalogues in the post → Print & Mail › Direct Mail; Free samples, tasters or trials → Samples & Trials, one subchannel per Offering's form (a physical item Free Sample, an app or online access Free Trial, a live or in-person session Taster Session / Free Class, otherwise Demo); each named at Discover (Questions 17).

### 3a. Where do they see adverts?

- **Control:** ticks, up to two (I10, 2026-12-19). **Asked when:** Box 4, 3 is Adverts in newspapers, magazines, radio or TV (owner, 2026-11-16 17:38); its answer goes when that tick goes.
- **Options:** Newspapers / magazines · Radio · TV · Billboards / outdoor.
  - Journals / trade magazines (for a Postgraduate Segment, and a business Segment whose industry is chosen; owner, 2026-11-17)
- **The "i" says:** The adverts that reach them: each becomes a channel on Foundation & Engagement. · Choose up to two.
- **Connections:** *Read by (built):* each tick its Advertising subchannel (Newspaper / Magazine, Radio, TV, Billboard / Outdoor), named, at Discover (Questions 17).

### 6. How do your customers usually decide to buy?

- **Control:** one choice (a radio).
- **Asked when:** The buyer is people.
- **Options:**
  - On impulse: They see it, like it and buy it there and then (was "Straight away", renamed 2026-11-08 so it reads as an impulse; it was "On impulse" before 2026-11-06; the id `impulse` kept)
  - After comparing options: They weigh prices, features and reviews first
  - On a recommendation: They buy what friends, family or colleagues suggest
  - Out of habit: They buy again what they bought before, as a routine (`habit`; added 2026-11-08)
  - When they urgently need it: They buy what solves it now (`urgent`; added 2026-11-08)
  - (Reworded 2026-11-05, owner: "improve the wording of the options". The ids are unchanged. Reading reviews was in two options before; it is comparing now, and advice from people they know is a recommendation, as the Profile's D1 starts already read them.)
  - (2026-11-08, the options-and-wording research: a routine rebuy and an urgent need are ways of buying none of the three held. With five options and "When they urgently need it" over 24 characters, the choice stands one under the other, not in a row.)
- **The "i" says:**
  - Their usual way of buying, the one that fits most of them. Reviews read online count as comparing; advice from people they know is a recommendation.
  - On impulse or when they urgently need it, their Profiles skip the question of how they compare options.
  - On impulse: They see it, like it and buy it there and then
  - After comparing options: They weigh prices, features and reviews first
  - On a recommendation: They buy what friends, family or colleagues suggest
  - Out of habit: They buy again what they bought before, as a routine
  - When they urgently need it: They buy what solves it now
- **Connections:**
  - *Comes from:* Early Positioning: the relationship (people).
  - *Comes from (an order, 2026-11-09):* What makes them go shopping (Box 4, 5): Boredom or entertainment puts On impulse first ("Seeing a friend or creator use it" removed, M1, owner's go 2026-12-23 16:44 UTC+2: it was read by this order alone; a saved answer of it is dropped when read); A need / problem to solve puts When they urgently need it and After comparing options first. Never a lock.
  - *Read by (built):* The Market document and the export; the Profile's D1 is not asked on "On impulse" or "When they urgently need it" (neither compares first), is asked with no start on "Out of habit", and otherwise starts from this answer (Questions 13).
  - *Read by (built):* the Profiles' D1 (asked unless on impulse or urgently; its starts) and the Repeat customers row of Sales Forecast (out of habit); the time to buy shown on a funnel or contracts source (`monthsToClose`); the Keep and Grow goals (`startGoals`). Map: [what each later page reads](../03-specifications/03-business-system/README.md#what-each-later-page-reads-from-section-1-owner-2026-11-08).

### 9. Who decides to buy?

- **Control:** ticks, as many as apply. **Decided (owner, 2026-11-09):** it stays ticks, not one choice.
- **Asked when:** The buyer is a business. For a self-employed customer (chosen, or because only freelancers were chosen in Positioning) only "One person decides" is offered, so it is answered and not shown.
- **Options:**
  - One person decides: The person who uses it has the budget and the final say.
  - The team agrees: The people who use it try it and push it upward.
  - A manager signs off: Needs formal approval from a manager or executive.
  - Several departments check: IT or security, legal and finance.
  - Formal procurement: A tender or a request for proposals (RFP), with strict compliance.
- **The "i" says:**
  - Select all that apply.
  - One person decides: The person who uses it has the budget and the final say.
  - The team agrees: The people who use it try it and push it upward.
  - A manager signs off: Needs formal approval from a manager or executive.
  - Several departments check: IT or security, legal and finance.
  - Formal procurement: A tender or a request for proposals (RFP), with strict compliance.
- **Connections:**
  - *Comes from:* Early Positioning: the relationship (business). **Starts (2026-11-09):** where it is not answered yet, choosing a Public body (Box 3, 1) or Large (Box 3, 2) sets Formal procurement, and Micro or Self-employed sets One person decides; change it freely (a saved answer wins).
  - *Read by (built):* The Market document and the export; the Profile's role in buying (A5 starts with every role where one person decides) and the proposed B2B Profiles by buying role (Questions 13, 2); Formal procurement starts the Profile's D2 at "formal" (Questions 13).
  - *Read by (built):* the Contracts or tenders row of Sales Forecast and Direct Payment › Invoice at Purchase (formal procurement); the time to buy (`monthsToClose`); the relationship types (`autoRelationshipTypes`); the Profiles' A5 and D2 starts (Questions 17). Map: [what each later page reads](../03-specifications/03-business-system/README.md#what-each-later-page-reads-from-section-1-owner-2026-11-08).
- **Its start follows its source** (owner, 2026-11-17 08:38: "Bugs plus the first batch" of the review): Formal procurement for a public body or a large organisation, One person decides for a micro or self-employed one, worked out each time from Box 3, 1 and 2 until answered (Micro then Large: Formal procurement); a saved copy unchanged since was taken out once. **The starts read the answers as the card shows them** (F2, owner's go 2026-12-23 16:44 UTC+2): a size the Positioning scale sets (Enterprise: Large) starts Formal procurement and invoice payment as a chosen size does (`segmentAnswerStarts` after `segmentSettle`).

### 7. Where do your customers buy?

- **Control:** ticks, up to three (owner, 2026-12-19 01:38 UTC+2, the channels plan I2: "up to 3"; until then one choice, "Where do your customers usually shop?").
- **Asked when:** Always.
- **Options:**
  - Online
  - In a shop (a people Segment) or From a shop or supplier (a business Segment)
  - Markets, fairs & events
  - On a marketplace or app store
  - Directly from you (by phone, message, email or in person)
- **Hidden where impossible** (the one tailoring rule, Questions 2, 3.1; owner, 2026-12-31 22:52 UTC+2, "pass it through the cards"): a Segment reached Anywhere online (Box 2, 1) is not offered In a shop or Markets, fairs & events, as those customers never come to your door (the same ruling as where they discover, owner, 2026-12-23 23:12 UTC+2). A saved tick stays shown and is removed on the next choice.
- **Order** (the same rule, as where they discover is ordered): customers not at ease online (Box 4, 1 is 1 or 2) or a Segment in a city or town put In a shop, Markets, fairs & events and Directly from you first; a Segment reached Anywhere online puts Online and the marketplaces first. Nothing else is hidden.
- **The "i" says:**
  - Where most of their purchases happen. The devices they buy on are asked on each Profile.
  - A marketplace is a site where many sellers sell, such as (the first three marketplaces 7a offers this Segment). An app store is Apple's App Store or Google Play (where 7a offers one).
  - The places offered follow where your customers are and how at ease they are online.
  - Choose up to three.
- **"On a marketplace" follows 7a** (K1b, owner's go 2026-12-23 20:37 UTC+2): "On a marketplace", or "On a marketplace or app store" where an app store is among the marketplaces 7a offers; the examples are named in the question's "i" only (owner, 2026-12-24 14:21 UTC+2: "no need to place such as..., place it in the i"); where 7a would offer Other alone, the option is not offered (a saved tick stays shown).
- **One shop option** (owner's go 2026-12-24 14:53 UTC+2, "Ok, build it"; the plan "One shop option on the Segment, whose shop on each Offering"; the owner, 2026-12-24 14:21 UTC+2: "The segment is to define it, the app user probably does not have yet a studio"): the option says how the customers like to buy, so a founder with no studio yet can answer it. Whose shop sells each Offering, your own or another business's, is each Offering's "Which shops sell it?" (Questions 16, O40), asked only where this option is ticked.
- **Devices are the Profile's** (I2): the phone or computer they buy on is C1 on each Profile (Questions 13); Online starts each Profile's C1 at Smartphone and Laptop or desktop, and Digital wallets on each Offering's How do you take payments? (Questions 16, O38).
- **A saved answer of the old question reads as** (`asSegmentAnswers`): Online, on a phone or on a computer, as Online; In a shop as Your own shop or studio (or Other shops or sellers where the saved shops held only others); Both online & in shops as Online with those; Your own shop or studio saved under question 7b moves here. Since 2026-12-24, a saved Your own shop or studio or Other shops or sellers reads as the one shop option, and the old ticks start each of the Segment's Offerings' O40 once (`storageMigrations.moveShopsToOfferings`).
- **Connections:**
  - *Comes from:* Where are your customers? (Box 2, 1) and How comfortable are your customers online? (Box 4, 1), as above.
  - *Read by (built):* The Market document and the export; the Profile's C1 (devices) starts from Online (Questions 13).
  - *Read by (built):* Customer Engagement's Purchase channels (Questions 17): Online, Website › Online Store where an Offering is a product (or none is known), else Website › Main Website; the shop option, each Offering's O40 (Questions 16: Your own shop or studio, In Person › Studio / Shop at Evaluation and Purchase; the others, Retail & Wholesale); a business Segment in Wholesale and retail trade (Box 1) that buys Directly from you, Retail & Wholesale › Wholesale Account (the shop buys to resell and is the customer); Markets, fairs & events, the Profiles' market or fair events (C4) or In Person › Market / Pop-up; a marketplace, the Marketplace channel; Directly from you, Purchase on the ways they reach you for help (a call, a text, a messaging app, an email, in person) and on the Main Website or Booking Page where one is suggested. Each Offering's How do you take payments? (Questions 16, O38) is asked only where they buy from you yourself (`sellsDirectly`: online, at markets, directly, or an Offering whose O40 ticks Your own shop or studio).
  - *Read by (not built yet):* the customer journey. Map: [what each later page reads](../03-specifications/03-business-system/README.md#what-each-later-page-reads-from-section-1-owner-2026-11-08).

### 7a. Which marketplaces do your customers shop on?

- **Control:** ticks, up to two (I10, 2026-12-19), ending in Other, written in as a numbered list (one name a row); a name written under Other counts as one.
- **Asked when:** question 7 has On a marketplace (owner, 2026-11-15 16:26).
- **Options (K1, the plan "Segment card & Business System unlock", section 2; owner's go 2026-12-23 20:37 UTC+2, "Build it"):** one list, `Marketplaces.ts`, read by this question, question 7's words, the Marketplace subchannels and the fee rows. A marketplace is a platform where third-party sellers sell, the buyer chooses on the platform, and the terms, the payment and the order happen there (HMRC, Online marketplaces; DST18100). Vimeo On Demand and Substack fail that test (owner's pick 2026-12-23 20:35 UTC+2) and are removed from the list, its fee rows and the Marketplace subchannels; nothing is kept for saved answers, as no founder has used the app yet (owner, 2026-12-24 22:41 UTC+2).

The headings name the kind of Offering alone, with no "For your" in front (owner, 2026-12-23 23:01 UTC+2).

| Group (its heading where more than one is shown) | Marketplaces, in their order | Kept for (Rule 2) |
|---|---|---|
| Products | Etsy · Folksy (GB) · Not On The High Street (GB) · Wolf & Badger · Amazon · eBay · OnBuy (GB) · Trade Me (NZ) · TikTok Shop (GB, IE, US) · Faire (not NZ) | a goods code; Etsy also design (74.10) |
| Downloads & digital products | Bandcamp · CGTrader · Envato · Creative Market · Redbubble · Amazon KDP · Apple Books · Kobo · Leanpub · Steam · itch.io · Apple App Store · Google Play · Gumroad | Gumroad any digital code; the others their trade: design 74.10 (CGTrader, Envato, Creative Market, Redbubble), music 59.20 (Bandcamp, Envato), film 59.11 (Envato), books 58.11 (KDP, Apple Books, Kobo, Leanpub), writing 58.14 and 90.03 (KDP), software and games 58.2 and 62.01 (Steam, itch.io, the app stores) |
| Classes & workshops | MyTutor (GB) · Preply · ClassBento (AU, GB, US) · Eventbrite · Airbnb Services & Experiences | a classes code (ClassBento, Eventbrite, Airbnb); tuition 85.59 (MyTutor, Preply); experiences 93, 56.21, 74.20 (Airbnb) |
| Online courses | Udemy · Skillshare · Domestika · Tes (GB, IE) · Teachers Pay Teachers (US, CA, AU, NZ) | a classes code (Udemy, Skillshare); courses 85.59 (all five) |
| Hired work & services | Fiverr · Upwork · PeoplePerHour (GB) · Freelancer.com · Airtasker · TaskRabbit (GB, US, CA) · Treatwell (GB, IE) · Fresha · Mad Paws (AU) · Rover (GB, IE, US, CA) · Pawshake (AU, NZ, GB) | no general one: professional, creative and IT 59, 62, 63, 69 to 74, 82 (Fiverr, Upwork, PeoplePerHour, Freelancer.com); trades 43, 81, 95 (Airtasker, TaskRabbit); hair and beauty 96.02 (Treatwell, Fresha); pet care 96.09 (Mad Paws, Rover, Pawshake) |

NAICS and ANZSIC codes read the same way (the table in `Marketplaces.ts`). Then Other, always last, outside the groups.

- **No new marketplace without its fee** (the plan's 2.8, K1d): a marketplace K1 added is offered only in a country where its fee row is checked on its own pages (`feeChecked`); one with no checked row anywhere is not an option or a subchannel yet (`awaitingFee`). Waiting on 2026-12-23: Wolf & Badger (rate set in each brand's dashboard), OnBuy (by category, shown in the seller panel), Redbubble (the artist's margin over a base price, no share), Skillshare (paid by minutes watched) and Domestika (no rate published). The rules for them (Rule 6, the order) are built and apply once a rate is checked.

- **The rules** (each the plan's section 2):
  1. *Who buys* (Positioning): a business Segment keeps Amazon, Faire, Fiverr, Upwork, Udemy, ClassBento, Airtasker, CGTrader, the app stores, and MyTutor where the buyer is an institution; a people Segment keeps all but Faire.
  2. *The activity codes*: each kind the codes name keeps its group's general marketplaces and each trade its own; a code that names no kind (68.20) leaves every marketplace. Where nothing fits, the list holds Other alone and question 7 does not offer "On a marketplace".
  3. *Positioning's purposes* (none answered, all stay): Bandcamp, Steam, itch.io, Apple Books, Kobo, Eventbrite and Airbnb for Entertainment, Social, Creation or Learning; Envato, Creative Market, CGTrader, Fiverr, Upwork, PeoplePerHour and Freelancer.com for Creation, Productivity, Growth or Compliance; Udemy for Learning, Productivity or Growth; Skillshare and Domestika for Learning or Creation; Tes, Teachers Pay Teachers, MyTutor and Preply for Learning. The purposes are the Organisation's, so a business with two kinds of purpose keeps both for every Segment.
  4. *Where they are* (question 1 of Box 2): anywhere online or in several countries hides Airbnb, Airtasker, TaskRabbit, Treatwell, Fresha, Mad Paws, Rover and Pawshake.
  5. *Making or reselling*: where every goods code is retail (45 to 47), Etsy and Folksy go; second-hand retail (47.79) keeps Etsy.
  6. *Wolf & Badger* stays where the codes' goods are clothing, jewellery, homeware, beauty, pets or cards, or name no kind.
  7. *A Segment of Active Retirees or Dependent seniors* hides TikTok Shop.
- **The order:** the trade-named before the general in each group; the group of the kind the codes name first comes first. In the products, each answer that speaks names marketplaces to put first: Positioning's Gifting purpose and the Sales, seasons or planned gifts trigger (Not On The High Street, Etsy, Wolf & Badger), Status & Premium (Wolf & Badger, Not On The High Street), Cost-driven (Amazon, eBay, OnBuy), boredom or On impulse (TikTok Shop, Amazon). Those named by more answers come first; between equals, the UK demographics (OPSS, May 2025: under 25 or mostly women, Etsy and TikTok Shop; 55 and over or mostly men, eBay and Amazon), then the order of the answer that weighs most (purpose, differentiation, trigger, path). Where no answer speaks, the demographics alone put theirs first. The app stores by household income, as below.
- **A saved tick a rule hides** stays shown and ticked on the card while it is the answer, and the Review lists it as a second look: "London Homemakers: Treatwell no longer fits this Segment's answers: choose the marketplaces they shop on again." (`ReviewItems.ts`). It goes when the founder next changes the Segment's answers, as every Segment answer outside its options does (`segmentSettle`).
- **The "i" says:** The marketplaces where they find and buy what you sell: each becomes a channel on Foundation & Engagement, with its fees. · Tick Other to write another. · Choose up to two. A name written under Other counts as one.
- **The app stores** (owner, 2026-12-22 22:40 UTC+2): the household income (question 4) orders the two: 4 or 5, the Apple App Store before Google Play; 1 or 2, Google Play before the Apple App Store; 3 or none, the list's order.
- **Tests:** `Marketplaces.test.ts`, the plan's examples 2.6 (Kiln & Clay, Pixel Fjord, Tidy Ledger, Willow Chair, Northline Beats, Lumen & Loom, Quillfield, the three product sellers).
- **Connections:** *Read by (built):* each tick, and each name written in, is the Marketplace subchannel of that name at Purchase (Questions 17); its fees are the Channel Fee Table's row for the Legal Entity's country ([Settings](../03-specifications/07-settings/README.md#the-settings-screen)).

### 7b. Which shops or sellers do they buy from? (moved to the Offering)

- **Moved to each Offering** (owner's go 2026-12-24 14:53 UTC+2, "Ok, build it"; the plan "One shop option on the Segment, whose shop on each Offering"): it is O40 Which shops sell it? (Questions 16), with Your own shop or studio among its options; the code 7b stays retired here. A saved answer starts each of the Segment's Offerings once (`storageMigrations.moveShopsToOfferings`) and leaves the Segment.
- *As it was:* **Control:** ticks, up to two (I10, 2026-12-19; no Other: the kinds are closed).
- **Asked when:** question 7 had Other shops or sellers.
- **Options:** Shops that stock your products · A space inside another shop · Distributors or wholesalers · Resellers, online or in shops (added 2026-11-16). Your own shop or studio moved to question 7 (I2, 2026-12-19); a saved one reads there.
- **The "i" says:** The shops where they buy what you sell: each becomes a channel on Foundation & Engagement. · A space inside another shop is a concession or shop-in-shop. · Choose up to two.
- **Connections:** *Read by (built):* Retail & Wholesale › Retail Stockist (a people Segment) or Wholesale Account (a business Segment), Concession / Shop-in-shop, Distributor, Reseller, at Purchase (Questions 17).

### 8. How do you take payments? (moved to the Offering)

- **Moved to each Offering** (owner's pick 2026-12-23 23:22 UTC+2, "Move it to the Offering"): it is O38 in the Offering's Purchase & Delivery, beside How do they pay? (Questions 16, O38), asked only for Offerings sold directly by you and started from the Offering before it. Its rules moved with it: asked only where they buy from you yourself (`sellsDirectly`), no Cash online only, no invoicing for people, no Buy Now, Pay Later for Minors, the starts from where they buy and who decides. The code 8 stays retired here; a saved answer starts each of the Segment's Offerings once (`storageMigrations.movePaymentsToOfferings`) and leaves the Segment.
- **Why** (the owner's question, 2026-12-23 23:12 UTC+2: "what if it would be placed in the offering card, under the purchase section?"): the ways you take payment can differ by what you sell (a throw on Etsy, a workshop booked direct), and they sit beside when the money comes in.

### 8a. Which payment services do you take payments with? (removed)

- **Removed** (owner, 2026-12-14 09:55 UTC+2: "I think this question should not exist anymore"): the code stays retired. A payment service is the founder's own expense: its card on the sales place (a card reader on Direct Payment › Card, Shopify Payments on Website › Online Store) names it, and its fee comes from the Channel Fee Table row that card's name takes (Questions 18 s1.4). Cards made from an earlier answer go while untouched; an edited one stays. A saved answer is dropped by the settling.

## Box 5. Market Size & Outlook

*Order (owner, 2026-11-06): size, then growth, then the changes, then crowding. In Box 4, how they socialise comes before where they discover new products.*

Both.

### 1. How many potential customers are there?

*Where the Segment's buyer is Proxy or Dual-Intent, "How many potential buyers are there?", as the rest of the buyer's boxes (`segmentWho`; 2026-11-09).*

- **Control:** one choice (a radio).
- **Asked when:** Always.
- **Options:**
  - Very small niche, under 1,000
  - Specialist, 1,000–49,999
  - Mid-market, 50,000–499,999
  - Mass market, 500,000 or more
- **The "i" says:**
  - Everyone in the area you serve who could buy it, if every one of them chose you (the total addressable market).
  - For a Segment of businesses, count each organisation once.
- **Read by (built (owner, 2026-11-17; the open decisions and gaps, Group 4d)):** the market-size check under each of the Segment's Offerings' Expected Sales (Questions 18, 2.6): "Your expected customers are 4% of the market you described.", at the band's upper end; a check, never a cap.
- **Connections:**
  - *Comes from:* Nothing.
  - *Read by (built):* The Market document and the export; the Business Plan's Market Analysis is covered once a market question is answered.
  - *Read by (not built yet):* The Review.

### 2. Is your market growing or shrinking?

- **Control:** a rating, 1 to 5 (`RatingScale`), the "i" first saying "1 = Shrinking, 5 = Booming.". Answers saved before 2026-11-04 are read as: Shrinking or disrupted 1, Flat / stable 3, Growing steadily 4, Growing fast 5.
- **Asked when:** Always.
- **Options:** the points 1 to 5.
- **The "i" says:**
  - Where the market is heading, apart from its size: a market can be large and declining, or small and expanding fast.
  - Rated 1, demand is falling or the market is changing deeply; 3, it is flat and saturated; 5, it is new and growing fast every year.
  - 1 = Shrinking, 5 = Booming.
- **What it is for.** A growing market leaves room for a new business without taking customers from anyone; a shrinking one means winning them from the competitors already there. **As built, it is read only by the Market document and the export** (the Business Plan's Market Analysis). **Proposed (2026-11-04), not built:** the Competitor's K10 (Questions 14) offers "Win new customers the market brings" when this is rated 4 or 5, and "Win customers from [competitor]" for a rival rated Strong on few values when it is rated 1 or 2; Strategy's Situation analysis reads it beside the crowding (Box 5, question 4).
- **Read by (built (owner, 2026-11-17; the open decisions and gaps, Group 4c)):** the Strategy SWOT's starts (Questions 21, 2.3; `swotStartsOf`): 4 or 5, the Opportunity "The market for [the Segment] is growing."; 1 or 2, the Threat "The market for [the Segment] is shrinking.". Shown in a quadrant the founder has not edited, and printed so in the Business Plan.
- **Connections:**
  - *Comes from:* Nothing.
  - *Read by (built):* The Market document and the export; the Business Plan's Market Analysis is covered once a market question is answered.
  - *Read by (not built yet):* Competitor emphasis (a thought, Questions 4, row 2).

### 3. What is changing most for your customers?

- **Control:** ticks, up to 2. *Why two* '+PA+': the main changes only; the Competitor's K9 rates how each change affects every competitor anyway, so a longer list adds rows, not insight.
- **Asked when:** Always.
- **Options:**
  - Technology
  - Rules & law
  - The economy
  - Society & lifestyle
  - Supply & delivery
  - Environment & climate (`environment`; added 2026-11-08, the options-and-wording research: the E of PESTLE, which no option held. Its examples "environmental mandates" and "sustainability" moved here from Rules & law and Society & lifestyle, so no two options overlap.)
- **The "i" says:**
  - The changes that affect your customers most. Choose up to two.
  - Each Competitor is rated on how every one of these could affect it, the ones ticked here first.
  - Technology: Automation, AI, old systems being replaced
  - Rules & law: New compliance, tax changes
  - The economy: Inflation, budget cuts, shifts in spending power
  - Society & lifestyle: Remote work, changing habits
  - Supply & delivery: Material shortages, logistics costs, local sourcing
  - Environment & climate: Extreme weather, sustainability, environmental mandates
- **Connections:**
  - *Comes from:* Nothing.
  - *Read by (built, 2026-11-04):* the Competitor's K9 rates each of these changes, the ones ticked here first (Questions 14); Environment & climate is a K9 row too since 2026-11-08.
  - *Read by (built):* The Market document and the export; the Business Plan's Market Analysis is covered once a market question is answered.
  - *Read by (not built yet):* The Review.

### 4. How crowded is your market?

- **Control:** a rating, 1 to 5 (`RatingScale`), the "i" first saying "1 = Open, 5 = Crowded.". Answers saved before 2026-11-04 are read as: Open 1, Fragmented 3, Crowded 5.
- **Asked when:** Always.
- **Options:** the points 1 to 5.
- **The "i" says:**
  - Red Ocean and Blue Ocean are the strategy terms of Kim and Mauborgne: a crowded market against an uncontested one.
  - Rated 1, very few direct competitors in a new niche; 3, many small players, none in control; 5, big established players and price wars.
  - 1 = Open, 5 = Crowded.
- **Read by (built (owner, 2026-11-17; the open decisions and gaps, Group 4c)):** the Strategy SWOT's starts (Questions 21, 2.3): 4 or 5, the Threat "The market for [the Segment] is crowded, with established players."; 1 or 2, the Opportunity "The market for [the Segment] has few competitors yet.". At 4 or 5, K10's "i" on each of the Segment's Competitors adds "Your market is crowded: one opening, made clearly yours, stands out more than several." (Questions 14, K10).
- **Connections:**
  - *Comes from:* Nothing.
  - *Read by (built):* The Market document and the export; the Business Plan's Market Analysis is covered once a market question is answered.
  - *Read by (not built yet):* Competitor emphasis (a thought, Questions 4, row 2).


## The end user (a part of the same card)

**Where it stands (owner, 2026-11-08, P9a):** right after who the buyer is: after Box 1, Demographics, on a people Segment; after Box 3, Business Data (which comes first there), on a business Segment. Its codes stay End user, 1 to 9 (Questions 6).

Asked when the Segment's own buyer relationship has a Proxy or Dual-Intent buyer: a people Segment reads the B2C buyer's category and relationships, a business Segment the B2B buyer's (owner, 2026-11-08; `segmentContextFor`). So where Positioning chose B2C Direct and B2B Proxy, only the business Segment has an end user. Questions only. The Segment asks the end users as a group (their stage, school, work, clients, online comfort); each Profile then holds a typical end user beside its buyer (Questions 13, 2.1; owner, 2026-11-08), whose age is held to the stage asked here and whose online comfort starts from 8.

### 1. How old are your customers?

- **Control:** one choice (a radio).
- **Asked when:** The Segment's buyer relationship has a Proxy or Dual-Intent buyer. The terms follow the end user's life stage chosen in Positioning: Minors: Baby, Child, Teenager; Young Adults: Young adult; Adults: Established, Peak, Mature; Seniors: Active Retirees, Dependent seniors. A business Segment's end user (staff, a partner, clients) is offered the working-age terms only, Young adult to Mature (owner, 2026-11-08: no minors; phase 5, the same day: no Active Retirees or Dependent seniors either; a retiree's term saved before is removed on the next choice); the people an Institution or membership body serves are offered every term (owner, 2026-11-09: a school serves minors, a care home seniors). Not shown when only one term is left.
- **Options:**
  - Baby 0–2
  - Child 3–10
  - Teenager 11–17
  - Young adult 18–24
  - Established 25–39
  - Peak 40–54
  - Mature 55–64
  - Active Retirees 65–74
  - Dependent seniors 75+
- **The "i" says:**
  - Teenager covers Early Adolescence (11 to 13), Mid (13 to 16) and Late (16 to 18).
  - Each age group holds the years from its first number to its last, both included, so each age is in one group only (25–39, then 40–54).
- **Connections:**
  - *Comes from:* Early Positioning: the buyer's category (Proxy or Dual-Intent) and the end user's life stage.
  - *Read by (built):* The Market document and the export.
  - *Read by (not built yet):* The Profile for the end user (proposed beside the buyer's).

### 2. Which school stage are your customers in?

- **Control:** one choice (a radio).
- **Asked when:** As the end user's life stage, and the relationship is Parent or guardian, Caregiver, Family member (a grandparent buying for a child; owner, 2026-11-09) or Institution or membership body (a school for its pupils; 2026-11-09). "Secondary school" is not offered when the end user is a Baby or a Child; one already chosen goes when the life stage changes. Not asked of an end user of 18 or more, by the age term or, before one is chosen, by Positioning's End User's Life-Stage (F1, owner's go 2026-12-23 16:44 UTC+2: an end user who is Adults or Seniors only, with no Minors stage, is never asked it). A Baby: Early years only (set, not shown); a Child: Early years or Primary school; a Teenager: Secondary school only (set, not shown).
- **Options:**
  - Early years
  - Primary school
  - Secondary school
- **The "i" says:**
  - Asked when the buyer buys for a child: a parent or guardian, a caregiver, a family member, or an institution such as a school.
  - Secondary school is offered for a Teenager.
- **Connections:**
  - *Comes from:* Early Positioning: the buyer and end user relationship; this part's life stage.
  - *Read by (built):* The Market document and the export. **Early years** starts the Profiles' B1 at Safety / security (owner, 2026-11-17).

**Questions 3 to 7 are retired** (owner, 2026-11-17: nothing read them): the end user's work (3, 4), job (5), and their clients' organisation and size (6, 7). Their codes stay retired in Questions 6; saved answers are not read. Their text below is kept for the record.

### 3. Are your customers working?

- **Control:** one choice (a radio).
- **Asked when:** As the end user's life stage, and the relationship is Family member, Spouse or partner, Friend or acquaintance, Commercial & Professional, Other (personal, a saved answer only since 2026-11-09), Sponsor or funder, or Institution or membership body (its adults; 2026-11-09; never its clients' type or size, which are a business serving clients'). Not asked of a Baby or a Child.
- **Options:**
  - Yes
  - No
- **The "i" says:**
  - The same question as for the buyer, asked of the end user: an adult the buyer is related to, sponsors or serves.
  - Yes includes working full-time, part-time, on contract or self-employed.
  - No opens a second question about why they are not working.
- **Connections:**
  - *Comes from:* Early Positioning: the buyer and end user relationship.
  - *Read by (built):* The Market document and the export.
  - *Read by (not built yet):* The Profile for the end user.

### 4. Why are your customers not working?

- **Control:** one choice (a radio).
- **Asked when:** As above, and the primary answer to "Are your customers working?" is No. "Retired" is not offered to a Baby, a Child or a Teenager.
- **Options:**
  - Student
  - Homemaker or carer
  - Looking for work
  - Retired
  - Unable to work
- **The "i" says:**
  - Choose the main reason.
  - Unable to work: sidelined from the workforce by a chronic medical condition, long-term illness or disability. They typically live on fixed support incomes.
- **Connections:**
  - *Comes from:* This part's work status and life stage.
  - *Read by (built):* The Market document and the export.
  - *Read by (not built yet):* Nothing yet.

### 5. What kind of work do your customers do?

- **Control:** one choice (a radio).
- **Asked when:** As the end user's life stage, and the relationship is Employer, Business partner or Other (business).
- **Options** (the nine ISCO-08 major groups, the list of the Profile's A3, Questions 13; owner, 2026-11-03) [DEM-13]:
  - Manager / director
  - Professional
  - Technician / associate professional
  - Office / administrative work
  - Service, care or sales work
  - Farming, forestry or fishing
  - Skilled trade
  - Machine operator / driver
  - Routine / manual work
- **The "i" says:**
  - Based on: the ISCO-08 major groups (ILO).
  - Professional: for example a teacher, nurse, engineer or lawyer. Skilled trade: for example an electrician, plumber or chef.
  - Someone who owns and runs a business: Manager / director. Armed forces: choose the group that fits the role.
- **Saved answers:** "Owner or senior executive" (id `owner`) reads as Manager / director.
- **Connections:**
  - *Comes from:* Early Positioning: the buyer and end user relationship.
  - *Read by (built):* The Market document and the export.
  - *Read by (not built yet):* The Profile for the end user.

### 6. What kind of organisation are their clients?

- **Control:** one choice (a radio).
- **Asked when:** As the end user's life stage, and the relationship is Business serving clients or Professional intermediary.
- **Options:**
  - Private business
  - Public body / Government agency
  - Non-profit / charity / NGO
  - Self-employed / freelancer / sole trader
- **The "i" says:**
  - Asked of a business serving clients and of a professional intermediary.
  - Private business: For-profit
- **Connections:**
  - *Comes from:* Early Positioning: the buyer and end user relationship.
  - *Read by (built):* The Market document and the export.
  - *Read by (not built yet):* The Profile for the end user.

### 7. How big are their clients' organisations?

- **Control:** one choice (a radio).
- **Asked when:** As the clients' type, and the type is not self-employed.
- **Options:**
  - Micro, 1–9 employees
  - Small, 10–49 employees
  - Medium-sized, 50–249 employees
  - Large, 250+ employees
- **The "i" says:**
  - Skipped for self-employed clients.
- **Connections:**
  - *Comes from:* This part's type of organisation.
  - *Read by (built):* The Market document and the export.
  - *Read by (not built yet):* Nothing yet.

### 8. How comfortable are your customers online?

- **Control:** the rating of Box 4, question 1, with the same words and the same reading of older answers.
- **Asked when:** As the end user's life stage. Not asked of a Baby.
- **Options:** the points 1 to 5.
- **The "i" says:**
  - How easily they use websites, apps and online payment.
  - 1 = Uneasy, 5 = Confident.
- **Connections:**
  - *Comes from:* Early Positioning: the buyer's category.
  - *Read by (built):* the end user's A8, as its starting value (Questions 13); the Market document and the export.
  - *Read by (not built yet):* Channel order for the end user's side. Map: [what each later page reads](../03-specifications/03-business-system/README.md#what-each-later-page-reads-from-section-1-owner-2026-11-08).

### 9. Outcome for the end user (moved from Positioning, then to the Profile, owner, 2026-11-08; retired here)

*Moved on to each Profile's end-user part (Questions 13, 2.1, E4; owner, 2026-11-08: "If the buyer is proxy, the profile should contain questions for both buyer and end user."): the outcome is what one typical end user gets, so it stands with the end user's goals. It is no longer shown on the Segment, nor printed with its answers; the saved key `u-outcome` stays readable and settled (its stage limit holds), and it is the starting value of each Profile's E4 until the Profile saves its own (the saved value in the Profile wins, even cleared). Its code here, End user, 9, is retired (Questions 6). What follows is the question as it was asked here.*

- **Control:** a radio while the stage allows one choice, else ticks that lock at the limit with "2 max" beside the label, as on Positioning: Planning 1, Launching 2, Managing 2, Growing free (`choiceLimit`, the outcome's limit). A saved answer over the stage's limit stays and the Review lists it (`limitItems`) (Plan A of the "max" limits, owner's go 2026-12-25 00:45 UTC+2).
- **Asked when:** no longer asked here (2026-11-08): the Profile's E4 asks it where the Segment has an end user. (Positioning's question 10 until 2026-11-08, owner, "Move all three".)
- **Options:** as built on Positioning: Enjoyment & fun; Comfort & ease; Safety & care; Learning & growth; Looks & belonging; Practical use. Ordered as before by Positioning's purposes, then the buyer's and the end user's life stages (`userOutcomeOptionsFor`).
- **Starts:** Positioning's answer saved before 2026-11-08 (`organisation.outcomeUser`), within the stage's limit, until the Segment saves its own; a value saved here wins, even cleared (saved as an empty list).
- **The "i" says:**
  - What matters most to the end user, apart from the buyer's own reasons for paying: the result the end user gets. It starts the end user's Profile.
  - Enjoyment & fun. Comfort & ease. Safety & care. Learning & growth. Looks & belonging (fitting in with friends, a style). Practical use.
  - The stage's line ("At this stage (Planning): choose one. …").
- **Connections:**
  - *Comes from:* Early Positioning: the buyer's category, the purposes and the life stages (the order); the stage (the limit).
  - *Read by (built):* each Profile's E4, as its start (Questions 13, 2.1). The Market document and the export print it with the Profile's end-user part, no longer under the Segment.
