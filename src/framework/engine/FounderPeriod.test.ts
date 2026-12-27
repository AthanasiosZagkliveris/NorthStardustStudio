import { describe, expect, test, vi } from "vitest";

import { InterviewSession } from "../interview";
import { asBusinessCapabilityValue, asLegalEntityValue } from "./answers/AnswerUtils.ts";
import { founderMonthlySalary } from "./DemandCapacity.ts";
import { businessForecast, businessPlan } from "./BusinessDocuments.ts";
import { buildExportContent } from "./export/ExportContentBuilder.ts";
import { frameworkRegistry } from "./FrameworkRegistry.ts";
import { MarkdownExporter } from "./export/MarkdownExporter.ts";
import lumenText from "../../data/examples/lumen-and-loom-studio.json?raw";
import quillText from "../../data/examples/quillfield-automation-llc.json?raw";
import goldenText from "./founder-period-golden.json?raw";
import engagementText from "./founder-period-engagement.json?raw";

/*
    A FOUNDER'S ONE FREQUENCY, MIGRATED WITHOUT CHANGING A RESULT.

    A founder's salary was always a month's, and the hours a week's or
    a month's. Now one Frequency (week, month or year) is the period of
    both; an answer saved before is migrated on load -- a week's hours
    turn the monthly salary into a week's -- so that every figure
    calculated from it stays as it was.

    The proof: what the two examples, and the first with its founders'
    hours given a week, calculated BEFORE the change (the forecast to
    the cent, the Business Plan and the Business System's export, both
    of which carry the capacity, sustainability and founders' pay) was
    written down once, from the code as it was (founder-period-
    golden.json, beside this file: the founders' table in full, the
    rest as digests); the same saved answers, loaded and
    migrated now, must calculate exactly that.

    ONE DOCUMENTED EXCEPTION, the weekly fixture: its salary, turned
    into a week's, is kept to the cent (415.38, not 415.3846...), as
    every amount is. Converted back to a month that is at most half a
    cent a week off -- about 2.2 cents a month a founder -- so its
    figures are compared word for word with every number within that:
    2.2 cents x 3 founders x 60 months, under 4 (a cumulative balance
    carries it every month; a figure shown in whole pounds can move by
    1 across a rounding boundary). For it the golden file holds the
    documents' words (numbers blanked, as a digest) and their numbers.
*/

type Example = { systems: Record<string, Parameters<typeof InterviewSession.fromJSON>[0]> };

/*
    The examples' Customer Engagement page as it was when the golden
    file was written (founder-period-engagement.json): the examples'
    channels have grown since (shared actions, channel resources), which
    changes the documents' words but no figure -- and this test is about
    the founders' figures, so it keeps the page it was written against.

    The Business Plan's digests (and the weekly fixture's plan words)
    were written again, deliberately, when a Metric's "Custom" unit was
    retired: only the Strategy table's Metric rows changed ("36000 £" is
    "£36,000"; "40 hours per build" is "40"), every number as it was.
    Quillfield's again when the address became one box of lines: the
    Company Description's address reads its lines, then the state and
    the country ("Brooklyn, 11201, New York" for "Brooklyn, New York
    11201"), every number as it was. And all three when a typeface's
    "Purpose" became "Usage" (the Typography table's head), every number
    as it was. And again when an Objective's "Owner" became "Responsible" (the
    Objectives and KPI tables' heads), every number as it was. And the
    forecast, plan and export digests (and the weekly fixture's words and
    numbers) once more when the examples' channel resources were moved
    from Infrastructure to Offering's Capability: the founders' table and
    every total (gross, operating and net profit, break even) are as they
    were; only the costs' rows moved (Software and digital services to
    Delivery tools and supplies, and Marketing and sales) and the documents'
    lists of resources by place. And once more when the examples’ channel
    resources were made real: only a cost that exists because of its channel
    (a plan, payment fees, a stall, a courier, a booking tool) stays a
    channel resource, and the tools the work needs anyway (Adobe Creative
    Cloud, Xero, QuickBooks, Google Workspace, Miro and Loom) are Infrastructure
    software; a few real costs were added (a workshop booking app, a card
    reader, the trade fair stand, meetup and LinkedIn costs). The founders’ tables
    are unchanged to the character; the forecast, plan and export digests (and
    the weekly fixture’s words and numbers) were written again from the code
    as it is, with the costs’ rows and totals moved by those cards alone.

    Lumen's Business Plan and export digests (and the weekly fixture's words and numbers)
    were written again for two reasons, no figure changed (the forecast and
    export digests, and every total, are as they were): (1) the Workspace's
    Deposit is a field of the Workspace now, so the £3,750 "Rent deposit (3
    months)" typed on the Financial Foundation became a gathered "Workspace
    deposit" line (same amount, one-time, Establishment, Deposit: only its name
    and its place in the lists moved), and (2) a possible duplicate is warned
    of only for a same-source, same-price, same-frequency, similar-name pair,
    so the Financial Signals no longer carry the old "same leading word" warning.

    The plan and export digests (and the weekly fixture's words and numbers) were written again for these reasons, the founders' tables and revenue as they
    were: (1) a resource's status "Provided" and "Partners" became one, "Partners & Suppliers", so the status words of the documents changed; (2) a card
    that lacks a required answer is counted nowhere (CardCompleteness.ts), which left Quillfield's cost-less "Insurance Professional" out of the lists; and (3)
    the examples' partners and providers were completed (Lumen & Loom: the Accountant's 300 one-time onboarding fee, the Maker Yard's 180 a month service
    charge, two courier resources for DPD Local and Royal Mail, the Lawyer and the weaving tutor linked to activities, "Insurance Professional" removed;
    Quillfield: "Insurance Professional" removed, the web designer and the freelance developer linked to activities), so Lumen & Loom's costs are 300
    one-time and 180 a month higher (its funding gap 17,614 to 20,434, its Total Funding Need 53,344 to 56,164); Quillfield's figures are as they were.

    All three digests of both examples (and the weekly fixture's words and
    numbers) were written again when the costs typed on the Financial
    Foundation were moved to the cards of the earlier sections (the Costs
    section is a generated table now, nothing is typed there). The founders'
    tables, revenue and every cash figure are as they were. Only these moved:
    Lumen's studio fit-out (1,200 one-time) is a Workstation resource, which
    the model counts as equipment, so it is an asset depreciated over three
    years (Premises' first month 2,450 to 1,250, Depreciation 263.89 to 297.22 a
    month) instead of a first-month expense, and its tax follows; Quillfield's
    1,500 copywriting and web design is a Partner now, so it reads under
    Professional fees, not Marketing and sales (the total is the same), and
    its video kit is listed among the Physical resources of the canvas.

    Lumen's forecast, plan and export digests (and the weekly fixture's plan and export words and numbers) were written again when the example was made to
    follow the app's rules: (1) the Accountant was counted twice (a 150 a month "Accountant" expense of the Legal Entity AND the Accountant partner's 300
    one-time fee): the Legal Entity expense is removed and the Accountant partner is the one place, 150 a month, so Total Funding Need 56,164 to 55,864 and the
    funding gap 20,434 to 20,134 (the one-time 300 is gone, the 150 a month stays); (2) the courier cards come from the Customer Engagement page: the channels'
    Channel Resources are the two cards "Parcel delivery to customers" and "Tracked postage for small orders" (status Partners & Suppliers, DPD Local and Royal
    Mail as their Providers), not the providers themselves, and each is linked to its own channel's Offering only. The founders' tables, the revenue and the
    Quillfield digests are as they were.

    J1: all three digests (and the weekly fixture's words and numbers) were written again when both examples were rebuilt in the current structure: every card in its
    category and group, dated, linked to its Offerings, with the suppliers, activities and Opening Date (and the card dates now place a cost in its month of
    the cash flow). The founders' tables differ only in the Responsibilities (the activities moved between groups); the founders' pay, hours and the revenue
    are as they were.

    K0: the digests (and the weekly fixture's words) were written again when "Partners and Providers" became "Partners and Suppliers" in the
    documents (the same length, other letters).

    2026-11-03: the digests (and the weekly fixture's words) were written again when the options' words followed the owner's rule of
    2026-11-03 (a slash between similar things, "or" between different things: "Invoice, bank transfer or purchase order",
    "Owner or senior executive" and the others). No figure changed.

    2026-11-03, later: the plan and export digests (and the weekly fixture's words) were written again when the Profile's questions
    were reworded (frustrations "about the way it is done now", objections "buying from you", "Your website"), the goals that repeated
    "What matters most" were dropped from the examples, and "Unable to work" lost its brackets. No figure changed.

    2026-11-17 (Group 4c): the plan digests (and the weekly fixture's plan words) were written again when the Business Plan gained a persona line per
    Profile (its ages are the only new numbers), the competitor table (K1 to K10) and each Segment's conditions of sale. No amount changed.

    2026-12-22: Lumen's founders' table, plan and export digests (and the weekly fixture's) were written again when its ICO fee and confirmation statement became
    Annually cards (one "File the confirmation statement" for the 2026 and 2027 one-offs): only the names and their years moved; the forecast digests are as they were.

    2026-11-17 (Group 5): two digests added for each example, the forecast and the plan read with its own Global Settings (forecastSettings,
    planSettings), as the app and every document read them since Group 1; the digests before are as they were.

    2026-11-17, later: Lumen's export digest (and the weekly fixture's export words) written again when its Homeware Collection named its
    floor looms as what can hold it up ("8-shaft floor looms, holds 3 at once": the only new numbers) and its Bespoke Commissions FlameGuard's
    finishing (a week's lead time). No amount changed: the forecast and the plan are as they were.

    2026-11-17, the Financial pages' order (Questions 20, section 11): the export digests (and the weekly fixture's export words) written again when
    Revenue & Pricing became page 4 and Costs, Funding & Position page 5: the two titles, and the pages printed in their new order (the weekly
    fixture's 613 numbers the same, in that order). The forecast, the plan and both Global Settings digests are as they were.

    2026-11-18 (the review's second batch; owner, 2026-11-18 00:46): the plan and export digests (and the weekly fixture's words) written again when
    how customers share comes before where they discover (the Segment's lines in that order), Lumen's Bespoke Commissions names access to the client's
    site as what they give (it is installed there) and Quillfield's Segment answers the type of area, now asked from Planning ("5 of 5 (Urban)": the only
    new numbers). No amount changed: every forecast is as it was.

    2026-11-18, later (the owner's points of 02:31): the plan and export digests (and the weekly fixture's words) written again when each needed skill's
    cover became the Team of the activities whose name says it (Lumen's Website & technology covered by Oliver Grant, who launches the website,
    not by the lawyer and the accountant). No amount changed.

    2026-11-18, after the Financial pages' order: the plan and export digests (and the weekly fixture's words) written again when the texts that
    named the old pages name the new ones (Revenue & Pricing, Costs, Funding & Position, the Global Settings). No amount changed.

    2026-11-19, Financials (the owner's approved plan of 2026-11-18, step 1): the plan digests (and the weekly fixture's words) written again when the
    two Financial pages became one, Financials, and the plan's notes name it ("on Financials", "in Revenue Streams"). No amount changed.

    2026-11-19, the Vision's future (PB7, PB8; Questions 9, 3.8; B2): the plan digests written again when the Executive Summary prints "When our Vision comes
    true, the business will be ..." from the examples' new answers. No amount changed.

    2026-11-19, the Ambassador's choices (BA1 to BA4, BA6 to BA8; Questions 11; B2): the plan digests written again when Brand & Voice opens with "Our brand is ...,
    with a ... tone." from the examples' new answers. No amount changed.

    2026-11-19, the legal starts (Questions 10, stage 1): Lumen's confirmation statement is GB2's, at the official fee since 1 February 2026, £50 a year (it was £34),
    and its four new requirements stand in the Legal Entity. WRITE_GOLDEN=all: Lumen's forecast moved by £16 a year from Mar 2027 (the funding gap £25,848 ->
    £25,864), its settings forecast with it; Quillfield is as it was.

    2026-11-19, the legal facts (Questions 10, stage 4): Lumen's two products answer O24, "None of these", and the export prints it. Words only; no amount changed.

    2026-11-21, one owner for each figure (Questions 20, 15.1 and 15.5). WRITE_GOLDEN=all: Quillfield's Care Retainer builds up as its Demand says (0.5 new clients a
    month to 5 in 22 months; the funding gap $14,059 -> $14,435); Lumen's DPD and Royal Mail couriers counted per order, as their cards say, and its weaving tutor
    paid for the 0.8 hour of a session the Delivery card gives (0.1 of an hour a participant; the funding gap £25,864 -> £23,724). The weekly fixture with them.

    2026-11-22, the examples checked against research (owner, 2026-11-22 10:59 UTC). WRITE_GOLDEN=all: Lumen's consumer prices are entered before VAT, as the
    documents state (it is VAT-registered), and set within the ranges of comparable studios (the collection £156, the workshops £75, commissions £2,800, trade
    £50); yarn £19 a piece, FlameGuard £11.30 a metre, the trade mark £265, the Start Up Loan £25,000 at 7.5%, the angel round in Feb 2027 and the Kickstarter
    in Nov 2026 (the funding gap £23,724 -> £15,491; break even May 2027). Quillfield: the Assumed Name fee $120, Make $12, Tech E&O and cyber insurance $1,500 a
    year; its $15,000 microloan stays short (the funding gap $14,435 -> $15,981). Then Lumen's story moved 18 months back to its April 2025 opening (fees of each date; gap £15,240, break even Nov 2025). The weekly fixture with them.

    2026-11-22, the SWOT by the ratings (owner, 21:23 UTC+2: "Fix the SWOT using the rating system"): a rated change's line stands in the Business Plan's
    Opportunities or Threats, in a quadrant the founder wrote too. Words only; no amount changed.

    2026-12-09, the cell-size round (owner's item 19: "Then the list should not be separated from the Other"): Lumen's export digest (and the
    weekly fixture's export words) written again when the Homeware Collection's two "Other" hold-ups were rewritten as short reasons ("Only one
    weaver: two of the three looms run at a time."; "A new design waits until the long warp on the loom is woven off."), which drops the old
    text's 2, 2.5 and 4 hours from the weekly fixture's numbers. No amount changed: the forecast and the plan are as they were.

    2026-12-14, reading for everyone (Design 2 s16; Interface 9 s5 item 8): a price with delivery reads "£184: £180 and £4 for delivery" (it was
    "£184 (£180 + £4 delivery)"), so the plan and export digests were written again. Words only; no amount changed.

    2026-12-14, Break even with a fair pay (Questions 20 s20): the Business Plan's Milestones and key figures gained the row "Break even with a fair pay", so the
    plan digests (and the weekly fixture's plan shape) were written again. No amount changed.

    2026-12-14, the examples read as real cases (owner's list, "update the examples"). WRITE_GOLDEN=all: Lumen's three founders are paid £2,034 a month each
    (it was £1,800): the National Living Wage from April 2026, £12.71, for their 160 hours. Fixed costs £8,029 a month, break even Dec 2025 (it was Nov 2025),
    the funding gap £20,978; its story's figures follow. Each owner of both examples has a Survival or Personal Budget. The weekly fixture with them.

    2026-12-14, funding (Questions 20 s22): Lumen's Kickstarter gained its fees, £492 (Kickstarter's 5% and the card processing), in its Terms and purpose;
    still planned, so not counted. The plan and export digests were written again.
    No amount changed.

    2026-12-15, documents against real published plans (Start Up Loans' template): the Business Plan's "What we know of them" gives each answer under its
    short name ("Household income: Above the median"), never the app's question or "4 of 5", and the competitor table's Growing in words ("Slightly
    growing"); Operations lists the Insurance with its cost; each Objective says its term (short, medium, long); Risks ends with a Back-up Plan in
    words (whatItWouldTake); the Runway signal says "£X below zero", never "-£X". The plan digests were written again; the ratings' points went and
    the insurance costs and the Back-up Plan's percents came. Where the Sales Come From is a table, a row a customer source with its sales a
    month. No amount changed.

    2026-12-15, channel cards (B3): an expense says how often in words, "£30 once" (it read "one-time"), and Lumen's SumUp card reader is a one-off
    purchase (it read £30 per item). The export digest and the weekly fixture's words were written again. No amount changed.

    2026-12-15, a competitor's price says what it is per (Questions 14 K15): the competitor table and export read "£30 to £80 per product"; Lumen's
    Contract textile mills priced per piece (they were a whole order). The plan and export digests were written again. No amount changed.
    And again for How Often (the price proposal's P1): Quillfield's DIY AI tools read "per subscription a year". No amount changed.
    2026-12-15, the running costs under HMRC's self-employment headings (SA103F boxes 17 to 30; owner, "Where did you get the groups?"): the profit and
    loss and cash flow lines are named Goods and materials, Staff and subcontractors, Premises, power and insurance and the rest, and a card goes
    under the heading of the group it is filed in (a landlord's rent is Premises, no longer Outsourced services). The digests were written again.
    No total changed.

    2026-12-15, the examples made fundable (the funding doc, section 10; owner's pick 09:32 UTC+2, "Living Wage, sales doubled"): Lumen hires its apprentice
    weaver from January 2027, the Hackney grant's condition of one local job (£1,924 a month, the London Living Wage for 130 hours); its Homeware Collection
    rises to 22 pieces and its Trade Collection to 6 orders a month from then (month by month volumes, the same ramp before); its Kickstarter target is
    £7,000 (fees £574), so the cash no longer falls short in July 2025. Every figure from 2027, and the funding sought, moved: written again.
    2026-12-15, the price proposal (P1 to P6) on top of the examples made fundable: the competitor lines and digests written again on the latest main.
    2026-12-15, a price never under its full cost (Questions 20 s12.5): Lumen's Homeware Collection £225 (was £180) and Trade Collection £90 (was £68),
    each over its full cost with the apprentice paid. Revenue, break even and the funding gap moved: written again.
    2026-12-15, a part-time weaver in place of the apprentice (the staff proposal, "Lumen's apprentice"; owner, 12:18 UTC+2, "what role is missing"):
    Lumen's Studio weaver from January 2027 works 52 hours a month at the London Living Wage, £770 a month (was £1,924 for 130). Every figure from 2027 moved: written again.
    2026-12-15, staff on the Delivery cards (Questions 19 s4.6; owner's pick 13:10 UTC+2, "Build both, staff first"): the Studio weaver's 52 hours join the
    delivery hours the shared running costs are spread over, and weave part of each Homeware and Trade piece from January 2027: written again.
    2026-12-15, the time budget (Questions 19 s4.8, s4.9; T2, T7): Delivery Hours are worked out, not typed (working, less Time Off, less the ongoing
    activities' hours). Lumen: Time Off 5.6 weeks each, Maya 14 activity hours (yarns, samples, photography), Oliver 74, Priya 20: 129, 69 and 123 hours
    (were 128, 48 and 40 typed); the weaver's 52 hours less 5.6 weeks. Quillfield: Jordan 2 weeks off and 49 activity hours, about 105 (was 96). The cost
    of an hour fell, every full cost and price floor moved: written again. The weekly fixture's typed 26 delivery hours a week are dropped with the field.    2026-12-15, the hours one sale carries (Questions 19 s4.11; T8): each Offering's ongoing activities' hours (its own, and its share of the shared ones
    by delivery hours) join the hours of a sale, and the rate is shared over the working hours less Time Off. Lumen's Trade Collection's full cost rose
    over £90, so its price is about half the Homeware's £225, £115 (the trade discount it already used, a whole pound as the documents print): written again.
    2026-12-16, the team's hours on a channel undone (owner, 12:55 UTC+2: channel time belongs in Activities): the examples' channel time went back to
    activities (Lumen's Instagram, Oliver 20; Quillfield's LinkedIn 10 and Newsletter 6, Jordan), and the frozen engagement page above with it: every
    person's hours as before. No figure changed.
    2026-12-16, supplier cards named by their work first, then the firm (owner, 07:42 UTC+2): "Accountant – Hale & Co", "Copywriter & designer",
    "Coworking hot desk"; then shorter (owner, 08:38 UTC+2, "give small names"): "Landlord – Maker Yard", "Web designer",
    "Coworking desk", "Card fees – Shopify Payments", the firm in full in the Notes. Only names and hashes moved, no amount: written again.
    2026-12-16, Working Hours on every Staff card (Questions 19 s4.13; D2, D3): Lumen's Priya gains "Payroll and HR for the studio weaver", 4 hours a
    month from January 2027, so her delivery hours fall from 123 to 119 and each full cost moves a little (Bespoke Commissions £1,747 to £1,758): written again.
    2026-12-16, the Weeks Off month by month and the public holidays (Questions 19 s4.18; holidays 5): outside GB public holidays come on top of the Weeks
    Off. Quillfield's Jordan, New York, 2 weeks and the twelve federal weekdays of 2027: his delivery hours fall from 105 to 97 a month: written again.
    2026-12-16, the Plan's capacity verdict reads every limit (K5): Lumen's names its 8-shaft floor looms, about 6 a month against 22. Words only: written again.
    2026-12-16, equipment wear in the full cost (P2): depreciation and amortisation join the running costs, an asset of one Offering carried by it (Lumen +£136 a
    month). WRITE_GOLDEN=all: written again.
    2026-12-16, the examples in step with the new parts: Lumen's Visitors by place (online store 525 at 0.8%, market stall 100 at 4%) and stockists' re-orders, the same sales;
    Quillfield's audits with seasons (fewer in August and December); Lumen's Current Situation names the £7,000 Kickstarter, the £18,000 gap and break even in December 2025.
    Hashes and those two figures moved: written again.
    2026-12-16, Lumen's Weaving Workshops priced by three options (Half day £67 for 90%, Full day £117 for 7%, Four-evening course £217 for 3%: £75 a place,
    as before). Only the plan's words and its hash moved: written again.
    2026-12-16, other long card names shortened (owner, 08:38 UTC+2): Broadband, Domain, Start Up Loans, Kiln Collective, Selling, Worktables,
    Trade yarn; AI usage (Audit), Sales calls & admin, Cyber insurance, LinkedIn Premium, SBA Microloan. Only names and hashes moved: written again.
    2026-12-16, the examples' costs backed by published prices (owner: "find real expenses to back up them"): Lumen's yarn at British Wool's £56 a kg, commission
    materials £828 -> £420 (no hired weaving), flame-proofing £3.95 a metre, van day £89, pitches £64, licences £125, fairs Handmade Chelsea and Selvedge £685 each,
    couriers, insurance £431, Adobe two single apps, Design software removed, on-cost 0% (Employment Allowance); Quillfield's desk $270, QuickBooks $38, Zoom
    $14.16. WRITE_GOLDEN=all: written again.
    2026-12-16, Lumen's commission materials itemised (owner: "Where do you get from? In what amount?"): yarn 5.1 kg £285.60, six pads £60, linen backing
    1.5 m £23.64, six zips £21 (£390.24 a commission, was £420). The three yarn cards named "Yarn – Homeware", "Yarn – Trade",
    "Yarn – Commission" (owner: "Why the commission yarn is different than the regular yarn?": same yarn, amount per sale). WRITE_GOLDEN=all: written again.
    2026-12-16, Per follows Charged (U1, U2): Subscription and Licence read as Client, so Quillfield's competitor range reads "per client a year" (words only).
    2026-12-16, Lumen's floor looms hold 12 pieces at once (4 on each warp), not 3: the equipment allows about 26 a month against 22, so the Plan's verdict no
    longer names the looms (words only).
    2026-12-17, Lumen rebuilt as the owner shaped it (01:43 UTC: "lets do the changes on the example"): two founders, Maya and Oliver, a couple, £1,500 a month
    each; throws only, in three sizes priced by the square metre (8 hours and £42.50 of yarn a m²), and a needle-weaving workshop every Saturday at £62.50;
    two second-hand looms, the Trade Collection, Bespoke Commissions, the markets, the angel, Kickstarter and the Motif licence gone. WRITE_GOLDEN=all: written again.
    2026-12-17, Lumen's costs and channels cleaned up (owner, 06:20-07:28 UTC): Domain, Cloud backup, Xero (the accountant's fee includes the software), the
    workshop teaching pay (the founders' salaries cover it), the booking app (Shopify takes the bookings) and SumUp (Shopify POS) gone; one Yarn card; only the
    channels the studio uses. Quillfield's duplicate channels (Contact Page, Demo) and X gone. WRITE_GOLDEN=all: written again.
    2026-12-17, the Segment's Support & Communication (owner, 15:42 UTC: "Start working on it"): each Offering's help after the sale (O7), reply time (O16) and
    keeping in touch (O23) are asked once for the Segment, and "What comes after the sale?" is "What comes with it?". No figure moved. WRITE_GOLDEN=1: the words written again.
    2026-12-17, "What comes with it?" (O17) retired (owner, 16:50 UTC: "remove it"): the export no longer lists its ticks. No figure moved. WRITE_GOLDEN=1: the
    words written again.
    2026-12-17, each social platform, community and marketplace its own help tick (owner's plan, "Messages on [each named social platform]"): Lumen's
    "Messages on social media" is "Messages on Instagram". No figure moved. WRITE_GOLDEN=1: the words written again.
    2026-12-18, each Offering described on its card (Questions 16 s3; owner, "Build it"): Types Physical product, Digital product and Service (Hybrid and
    the form question gone), a Service's group, a class or event's kind, participants and duration; Lumen's Workshops a 4-hour workshop for 4 to 8 people
    and SIC 85520 among its activities. No figure moved. WRITE_GOLDEN=all: the words written again.
    2026-12-18, a Service's one tick, Classes & events, in place of its groups (owner, 16:20-16:21 UTC+2: "So no groups at all"), and a class's Participants as Min
    and Max only, the plan counting their average (16:13 UTC+2): Lumen's workshops plan on 6 a session (was a typed 5): fewer sessions, so their full cost
    £51 -> £48 and the Throws' £306 -> £309 (running costs £14 -> £15 a delivery hour); Quillfield's Offerings lose their groups, its figures
    unchanged. WRITE_GOLDEN=all: written again.
    2026-12-18 21:5x UTC+2, the class's kind removed (owner: "Remove it") and the Min floor reaching the card: Lumen's workshops 5 to 8 (5 covers
    a session's costs), planned on 7: Workshops £48 -> £46, Throws £309 -> £311. WRITE_GOLDEN=all: written again.
    2026-12-19, the channels plan's questions (owner, 03:32 UTC+2: "start building it"): "Where do your customers buy?" up to three (Lumen online, its studio and
    the markets; Quillfield online and directly), the Online Reviews subchannel, comparison sites merged into online reviews. No figure moved. WRITE_GOLDEN=1:
    the words written again.
    2026-12-19, the channels plan's activity cards (B1-B8): the examples' channel work folded into the ten activity cards the channels make (Lumen's four
    Instagram cards one "Promote on social media and in groups", its packing and post drop one "Pack and send orders"; Quillfield gains Online
    representation, Markets, fairs and events and Bookkeeping from its calls' hours), shares set so each Offering's hours stay. Only names in the
    founders' Responsibilities and the hashes moved; no amount changed. WRITE_GOLDEN=all: written again.
    2026-12-19, the organisation planner (owner, 15:45 UTC+2: "start building it"): each person's tasks are One-off Activity cards (Lumen's five, Quillfield's
    three), so they join the founders' Responsibilities; the Taskbook's costs add nothing (no staff, no added Hrs). Only names, their years and the hashes
    moved; no amount changed. WRITE_GOLDEN=all: written again.
    2026-12-20, Production on activity cards (owner, 03:58 UTC+2, "Resources that run by themselves" s7): Lumen's throws are limited by a weekly "Weaving on
    the looms" card (two looms, 36 Hrs each, 1 in 12) in place of DV7/DV8 (retired; its "holds 2 at once" left the export). Only a name in Maya's
    Responsibilities, one export figure, the Business Plan's new Production table (6 a week, about 26 a month) and the hashes moved; the forecast's hash
    and every amount stayed. WRITE_GOLDEN=all: written again.
    2026-12-20, Lumen's Yarn priced by the kg (owner, 05:48 UTC+2, "All the inputs are 1"): £85 a kg, 0.75 kg a throw (£63.75), was £63.24 a "piece";
    the throws' materials go from £1,796.04 to £1,805.22 a month at full sales, and the figures after them follow. WRITE_GOLDEN=all: written again.
    2026-12-21, planning examples (owner, 08:30 UTC: "Add a daily activity in the examples"): Customer communication is Daily in both (Lumen half an hour
    each open day, Monday to Saturday; Quillfield a quarter of an hour each working day). Only the plan's words and one figure of the weekly fixture moved (34 -> 35);
    the forecast's hash and every amount stayed. WRITE_GOLDEN=all: written again.
    2026-12-21, Lumen's studio taken a month before the opening (owner, 11:50 UTC+2: "the rent contract and payment started and signed a month before the
    opening"): the lease and its first rent on 1 Mar 2025, the fit-out on 3 Mar, the looms, warping mill, shuttles and the first 9 kg of yarn (with 12 labels
    and boxes) on 10 Mar, "Weave the first throws" 10-31 Mar and "Weaving on the looms" from 1 Apr. The looms are bought in March, the rent of March is a
    pre-operating cost, the yarn is opening stock -- bought as the card's price times its Qty (9 kg at £85, £765; it read 9 throws' worth, £573.75) --, so the
    opening stock is £797.40; the Establishment need £6,128 -> £11,947, the funding need £28,952 -> £31,990. WRITE_GOLDEN=all: written again.
    2026-12-21, an event over several days (owner, 10:13 UTC: "Events could be more that one day"): Lumen's "Run the Handmade Chelsea stand", 5 and
    6 November 2027 (Oliver 8 Hrs, Maya 5). Only the founders' Responsibilities, the plan's and export's words and two counts of the weekly fixture
    moved (36 -> 37, 35 -> 37); the forecast's hash and every amount stayed. WRITE_GOLDEN=all: written again.
    2026-12-21, the opening stock at cost (owner's go 13:45 UTC+2, "Plan: opening stock in Tiles" C3, X1): each Offering's stock reaches the cost of sales
    at its own unit cost (it was an average of every stock card over every sale); the materials of a unit sold from stock are no longer a variable cost
    again (Lumen counted the first 12 throws' £797.40 twice); Lumen's March studio costs at normal capacity, £557.26, move into the throws on the opening
    month; a monthly payment that straddles the opening counts its days before it (Quillfield's annual Domain and Cyber insurance, -$12); a deposit is an
    asset apart from the budget and its contingency (Lumen's £3,750: Startup Expenses £4,808 -> £1,058, cash to raise £11,582 -> £11,205, Establishment
    £11,947 -> £11,570, funding need £31,990 -> £31,613; Quillfield's funding need $25,899 -> $25,885). WRITE_GOLDEN=all: written again.
    2026-12-21, the starting inventory in the documents (the same plan, C4): Lumen's Business Plan gains "Ready at the Opening" and the starting inventory
    at cost (£1,355) under Cash to Raise; every figure as it was. WRITE_GOLDEN=1: the documents' words written again.    2026-12-21, Lumen's company registered before its lease (owner, 23:54 UTC+2, "yes do"; the documents and dates proposal, D8): incorporated 3 Feb 2025
    (was 2 Mar, the day after the studio's lease), its £50 fee in February; the totals as they were. WRITE_GOLDEN=all: written again.
    2026-12-22, Lumen's looms as hand machines (owner, "did you add team members?"): "Weaving on the looms" has Maya 36 and Oliver 24 Hrs a week, the looms
    1 throw in 12 Hrs a weaver, so 5 throws a week (was 6, the looms' own 36 Hrs); a founder's month counts the weaving once, on the Delivery card. With the
    Global Settings' normal capacity the studio costs share moves (Throws £307 -> £317, Workshops £46 -> £37, funding need £31,613 -> £31,352). WRITE_GOLDEN=all.
    2026-12-22, the pages and the documents read one price (coordinator's find; owner, 2026-12-15, "price cannot be lower that its cost"): Lumen's throw
    saved at its raised price, £312.35 (was £310, under its full cost once the looms made 5 a week); the documents' funding need £31,613 -> £31,352, as
    the pages read it. WRITE_GOLDEN=all.
    2026-12-22, the Offering cards plan (owner, "Build the plan for now"): "Conditions of sale" leaves the Business Plan and the export, the new Offering
    answers print in their place (WRITE_GOLDEN=1). Quillfield's forecast with its Global Settings written again by hand: this fixture's Customer Engagement
    page (founder-period-engagement.json) holds no Ready From, and an Offering not on sale yet now sells from the Opening Date unless its Ready From is later
    (before, it kept the stream's saved month); the examples themselves keep Ready From May and July 2027, and their every figure is as it was.
    2026-12-22, "What is it? after Which?" (owner, 17:33 UTC, "start building it"): "Cushions, throws & bedding" is "Soft furnishings & bedding", Lumen's
    throws answer What is it? (Throws, bedding, linen & towels), and the Review's furniture fire line leaves them. Every figure as it was. WRITE_GOLDEN=1.
    2026-12-23, Lumen without a website at first (owner, 12:17 UTC, "no domain expenses etc."): the Online Store, the Newsletter and Shopify Basic (£25 a
    month) leave; the throws sell on Etsy (10.5% + 20p), the workshops on ClassBento (20%), card payments in person with Square (1.75%). The throw rises to
    its full cost of £323 (from £312.35); funding need £31,352 -> £30,027, break even still Feb 2026. WRITE_GOLDEN=all.
    2026-12-23, How do you take payments? on each Offering (owner's pick 23:22 UTC+2, "Move it to the Offering"; O38): the export prints it under each Offering,
    not the Segment; the Business Plan's "Payments taken" reads the Offerings, word for word as before. Every figure as it was. WRITE_GOLDEN=1.
    2026-12-26, How do your customers like to socialise? rated 1 to 5 (owner's go 23:16 UTC+2, the Profile & Segment plan): Lumen's "Online & in person" is 3,
    so the export prints "3 of 5". Only the export's hash moved; every figure as it was. WRITE_GOLDEN=all.
    2026-12-26, the Mission & Vision statements (owner's go 2026-12-27 00:27 UTC+2, "ok, go on."; M1 to M6): Lumen's Strategic Compass names its period,
    direction, focus and what it will not do, in place of its Vision's words, and both examples answer PB19. Only the plan's and the export's words
    moved; every figure as it was. WRITE_GOLDEN=1.
    2026-12-27, the examples' Notes checked (owner, 02:29 UTC+2, "Check the text in Notes for each example"): Notes that repeated a card's days, hours,
    dates, debts or channels say only what the card does not, and Quillfield's AI consultancies lose their UK prices. Lumen's throws can be picked up
    at the studio (owner, 02:31 UTC+2, "Why not to sell the throws at the shop?"). Only the export's words moved; every figure as it was. WRITE_GOLDEN=1.
    The same day (owner, 03:07 UTC+2, "No need to repeat existing information. If a note does not need text, there is no reason to create one"): Notes that
    only repeated a card's cost, stock, dates, people or debts are empty, and the rest drop the repeated amounts. The plan's and the export's words moved;
    every figure as it was. WRITE_GOLDEN=1.
    2026-12-27 (owner, 03:00 UTC+2, "Which shops sell it? - Needs to be tailored out"): a Physical product picked up from your shop no longer ticks Your own
    shop or studio again (Questions 16, O40); Lumen's throws drop the tick. Only the export's words moved; every figure as it was. WRITE_GOLDEN=1.
    2026-12-27, the cards each Offering makes (owner's go, 06:33 UTC+2): Lumen's Weaving on the looms is Make the products: Handwoven Throws, from 18 March
    (two weeks before the opening, by April's sales and each throw's 0.4 weeks), so the opening stock is 7 throws at £1,200 (was 12 from Weave the first
    throws, gone); Source yarns and Order yarn, frames, tea and cake are Find suppliers & agree terms and Suppliers & stock for the throws; the workshops'
    Prepare the service, Set up & clear away sessions and Suppliers & stock and the throws' Set up the workshop are new. Quillfield's audit guide,
    handover pack and monitoring are each Prepare the service, and its Discovery calls and proposals are three Quote & agree the work cards (the same 29
    hours a month). WRITE_GOLDEN=all: written again.
    2026-12-27, Quillfield's Automation agencies checked against the companies' own pages (opened 27 Dec 2026): AutomateNexus offers a free audit, a
    $500 pilot and builds from $7,500; XRAY.Tech's design sprint is $2,500 and its maintenance from $2,500 a month. Only Quillfield's export words moved;
    every figure as it was. WRITE_GOLDEN=all.
    The same day, Squarespace Core at the monthly price on Squarespace's own page, $39 (was $36): Quillfield's costs rise $3 a month, its Funding Need
    $26,473 -> $26,494. Quillfield's plan, forecast and export digests written again; Lumen's as they were. WRITE_GOLDEN=all.
    2026-12-27 (owner, 08:36 UTC+2, "apply the corrections"): Quillfield's Care Retainer is paid before each month (How do they pay? Before, Payment
    Timing Upfront), the Audit's roadmap is the firm's to use with any builder, and each statement of work gives a right to payment for work done so far.
    Only the plan's and the export's words moved; every figure as it was. WRITE_GOLDEN=all.
    2026-12-27 (owner's pick, 10:36 UTC+2, "Charge the Care Retainer per automation looked after"): the Retainer looks after up to five
    automations, with bigger changes quoted; its six hours a month leave the offer. Only the words moved. WRITE_GOLDEN=all.
*/
const ENGAGEMENT = JSON.parse(engagementText) as Record<string, unknown>;

function asAtGolden(example: Example, name: string): Example {
    const copy = JSON.parse(JSON.stringify(example)) as Example;
    const responses = (copy.systems["3"] as unknown as { responses: { sectionNumber: number; value: unknown }[] }).responses;
    const page = responses.find(response => response.sectionNumber === 2);
    if (page) {
        page.value = ENGAGEMENT[name];
    }
    return copy;
}

const lumen = asAtGolden(JSON.parse(lumenText) as Example, "lumen");
const quill = asAtGolden(JSON.parse(quillText) as Example, "quillfield");

/** Lumen & Loom with every founder's hours given a week, as saved before the change. */
function weekly(example: Example): Example {
    const copy = JSON.parse(JSON.stringify(example)) as Example;
    const business = copy.systems["3"] as unknown as { responses: { value: { founders?: Record<string, unknown>[] } }[] };
    for (const response of business.responses) {
        for (const founder of response.value?.founders ?? []) {
            founder.hoursPeriod = "week";
            founder.hours = "37.5";
        }
    }
    return copy;
}

const FIXTURES: Record<string, Example> = { lumen, quillfield: quill, "lumen-weekly": weekly(lumen) };

const cents = (value: number) => Math.round(value * 100) / 100;

/** A 53-bit digest of a text (cyrb53), as hex: equal texts, equal digests. */
function digest(text: string): string {
    let one = 0xdeadbeef;
    let two = 0x41c6ce57;
    for (let index = 0; index < text.length; index++) {
        const code = text.charCodeAt(index);
        one = Math.imul(one ^ code, 2654435761);
        two = Math.imul(two ^ code, 1597334677);
    }
    one = Math.imul(one ^ (one >>> 16), 2246822507) ^ Math.imul(two ^ (two >>> 13), 3266489909);
    two = Math.imul(two ^ (two >>> 16), 2246822507) ^ Math.imul(one ^ (one >>> 13), 3266489909);
    return (4294967296 * (2097151 & two) + (one >>> 0)).toString(16) + ":" + text.length;
}

function outputs(example: Example) {
    const load = (number: number, id: string) =>
        InterviewSession.fromJSON(example.systems[String(number)] ?? { responses: [] } as never, frameworkRegistry.getFramework(id));
    const sessions = {
        identity: load(1, "identity"),
        brand: load(2, "brand"),
        business: load(3, "business"),
        strategy: load(4, "strategy"),
        organisationName: "Example"
    };
    const { forecast } = businessForecast(sessions);
    const tables: Record<string, string[]> = Object.fromEntries(Object.entries(forecast)
        .filter(([, table]) => table && typeof table === "object" && Array.isArray((table as { rows?: unknown }).rows))
        .map(([name, table]) => [name, (table as { rows: { label: string; values: number[] }[] }).rows
            .map(row => row.label + ": " + row.values.map(cents).join(" "))]));
    const legalSection = sessions.identity.getFramework().sections.find(section => section.title === "Legal Entity");
    const legalEntity = asLegalEntityValue(legalSection ? sessions.identity.getResponse(legalSection.number) : undefined);
    const exported = new MarkdownExporter().toMarkdown(sessions.business, "Foundation",
        buildExportContent(sessions.business, "Foundation", undefined, undefined, { legalEntity, currency: "GBP" }));
    const plan = new MarkdownExporter().toMarkdown(sessions.business, "Foundation", businessPlan(sessions));
    // (WITH THE GLOBAL SETTINGS (Group 5, 2026-11-17): the forecast and the plan as the app reads them, the Opening Date and the calculated lines included;
    // Group 1 made every document read them. The example's own settings; none saved, none given.)
    const settings = (example as unknown as { globalSettings?: unknown }).globalSettings;
    const withSettings = { ...sessions, ...(settings === undefined ? {} : { globalSettings: settings }) };
    const settled = businessForecast(withSettings).forecast;
    const settledTables = Object.fromEntries(Object.entries(settled)
        .filter(([, table]) => table && typeof table === "object" && Array.isArray((table as { rows?: unknown }).rows))
        .map(([name, table]) => [name, (table as { rows: { label: string; values: number[] }[] }).rows
            .map(row => row.label + ": " + row.values.map(cents).join(" "))]));
    const settledPlan = new MarkdownExporter().toMarkdown(sessions.business, "Foundation", businessPlan(withSettings));
    return {
        // For the weekly fixture's comparison within the rounding.
        texts: { forecast: JSON.stringify(tables), plan, exported },
        // Read in full where it is short enough to show what changed:
        // the founders' table the export carries (pay and hours a month).
        founders: exported.match(/\| Founder \| Roles \|[^]*?\n\n/)?.[0] ?? "",
        // The rest by a digest: the forecast's every row, to the
        // cent, and both documents, word for word.
        forecast: digest(JSON.stringify(tables)),
        plan: digest(plan),
        exported: digest(exported),
        forecastSettings: digest(JSON.stringify(settledTables)),
        planSettings: digest(settledPlan)
    };
}


describe("a founder's Frequency, migrated", () => {

    // On the day the golden file was written: the documents say what is
    // due "now", so a later day would change their words.
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-09-30T12:00:00"));
    const now = Object.fromEntries(Object.entries(FIXTURES).map(([name, example]) => [name, outputs(example)]));
    vi.useRealTimers();

    const before = JSON.parse(goldenText) as Record<string, Record<string, unknown>>;

    test.each(["lumen", "quillfield"])("%s calculates what it did before, to the cent", (name) => {
        expect(now[name].founders).toBe(before[name].founders);
        expect(now[name].forecast).toBe(before[name].forecast);
        expect(now[name].plan).toBe(before[name].plan);
        expect(now[name].exported).toBe(before[name].exported);
    });

    test.each(["lumen", "quillfield"])("%s calculates what it did before with its Global Settings, to the cent", (name) => {
        expect(now[name].forecastSettings).toBe(before[name].forecastSettings);
        expect(now[name].planSettings).toBe(before[name].planSettings);
    });

    /**
     * REWRITING THE DOCUMENTS' WORDS: `WRITE_GOLDEN=1 npx vitest run src/framework/engine/FounderPeriod.test.ts` writes the Business Plan's and the export's digests (and the weekly
     * fixture's shapes and numbers) again from the examples as they are now. Done deliberately, when the examples' or the documents' words change and no figure does: the
     * founders' tables and the forecast (every row, to the cent) are not rewritten, so a figure that moved still fails.
     */
    test.skipIf(!(globalThis as unknown as { process?: { env: Record<string, string | undefined> } }).process?.env.WRITE_GOLDEN)("rewrites the documents' words", async () => {
        const { writeFileSync } = (await import("node:fs")) as unknown as { writeFileSync: (path: string, text: string) => void };
        const NUMBER = /-?\d[\d,]*(?:\.\d+)?/g;
        const next = JSON.parse(goldenText) as Record<string, Record<string, unknown>>;
        for (const name of ["lumen", "quillfield"]) {
            next[name].plan = now[name].plan;
            next[name].exported = now[name].exported;
            next[name].planSettings = now[name].planSettings;
            // (The forecast with the Global Settings: written once, when the golden file first holds it, then only with WRITE_GOLDEN=all.)
            if (next[name].forecastSettings === undefined) {
                next[name].forecastSettings = now[name].forecastSettings;
            }
            // (WRITE_GOLDEN=all: an example's FIGURES changed on purpose -- its founders' table and its forecast are written again too.)
            if ((globalThis as unknown as { process?: { env: Record<string, string | undefined> } }).process?.env.WRITE_GOLDEN === "all") {
                next[name].founders = now[name].founders;
                next[name].forecast = now[name].forecast;
                // (The forecast with the Global Settings moves with the figures too: 2026-11-21, a build-up taken from Demand.)
                next[name].forecastSettings = now[name].forecastSettings;
            }
        }
        // (WRITE_GOLDEN=all: the weekly fixture's forecast words and numbers move with its example's figures, so they are written again too.)
        const weeklyParts = (globalThis as unknown as { process?: { env: Record<string, string | undefined> } }).process?.env.WRITE_GOLDEN === "all"
            ? ["forecast", "plan", "exported"] as const
            : ["plan", "exported"] as const;
        // (WRITE_GOLDEN=all: the weekly fixture's founders' table too, whose words carry the example's names.)
        if ((globalThis as unknown as { process?: { env: Record<string, string | undefined> } }).process?.env.WRITE_GOLDEN === "all") {
            next["lumen-weekly"].founders = now["lumen-weekly"].founders;
        }
        for (const part of weeklyParts) {
            const text = now["lumen-weekly"].texts[part];
            next["lumen-weekly"][part + "Shape"] = digest(text.replace(NUMBER, "#"));
            next["lumen-weekly"][part + "Numbers"] = (text.match(NUMBER) ?? []).map(number => Number(number.replace(/,/g, "")));
        }
        writeFileSync("src/framework/engine/founder-period-golden.json", JSON.stringify(next, null, 2) + "\n");
    });

    test("the weekly fixture, its salary kept to the cent, calculates what it did within that", () => {
        const old = before["lumen-weekly"];
        expect(now["lumen-weekly"].founders).toBe(old.founders);
        const NUMBER = /-?\d[\d,]*(?:\.\d+)?/g;
        for (const part of ["forecast", "plan", "exported"] as const) {
            const text = now["lumen-weekly"].texts[part];
            expect(digest(text.replace(NUMBER, "#")), part + ": the words").toBe(old[part + "Shape"]);
            const numbers = (text.match(NUMBER) ?? []).map(number => Number(number.replace(/,/g, "")));
            const was = old[part + "Numbers"] as number[];
            expect(numbers.length).toBe(was.length);
            numbers.forEach((number, index) => expect(Math.abs(number - was[index]), part + " number " + index).toBeLessThan(4));
        }
    });

});

describe("migrating one founder", () => {

    const founder = (fields: Record<string, unknown>) =>
        asBusinessCapabilityValue({ founders: [{ id: "founder-a", name: "A", roles: ["Maker"], ...fields }] }).founders[0];

    test("hours given a week make the monthly salary a week's", () => {
        const migrated = founder({ salary: "1800", hours: "40", deliveryHours: "22", hoursPeriod: "week" });
        expect(migrated.id).toBe("founder-a");
        expect(migrated.period).toBe("week");
        // A week's, kept to the cent, as every amount is.
        expect(migrated.salary).toBe("415.38");
        expect(Math.abs((founderMonthlySalary(migrated) ?? 0) - 1800)).toBeLessThan(0.03);
        // (The hours are left behind: a founder's month is the hours their work takes; Questions 19 s4.19.)
        expect(migrated).not.toHaveProperty("hours");
    });

    test("hours given a month (or before any choice) leave the salary as it was", () => {
        expect(founder({ salary: "1800", hours: "160", hoursPeriod: "month" })).toMatchObject({ salary: "1800", period: "month" });
        expect(founder({ salary: "1800", hours: "160" })).toMatchObject({ salary: "1800", period: "" });
    });

    test("an answer saved with its Frequency is never migrated again", () => {
        const once = founder({ salary: "1800", hoursPeriod: "week" });
        const again = founder({ ...once });
        expect(again.salary).toBe(once.salary);
        expect(again.period).toBe("week");
        expect(founder({ salary: "415", period: "week" }).salary).toBe("415");
    });

    test("a salary kept with more than two decimals is rounded to the cent, once", () => {
        expect(founder({ salary: "415.38461538461536", period: "week" }).salary).toBe("415.38");
    });

    test("a year's salary and hours are a twelfth a month", () => {
        const yearly = founder({ salary: "24000", hours: "1920", deliveryHours: "1200", period: "year" });
        expect(founderMonthlySalary(yearly)).toBe(2000);
    });

});
