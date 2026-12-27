/**
 * THE QUESTIONS REGISTER (Questions 6): every question of the Foundation's cards, card by card in page order and box by box in the card's order, with its position,
 * its permanent code, the key it is saved under, its words, its control, its limit, when it is asked, its starting value, its options and its "i".
 *
 *   node tools/scripts/docs/questions-register.mjs           write docs/05-questions/06-questions-register.md (npm run docs:index runs it)
 *   node tools/scripts/docs/questions-register.mjs --check   write nothing; fail when Questions 6 differs from the code, or when a questionnaire
 *                                                             document (the list CITED_DOCS) cites a question code the register does not know
 *
 * The words, options, limits and "i" texts are read from the code itself: the engine files (`src/framework/engine/*Questions.ts`) and, for the
 * Organisation and Positioning tiles and the box titles, the editors' shared files (bundled in memory with esbuild, which comes with vite). What the
 * code cannot say is kept in the maps below, one line per question: the doc's permanent CODE, when it is asked (a short summary of the doc's "Asked
 * when"), its starting value, and the retired codes with what replaced them.
 *
 * CODES ARE PERMANENT IDS, NOT POSITIONS (owner, 2026-11-08). Never renumber; reorder freely; the register shows the order. A new question takes the
 * next free code (one line in the card's CODES map); a retired code stays listed as retired with what replaced it (the card's RETIRED list).
 */
import { readFileSync, writeFileSync, existsSync, readdirSync } from "node:fs";
import { execSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { build } from "esbuild";

const R = fileURLToPath(new URL("../../../", import.meta.url));
const OUT = "docs/05-questions/06-questions-register.md";
const SCRIPT = "tools/scripts/docs/questions-register.mjs";
const SOURCES = [
    "src/framework/engine/choices/SegmentQuestions.ts",
    "src/framework/engine/choices/ProfileQuestions.ts",
    "src/framework/engine/choices/CompetitorQuestions.ts",
    "src/framework/engine/choices/OfferingQuestions.ts",
    "src/components/interview/editors/legal/shared.tsx",
    "src/components/interview/editors/foundation/shared.tsx"
];
/** The line of Questions 6 that names the commit it reflects: docs:check does not compare it (it moves with every commit to the sources). */
const REFLECTS = "Reflects the code at commit ";

/* ---------------------------------------------------------------------------------------------------------------------------------------------
   THE CODE MAP: one line per question. [saved id, doc code, asked when, starting value]. The order of a card's questions is the code's order
   (the engine's list, box by box); a map's order does not matter, except for the Organisation and Positioning tiles, whose questions are written in
   their editor (`useLegalFieldsAndSections.tsx`), so their order is kept here.
   --------------------------------------------------------------------------------------------------------------------------------------------- */

const ORGANISATION = [
    { box: "left", code: "1", id: "organisation.name", label: "Organisation Name", control: "text cell", asked: "always", options: "none (placeholder: \"The legal name of the organisation\")" },
    { box: "left", code: "2", id: "organisation.country", label: "Country", control: "OptionPicker", asked: "always", options: "countries", starts: "none: the browser's country is shown as a hint, never chosen" },
    { box: "left", code: "3", id: "organisation.country", label: "Other country", control: "OptionPicker (searchable)", asked: "Country is Other", options: "every country but the six" },
    { box: "left", code: "4", id: "organisation.subdivision", label: "State or Region (the country's own word)", control: "OptionPicker (searchable)", asked: "the country has a subdivision that changes an answer (registry, tax); frozen until the country is chosen", options: "the country's subdivisions, then Other" },
    { box: "left", code: "5", id: "organisation.addressLine1", label: "Address", control: "StrategyTextArea", asked: "a country is chosen, and its State or Region where that is asked", options: "none (placeholder: the lines in the country's words)" },
    { box: "right", code: "6", id: "organisation.legalForm", label: "Legal Form", control: "OptionPicker", asked: "a country is chosen (frozen until then)", options: "the country's legal forms (Research 3), or the four generic forms", info: "legalForm" },
    { box: "right", code: "7", id: "organisation.legalFormOther", label: "Name the legal form", control: "text cell", asked: "the saved legal form is Other (an older answer only)", options: "none" },
    { box: "right", code: "8", id: "formation.date", label: "Registration Date", control: "DateCellInput", asked: "always, except a sole trader or sole proprietorship in the six countries", options: "a date, not later than today", info: "registrationDate" },
    { box: "right", code: "9", id: "`openingDate` (Global Settings)", label: "Opening Date", control: "DateCellInput", asked: "always", options: "a date", info: "openingDate" },
    { box: "right", code: "10", id: "organisation.activities", label: "Activities", control: "ActivitiesField (up to four rows)", asked: "a country is chosen (frozen until then)", options: "the country's activity cascade, ending in its official code; typed for Other", info: "activities" },
    { box: "under", code: "11", id: "the page's Description (`organisation.mainActivity` until written)", label: "Notes", control: "OptionalNote", asked: "always (optional)", options: "none", info: "mainActivity" }
];
const ORGANISATION_BOXES = { left: "The left column: where the organisation is", right: "The right column: what it is and does", under: "Under both columns" };

const POSITIONING = [
    { box: "left", code: "1", id: "organisation.customerType", label: "Seller & Buyer Relationship", options: "FIRST_VERSION_CUSTOMER_TYPES", limit: "relationship", info: "customerType", asked: "always" },
    { box: "left", code: "3", id: "`organisation.audience` (young, adult, senior)", label: "Buyer's Life-Stage", options: "LIFE_STAGES", limit: "audience", info: "lifeStage", asked: "B2C is chosen (the first of the consumer buyer's questions)" },
    { box: "left", code: "4", id: "`organisation.buyerCategory` (b2c:… and b2b:…)", label: "Buyer's category (with \"(B2C)\" or \"(B2B)\" when both are chosen)", options: "BUYER_CATEGORIES", limit: "one", info: "buyerCategory", asked: "once for each relationship chosen, in that relationship's group (the business buyer's in the right column when both are chosen)" },
    { box: "left", code: "5", id: "`organisation.endUser` (rel:…)", label: "Buyer & End User relationship", options: "BUYER_USER_RELATIONS", limit: "audience", info: "buyerUserRelation", asked: "the buyer's category is Proxy or Dual-Intent, for that relationship, in its group (the business buyer's in the right column when both are chosen)" },
    { box: "left", code: "6", id: "`organisation.endUser` (age:…)", label: "End User's Life-Stage", options: "USER_LIFE_STAGES", limit: "audience", info: "userLifeStage", asked: "B2C with a Proxy or Dual-Intent buyer, and more than one life stage fits (else set, not shown)" },
    { box: "right", code: "2", id: "`organisation.audience` (solo, smb, mid, enterprise)", label: "Audience Specialisation & Scale", options: "AUDIENCE_SCALES", limit: "audience", info: "audienceScale", asked: "B2B is chosen: the first of the business buyer's questions, in the right column when both are chosen, else in the left under question 1 (frozen there until a relationship is chosen)" },
    { box: "right", code: "7", id: "organisation.purpose", label: "Purpose", options: "PURPOSES", limit: "outcome", info: "purpose", asked: "always; only the purposes that fit the answers above are offered" },
    { box: "under", code: "11", id: "the part's answer, key `positioning`", label: "Notes", options: null, limit: "note", info: null, asked: "always (optional)" }
];
const POSITIONING_BOXES = { left: "The left column: the relationship, then the consumer buyer (B2C), or the one relationship chosen", right: "The right column: the business buyer (B2B) when both are chosen, then what is offered", under: "Under both columns" };
/** Positioning's questions that left the tile (owner, 2026-11-08: "Move all three"): their saved keys stay readable, and each old answer starts its new place. */
const POSITIONING_RETIRED = [
    ["8", "Differentiation (`organisation.differentiation`)", "moved to the Segment's own section Differentiation, once per Segment after its Competitors: K14 (Questions 14); the old answer is its start"],
    ["9", "Outcome for the buyer (`organisation.outcome`)", "moved to the Offering's O4, its one owner, through the crosswalk (Research 3, 5.2a; Questions 16); the old answer starts O4's ticks"],
    ["10", "Outcome for the end user (`organisation.outcomeUser`)", "moved to the Segment's End user part (End user, 9), then to each Profile's end-user part: E4 (Questions 13, 2.1; 2026-11-08); the old answer is its start"]
];

/** The Segment (Questions 12): saved id -> [code, asked when, starts]. The code of a box's question is "Box N, M"; the end user's, "End user, M". */
const SEGMENT_CODES = {
    kind: ["Box 1, 0", "Positioning chose both B2C and B2B, and this is the third Segment or a later one"],
    age: ["Box 1, 1", "the buyer is people; the terms follow the buyer's life stage (Positioning 3)"],
    education: ["Box 1, 2", "the buyer is people and the age is not Minors"],
    work: ["Box 1, 3", "the buyer is people; set to No (not shown) for Active Retirees and Dependent seniors", "from the age group: Minors and Young adults No (then Student), Established to Mature Yes, retirees No (then Retired)"],
    work2: ["Box 1, 4", "Box 1, 3 is No; set to Retired (not shown) for Active Retirees and Dependent seniors", "with Box 1, 3, from the age group"],
    workenv: ["Box 1, 5", "Box 1, 3 is Yes; held back while Planning (owner, 2026-11-08), its saved answer kept"],
    workschedule: ["Box 1, 6", "Box 1, 3 is Yes"],
    workincome: ["Box 1, 7", "Box 1, 3 is Yes; held back while Planning (owner, 2026-11-08), its saved answer kept; orders O3 (owner, 2026-11-18)"],
    income: ["Box 1, 8", "the buyer is people and the age is not Minors"],
    gender: ["Box 1, 9", "the buyer is people"],
    reach: ["Box 2, 1", "always"],
    area: ["Box 2, 2", "Box 2, 1 is the city or town, the state or region, or the country (from Planning, owner, 2026-11-18)"],
    orgtype: ["Box 3, 1", "the buyer is a business; set (not shown) where the scale leaves one type"],
    size: ["Box 3, 2", "the buyer is a business and not self-employed; set (not shown) where the scale leaves one size"],
    sector: ["Box 3, 3", "never asked: a record of Box 3, 4's sector, said under the box (owner, 2026-11-18)"],
    industry: ["Box 3, 4", "the buyer is a business; every industry under its sector's heading (owner, 2026-11-18)"],
    comfort: ["Box 4, 1", "always"],
    social: ["Box 4, 2", "the buyer is people"],
    discover: ["Box 4, 3", "always (Sales calls or tenders for a business only); ordered by Box 4, 1 (1 or 2: the printed and in-person ways first) and Box 2, 1 (a city: passing by, flyers and events first; anywhere online: the online ways first)"],
    advertising: ["Box 4, 3a", "Box 4, 3 is Adverts in newspapers, magazines, radio or TV (owner, 2026-11-16 17:38)"],
    share: ["Box 4, 4", "the buyer is people; held back while Planning (owner, 2026-11-08), its saved answer kept; asked before Box 4, 3 (owner, 2026-11-18)"],
    trigger: ["Box 4, 5", "the buyer is people"],
    path: ["Box 4, 6", "the buyer is people; ordered by Box 4, 5 (boredom or a friend or creator: On impulse first; a need: When they urgently need it and After comparing options first)"],
    setting: ["Box 4, 7", "always"],
    marketplaces: ["Box 4, 7a", "Box 4, 7 is On a marketplace (owner, 2026-11-15 16:26); ends in Other, written in as a numbered list"],
    shops: ["Box 4, 7b", "Box 4, 7 is In a shop or Both online and in shops (owner, 2026-11-15 16:26)"],
    authorise: ["Box 4, 9", "the buyer is a business; answered (not shown) for a self-employed customer", "where not answered, a Public body (Box 3, 1) or Large (Box 3, 2) sets Formal procurement, Micro or Self-employed One person decides"],
    tam: ["Box 5, 1", "always; \"potential buyers\" where the buyer is Proxy or Dual-Intent"],
    trajectory: ["Box 5, 2", "always"],
    trends: ["Box 5, 3", "always"],
    competition: ["Box 5, 4", "always"],
    "u-age": ["End user, 1", "the Segment's own buyer is Proxy or Dual-Intent; working-age terms only for a business Segment (Young adult to Mature, 2026-11-08), every term for an Institution or membership body (2026-11-09); not shown when one term is left"],
    "u-school": ["End user, 2", "the end user is under 18 and the relationship is Parent or guardian, Caregiver, Family member or Institution or membership body (2026-11-09)"],
    "u-comfort": ["End user, 8", "an end user who is not a Baby"]
};
/** The Segment's question asked once in its Competitors column (box `competitors`): listed under the Competitor card, as K14. */
const SEGMENT_ON_COMPETITOR = { differentiation: ["K14", "once per Segment, in its own section Differentiation after its Competitor cards (moved from Positioning 8, 2026-11-08); the options K10's ticks argue for first (the crosswalk, Questions 14), then Positioning's order as built", "Positioning's answer saved before 2026-11-08 (`organisation.differentiation`), else the K10 ticks across the Segment's competitors through the crosswalk (Questions 14; 2026-11-09), within the stage's limit; a saved answer wins"] };
/** The Segment's questions that moved on (owner, 2026-11-08): the saved key stays readable and settled, as the start of its new place. */
const SEGMENT_RETIRED = [
    { code: "End user, 3", was: "Are your customers working? (`u-work`)", by: "nothing reads it: retired (owner, 2026-11-17)", owner: "Questions 12, The end user" },
    { code: "End user, 4", was: "Why are your customers not working? (`u-work2`)", by: "nothing reads it: retired (owner, 2026-11-17)", owner: "Questions 12, The end user" },
    { code: "End user, 5", was: "What kind of work do your customers do? (`u-job`)", by: "nothing reads it: retired (owner, 2026-11-17)", owner: "Questions 12, The end user" },
    { code: "End user, 6", was: "What kind of organisation are their clients? (`u-orgtype`)", by: "nothing reads it: retired (owner, 2026-11-17)", owner: "Questions 12, The end user" },
    { code: "End user, 7", was: "How big are their clients' organisations? (`u-size`)", by: "nothing reads it: retired (owner, 2026-11-17)", owner: "Questions 12, The end user" },
    { code: "End user, 9", was: "Outcome for the end user (`u-outcome`; Positioning 10 until 2026-11-08)", by: "each Profile's end-user part: E4 (Questions 13, 2.1; 2026-11-08); the Segment's saved answer is its start", owner: "Questions 12, The end user" },
    { code: "Box 4, 8", was: "How do you take payments? (`pay`)", by: "each Offering's O38 (owner's pick 2026-12-23 23:22 UTC+2, \"Move it to the Offering\"); the saved answer starts each of the Segment's Offerings once", owner: "Questions 12, Box 4, 8" }
];

/** The Profile (Questions 13): saved id -> [code, asked when, starts]. A3 and A3b, and the people's and the business's Needs, are one place on the card. */
const PROFILE_CODES = {
    a2: ["A2", "a people Segment whose gender mix is answered and is not 3 (balanced)", "Man where the Segment's gender mix is 1 or 2, Woman where it is 4 or 5"],
    a1: ["A1", "always (held to the Segment's age group)"],
    a7: ["A7", "a people Segment, unless its age group is only Minors; ordered by the relationship (Parent or guardian: with a partner and children, single parent first; Spouse or partner: with a partner first)"],
    a3: ["A3", "a people Segment whose customers are working (Box 1, 3 is Yes)"],
    a3b: ["A3b", "a business Segment, unless its customers are self-employed (then set to Owner / partner, not shown)", "", "a3"],
    a5: ["A5", "a business Segment, a Segment with an end user, or an age group with Minors", "all five where One person decides; with an end user, Places the order and Makes the final decision (Dual-Intent: and Uses it); else from the job level"],
    b1: ["B1", "always"],
    c1: ["C1", "always", "from where the Segment shops: a phone, a computer, or both"],
    c2: ["C2", "unless the Segment's online comfort is rated 1"],
    c3: ["C3", "the Segment discovers through online communities / forums"],
    c4: ["C4", "a people Segment that socialises online and in person or mostly in person; every business Segment"],
    d1: ["D1", "unless the Segment buys on impulse or when it urgently needs it", "from the Segment's path: comparing options (reviews), a recommendation (what others recommend)"],
    d2: ["D2", "always", "a formal proposal where the decision has formal procurement; else from online comfort (4 or 5 alone, 1 or 2 a person); else from D1 (a demo or a quote: formal; a meeting or call: a person)"],
    d3: ["D3", "a people Segment"],
    e1: ["E1", "always; in the end user's part where the Segment has an end user (Dual-Intent: of a typical user); a minor end user of a Proxy buyer is not offered Revenue, Compliance or Efficiency"],
    e2: ["E2", "always; in the end user's part where the Segment has an end user (Dual-Intent: of a typical user); a minor end user of a Proxy buyer is not offered Cost"],
    e3: ["E3", "always; ordered by B1 (Affordability: Price; Reputation: Credibility; Safety / security: Risk; Support: Support)", "Price where the Segment's household income is rated 1"],
    functional: ["N1", "always (above the numbered list \"Their own tasks\"); in the end user's part where the Segment has an end user"],
    emotional: ["N2", "a people Segment; in the end user's part where it has one"],
    "emotional-b2b": ["N3", "a business Segment; in the end user's part where it has one", "", "emotional"],
    social: ["N4", "a people Segment; in the end user's part where it has one; a Baby or Child end user of a Proxy buyer is offered Stylish and Included only, a Teenager all but Impactful"],
    "social-b2b": ["N5", "a business Segment; in the end user's part where it has one", "", "social"]
};
/**
 * The end user's own questions (Questions 13, 2.1; owner, 2026-11-08), saved under `user.questions` on the Profile: saved id -> [code, asked when, starts]. A question the buyer's part
 * asks too keeps its code with the part after it ("A1 (end user)"); a question of the end user's only takes the next free code of its letter (A8, E4). Codes are permanent.
 */
const PROFILE_USER_CODES = {
    a1: ["A1 (end user)", "the Segment has an end user (held to its end-user stage, End user, 1)"],
    a7: ["A7 (end user)", "a people Segment with an end user of 18 or more (End user, 1)"],
    outcome: ["E4", "the Segment has an end user (moved from the Segment's End user, 9, 2026-11-08); ordered by Positioning's purposes and life stages", "the Segment's End user, 9 saved before, else Positioning's answer saved before 2026-11-08 (`organisation.outcomeUser`), within the stage's limit; a saved answer wins"]
};
/** Profile questions in the doc that are not built: [code, box, label, control, asked when, after (the saved id they stand after)]. */
const PROFILE_NOT_BUILT = [
    ["A4", "personal", "Which kind of business is it?", "one choice", "a business Segment whose industry is answered", "a3b"],
    ["A6", "personal", "Specialised needs: the optional tick \"Add specialised accessibility or caregiving profiles\", which opens A6a to A6d", "tick", "always (optional)", "a5"],
    ["A6a", "personal", "Do they have specific accessibility or user needs?", "one choice", "the A6 tick is ticked", "a5"],
    ["A6b", "personal", "What is their primary functional limitation category?", "ticks", "A6a is temporary or permanent", "a5"],
    ["A6c", "personal", "Do they balance high-intensity caregiving or family life roles?", "one choice", "the A6 tick is ticked", "a5"],
    ["A6d", "personal", "What is their household or caregiving structure?", "ticks (2 max)", "A6c is any Yes", "a5"]
];
/** Codes the documents list as dropped or merged (Questions 13, section 8: the codes of Questions 2's Profile). */
const PROFILE_RETIRED = [
    ["P11", "Where do they look (channel categories)", "split into C2, C3 and C4"],
    ["P13", "How do they usually buy", "the Segment asks it (Box 4, 7)"],
    ["P14", "How do they like to pay", "each Offering asks it (Questions 16, O38; the Segment's Box 4, 8 until 2026-12-23)"],
    ["P15", "Devices", "C1"],
    ["P16", "How comfortable are they online", "the Segment asks it (Box 4, 1)"],
    ["P22", "How is the decision made", "the Segment's Box 4, 9 and A5"],
    ["A8", "How comfortable is the end user online", "the Segment's End user, 8 (owner, 2026-11-17)"]
];
const PROFILE_BOX_TITLES = { goals: "Goals", challenges: "Challenges", objections: "Objections", needs: "Needs" };
const PROFILE_SECTION = { personal: "3", psychographics: "4", hubs: "5", habits: "6", goals: "7", challenges: "7", objections: "7", needs: "10" };

/** The Competitor (Questions 14): the box of each question (as the card asks them: `PART_QUESTIONS` in `CompetitorCard.tsx`), the code is the id in capitals. */
const COMPETITOR_BOXES = [
    ["offerings", ["k1", "k15"]], ["market", ["k2", "k3", "k4"]], ["acquisition", ["k5"]], ["experience", ["k6", "k7"]],
    ["swot", ["k8", "k9"]], ["insights", ["k10"]]
];
const COMPETITOR_CONTROLS = {
    k1: "FittingRadioChoice", k4: "RatingScale", k5: "TickField per channel, then OptionPicker per sub-channel", k6: "RatingScaleGroup (selectable, ends in Other)",
    k7: "RatingScaleGroup", k8: "RatingScaleGroup", k9: "RatingScaleGroup", k10: "BusinessTicks", k15: "NumberCell (From, To), TickField (Not known yet)"
};
const COMPETITOR_RETIRED = [
    ["K11", "What could you do differently? (its number later on 2026-11-04)", "K10 (renumbered before codes were permanent)"],
    ["K12", "What could you do differently? (its number earlier on 2026-11-04)", "K10 (renumbered before codes were permanent)"],
    ["K13", "What could you do differently? (its first number, 2026-11-04)", "K10 (renumbered before codes were permanent)"]
];

/** The Offering (Questions 16): saved id -> [code, asked when, starts]. */
const OFFERING_CODES = {
    o31: ["O31", "a Digital or Physical product", "from the activity code (section 14 of the plan \"Offering cards\"; a Physical product's from Questions 16, O31 and O32), ordered by the Segment"],
    o32: ["O32", "a Digital or Physical product, once O31 is chosen", "from the activity code where it names one"],
    o33: ["O33", "a Digital product, once O31 is chosen"],
    o36: ["O36", "a Physical product whose Which? may be made for children, where who buys does not keep it (Questions 16, O36)", "Yes where the Segment's people are babies or children (minors in GB and Ireland); else No; kept from Positioning and the Segment where its table says"],
    o37: ["O37", "a Physical product whose Which? changes a legal line in the organisation's country, with two groups or more left by the codes (Questions 16, O37)", "a toy's age group from the end user's age; else none"],
    o34: ["O34", "a Service", "from the activity code (section 14 of the plan)"],
    o4: ["O4", "always", "from the Segment's Differentiation (K14), then the buyer's outcome saved on Positioning before 2026-11-08, through the value crosswalk (up to three)"],
    o8: ["O8", "a Profile of the Segment ticked a worry in E3 other than Support"],
    o25: ["O25", "the Type is chosen; its options by the Type (a Service's by O34)", "a Physical product: A single item; a Digital product: from O31 and O32; a Service: the first its end result offers"],
    o25m: ["O25m", "O25 is An amount by length, area, weight or volume"],
    o26: ["O26", "a Physical product", "from the activity code: a maker's code, You make it; a shop's or a wholesaler's, You resell it"],
    o26m: ["O26m", "a Physical product you make", "You make it"],
    o26a: ["O26a", "a Physical product made or bought from another business; the label names the Organisation's country"],
    o26s: ["O26s", "a Physical product made or bought from another business", "You send it"],
    o27: ["O27", "a Physical product you make (a resold one is kept: before the order)", "Before the order"],
    o35: ["O35", "a Service", "Your own team"],
    o28: ["O28", "always, unless the card works it out (a retainer, a share of each sale, a marketplace that sells once)", "a Digital product: from O25; else Once"],
    o28f: ["O28f", "O28 is On a subscription (a retainer is kept: each month)"],
    o29: ["O29", "always, unless the card works it out (access for a time: online); a Service's options by O25", "a Physical product: Delivered to them; a downloaded Digital product: They download it"],
    o29d: ["O29d", "a Physical product delivered to them", "Their address"],
    o20: ["O20", "a Physical product delivered to them and sent by you; ends in Other, written in as a numbered list", "from the Segment's reach"],
    o29p: ["O29p", "a Physical product they pick up", "Your shop or studio"],
    o29s: ["O29s", "a Digital product they download", "a phone app: an app store; a Segment on a marketplace: the marketplace; else your website"],
    o29w: ["O29w", "a Service given in person", "from the activity code where it says where"],
    o22: ["O22", "a Service in a live online session; ends in Other, written in as a numbered list"],
    o21: ["O21", "a Service sent by you online, unless every marketplace hands the files over; ends in Other, written in as a numbered list"],
    o39: ["O39", "a Service sold by the session or visit, the course or hours or days of work, given live online or in person; more than one way offered (one is kept); options from the Segment's Where do your customers buy? and its booking marketplaces that fit the end result", "On your booking page, where offered"],
    o40: ["O40", "the Segment's Where do your customers buy? has In a shop; a Service hides Shops that stock it, Distributors or wholesalers and Your own shop or studio (Where? At your place counts as it), and A space inside another shop unless given in person; picked up from your shop, studio or workshop hides Your own shop or studio (it counts as it); made after the order hides Distributors or wholesalers, a subscription hides both; ordered by who buys, where they are, the role, where it is given and the codes", "The Offering before's answer"],
    o38: ["O38", "the Segment buys from you yourself (online, your own shop, markets or directly, or nothing said), and no marketplace or app store alone hands over its download; more than one way offered; no Cash online only, no invoicing for people, no Buy Now, Pay Later for Minors", "the Offering before it in the Segment; for the first, Digital wallets where they buy online, Invoice or purchase order where a manager signs off or a formal procurement decides"],
    o30: ["O30", "more than one option is offered (else kept); invoice terms only where the Offering takes invoices (O38)", "a Service sold as a project: A deposit; else Before they get it"],
    o15: ["O15", "a Physical product or a Service, unless the card works it out (a download, a session, a subscription; a product made before and sent in one country)"]
};
const OFFERING_NOT_BUILT = [
    ["O12", "Is a minimum age to buy it set by law?", "no longer a question: a derived Review item from the activities and the country (proposed, owner 2026-11-06)"]
];
const OFFERING_RETIRED = [
    ["O1", "What is it? (the forms; the Classes & events tick)", "the Type and O34 with O25 (a skill they learn, by the session or the course; the plan \"Offering cards\", 2026-12-22)"],
    ["O2", "Can your customers buy it today?", "Ready From on the Sales Forecast, asked of every Offering (2026-12-22)"],
    ["O3", "On what terms do they pay for it?", "O25 (what one sale is) and O28 (how they buy it) (2026-12-22)"],
    ["O3b", "When do they pay?", "O30 (2026-12-22)"],
    ["O6", "How do your customers receive it?", "O29 and its follow-ups (2026-12-22)"],
    ["O10", "What do your customers need to give you?", "O29w (where a Service is given) (2026-12-22)"],
    ["O14", "How is it offered?", "O27 (when it is made) and the Price Options (2026-12-22)"],
    ["O18", "Conditions of sale", "the Purchase & Delivery Notes and the Legal lines (2026-12-22)"],
    ["O24", "Is it one of these kinds of product?", "the activity code alone (2026-12-22)"],
    ["O5", "Benefits (merged)", "O4 (merged 2026-10-26)"],
    ["O9", "What else is included", "the Content & Scope Notes, and O14"],
    ["O11", "What they spend on (Questions 2, 6.8)", "not asked: nothing would read it (kept as a thought)"],
    ["O13", "What job does it do for them?", "the Profile's Functional need (Questions 13, section 10) and Functional Needs Addressed (retired 2026-11-07)"],
    ["O7", "What help do you give after they buy?", "the Segment's Support & Communication, 1 (where customers reach you for help; owner, 2026-12-17): the relationship types come from its ticks"],
    ["O16", "How fast do you reply?", "the Segment's Support & Communication, 2, once for every Offering (the fastest saved reply moved there; owner, 2026-12-17)"],
    ["O23", "How do you keep in touch after the sale?", "the Segment's Support & Communication, 3, once for every Offering (the saved ticks merged; owner, 2026-12-17)"],
    ["O17", "What comes with it?", "the Purchase & Delivery Notes (the saved ticks moved there once; owner, 2026-12-17); a plan sold after the sale is an Offering of its own (Questions 4, section 16)"]
];
/** The Segment's questions asked once under its Offering tiles, in the Offerings dialog's last section, Support & Communication (box `support`; owner, 2026-12-17): listed under the Offering card. */
const SEGMENT_ON_OFFERINGS = {
    help: ["Support, 1", "always; the options follow the answers: Phone call, Text / SMS, Messaging apps, Email and Other always; one tick for each social platform and each community the Profiles name (Messages on Instagram, Your community on Slack; C2, C3); live chat, contact form and help centre where they shop online; one tick for each marketplace they buy on (Messages on Etsy); video call for a live online Offering (O6) or a business Segment; in person for a shop or studio, or an Offering received in person or collected", "where an Offering's help after the sale (O7) was saved before 2026-12-17: Email for personal, dedicated or automatic help, Help centre / FAQ for guides"],
    reply: ["Support, 2", "always from Launching; held back while Planning, its saved answer kept", "the fastest reply saved on the Segment's Offerings (O16) before 2026-12-17"],
    keep: ["Support, 3", "always from Launching; held back while Planning, its saved answer kept; Only when they get in touch stands alone; ends in Other, written in as a numbered list", "the ticks saved on the Segment's Offerings (O23) before 2026-12-17, merged"]
};

/**
 * RESERVED CODES (B2, the owner's approved plan of 2026-11-18, §3; registered before they are built, so their codes are fixed): the Identity System's Purpose &
 * Beliefs (Questions 9, section 5), the Brand System's Ambassador (Questions 11, section 7), the Strategy System's SWOT and Strategic Compass (Questions 21, section 4) and
 * the Financials' price and funding questions (Questions 20, sections 4 and 12.2). Each
 * leaves this list for its card's map when it is built. [code, the question or text, the key it is saved under, the owner].
 */
const RESERVED = [
    ["PB1", "Mission", "Identity, section 1, `mission`", "Questions 9, 5"],
    ["PB2", "Vision", "Identity, section 1, `vision`", "Questions 9, 5"],
    ["PB3", "Values", "Identity, section 2, `values`", "Questions 9, 5"],
    ["PB4", "Principles", "Identity, section 2, `principles`", "Questions 9, 5"],
    ["PB5", "Philosophy", "Identity, section 2, `philosophy`", "Questions 9, 5"],
    ["PB6", "Manifesto", "Identity, section 2, `manifesto`", "Questions 9, 5"],
    ["PB7", "What will your business be when your Vision comes true?", "Identity, section 1, `visionAmbitions`", "Questions 9, 3.8", "retired 2026-12-23: answers moved into PB18 (owner)"],
    ["PB8", "Where will your customers be?", "Identity, section 1, `visionReach`", "Questions 9, 3.8", "retired 2026-12-23: answers moved into PB18 (owner)"],
    ["BA1", "Which character fits your Ambassador best?", "Brand, `ambassador.character`", "Questions 11, 2", "built 2026-11-19 (`AmbassadorChoices.ts`)"],
    ["BA2", "How does your Ambassador dress?", "Brand, `ambassador.dress`", "Questions 11, 2", "built 2026-11-19 (`AmbassadorChoices.ts`)"],
    ["BA3", "What surroundings suit your Ambassador?", "Brand, `ambassador.setting`", "Questions 11, 2", "built 2026-11-19 (`AmbassadorChoices.ts`)"],
    ["BA4", "How does your Ambassador come across?", "Brand, `ambassador.energy`, `ambassador.expression`", "Questions 11, 2", "built 2026-11-19 (`AmbassadorChoices.ts`)"],
    ["BA6", "What tone does your Ambassador use?", "Brand, `ambassador.tone`", "Questions 11, 2", "built 2026-11-19 (`AmbassadorChoices.ts`)"],
    ["BA7", "Which words suit your customers?", "Brand, `ambassador.words`", "Questions 11, 2", "built 2026-11-19 (`AmbassadorChoices.ts`)"],
    ["BA8", "How should people feel when they first meet your brand?", "Brand, `ambassador.feeling`", "Questions 11, 2", "built 2026-11-19 (`AmbassadorChoices.ts`)"],
    ["BA9", "What should people remember you for?", "Brand, `ambassador.remembered`", "Questions 11, 2", "built 2026-11-19 (`AmbassadorChoices.ts`)"],
    ["SW1", "How could these changes affect you?", "Strategy, `strategyFoundation.changeEffects`", "Questions 21, 4", "built 2026-11-19 (`StrategyChoices.ts`)"],
    ["SC1", "What will this period's strategy mainly do?", "Strategy, `strategyFoundation.stance`", "Questions 21, 4", "built 2026-11-19 (`StrategyChoices.ts`)"],
    ["SC2", "Where will growth come from in this period?", "Strategy, `strategyFoundation.growth`", "Questions 21, 4", "built 2026-11-19 (`StrategyChoices.ts`)"],
    ["SC3", "Which Segment comes first?", "Strategy, `strategyFoundation.firstSegmentId`", "Questions 21, 4", "built 2026-11-19 (`StrategyChoices.ts`)"],
    ["LF2", "Is your work a regulated profession?", "Identity, Definition, `organisation.regulatedProfession`", "Questions 10, 6", "built 2026-11-19 (`LegalFacts.ts`; only where no activity code is given)"],
    ["LF3", "Is this person part of your family?", "Business, a paid Staff card, `family`", "Questions 10, 6", "built 2026-11-19 (`LegalFacts.ts`; a business that is not a company only, HSE40)"],
    ["PB10", "Who do you serve first?", "Identity, section 1, `missionServes`", "Questions 9, 8", "retired 2026-12-23: answers moved into PB14 (owner)"],
    ["PB11", "What do you offer them?", "Identity, section 1, `missionOffers`", "Questions 9, 8", "retired 2026-12-23: answers moved into PB15 (owner)"],
    ["PB12", "What do they gain?", "Identity, section 1, `missionGains`", "Questions 9, 8", "retired 2026-12-23: answers moved into PB16 (owner)"],
    ["PB14", "Who do you serve?", "Identity, section 1, `missionWho`", "Questions 9, 9", "built 2026-12-23 (`MissionChoices.ts`, owner)"],
    ["PB15", "What do you do for them?", "Identity, section 1, `missionWhat`", "Questions 9, 9", "built 2026-12-23 (`MissionChoices.ts`, owner)"],
    ["PB16", "Why does it matter to them?", "Identity, section 1, `missionWhy`", "Questions 9, 9", "built 2026-12-23 (`MissionChoices.ts`, owner)"],
    ["PB17", "What will be different for your customers by [year]?", "Identity, section 1, `visionCustomers`", "Questions 9, 9", "built 2026-12-23 (`MissionChoices.ts`, owner)"],
    ["PB18", "What will your business be by then?", "Identity, section 1, `visionBusiness`", "Questions 9, 9", "built 2026-12-23 (`MissionChoices.ts`, owner)"],
    ["PB19", "Who else does your business help?", "Identity, section 1, `missionAlso`", "Questions 9, 9", "built 2026-12-26 (`MissionChoices.ts`, owner)"],
    ["PB13", "What matters most in how you work?", "Identity, section 2, `valueKinds`", "Questions 9, 8", "built 2026-11-20 (approved 22:08 UTC+2, option A)"],
    ["SW2", "Which of these fit you?", "Strategy, the quadrant's list, `strategyFoundation.swot`", "Questions 21, 10", "built 2026-11-20 (approved 22:08 UTC+2)"],
    ["K16", "Which of the Profile's needs do they meet?", "Business, a Competitor card, `k16`", "Questions 14, K16; Questions 20, 15.3", "built 2026-11-21 (`CompetitorQuestions.ts`, `CompetitorCard.tsx`)"],
    ["K17", "What kind is it? (a service: What do customers have at the end?)", "Business, a Competitor card, `k17`", "Questions 14, K17; Questions 20, 12", "built 2026-12-24 (`CompetitorQuestions.ts`, `OfferingKinds.ts`, owner)"],
    ["K18", "Which?", "Business, a Competitor card, `k18`", "Questions 14, K18; Questions 20, 12", "built 2026-12-24 (`CompetitorQuestions.ts`, `OfferingKinds.ts`, owner)"]
];
/** Codes withdrawn before they were ever registered: kept so they are never reused. [code, what it asked, why]. */
const RESERVED_WITHDRAWN = [
    ["BA5", "How close does the business stay to its customers?", "withdrawn 2026-11-12 before registration: the relationship type (J3, Questions 17) answers it (Questions 11, 7)"],
    ["LF4", "What do you keep people's details for?", "withdrawn 2026-11-19 21:44 UTC+2 before release: the ICO suggestion names the exemption itself, so the question added nothing (owner: \"What is the point of the: What do you keep people's details for?\"; Questions 10, 6)"]
];

/** False positives of the citation check: a token in a questionnaire document that looks like a question code and is not one. [doc number, token, why]. */
const CITATION_ALLOW = [
    ["questions/02-questionnaire-specification.md", "C5", "Questions 2's own earlier ids (the withdrawn list of 2026-10-26), not a Profile code"],
    ["questions/03-question-guide.md", "C5", "Questions 3's earlier founder question (\"Do you plan to hire?\", merged into its C4), not a Profile code"],
    ["questions/16-offering-questions.md", "O19", "a proposed code, placed in Revenue & Pricing (Questions 20, 12.2; owner, 2026-11-17 07:16): it enters the register when built"],
    ["questions/17-customer-engagement.md", "O19", "the same proposed code (Questions 20, 12.2)"],
    ["questions/20-financials-and-inventory.md", "O19", "the same proposed code (Questions 20, 12.2)"],
    ["questions/21-strategy.md", "O19", "the same proposed code (Questions 20, 12.2)"],
    ["questions/01-questionnaire-plan.md", "O19", "the same proposed code (Questions 20, 12.2), in the order of work moved here from Questions 21, section 8"],
    ["questions/01-questionnaire-plan.md", "D4", "the owner's decision D4 of the order of work (moved from Questions 21, section 8), not a Profile code"],
    ["questions/01-questionnaire-plan.md", "D6", "the owner's decision D6 of the order of work (moved from Questions 21, section 8), not a Profile code"],
    ["questions/21-strategy.md", "PB9", "a proposed code (Questions 21, section 9, P3, waiting for the owner): it enters the register when built"]
];

/* --------------------------------------------------------------------------------------------------------------------------------------------- */

/** The definitions, bundled in memory: the engine files run as they are; the editors' shared files need their JSX, CSS imports and React. */
async function loadCode() {
    const entry = [
        "export * as segment from './src/framework/engine/choices/SegmentQuestions.ts';",
        "export * as profile from './src/framework/engine/choices/ProfileQuestions.ts';",
        "export * as competitor from './src/framework/engine/choices/CompetitorQuestions.ts';",
        "export * as offering from './src/framework/engine/choices/OfferingQuestions.ts';",
        "export * as legal from './src/components/interview/editors/legal/shared.tsx';",
        "export * as foundation from './src/components/interview/editors/foundation/shared.tsx';",
        "export { ratingScaleMeaning, withRatingMeaning } from './src/components/controls/RatingScaleEnds.tsx';",
        "export { FIRST_VERSION_COUNTRIES } from './src/framework/engine/legal/LegalEntityJurisdictions.ts';",
        "export { citedWords } from './src/framework/engine/Sources.ts';"
    ].join("\n");
    const out = await build({
        stdin: { contents: entry, resolveDir: R, loader: "ts" }, bundle: true, write: false, format: "esm", platform: "node",
        jsx: "automatic", loader: { ".css": "empty" }, logLevel: "error"
    });
    return import("data:text/javascript;base64," + Buffer.from(out.outputFiles[0].text).toString("base64"));
}

const cell = text => String(text ?? "").replace(/\|/g, "/").replace(/\s*\n\s*/g, " ").trim() || "–";
const list = options => options.map(option => option.label).join("; ");
/** A "Based on:" line's `{sourceId}` as its in-text citation (Sources.ts, citedWords; set once the code is loaded). */
let cited = text => text;
/** An "i" point as shown: a string, or a source ("Based on: …"). */
const point = entry => typeof entry === "string" ? cited(entry)
    : entry && entry.source ? (entry.title ?? "Based on") + ": " + [entry.source.authors?.join(", "), entry.source.year && "(" + entry.source.year + ")", entry.source.title].filter(Boolean).join(" ")
        : String(entry);
const STAGES = [["plan", "Planning"], ["launch", "Launching"], ["manage", "Managing"], ["grow", "Growing"]];

function rows(code) {
    const { segment: S, profile: P, competitor: C, offering: O, legal: L, foundation: F, ratingScaleMeaning, withRatingMeaning, FIRST_VERSION_COUNTRIES } = code;
    const cards = [];
    const control = (question, options) => question.number ? "NumberCell"
        : question.rating && question.many ? "RatingScaleGroup (selectable)"
            : question.rating ? "RatingScale"
                : question.many ? "BusinessTicks" + (question.other ? " (ends in Other, written in)" : "")
                    : S.segmentRowChoice({ ...question, box: "demographics", many: false }, options) ? "FittingRadioChoice" : "RadioChoice";
    const ratingInfo = question => question.rating ? withRatingMeaning(question.info, question.rating) : [...question.info];
    const ratingOptions = question => question.many
        ? "ticked, then each rated 1 to 5: " + list(question.options)
        : "the points 1 to 5 (" + question.rating.low + " to " + question.rating.high + ")";

    /* ---- Organisation ---- */
    {
        const region = new Intl.DisplayNames(["en-GB"], { type: "region" });
        const countries = [...FIRST_VERSION_COUNTRIES].map(id => region.of(id)).sort().join("; ") + "; then Other";
        const info = key => key === "activities"
            ? [L.activitiesInfo("GB") + " (for the United Kingdom; each of the six names its own scheme)", "For Other: " + L.activitiesInfo("")]
            : key ? L.INFO[key].map(point) : [];
        cards.push({
            title: "Organisation", where: "Identity System, page 1, the tile Organisation", owner: "Questions 7",
            source: "the order and the controls of `src/components/interview/editors/legal/useLegalFieldsAndSections.tsx` (kept in this script), the \"i\" texts from `INFO` in `legal/shared.tsx`",
            boxes: Object.entries(ORGANISATION_BOXES).map(([box, title]) => ({
                title,
                questions: ORGANISATION.filter(entry => entry.box === box).map(entry => ({
                    code: entry.code, id: entry.id, label: entry.label, control: entry.control, max: "", asked: entry.asked, starts: entry.starts ?? "",
                    status: "built", owner: "Questions 7, " + entry.code,
                    options: entry.options === "countries" ? countries : entry.options, info: info(entry.info)
                }))
            }))
        });
    }

    /* ---- Positioning ---- */
    {
        const limits = kind => kind === "one" ? "1" : kind === "note" ? "" : STAGES.map(([stage]) => L.choiceLimit(stage, kind) ?? "any").join(" / ");
        const optionsOf = name => name === null ? "none" : name === "BUYER_USER_RELATIONS"
            ? "a consumer buyer: " + list(L.BUYER_USER_RELATIONS.b2c) + ". A business buyer: " + list(L.BUYER_USER_RELATIONS.b2b) + " (only those that fit the category and the life stages)"
            : list(L[name]);
        cards.push({
            title: "Positioning", where: "Identity System, page 1, the tile named by the stage: Early Positioning (Planning, Launching), Core Market Positioning (Managing), Corporate & Portfolio Positioning (Growing)", owner: "Questions 8",
            source: "the order of `useLegalFieldsAndSections.tsx` (kept in this script); the options, the limits (`choiceLimit`) and the \"i\" texts from `legal/shared.tsx`. Max is by stage: Planning / Launching / Managing / Growing. Every \"i\" also carries the stage's line (\"At this stage (Planning): choose one. …\")",
            boxes: Object.entries(POSITIONING_BOXES).map(([box, title]) => ({
                title,
                questions: POSITIONING.filter(entry => entry.box === box).map(entry => ({
                    code: entry.code, id: entry.id, label: entry.label,
                    control: entry.limit === "note" ? "OptionalNote" : entry.limit === "one" ? "RadioChoice" : "RadioChoice at 1, BusinessTicks above",
                    max: limits(entry.limit), asked: entry.asked, starts: "", status: "built", owner: "Questions 8, " + entry.code,
                    options: optionsOf(entry.options), info: entry.info ? L.INFO[entry.info].map(point) : ["none (the guidance on the statement is on the \"i\" of the dialog's title)"]
                }))
            })),
            retired: POSITIONING_RETIRED.map(([code, was, by]) => ({ code, was, by, owner: "Questions 8, 8 to 10" }))
        });
    }

    /* ---- Segment ---- */
    {
        // The End user part stands right after who the buyer is (owner, 2026-11-08, P9a): after Demographics (a business Segment's: after Business Data, which comes first there).
        const boxes = F.SUBSECTIONS.segments.segmentDescription.flatMap(part => part.id === "demographics" ? [[part.id, part.title], ["user", "End user"]] : [[part.id, part.title]]);
        const boxNumber = { demographics: 1, geographics: 2, "business-data": 3, purchasing: 4, "market-size": 5 };
        const kind = {
            id: "kind", box: "demographics", label: "Who is this Segment's customer?", many: false,
            options: [{ id: "people", label: "People (B2C)" }, { id: "business", label: "Businesses (B2B)" }],
            info: ["The Segment is one group: people, or businesses.", "Choosing one changes the questions asked; answers that no longer apply are removed."]
        };
        const questions = [kind, ...S.SEGMENT_QUESTIONS];
        cards.push({
            title: "Segment", where: "Business System, page 1, the Segment's Description (the end user's part in the same card)", owner: "Questions 12",
            source: "`SEGMENT_QUESTIONS` in `src/framework/engine/choices/SegmentQuestions.ts` (the card adds Box 1, 0; the Differentiation, saved here too, is listed under the Competitor card as K14); saved under `questions` on the Segment. Max of End user, 9 is by stage: Planning / Launching / Managing / Growing. The words are a direct buyer's (\"your customers\"); a Proxy or Dual-Intent buyer reads \"your buyers\", and the end user's part \"your end users\" (`segmentWho`)",
            boxes: boxes.map(([box, title]) => ({
                title,
                questions: questions.filter(question => question.box === box && !question.startsProfile).map(question => {
                    const [code, asked, starts] = SEGMENT_CODES[question.id] ?? missing("Segment", question.id);
                    const moved = question.fromPositioning;
                    const options = question.rating ? ratingOptions(question)
                        : question.id === "industry" ? S.SEGMENT_SECTORS.map(sector => sector.label + ": " + S.SEGMENT_INDUSTRIES.filter(entry => entry.sector === sector.id).map(entry => entry.label).join(", ")).join(". ")
                            : list(question.options);
                    return {
                        code, id: question.id === "kind" ? "the Description's `" + F.OPTIONAL_DESCRIPTION_PART + "` key, present or not" : question.id,
                        label: question.label, control: moved ? "RadioChoice at 1, BusinessTicks above" : control(question, question.options), max: moved ? STAGES.map(([stage]) => L.choiceLimit(stage, "outcome") ?? "any").join(" / ") : question.max ?? "", asked, starts: starts ?? "",
                        status: "built", owner: "Questions 12, " + (box === "user" ? "The end user" : "Box " + boxNumber[box]), options, info: ratingInfo(question)
                    };
                })
            })),
            retired: SEGMENT_RETIRED
        });
    }

    /* ---- Profile ---- */
    {
        const boxes = [
            ...F.SUBSECTIONS.segments.profileDescription.map(part => [part.id, part.title]),
            ...Object.entries(PROFILE_BOX_TITLES)
        ];
        cards.push({
            title: "Profile", where: "Business System, page 1, a Profile of a Segment; where the Segment's buyer is Proxy or Dual-Intent, in two parts, the buyer and the end user (Questions 13, 2.1)", owner: "Questions 13",
            source: "`PROFILE_QUESTIONS` in `src/framework/engine/choices/ProfileQuestions.ts`; saved under `questions` on the Profile (a rating as `<id>-rating`, an Other as `<id>-other`). The words say \"this person\" until A2 is answered (`profileWho`). A3 and A3b, and the people's and the business's Needs, are one place on the card (one or the other is asked). Where the Segment has an end user, E1, E2 and the Needs stand in the end user's part (`profilePartOf`), written of the end user, the others in the buyer's; the end user's own questions (`PROFILE_USER_QUESTIONS`) are listed last, saved under `user.questions`",
            boxes: boxes.map(([box, title]) => {
                const built = P.PROFILE_QUESTIONS.filter(question => question.box === box).map(question => {
                    const [code, asked, starts, place] = PROFILE_CODES[question.id] ?? missing("Profile", question.id);
                    const options = question.number ? "a number of years, within the Segment's age group"
                        : question.rating ? ratingOptions(question) : question.options.map(option => option.id === "other" && question.other ? "Other (written in)" : option.label).join("; ");
                    return {
                        code, id: question.id, label: P.profileWho(question.label), control: control(question, question.options), max: question.max ?? "", asked, starts: starts ?? "",
                        status: "built", owner: "Questions 13, " + (PROFILE_SECTION[box] === "10" ? "10" : code), options, info: ratingInfo(question), place, after: question.id
                    };
                });
                for (const [code, inBox, label, kindOf, asked, after] of PROFILE_NOT_BUILT.filter(entry => entry[1] === box)) {
                    const at = built.findLastIndex(entry => entry.after === after || entry.notAfter === after);
                    built.splice(at + 1, 0, { code, id: "–", label, control: kindOf, max: "", asked, starts: "", status: "not built", owner: "Questions 13, " + code.slice(0, 2), notAfter: after, unplaced: true });
                }
                return { title, questions: built };
            }).concat([{
                title: "The end user's own questions (a Segment whose buyer is Proxy or Dual-Intent)",
                questions: P.PROFILE_USER_QUESTIONS.map(question => {
                    const [code, asked, starts] = PROFILE_USER_CODES[question.id] ?? missing("Profile (end user)", question.id);
                    const outcome = question.id === "outcome";
                    const options = question.number ? "a number of years, within the Segment's end-user stage"
                        : question.rating ? ratingOptions(question) : list(question.options);
                    return {
                        code, id: "`user.questions." + question.id + "`", label: P.profileUserWho(question.label),
                        control: outcome ? "RadioChoice at 1, BusinessTicks above" : control(question, question.options),
                        max: outcome ? STAGES.map(([stage]) => L.choiceLimit(stage, "outcome") ?? "any").join(" / ") : question.max ?? "", asked, starts: starts ?? "",
                        status: "built", owner: "Questions 13, 2.1", options, info: ratingInfo(question)
                    };
                })
            }]),
            retired: PROFILE_RETIRED.map(([code, was, by]) => ({ code, was, by, owner: "Questions 13, 8" }))
        });
    }

    /* ---- Competitor ---- */
    {
        const TYPES = ["direct", "indirect", "substitutes", "internal", "status-quo"];
        const typeNames = Object.fromEntries(TYPES.map((id, at) => [id, F.SUBSECTIONS.competitors.type[at].title]));
        const titles = { ...Object.fromEntries(F.SUBSECTIONS.competitors.description.map(part => [part.id, part.title])), swot: "SWOT Analysis", insights: "Insights (K10); then, once per Segment, Differentiation (K14)" };
        const OPTIONS = {
            k1: list(C.COMPETITOR_OFFER_OPTIONS),
            k2: list(C.COMPETITOR_REACH_OPTIONS),
            k3: list(C.COMPETITOR_SIZE_OPTIONS),
            k4: "the points 1 to 5 (" + C.COMPETITOR_RATINGS.k4.low + " to " + C.COMPETITOR_RATINGS.k4.high + ")",
            k5: C.COMPETITOR_CHANNEL_OPTIONS.map(channel => channel.label + (C.COMPETITOR_SUBCHANNELS[channel.id] ? " (" + list(C.COMPETITOR_SUBCHANNELS[channel.id]) + ")" : "")).join("; "),
            k6: "the review platforms in the order of the industry and the country, each ticked then rated 1 to 5: " + C.REVIEW_PLATFORMS.map(entry => entry.label + (entry.countries ? " (" + entry.countries.join(", ") + ")" : "")).join("; ") + "; Other (written in)",
            k7: "rows, each rated 1 to 5 (Hard to Easy): " + list(C.COMPETITOR_STAGES),
            k8: "rows, each rated 1 to 5 (Weak to Strong), the Profiles' highest rated first: " + list(C.COMPETITOR_VALUES),
            k9: "rows, each rated 1 to 5 (Threat to Opportunity), the Segment's ticked changes first: " + list(C.COMPETITOR_CHANGES),
            k10: "from the answers above (`competitorOpenings`): the openings each answer makes",
            k15: "an amount range, From and To, in the organisation's currency, per the Segment's terms (O3); or Not known yet (owner, 2026-11-18)"
        };
        cards.push({
            title: "Competitor", where: "Business System, page 1, a Competitor of a Segment", owner: "Questions 14",
            source: "`CompetitorQuestions.ts` (the words by type, `competitorWording`; who is asked, `competitorAsks`; the options and the \"i\", `COMPETITOR_INFO`); the box of each question and its control as the card asks them (`CompetitorCard.tsx`, kept in this script); saved under `questions` on the Competitor",
            boxes: COMPETITOR_BOXES.map(([box, ids]) => ({
                title: titles[box],
                questions: [...ids.map(id => {
                    const asked = TYPES.filter(type => C.competitorAsks(type, id));
                    const words = TYPES.filter(type => type !== "direct" && C.competitorWording(type, id) !== C.competitorWording("direct", id))
                        .map(type => typeNames[type] + ": \"" + C.competitorWording(type, id) + "\"");
                    const rating = C.COMPETITOR_RATINGS[id];
                    const info = [...(rating ? [ratingScaleMeaning(rating)] : []), ...C.COMPETITOR_INFO[id], ...(id === "k6" ? C.REVIEW_PLATFORM_EXAMPLES : []), ...(id === "k8" ? ["(where a Profile chose a value) " + C.COMPETITOR_BAND_LINE] : []), ...(id === "k10" ? ["(and the values that are hard to beat, from the answers above)"] : [])];
                    const radio = S.segmentRowChoice({ id, label: "", box: "demographics", many: false, options: [] }, { k2: C.COMPETITOR_REACH_OPTIONS, k3: C.COMPETITOR_SIZE_OPTIONS }[id] ?? []) ? "FittingRadioChoice" : "RadioChoice";
                    return {
                        code: id.toUpperCase(), id, label: C.competitorWording("direct", id), control: COMPETITOR_CONTROLS[id] ?? radio, max: id === "k10" ? 3 : "",
                        asked: (asked.length === TYPES.length ? "every type" : asked.map(type => typeNames[type]).join(", ")) + (id === "k10" ? ", once an opening exists" : "") + (C.COMPETITOR_HELD_WHILE_PLANNING.includes(id) ? "; held back while Planning (owner, 2026-11-08), its saved answer kept" : ""),
                        starts: "", status: "built", owner: "Questions 14, " + id.toUpperCase(), options: OPTIONS[id], info, words
                    };
                }), ...(box === "insights" ? Object.entries(SEGMENT_ON_COMPETITOR).map(([id, [code, asked, starts]]) => {
                    const question = S.SEGMENT_QUESTIONS.find(entry => entry.id === id) ?? missing("Competitor", id);
                    return {
                        code, id: "`" + id + "` on the Segment (`questions`)", label: "How will you stand apart? (" + question.label + ")", control: "RadioChoice at 1, BusinessTicks above",
                        max: STAGES.map(([stage]) => L.choiceLimit(stage, "outcome") ?? "any").join(" / "), asked, starts, status: "built", owner: "Questions 14, " + code,
                        options: list(L.DIFFERENTIATIONS), info: [L.INFO.differentiation[0], "Started from the openings you ticked on your Competitors (What could you do differently?); change it freely.", ...L.INFO.differentiation.slice(1)].map(point)
                    };
                }) : [])]
            })),
            retired: COMPETITOR_RETIRED.map(([code, was, by]) => ({ code, was, by, owner: "Questions 14, Numbers changed on 2026-11-04" }))
        });
    }

    /* ---- Value Proposition ---- */
    cards.push({ title: "Value Proposition", where: "Business System, page 1, the Segment's Value Proposition", owner: "Questions 15", none: "No questions: the tile shows a draft sentence and the open items, read from the answers of the cards above (`valuePropositionDraft`, `valuePropositionOpenItems` in `OfferingQuestions.ts`); Questions 15 holds it." });

    /* ---- Offering ---- */
    {
        const hybrid = { type: "Hybrid", worries: P.PROFILE_QUESTIONS.find(question => question.id === "e3").options.map(option => option.id) };
        const TYPES = ["Physical product", "Digital product", "Service"];
        const byType = id => TYPES.map(type => [type, list(O.offeringOptions(id, { type, pay: ["invoicepo"] }))]).filter(([, words]) => words !== "");
        const optionsOf = id => id === "o8" ? "from the Profiles' E3 ticks (Support left out: the Segment's Support & Communication, 1, answers it): " + list(O.offeringOptions("o8", hybrid))
            : id === "o4" ? list(O.offeringOptions("o4", {})) + " (the list of B1 and K8)"
                : id === "o30" ? byType(id).map(([type, words]) => type + ": " + words).join(". ") + " (On invoice terms only where the Segment pays by invoice)"
                    : new Set(byType(id).map(([, words]) => words)).size === 1 ? byType(id)[0][1] : byType(id).map(([type, words]) => type + ": " + words).join(". ");
        const notBuilt = OFFERING_NOT_BUILT.map(([code, label, asked]) => ({ code, id: "–", label, control: "none", max: "", asked, starts: "", status: "not built", owner: "Questions 16, " + code, unplaced: true }));
        cards.push({
            title: "Offering", where: "Business System, page 1, an Offering of a Segment", owner: "Questions 16",
            source: "`OFFERING_QUESTIONS` and `OFFERING_BOX_QUESTIONS` in `src/framework/engine/choices/OfferingQuestions.ts` (the options, `offeringOptions`); saved under `questions` on the Offering. Under the name the card asks the Type (Physical product, Digital product, Service), and the Customer Benefit box opens with the Functional Needs Addressed (ticks of the Profiles' numbered tasks; owner, 2026-11-08), neither of them a coded question",
            boxes: [...[...F.SUBSECTIONS.offerings.description, ...F.SUBSECTIONS.offerings.terms].map(part => ({
                title: part.title,
                questions: [...(O.OFFERING_BOX_QUESTIONS[part.id] ?? []).map(id => {
                    const question = O.OFFERING_QUESTIONS.find(entry => entry.id === id);
                    const [code, asked, starts] = OFFERING_CODES[id] ?? missing("Offering", id);
                    // (Each Type offers its own options: the register lists every option of the three, each once.)
                    const shown = id === "o8" ? O.offeringOptions(id, hybrid) : [...new Map(["Physical product", "Digital product", "Service"]
                        .flatMap(type => O.offeringOptions(id, { ...(id === "o30" ? { pay: ["invoicepo"] } : {}), type })).map(option => [option.id, option])).values()];
                    return {
                        code, id, label: question.label, control: control(question, shown), max: question.max ?? "", asked, starts: starts ?? "",
                        status: "built", owner: "Questions 16, " + code.split(" ")[0], options: optionsOf(id),
                        info: [...question.info]
                    };
                }), ...(part.id === "delivery" ? notBuilt : [])]
            })), {
                title: "Support & Communication (once per Segment, the Offerings dialog's last section)",
                questions: Object.entries(SEGMENT_ON_OFFERINGS).map(([id, [code, asked, starts]]) => {
                    const question = S.SEGMENT_QUESTIONS.find(entry => entry.id === id) ?? missing("Offering", id);
                    return {
                        code, id: "`" + id + "` on the Segment (`questions`)", label: question.label, control: control(question, question.options), max: question.max ?? "", asked, starts,
                        status: "built", owner: "Questions 16, Support & Communication", options: list(question.options), info: [...(question.info ?? [])]
                    };
                })
            }],
            retired: OFFERING_RETIRED.map(([code, was, by]) => ({ code, was, by, owner: code === "O13" ? "Questions 16, O13" : "Questions 16, Decided, and still to decide" }))
        });
    }

    // Every engine question has a code, and no code is used twice on a card.
    for (const card of cards) {
        const codes = [...(card.boxes ?? []).flatMap(box => box.questions.map(question => question.code)), ...(card.retired ?? []).map(entry => entry.code)];
        const twice = codes.filter((entry, at) => codes.indexOf(entry) !== at);
        if (twice.length) throw new Error(card.title + ": the code " + twice.join(", ") + " is used twice");
    }
    return cards;
}

function missing(card, id) {
    throw new Error(card + ": the question `" + id + "` has no code. Add one line for it to the card's CODES map in " + SCRIPT + " (the next free code; never reuse one).");
}

function render(cards, commit) {
    const md = [
        "# 6. The questions register",
        "",
        "Generated by `node " + SCRIPT + "` (run by `npm run docs:index`; checked by `npm run docs:check`) from the question definitions in the code (`src/framework/engine/choices/SegmentQuestions.ts`, `ProfileQuestions.ts`, `CompetitorQuestions.ts`, `OfferingQuestions.ts`, `src/components/interview/editors/legal/shared.tsx`, `src/components/interview/editors/foundation/shared.tsx`) and the code map kept in the script. Do not edit by hand.",
        "",
        "Status: **generated**, written 2026-11-08. Every question of the Foundation's cards, card by card in page order and box by box in the card's order: its position, its permanent code, the key it is saved under, its words, control, limit, when it is asked, its starting value, its status and the document that owns it; under each box, its options and its \"i\".",
        "",
        REFLECTS + "`" + commit + "` (the last commit that changed the files the questions are read from; `npm run docs:check` does not compare this line).",
        "",
        "Related: Questions 7 (the Organisation), Questions 8 (Positioning), Questions 12 (the Segment), Questions 13 (the Profile), Questions 14 (the Competitor), Questions 15 (the Value Proposition), Questions 16 (the Offering), Questions 1, section 11 (the form of a tile document), [the standard of the documents](../standard.md).",
        "",
        "> **Codes are permanent ids, not positions (owner, 2026-11-08).** Never renumber; reorder freely; the register shows the order. A new question takes the next free code; a retired code stays listed as retired with what replaced it.",
        "",
        "**How to read it.** *Pos* is the place on the card, counted in the code's order box by box (two questions that stand in one place, one or the other asked, share it; a question not built has none). *Code* is the permanent id the documents cite. *Saved id* is the key in the saved data. *Control* is the existing component that draws it (for a radio, as its full list of options draws it: a radio of short options stands in one row, `FittingRadioChoice`). *Max* is the most ticks allowed. *Asked when* and *Starts* are short; the owner document says them in full. *Status*: built, not built, or retired with what replaced it. Under each box: the options as shown (or where they come from) and the \"i\" as shown. A new question needs one line in the script's code map, or the script stops and names it.",
        ""
    ];
    const counts = [];
    cards.forEach((card, at) => {
        const n = at + 1;
        md.push("## " + n + ". " + card.title, "");
        md.push("*" + card.where + ". Owner: " + card.owner + ".*" + (card.source ? " From " + card.source + "." : ""), "");
        if (card.none) {
            md.push(card.none, "");
            counts.push([card.title, 0, 0, 0]);
            return;
        }
        let pos = 0;
        const placed = {};
        let built = 0, notBuilt = 0;
        card.boxes.forEach((box, boxAt) => {
            md.push("### " + n + "." + (boxAt + 1) + " " + box.title, "");
            if (box.questions.length === 0) { md.push("No question.", ""); return; }
            md.push("| Pos | Code | Saved id | Label | Control | Max | Asked when | Starts | Status | Owner |", "|---|---|---|---|---|---|---|---|---|---|");
            for (const question of box.questions) {
                let shownPos = "–";
                if (!question.unplaced) {
                    if (question.place && placed[question.place]) shownPos = placed[question.place];
                    else { pos += 1; shownPos = String(pos); placed[question.id] = shownPos; }
                }
                if (question.status === "built") built += 1; else notBuilt += 1;
                md.push("| " + [shownPos, question.code, (/^[\w.-]+$/.test(question.id) ? "`" + question.id + "`" : question.id), question.label, question.control, question.max, question.asked, question.starts, question.status, question.owner].map(cell).join(" | ") + " |");
            }
            md.push("");
            for (const question of box.questions.filter(entry => entry.options !== undefined)) {
                md.push("- **" + question.code + ". " + question.label + "**");
                if (question.words?.length) md.push("  - Words by type: " + question.words.join("; ") + ".");
                md.push("  - Options: " + cell(question.options) + ".");
                if (question.info.length === 0) md.push("  - \"i\": none.");
                else {
                    md.push("  - \"i\":");
                    for (const entry of question.info) md.push("    - " + cell(cited(entry)));
                }
            }
            md.push("");
        });
        const retired = card.retired ?? [];
        md.push("### " + n + "." + (card.boxes.length + 1) + " Retired codes", "");
        if (retired.length === 0) md.push("None.", "");
        else {
            md.push("| Code | Was | Status | Replaced by | Owner |", "|---|---|---|---|---|");
            for (const entry of retired) md.push("| " + [entry.code, entry.was, "retired", entry.by, entry.owner].map(cell).join(" | ") + " |");
            md.push("");
        }
        counts.push([card.title, built, notBuilt, retired.length]);
    });
    md.push("## " + (cards.length + 1) + ". Reserved codes", "",
        "Registered before they are built, so their codes are fixed (the owner's approved plan of 2026-11-18, §3, B2): each moves to its card's section when it is built. Their words, controls and options are in the owner document.", "",
        "| Code | Question or text | Saved under | Status | Owner |", "|---|---|---|---|---|");
    for (const [code, label, key, owner, status] of RESERVED) md.push("| " + [code, label, key, status ?? "reserved", owner].map(cell).join(" | ") + " |");
    for (const [code, was, why] of RESERVED_WITHDRAWN) md.push("| " + [code, was, "–", "withdrawn", why].map(cell).join(" | ") + " |");
    md.push("");
    counts.push(["Reserved (Purpose & Beliefs, Ambassador, SWOT, Compass, Legal facts, Financials)", RESERVED.filter(entry => entry[4]).length, RESERVED.filter(entry => !entry[4]).length, RESERVED_WITHDRAWN.length]);
    md.push("## " + (cards.length + 2) + ". The count", "", "| Card | Built | Not built | Retired |", "|---|---|---|---|");
    for (const [title, built, notBuilt, retired] of counts) md.push("| " + title + " | " + built + " | " + notBuilt + " | " + retired + " |");
    const total = counts.reduce((sum, entry) => [sum[0] + entry[1], sum[1] + entry[2], sum[2] + entry[3]], [0, 0, 0]);
    md.push("| **All** | **" + total[0] + "** | **" + total[1] + "** | **" + total[2] + "** |", "");
    return md.join("\n");
}

/** Every code the register knows, for the citation check: the built, the not built and the retired, of the cards whose codes are cited as tokens. */
export function knownCodes(cards) {
    return new Set([...cards.flatMap(card => [...(card.boxes ?? []).flatMap(box => box.questions.map(question => question.code)), ...(card.retired ?? []).map(entry => entry.code)]), ...RESERVED.map(([code]) => code), ...RESERVED_WITHDRAWN.map(([code]) => code)]);
}

/**
 * The citations of the questionnaire documents (CITED_DOCS, without the register itself, Questions 6): a token shaped as an Offering code (O1), a Competitor code (K1),
 * a Purpose & Beliefs, Ambassador or Strategy code (PB1, BA1, SW1, SC1) or, where CITED_DOCS says so, a Profile code (A1 to E3, with a letter after it as A3b) that the
 * register does not know. In the other documents A1 to E3 stand for other things (the owner's decisions D1 to D22, for example), so they are not read there. Links and URLs are left out; a line that says "retired" is not checked; CITATION_ALLOW
 * holds the false positives.
 */
/** The questionnaire documents the citation check reads, and whether a Profile code (A1 to E3) is read in each (true for the documents written before the order of work, false for those from Purpose & Beliefs on, where A1 to E3 stand for other things). */
const CITED_DOCS = [
    ["questions/01-questionnaire-plan.md", true],
    ["questions/02-questionnaire-specification.md", true],
    ["questions/03-question-guide.md", true],
    ["research/04-age-limits-by-activity.md", true],
    ["research/05-positioning-categories.md", true],
    ["research/06-positioning-sources.md", true],
    ["questions/04-specs-and-limitations.md", true],
    ["research/03-lists-and-classifications.md", true],
    ["questions/12-segment-questions.md", true],
    ["questions/13-profile-questions.md", true],
    ["questions/07-organisation-tile.md", true],
    ["questions/08-positioning-tile.md", true],
    ["interface/09-help-texts-guide.md", true],
    ["questions/14-competitor-questions.md", true],
    ["questions/15-value-proposition.md", true],
    ["questions/16-offering-questions.md", true],
    ["questions/09-purpose-and-beliefs.md", false],
    ["questions/11-ambassador.md", false],
    ["questions/17-customer-engagement.md", false],
    ["questions/20-financials-and-inventory.md", false],
    ["questions/21-strategy.md", false],
    ["questions/18-channel-fees-and-sales-forecast.md", false],
    ["research/07-delivery-and-capacity-research.md", false],
    ["questions/19-capacity-and-delivery.md", false],
    ["questions/10-legal-starts.md", false],
    ["questions/05-auto-filled-answers.md", false],
    ["research/08-beta-questionnaire.md", false]
];
function citations(known) {
    const found = [];
    for (const [file, profileCodes] of CITED_DOCS) {
        const dir = R + "docs/" + { questions: "05-questions", research: "07-research", interface: "06-interface" }[file.split("/")[0]] + "/", name = file.split("/")[1], doc = file;
        const shape = profileCodes ? /\b(?:O\d{1,2}|K\d{1,2}|PB\d{1,2}|BA\d{1,2}|SW\d{1,2}|SC\d{1,2}|[A-E]\d{1,2}[a-d]?)\b/g : /\b(?:O\d{1,2}|K\d{1,2}|PB\d{1,2}|BA\d{1,2}|SW\d{1,2}|SC\d{1,2})\b/g;
        readFileSync(dir + name, "utf8").replace(/\r\n/g, "\n").split("\n").forEach((line, at) => {
            if (/retired/i.test(line)) return;
            const text = line.replace(/\]\([^)]*\)/g, "]").replace(/https?:\/\/\S+/g, "");
            for (const match of text.matchAll(shape)) {
                const token = match[0];
                if (known.has(token) || CITATION_ALLOW.some(([inDoc, allowed]) => inDoc === doc && allowed === token)) continue;
                found.push(name + ":" + (at + 1) + "  " + token);
            }
        });
    }
    return found;
}

const git = args => { try { return execSync("git " + args, { cwd: R, encoding: "utf8" }).trim(); } catch { return ""; } };

async function main() {
    const check = process.argv.includes("--check");
    const code = await loadCode();
    cited = text => typeof text === "string" ? code.citedWords(text) : text;
    const cards = rows(code);
    const commit = git("log -1 --format=%h -- " + SOURCES.map(path => "\"" + path + "\"").join(" ")) || "uncommitted";
    const text = render(cards, commit);
    const strip = value => value.replace(/\r\n/g, "\n").split("\n").filter(line => !line.startsWith(REFLECTS)).join("\n");
    const problems = [];
    if (check) {
        const saved = existsSync(R + OUT) ? readFileSync(R + OUT, "utf8") : "";
        if (strip(saved) !== strip(text)) problems.push(OUT + " is stale: run `npm run docs:index` and commit the result.");
        for (const entry of citations(knownCodes(cards))) problems.push("unknown question code " + entry + " (add it to the register, write \"retired\" beside it, or add it to CITATION_ALLOW in " + SCRIPT + ")");
        if (problems.length) {
            console.error("The questions register does not hold:\n" + problems.map(problem => "  " + problem).join("\n"));
            process.exit(1);
        }
        console.log("The questions register (Questions 6) matches the code, and the questionnaire documents cite only codes it knows.");
        return;
    }
    // (Written with CRLF, as its neighbours in docs/05-questions are.)
    writeFileSync(R + OUT, text.replace(/\n/g, "\r\n"));
    console.log(OUT + " written (" + knownCodes(cards).size + " codes).");
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) await main();
