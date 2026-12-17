# Business System — Page 1, Foundation & Engagement: Foundation

Status: **specification**, written 2026-09-27. The text from "Describe and implement" on is the owner's requirement as given (its wording is used exactly); "As built" says how the app draws it today.

> **3. Business System — Section 1 of 5, drawn on Page 1 of 3, Foundation & Engagement.**
> Pages: **1. Foundation & Engagement** (Sections 1 and 2) · 2. Infrastructure & Capability ·
> 3. Financials (Sections 4 and 5)

**One page, Foundation & Engagement, 2026-11-19 (the owner's approved plan of 2026-11-18, step 2; owner, 2026-11-19 13:40 and 13:46; layout rules section 13):** this section is drawn on one page with Section 2, Customer Engagement, one Segment at a time, chosen in the list its chapter title's arrow drops (2026-11-27). A Segment is a chapter of two subchapters side by side in one frame of its own hue (owner, 2026-11-20 13:28 UTC+2: "Segment - chapter, Business Foundation, and Engagement - subchapters"): this section's, Business Foundation (Segment Description, Competitors, Offerings, Value Proposition), and Engagement's; the Segment's number and name head the frame, written there, and a Segment the user added has its x in the frame's top-right corner (a Segment the app made from the Identity System's answers, `madeBy: "identity"`, has none). The section keeps its number, its title and its saved answer; nothing moved.

## As built

The four columns below are four **tiles**, drawn two by two in one frame for each Customer Segment (the frame's title is the Segment's name, written in the Segment Description's name cell; a Segment is added with the Add Card tile in the chapter's eighth place):

| Requirement column | Tile in the app | What it opens |
|---|---|---|
| 1. Customer Segments and Profiles | **Segment Description** (listing its Profiles) | The Segment card: its boxes, each asking choice questions, then the section Profiles as small tiles; a Profile is a card that floats over the tile |
| 2. Competitors and Alternatives | **Competitors** | The Competitors as small tiles; each is a card |
| 4. Offerings | **Offerings** | The Offerings as small tiles; each is a card |
| 3. Value Proposition | **Value Proposition** | The one text of the Segment |

The tile order in the frame is Segment Description, Competitors, Offerings, Value Proposition (owner, 2026-11-08: the Offerings before the Value Proposition, which is drafted from them); the page numbers its subsections in that order (1. Customer Segment and Profile, 2. Competitor and Alternative, 3. Offering, 4. Value Proposition).

**What the page asks.**

- The Segment card keeps the five Description parameters below as five boxes, each with its title, its text (the owner's wording), its choice questions and its Notes. Business Data is never optional: a Segment is one group, of people or of businesses. Where Identity chooses both B2C and B2B, the page makes two Segments, the first of people and the second of businesses; a Segment added after them asks "Who is this Segment's customer?". Every question, option and "i" of the Segment card is in Questions 12 (`05-questions/12-segment-questions.md`).
- The Profile card keeps its Name and the owner's boxes and asks choice questions in them. Every question, option and "i" of the Profile card is in Questions 13 (`05-questions/13-profile-questions.md`), which also says which questions are not built yet.
- Every question, option and "i" of the Competitor card is in Questions 14 (`05-questions/14-competitor-questions.md`), of the Value Proposition in Questions 15 (`15-value-proposition.md`) and of the Offering card in Questions 16 (`16-offering-questions.md`). The design behind the questions is in Questions 2, section 6 (`05-questions/02-questionnaire-specification.md`); what the later pages read from this page is in the coverage map (`README.md`, "What each later page reads from Page 1").
- The floating cards share one pattern (`08-design/02-layout-rules.md`, section 8, "A floating card of questions").

The figures of the requirement (one primary Segment, a maximum of 2; up to 3 Profiles each) are **advice** given in the guidance: the Add buttons are always offered and nothing is cut off. A Competitor's Type options read in the singular ("Direct competitor"). The older four-column drawing is in the code (`BusinessFoundationEditor` without `asTiles`) but the app does not use it. The open requirements for this page are in Records 2, section 5.5.3.

- **The channels come from these answers (2026-11-15).** The Segment's purchasing box asks where they shop and how they pay with their follow-ups -- which marketplaces (Box 4, 7a), which shops (7b), which payment services (8a), the bank transfer apart from the invoice -- and the Offering asks how it reaches them, then O20 to O22; every Other is written in as a numbered list, one name a row. Each answer names a channel on [Customer Engagement](02-channels.md): the questions in Questions 12, 13 and 16, the channels they make in Questions 17, the fees in [Settings](../07-settings/README.md#the-settings-screen).
- **2026-11-16 (owner, 16:31).** The purchasing box in two sections, Finding & Choosing and Buying & Paying; where they discover adds partner businesses, affiliate sites and Other; the shops add resellers; O21 names each file service; O23 asks how you keep in touch after the sale. The questions: Questions 12 and 16; what they make: Questions 17.
- **2026-12-17 (owner, 15:42 UTC, the support channels proposal).** The Offerings dialog ends in a section, Support & Communication, under the Offering tiles and "+ Add Offering": where customers reach you for help, how fast you reply and how you keep in touch, once per Segment; the Offering card's Support & Communication box is gone (O7, O16, O23 retired; O17 "What comes with it?" closes Purchase & Delivery). The questions: Questions 16; what they make: Questions 17.
- **2026-12-17 (owner, 18:50 UTC+2: "Cool, so remove it").** "What comes with it?" (O17) leaves the Offering card: Purchase & Delivery ends at O15. A promise after the sale goes in the Purchase & Delivery Notes (saved ticks moved there once); a plan sold after the sale is an Offering of its own. The limitation and the kinds of business it touches: Questions 4, section 16.
- **2026-11-16 (owner, 17:21).** The Competitor card's K6 Other is the Foundation's Other: a numbered list, one name a row, no placeholder, each named row rated on its own row in the rounds' column. The question: Questions 14, K6.
- **2026-11-16 (owner, 17:38).** Where they discover adds adverts (and its follow-up Box 4, 3a, where they see them), flyers or posters, letters or catalogues in the post, and free samples, tasters or trials, ordered by online comfort and reach; the Profiles' D1 offers the ways to try it first that the Segment's Offerings fit. The questions: Questions 12 and 13; what they make: Questions 17.
