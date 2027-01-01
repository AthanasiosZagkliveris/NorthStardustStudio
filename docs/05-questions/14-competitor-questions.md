# 14. The Competitor card: every question and option

Status: **specification**, written 2026-11-03; built. Every question of the Competitor card (Business System, page 1, tile "Competitors"), in the order it is asked. For each: its control, when it is asked, its options, what its "i" says and what it connects to. **Built (2026-11-04):** the Type, the text boxes kept as notes, and K1 to K10 (`CompetitorQuestions.ts`, the card in `foundation/CompetitorCard.tsx`). **Built (2026-11-08):** K14, the Differentiation, moved from Positioning (owner, "Move all three"), asked once per Segment after its Competitors and saved on the Segment. **Not built yet:** what reads the answers outside the card (the documents' strengths, weaknesses, opportunities and threats, the Review, Positioning and the Value Proposition).

Related: Questions 12 (the Segment, whose answers give K2, K3 and K9 their options and rows), Questions 13 (the Profile, whose priorities order K8's rows), Questions 8 (Positioning, whose Differentiation moved here as K14 on 2026-11-08), Questions 15 (the Value Proposition, which reads K8 and will read K10, not built yet), Questions 16 (the Offering, whose Type list K1 shares, and whose Types the Review checks a direct competitor's K1 against), Research 3 (the list L1 and the value crosswalk, 5.2a), Questions 2 (6.6, the design this refines), Research 1 (FUN-47, FUN-50 to FUN-58, the sources of the 2026-11-04 research), `src/framework/engine/answers/AnswerBusinessFoundation.ts` and `src/components/interview/editors/foundation/shared.tsx` (the card today).

**Contents**

- [Box. Offerings](#box-offerings)
- [Box. Market](#box-market)
- [Box. Customer Acquisition](#box-customer-acquisition)
- [Box. Customer Experience](#box-customer-experience)
- [Band. Strengths and Weaknesses](#band-strengths-and-weaknesses)
- [Band. Opportunities and Threats](#band-opportunities-and-threats)
- [Section. Insights](#section-insights)
- [As built: the readings chosen (2026-11-04)](#as-built-the-readings-chosen-2026-11-04)
- [Other ways to answer (proposed, 2026-11-04)](#other-ways-to-answer-proposed-2026-11-04)
- [What changes when an answer above changes](#what-changes-when-an-answer-above-changes)
- [Decided, and still to decide](#decided-and-still-to-decide)
- [Numbers changed on 2026-11-04](#numbers-changed-on-2026-11-04)

**What the card is.** A Competitor belongs to its Segment, as a Profile does. The tile "Competitors" in the Segment's frame lists that Segment's competitors as small tiles, and each opens as a floating card.
- **The small tile:** the number and the name and, under them, the Type ("Direct competitor"). A tile with no Type chosen shows only the number and the name.

The card has these parts, in order:
- **The head:** the number, the name cell and the one x (built).
- **The Type** (built): Direct competitor, Indirect competitor, Substitute, Internal solution, Status quo. Each type has its explanation in the "i" (`BUSINESS_COMPETITOR_TYPES`).
  - Direct: "Sells the same kind of offering to the same customers, for the same need." Indirect: "Sells a different kind of offering that meets the same need for the same customers." (owner, 2026-12-24). Substitute: "A different kind of product or activity that meets the same need, offered by many sellers." (owner's pick, 2026-12-24 17:20 UTC+2; was "Offers an alternative way to satisfy the exact same customer need."): a whole kind of alternative, so K3 and K5 are not asked of it. Porter defines a substitute as another product that meets the same underlying need another way (Harvard Business School, Institute for Strategy & Competitiveness (no date) *The five forces*. Available at: https://www.isc.hbs.edu/strategy/business-strategy/Pages/the-five-forces.aspx (Accessed: 24 December 2026)). Sources: Open University (no date) *Know your competitors*. Available at: https://www.open.edu/openlearncreate/mod/oucontent/view.php?id=146077; Monash Business School (no date) *Marketing Dictionary*, "Direct competition", "Indirect competition". Available at: https://www.monash.edu/business/marketing/marketing-dictionary (both accessed: 24 December 2026).
- **The Type's "i" in this business's terms** (the competitor cards proposal, changes 1 and 4, owner's go 2026-12-31 19:04 UTC+2, built): under each definition, one line from the business's own answers (`competitorTypeLines`, read through `competitorBusinessOf`), a Type with nothing known to say having none:
  - Direct competitor: "Here: other businesses with your activity code, SIC 13921 Manufacture of soft furnishings, selling a physical product or a service to customers in your city or town." The code with its scheme's initials and its title once the country's register has loaded, the Segment's Offerings' Types ("what you sell" with none), the Segment's reach in words.
  - Indirect competitor: "Here: a digital product that meets the same need.", naming the Types none of the Segment's Offerings has, no line where they hold all three or none.
  - Substitute: "Here: a product, an app or an activity that meets the same need as yours, from many sellers."
  - Internal solution: "Here: your customers do it themselves." for people, "Here: your customers' own staff, tools or spreadsheets." for a Segment of businesses (Eisenmann, via Stanford CS147).
  - Status quo, where the Segment rates its market 1 or 2 crowded: "In an open market, this is often your main competitor." (Blank, hosted by UC San Diego, MIT OCW 15.390, lecture 11.)
  - Last, where to count direct competitors, as a reference: the country's official count of businesses by activity code and area (`businessCountSource`): ONS (GB), CSO (IE), Census Bureau County Business Patterns (US), Statistics Canada (CA), ABS (AU), Stats NZ (NZ), none elsewhere.
- **The Types worth a card here** (change 2, built): the Competitors dialog's "i" keeps its first line and, while the Segment lacks them, adds "Worth a card here: …" naming the Types its answers make likely (`competitorTypesWorthACard`, `worthACardLine`): a Direct competitor always ("if there are any" at crowded 1), an Indirect competitor or Substitute always, named together, an Internal solution for a Segment of businesses or one with a service Offering, the Status quo at crowded 1 or 2 or for a Segment of businesses. A card with no Type counts as a direct one. No line once they are all there. Lumen & Loom's London Homemakers reads "Worth a card here: Internal solution."
- **Description** (built): the boxes Offerings, Market, Customer Acquisition and Customer Experience. K1 to K7 are asked inside them (built).
- **SWOT Analysis** (built): the bands Strengths, Weaknesses, Opportunities and Threats. K8 and K9 are asked inside them (built): K8 is one band across Strengths and Weaknesses, K9 one across Opportunities and Threats.
- **Insights** (built; named "Insights & Differentiation" until 2026-11-09): a section of its own after the SWOT. K10 is asked above its text (built); the text stays the App User's own conclusion.
- **Differentiation, once per Segment, after the Competitors** (built 2026-11-08; one section of that name since 2026-11-09): K14, in the Competitors tile's dialog under the Competitors' small tiles (below). K10's ticks start it (the crosswalk below).

Each question is asked inside the band of its box, above the box's text, and the text box stays as the note for what the question cannot say. The type renames the boxes as built (`COMPETITOR_TYPE_QUESTIONS`).

**The purpose.** The App User may be a start-up with no Offering, price or staff yet. So the card judges each competitor on its own facts and against what the Segment's customers want (the Profiles' "What matters most", Questions 13, B1), never against the App User's own Offerings, prices or size. What the App User will do differently is the card's result, written in its Insights and in the Segment's Differentiation (K14).

**Decided (owner).**
- **The Competitor's SWOT is not the Strategy SWOT** (2026-11-04). The Competitor's SWOT describes that competitor: what it does well and badly, and the market changes that could help it (Opportunities) or hurt it (Threats). The Strategy SWOT describes the App User's own organisation. So the competitor's Opportunities and Threats stay on the card as built. (The 2026-11-03 version moved them and wrongly called it the owner's decision; that is withdrawn.)
- **No price question** (2026-11-04): price is not part of the competitor analysis.
- **No job question** (2026-11-04): what job an offering does is an Offering question (L17, Questions 16, O13).
- **No "how sure" question** (owner, 2026-11-04): it asks about the App User's evidence, not the competitor.
- **The questions run in the card's order** (2026-11-04), numbered K1 to K10 with no gaps. Withdrawn questions keep no number. The old numbers are in the table at the end.
- **No "Not sure" option** (2026-11-02): a question the App User cannot answer yet is left unanswered.
- **No "Other" option** unless an answer outside the list can really exist (2026-11-04).
- **The card judges the competitor against the customers, not against the App User** (owner, 2026-11-04). The App User may be a start-up with no Offering, price or staff yet, so no question compares a competitor with the App User's own Offerings, prices, size or channels (The purpose, above). Once a Segment has an Offering, the Review checks a direct competitor's Type against it (K1).
- **The Profiles' needs are not asked here** (2026-11-04): functional needs are answered by the Offerings (Questions 16), emotional and social needs by the Value Proposition (Questions 15).

**The rules of the card** are the Segment's (Questions 12):
- A radio is one choice; ticks are several, with the limit beside the label ("3 max").
- An option says its few words; the example goes in the "i".
- An answer to a question no longer asked, or to an option no longer offered, is removed on the next choice.
- A slash joins similar things and "or" joins different things. Spelling is UK English.

**Controls.** K4 and K6 to K9 use the Rating Scale (K6 with a tick per row, ending in Other), a shared control (`RatingScale` and `RatingScaleGroup` in `src/components/controls/`, Design 4): five radio rounds in a row from 1 to 5, the numbers said once over the rounds and what 1 and 5 mean in the question's "i", after what the options mean and before the reference (2026-11-16), the chosen round pressed again to clear it. K5 is a tick per channel; once a channel that has sub-channels is ticked, a dropdown (`OptionPicker`) of them, one per row, with a "+" to add a row and an × to remove one.

**What the type asks.** The questions are written for a rival business, and three of the five types are not one. The wording follows the type as `COMPETITOR_TYPE_QUESTIONS` does for the text boxes; the stored answer and the options stay the same.

| Question | Direct / Indirect competitor | Substitute | Internal solution | Status quo |
|---|---|---|---|---|
| K1 offer | "What do they offer?" | "What form does this alternative take?" | not asked (nothing is sold) | not asked (no offering) |
| K17 kind | "What kind is it?" (a service: "What do customers have at the end?") | "What kind of alternative is it?" (a service: "What do customers have at the end?") | not asked | not asked |
| K18 which | "Which?" (products only) | "Which?" (products only) | not asked | not asked |
| K2 where | "Where do they sell?" | "Where can customers get this alternative?" | not asked | not asked |
| K3 size | "How big is their organisation?" | not asked (not one organisation) | not asked | not asked |
| K4 growing | "Is their business growing?" | "Is this alternative growing?" | not asked | not asked |
| K5 reach | "How do they reach customers?" | not asked (no marketing to study) | not asked | not asked |
| K6 reviews | "Where are they reviewed, and how are they rated?" | "Where is this alternative reviewed, and how is it rated?" | not asked | not asked |
| K7 journey | "How easy do they make each stage for customers?" | "How easy does this alternative make each stage for customers?" | not asked | not asked |
| K8 strengths / weaknesses | "How do they do on what matters most to your customers?" | "How does this alternative do on what matters most to your customers?" | "How does doing it themselves do on what matters most to your customers?" | "How does doing nothing do on what matters most to your customers?" |
| K9 opportunities / threats | "How could each change affect them?" | "How could each change affect this alternative?" | "How could each change affect customers doing it themselves?" | "How could each change affect customers who do nothing?" |
| K10 do differently | "What could you do differently?" | "What could you do differently?" (options say "this alternative") | "What could you do differently?" | "What could you do differently?" |

This follows the type rules already built for the text boxes: a substitute has no customer acquisition, and the status quo has no offering.

## Box. Offerings

### K19. Which of your Offerings could customers choose it instead of?

*Built 2027-01-01 (owner's pick 19:18 UTC+2, "The app's categories (A)": the plan "Competitor card: questions, options & limits per type", https://claude.ai/artifact/FiLk4fVATbncWTDLTfkvKq, P1 to P4).*

- **Where:** the first question of the Offerings part, before K1.
- **Asked when:** the type is Direct competitor, Indirect competitor or Substitute, and the Segment has at least one named Offering.
- **Wording by type:** "Which of your Offerings could customers choose it instead of?" Substitute: "Which of your Offerings could customers choose this alternative instead of?"
- **Control:** a dropdown of the Segment's Offerings by name (`OptionPicker`). One Offering is a record, chosen for you (Design 2, "One option is a record, not a dropdown"). Limit: one.
- **What it sets (the one tailoring rule, Questions 2, 3.1, certain links from the types' definitions):**
  - **Direct competitor (P2):** it sells the same kind of offering, so K1, K17 and K18 are that Offering's Type, kind (O31, or O34 for a service) and which (O32) (`competitorWithOffering`). K17 and K18 are not asked, and K1 stands as one record, "Physical product, Home & living, Soft furnishings & bedding", its "i" "Taken from the Offering chosen above, since a direct competitor sells the same kind."
  - **Indirect competitor and Substitute (P3):** they sell "a product that is in a different category altogether" (Monash Business School, *Marketing Dictionary*, "Indirect competition", opened 1 January 2027). In the Offering's own Type, its own kind at the finest level is not offered: its which (K18) for a product, its kind (K17) for a service (`competitorOwnKind`). A saved answer stays shown.
- **The "i" says:**
  - The one of your Offerings that customers could buy from them instead.
  - A direct competitor sells the same kind, so what they offer is taken from this Offering.
  - An indirect competitor or a substitute sells another kind, so this Offering's own kind is left out below.
- **Saved as:** `k19` [an Offering's id]. An id whose Offering has gone is removed when the card settles.
- **Read by:** the price line beside each Offering on Financials (`offeringCompetitors`, Questions 20, 12): a competitor that names an Offering is counted with that Offering alone. The Business Plan's competitor table reads the offer it sets.

### K1. What do they offer?

- **Control:** one choice (a radio), inside the Offerings band, above the Offerings text box, which is kept as the note.
- **Asked when:** the type is Direct competitor, Indirect competitor or Substitute. For a direct competitor with its Offering (K19), it is a record taken from that Offering.
- **Wording by type:** Direct competitor, Indirect competitor: "What do they offer?" Substitute: "What form does this alternative take?"
- **Options:** the Offering's Type list (`BUSINESS_OFFERING_CATEGORIES`, Questions 16), without Other:
  - Physical product
  - Digital product
  - Service
  - (Product and Hybrid until 2026-12-18: a saved Product reads Physical product, a saved Hybrid is cleared.)
- **Order (owner, 2026-12-31 20:39 UTC+2):** for a direct competitor, the Types of the Segment's Offerings come first (`competitorOfferOrder`): a direct competitor sells the same kind of offering. Another type keeps the list's order. An order only.
- **The "i" says:**
  - For a product and a service sold together, choose the main one.
  - For a direct competitor, the kinds offered follow your Offerings' own kinds.
- **Read by (built (owner, 2026-11-17; the open decisions and gaps, Group 4c)):** the Business Plan's competitor table, its "What they offer" row (see K10), with K17 and K18 after it; K17's and K18's lists, which a change of K1 clears where they no longer fit; the price matching (K16): a direct competitor of another Type is not matched with an Offering, while an indirect competitor or a substitute is matched by its needs whatever its Type (2026-12-24, below). K1 filters nothing in K8: a product can be personalised too (bespoke work), so no value of L1 clearly fails for a kind of Offering, and a filter would hide a real answer (decided 2026-11-17).
- **Connections:**
  - *Comes from:* nothing.
  - *Read by (built 2026-12-31, the competitor cards proposal, change 3):* the Review. A direct competitor whose K1 is a Type none of the Segment's Offerings has is one second look, its link opening the card: "Independent handweavers sells a digital product, and your Offerings for London Homemakers are a physical product and a service. Is it an indirect competitor?" ("your Offering … is" for one Offering, "are all services" where every Offering is one Type.) It only asks: the Type stays as chosen.

### K17. What kind is it? and K18. Which?

*Built 2026-12-24 (owner, 20:23 UTC+2, "Ok to both": the plan "Competitor card: what they offer, described as your Offerings are", https://claude.ai/artifact/ANdkJFkPcn4HbLRcLFtNGp).*

- **Where:** the Offerings part, after K1 and before K15; asked of direct and indirect competitors and substitutes once K1 is answered; K18 once K17 is answered, for a product only. A direct competitor with its Offering (K19) is not asked them: they are taken from that Offering. An indirect competitor or a substitute is not offered that Offering's own kind (K19, P3).
- **Control:** one choice (a radio) each; optional: unanswered, the matching works as before.
- **Wording:** K17 "What kind is it?" (a substitute: "What kind of alternative is it?"); for a service "What do customers have at the end?" ("customers", since "they" on this card is the competitor, P10). K18 "Which?".
- **Options:** the Offering's own lists (Questions 16, `OfferingKinds.ts`), so a competitor and an Offering compare by the same ids: a physical product O31's kinds and O32's which; a digital product O31's (Something to read, watch or listen to; Files they use in their own work; Software or an app) and O32's which; a service O34's ends (Work made for them, A task done for them, Advice or a plan, A skill they learn, An experience or treatment). Every option is offered. The kind and which the Segment's Offerings of that Type chose come first, for a direct or indirect competitor and a substitute alike: each meets the same need of the same customers (owner, 2026-12-31 20:39 UTC+2, "the offer, kind and which cannot be tailored?"). For a direct competitor, the kinds your activity code and Segment put first on an Offering of that Type follow (`competitorKindOrder`): it sells what you sell. An order only (the card's rule: hide only what an answer makes impossible).
- **The "i":** K17 "The same kinds as an Offering's. For a service, what their customers have once it is done.", "The kinds offered follow your Offerings' own kind.", "For a direct competitor, the kinds your activity code names follow." and "The price beside each of your Offerings on Financials counts a direct competitor of the same kind with it." K18 "The closest one. The choices offered follow your Offerings' own choice. The details go in the note."
- **Saved as:** `k17` [a kind's id], `k18` [a which id]; an id that no longer fits K1 (or K17) is removed when the card settles (`competitorSettle`).
- **Read by:**
  - the price matching (`offeringCompetitors`, Questions 20, 12): a direct competitor whose K17 is the Offering's O31 (or O34) is closer to it, and closer still with K18 the Offering's O32, before the needs it shares and the strengths it is rated on;
  - K15's Per order (below);
  - K5's Marketplace groups: a skill puts classes then courses first; an experience classes then services; a task, work or advice services; a course (Something to read, A course or lessons) courses; software downloads; before K1's own groups;
  - the Business Plan's competitor table and the export, in the "What they offer" row: "Service, a skill they learn"; "Physical product, Home & living, Soft furnishings & bedding" (`competitorOfferText`).

## Box. Market

**The box's prompt (its "i"):** "Where do they sell, how big are they, and are they growing?", what K2 to K4 ask (owner, 2026-11-08, S10; it said "Which areas and industries do they serve?", which promised industries no question asks).

**One term per subject (owner, 2026-11-08, P10):** on the Competitor card "they" is the competitor only; the App User's customers are "your customers" (K8: "How do they do on what matters most to your customers?", the same phrase as B1 and O4 for the one list L1).

### K2. Where do they sell?

- **Control:** one choice (a radio), inside the Market band, above the Market text box, which is kept as the note.
- **Asked when:** the type is Direct competitor, Indirect competitor or Substitute.
- **Wording by type:** Direct competitor, Indirect competitor: "Where do they sell?" Substitute: "Where can customers get this alternative?"
- **Options:** the Segment's "Where are your customers?" (Questions 12, Box 2, question 1; `reach`):
  - In my city / town
  - In my state / region
  - Across my country
  - In several countries
  - Anywhere online
- **Order** (the one tailoring rule, Questions 2, 3.1; owner, 2026-12-31 22:52 UTC+2): the Segment's own answer to Where are your customers? (Box 2, 1) comes first, as every type that asks K2 serves the same customers (`competitorReachOrder`). An order only.
- **The "i" says:**
  - The widest area they sell in. Write the places by name in the note. (It said "Write the industries they serve" until 2026-11-08: the card asks no industry.)
  - The areas offered follow your Segment's area.
- **Read by (built (owner, 2026-11-17, the open decisions and gaps, Group 4c)):** K5's order (change 5, built 2026-12-31, below), K10's opening "Serve the customers beyond their reach", where the Segment's own reach (Box 2, 1) is wider than K2's (city, region, country, several countries, anywhere online, in that order), the Business Plan's competitor table. (The brief's wording "Serve customers they don't reach" is written affirmatively here.)
- **Connections:**
  - *Comes from:* the Segment's list of options, in its fixed order.
  - *Read by (not built yet):* the Review (a competitor selling wider than your Segment reaches).

### K3. How big is their organisation?

- **Control:** one choice (a radio), inside the Market band, after K2.
- **Asked when:** the type is Direct competitor or Indirect competitor. **Held back while Planning (owner, 2026-11-08, P5):** not asked while the business stage is Planning (the stage from the Opening Date; no date is Planning), asked from Launching; a saved answer is kept, not removed (the settling keeps an answer held back only by the stage), and the documents still print it.
- **Wording by type:** the same for both types.
- **Options:** the Segment's "How big are your customers' organisations?" (Questions 12, Box 3, question 2; `size`):
  - Micro, 1–9 employees
  - Small, 10–49 employees
  - Medium-sized, 50–249 employees
  - Large, 250+ employees
- **The "i" says:**
  - The EU's sizes, as on your Segment. A sole trader is Micro.
- **Connections:**
  - *Comes from:* nothing.
  - *Read by (not built yet):* the Review.

### K4. Is their business growing?

- **Control:** a rating, 1 to 5 (`RatingScale`), inside the Market band, after K3: 1 = Declining, 5 = Growing, said in its "i" (the degree rule, owner 2026-11-04).
- **Asked when:** the type is Direct competitor, Indirect competitor or Substitute.
- **Wording by type:** Direct competitor, Indirect competitor: "Is their business growing?" Substitute: "Is this alternative growing?"
- **The "i" says:**
  - From what you can see: more branches, staff, products or reviews, or fewer.
  - 1 = Declining, 5 = Growing.
- **Connections:**
  - *Comes from:* nothing. The U.S. Small Business Administration's competitive analysis asks whether a competitor's business is "growing, steady, or declining" [FUN-50].
  - *Read by (not built yet):* the Review.

## Box. Customer Acquisition

### K5. How do they reach customers?

- **Control:** a tick per channel, as many as apply, inside the Customer Acquisition band; once a channel that has sub-channels is ticked, a dropdown (`OptionPicker`) of them beside it, one sub-channel per row, a "+" adding a row under it and an × removing an added row; a sub-channel chosen in one row is not offered in another (owner, 2026-11-04: "defining the specific subchannels of the competitors, and compare them with the customers"). No rating (owner, 2026-11-04: the channels do not need the five rounds). The Customer Acquisition text box is kept as the note.
- **Asked when:** the type is Direct competitor or Indirect competitor.
- **Wording by type:** the same for both types.
- **Options:** the channel categories of Customer Engagement that reach customers, in their order, and the sub-channels of four of them:
  - Social media: the Profile's own list (Questions 13, C2): Instagram, Facebook, LinkedIn, YouTube, TikTok, Pinterest, X (Twitter)
  - Community: the Profile's own list (C3): Facebook Group, Discord, Reddit, Slack, Meetup
  - Website
  - Marketplace: the Segment's own list, "Which marketplaces do your customers shop on?" (Questions 12, 7a), with its filters, the app stores included (owner, 2026-12-22 22:43 UTC+2); a saved tick no longer offered stays shown; a saved Not On The High Street moves to the Segment's id (no Profile question to compare with; recorded only)
  - In person: the Profile's own list (C4): Market / Pop-up, Trade Fair / Exhibition, Workshop / Class, Event / Talk
  - Email
  - Online / live
  - Retail & Wholesale
  - Referral & Affiliates
- **The "i" says:**
  - Tick each channel they use to find customers, then which ones. The lists are your Profiles', so the openings below show the channels they leave free.
  - Write their account and shop names in the note. The list holds the channels that reach new customers.
  - The channels offered follow the area chosen above.
- **Kept as:** the channels under `k5`; the sub-channels under `k5-sub`, each "channel:sub" (`social-media:instagram`), kept while their channel is ticked. A channel's rating saved before 2026-11-04 (`k5-rating`) is dropped on the next answer and read by nothing.
- **Follows the Profiles and K1 (the Competitor card plan, 1 and 3; owner's go 2026-12-24 13:37 UTC+2; built):** social media, communities and events list those the Segment's Profiles tick (C2 to C4) first, the most ticked first (`competitorSubchannelOrder`); a physical product is offered no app store among its marketplaces, a chosen one kept (`competitorMarketplaces`).
- **Follows where they sell (K2, the competitor cards proposal, change 5, owner's go 2026-12-31 19:04 UTC+2, built):** inside each of the two groups below, "In my city / town" puts In Person and Print & Mail first, "Anywhere online" Social Media, Community, Website, Marketplace and Referral & Affiliates, as the Segment's "How do customers discover you?" leads for the same two reaches (Questions 12). Any other area orders nothing. An order only: nothing is hidden and no tick changes (`competitorChannelOptions`, `K5_LEAD_BY_REACH`).
- **Not yet:** the sub-channels in the order of the App User's industry and country, as K6's platforms are: no source by industry was found for social media, communities or events; they stay in the Profile's order.
- **The other lists follow what they offer and your customers (the Competitor drop-downs plan; owner's go 2026-12-24 17:18 UTC+2; built):** K1 is their main offer and K5 covers their whole business, so these only order a list and never hide an option (`competitorSubchannelOrder`, `channelLeads`). The Segment's answers read are the customers' own, never the founder's (The purpose): "How do you keep in touch after the sale?" orders nothing, so Email stays in its order.
  - *Website:* Online Store first for a product (Landing Page next for a digital one), Booking / Registration Page first for a service.
  - *Retail & Wholesale:* as an Offering's "Which shops sell it?" orders them (Questions 16, O40): a digital product's Reseller first; for a Segment of businesses Wholesale Account and Distributor; a physical product's Retail Stockist and Concession; a service's Concession and Reseller.
  - *Samples & Trials:* the ways to try it first that fit each kind of Offering: Free Sample for a physical product (and Demo for a Segment of businesses), Free Trial and Demo for a digital product, Taster Session / Free Class and Demo for a service.
  - *Advertising:* the Segment's "Where do they see adverts?" first (Journals / trade magazines read as Newspaper / Magazine).
  - *Print & Mail:* "Where do your customers discover new products?" Flyers or posters, then Letters or catalogues in the post; a Profile comparing by a catalogue or brochure (D1).
  - *Referral & Affiliates:* the same question's Creators, Affiliate sites, Partner businesses and Friends, family & colleagues; "They tell friends and family" and buying on a recommendation; a Profile comparing by word of mouth (D1).
  - *Phone & Messaging:* Phone Call first where a Profile compares options by a phone call (D1).
  - *Marketplace:* the groups that sell their main offer first (products for a physical product; downloads and online courses for a digital one; classes and hired services for a service; `marketplacesFor`, `offer`). For an **indirect competitor**, who sells another kind of offering to the same customers, the list follows only the customers (country, people or business, where they are, their age), not the founder's activity codes or purposes (`competitorMarketplaceList`), so a digital indirect competitor is offered the download marketplaces. The app stores stay hidden for a physical product (owner, 2026-12-24 17:12 UTC+2: an app store never sells the product itself).
  - *Online / live and Email* keep their own order: no customer answer names a meeting tool, and Email's only reader would be the founder's own answer.
- **Options (owner, 2026-11-17):** Advertising, Print & mail and Samples & trials join the list; the channel groups the customers' own answers use come first, headed "Your customers' channels", then the rest, headed "Others" (`competitorChannelOptions`). "Your customers' channels" holds only the channels the answers make, as the Segment's Channels & Journey cards hold them; a faded suggestion (offered, never made) stays under Others (owner, 2026-12-24, "At competitor's - yours does not match"; heading kept, his pick; until then built from every suggestion).
- **Connections:**
  - *Comes from:* the channel categories of Customer Engagement by id (`BUSINESS_CHANNEL_CATEGORIES`); the sub-channel lists from the Profile's C2, C3 and C4 (Questions 13).
  - *Read by (built, 2026-11-04):* K10: once K5 is answered, each social medium, community or kind of event a Profile of the Segment ticks (C2 to C4) that this competitor's sub-channels do not hold is an opening: "Reach customers on TikTok", "Reach customers in Facebook groups", "Meet customers at workshops and classes". It compares with the customers, never with the App User's own channels (The purpose).
  - *Read by (later, once Customer Engagement's channels are set):* the Review (Questions 2, 11.5, rule 21); the order of the Discover channels on Customer Engagement. Map: [what each later page reads](../03-specifications/03-business-system/README.md#what-each-later-page-reads-from-section-1-owner-2026-11-08).
- **Every channel opens its subchannels** (owner, 2026-11-18 02:31: "Online/live does not give an option drop-down list"): Website, Email, Online / live, Retail & Wholesale, Referral & Affiliates, Advertising, Print & mail and Samples & trials list Customer Engagement's subchannels of their category, by the same names (Online / live: Zoom, Google Meet, Microsoft Teams, Live Stream); Social media, Community and In person keep the Profile's lists (C2 to C4), which K10 compares; Marketplace its own.

## Box. Customer Experience

- **The box's "i" adds (built):** how to find out: "Read their reviews, buy from them or ask for a quote yourself, and ask people who use them." Business Tasmania suggests becoming a customer yourself to see the experience [FUN-58].

### K6. Where are they reviewed, and how are they rated?

- **Control:** a rating group with a tick per row (`RatingScaleGroup`, `selectable`), inside the Customer Experience band, above the Customer Experience text box, which is kept as the note for what customers say. Each platform is a tick; once ticked, it gets a rating from 1 (poor) to 5 (excellent), its stars, rounded to the nearest whole star. Unticking a platform clears its rating. No platform ticked means no reviews yet.
- **Asked when:** the type is Direct competitor, Indirect competitor or Substitute.
- **Wording by type:** Direct competitor, Indirect competitor: "Where are they reviewed, and how are they rated?" Substitute: "Where is this alternative reviewed, and how is it rated?"
- **Rows:** the review platforms, list L18 (Research 3, 5.2b), in this order: Google and Facebook first; then the platforms of the App User's industry (the first activity's industry, `organisation.activities[0]`, through the crosswalk L7, Research 3, 5.3; Hospitality split by the activity code, owner, 2026-11-09: food and drink, division 56, puts OpenTable, Food delivery app and Tripadvisor first, accommodation, division 55, Booking.com, Airbnb and Tripadvisor, Research 3, 5.2b); then those of the App User's country (`organisation.country`); the list ends in Other (below). A platform ticked earlier stays shown.
- **The "i" says:**
  - Tick each place they are reviewed and give their average there, to the nearest star. Most people only use a business with 4 stars or more.
  - For another place, tick Other and write it. Google is where most people read reviews of local businesses (71% in 2026).
  - The places offered follow your industry, your country and what they offer.
  - Then the examples behind the catch-all platforms (`REVIEW_PLATFORM_EXAMPLES`): "Marketplace: where they sell, such as Etsy, Amazon or eBay." "App store: Apple's App Store or Google Play." "Trade directory: Checkatrade or TrustATrader in the UK, Angi or HomeAdvisor in the US, HomeStars in Canada." "Food delivery app: Just Eat or Deliveroo in the UK, Grubhub in the US, SkipTheDishes in Canada, Menulog in Australia."
  - 1 = Poor, 5 = Excellent.
- **Connections:**
  - *Comes from:* the Organisation's country and first activity (Legal Entity, `AnswerLegal.ts`), which order the rows. The order by industry and country rests on directory and vendor lists [FUN-64, FUN-65], not on a survey of how many people use each site; the use of Google and Apple Maps and the 4-star threshold rest on BrightLocal's survey of US consumers [FUN-62], Trustpilot in the UK on Littlechild [FUN-63]. The SBA asks what customers and prospects say about competitors [FUN-50].
  - *Read by (built):* K10 ("Win over their unhappy customers", for a platform rated below 4).
  - *Read by (built, I13, 2026-12-19):* the Online Reviews › Review Sites card on Customer Engagement lists, after Google, each site ticked here on any of the Segment's Competitors that fits the founder's Offerings and channels, then the names written under Other (`reviewSitesOf`, Questions 17, "The channels plan, Part A").
  - *Read by (not built yet):* the Review.
- **Follows K1 and the Segment (the Competitor card plan, 1 and 2; owner's go 2026-12-24 13:37 UTC+2; built):** where the Segment buys on a marketplace (Questions 12, Where do your customers buy?), Marketplace is the first row. What they offer rules out a platform: a physical product hides App store (an app store reviews apps only); a digital product hides Food delivery app, OpenTable, Booking.com and Airbnb. A platform ticked or started stays shown (`competitorReviewRows`).
- **Starts from K5** (built; owner, 2026-11-18 00:46, the review's second batch, 2.15): a Marketplace channel ticks the Marketplace row, an Apple App Store or Google Play subchannel the App store row, a Facebook subchannel the Facebook row, ticked but never rated, while K6 was never answered (`competitorReviewStarts`). Only rated rows are printed, so a start prints nothing.
- **Its starts unticked to none stay none** (owner, 2026-11-18: a start follows its source until edited, and unticking every tick is an edit): the empty K6 is kept by the settle step.

### K15. What do they charge for a similar offer?

*Built (owner, 2026-11-18 03:08 UTC+2: "Build K15 and P7 now"), as Questions 20, 12.2 proposed.*

- **Where:** the Offerings part, under K1; asked of direct and indirect competitors and substitutes (a substitute: "What does this alternative cost?").
- **Control:** From and To (`NumberCell`, the organisation's currency in the label), then **Per** under them (owner, 2026-12-15 08:33 UTC+2, superseding round 3's "no per line": Lumen's mills read £1,500 to £6,000, a whole order, beside a £68 piece): the units an Offering's price is per (`REVENUE_UNITS`, User and Order among them; `competitorPriceUnits`); for "Other", **Unit Name** (typed, as the stream card's); for a unit paid again and again (Client, User; an earlier Subscription or Licence reads as Client, 2026-12-16, U2 of the merged time & cost plan), **How Often**: Once, A month, A year (the price proposal's P1 and P3, owner's pick 2026-12-15 09:32 UTC+2). No "Not known yet" tick (owner, 2026-12-09, round 3: an empty range says it is not known).
- **The "i":** the price range customers see today, From and To in your currency, with VAT as customers pay it (for a Segment of businesses, the trade price they pay: P6, a trade Offering's range is read from its own Segment's competitors, so no retail range is halved), what one price is for and how often, to help place your own price; then "The units offered follow the kind of offer chosen above." (the one tailoring rule, Questions 2, 3.1, owner 2027-01-01); Based on: MIT OpenCourseWare 15.818 *Pricing*; Penn State Extension, *Choosing a pricing method* (last).
- **Per follows K1 (the Competitor card plan, 4; owner's go 2026-12-24 13:37 UTC+2; built):** the units that fit what they offer come first, every unit kept: a physical product Product, Order, then its measures in the country's units as an Offering's "What is one sale?" (O25): Kilogram, Metre, Square Metre, Litre, or in the US Pound, Yard, Square Foot, Gallon first; a service Hour, Session, Client, Participant (a class), Project, Day, Word, Page, Image (translation, writing, photography); a digital product User, Product, Client (a subscription per account) (`competitorPriceUnits`; owner, 2026-12-24 17:58 UTC+2, "Review, test it and fix it"). An order only: a service can be per square metre (painting, cleaning), a product per hour (hire). K17 puts its own units before these (2026-12-24, the plan above): a skill Participant, Session, Hour; an experience Session, Participant; a task Hour, Day, Project; work Project, Word, Page, Image; advice Hour, Session, Project; something to read and files Product, User; software User, Client; yarn, fabric & thread (K18) Metre, Kilogram, then Product (in the US Yard, Pound).
- **The US units in the US only (owner, 2026-12-24 20:23 UTC+2, "Ok to both"):** Pound, Yard, Square Foot and Gallon are offered only where the organisation's country is the US, as an Offering's amount (O25), so a range compares like for like with your price; a unit already saved stays shown. Page and Image stay (no qualifying source; an assumption kept by the owner).
- **Saved as:** `k15` [From, To, Per, How Often (`once`, `month`, `year`), Unit Name] as typed, the empty ones at the end left off (an old `k15-unknown` is dropped when the card settles).
- **Read by:** the Business Plan's competitor table ("What they charge", "£40 to £120 per product"); the export, a "What they charge" line under each competitor's description; the price's "i" on Revenue & Pricing (P7: "Your competitors charge about £40 to £300 for a similar offer", the lowest From to the highest To across the Segment's competitors), like for like (P2 and P5, `competitorsPriceRange`): a range per another unit than the stream's Per, or another Unit Name, is left out and named in the "i" with why; a range a month or a year is turned into the stream's period (a year divided by 12, a quarter 3 months); a range paid again and again beside a price paid once, or the other way, is left out; where the plan's prices are without VAT and the Segment is of people, the country's standard rate (the register's `consumption-tax-rate`) is taken off the competitors' prices, the "i" says so. A range typed before Per was asked still counts. Never compared with the founder's own price (the start-up rule).

### K16. Which of the Profile's needs do they meet?

*Built 2026-11-21 (owner, 2026-11-20 23:44 UTC+2: "I think they should be compared according the profile's needs and answers"; Questions 20, section 15.3).*

- **Where:** the Offerings part, after K15; asked of every competitor whose K15 is asked (direct and indirect competitors, substitutes).
- **Control:** ticks (`BusinessTicks`) of the functional needs the Segment's Profiles name, each once, the same items an Offering ticks under Functional Needs Addressed; no limit. With no need named yet: "Add Functional Needs to a Customer Profile first, then choose them here."
- **Wording by type:** Direct competitor, Indirect competitor: "Which of the Profile's needs do they meet?" Substitute: "Which of the Profile's needs does this alternative meet?"
- **The line beside the price** (Financials, each Revenue Stream): "Competitors meeting the same needs charge about £60 to £220 for a similar offer.", its "i" naming the competitors counted; while none ticks K16, "Your competitors charge about …", its "i" saying how to narrow it. No line where no competitor counted has a price. Said once (owner, 2026-12-15, "Already existing information should not be repeated"): the line stands under the price only while the stream has no price; with one, the range is the "Market" line of This Offering's Economics' Price, the competitors named in its "i".
- **The "i":** the customer needs this competitor meets, from your Profiles; the price range beside each of your Offerings then counts only the competitors that meet the needs it meets (Questions 20, 15.3). Based on: Osterwalder et al. (2014), *Value Proposition Design*; Christensen et al. (2016), *Know your customers' jobs to be done* (last).
- **Saved as:** `k16` [the need items' ids, as an Offering saves them].
- **Read by:** K10's openings for the needs they leave (change 6, above, built 2026-12-31), the market price range beside each Revenue Stream's price (Questions 20, 15.3): the lowest From to the highest To (K15) of the competitors whose K16 meets at least one need the Offering ticks, while none ticks K16, every competitor of the Segment.

### K7. How easy do they make each stage for customers?

- **Control:** a rating group (`RatingScaleGroup`): one row for each of the app's Journey Stages, rated 1 (hard) to 5 (easy). A row left unrated is unanswered. No loyalty ticks (owner, 2026-11-04: they repeat K5's channels, Email and Community among them).
- **Asked when:** the type is Direct competitor, Indirect competitor or Substitute.
- **Wording by type:** Direct competitor, Indirect competitor: "How easy do they make each stage for customers?" Substitute: "How easy does this alternative make each stage for customers?"
- **Rows:** the app's Journey Stages (`BUSINESS_JOURNEY_STAGES`, Customer Engagement, Customer Engagement), in their order:
  - Discover
  - Evaluation
  - Purchase
  - Delivery
  - Support & Follow Up
- **The "i" says:**
  - Where their customers are let down along the way, and where it goes smoothly. The values below say what falls short; this says where.
  - To find out, look at their website and social media, sign up to their newsletter or buy from them once.
  - 1 = Hard, 5 = Easy.
- **Connections:**
  - *Comes from:* the owner's decisions (2026-11-04): the loyalty question overlapped the journey's last stage, then its ticks repeated K5's channels, so they went. Lemon and Verhoef describe the customer's journey in three stages, before, during and after the purchase, the "loyalty loop" after it [FUN-59]; Customer Engagement's five Journey Stages divide the same journey. Invest Northern Ireland lists a competitor's "customer loyalty devices" [FUN-51]; how many customers come back cannot be seen from outside, what a competitor does to bring them back can.
  - *Read by (built):* K10 ("Make buying easier" and the like, for a stage rated 1 or 2).
  - *Read by (not built yet):* Customer Engagement's Journey Stages, where the App User plans each stage. Map: [what each later page reads](../03-specifications/03-business-system/README.md#what-each-later-page-reads-from-section-1-owner-2026-11-08).

For Internal solution and Status quo the box stays text only: it asks about the effort or the current behaviour, which K8 already rates.

**Other (K6; owner 2026-11-04, in place of "Show all").** The platforms end with an Other tick; K8's values are the fixed list L1, as the Profiles use, with no Other (owner, 2026-11-04: no input was asked for there; a value written there before is dropped when the answers are read). Ticked, it opens the Foundation's Other under it (owner, 2026-11-16 17:21): the numbered list in the field look, one name a row, Enter opens the next row, no placeholder text in any cell; each named row has its 1 to 5 rounds on the same row, in the group's rounds column, rated as the listed rows are. A rating moves with its row; a row emptied or removed loses its rating. A name that means a listed item (its words in any case, or a known other name: Etsy or Amazon for Marketplace, Checkatrade for Trade directory) becomes that item once the row is finished (another row opened, or the list left), its rating kept. Unticking Other takes its rows and their ratings away. The names are kept as "<id>-other", each rated as "other-<n>".

## Band. Strengths and Weaknesses

### K8. How do they do on what matters most to your customers?

- **Control:** a rating group (`RatingScaleGroup`): one row per value, rated 1 (weak) to 5 (strong); one band across Strengths and Weaknesses, with one Notes under it (owner, 2026-11-05), what no rating says, kept under `strengths`. A row left unrated is unanswered (no "Not sure").
- **Asked when:** always.
- **Wording by type:**
  - Direct competitor, Indirect competitor: "How do they do on what matters most to your customers?"
  - Substitute: "How does this alternative do on what matters most to your customers?"
  - Internal solution: "How does doing it themselves do on what matters most to your customers?"
  - Status quo: "How does doing nothing do on what matters most to your customers?" For example, Affordability can be a 5, because doing nothing is free. (doc only)
- **Rows:** every value of L1 (owner, 2026-11-04: "place all the options, but in a hierarchy order depending on the profiles what matters most. Also, highlight the options according to the profile"): ordered by the highest B1 rating among the Segment's Profiles (Essential first), then by how many Profiles tick it, then L1's order (`competitorValueRows`). Each row a Profile ticks carries a band of one colour whose step is only the number of Profiles that chose it, not their ratings (owner, 2026-11-04): 1 Profile the lightest, then 2, 3, and 4 or more the darkest (`bandTone`, `valueProfiles`; the tokens `--tint-importance-1` to `-4`, Design 4). With one Profile in the Segment every chosen row has the same light band; an unchosen row has none. No Other. The list L1:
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
  - Rate each from what their customers say and what you have seen.
  - The values offered follow your Profiles' ratings, the most important first.
  - Once a row has a band: "The darker the band, the more of your Profiles chose it."
  - 1 = Weak, 5 = Strong.
- **Connections:**
  - *Words:* where the Segment's buyer is Proxy or Dual-Intent, "How do they do on what matters most to your buyers?": B1 is the buyer's (2026-11-09).
  - *Comes from:* the Profiles' B1 (Questions 13), its ticks (the rows) and its ratings (their order; K10's weights). The owner's decision (2026-11-04): Strengths and Weaknesses used the same options, so one rating replaces the two tick lists and a value rated 2 to 4 also counts in the App User's decisions. The Competitive Profile Matrix rates each success factor from major weakness to major strength [FUN-57]; Kotler's customer value analysis rates competing offers on the attributes customers rank as most important [FUN-55]; a five-point rating as Likert's [FUN-61]. The Profiles' B1 sets the order of the rows; no row starts rated.
  - *Read by (built):* K10's options.
  - *Read by (built, 2026-11-07):* the Value Proposition draft's "and it stands out for": a value a Profile rates Essential that every Competitor of the Segment rates 1 or 2 here (`clearOpenings`; Questions 15, 1).
  - *Read by (not built yet):* ratings of 4 and 5 are listed as the competitor's strengths, and 1 and 2 as its weaknesses (the SWOT, the documents and the exports); 3 is neither. Later, once an Offering exists, the Review (a value customers want that this competitor is rated 1 or 2 on and none of your Offerings delivers).

## Band. Opportunities and Threats

### K9. How could each change affect them?

- **Control:** a rating group (`RatingScaleGroup`): one row per change, rated 1 (threat) to 5 (opportunity); one band across Opportunities and Threats, with one Notes under it (owner, 2026-11-05), what no change says, kept under `opportunities`. A row left unrated is unanswered.
- **Asked when:** always.
- **Wording by type:**
  - Direct competitor, Indirect competitor: "How could each change affect them?"
  - Substitute: "How could each change affect this alternative?"
  - Internal solution: "How could each change affect customers doing it themselves?"
  - Status quo: "How could each change affect customers who do nothing?"
- **Rows:** the Segment's "What is changing most for your customers?" (Questions 12, Box 5, question 3; `trends`). The changes the Segment ticked come first. No band (owner, 2026-11-04: no Segment or Profile answer chooses a change directly; the links tried that evening were withdrawn):
  - Technology
  - Rules & law
  - The economy
  - Society & lifestyle
  - Supply & delivery
  - Environment & climate (added 2026-11-08 with the Segment's option)
- **The "i" says:**
  - How each change could help or hurt them. The changes and their examples are your Segment's.
  - The changes your Segment ticked come first.
  - 1 = Threat, 5 = Opportunity.
- **Connections:**
  - *Comes from:* the owner's decision (2026-11-04): one rating replaces the two tick lists of changes that help and changes that hurt. The Segment's ticks set the order of the rows; no row starts rated. SWOT's external factors, favourable or unfavourable [FUN-53].
  - *Read by (built):* K10's options.
  - *Read by (not built yet):* ratings of 1 and 2 are listed as the competitor's threats, and 4 and 5 as its opportunities (the SWOT, the documents and the exports); 3 is neither. The Review.

## Section. Insights

Named "Insights & Differentiation" until 2026-11-09 (Option A): the card's section is "Insights" (K10 and the text, as the Business Plan's table calls it), and the Differentiation is the Segment's own section, K14, once under its Competitors. The export's heading is "Insights" too.

A section of its own after the SWOT, as built: a title band that folds, as the Description and the SWOT do (owner, 2026-11-04), an "i" and one text, which stays the App User's own conclusion. K10 is asked above the text, answered from this card's earlier choices (built).
- **The question (built):** it follows the type (`COMPETITOR_TYPE_QUESTIONS` in `shared.tsx`). Direct and Indirect competitors use `SUBSECTIONS.competitors.insights`: "What can you learn from competitors to make your offering more distinctive?" Substitute: "What could make customers switch from this alternative to your offering?" Internal solution: "What have you learned from customers solving this themselves, and how could your organisation make it easier, better, faster, or more valuable?" Status quo: "What could trigger customers to change?"
- **Retired on the card (owner, 2026-11-10: "On the Competitors card, Insights section, replace the free text to a Note field. It does not need Add to text option"):** the Insights are a Notes field (the shared OptionalNote, its tick and its box, saved under `insights` as before); the link "Add to text" and its draft are no longer shown on the card. *Earlier:* **The draft:** "Customers want [a B1 value], and [name] falls short there." One line for each value the Segment's Profiles ticked in B1 that K8 rates 1 or 2, listing every competitor of the Segment that falls short on the same value. Each opening ticked in K10 adds "You could [opening]." It is added at the end of the text, by the link "Add to text" under K10, and never overwrites it; only the lines not already in the text are added, and the link is not shown when none is left (owner, 2026-11-04). The App User then writes what they will do differently.
- **Connections:** *Comes from:* K8, K10 and the Profiles' B1 (Questions 13), not the Offerings.

### K10. What could you do differently?

- **Control:** ticks, up to 3 (*why* (Plan A of the "max" limits, owner's go 2026-12-25 00:45 UTC+2): three to act on, from the six best openings shown; online shoppers chose less often once more than two options were shown (Fried, 2024) [FUN-81]), in the Insights section's first band (untinted), above its text box, which is kept as the note in the next band.
- **Asked when:** at least one of its options exists. With no options, only the text shows.
- **Wording by type:** the same for every type; the options follow the type (below).
- **Options:** built by the app from this card's answers, each by its rule, and shown only once its source question is answered:
  - From K8's ratings, the whole scale. Each rated value has an opening score, (5 − rating) × weight, where the weight is the Profiles' highest rating of the value in "What matters most" (Questions 13, B1; B1 is rated, Questions 13, section 11, built 2026-11-04), 1 to 5; 2 where a Profile of the Segment ticks the value but has not rated it, and 1 where no Profile ticks it. The options come in score order; ties are broken by how many of the Segment's competitors rated the value low.
    - Rating 1 or 2: what to offer, in the value's own words: "Offer lower prices", "Be faster", "Make it more convenient", "Offer better quality", "Earn a better reputation", "Offer more expertise", "Offer a tailored service", "Offer better support", "Make it safer", "Show shared values" (with the values' one-word names, owner 2026-11-06).
    - Rating 3: "Be known for [value]" (they are average, so there is room), for example "Be known for quality".
    - Rating 4: "Match them on [value]", shown only for a B1 value (customers expect it).
    - Rating 5: no option.
  - Once K5 is answered, for each social medium, community or kind of event a Profile of the Segment ticks (C2 to C4) that K5's sub-channels do not hold: "Reach customers on TikTok", "Reach customers in Facebook groups", "Meet customers at workshops and classes".
  - For each stage K7 rates 1 or 2: Discover "Make it easier to find you", Evaluation "Make it easier to compare and choose", Purchase "Make buying easier", Delivery "Make delivery smoother", Support & Follow Up "Give better help after the sale".
  - If a platform is rated below 4 stars in K6: "Win over their unhappy customers".
  - If K4 is rated 1 or 2: "Win the customers they are losing".
  - For each change K9 rates 4 or 5: "Make the most of changes in [change]". For each change K9 rates 1 or 2: "Prepare for changes in [change]".
  - Once K16 is answered, for each need of a Profile this competitor serves (one with a need K16 ticks) that K16 leaves unticked: "Meet a need they leave: [need]" (the competitor cards proposal, change 6, owner's go 2026-12-31 19:04 UTC+2, `needsLeft`, an unmet need is the clearest opening, CMU Swartz Center, 2022). After the K8 openings, a need that no other competitor of the Segment answering K16 meets either comes first, with the clear values. It starts no Differentiation.
  - By type: a Substitute's options say "this alternative" ("Win over this alternative's unhappy customers"). Internal solution: "Make it easier than doing it themselves". Status quo: from the values K8 rates 1 or 2, "Show what doing nothing costs them in [value]"; from the changes K9 rates 1 or 2, "Use changes in [change] as a reason to act now".
- **The "i" says:**
  - Openings drawn from what you answered above. Tick the ones you will act on, then write how in the text.
  - Your ticks here start the Segment's Differentiation, under your Competitors: an opening on price, ease, safety, quality, expertise or service starts its match. (2026-11-09)
  - For each value rated 5: "[name] is hard to beat on [value], so compete elsewhere."
- **Built (owner, 2026-11-17; the open decisions and gaps, Group 4c):** the opening from K2 (above), after the growth's; at the Segment's crowded market (How crowded is your market? 4 or 5) the "i" adds "Your market is crowded: one opening, made clearly yours, stands out more than several." (`competitorK10Info`). **The Business Plan's competitor table** (`competitorTable`): under each Segment's Competitors, after the notes table, one column per competitor and one row per question answered by at least one: What they offer (K1), Where they sell (K2), How big they are (K3), Growing (K4), How they reach customers (K5), Where they are reviewed (K6, each platform's stars), Stages they make hard (K7 at 1 or 2), Strong on and Weak on (K8 at 4 or 5, and 1 or 2), Changes that help them and Changes that hurt them (K9 at 4 or 5, and 1 or 2), Your openings (K10's ticks).
- **Connections:**
  - *Comes from:* K2, K4, K5, K6, K7, K8, K9 and K16, and the Profiles' B1 and functional needs (Questions 13).
  - *Read by (built 2026-11-09):* the Segment's Differentiation (K14, below): the ticks across the Segment's competitors start it and order its options, through the crosswalk (`openingDifferentiation`, `differentiationFromOpenings` in `CompetitorQuestions.ts`).
  - *Read by (not built yet):* the Value Proposition (Questions 15).

### K14. Differentiation (once per Segment, after its Competitors; moved from Positioning, owner, 2026-11-08)

The owner decided (2026-11-08, "Move all three") that Positioning's Differentiation (Questions 8, 8) is answered here, after the competitors: a differentiation is set against the alternatives the customer would otherwise choose (Dunford, *Obviously Awesome*, 2019: the competitive alternatives first, then the unique attributes and the value they enable). A Competitor card is one competitor, so the question is asked **once per Segment**, not on each card: the code K14 is the next free code of this card (K11 to K13 are retired), and the answer is saved on the Segment.

- **Where:** the Competitors tile's dialog of the Segment, under the Competitors' small tiles: a section split by the shared double rule, its title band "Differentiation", the question in an untinted band under it, as the Segment Description's Profiles section is built. (In the page's column view, the Segment's group "Differentiation" after the Competitor cards.) Under the title the label is the question, "How will you stand apart?", not the title again; the documents and exports keep the label "Differentiation". Saved as `questions.differentiation` on the Segment (`SegmentQuestions.ts`, box `competitors`).
- **Control:** a radio while the stage allows one choice, else ticks that lock at the limit with "2 max" beside the label (`FieldRow`, `RadioChoice` or `BusinessTicks`, as on Positioning): Planning 1, Launching 2, Managing 2, Growing free (`choiceLimit`, the outcome's limit). A saved answer over the stage's limit stays and the Review lists it, as on Positioning (Plan A of the "max" limits, owner's go 2026-12-25 00:45 UTC+2).
- **Asked when:** always, once per Segment.
- **Options:** as built on Positioning: Cost-driven; Convenience-driven; Compliance, Risk & Security; Status & Premium; Performance & Innovation; Ecosystem & Integration; Personal Service & Relationship. Ordered by Positioning's answers as before (Research 5, the owner's tables; `differentiationOptionsFor`): a blank of the business scale's table is not offered, one chosen stays. The options K10's ticks argue for come first, the most ticked first (the crosswalk below; 2026-11-09).
- **Where each start came from (built 2026-11-09, owner):** under each option the K10 ticks argue for, a small muted line names the competitors whose ticks argue for it, in the competitors' order: "from Independent weavers on Etsy & at craft markets and High-street homeware (H&M Home, IKEA, Dunelm)" (`differentiationSourceCards`, `namesInSentence`; "Competitor N" for one not named yet). On a radio the line stands in the option's words and its accessible name says both.
- **Updated 2026-11-10 (owner, Thanos, 17:23: "put the options in the question's sequence and place the related i next to each option"; "Link the competitors listed under each Differentiation option to their related field"):** the options keep the question's own order (`differentiationOptionsFor`); the K10 ticks still start the answer, and the options they argue for are no longer moved first. Each option has its own "i": its line of the Positioning "i" ("Cost-driven (saving resources): targets the blind spot of ..."). The question's "i" keeps the lines said of them all. Each competitor named under an option is a link: it opens that competitor's card at K10, "What could you do differently?", where its ticks came from (`differentiationSourceCards` in `CompetitorQuestions.ts`; `openCompetitorOpenings` in `useFoundationSubsections.tsx`).
- **Starts:** Positioning's Differentiation saved before 2026-11-08 (`organisation.differentiation`) is the starting value of every Segment's K14, within the stage's limit, until the Segment saves its own; a value saved here wins, even cleared (saved as an empty list). Where Positioning saved none, the K10 ticks across the Segment's competitors start it (built 2026-11-09), the most ticked first, within the stage's limit, through the crosswalk:

  | K10 opening (its value or stage) | K14 starts |
  |---|---|
  | Offer lower prices; Be known for affordability (`lower-price`) | Cost-driven |
  | Be faster; Make it more convenient; Be known for speed or convenience (`speed`, `ease-and-convenience`); Make buying easier, Make delivery smoother (stages Purchase, Delivery) | Convenience-driven |
  | Make it safer; Be known for safety and security (`safety-and-low-risk`) | Compliance, Risk & Security |
  | Offer better quality; Earn a better reputation; Be known for quality or reputation (`quality-and-results`, `trust-and-reputation`) | Status & Premium |
  | Offer more expertise; Be known for expertise (`expert-knowledge`) | Performance & Innovation |
  | Offer a tailored service; Offer better support; Be known for personalisation or support (`a-service-made-for-them`, `good-support`); Give better help after the sale (stage Support & Follow Up) | Personal Service & Relationship |

  None: "Match them on ..." (it keeps level, it does not set apart), shared values, the reach, review, growth and change openings (they say where or when, not how the offering differs), and the status quo's "doing nothing costs them". Ecosystem & Integration has no K10 opening.
- **The "i" says:** as on Positioning (Questions 8, 8): "What the offering does differently from the competitors: where it hits exactly the blind spot they leave.", then "Started from the openings you ticked on your Competitors (What could you do differently?); change it freely." (2026-11-09), then "It is about the offering; the result the buyer gets from it is asked on each Offering." (split from the first line, 2026-11-09, the 160-character budget), the seven option lines, and the stage's line before the sources.
- **Connections:**
  - *Comes from:* Positioning's relationship, audience, buyer's category, end user and purposes (the order); the stage (the limit); K10's ticks across the Segment's competitors (the start and the first options; 2026-11-09).
  - *Read by (built):* the Offering's O4, whose starting ticks follow it through the value crosswalk (Research 3, 5.2a; Questions 16); the Business Plan's "What we know of them" and the export's Segment block, which print it under the Segment.
  - *Read by (not built yet):* the Value Proposition draft's "and it stands out for" (Questions 15).

## As built: the readings chosen (2026-11-04)

Where the text above left a choice, the build took the simplest reading:
- A card with no Type yet is asked as a Direct competitor.
- K6's industry is the Organisation's first activity read through the crosswalk L7 by its division (`industryOfActivity`); with no activity or country, Google and Facebook come first; any other platform is written under Other.
- K8's rows: all of L1, ordered by the Profiles' highest rating, then how many chose it; banded by how many chose it (`valueProfiles`, `bandTone`). K9's rows: the Segment's ticked changes first, no band.
- K10: an option shows once its source is answered; "Make it easier than doing it themselves" for an Internal solution once a value of K8 is rated; the Status quo has only its own two kinds of opening. Values and changes inside a sentence start with a small letter ("Prepare for changes in the economy").
- A Type change keeps the answers until the next answer, which settles them against the new Type (`competitorSettle`); the text boxes keep their words.
- The answers are kept in the Competitor's `questions` (question id to the ids chosen; a rating as "option:point" under "<id>-rating", K4 as its point).

## Other ways to answer (proposed, 2026-11-04)

Each row keeps the current question and proposes another way to answer it, with its source; the owner chooses. A way that compares the competitor with the App User's own Offerings, prices, size or channels is withdrawn (The purpose, above). Only the open rows stay here; the rows decided or gone (K1, K2, K5, K7's loyalty ticks, K8, K9) are under Decided, below.

| Question | Now | Another way | Source | Recommended |
|---|---|---|---|---|
| K3 How big is their organisation? | Micro to Large | a. Withdrawn: "Compared with you, how big are they?" Smaller / About the same / Larger. b. "What role do they play in your market?" Market leader / Challenger / Follower / Specialist, with the meaning of each in the "i" | Kotler's market roles: leader, challenger, follower, nicher (Kotler, 1997, as cited in Cuellar-Healey and Gomez, 2013) [FUN-53, FUN-54] | Keep Now, plus b as an extra question; a withdrawn: the App User may have no Offerings or staff yet |
| K4 Is their business growing? | A rating, Declining to Growing | "What signs have you seen?" Ticks: More locations / New products / Hiring / More reviews / Price cuts / Closures; the app draws growing, steady or declining from them | SBA: growing, steady or declining [FUN-50]; Kotler: sales, capacity and new investment as signs of performance (as cited in Cuellar-Healey and Gomez, 2013) [FUN-53] | Keep Now: it is quicker |
| New, optional, in Insights | Not asked | "How would they react to a new rival?" Ignore it / React to some moves / Fight back on everything / Unpredictable | Kotler's reaction patterns: laid-back, selective, tiger, stochastic [FUN-55]; Porter's four corners [FUN-52] | Yes, as optional |

## What changes when an answer above changes

- A change of the type removes, on the next choice, the answers of the questions the new type does not ask. The text boxes keep their words: the type renames them and never empties them, as built.
- A change of a Profile's B1 changes only the order of K8's rows and the weights of K10's options, never a rating.
- Unticking a platform in K6 clears its rating; a change of the Organisation's country or first activity changes only the order of K6's rows.
- A change of K4, K6, K7, K8, K9 or K16, or of a Profile's functional needs, changes K10's options. A ticked option no longer offered is removed on the next choice.
- A change of K2 changes only the order of K5's channels.
- A change of the Segment's `trends` changes only the order of K9's rows.

## Decided, and still to decide

**Decided (owner):**
- The Competitor's SWOT stays whole and is not the Strategy SWOT (2026-11-04).
- No price question (2026-11-04).
- No job question: an Offering question (2026-11-04).
- No "how sure" question (2026-11-04).
- The questions numbered K1 to K10 in the card's order (2026-11-04).
- Positioning's Differentiation answered here, after the competitors, once per Segment: K14 (owner, 2026-11-08, "Move all three"; Dunford, *Obviously Awesome*: differentiation is set against the alternatives). Codes are permanent: K14 is the next free code (Questions 6).
- Strengths and Weaknesses as one rating, K8: each value customers want rated from 1 (Weak) to 5 (Strong), so that values rated 2 to 4 also count in the App User's decisions (2026-11-04).
- Opportunities and Threats as one rating, K9: each of the Segment's changes rated from 1 (Threat) to 5 (Opportunity) (2026-11-04).
- The review platforms ticked and rated in one question, K6, the platforms in the order of the App User's industry and country (2026-11-04).
- The loyalty question within the journey, under K7's Support & Follow Up (2026-11-04); then its ticks removed: they repeated K5's channels (owner, 2026-11-04).
- K5 not rated (owner, 2026-11-04: the channels do not need the five rounds): each channel ticked, then its sub-channels chosen in a dropdown, one per row, from the Profile's own lists, so where the customers are and the competitor is not becomes an opening in K10.
- K8 shows every value, the Profiles' highest rated first, each chosen value with a band of one colour, darker the more Profiles chose it (owner, 2026-11-04, replacing the same evening's rows of the Profiles' values only, then bold, then a colour per Profile, then a band by rating). K9 has no band: no answer chooses a change directly.
- The Market and Customer Experience Notes, like every Notes box, say nothing before the user writes (owner, 2026-11-12: "The Notes text, should not be for adding extra than the existing ... The notes should work more as each user wants"). As every Notes field has the same "i" beside its label, `NOTES_INFO` in `BusinessCardFields.tsx`: owner, 2026-11-12, "Should be the same i for all the Notes field. Concise, simple, and easily understandable".
- The SWOT has two Notes (`OptionalNote`, titled "Notes", as on the Profile card; owner, 2026-11-05): one under K8 for strengths and weaknesses, one under K9 for opportunities and threats; with no placeholder, and the one Notes "i" beside its label (owner, 2026-11-12). Text saved in the four boxes before is read into them: the second box's text joined in as its own line, "Weaknesses: ..." (and "Strengths: ..." before it where there is any), likewise "Threats: ..." (`AnswerBusinessFoundation.ts`, tested). The Market document's table has one column, Strengths and weaknesses; the export's two, Strengths and weaknesses, Opportunities and threats.
- No attract question (owner, 2026-11-04): it repeated the channels ("Content / social posts" is Social media, "Events / fairs" In person, "Referral rewards" Referral & Affiliates, and paid ads run on those channels). Customer Acquisition asks only K5; answers saved to it are dropped when read.
- "Show all" removed; the platforms end in Other, written and rated; the values are the fixed list L1 with no Other (owner, 2026-11-04).
- **A clear opening** (owner, 2026-11-06; built): a value a Profile of the Segment rates 5 (Essential) in B1 and every Competitor of the Segment (at least one, each having rated it) rates 1 or 2 in K8. Its option comes first in K10 on each of those Competitors, and the Review says, under Worth a second look, with Go there to the Competitors tile: "every Competitor in [Segment] is weak on [value], which your Profiles rate Essential. It could be your clearest way to stand out." (`clearOpenings`, `ReviewItems.ts`, tested). Read live as the ratings change.
- Not built, rejected (owner, 2026-11-06): a Review check of a marketplace seller with a slow delivery (K5 against K7): how a competitor delivers cannot be checked from outside, and the check would be a guess.
- K10 shows its first six options (the values by their score first) and any already ticked (`shownOpenings`; owner, 2026-11-05: thirteen options under "3 max" were too many).
- K10's options and the draft in a natural voice, the value, stage or change in small letters inside a sentence (owner, 2026-11-04; Questions 2, section 4; Interface 9).
- A rating shows the numbers 1 to 5 over its rounds; what 1 and 5 mean is the first line of the question's "i" (owner, 2026-11-04: an end word could stand over two rounds).
- The ratings use one shared control, the Rating Scale (`RatingScale`, `RatingScaleGroup`: five radio rounds from low to high, Design 4) (2026-11-04).
- The Type shown on each competitor's small tile (2026-11-04).
- Degree and comfort questions use the 1 to 5 rating unless named ranges exist: K4 (2026-11-04).
- No "Not sure" options (2026-11-02); no "Other" unless another answer can exist (2026-11-04).
- Competitors belong to their Segment (2026-11-03).
- Other ways to answer, K1, K2 and K5 (2026-11-04): each keeps its question. The ways that compare with the App User's own Offerings, area or channels are withdrawn ("Which of your Offerings do they compete with?" [FUN-56]; "Compared with you, where do they sell?" [FUN-53]; the App User's Customer Engagement channels marked "They use it too" / "Only you" [FUN-53]): the App User may have no Offerings or channels yet (The purpose).
- Other ways to answer, K7 (2026-11-04): the loyalty ticks went; Kotler's share of mind and share of heart ("Do customers name them first?", "Do customers prefer them?" [FUN-53, FUN-55]) are not added.
- Other ways to answer, K8 and K9 (2026-11-04): the grid of Well / Partly / Poorly [FUN-55, FUN-57] and the marks Helps them / Hurts them / Both / Neither [FUN-53] are replaced by K8's and K9's 1 to 5 ratings.

- K5's channels are named as Customer Engagement's tiles ("Retail & Wholesale", "Referral & Affiliates"), one name for each channel (owner, 2026-12-13: "Values, and texts should be the same"; `COMPETITOR_CHANNEL_OPTIONS` reads the tile names). Recorded as decided 2026-12-24.

**Still to decide:**
- The order of K6's platforms by industry and country rests on directory and vendor lists, not on a survey of use; a survey of UK consumers' use of review sites would improve it.
- Considered, not added: "How much effort does buying from them take?" (customer effort [FUN-60]). It repeats L1's "Convenience", a row of K8, and K7's rating of each stage.
- Porter's four corners (goals, assumptions, strategy, capabilities [FUN-52]) also ask how a competitor would react to you: proposed as an optional question in Insights, with Kotler's reaction patterns as its options (Other ways to answer, last row).
- Other ways to answer: one choice per row of the table above (owner).
- **Not asked:**
  - Questions 2's K5, what customers say (it stays the Customer Experience box, under K6 and K7).
  - How many of their customers come back (it cannot be seen from outside).
  - A competitor's website (Questions 2, 6.10), written in the notes.
  - The price (withdrawn, 2026-11-04).

## Numbers changed on 2026-11-04

| 2026-11-03 | Earlier on 2026-11-04 | Evening of 2026-11-04 | Later that evening | Now |
|---|---|---|---|---|
| K1 (price) | withdrawn | withdrawn | withdrawn | withdrawn |
| K2 (chosen for), K3 (falls short) | K7 and K8, then K9 and K10, then K10 | K8 (one rating) | K9 | K8 |
| K4 (reach) | K5 | K5 | K5 (ticked and rated) | K5 |
| K5 (how sure) | withdrawn | withdrawn | withdrawn | withdrawn |
| K6 (job) | withdrawn | withdrawn | withdrawn | withdrawn |
| (new) | K1 to K4 | K1 to K4 | K1 to K4 | K1 to K4 |
| (new) | (none) | (none) | K6 (how they attract) | withdrawn |
| (new) | K7 and K8 (reviews), K6 (loyalty) | K6 (reviews), K7 (journey with loyalty) | K7 (reviews), K8 (journey with loyalty) | K6 (reviews), K7 (journey with loyalty) |
| (new) | the changes that help and hurt | K9 (one rating) | K10 | K9 |
| (new) | K13, then K12 | K10 | K11 | K10 |

The saved answers moved with the numbers on 2026-11-04 (only the examples held them). Since K6 (attract) went, answers saved under the earlier numbers are read under the new ones: K6 dropped, K7 to K11 read as K6 to K10 (`AnswerBusinessFoundation.ts`).
