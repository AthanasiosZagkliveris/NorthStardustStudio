# 16. The Offering card: every question and option

Status: **specification**, built (O12 not built), written 2026-11-03, rewritten 2026-12-22 for the plan "Offering cards: Physical, Digital and Service" (owner, 2026-12-22 05:26 UTC: "Build the plan for now, and we can check for details later"; the plan doc, sections 8 and 16). Every question of the Offering card (Business System, page 1, tile "Offerings"), box by box in the order it is asked. For each: its control, when it is asked, its options, what its "i" says and what it feeds. The code is `OfferingQuestions.ts` (`OFFERING_QUESTIONS`, `OFFERING_BOX_QUESTIONS`, `offeringAsks`, `offeringOptions`, `offeringKept`, `offeringShown`).

Related: Questions 12 (the Segment: how they pay, the marketplaces, the reach), Questions 13 (the Profile: the needs, B1, E3), Questions 14 (K14, the Segment's Differentiation), Questions 18 (the channels the answers suggest), Questions 19 (the Delivery card), Questions 20 (the Revenue Stream's Charged, Per and Payment Timing), Questions 10 (the activity codes and the Legal lines).

**The card's order:** Questions 6 (the questions register) lists the Offering's questions box by box in the card's order; the codes are permanent ids, not positions, and a retired code is never used again.

**What the card is.** An Offering belongs to its Segment, as a Profile does. Sections 2 to 5 read it by id and never copy it. The card has, in order:
- **The head:** the number, the name cell, the eye and the one x.
- **The Type:** Physical product, Digital product or Service (since 2026-12-18). A product and a service sold together are two Offerings. Saved answers from before are read once as today's Type (`offeringTypeRead`).
- **Two sections, five boxes.** **Description** holds Function, Content & Scope and Customer Benefit (in that order since 2026-12-24, the order plan's O3: what it includes, then why customers choose it); **Terms & Service** holds Purchase & Delivery and the Segment's Support & Communication. Requirements & Conditions left on 2026-12-22 (the plan, section 5.7): its Notes joined Purchase & Delivery's, a minimum order is a wholesale term, the notice to cancel is set in the shop and the law sets the cancelling rules (the Legal lines). Each box ends in its optional Notes.

**The eye: an Offering switched off** (owner, 2026-12-27: "each offering card, could be deactivated, and automatically to hide and not include / count any information related to this offering. Let's create the eye symbol that is a common one". His pick of placement, 2026-12-27 03:56 UTC+2: it stays in its box, grey). The eye (`EyeButton`, Design 2 s6 "The eye switches a card off") stands at the lower right of the Offering's tile and in its card's head before the x. Pressed, the Offering is saved with `inactive: true` and:
- Every page, total, report and document reads the business without it (`countedOfferings.ts`: `countedFoundation` for the Foundation, `countedAnswer` for the answers of sections 2 to 5, read by `InterviewSession.getResponse` and `crossSystemReaders`). A card that serves only switched-off Offerings (an activity, a resource, a partner, a revenue stream, a channel's share) is left out with it. A card that serves others too keeps them, its shares spread over the rest.
- Nothing is deleted. The save guard (`withSwitchedOffKept`, `withSwitchedOffOfferingsKept`) writes back every link, share and figure of the switched-off Offering whenever a page saves, so switching it on again brings everything back as it was. Removing an Offering with its x still clears it for good (`offeringRemoval.ts`).
- Its tile stays in its box in the completed grey, after the counted ones, keeping its number. Its card is grey and frozen as a finished activity's (Design 2 s6, rule 14): only the eye and the "i" answer. The x waits until it is back on.
- The last Offering counted keeps its eye on: its eye is disabled, and its tooltip says "The plan keeps at least one Offering."
- The eye's name stays "Include Offering N: name in the plan", and `aria-pressed` says whether it is counted. What the founder typed in a free text keeps their words.

**Each Type asks its own questions** (`offeringAsks`):

| Box | Physical product | Digital product | Service |
|---|---|---|---|
| Function | O31, O32, O36, O37 | O31, O32, O33 | O34 |
| Content & Scope | O25 (O25m), O26 (O26m, O26a), O27 | O25 | O25, O35 |
| Customer Benefit | Functional Needs Addressed, O8, O4 | the same | the same |
| Purchase & Delivery | O28 (O28f), O29 (O29d, O26s, O20, O29p), O15, O40, O38, O30 | O28 (O28f), O29 (O29s), O40, O38, O30 | O28 (O28f), O29 (O29w, O22, O21), O15, O40, O39, O38, O30 |

**The order plan, O1 to O3** (owner's go 2026-12-24 16:38 UTC+2, "Start working on the 2. Offering card offer"; the plan "Offering card order: plan"): O26s Who sends it? moved from Content & Scope to Purchase & Delivery, after O29d To where?; O15 How long until they have it? moved before the shops, the booking and the payment; the Customer Benefit box moved after Content & Scope. No question reads an answer below it, so no filter changed; Is it made for children? (O36) stays before What is it? (O37), which hides its children's groups until O36 is Yes. The documents and the export print the boxes and answers in the same order.

**An answer the card can work out is kept, not shown** (owner, 2026-12-21 22:48 UTC+2; `offeringKept`): it feeds every reader as an answer does, and the question is not asked. The kept answers are listed under each question.

**Starts.** A question never answered shows its start (`offeringStart`) until it is changed; another answer never fixes it. The activity codes (`OfferingActivities.ts`) start O26, O31 and O32 (a Physical product's and a Digital product's), O34 and O29w; the Segment's children (its user's age, its customers' age, a parent or family buyer) start O36 and put Toys, games & baby first; the Segment's reach starts O20; the Segment's Differentiation starts O4; the Offering before it, else where the Segment buys and who decides, starts O38; the Offering before it starts O40. Starts only order options and fill a first answer: they never hide one (owner's rule), with these exceptions: a clear activity code narrows a Physical product's What kind is it? and Which? (below; owner, 2026-12-22 14:23 UTC), and, by the plan "Narrowing the Offering card from the Segment and the activity codes" (owner's go 2026-12-23 01:09 UTC+2), the Type, a Digital product's O31 and O32 and a Service's O34; earlier answers on the card narrow O25, O25m, O28, O29d, O29s and O30. An option already saved stays shown; one option left is kept and not asked. The Segment narrows the Offering, never the opposite (owner, 2026-12-23 00:05 UTC+2).

**Who it is about, where the buyer is Proxy (`offeringWho`):** how they get it and how long until they have it are the end user's ("How do your end users get it?", "How long until your end users have it?"); how they buy and pay, and what matters most (O4), are the buyer's ("How do your buyers buy it?", "How do your buyers pay?"). A Dual or Direct buyer keeps the words as written.

**The rules of the card** are the Segment's (Questions 12): a radio is one choice; ticks are several; an example goes in the "i"; an answer to an option no longer offered is not shown (switching back shows it again); no "Not sure"; UK English.

## Contents

- [Box. Function](#box-function)
- [Box. Content & Scope](#box-content--scope)
- [Box. Customer Benefit](#box-customer-benefit)
- [Box. Purchase & Delivery](#box-purchase--delivery)
- [Support & Communication (the Segment's, once in the Offerings dialog)](#support--communication-the-segments-once-in-the-offerings-dialog)
- [Retired codes](#retired-codes)
- [What changes when an answer above changes](#what-changes-when-an-answer-above-changes)
- [The minimum ages to buy (O12): the design and its reasons](#the-minimum-ages-to-buy-o12-the-design-and-its-reasons)

## Box. Function

### O31. What kind is it? and O32. Which? (a Physical product)

The same two codes as a Digital product's, with the Physical product's own options, as O25 keeps one code with options for each Type (the plan's review, R1; owner's go 2026-12-22 12:25 UTC). Kinds follow the marketplaces' top groups (Etsy's 15, Shopify's Standard Product Taxonomy), food left out (Questions 4, section 17).

- **Control:** radio each. **"i":** O31 "Your activity code puts one first."; O32 "The closest one. The details go in the Notes."
- **Options of O31 and, by it, O32:**

| O31 What kind is it? | O32 Which? | Safety kinds (Questions 10, section 9) | O36 asked |
|---|---|---|---|
| Clothing, shoes & bags | Clothing; Shoes; Hats, scarves & gloves; Bags & accessories | textiles (bags: none) | yes |
| Jewellery | Silver, gold or platinum; Other metals, beads or resin | jewellery; precious metal also the hallmark line | yes |
| Home & living | Furniture; Soft furnishings & bedding; Kitchen & tableware; Candles & home fragrance; Lamps & lighting; Decor & ornaments | furniture; textiles and furniture; food contact; chemicals; electrical; none | Furniture, Cushions, Decor |
| Art, prints & paper | Original art; Prints & posters; Cards & stationery; Books & zines | none (books: the zero rate) | no |
| Toys, games & baby | Toys & soft toys; Games & puzzles; Baby items | toys; toys; children | no (made for children) |
| Beauty, bath & soap | Skin, hair & bath care; Soap; Make-up, nails & fragrance | cosmetics (soap in the US: none, the CPSC's general rules) | no |
| Craft supplies | Yarn, fabric & thread; Paints, dyes & resins; Beads & parts; Kits & tools | textiles; chemicals; none; none | no |
| Electronics | Plugs into the mains; Runs on batteries or USB; Parts & accessories | electrical | no |
| Sport & outdoor | Sports & fitness; Camping & outdoor; Safety gear (helmets, hi-vis) | none; none; protective | Sports & fitness |
| Pet supplies | Collars, leads & harnesses; Beds & bowls; Pet toys | none | no |

- **Narrowed by a clear code** (owner, 2026-12-22 14:23 UTC: "The activity is clear for soft furnishing, so should not be so many options. And if there was only one left, then it should appear the next part"): where every goods code of the organisation (manufacturing, wholesale, retail) names its kind, What kind is it? offers those kinds alone, and Which? the ones the codes name for that kind (a code naming the kind alone, such as NAICS 339910, leaves all its Which? options). A goods code that names nothing (47.91 online shop, 32.99 other manufacturing) leaves every option. A code that holds other goods as well only orders (checked on each code's own list, 2026-12-22): 13.92 and ANZSIC 1333 (tents, sails, sacks, flags), 20.41 and NAICS 325611 (detergents), NAICS 327110 (sinks and toilets), 47.59 (any household article). The detailed codes narrow: UK 13921 and 13923, NAICS 314120, New Zealand's blanket, curtain, cushion and soft furnishing codes. A clothes shop (47.71, ANZSIC 1351) leaves Clothing and Hats, scarves & gloves; a footwear shop (47.72) Shoes and Bags; 23.41 Kitchen & tableware and Decor; a code naming the kind alone (NAICS 458110, 337920 blinds) every Which?. Every final code of the six lists under a row was read against what it narrows to (431 codes, 2026-12-22 15:4x UTC, his question "Did you check all the codes for each country that the app covers?"): workwear and work clothing shops add Safety gear; saddlery (15.12), instruments and medical equipment (26.51, 26.60, 334510), building joinery (337212, Canada's 337213), stage props, badges, medals, firearms, barbecues and lanolin only order; the UK's 47.72/1 and 47.72/2 split Shoes from Bags; Canada's six-digit clothing, sport and electronics shops follow the US ones. One option left is an answer the card works out (`offeringKept`, his rule of 2026-12-21 22:48 UTC+2): kept, not shown, and the next question follows. Lumen & Loom (13921 and 85520): Home & living › Soft furnishings & bedding kept; Is it made for children? is kept as No (its customers are adults buying for themselves), so the card opens at What is it? (2026-12-22). The tile and the Business Plan's "What it does" still say it.
- **Order and start:** the activity code (`physicalFromCodes`: SIC 13.92 Soft furnishings & bedding; 14 Clothing; 15.20 Shoes; 20.41 Soap; 20.42 Beauty; 23.41 Kitchen & tableware; 27.40 Lamps & lighting; 31 Furniture; 32.12 Jewellery › Silver, gold or platinum; 32.13 Jewellery › Other metals, beads or resin (NAICS 339910 and ANZSIC 2591 hold both: the kind alone); 32.30 Sport & outdoor; 32.40 Toys; 58.11 Books & zines; the shops' codes alike; NAICS and ANZSIC the same groups); children in the Segment put Toys, games & baby first (a baby, Baby items); a business Segment in a hands-on industry (its Industry: farming, mining, energy and waste, manufacturing, construction, transport; Where do they mainly work? is asked of people only, so it cannot tell) puts Craft supplies and Sport & outdoor first, and Safety gear (checked 2026-12-22 14:2x UTC).
- **Feeds:** the card's face and the Business Plan's "What it does" (as a Digital product's); the safety lines, key dates, hallmark, zero rate and product liability lines (Questions 10, section 9); O25's start (Yarn and Paints An amount, Kits A pack); O25m's order (Yarn Length then Weight, Paints Volume); O27's start (Furniture After the order); O20's order (Furniture your own local delivery and a courier; Jewellery the post).

### O36. Is it made for children? (a Physical product, where its Which? leaves it open)

- **Control:** radio. **Options:** Yes; No. **"i":** by country: GB and IE, a toy is made for children under 14; the US, a children's product for children 12 or younger.
- **Start:** Yes where the Segment's user is a baby, a child or a teenager, or its buyer buys as a parent, caregiver or family member; where its customers are minors (13 to 17), Yes in GB and Ireland and No elsewhere; else No.
- **Feeds:** the children's safety kind (Questions 10, section 9), the zero rate on children's clothing, the product liability line.

### O36: kept from who buys (the proposal "What is it? after Which?", owner's go 2026-12-22 17:33 UTC)

The Segment's age says how old the customer is; Positioning's buyer's category says whether that person uses it (owner, 2026-12-22 16:16 UTC). Where the table gives an answer, it is kept and not shown (`childrenKept`); elsewhere it is asked, with the start above.

| Positioning | Is it made for children? |
|---|---|
| B2C, Direct Buyers | The Segment's age: adults, No, kept; Minors, Yes, kept. With no Segment age, the buyer's life stage: Workers or Seniors only, No, kept; Young people, asked. |
| B2C, Proxy Buyers | The user's age: baby, child or teen, Yes, kept (and a toy's age group starts from it: O37); adults, No, kept. With no user's age, the end user's life stage: Minors only, Yes, kept; no Minors, No, kept; none, asked. |
| B2C, Dual-Intent Buyers | Both sides read (F3, the plan "Segment card & Business System unlock", owner's go 2026-12-23 16:44 UTC+2): the buyer's side as Direct Buyers above, the user's side as Proxy Buyers above. Either side Yes: Yes, kept; both No: No, kept; otherwise asked. |
| B2B, Employer | No, kept: staff are adults. |
| B2B, any other | Asked, never kept (a nursery buys toys its children use, a shop buys children's coats to resell). Yes first for education and health industries, No first for the others. |

- **Feeds** (changed): made for children adds the children's safety kind in the United States (every product for children 12 and under) and elsewhere only for nightwear, whose rules that kind holds (a child's T-shirt no longer gets the children's nightwear line).

### O37. What is it? (a Physical product, where its Which? changes a legal line in the organisation's country)

- **Control:** radio. **"i":** "Items of one group follow the same safety rules. Your Review page names them." "Your activity code puts one first."
- **Asked when** the Which? has groups and the organisation's country is one where the group changes a line; one group left by the codes is kept, not shown. The other 17 Which? options ask nothing more: their items share one rule.

| Which? | What is it? | Countries | What changes |
|---|---|---|---|
| Soft furnishings & bedding | Cushions & pillows / Curtains & blinds / Throws, bedding, linen & towels | GB, US, AU | GB: the furniture fire rules cover cushions and pillows, not bedclothes or curtains. US: stock blinds cordless or short-corded, custom ones 16 CFR 1260. AU: corded blinds standard. |
| Furniture | Padded seats, beds & mattresses / Storage: chests, wardrobes, shelves / Tables & other furniture | GB, US, AU | GB: fire rules for padded furniture. US: upholstered and mattress fire standards; clothing storage 27 inches or taller, STURDY (16 CFR 1261). AU: toppling furniture standard for storage. |
| Kitchen & tableware | Ceramic / Glass, wood or metal | GB, IE | Ceramic: lead and cadmium limits and a declaration. Glass, wood or metal: the general food contact rule (Regulation (EC) 1935/2004). |
| Lamps & lighting | Plugs in or wired to the mains / Battery, USB or solar | every country | The electrical rules cover mains goods; battery lamps come under general safety. |
| Clothing | Nightwear / Coats, jackets & hoodies (US, made for children) / Other clothes | every country | GB: a label on all nightwear, BS 5722 for children's. US: no hood or neck drawstrings on children's sizes 2T to 12 (16 CFR 1120). |
| Silver, gold or platinum; Other metals, beads or resin | Piercing jewellery / Other jewellery | GB, IE | Nickel: 0.2 µg/cm² a week for piercing posts, 0.5 for other jewellery (REACH, entry 27). |
| Toys & soft toys; Games & puzzles | For under-3s / For 3 and over / For collectors, 14 and over (GB, IE) | every country | Collectors' products marked 14 and over are outside the GB and EU toy rules. |
| Baby items | Sleep: cots, mattresses, sleeping bags / Carriers, slings & seats / Feeding & other | GB, CA, AU, NZ | GB: baby mattresses and nursery items left the furniture fire rules on 30 October 2025 (SI 2025/531). CA: Cribs, Cradles and Bassinets Regulations (SOR/2016-152). AU: infant sleep standard; NZ: cots standard (the children's kind). Feeding: food contact. |
| Sports & fitness | Bicycles / Other sports & fitness | GB, US, AU, NZ | GB: Pedal Bicycles (Safety) Regulations 2010. US: 16 CFR 1512. AU: the pedal bicycles mandatory standard. NZ: Product Safety Standards (Pedal Bicycles) Regulations 2000. |
| Safety gear | Simple: sunglasses, garden gloves / Helmets, hi-vis, goggles | GB, IE | PPE category I is self-declared; category II needs an approved body. |

- **Order, narrowing and start:** the codes (`whatFromCodes`, `WHAT_STARTS` in `OfferingActivities.ts`): NAICS 314120 Curtains & blinds and Throws, bedding, linen & towels; 337920 and 449122 Curtains & blinds; New Zealand's blanket and linen codes Throws, bedding, linen & towels, curtain and blind codes Curtains & blinds, Pillow or cushion Cushions & pillows; UK 31030, NAICS 337910 and 337121, ANZSIC 2513 Padded seats, beds & mattresses; NAICS 337122 Storage and Tables & other; New Zealand's sleepwear code Nightwear; UK 23.41 Ceramic; NAICS 327110 Ceramic first only. UK 13.92/1 and 13.92/3 keep all three (their official notes don't split cushions from bedding). A toy's age group starts from the end user's age (a baby, For under-3s; a child or teenager, For 3 and over).
- **Feeds:** the safety kinds in place of the Which?'s, by country, and the lines of each group (`WHAT_SAFETY`, `SAFETY_LINES` in `ProductSafety.ts`; Questions 10, section 9).
- **Lumen & Loom:** its throws answer Throws, bedding, linen & towels, so the GB furniture fire line leaves its Review page. No figure moves.

### Who buys, on every Offering card (the proposal, 2026-12-22)

Each Segment reads its own model, from Positioning and the Segment (`offeringContextOf`: `buyer`, `scales`, `lifeStages`, `userStages`, `relations`, `segmentAge`, `userAge`, `purposes`). Every row only orders options, in this order of readers: the activity code (it names the trade), the purposes, the Segment's goals (E1), then who buys. The first version has B2C and B2B only.

| Positioning or Segment | Physical product | Digital product | Service |
|---|---|---|---|
| Solopreneurs & Freelancers | A single item; Postal Service first | A copy to keep and A seat or user; every month first | A task done for them; Hours or days of work first |
| Startups & SMBs | as before | A seat or user; every month first | A project and A retainer first |
| Mid-Market | A pack, set or kit and An amount; A pallet or freight service first | A seat or user; every year first | A retainer, then A project |
| Enterprise or Public Sector | as Mid-Market; on invoice terms the "i" says a public body pays within 30 days (GB Procurement Act 2023, section 73; IE Late Payment Regulations 2012; US Prompt Payment Act) | as Mid-Market; the same "i" | A project, then A retainer; the same "i" |
| Direct Buyers (B2B) | the "i" of What kind is it? says goods made only for use at work are outside general product safety (GB GPSR 2005, regulation 2; IE Regulation (EU) 2023/988, article 2) | the one-sale "i" names a business licence | At their home or site first |
| Employer | Clothing and Safety gear first; children No, kept | A seat or user first | A session or visit and A course first |
| Professional intermediary | A pack, set or kit first | the one-sale "i" names a licence to resell | as before |
| Business serving clients | as before | the one-sale "i" names a licence for each client | Work made for them and A project first; its "i" says the client gets the rights you give |
| Institution or membership body | Toys, games & baby and Furniture first for education | Learning first | A session or visit and A course first |
| Sponsor or funder | A pack, set or kit first | Access to it online first | A session or visit first |
| Dual-Intent Buyers | as Direct Buyers | as Direct Buyers | as Direct Buyers |
| Industry (B2B) | hospitality: Home & living, Kitchen & tableware, Soft furnishings first; education and health: Toys, games & baby and Furniture; offices (professional, software, admin, finance, property, government): Home & living, Electronics, Furniture; hands-on industries: Craft supplies, Sport & outdoor, Safety gear | as before | as before |

### The purposes on every Offering card (the proposal, 2026-12-22)

The purposes chosen on Positioning put their options first (`PURPOSE_FIRST`), after the activity code and before the Segment's goals:

| Purpose | Physical product | Digital product | Service |
|---|---|---|---|
| Learning & Development | Art, prints & paper (books), Craft supplies (kits) | Something to read, watch or listen to; Learning software | A skill they learn; A course |
| Health, Care & Wellbeing | Beauty, bath & soap; Sport & outdoor | Health & fitness software | An experience or treatment; A session or visit |
| Gifting & Appreciation | A pack, set or kit; Jewellery, Home & living (candles), Art, prints & paper (cards) | Printables; A copy to keep | An experience or treatment |
| Entertainment & Enjoyment | Toys, games & baby | Games; Music or audio; Video or film | An experience or treatment |
| Social Connection & Belonging | Toys, games & baby (games) | Communication software; A newsletter or articles | A session or visit |
| Productivity & Efficiency | Electronics | Business & productivity software; Templates | A task done for them |
| Business Growth & Performance | none | Marketing & sales software | Advice or a plan; Work made for them |
| Creation & Expression | Craft supplies; Art, prints & paper | Design software; Fonts, Graphics, Presets or brushes | A skill they learn; Work made for them |
| Everyday Needs & Convenience | Home & living; Pet supplies | Utilities | A task done for them |
| Protection & Risk Reduction | Safety gear | Utilities | Advice or a plan |
| Compliance & Obligations | Safety gear | Finance & money software; Templates | Advice or a plan |
| Access & Social Support | none | Communication software | A session or visit |

### O31. What kind is it? (a Digital product)

- **Control:** radio. **Options:** Something to read, watch or listen to; Files they use in their own work; Software or an app. **"i":** "Your activity code puts one first."
- **Start:** from the activity code (`digitalFromCodes`; the plan, section 14): a publisher's code, Something to read; a stock library's, Files.
- **Narrowed** (N3, `digitalNarrowed`): where every digital code of the Organisation has a row in the Digital table, only the kinds those rows name (software publishing, Software or an app; book, newspaper, film or music publishing, Something to read, watch or listen to; design or photography, Files). A digital code with no row (NAICS 5415, SIC 62 and 63: Quillfield's 541512) leaves all three. One kind left is kept.
- **Order** (the plan "Physical product: Function questions", section "Digital product and Service: the same check"): the activity code's first; then the Segment's (`digitalSegmentFirst`): its Profiles' goals (E1), each by its rating, Development to Something to read, watch or listen to, Revenue, Efficiency and Compliance to Software, Expression to Files; then, for a business Segment, Software and Files.

### O32. Which? (a Digital product, once O31 is chosen)

- **Control:** radio. **Options by O31:** to read: A book or guide; A course or lessons; A newsletter or articles; Music or audio; Video or film. Files: Printables; Templates; Graphics or illustrations; Fonts; Presets or brushes; Patterns; Stock photos, video or sounds; 3D models. Software: Business & productivity; Finance & money; Marketing & sales; Design, photo, video & audio; Developer tools; Learning; Health & fitness; Games; Communication; Utilities. **"i":** "The closest one. The details go in the Notes."
- **Start:** the activity code where it names one (SIC 58.11 a book; 58.14 a newsletter; 85.59 a course; 59.20 music; 59.11 video; 74.20 stock).
- **Narrowed** (N6): where O31 was narrowed and its rows name one Which? (58.11 a book, 59.20 music, 59.11 video), that Which? is kept; a row naming the kind alone (74.10 Files) leaves all its options.
- **Order** under Software: children in the Segment put Learning and Games first; then the Profiles' goals: Revenue to Marketing & sales, Efficiency to Business & productivity, Compliance to Finance & money, Development to Learning, Enjoyment to Games, Expression to Design, photo, video & audio. The activity code's still come first.
- **Feeds:** O25's start (fonts a seat; stock credits; a course, newsletter or video access), the card's face and the Business Plan's "What it does"; the Review's lines (Questions 10, section 10): A book or guide, or A newsletter or articles, the GB e-publications zero rate; Software, used online or downloaded from your own website, with children in the Segment, the children online line.

### O33. Where does it run? (a Digital product, once O31 is chosen)

- **Control:** ticks. **Options:** In a web browser; On a computer; On a phone or tablet; Inside another program. **"i":** "Tick each place it works."
- **Feeds:** O25's start (browser only: access online) and O29s's start (a phone: an app store).

### O34. What do they have at the end? (a Service)

- **Control:** radio. **Options:** Work made for them; A task done for them; Advice or a plan; A skill they learn; An experience or treatment. **"i":** "What your customers have once it is done. Your activity code puts one first." and "A product and a service sold together: make one Offering for each."
- **Order:** the activity code's first; then children in the Segment put A skill they learn first; then the Profiles' goals, each by its rating: Development to A skill they learn, Enjoyment to An experience or treatment, Resolution and Efficiency to A task done for them, Compliance and Revenue to Advice or a plan and Work made for them; then, for a business Segment, Advice or a plan, Work made for them and A task done for them.
- **Start:** from the activity code (`serviceFromCodes`): a design or programming code (US 541511 and 541512 too: Quillfield's), Work made for them; a cleaning code, A task done for them; and so on (the plan, section 14). A code that also says where it is given starts O29w.
- **Narrowed** (N2, `serviceEndsNarrowed`), by the trade group of every service code (a firm does neighbouring work): education (SIC 85.5, NAICS 6116, ANZSIC 821), A skill they learn and An experience or treatment; professional (SIC 62 and 69 to 74, NAICS 5411 to 5419, ANZSIC 69 and 70), Work made for them, A task done for them and Advice or a plan; management consultancy (70.22, NAICS 541611, ANZSIC 6962) also A skill they learn, as consultants run training; cleaning and building care (SIC 81.2, NAICS 5617, ANZSIC 731), A task done for them, kept; beauty, health and events (96.02, 86.90, 90, 93; NAICS 81211, 62139, 711, 713; ANZSIC 9511, 8539, 90, 91), An experience or treatment and A skill they learn. A service code in no group (59.20, 96.09, 9539, 6999) leaves all five.
- **Feeds:** the Review's lines (Questions 10, section 10): Work made for them and Advice or a plan, professional indemnity (errors and omissions in the US); A skill they learn and An experience or treatment, public liability and, with children in the Segment, the working with children check. Also O25's options and order; a skill sold by the session or the course is a **class** (`offeringFormOf`), which suggests In Person › Workshop / Class, a Taster Session and the class booking sites (ClassBento, MyTutor).

### Sessions: participants, duration and sessions in the course

*Asked when O25 is A session or visit or A course (`offeringInSessions`), after O25 (until 2026-12-22, when Classes & events was ticked). Saved on the Offering's Capacity & Delivery record (`sessionLeast`, `perSession`, `sessionHours`, `courseSessions`), which the Delivery card reads; edited only here.*

- **Participants:** Min and Max side by side (`settledParticipants` keeps them in order; the Min never under the number whose places cover one session's costs, `fewestToCover`). The plan counts their average, rounded.
- **Max's "i"** (`mostParticipantsHelp`, by the Organisation's country): the most the space holds safely, ending "A venue, licence or lease may set a lower number."
- **Duration (hr):** the length of one session.
- **Sessions in the course** (a course only): how many sessions one sale holds. The Delivery card multiplies a session's hours by it (`deliveryAllocation`) and says "A course of 6 sessions." before "Each session: …".
- Changing one sale away from a session or a course clears these from the Delivery card.

### Travels up to (miles or km)

- **Asked when:** a Service given at their home or site (O29w), after O29w. Miles in the UK and the US, km elsewhere. One number, saved on the Offering (`travelsUpTo`).

### Offerings against the activity codes

- **Detects:** each Type, and a class, has the activity code families it fits (`KIND_CODES`, `OfferingActivities.ts`: UK SIC 2007 and NACE by division, NAICS, ANZSIC, NZ BIC; the digital codes 74.10, 74.20 and 85.59 added 2026-12-22); an Offering whose kind none of the Organisation's codes fits gets, first in its Function box, a warning naming the codes that fit, with a button for each that adds it to the Organisation's activities.
- **Required:** until fixed, the Review keeps an open item (`offeringItems`, `ReviewItems.ts`).

## Box. Content & Scope

### O25. What is one sale?

- **Control:** radio. **"i":** "What one customer buys at one price. A single one and a pack of six are two Offerings, with two prices." A Digital product adds: "A personal and a business licence of one file are two prices of one Offering: add them as Price Options on its Revenue Stream." A Service adds: "A pack of sessions is one sale of a session with its Price Options; a membership is a session bought on a subscription."
- **Options by the Type:** Physical product: A single item; A pack, set or kit; An amount. Digital product: A copy to keep; Access to it online; A seat or user; A pack of credits. Service, by O34: Work made for them: A project; An amount of words, pages or images; Hours or days of work; A session or visit; A retainer. A task done for them: A retainer; Hours or days of work; A session or visit; A project; A share of each sale you bring them. Advice or a plan: A project; A session or visit; Hours or days of work; A retainer. A skill they learn, or An experience or treatment: A session or visit; A course.
- **Start:** a Physical product, A single item; a Digital product, from O31 and O32; a Service, the first its end result offers.
- **Narrowed:** a Physical product offers An amount only where Which? is Yarn, fabric & thread, Paints, dyes & resins, or Beads & parts, or not answered yet (N4); a Digital product's Something to read, watch or listen to offers A copy to keep and Access to it online, and A seat or user for a business Segment (N7).
- **A pack, set or kit** opens **What is in it?**: one row an item, its name with how many beside it, the "+" on the first row adding another and an x on each other row (`packItems`; owner, 2026-12-22 23:48 UTC+2: "Place the number cell and the name next to each other. Also a kit could have different item in different amounts, so add a + control next to that row"). Its "i": "Each item in one pack and how many of it, such as 4 candles and 1 box of matches." and "Press + to add another item." A pack saved with one item and its number (`packItem`, `packCount`) reads as its first row.
- **Feeds:** the Revenue Stream's Per (`UNITS_BY_SALE`, `EffectiveAnswers.ts`): an item, a pack or a copy per Product; credits per Product or Order; access per Client or User, a seat per User; a project per Project, Day or Hour; words per Word, Page or Image; hours per Hour or Day; a session per Session, Participant or Hour (a class per Participant first); a course per Participant; a retainer per Client; a share per Order. Charged per project for a project. The route to a sale (`offeringRoute`): a project is bought by enquiry. The Review opens "what one sale is: not chosen yet" where the Type is set and nothing starts it.

### O25m. By what? (An amount)

- **Control:** radio. **Options:** Weight (kg); Length (m); Area (m²); Volume (litres). **"i":** "The measure its price is for."
- **Narrowed** (N8): Yarn, fabric & thread, Length or Weight; Paints, dyes & resins, Volume or Weight; Beads & parts, Weight, kept.
- **Feeds:** Per: Kilogram, Metre, Square Metre or Litre; in the US, Pound, Yard, Square Foot or Gallon first.

### O26. What is your role? (a Physical product)

- **Control:** radio. **Options:** You make it, or it carries your name or brand; You resell another brand's product. **"i":** "Whose name stands on the product. Selling under your own name or brand makes you its maker in law, even where another business makes it." and "Your activity code puts one first."
- **Start:** from the activity code (`roleFromCodes`): manufacturing codes (SIC 13 to 33, NAICS 31 to 33, ANZSIC 13 to 25), You make it; wholesale and retail (SIC 45 to 47, NAICS 42, 44, 45, ANZSIC 33 to 42), You resell.

### O26m. Who makes it? (You make it)

- **Options:** Your organisation; Another business, to your design or with your label. **Start:** Your organisation.

### O26a. Is it made outside {country}? and O26s. Who sends it to your customers? (made or bought from another business)

- **O26a** names the Organisation's country ("Is it made outside the UK?"; for a resold product, "Is your supplier outside the UK?"). **"i":** duty and clearance go on the maker's or supplier's card. **Start:** No.
- **O26s:** asked in Purchase & Delivery, straight after O29d To where? (since 2026-12-24, the order plan's O1), as How is it sent? follows from it. You; The maker. **"i":** the maker who sends it packs and posts it for you. **Start:** You. The maker sending it means How is it sent? (O20) is not asked. The maker or supplier makes, packs and sends it, its price covering all of it, and it makes no channel (owner, 2026-12-23 01:16-01:20 UTC+2: "A Third-party Fulfilment should not create a channel card", "Just disconnect the Third-party Fulfilment with the channels"; Channels spec s6.1).

### O27. When is it made? (a Physical product you make)

- **Options:** Before the order; After the order. **"i":** "Before the order: kept in stock, made in batches. After the order: made for each buyer, with no finished stock." **Start:** Before the order. **Kept:** Before the order when you resell.
- **Feeds:** a batch set-up on the Delivery card (made before), a deposit in O30 (made after), and How long (O15).

### Which workshop? (a Physical product your organisation makes)

- **Asked when:** O26 is You make it, O26m Your organisation, and the Organisation already holds a Workshop & Storage card (Infrastructure & Capability, Workspace); after O27. The first Offering, made before any workshop exists, is not asked: its Set up the workshop card makes the first one (the Offering-made cards plan, step 4; owner, 2026-12-27 04:51 UTC+2: "how could I control that they use the same or different workshop or stock?"; proposal https://claude.ai/artifact/5FCMDdHkX4prqd2qpEokUa).
- **Control:** radio. **Options:** each Workshop & Storage card by its name, then A new one. **"i":** "The Workshop & Storage card it is made in. A new one makes its card on Infrastructure & Capability."
- **Saved as:** the card's own Offerings tick (`workshopChoice.ts`): the chosen card is ticked for the Offering and every other Workshop & Storage card unticked, with its share for it. A new one makes a Workshop & Storage card named "Workshop & Storage: [Offering]", ticked for it. Changing the answer moves the tick; a card made earlier stays on Infrastructure & Capability.

### O35. Who does the work? (a Service)

- **Options:** Your organisation; Another business. **"i":** "Another business: you sell it, and another business does it, paid by you, such as a freelance developer building a site under your name." and "Its cost then comes from that business's card, and its limit sets how many you can sell." **Start:** Your organisation.
- **Feeds:** the Delivery card: with another business, it lists only the linked partners and suppliers, not the staff or founders (`doneByOther`).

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

- **Control:** ticks, up to 3. The first ticked is the main benefit. *Why three* (Plan A of the "max" limits, owner's go 2026-12-25 00:45 UTC+2): the elements of value that matter most are a few per offering, and the strongest offers lead with one (Almquist, Senior and Bloch, 2016) [FUN-82].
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


## Box. Purchase & Delivery

### O28. How do they buy it?

- **Options:** Once; On a subscription. **"i":** "On a subscription: it renews on its own until they cancel. A gift paid ahead for some months that ends by itself is one sale of a pack." People in the UK: "From spring 2027, subscriptions with people in the UK need clear terms before they sign, a reminder before each renewal and a way to leave as easy as joining (Digital Markets, Competition and Consumers Act 2024)." People in Ireland: the 14 days to cancel and, from 19 June 2026, the withdrawal button (Directive (EU) 2023/2673). A business Segment: "Between businesses, a repeat order on a schedule is a standing order: subscription law does not apply."
- **Start:** a Digital product: a copy Once, access On a subscription; a habit buyer's Physical product, On a subscription; else Once. **Kept:** a retainer, On a subscription; a share and a Service project, Once (N9); every marketplace that sells once only (Etsy, eBay, Not On The High Street, Folksy), Once.
- **Feeds:** Customers Buy on the Sales Forecast (On a subscription: every month until they cancel), the Delivery card's Delivered (each month) and the Revenue Stream's Charged.

### O28f. How often? (On a subscription)

- **Options:** Every week; Every month; Every year (a Digital product); Every quarter (a Physical product: owner, 2026-12-22 10:59 UTC, "Ok, add it"; Recharge puts 14.7% of subscribers on quarterly, second to monthly; Charged starts Quarterly). **"i":** "How often it renews and they pay. A second period, such as a yearly plan beside a monthly one, is a Price Option on its Revenue Stream." **Kept:** a retainer, Every month.
- **Feeds:** Charged: weekly, monthly or annually (the weekly charge counts 52 ÷ 12 a month, `REVENUE_FREQUENCIES`).

### Free trial (days)

- **Asked when:** O30 is After a free trial (a Digital product on a subscription). One number (`trialDays`). The Sales Forecast counts paying customers from the trial's end, its days to the nearest month.

### O29. How do they get it?

- **Control:** ticks. **"i":** "Tick each way, as one Offering is often given in several." **Options by the Type:** Physical product: Delivered to them; They pick it up from you. Digital product: They download it; They use it online. Service: Sent by you online; In a live online session; In person (a session or a course: live or in person; a retainer: sent or in person).
- **Start:** Delivered to them; a copy to keep, They download it. **Kept:** access for a time, They use it online.
- **Its follow-ups, each straight under it:** O29d To where? (Their address; A pickup point or locker; a business Segment with no Solopreneur in its scale keeps Their premises, N10), then O20 How is it sent? (Courier; Postal Service; Your own local delivery; A pallet or freight service (a business Segment only); Other, written in as a numbered list; started by the Segment's reach; A fulfilment service retired 2026-12-23, owner's pick 01:38 UTC+2: it sends orders for you, so it is no way of sending; a saved tick shows until unticked, and its cost goes on a Logistics & Fulfilment partner card) where you send it; O29p From where? (Your shop, studio or workshop; Your market stall or event); O29s From where? (Your website; A marketplace or shop platform; An app store, only for software on a phone or tablet, N11: each names its Delivery channel, Website › Online Store, the Segment's marketplaces, the app store the household income points to; owner, 2026-12-22); O29w Where? (At your place; At their home or site; started by the activity code); O22 Which tool do you meet them on?; O21 How do you send the files? (not asked where every marketplace hands the files over: Fiverr, Upwork).
- **The reach note** under it: customers in several countries or anywhere online, and an Offering only given in person or picked up: "Add a live online session or delivery, or narrow where your customers are." (`offeringReachNote`).
- **Feeds:** the delivery channels (Questions 18: `RECEIVE`, `JourneySuggestions.ts`): Physical Delivery and its subchannels, Pallet / Freight, In Person › Market / Pop-up for a stall, In Person › Customer Location or Studio / Shop, In Person › Workshop / Class for a class, File Delivery, Online / Live; the GB13 online-selling Legal check; Support & Communication's In person and Video call ticks.
- **Named as the channel cards (owner, 2026-12-24, "At competitor's - yours does not match"; 2026-12-13, "Values, and texts should be the same"):** an option that names a delivery subchannel says it as the channel card does: Postal Service (O20), Email Attachment and Client Portal (O21), Live Stream (O22); they were sentence case until 2026-12-24. Saved ids stay.

### O15. How long until they have it?

- **Options:** Straight away; Within a week; One to four weeks; One to three months; Longer. **"i":** "From the order until they have it." People in the UK, a Physical product: "goods reach people without undue delay and within 30 days, unless you agree another time (Consumer Rights Act 2015, section 28)."
- **Kept:** a Digital product, Straight away; a Service on a subscription, none; a session, Straight away; a Physical product made before the order and sent by you: One to four weeks where customers are abroad, Within a week where a carrier sends it, else Straight away.
- **Feeds:** the Delivery card's Calendar Time: the band's upper end less the sending weeks (`SENDING_WEEKS`), a week at least.

### O40. Which shops sell it?

- **What it asks:** the businesses the organisation chooses to sell this Offering on to its customers (the owner, 2026-12-27 05:40 UTC+2: "This part examines how to find the customers. If someone finds one of the offering randomly in a store is different than where the organisation focus"). A shop, distributor or reseller that buys it to sell on is itself a business customer (the owner, 2026-12-27 05:35 UTC+2: "If that offering was selled to other shops, then the organisation and segment should not be B2B?"; retailers and wholesalers are intermediaries that buy to resell, OpenStax, *Principles of Marketing*, 17.2, opened 2026-12-24).
- **Control:** ticks. Left empty, the customers buy it from you. A start unticked to none stays none (`TICK_STARTS`).
- **Asked when:** a business Segment's Where do your customers buy? ticks From a shop or supplier, and the Type is chosen. A people Segment's card asks no shop: your own place is From where? (O29p) Your shop, studio or workshop, or Where? (O29w) At your place (`ownShopSells`), and a shop that stocks it is a business Segment of its own, with its own price.
- **Options:** Distributors or wholesalers; Resellers, online or in shops. Shops that stock it is the business Segment itself: a Segment in Wholesale and retail trade that buys directly makes the Wholesale Account (Questions 12, Box 4, 7).
- **Hidden where an earlier answer makes it impossible:** a Service, When is it made? After the order (O27) and How do they buy it? On a subscription (O28) hide Distributors or wholesalers (no stock to buy in volume). A saved tick no longer offered (Your own shop or studio, Shops that stock it, A space inside another shop, or any tick on a people Segment's card) stays shown, with its channel, until unticked; a saved Your own shop or studio drops once From where? or Where? names your place.
- **The order:** Distributors or wholesalers, then Resellers; a Digital product, Resellers first.
- **"i":** "The businesses that sell it on to your customers: each becomes a channel on Foundation & Engagement." · "Left empty, your customers buy it from you."
- **Start:** the answer of the Offering before it in the same Segment (its own or its start), where its options hold it.
- **Feeds:** Customer Engagement's channels at Purchase for this Offering (Questions 17, `JourneySuggestions.ts`): Distributors or wholesalers, Retail & Wholesale › Distributor; Resellers, Reseller; a saved tick its channel as before (Your own shop or studio, In Person › Studio / Shop; Shops that stock it, Retail Stockist or, for a business Segment, Wholesale Account; A space inside another shop, Concession / Shop-in-shop). A Service at your place and a Physical product picked up from your shop make In Person › Studio / Shop at Evaluation and Purchase (`ownShopSells`), and O38 is asked for them. The export, under each Offering.

### O39. How do they book it? (a Service that is booked)

- **Built 2026-12-24** (owner's go 2026-12-24 14:12 UTC+2, "Build the booking parr"; the plan "Booking an offering: which offerings need it and how people book", section 5, and the research behind it: the business's own booking page first, then the phone, Google's Book button, booking marketplaces and messages).
- **Control:** ticks, as many as apply.
- **Asked when:** a Service whose one sale (O25) is A session or visit, A course, or Hours or days of work, and How do they get it? (O29) ticks In a live online session or In person. A project, an amount of words, a retainer and a share are quoted or agreed once, and a Physical or Digital product is bought, so none of them is booked. A subscription still books each session. Asked only where more than one option is offered; one option left is kept and not asked; none, nothing is kept.
- **Options, each from the Segment's Where do your customers buy? (the Segment narrows the Offering, owner 2026-12-23 00:05 UTC+2):** On your booking page (Online); On {marketplace}, one tick each marketplace the Segment ticked that takes bookings for this end result (O34) (On a marketplace; `Marketplace.books`: MyTutor and Preply a skill; ClassBento, Eventbrite and Airbnb Services & Experiences a skill or an experience; Treatwell and Fresha an experience; Airtasker, TaskRabbit, Mad Paws, Rover and Pawshake a task), and a marketplace booked for in-person work only where O29 ticks In person; By phone, message or email (Directly from you); At your shop or studio (Where? (O29w) ticks At your place, alone since 2026-12-24 18:41 UTC+2 (the owner's go 2026-12-24 18:41 UTC+2, "Go on", on the check of the card's filtering); before, O40 had to tick Your own shop or studio too, and earlier the Segment's Your own shop or studio). Other shops, markets and fairs add no way to book: customers buy there on the spot. Fiverr, Upwork and the course marketplaces are ordered, not booked.
- **"i":** "Where customers book a time or a place. The Segment's Where do your customers buy? gives the options." · "A booking tool puts a Book button on your Google profile and on Instagram, and it opens your booking page."
- **Start:** On your booking page, where it is offered. A start unticked to none stays none (`TICK_STARTS`).
- **Feeds:** Customer Engagement's channels at Purchase, for this Offering (Questions 18, `JourneySuggestions.ts`): On your booking page, Website › Booking / Registration Page; a marketplace, its Marketplace subchannel; By phone, message or email, Phone & Messaging › Phone Call; At your shop or studio, In Person › Studio / Shop. It replaces the rule that made a Booking / Registration Page for every session or course (2026-11-15). The export, under each Offering.

### O38. How do you take payments?

- **Moved here from the Segment** (owner's pick 2026-12-23 23:22 UTC+2, "Move it to the Offering": "Asked beside "How do they pay?", only for Offerings sold directly by you, started from your last Offering's answer"). It was the Segment's Box 4, 8 (Questions 12); the option ids are kept, and a saved answer starts each of the Segment's Offerings once (`storageMigrations.movePaymentsToOfferings`: the retired Invoice reads as Invoice or purchase order and Bank transfer; an Offering's own answer stays).
- **Control:** ticks, as many as apply.
- **Asked when:** the Segment buys from you yourself: its Where do your customers buy? is empty or has Online, Markets, fairs & events or Directly from you, or this Offering's O40 ticks Your own shop or studio (`sellsDirectly`, `takesPayment`; on a marketplace or in other shops they take the payment, owner, 2026-12-14 09:25 UTC+2), and the Offering is not a download handed over only by a marketplace or an app store (O29s). A saved answer no longer asked is not shown. Not asked before the Type is chosen.
- **Options:** Credit / debit card; Digital wallets; Cash; Buy Now, Pay Later or financing; Invoice or purchase order; Bank transfer. Invoice or purchase order is not offered when the buyer is people (the Segment's frame); Cash is not offered where they buy online only (Online, with or without a marketplace; I2, 2026-12-19); Buy Now, Pay Later or financing is not offered where the Segment's customers are Minors. A saved tick no longer offered stays shown until unticked.
- **"i":** "The ways you take the money yourself, in your shop, on your website or by invoice. On a marketplace or in another shop, they take it for you." · "Digital wallets are for example Apple Pay, Google Pay and PayPal. Buy Now, Pay Later is for example Klarna and Afterpay." · "Invoice or purchase order is offered for business customers only. Buy Now, Pay Later is for adults." · "Each becomes a Direct Payment channel on Foundation & Engagement. The Offering before this one starts it; change it freely."
- **Start:** the answer of the Offering before it in the same Segment (its own or its start); for the first, Digital wallets where the Segment buys online and Invoice or purchase order where a manager signs off or a formal procurement decides (Who decides to buy, itself possibly a start: the Large size Enterprise or Public Sector sets starts Formal procurement). A start unticked to none stays none (`TICK_STARTS`).
- **Feeds:** O30's On invoice terms (offered only where O38 has Invoice or purchase order); Customer Engagement's Direct Payment channels at Purchase, for the Offerings that take each way (Card, Payment Link for Digital wallets and Buy Now, Pay Later, Cash, Invoice, Bank Transfer; none on a marketplace; Questions 17); the Business Plan's "Payments taken" line under the Segment, the ways its Offerings take; the export, under each Offering.

### O30. How do they pay?

- **Control:** radio. **"i":** "When the money comes in." On invoice terms adds the country's late payment rule (GB: interest at 8% over the base rate; IE: the Late Payment Directive's interest); a Digital product adds the free trial line.
- **Options by the Type:** Physical product: Before they get it; A deposit, then the rest (made after the order); When they get it (picked up or delivered yourself). Digital product: Before they get it; In instalments, or on a subscription After a free trial. Service, by O25 (N5): a project, Before they get it; A deposit, then the rest; In stages as the work is done; After they get it; an amount of words, hours or days, or a session, Before, A deposit or After; a course, Before, A deposit or In instalments; none chosen yet, the project's four. A Digital pack of credits, Before they get it. On invoice terms only where this Offering takes Invoice or purchase order (O38).
- **Start:** a project, A deposit, then the rest; else Before they get it. **Kept:** a marketplace, a one-off app store sale, a Physical subscription, a retainer or a Service on a subscription, Before; a share, After; otherwise the single option left. An app store subscription asks Before they get it or After a free trial (owner, 2026-12-22: Apple's and Google's introductory offers include a free trial).
- **Feeds:** After a free trial makes Samples & Trials › Free Trial at Discover and Evaluation for that Offering, or links the Offering to the card a Segment or Profile answer made, so the Sales Forecast's trial funnel ("Tried it") counts it (owner, 2026-12-22). The Revenue Stream's Payment Timing as a record: before or a free trial, Upfront; a deposit, Split; after or on invoice terms, Completion (invoice terms a month later); in stages or in instalments, Milestones on a charge paid once.

### O41. Which occasions do they buy for?

- **Built 2027-01-02** (owner's go 2027-01-02 17:30 UTC+2, "ok, start working on the proposal"; the proposal "Busy & quiet periods in the forecast", its seventh part; tailoring by Questions 2 s3.1).
- **Control:** ticks, up to three.
- **Asked when:** people buy (not a business Segment), the Segment's What makes them buy? ticks Sales, seasons or planned gifts, and no certain answer gives the occasion already: a subscription (O28), a retainer (O25), a Compliance purpose, a Minor end user (school terms), or a need bought out of habit or urgently (How do your customers usually decide to buy?). A saved answer stays shown until cleared (`occasionsAsked`).
- **Options:** Christmas; Black Friday & the sales; Thanksgiving (US and CA); Valentine's Day; Mother's & Father's Day; Birthdays; Weddings; A new baby; then the festivals of each religion the country's census counts as a group of its own (the chosen rule: no threshold), from the year's periods register (`legal/YearPeriods.ts`).
- **"i":** "The days or seasons that bring the buying. The Sales Forecast names their dates beside the busy months." · the country's festivals with their census shares · "Choose up to three."
- **Read by:** the demand pattern (`financial/demandPattern.ts`): Weddings make it Life-event-led on the country's marriages by month; Birthdays or A new baby, as the only occasions, make it Life-event-led and level (births change little from month to month); a gift occasion makes it Gift peak; the months line's "i" names each period's dates under Expected Sales (Questions 18 s3).

### O42. How often do they buy this kind of thing?

- **Built 2027-01-02** (the same go and proposal, its seventh part).
- **Control:** radio.
- **Asked when:** no certain answer gives how often: not a subscription, a retainer, a Compliance purpose or a business Segment, and not a Service sold as sessions or a course (their sessions give it). A saved answer stays shown until cleared (`oftenAsked`).
- **Options:** Every week; Every month; Every quarter; Twice a year; Once a year; Once only.
- **"i":** "How often people buy this kind of thing from anyone. It starts Comes Back on the Repeat customers of its Sales Forecast."
- **Read by:** the Sales Forecast's Repeat customers (`JourneySuggestions.ts`, `repeatMade`): an answer other than Once only makes the source, its Comes Back started from the answer (weekly, monthly, quarterly, semiannually, annually), and its channels those at Support & Follow Up. Once only makes none.

## Support & Communication (the Segment's, once in the Offerings dialog)

*Owner, 2026-12-17 ("Place the Tiles above the SUPPORT & COMMUNICATION"; the support channels proposal): how customers reach the business for help, how fast it replies and how it keeps in touch are the same for every Offering of a Segment, so they are asked once, as the Competitors dialog asks the Differentiation once. The Offerings dialog reads: its title, the Offering tiles and "+ Add Offering", then the section band **Support & Communication** (its "i": the same for every Offering of this Segment; each way to reach you becomes a channel at Support & Follow Up), its last part, with the three questions below, one band each (`DialogSectionBand`). They are saved on the Segment (`questions.help`, `reply`, `keep`; box `support` of `SEGMENT_QUESTIONS`). The Offering card has no Support & Communication box any more. Codes: Support, 1 to 3 (Questions 6).*

*Retired the same day:* **O7** "What help do you give after they buy?" (the relationship types now come from where customers reach you for help), **O16** "How fast do you reply?" and **O23** "How do you keep in touch after the sale?" (both moved here). **Saved answers move once** (`moveSupportToSegments`, storageMigrations.ts): the Segment's reply time is the fastest of its Offerings' O16; keeping in touch is the union of their O23 ticks ("Only when they get in touch" kept only when nothing else is ticked); the help ticks start from O7 (Guides & how-tos: Help centre / FAQ; automatic, personal or dedicated help: Email; Other: Other with the names); the relationship types O7 made stay on each Offering's Customer Relationships; the box's Notes join the Purchase & Delivery Notes.

### Support, 1. Where can customers reach you for help?

- **Control:** ticks, up to three (I10, 2026-12-19); ends in Other, written in as a numbered list; a name written under Other counts as one.
- **Asked when:** always. **The options follow the answers** (`segmentOptions`, `segmentHelpReach`): Phone, text or messaging apps, Email and Other always; one tick for each social platform the Profiles name, "Messages on Instagram" (C2, with the names written in), and for each community, "Your community on Slack" (C3) (owner's plan, 2026-12-17: "Messages on [each named social platform] · [each named community]"; built the same evening); Live chat or contact form, and Help centre / FAQ, where they buy online (Box 4, 7 has Online; I2, 2026-12-19); one tick for each marketplace they buy on, "Messages on Etsy" (Box 4, 7a); Video call for a business Segment or one that buys online; In person where they buy in a shop or at markets (Box 4, 7); both while where they buy is not answered yet. No Offering shapes this list (the direction rule, Questions 13 s9.1: owner, 2026-12-26 22:47 UTC+2). With no Profile yet, every option shows, the generic "Messages on social media", "Your community" and "Marketplace messages" among them. A tick saved on a place no longer named, or a generic one, stays shown until unticked. A tick on one place is saved as `social:Instagram`, `community:Slack`, `marketplace:Etsy`, and makes that place's channel alone.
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

- **Control:** ticks, up to three (I10, 2026-12-19; three since 2026-12-25, Plan A of the "max" limits, owner's go 00:45 UTC+2: a newsletter, offers by email and automatic emails are often one tool, so two left no room for posts or a personal note); "Only when they get in touch" stands alone; ends in Other, written in as a numbered list; a name written under Other counts as one. **Asked when:** always (I4, 2026-12-19: a founder plans how they keep in touch before opening; held back while Planning until then).
- **Options:** A newsletter · Offers & launches by email · Automatic emails (a thank-you, a reminder, a review request; added I4, 2026-12-19) · Posts on social media · Personal messages · Only when they get in touch · Other.
- **The "i" says:** How customers hear from you once they've bought: a newsletter, offers by email, posts or a personal note. · Only when they get in touch stands alone: ticking it clears the others. · Tick Other to write another. · Choose up to three. A name written under Other counts as one.
- **Connections:** *Read by (built):* at Support & Follow Up on Customer Engagement, Email › Newsletter, Email Campaign, Automated Email or Direct Email; posts on social media the Profiles' social platforms (C2); Other a channel of the Other category per name (Questions 17).


## Retired codes

Codes are permanent: a retired code is never used again (Questions 6 lists them). Retired 2026-12-22 (the plan "Offering cards"); saved answers are read once as today's (`answersRead`, `offeringTypes.ts`), then let go:
- **O1** What is it? (the forms; the Classes & events tick): the Type, and O34 with O25 (a class: A skill they learn, by the session or the course).
- **O2** Can your customers buy it today?: Ready From on the Sales Forecast, asked of every Offering; an Offering sells from the Opening Date's month, or from its Ready From where that is later.
- **O3** On what terms do they pay for it?: O25 and O28 (a licence, a seat; a subscription or pay as you go, access; a project, session or retainer as they were; commission, a share; pay as you go for a Service, hours).
- **O3b** When do they pay?: O30 (monthly: in stages, or before on a retainer; instalments for a Digital product).
- **O6** How do your customers receive it?: O29 (shipped, delivered; collected or in person, picked up; sent automatically, a download; online access, online).
- **O10** What do your customers need to give you?: O29w (their home or site, At their home or site).
- **O14** How is it offered?: O27 (made to order, After the order) and the Price Options.
- **O18** Conditions of sale: the Purchase & Delivery Notes and the Legal lines (the right to cancel for a Digital product and a Service, with the leisure services on a set date that have none, CCR reg 28(1)(h); VAT on digital sales abroad).
- **O24** Is it any of these kinds of product?: the activity code alone, with its "i" and the product safety lines (Questions 10, section 8).
- Earlier: O5, O7, O9, O11, O13, O16, O17, O23 (see Questions 6).

## What changes when an answer above changes

- A change of the Type changes every box's questions; answers of the other Type wait unseen and come back if the Type does.
- A change of O34 changes O25's options and order; a change of O25 changes the follow-ups (By what?, the pack, the sessions), the kept O28 and O30, O29's options and the Revenue Stream's Per.
- A change of O26 (resell) keeps O27; a change of O26s (the maker sends it) drops O20.
- A change of O28 asks or drops O28f, the free trial and O15.
- A change of O38 changes the start of the next Offering's O38, whether O30 offers On invoice terms, and the Direct Payment channels; a change of the Segment's Where do your customers buy? asks or drops O38 and changes its Cash.
- A change of O29 asks or drops its follow-ups and moves the suggested delivery channels.
- A change of the Segment's Where do your customers buy? asks or drops O40; a change of the Type, O27 or O28 changes its options and order; a change of O40 moves the shop channels at Purchase and the start of the next Offering's O40; a change of O29p or O29w moves the Studio / Shop channel and asks or drops O38.
- A change of O25, O29, O29w or O34, or of the Segment's Where do your customers buy? or its marketplaces, asks or drops O39 and changes its options; a change of O39 moves the booking channels at Purchase.
- A change of a Profile's E3 changes O8's options.
- A change of the activity codes changes the starts of O26, O31, O32, O34 and O29w, and narrows the Type, O31 and O32 and O34; an answer already chosen stays.
- A change of a Physical product's O31 changes O32's options and whether O36 is asked; a change of O32 or O36 changes O37's groups (and whether it is asked); a change of O32, O36 or O37 changes the safety lines and key dates of the Review (Questions 10, section 9), and the starts of O25, O27 and the order of O25m and O20.
- A change of the Organisation's country changes the "i" texts that name a law and the units of an amount.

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
