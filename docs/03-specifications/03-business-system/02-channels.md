# Business System: Channels (Foundation & Engagement)

Status: **specification**, written 2026-09-27, brought up to date with the app on 2026-12-18 ("Today" below). The requirement as written, with what the app does where it differs marked "as built"; where an older note and "Today" differ, "Today" is the app. The page is called Customer Engagement in the app; the order of the page's sections and how they are built are in `README.md` (Section 2); the requirement's old page numbers are listed in `README.md`.

**The Offering's answers since 2026-12-22** (the plan "Offering cards: Physical, Digital and Service"): O1, O2, O3, O3b, O6, O10, O14, O18 and O24 are retired, and the readers here read their successors: one sale (O25) and how they buy it (O28, O28f) for the terms, Customers Buy, Charged and Per; how they pay (O30) for the Payment Timing; how they get it (O29 and its follow-ups) for the channels; Ready From on the Sales Forecast for every Offering in place of O2. Questions 16, "Retired codes", maps each old answer to the new one; a mention of a retired code below is the design as it stood when written.

> **3. Business System — Section 2 (Customer Engagement), part 1 of 2; drawn on the page Foundation & Engagement, the Segment's Engagement subchapter.**
>
> **One page, Foundation & Engagement, 2026-11-19 (the owner's approved plan of 2026-11-18, step 2; owner, 2026-11-19 13:40 and 13:46; layout rules section 13):** Customer Engagement is the second subchapter of each Segment's chapter, Engagement (Channels & Journey, Customer's Relationship, Sales Forecast), beside its Business Foundation subchapter in one frame; its saved answer, keyed by the Segment's id, is as it was, and what it does when it opens is done for every Segment.
>
> Customer Engagement holds **Channels** (this section), then
> **Customer Relationships**, which references the Channels
> defined here.

## Contents

- [Today (2026-12-18)](#today-2026-12-18)
- [As built](#as-built)
- [1. Purpose](#1-purpose)
- [2. Relationship to the Foundation](#2-relationship-to-the-foundation)
- [3. Channel Card Structure](#3-channel-card-structure)
- [4. Information / References](#4-information--references)
- [5. Channel Structure](#5-channel-structure)
- [6. Available Channel Categories](#6-available-channel-categories)
  - [6.1 Which answers make each subchannel, and at which stages](#61-which-answers-make-each-subchannel-and-at-which-stages)
- [7. Adding a Channel](#7-adding-a-channel)
- [8. Channel Table](#8-channel-table)
- [9. Channel](#9-channel)
- [10. Links](#10-links)
- [11. Offerings](#11-offerings)
- [12. Journey Stage](#12-journey-stage)
- [13. Action](#13-action)
- [14. Journey Stage → Action Relationship](#14-journey-stage--action-relationship)
- [15. Multiple Actions](#15-multiple-actions)
- [16. Examples](#16-examples)
- [17. Design Principles](#17-design-principles)
- [18. Final UI Structure](#18-final-ui-structure)
- [19. Core Data Relationship](#19-core-data-relationship)
- [Channel resources table](#channel-resources-table)
- [Channel expenses (as built)](#channel-expenses-as-built)
- [The activity cards the channels make (2026-12-19)](#the-activity-cards-the-channels-make-2026-12-19)

## Today (2026-12-18)

How the channels work in the app on 2026-12-18 (main `0c4336c3`). The rules that make channels from the answers have one owner, Questions 17, section 5; the cost templates, Card structure, Part D, section 11; the fees, Questions 18 and [Settings](../07-settings/README.md#the-settings-screen).

- **Where.** Each Segment's Engagement subchapter: the Master Tile **Channels & Journey** opens the channels as tiles (or the five Journey Stages), each channel opening its subchannels as floated cards.
- **Categories.** Eighteen, closed, plus Other (section 6); Online Reviews added 2026-12-19 (I13). Each offers only the Journey Stages that fit it.
- **Made from the answers** (`withAnswerChannels`, `JourneySuggestions.ts`). Each named subchannel the Foundation's answers point to is made as the Segment's own, at every stage its answers give, with no add by hand: the Profiles' social media, communities and events (C2 to C4), the marketplaces and shops (Box 4, 7a and 7b), how they pay (not on a marketplace), how they compare options (D1), how each Offering is received, sent, booked or tried (O1, O6, O20 to O22), where customers reach you for help and how you keep in touch (Support & Communication). An answer of a category alone ("a video call", "messaging apps") stays a faded suggestion until the founder names it. An Offering's own answer makes a channel serving that Offering; a Segment's or Profile's answer, one serving All Offerings. A made subchannel the founder removes stays removed (offered again with All); one still untouched (no action, no link) goes when its answer goes.
- **Adds.** With All, every category and subchannel shows, faded where not used, with "+ Channel" and "+ Subchannel" (section 7 is the original requirement).
- **Every channel offered.** Physical Delivery and Retail & Wholesale, and the Free Sample subchannel, are offered whatever the Offerings (owner, 2026-12-27 11:57 UTC+2: "Do not do changes that I have not requested! bring them back.").
- **The subchannel card** (since 2026-12-19, the channels plan, Part C). Links (the activity card the subchannel made, "A. <activity>", opening it); Offerings (All Offerings or each; a subchannel serves an Offering once); Actions per Journey Stage (each row numbered 1., 2. in its subchannel only, the number on the cell's first line beside the words; no shared or cost tag and no line at the cell's edge, owner 2026-12-19 11:46-11:47 UTC+2); Notes (web addresses and anything else, where the old Links list stood). No Expenses and no Fees (owner, 2026-12-19 11:46 UTC+2: a fee is the fee card's on Infrastructure & Capability, read from Settings' Channel Fee Table). A Journey Stage the questions give the subchannel is a record, with no x and no dropdown, whoever made the subchannel (owner, 2026-12-19 11:46 and 14:12 UTC+2): the stages it was made with, the stages the answers suggest for its name, and a stage a suggestion of its category alone gives ("Online / Live" at Evaluation) on the first of the Segment's channels of that category used there (`answerStageSources`, JourneySuggestions.ts). A subchannel made by hand under an answer's name gains every stage its answers give, never losing its own (Lumen's Studio / Shop gained Support & Follow Up, its Direct Email Evaluation). Other stages are the founder's, added with the "+" and removed with their x. **Each stage has an "i"** (owner, 2026-12-19 14:12 UTC+2): what the stage is (the five channel phases of Osterwalder and Pigneur, *Business Model Generation*, 2010), "Made by your answers: ..." where the answers gave it, and on the first Discover or Purchase stage the Sales Forecasts that count its customers ("Sales Forecast of Handwoven Throws (Visitors) counts the customers it brings.", each a link; was "Counted in ..." under the Offerings) or "No Sales Forecast counts the customers it brings yet.". **A subchannel the answers made has no x** on its card (owner, 2026-12-19 14:12 UTC+2): it goes when its answer does; one the founder made keeps its x. **Online Reviews › Review Sites** names its review sites in its title's "i" (owner, 2026-12-19 14:12 UTC+2), not as a list on the card. A subchannel removed is simply gone: no "Removed" list and no Restore (owner, 2026-12-19 11:46 UTC+2); its key stays dismissed so the answer does not make it again, and the founder may add it again by hand.
- **Actions made from the answers.** Where customers share what they buy, Customer Referral at Support & Follow Up carries "Ask for a photo or review after each sale" and "Invite them to refer a friend".
- **Customer Sources.** Each Offering's Sales Forecast sources are made from the channels serving it (one first source by how it is bought, Referrals, Repeat customers; Questions 17, 7.5).
- **A channel's "i" says what it is, alone** (owner, 2026-12-19 14:12 UTC+2: "each channel should presents only its own"); a channel not chosen yet lists every category. **The Journey dialog's table** (Channels & Journey by Journey): a channel's or subchannel's name stands on two lines at most (the column at least as wide as the name's longer half), and the funnel at the title holds the view (Table or Tiles), the table's text size (the Inventory's two smaller ones) and the channels shown (owner, 2026-12-19 14:12 UTC+2).
- **The channels plan, Part A (2026-12-19).** Where they buy is up to three places; Evaluation is carried by five more answers; every channel-making question has a limit; keeping in touch is asked from the start; Online Reviews › Review Sites lists the review sites. The rules: Questions 17, "The channels plan, Part A"; the questions: Questions 12 and 13.
- **Activity cards (the channels plan, Part B, 2026-12-19).** Each subchannel makes, by itself, one of ten activity cards, the work it needs (section "The activity cards the channels make"). The channels make no Resource, Partner or Supplier card; the founder makes those, and a fee card costed as a share of revenue links its channels ("+ Link a channel").
- **Journey Stages from the answers, kept in step.** The stages a subchannel's answers give are added and kept as the answers change (a stage the answers no longer give goes while it holds no action); a stage the answers give has no x; the founder adds any other stage the category supports.

## As built

**The page as tiles (2026-11-12, Questions 17, section 3, step one).** Each Segment is one chapter, in its colour, named with the Segment, of four Master Tiles: Channels (this section: the channels as tiles, each opening its subchannels), Relationships, Sales Forecast and Channel Costs (the channel resources table). Each opens its section, as described below, in a dialog; the section's help is the "i" beside the dialog's heading. The three reference columns are no longer on the page (Page 1 holds them). Customer's Relationship and Sales Forecast open one card tile per Offering, each opening the Offering's block as a floating card; Channel Costs is a report at the Inventory's size, with the Inventory's frame (Questions 17, section 3). The page follows the Foundation: the Channels dialog's one grid of channels shows, faded, the channels and subchannels suggested stage by stage, Relationships a type, Sales Forecast its rows, each with an Add and the Page 1 answer it comes from (Questions 17, section 3, "Built"; `JourneySuggestions.ts`). No question, field or saved key changed.

**As built, 18:41 (2026-11-12; Questions 17, section 3, "The owner's points of 18:41").** The first tile is **Channels & Journey**; its dialog places its tiles by Channels or by Journey Stages, and every subchannel a tile lists is a link to its card. The Master Tiles' long titles stand on two lines (layout rules 9). The relationship and demand cards are the Offering card's own make. **Channel Costs** opens the Inventory in its Channel Costs set-up (the Infrastructure & Capability specification, section 8).

**As built, 19:54 (2026-11-12; Questions 17, section 3, "The owner's points of 19:54").** Each chapter holds three large Master Tiles (Channels & Journey, Customer's Relationship, Sales Forecast); the Channel Costs tile is gone (the channel expenses are the Inventory's, on Infrastructure & Capability). The page has no Sections rail. Each dialog's head offers From your answers or All; with All the adds are on the tiles. A stage's dialog is a table first.

**As built, Channels That Bring Them (2026-11-12; Questions 17, section 3).** Each Customer Source names its channel (the Segment's channels); an Offering's Channels That Bring Them are its sources' channels, shown read only, each a link to its channel. Since 2026-12-19 they stand on each source card as its Links. The ticks saved before are read but no longer shown.

**As built, 23:16 (2026-11-12; Questions 17, section 3).** A relationship type is a box of the card with its x on its light title band. What the Foundation suggests -- a relationship type, a Customer Source -- is a faded line on the Offering's tile that adds it and opens the card; the cards carry no add.

**As built, 00:27 to 00:31 (2026-11-13; Questions 17, section 3).** An Offering's relationship types are made from the Foundation and Identity answers (Questions 17's table of mappings), never none (Personal Assistance where none points); a removed one stays removed, and its x shows while the Offering has two or more. The relationship card puts the stages in three columns (Journey Stage, Goals, Approach); the Demand card puts short fields side by side; the Journey Stages table reads Channel, Subchannel, Offerings, Actions.

**As built, 04:58 (2026-11-13; Questions 17, section 3).** Customer's Relationship shows a tile per Offering, each opening a dialog of its relationship types (a card tile each); a type's tile opens its card, whose stage columns are parted by vertical lines.

**As built, 05:23 (2026-11-13).** A stage's table groups its rows by channel: a channel of several subchannels is one merged cell over them (a., b.), striped by group, and every cell wraps so the actions take most of the width (layout rules 12).

**As built, 11:44 (2026-11-13; Questions 17, section 3).** The stage's table has no frame, its Table / Tiles choice on the title's row, its last column "Actions", no letters; every text wraps, the short columns as wide as their words. The relationship card's Journey Stage and Goals columns are tight, the Approach takes the rest. The suggested Customer Sources on a Sales Forecast tile show with All only.

**As built, 12:32 (2026-11-13; Questions 17, section 3).** The stage's table has no lines, edge to edge of its dialog. A Customer Source's x is in the card's x column; a relationship type's card opens with its number, name and x.

**As built, 13:56 (2026-11-13; Questions 17, section 3).** The subchannels the Foundation's answers name are made as the Segment's own (a removed one stays removed; All offers it again). The stage table has unbroken column lines, lines between a channel's subchannels, cells at the top, and ends with its last row. A Customer Source's choices are narrowed by the earlier answers.

**As built, 16:12 and 16:35 (2026-11-13; Questions 17, section 3).** Channels & Journey; a stage's actions numbered in each row with lines between them; each Offering in Sales Forecast a tile opening its dialog, Expected Sales a section of it and each Customer Source a nested tile.

**As built, 16:50 (2026-11-13; Questions 17, section 3).** The suggestion rules of Questions 17 (media and reviews, Buy Now, Pay Later, the marketplace, D2, O7 None, Repeat customers); Customers Buy read from the Offering's terms (O3), asked only where they leave it open.

Section 1 is "1. Customer Channel" in each Segment's Engagement subchapter (the page, its editor and the sections that follow are in `03-customer-relationships.md`, "As built"; the layout is `08-design/02-layout-rules.md`, section 11). The reference header of section 4 is the card's three reference columns (Segment, Profiles, Offerings), always shown. The channels are a four-column table (Channel, Offerings, Journey Stage, Action) with each channel's Links under its name (an optional field: the "Links" tick opens a numbered list of links, placeholder "Link"). Channels are grouped under their category, drawn once, in the fixed category order; each category carries a fold arrow and its channels sit a step in from it, and channels keep their numbers when a category is folded. Actions are stored by Journey Stage (`Record<stageId, string[]>`), so unticking a stage hides its Actions without deleting them.

## 1. Purpose

Design and develop the **Channels** section: Section 1 of Page 2, Customer Engagement, of the Business System.

The Channels section defines **how the organisation reaches, communicates with, sells to, delivers to, and supports customers** throughout the customer journey.

Channels should be defined based on the relevant **Customer Segments, Customer Profiles, and Offerings** from the Foundation (Page 1).

The section should remain practical and easy to use for early-stage organisations and small teams. It should help the user determine:

- Which channels are relevant.
- Which offerings each channel supports.
- At which customer journey stages each channel is used.
- What action is performed through the channel at each stage.

---

## 2. Relationship to the Foundation

The Channels section uses information already defined in the Foundation (Page 1):

**Customer Segment → Customer Profiles → Offerings → Channels**

The Channels section should reference this information rather than duplicate it.

The user must be able to access the relevant source information through links.

The Channels section should not require the user to re-enter the Foundation information.

---

## 3. Channel Card Structure

Each Customer Channel Card should contain two main areas:

1. **Information / References**
2. **Channels**

---

## 4. Information / References

> **Superseded (as built, 2026-11-12):** the three reference columns are no longer on the page; Page 1 holds the Segment, Profiles and Offerings, and the channels open as tiles and floated cards ("As built" above). Kept as the requirement's record.

### Header

Display:

**Information / References ⓘ**

Help text for the top information icon:

> Visit the Foundation (Page 1) to fill the below information.

This section is a reference area, not a second input form.

---

### Three Equal Columns

Create three equal-width columns:

| Customer Segment | Customer Profiles | Offerings |
|---|---|---|

Display the relevant linked information from the Foundation.

#### Customer Segment

Show the selected Customer Segment name as a link.

Under it display:

**Relative Information ⓘ**

When the user selects the information icon, show:

- Where does he live, work or operate?
- What influences purchasing decisions?
- What type and size of organisation does he work in, if any?

The actual relevant information should be displayed underneath the title where appropriate.

---

#### Customer Profiles

Show the selected Customer Profile names as links.

Under them display:

**Relative Information ⓘ**

Information help:

- Who is he, and what are his education, interests and background?
- Where does he look for activities and connect with others?
- How does he discover, compare and choose solutions?

---

#### Offerings

Show the selected Offering names as links.

Under them display:

**Relative Information ⓘ**

Information help:

- What does he need to know before choosing the offering?
- Where and how will the customer purchase, pay for, and receive it?
- What support or communication will the customer need afterwards?

---

## 5. Channel Structure

Channels should use a nested hierarchy:

**Channel Category → Specific Channel**

The category is a container and should not be repeated for every row.

Example:

```text
Social Media
    ↳ LinkedIn
    ↳ Instagram
```

Not:

```text
Social Media | LinkedIn
Social Media | Instagram
```

The category should appear once, with its channels nested underneath.

---

## 6. Available Channel Categories

Provide a conservative predefined list of channel categories.

As built (2026-12-19, Online Reviews added by the channels plan, I13; one table, `channelCategories.ts`, read by the pickers, their "i", the tests and the documents), in this fixed order, each with its subchannels and the Journey Stages it offers:

| # | Category | Subchannels | Journey Stages |
|---|---|---|---|
| 1 | Social Media | Instagram, Facebook, LinkedIn, YouTube, TikTok, Pinterest, X (Twitter) | Discover, Evaluation, Support & Follow Up |
| 2 | Community | Facebook Group, Discord, Reddit, Slack, Meetup | Discover, Evaluation, Support & Follow Up |
| 3 | Website | Main Website, Online Store, Landing Page, Booking / Registration Page, Contact Page, Live Chat, Help Centre / FAQ | all five |
| 4 | Marketplace | Etsy, Folksy, Not On The High Street, Wolf & Badger, Amazon, eBay, OnBuy, Trade Me, TikTok Shop, Faire, Bandcamp, CGTrader, Envato, Creative Market, Redbubble, Amazon KDP, Apple Books, Kobo, Leanpub, Steam, itch.io, Apple App Store, Google Play, Gumroad, MyTutor, Preply, ClassBento, Eventbrite, Airbnb Services & Experiences, Udemy, Skillshare, Domestika, Tes, Teachers Pay Teachers, Fiverr, Upwork, PeoplePerHour, Freelancer.com, Airtasker, TaskRabbit, Treatwell, Fresha, Mad Paws, Rover, Pawshake (one list with the Segment's marketplaces, `Marketplaces.ts`, K1 2026-12-23; Vimeo On Demand and Substack, not marketplaces, removed 2026-12-24) | Discover, Evaluation, Purchase, Delivery, Support & Follow Up ("Marketplace messages", where they reach you for help) |
| 5 | Online Reviews | Review Sites (its card lists Google and the competitors' review sites that fit: Questions 17, "The channels plan, Part A") | Discover, Evaluation, Support & Follow Up |
| 6 | In Person | Studio / Shop, Market / Pop-up, Trade Fair / Exhibition, Workshop / Class, Event / Talk, Sales Visit, Customer Location, Pickup / Collection | all five |
| 7 | Email | Direct Email, Newsletter, Email Campaign, Automated Email | Evaluation, Purchase (an order taken by email, where customers buy directly from you; 2026-12-19), Delivery, Support & Follow Up |
| 8 | Phone & Messaging | Phone Call, Text / SMS, WhatsApp, Viber, Telegram | Evaluation, Purchase, Support & Follow Up |
| 9 | Online / Live | Zoom, Google Meet, Microsoft Teams, Live Stream | Evaluation, Delivery, Support & Follow Up |
| 10 | Direct Payment | Card, Cash, Bank Transfer, Payment Link, Invoice | Purchase |
| 11 | File Delivery | WeTransfer, Google Drive, Dropbox, OneDrive, Email Attachment, Client Portal | Delivery |
| 12 | Physical Delivery | Courier, Postal Service, Local Delivery, Pallet / Freight | Delivery |
| 13 | Retail & Wholesale | Retail Stockist, Distributor, Wholesale Account, Reseller, Concession / Shop-in-shop | Discover, Evaluation, Purchase, Delivery |
| 14 | Referral & Affiliates | Referral Partner, Affiliate, Influencer / Ambassador, Customer Referral | Discover, Evaluation, Purchase, Support & Follow Up (a Customer Referral asked for after the sale, "how they share what they buy") |
| 15 | Advertising | Newspaper / Magazine, Radio, TV, Billboard / Outdoor | Discover, Evaluation |
| 16 | Print & Mail | Flyers / Posters, Direct Mail, Catalogue / Brochure | Discover, Evaluation, Support & Follow Up |
| 17 | Samples & Trials | Free Sample, Free Trial, Demo, Taster Session / Free Class | Discover, Evaluation |
| 18 | Other | (the name the founder types) | all five |

Every category's list ends in **Other**, which takes a name typed by the founder. Online Reviews came with the channels plan (owner, 2026-12-19 03:20 UTC+2): one subchannel for every review site, as Messaging apps is one for WhatsApp, Viber and Telegram. Phone & Messaging, Live Chat and Help Centre / FAQ came with the support channels (owner, 2026-12-17); Advertising, Print & Mail and Samples & Trials with the traditional ways of being found (owner, 2026-11-16 17:38).

**The app stores** (owner, 2026-12-22 22:16-22:40 UTC+2): Apple App Store and Google Play are Marketplace subchannels, as third-party platforms where customers discover, buy and receive an app. Each charges 15% to a small developer (Apple Small Business Program; Google Play on the first US$1M a year), their fee row in the Channel Fee data; their activity is A2 Online representation, as every marketplace's; their fee card is a Platforms & Payments supplier. **Third-party Fulfilment** reads "An outside provider, or your maker or supplier, stores, prepares and ships your products.": the maker or supplier who sends an order to the customer acts as the outside provider (owner, 2026-12-22 21:50 UTC+2).

**Whatever the Offerings** (owner, 2026-12-27 11:57 UTC+2: "Do not do changes that I have not requested! bring them back."): every channel and subchannel is offered, Physical Delivery, Retail & Wholesale and Free Sample among them, whatever each Offering's Type and form.

Do not allow unlimited custom categories unless explicitly required by the implementation.

The categories are intentionally limited to cover the main ways small organisations reach and serve customers.

### 6.1 Which answers make each subchannel, and at which stages

(Owner, 2026-12-19 16:28-16:36 UTC+2: "Channel cards are generated by the answer", "A channel card could have been created by more than 1 source", "There should be a document showing which questions generate each subchannel and which stages. Also, which stages covered by each subchannel." The rules are `journeySuggestions` in `JourneySuggestions.ts`; this table reads them. The stages a subchannel can cover are its category's, in the table above.)

**How a subchannel card follows its answers:**

1. The answers make the subchannel card. One subchannel can be made by more than one answer, each giving it one or more stages.
2. Each stage an answer gives is on the card from the start, as a record: no dropdown and no ×. Its "i" says what the stage means and which answers gave it.
3. The **+** beside "Actions per Journey Stage" shows only while the subchannel can cover a stage it does not have yet. Otherwise it is hidden.
4. The founder presses **+** to add another stage. With two or more stages left, the new stage is a dropdown of those stages only. With one left, the stage is added as a record with its ×, and the **+** goes.
5. A stage the founder added keeps its ×, on the same row as its name and its "i" (owner's screenshot, 2026-12-19 21:52 UTC+2). Stages always stand in journey order: Discover, Evaluation, Purchase, Delivery, Support & Follow Up, wherever one is added. On a card the answers made, removing the answer takes away the stages it gave, and the card too while it has no action or note.
6. An answer that names only a category ("Social Media", "Community", "Online / Live", "File Delivery", "Physical Delivery", "Website", "Marketplace") makes no card. It waits for the founder to name the subchannel, then its stage is a record on the first subchannel of that category that uses it.

**The answers, by subchannel** (Segment = the Segment card; Profile = a Profile in it; Offering = an Offering card):

| Category | Subchannel | Made by (question: answer) | Stage it gives |
|---|---|---|---|
| Social Media | Each platform the Profiles use (Instagram, Facebook, LinkedIn, YouTube, TikTok, Pinterest, X (Twitter), or a name under Other) | Profile, "Which social media does {s} use?": the platform | Discover |
| | | The same, while a Profile compares options (any "How does {s} compare options?" answer, or the Segment's buying path "researcher") | Evaluation |
| | | Segment, "Where can customers reach you for help?": Messages on social media, or Messages on that platform | Support & Follow Up |
| | | Segment, "How do you keep in touch after the sale?": Posts on social media | Support & Follow Up |
| Social Media | (category only) | Segment, "Where do your customers discover new products?": Feeds, ads & marketplace suggestions | Discover |
| Community | Each community the Profiles belong to (Facebook Group, Discord, Reddit, Slack, Meetup, or a name under Other) | Profile, "Which communities does {s} belong to?": the community | Discover |
| | | The same, while a Profile compares options | Evaluation |
| | | Segment, "Where can customers reach you for help?": Your community | Support & Follow Up |
| Community | (category only) | Segment, discover: Online communities / forums | Discover |
| Website | Main Website | Segment, discover: Search engines / maps | Discover |
| | | Profile, compare: Your website | Evaluation |
| | | Segment, "Where do your customers buy?": Online, where every Offering is a service | Purchase |
| | | Segment, where they buy: Directly from you, where the Main Website is already made | Purchase |
| Website | Online Store | Segment, where they buy: Online, where an Offering is a physical or digital product | Purchase |
| | | Offering, "How do they get it?": They download it, then "From where?": Your website | Delivery |
| Website | Landing Page | Segment, discover: Feeds, ads & marketplace suggestions | Discover |
| Website | Booking / Registration Page | Offering, "How do they book it?": On your booking page (since 2026-12-24; before, every Service sold by the session or the course) | Purchase |
| Website | Contact Page | Made wherever the Main Website is made | Evaluation |
| | | Segment, help: Live chat or contact form | Support & Follow Up |
| Website | Live Chat | Segment, help: Live chat or contact form (offered, faded: made only when pressed) | Support & Follow Up |
| Website | Help Centre / FAQ | Profile, "How much help does {s} want before buying?": Works it out alone, where they buy online | Evaluation |
| | | Segment, help: Help centre / FAQ | Support & Follow Up |
| Website | (category only) | Offering, "How do they get it?": They use it online (the founder names the page) | Delivery |
| Marketplace | Each marketplace they shop on (the 19 of s6, the two app stores where an Offering is a phone or tablet app, or a name under Other) | Segment, "Which marketplaces do your customers shop on?": the marketplace | Purchase |
| | | The same, with discover: Feeds, ads & marketplace suggestions | Discover |
| | | The same, with a Profile comparing by "Reviews and recommendations online" | Evaluation |
| | | The same, with help: Marketplace messages, or Messages on that marketplace | Support & Follow Up |
| | | Offering, "How do they get it?": They download it, then "From where?": A marketplace or shop platform (each marketplace the Segment names, for that Offering) | Delivery |
| Marketplace | Apple App Store, Google Play | Offering, "How do they get it?": They download it, then "From where?": An app store. The Segment's household income picks the store: 4 or 5, the Apple App Store, Google Play offered (faded); 1 or 2, Google Play, the Apple App Store offered (faded); 3 or not answered, both (owner, 2026-12-22 22:40 UTC+2) | Delivery |
| Marketplace | (category only) | Segment, where they buy: On a marketplace | Purchase |
| Online Reviews | Review Sites | Segment, discover: Media, reviews & comparison sites | Discover |
| | | Profile, compare: Reviews and recommendations online | Evaluation |
| In Person | Studio / Shop | Segment, discover: Seeing it in person / passing by | Discover |
| | | Offering, "Which shops sell it?": Your own shop or studio (for that Offering; the Segment's own shop until 2026-12-24) | Evaluation, Purchase |
| | | Profile, compare: Seeing or trying it in person (unless they buy only at markets) | Evaluation |
| | | Offering, "How do they get it?": In person, "Where?": At your place; a Physical product picked up from your shop | Delivery |
| | | Segment, help: In person | Support & Follow Up |
| | | Segment, where they buy: Directly from you, with help In person | Purchase |
| In Person | Market / Pop-up, Trade Fair / Exhibition | Profile, "Which events does {s} attend?": that event | Discover |
| In Person | Market / Pop-up | Offering, "How do they get it?": They pick it up from you, "From where?": Your market stall or event | Delivery |
| | | Segment, where they buy: Markets, fairs & events (the Profiles' markets and fairs, else Market / Pop-up) | Evaluation, Purchase |
| | | Profile, compare: Seeing or trying it in person, where they buy only at markets | Evaluation |
| In Person | Workshop / Class | Profile, events: Workshop / Class | Discover, Evaluation |
| | | Offering, "How do they get it?": In person at your place, for a class or a course | Delivery |
| In Person | Event / Talk | Profile, events: Event / Talk | Discover |
| In Person | Sales Visit | Segment, discover: Sales calls or tenders | Discover |
| In Person | Customer Location | Offering, "How do they get it?": In person, "Where?": At their home or site | Delivery |
| In Person | Pickup / Collection | Offering, "How do they get it?": They pick it up from you | Delivery |
| Email | Direct Email | Profile, compare: A quote or proposal | Evaluation |
| | | Profile, help before buying: Likes a little guidance, or Needs a formal demonstration or proposal | Evaluation |
| | | Segment, "Who decides to buy?": Several departments check, or Formal procurement | Evaluation |
| | | Segment, help: Email | Support & Follow Up |
| | | Segment, keep in touch: Personal messages | Support & Follow Up |
| | | Segment, where they buy: Directly from you, with help Email | Purchase |
| Email | Newsletter | Segment, keep in touch: A newsletter | Support & Follow Up |
| Email | Email Campaign | Segment, keep in touch: Offers & launches by email | Support & Follow Up |
| Email | Automated Email | Segment, keep in touch: Automatic emails | Support & Follow Up |
| Phone & Messaging | Phone Call | Profile, compare: A phone call | Evaluation |
| | | Profile, help before buying: Wants to talk to a person (a Segment of people) | Evaluation |
| | | Segment, help: Phone, text or messaging apps | Support & Follow Up |
| | | Segment, where they buy: Directly from you, with help by phone | Purchase |
| Phone & Messaging | Text / SMS, WhatsApp | Segment, help: Phone, text or messaging apps (offered, faded: made only when pressed) | Support & Follow Up |
| Online / Live | (category only; the founder names Zoom, Google Meet, Microsoft Teams or Live Stream) | Profile, compare: A video call; help before buying: Wants to talk to a person (a business Segment); Segment, who decides: A manager signs off | Evaluation |
| | | Segment, help: Video call | Support & Follow Up |
| | | Offering, "How do they get it?": In a live online session | Delivery |
| Online / Live | Zoom, Google Meet, Microsoft Teams, Live Stream | Offering, "Which tool do you meet them on?": that tool | Delivery |
| Direct Payment | Card, Payment Link, Cash, Invoice, Bank Transfer | Segment, "How do you take payments?": Credit / debit card, Digital wallets or Buy Now, Pay Later (Payment Link), Cash, Invoice or purchase order, Bank transfer, only where they buy from you yourself | Purchase |
| Direct Payment | Invoice | Segment, who decides: Formal procurement, where they buy from you yourself | Purchase |
| File Delivery | Email Attachment, WeTransfer, Google Drive, Dropbox, OneDrive, Client Portal | Offering, "How do you send the files?": that way | Delivery |
| File Delivery | (category only) | Offering, "How do they get it?": They download it (until "From where?" names the place), or Sent by you online; send the files: A download link | Delivery |
| Physical Delivery | Courier, Postal Service, Local Delivery, Pallet / Freight (a business Segment) | Offering, "How is it sent?": that way | Delivery |
| Physical Delivery | (none) | Offering, "Who sends it to your customers?": The maker, or Your supplier; "How is it sent?": A fulfilment service. No channel: the maker makes, packs and sends it, its price covering all of it; the customer meets only the parcel (owner, 2026-12-23 01:16-01:20 UTC+2: "A Third-party Fulfilment should not create a channel card", "Just disconnect the Third-party Fulfilment with the channels"; Third-party Fulfilment removed from the list) | — |
| Physical Delivery | (category only) | Offering, "How do they get it?": Delivered to them, until "How is it sent?" names the way | Delivery |
| Retail & Wholesale | Retail Stockist (Wholesale Account for a business Segment), Concession / Shop-in-shop, Distributor, Reseller | Offering, "Which shops sell it?": that kind of shop, for that Offering (the Segment's 7b until 2026-12-24); Segment in Wholesale and retail trade, where they buy: Directly from you, Wholesale Account | Purchase |
| Referral & Affiliates | Customer Referral | Segment, discover: Friends, family & colleagues | Discover |
| | | Profile, compare: What other people recommend | Evaluation |
| | | Segment, "How do your customers share what they like?": They post it publicly, or They tell friends and family | Support & Follow Up |
| Referral & Affiliates | Influencer / Ambassador | Segment, discover: Creators / influencers / experts | Discover |
| Referral & Affiliates | Referral Partner | Segment, discover: Partner businesses | Discover |
| Referral & Affiliates | Affiliate | Segment, discover: Affiliate sites / blogs | Discover |
| Advertising | Newspaper / Magazine, Radio, TV, Billboard / Outdoor | Segment, discover: Adverts in newspapers, magazines, radio or TV, then "Where do they see adverts?": that place | Discover |
| Print & Mail | Flyers / Posters | Segment, discover: Flyers or posters | Discover |
| Print & Mail | Direct Mail | Segment, discover: Letters or catalogues in the post | Discover |
| Print & Mail | Catalogue / Brochure | Profile, compare: A catalogue or brochure | Evaluation |
| Samples & Trials | Free Sample, Free Trial, Demo, Taster Session / Free Class | Segment, discover: Free samples, tasters or trials (each Offering's own way to try it: a product a Free Sample, a digital one a Free Trial, a class a Taster Session, else a Demo) | Discover |
| | | Profile, compare: that way to try it | Evaluation |
| | | Segment, who decides: The team agrees (each Offering's own way) | Evaluation |
| Samples & Trials | Free Trial | Offering, "How do they pay?": After a free trial (that Offering's card; the trial runs where they get it) | Discover, Evaluation |
| Other | The name written under Other | Segment, discover, help or keep in touch: Other, with a name | Discover, or Support & Follow Up |

No answer makes Email at Delivery, Phone & Messaging at Purchase other than directly from you, Viber or Telegram (the founder adds them). "Events / trade shows" under discover makes none: the Profiles' events do.

---

## 7. Adding a Channel

> **Superseded (as built, 2026-11-16 16:31; Questions 17, section 5):** the channels come from the Foundation's answers, with no add of their own in From your answers; with All, "+ Channel" and "+ Subchannel" add any other ("Today" above). Stripe is no longer a subchannel: a payment processor is an expense card on a payment subchannel. Kept as the requirement's record.

Provide:

**+ ADD CHANNEL**

When adding a channel, the user should first select or specify the **Channel Category**, then define the specific channel.

Examples:

```text
Social Media
    ↳ LinkedIn
    ↳ Instagram

Marketplace
    ↳ Gumroad

File Delivery
    ↳ WeTransfer
    ↳ Client Portal

Direct Payment
    ↳ Stripe
    ↳ Bank Transfer
```

The same category may contain multiple specific channels.

---

## 8. Channel Table

Each channel should contain the following fields:

| Channel | Offerings | Journey Stage | Action |
|---|---|---|---|

As built, the table has these four columns. A channel's **Links** (optional: the "Links" tick opens a numbered list of destinations or access points) sit under its name in the Channel cell, not in a column of their own. A channel has a × to remove it (not on the last channel).

Do not include a separate **Purpose / Description** column.

The purpose of the channel is incorporated into the Action.

---

## 9. Channel

Display the specific channel name.

Examples:

- LinkedIn
- Instagram
- Gumroad
- Website
- Email
- WeTransfer
- Client Portal
- Stripe
- Bank Transfer

The category should be displayed once above its nested channels.

---

## 10. Links

**Since 2026-12-19 (the channels plan, C2).** A subchannel card's Links is a line to the activity card the subchannel made, "A. <activity>", opening it on Infrastructure & Capability; web addresses, profile handles and email addresses are typed in the card's **Notes** (the old list of links, saved under `links`, is read once into the Notes, one line each). The requirement as first written follows, for the record.

The Links field stored the actual destination or access point for the channel: a social profile, community, website, product, payment, file-delivery or client-portal URL, or an email address; a channel could hold more than one.

---

## 11. Offerings

Allow the user to associate one or more Offerings with the channel.

An Offering may be connected to multiple channels.

A channel can never be without Offerings: a new channel carries "All Offerings" by default, the last remaining Offering cannot be removed (it can only be changed to another), and a saved channel with none is read as "All Offerings".

Examples:

```text
LinkedIn
→ Practical Guide
→ Digital Resource Pack

Gumroad
→ Practical Guide
→ Digital Resource Pack
```

The field should use the Offerings defined in the Foundation.

Do not allow users to create duplicate Offering records inside Channels.

---

## 12. Journey Stage

Journey Stage determines **where in the customer journey the channel is relevant**.

A channel may support more than one Journey Stage.

Use these five stages:

1. **Discover** (labelled "Discover" in the app; the stored id stays `discovery`)
2. **Evaluation**
3. **Purchase**
4. **Delivery**
5. **Support & Follow Up**

Do not combine Purchase and Delivery.

Payment and delivery may happen through completely different channels.

For example:

```text
Stripe
→ Purchase

WeTransfer
→ Delivery
```

A single channel may also support multiple stages.

Example:

```text
Client Portal
→ Evaluation
→ Purchase
→ Delivery
→ Support & Follow Up
```

Journey Stage must therefore support **multiple selections per channel**.

### 12.1 What each stage means (as built, 2026-12-19)

This section owns the meaning of the five stages (owner, 2026-12-19 22:38 UTC+2). The app says each meaning in the stage's "i" on a subchannel's card (`STAGE_MEANINGS`, BusinessEngagementModel.ts); the stages, their order and their names are `BUSINESS_JOURNEY_STAGES` (engagementReaders.ts). The five are the five channel phases of the Business Model Canvas, one for one: Awareness, Evaluation, Purchase, Delivery, After sales (Osterwalder and Pigneur, *Business Model Generation*, 2010; reference CHN-09). Official guides name the journey in more steps (business.govt.nz: trigger, researching, shortlisting, choosing, buying, follow-up, CHN-01; the Open University: problem recognition, information search, evaluation of alternatives, choice, post-purchase evaluation, CHN-02); none of them gives Delivery a step of its own, which is why the app follows the Canvas (Questions 17 s7.2, decided 2026-11-03).

| Stage (stored id) | What it means (the stage's "i") | What it covers | Canvas phase | Categories usually there (s6) | The answers that give it (s6.1) |
|---|---|---|---|---|---|
| **Discover** (`discovery`) | Where people first hear of you and your Offerings. | The first contact: being seen, found or recommended before they look at you closely. Business.govt.nz's trigger, the Open University's problem recognition. | Awareness (promotion) | Social Media, Community, Website, Marketplace, Online Reviews, In Person, Retail & Wholesale, Referral & Affiliates, Advertising, Print & Mail, Samples & Trials, Other | How they discover you, where they see adverts, the marketplaces they discover you on (Segment); the social media, communities and events of the Profiles (Profile c2, c3, c4); a landing page |
| **Evaluation** (`evaluation`) | Where they weigh up your Offering against others before they choose. | Researching and shortlisting: reviews, comparisons, questions, demos, tries, a visit, a quote. | Evaluation (promotion) | all the Discover ones, and Email, Phone & Messaging, Online / Live | How they compare options (Profile d1), the help they want before buying (Profile d2), who decides to buy, where they discover you, where they buy (own shop, markets), the main website's Contact Page, the Profiles' events (a workshop) |
| **Purchase** (`purchase`) | Where they buy and pay. | Choosing and buying: the order, the booking, the payment. Paying is here even where the Offering is handed over somewhere else. | Purchase (place) | Website, Marketplace, In Person, Email, Phone & Messaging, Direct Payment, Retail & Wholesale, Referral & Affiliates, Other | Where they buy, the marketplaces and shops they buy from, how they pay, how they decide to buy (an invoice), the Offering's sessions (a booking page) |
| **Delivery** (`delivery`) | Where they receive what they bought. | The hand-over: posted, collected, sent as a file, given in person or online, and the messages that keep them informed while they wait or while the work is done (a dispatch email, a weekly project update; owner, 2026-12-22 22:32 UTC+2). Each Offering can have its own. | Delivery (place) | Website, Marketplace, In Person, Email, Online / Live, File Delivery, Physical Delivery, Retail & Wholesale, Other | The Offering card only: how they get it (O29) and from where (O29p, O29s), who sends it (O26s), how you deliver it (O20, O21, O22), what they give you |
| **Support & Follow Up** (`support`) | Where you help them after the sale and keep in touch, so they come back and recommend you. | After-sales help, questions and problems, keeping in touch, asking for reviews and referrals. The follow-up step of the guides. | After sales (promotion) | Social Media, Community, Website, Marketplace, Online Reviews, In Person, Email, Phone & Messaging, Online / Live, Referral & Affiliates, Print & Mail, Other | Where they reach you for help, how you keep in touch, how they share what they buy (Segment) |

**What a stage's "i" says** (owner, 2026-12-19 14:12 UTC+2): the meaning above; "Made by your answers: ..." where the answers gave the stage; and, on the first Discover or Purchase stage only, the Sales Forecasts that count the customers the subchannel brings ("Sales Forecast of Handwoven Throws (Visitors) counts the customers it brings.", each a link) or "No Sales Forecast counts the customers it brings yet.". Discover and Purchase are the only stages whose channels a Sales Forecast counts (Questions 17 s7.5): a channel that only evaluates, delivers or follows up brings no customers of its own.

**The Journey Stage heading's "i"** says what the field is: "Journey Stage determines where in the customer journey the channel is relevant.", with the Watch out "Purchase and Delivery as one stage: payment and delivery may happen through completely different channels." (the rule above).

**The same five stages elsewhere:** a relationship type's stages on the Relationships card (Goals and Approach per stage, its own "i": when in the journey the interaction takes place) and the competitor's journey ratings (K7, Questions 14) use the same ids and names; this section's meanings hold for them too.

**Replaced:** the one plain line per stage tile planned in Questions 17 s7.2 ("How customers first hear about you", "How they compare you", "How they buy", "How they receive it", "How you help afterwards") was never built; the meanings above replace it.

---

## 13. Action

The Action describes:

**What is done through this channel at the selected Journey Stage, and what it is intended to achieve.**

Do not create a separate Purpose field.

The Action should naturally contain both the activity and its intended purpose.

Examples:

```text
Publish educational content to build awareness and attract relevant customers.

Explain offering benefits and provide examples to help customers assess suitability.

Process payment and confirm the customer's order.

Transfer large project files so the customer can access the completed work.
```

Avoid vague actions such as:

```text
Post on LinkedIn.
Send files.
Communicate with customers.
```

Actions should explain enough to understand both **what happens** and **why it happens**.

---

## 14. Journey Stage → Action Relationship

The selected Journey Stages should control the Action structure.

For every selected Journey Stage, create a corresponding Action slot.

Example:

```text
Journey Stage
☑ Discover
☑ Evaluation
☐ Purchase
☐ Delivery
☑ Support & Follow Up
```

Then display:

```text
Actions

Discover
    + Add Action

Evaluation
    + Add Action

Support & Follow Up
    + Add Action
```

The user should not create actions for unselected Journey Stages.

This creates the relationship:

**Channel → Journey Stage → Action**

---

## 15. Multiple Actions

Allow more than one Action under a Journey Stage when necessary.

Example:

```text
LinkedIn

Discover
    • Publish educational content to build awareness.
    • Share relevant work and examples to attract potential customers.

Evaluation
    • Explain offering benefits and scope.
    • Answer questions and direct customers to further information.
```

Do not impose unlimited complexity. Keep the interaction simple and suitable for small organisations.

#### Action numbers (since 2026-12-19, the channels plan, C4)

Each row's Actions are numbered once, 1., 2. in that subchannel; the Segment-wide "#12" numbers, sharing by typing "#" and a number, and the money marks are gone. An Action is shared by picking it from the suggestions of the Segment's other Actions; a shared Action carries the link mark on every row it stands in, and a typed "#3" stays as typed. An Action line left empty disappears when focus leaves it, unless it is the only line of its row.

#### The isolated mode

A click on the link symbol of a shared Action isolates the rows that hold it (the others collapse away). While a Segment is isolated nothing can be created in its table: every Add button is hidden and Enter in an Action line opens no new line; text already there stays editable. The isolation ends with a second click on the symbol, Escape, the note in the section's title row, or a click on empty space (anywhere that is not a control or a cell's content).

#### Column widths

The Journey Stage column is wide enough for its "+ Add Journey Stage" button on one line, and the Channel column for the longest Channel Category ("Physical Delivery") and channel name, whether or not a category is open.

---

## 16. Examples

#### Social Media

```text
Social Media
    ↳ LinkedIn
```

| Channel | Offerings | Journey Stage | Action |
|---|---|---|---|
| LinkedIn (Links: Profile link) | Practical Guide, Digital Resource Pack | Discover | Publish educational content to build awareness and attract relevant customers. |
|  |  | Evaluation | Explain offering benefits and provide examples to help customers assess suitability. |

---

#### Marketplace

```text
Marketplace
    ↳ Gumroad
```

| Channel | Offerings | Journey Stage | Action |
|---|---|---|---|
| Gumroad (Links: Product links) | Practical Guide, Digital Resource Pack | Purchase | Process the customer's order and payment. |
|  |  | Delivery | Provide automatic access to the purchased digital product. |

---

#### Direct Payment + File Delivery

```text
Direct Payment
    ↳ Stripe

File Delivery
    ↳ WeTransfer
```

| Channel | Offerings | Journey Stage | Action |
|---|---|---|---|
| Stripe (Links: Payment link) | Custom Offering | Purchase | Collect and confirm payment for the agreed work. |
| WeTransfer (Links: Delivery link) | Custom Offering | Delivery | Transfer large project files and final deliverables. |

(In the app Stripe is typed with **Other** under Direct Payment; Gumroad and WeTransfer are presets.)

This separation must be supported by the data model.

---

## 17. Design Principles

The interface should follow these principles:

#### Reference, not duplication
Foundation information is referenced and linked rather than recreated.

#### Practical progression
The user should naturally move through:

**Who → What → Where → When → What to do**

#### Conservative choices
Use predefined Journey Stages and Channel Categories rather than unlimited choices.

#### Flexible relationships
One channel may support multiple offerings and multiple Journey Stages.

One Offering may use multiple channels.

One Customer Profile may use multiple channels.

#### Clear hierarchy
Use:

**Channel Category → Specific Channel → Journey Stage → Action**

---

## 18. Final UI Structure

> **Superseded (as built):** the page is now Master Tiles (Channels & Journey, Customer's Relationship, Sales Forecast), each opening a dialog of tiles and floated cards ("As built" above); the table below is the requirement's first sketch.

```text
CUSTOMER CHANNELS

Information / References ⓘ
    "Visit the Foundation (Page 1) to fill the below information."

┌────────────────────┬────────────────────┬────────────────────┐
│ Customer Segment   │ Customer Profiles  │ Offerings          │
│                    │                    │                    │
│ [Linked Name]      │ [Linked Name]      │ [Linked Name]      │
│                    │ [Linked Name]      │ [Linked Name]      │
│ Relative Info ⓘ    │ Relative Info ⓘ   │ Relative Info ⓘ   │
│                     │                    │                    │
└────────────────────┴────────────────────┴────────────────────┘


CHANNELS

┌─────────────────┬────────────┬────────────────────┬────────────┐
│ Channel         │ Offerings  │ Journey Stage      │ Action     │
├─────────────────┼────────────┼────────────────────┼────────────┤
│ Social Media    │            │                    │            │
│   ↳ LinkedIn    │ Offering A │ Discover           │ Action     │
│     Links: URL  │            │ Evaluation         │ Action     │
│   ↳ Instagram   │ Offering B │ Discover           │ Action     │
│     Links: URL  │            │                    │            │
│ Marketplace     │            │                    │            │
│   ↳ Gumroad     │ A, B       │ Purchase           │ Action     │
│     Links: URLs │            │ Delivery           │ Action     │
└─────────────────┴────────────┴────────────────────┴────────────┘

+ ADD CHANNEL
```

## 19. Core Data Relationship

The implementation should support the following relationship model:

```text
Customer Segment
    ↓
Customer Profile
    ↓
Offering
    ↓
Channel
    ↓
Journey Stage
    ↓
Action
```

However, these relationships are **many-to-many where appropriate**.

For example:

```text
One Channel → Many Offerings
One Channel → Many Journey Stages
One Journey Stage → Many Actions
One Offering → Many Channels
```

The interface should make these relationships easy to manage without exposing unnecessary technical complexity to the user.

## Channel resources table

**Retired 2026-12-19 (the channels plan, C1): the subchannel card has no Expenses; a fee card links its channels itself ("+ Link a channel").** The record:

Under the Customer Channel table, a collapsible "Channel resources" subsection (open by default, hidden while the Segment has no channel resource) lists every resource of the Segment in one read-only, auto-generated table. Its columns are Resource (a button to its card on 3. Infrastructure & Capability, in its colour), Cost (price x quantity and how often), Behaviour (Fixed for one-time, monthly and annual costs, Variable for per-unit, per-order and per-project ones, as the Financial Foundation reads them), Channel (the channel it was made on, first, then each other channel it shows in through an action), Offerings (the names of the Offerings the resource's card links, and "—" when it links none or is an Infrastructure or Workspace card, which has no Offerings field; never "All Offerings"), Journey stages and Actions (by total order number, each a button to that action's line). A cell of Channel, Offerings or Journey stages with two or more values lists them one under the other as bullets, all styled alike; a single value is plain text indented to where the bullets' text starts, so the text of a column begins at one x. The Actions cell has no bullets: its buttons sit side by side and wrap between buttons, never inside one. A footer line adds up the rows shown (Fixed per month, Variable by what it varies with, One-time); it is a summary of those rows, not a forecast, and nothing is stored or counted from it: each resource is still counted once, from its card.

## Channel expenses (as built)

**Retired 2026-12-19 (the channels plan, C1, owner 2026-12-19 01:02 UTC+2): the subchannel card drops Expenses.** Nothing is made or linked from a subchannel's card. A cost card costed as a share of revenue (a payment processor's or marketplace's fee, a commission) shows its channels in its Links, "C. <channel>", each with its × to take the link away, and "+ Link a channel" to add one; the links are the same saved `channelResources`, so the fees read by the Financials' Costs do not move. Cards a channel made before stay as the founder's own: their names are typed, they have their ×, and they keep their place. The record of the retired Expenses follows.

Each subchannel card has one button, **+ Add expense**, that opens a list of the ways to record what the channel costs (`ChannelResources.ts`). Every way writes or links a card on Infrastructure & Capability (the card is the only place the price lives), so nothing is entered twice. Nothing is made without the founder's tap.

- **Blank expense** creates one blank Resource card in Offering's Capability › Resources, with no group, Status or price yet, linked to the channel.
- **A typical cost of the channel's kind**: one option for each template that fits the channel's category and that the subchannel does not hold yet (T1 to T10, T12 and T13; T11 is removed; their one owner is Card structure, Part D, section 11). It creates that template's card in its group in Offering's Capability, Status Costs, its frequency set and its price blank: a Resource card (T1, T5 to T8, T12), a Supplier card (T2 to T4, T9, T13) or a Partner card (T10). The templates are chosen by the channel's category, not its subchannel; Other offers them all.
- **Existing Links** lists the company's cards of each fitting template's group that the subchannel does not hold; choosing one links it (`Link existing <name>`). A linked card is flagged `existing`.

A card made on a channel serves the channel's Offerings: when they change, the cards linked to the channel take the same Offerings, their shares started equal, the ticks locked on those cards. An expense can be linked to any action of the Segment's table, and then shows in the other channels that action stands in ("via shared action").

Taking an expense off its channel deletes its card, unless another channel holds it or it was linked as existing; deleting the card takes it off the channel.

The cost of a channel is read by the Financials' Costs (Section 5) from its cards: payment-processor and marketplace fees are calculated lines (Channel Fee Table by subchannel or card name, rates from Settings; a marketplace with no card is still charged), and royalties, affiliate and agent commissions are Percentage billing lines whose rate is the card's override, then its price, then Settings default. A subchannel typed under Other in a paying category gets its own row in Settings' Channel Fee Table.

- **2026-11-14 (owner, 11:51 to 12:41).** A floating channel card's own x shows with All only; its inner x (a stage's, an action's, an expense's, a linked action's) in both. The action lines' and the linked-action chips' x is the in-cell x (`CellRemoveButton`), inside the cell at its right end; a chip is 32px tall (`--chip-height`). A Direct Payment, Website or Marketplace subchannel's card shows its Fees under its Expenses, read from Settings' Channel Fee Table (Questions 18, 1.4).

- **2026-11-14 (owner, 13:54).** A channel tile with one subchannel and nothing else in its dialog opens the subchannel's card at once. The Fees heading on a paying subchannel's card links to Settings' Channel Fee Table, landing on its row (no separate link). The card's rail tab keeps 12px from the lit bullet's grown edge.

- **2026-11-14 (owner, 17:44).** A journey stage's table: Channel | Subchannel | Offerings | Actions, a row for each subchannel; its expenses under its name with their costs; its actions numbered 1., 2. and #14, their symbols after their words (18:06). A subchannel's Fees fold (folded at first). An Online Store's Customer Source is Visitors (`demandSourceOf`).

- **2026-11-15 (owner, 15:54 to 16:43): the channels from the earlier answers.** The channels are shaped by Page 1's answers, with no add by hand: the Profiles' social media, communities and events (C2 to C4, Other included), the marketplaces and shops (Box 4, 7a and 7b), how they pay and the payment services (Box 4, 8 and 8a), and how each Offering reaches them (O6, O20 to O22) each make their subchannel; a payment service made its "Payment processing fees" card on the Direct Payment channel, one card a service for the Organisation (retired 2026-12-14 with the payment services question: a card it made and left blank is taken away, one the founder edited stays; Segment payments); a card or subchannel made from an answer appears once, one removed stays removed, an untouched one goes with its answer, an edited one stays. A subchannel's tile title may take two lines and its tile lists only the Offerings it serves; a card opened from a channel's dialog carries the channel as its box name, and the chapter under it is covered. Each rule and its owner: Questions 17 (the owner's points of 2026-11-15); the fees: [Settings](../07-settings/README.md#the-settings-screen).

- **2026-11-16 (owner, 14:24 to 20:29).** The subchannel tiles' Offerings and action cards, Box 4's two sections and the channels they make, the Advertising, Print & Mail and trial categories, O7's own relationship types, and the Customer Sources one per kind: Questions 17, section 5, their one owner.

- **2026-12-15 (owner's yes, 10:03 UTC, to the channel-card proposal B3 to B6).** A subchannel card's Offerings: while "All Offerings" is ticked, the Offerings under it are hidden; unticking it shows them with the first ticked (B5). The actions' heading is one label with one "i", "Actions per Journey Stage", its help the actions' then the stages' (B6). An expense says how often in words, "£30 once", "£16 a month", "1.69% of revenue", and the "Costs:" line under the expenses is gone: it repeated them (B3; `costPeriodWords`). An expense's linked actions are chips of their number only ("#32"), side by side, each action's words in its tooltip and name, since they already stand under the card's stage; the caption reads "Action", "2 Actions" or "No actions" (B4). Lumen's SumUp card reader is a one-off purchase (it read £30 per item).

- **2026-12-15 (owner's yes, 10:03 UTC, to the channel-card proposal B1, B2 and B7).** Under a subchannel card's Offerings, a line for each Customer Source of the Sales Forecast that names the subchannel, "Counted in Homeware Collection, Visitors.", the Offering and source a link that opens that source's card; a subchannel no source names reads "Not counted in any Sales Forecast." (B1; Questions 17 s7.5) -- only where it stands at Discover or Purchase, the stages whose channels count (2026-12-16, owner's screenshot of Customer Location at Delivery: a channel that only delivers, evaluates or follows up has no such line). Where an expense card of a paying subchannel is its fee (its name finds the Channel Fee Table row), the Fees fold gives only what the fee takes from one sale of each Offering, never the rate again (B2). A stage that holds actions is a plain record with its x on every card; a stage just added, still empty, keeps its picker until it is used (B7).

- **2026-12-17 (owner, 15:42 UTC: "ok, Start working on it", the support channels proposal).** A new category, **Phone & Messaging**, after Email (Phone Call, Text / SMS, WhatsApp, Viber, Telegram, Other; at Evaluation, Purchase and Support & Follow Up); the Website gains **Live Chat** and **Help Centre / FAQ**. The Support & Follow Up channels come from the Segment's Support & Communication (where customers reach you for help, how you keep in touch), asked once under its Offering tiles, and serve every Offering: Questions 17, section 5, their one owner; the questions, Questions 16.

## The activity cards the channels make (2026-12-19)

The channels plan, Part B (owner, 2026-12-19 00:27 UTC+2: channels make only the ten activity cards, in their categories, each with three "i"). The one code owner: `channelActivities.ts`.

| Card | Where it stands | Rhythm | Subchannels |
| --- | --- | --- | --- |
| A1 Promote on social media and in groups | Offering's Capability, Marketing | Weekly, Before Opening Date | Social Media, Community, Online / Live › Live Stream |
| A2 Online representation | Offering's Capability, Sales | Weekly, from the Opening | Website (its pages), Marketplace, Online Reviews |
| A3 Customer communication | Offering's Capability, Sales | Daily, from the Opening | Email, Phone & Messaging, Online / Live (calls, webinars), File Delivery, Samples & Trials (trials, demos), Website › Contact Page and Live Chat, Referral & Affiliates › Customer Referral |
| A4 Operating a studio or shop | Offering's Capability, Sales; Infrastructure, Operational when its places serve every Offering | Weekly, from the Opening | In Person › Studio / Shop and Pickup / Collection |
| A5 Markets, fairs and events | Offering's Capability, Marketing | Monthly, Before Opening Date | In Person (markets, fairs, events), Samples & Trials › Taster Session / Free Class |
| A6 Visit customers and trade buyers | Offering's Capability, Sales | Monthly, from the Opening | Retail & Wholesale, In Person › Sales Visit and Customer Location |
| A7 Pack and send orders | Offering's Capability, Sales | Weekly, from the Opening | Physical Delivery, Samples & Trials › Free Sample |
| A8 Bookkeeping | Infrastructure, Operational | Monthly, from the Opening | Every Organisation with an Opening Date, and Direct Payment (invoice, transfer, link, card, cash) and Marketplace |
| A9 Collaborations | Offering's Capability, Marketing | Monthly, Before Opening Date | Referral & Affiliates (Referral Partner, Affiliate, Influencer) |
| A10 Run adverts and printed mail | Offering's Capability, Marketing | Monthly, Before Opening Date | Advertising, Print & Mail |

"Other" and a category the founder named make no card.

- **Made by itself, once.** A subchannel makes its card when it appears (from an answer or by hand): a routine named as above, its Description the subchannels it serves ("Instagram and Pinterest"), its Offerings the subchannels' Offerings, its Starts Before Opening Date (the plan's first day) or the Opening Date. The card is recorded as made (`channelActivitiesMade`), so one the founder deletes is not made again.
- **Kept in step while untouched.** While the card keeps its name, its Offerings always follow the subchannels', its Offerings ticks shown and not changed (owner, 2026-12-27 14:45 UTC+2), and its Description while the app wrote it; when the last subchannel under it goes, an untouched card goes with it. A card the founder edited stays, whatever the channels do.
- **Its look (owner, 2026-12-19 11:46 UTC+2).** A card the channels made is drawn as every card a channel makes (Infrastructure & Capability s4, "Channel-made cards"): in the channel's teal (`CHANNEL_TILE_HUE`), its tile line teal too; its name is shown, not typed (the work's own name, so it stays in step), the title's "i" glued to its last word. Its other fields, and its x, stay the founder's.
- **Hours.** A made card asks for its hours: it is incomplete (Review) until they are typed.
- **The three "i".** The title's "i": the work in one line, each subchannel that made it (a link to its card) and, while untouched, the founder's own cards of the same category it may stand in for. Resources' "i": the resources its channels need, then other common ones, each name in a small letter, then one point for each Documents & Rights group its work needs (names only, the music licence by the country's own name; `documents` in `channelActivities.ts`, owner, 2026-12-27 11:30 UTC+2). Team's "i": the partners and suppliers its channels need, then other common ones.
- **The Bookkeeping card (the bookkeeping proposal, changes 1, 2, 6 and 7, owner, 2027-01-02 17:31 UTC+2: "start building").** Every business keeps books, whatever it sells through, so A8 is made for every Organisation with an Opening Date, with or without a subchannel, and stays when its subchannels go (one the founder deletes is not made again). A marketplace subchannel stands under A8 as well as A2, since its payouts are booked. Its three "i" read the Organisation's own answers, and a line with nothing to read is left out (Questions 2 s3.1, code owner `channels/bookkeeping.ts`):
  - **Title "i".** What the books are, by the offices the returns go to ("The books every return to HMRC and Companies House is made from." for a company that files its own return, "The books your tax return to the IRS is made from." otherwise). Then the subchannels it stands for (links). Then the work, one sentence a part: always recording, receipts, bills and the bank match, invoices and late payers for an invoice, link, transfer or a payment method the founder named, card payouts for Card, cash takings for Cash, each marketplace's payouts by name, each payroll and the payments to the tax office where a payroll runs (`runsPayroll`, the employer registration's rule), the VAT, GST or sales tax return with its office and period once registered, or the threshold check while not registered in GB, IE, CA, AU and NZ, and once a year the stock count (a Physical product), the equipment list (a bought asset) and a company's payments to its owners. Then the month the forecast passes the threshold and the day to register by, while not registered (`consumptionTaxDayOf`, the Review's rule). Then a Watch out by legal form (a company's money is the company's, in every country). Then the Source: the records rule by country and legal form (Research 25 F35). Last, "Forms & guides, use any that help": the official pages of the country the answers call for (below).
  - **Resources "i".** The payout reports from each marketplace and the card reader, by name. Then accounting software (that works with Making Tax Digital for VAT for a GB business registered for VAT) and a business bank account (in the company's name for a company).
  - **Team "i".** A bookkeeper or accountant, and in AU a registered BAS or tax agent, with the Tax Practitioners Board's page, since only a registered agent may charge for BAS or tax work. A business whose code is bookkeeping or accounting (SIC 6920, NACE 69.20, NAICS 5412, ANZSIC 6932) is shown none.
  - **Forms & guides (help, never a duty).** Each tax office's own page, by country (`BOOKKEEPING_FORMS` in LawSources.ts, each a Source in Sources.ts, opened nightly by the sources check): what an invoice shows (GB always, IE, CA, AU and NZ once registered, none in the US, which has no federal rule), the records to keep (a company's or a sole trader's), the VAT or GST return once registered, the year-end return (a company's, a sole trader's, or in the US Form 1065 for a partnership or an LLC with several members), and the form that lets an accountant act (AU for a company only, as the ATO's page leaves sole traders out). Nothing in the app waits for them, ticks them or counts them.
- **Examples (2026-12-19).** Lumen's channel work folded into seven cards (A1, A2, A3, A4 in Infrastructure, A5 the Chelsea stand, A7, A8 its Monthly bookkeeping); Quillfield's into six (A1, A2, A3, A5, A8, A9). No hour total, price or forecast moved.

