import { JOB_INFO, JOB_LEVELS, JOB_RENAMED, SEGMENT_QUESTIONS, ratingWords, segmentServesPeople, type SegmentAnswers, type SegmentContext, type SegmentOption } from "./SegmentQuestions.ts";
import { choiceLimit } from "../PositioningIds.ts";
import { kindsFromCodes, quotedFromCodes } from "../legal/OfferingActivities.ts";

/**
 * THE PROFILE'S QUESTIONS (Questions 13): a typical person of the Segment, asked only what the Segment cannot. A Profile keeps its answers as `questions` (question id -> the option ids chosen; the
 * exact age, A1, is the number as text). Which are asked follows the Segment's own answers; an answer to a question no longer asked is removed; starting values come from the Segment and
 * can be changed. Not built yet: A4 (the kind of business) and A6 (the specialised needs).
 * The job (owner, 2026-11-03): one question per Profile, A3 the kind of work (B2C) or A3b the job level (B2B); A7 who they live with (B2C).
 * A Segment with an end user (Proxy or Dual-Intent) splits each Profile into the buyer's part and the end user's (owner, 2026-11-08; see "THE BUYER AND THE END USER" below).
 */

export type ProfileBox = "personal" | "psychographics" | "hubs" | "habits" | "goals" | "challenges" | "objections" | "needs";

export interface ProfileQuestion {
    id: string;
    box: ProfileBox;
    label: string;
    many: boolean;
    /** The most that can be ticked. */
    max?: number;
    /** A number of years, not a choice (A1). */
    number?: boolean;
    options: readonly SegmentOption[];
    /** The list ends with an Other that the user writes in: its words are kept as the answer `<id>-other`. */
    other?: boolean;
    /** Each tick is rated from 1 to 5 (Questions 13, section 11): the words over its ends. The ratings are kept as the answer `<id>-rating`, one "option:point" each. */
    rating?: { low: string; high: string };
    info: readonly string[];
}

const OTHER = { id: "other", label: "Other" } as const;

/** A7: the ONS household types (Census 2021, household composition 8a), in plain words. */
const HOUSEHOLDS = [
    { id: "alone", label: "Alone" }, { id: "partner", label: "With a partner" }, { id: "family", label: "With a partner & children" },
    { id: "single-parent", label: "Single parent with children" }, { id: "relatives", label: "With parents / relatives" }, { id: "sharing", label: "With friends / housemates" }
] as const;

/** A3b: a B2B Profile's job level (LinkedIn's seniority values, merged into three: who decides, who manages, who does the work; owner, 2026-11-17). */
const SENIORITY = [
    { id: "owner", label: "Owner or senior leader" }, { id: "manager", label: "Manager" }, { id: "specialist", label: "Specialist / team member" }
] as const;

/** A B2B Profile's kind of work saved before A3b, read as a job level (owner, 2026-11-03). */
const LEVEL_OF_WORK: Record<string, string> = { owner: "owner", manager: "manager", professional: "specialist", technician: "specialist", service: "specialist", operator: "specialist" };

const CARES = ["Lower price", "Speed", "Ease and convenience", "Quality and results", "Trust and reputation", "Expert knowledge", "A service made for them", "Good support", "Safety and low risk", "Shared values or identity"];
// (2026-11-08, the research: "Stay within the rules" merged into "Meet a requirement"; three goals added. "Enjoy themselves" is a person's goal, not offered to a business Profile.)
const GOALS = ["Get easier access", "Learn something new", "Express who they are", "Meet a requirement", "Win customers or earn more", "Save time / money", "Get a problem fixed", "Enjoy themselves"];
/** E1's goal a business Profile is not offered (profileOptionsOf). */
const PEOPLE_GOALS = ["enjoy-themselves"];
const FRUSTRATIONS = ["It costs too much", "It takes too long", "It is too complicated", "The quality is inconsistent", "It is hard to find someone they trust", "They lack the know-how", "They have no time or capacity"];

/** Options merged into another (owner, 2026-11-06; E1, 2026-11-08): a saved tick of the first is read as the second; with both ticked it is one tick, the higher rating kept. */
const MERGED: Readonly<Record<string, Readonly<Record<string, string>>>> = {
    e1: { "stay-within-the-rules": "meet-a-requirement" },
    // (Owner, 2026-11-17: three genders; three job levels, a director a senior leader.)
    a2: { "non-binary": "other" },
    a3b: { executive: "owner", director: "owner" },
    e2: { "prices-are-unclear": "it-costs-too-much", "they-worry-about-mistakes-or-rules": "they-lack-the-know-how", "support-is-poor": "it-is-too-complicated" }
};
/** The words of an option said of one person and in no pronoun (the ids stay those of the first wording: they are saved answers). */
const WORDS: Record<string, string> = {
    // One word for each option of the six questions (owner, 2026-11-06), what each means a line of its question's "i".
    // What matters most (B1, L1).
    "lower-price": "Affordability", "ease-and-convenience": "Convenience", "quality-and-results": "Quality", "trust-and-reputation": "Reputation", "expert-knowledge": "Expertise",
    "a-service-made-for-them": "Personalisation", "good-support": "Support", "safety-and-low-risk": "Safety / security", "shared-values-or-identity": "Values",
    // Goals (E1, L4).
    "get-easier-access": "Accessibility", "learn-something-new": "Development", "express-who-they-are": "Expression", "meet-a-requirement": "Compliance",
    "win-customers-or-earn-more": "Revenue", "save-time-money": "Efficiency", "get-a-problem-fixed": "Resolution", "enjoy-themselves": "Enjoyment",
    // Frustrations (E2, L3; three merged; Hassle and Skills gap renamed 2026-11-08, the ids kept).
    "it-costs-too-much": "Cost", "it-takes-too-long": "Delays", "it-is-too-complicated": "Hassle", "the-quality-is-inconsistent": "Inconsistency",
    "it-is-hard-to-find-someone-they-trust": "Trust", "they-lack-the-know-how": "Skills gap", "they-have-no-time-or-capacity": "Capacity",
    // Worries (E3, L2; Image added 2026-11-08).
    "the-price-or-their-budget": "Price", "whether-they-can-trust-you": "Credibility", "how-long-it-takes-to-start": "Onboarding", "how-hard-it-is-to-use": "Complexity",
    "risk-or-security": "Risk", "whether-it-fits-their-needs": "Fit", "support-after-they-buy": "Support", "the-effort-of-switching-from-what-they-use-now": "Migration",
    "what-others-will-think": "Image",
    // Emotional needs.
    "calm-and-worry-free": "Calm", "rewarded-treated": "Rewarded", "relaxed-looked-after": "Nurtured", "healthy-and-well": "Healthy", "delighted-by-how-it-looks": "Delighted",
    "reminded-of-good-times": "Nostalgic", "fulfilled-as-they-grow": "Fulfilled", "proud-of-what-they-own-or-made": "Proud",
    "sure-they-made-the-right-choice": "Confident", "glad-to-work-with-you": "Satisfied", "growing-in-their-work": "Prosperous", "hopeful-about-their-business": "Optimistic", "inspired-about-what-comes-next": "Inspired",
    // Social needs.
    "as-having-good-taste-style": "Stylish", "as-part-of-a-group-they-value": "Included", "as-one-of-the-few-with-access": "Exclusive",
    "as-caring-for-others-or-the-planet": "Altruistic", "as-leaving-something-for-their-family": "Impactful",
    "as-someone-others-trust": "Trusted", "as-well-connected": "Influential", "as-more-valued-in-their-field": "Respected", "as-a-responsible-business": "Responsible",
    // Other questions' words.
    "your-website": "Your website", "a-quote-or-proposal": "A quote / proposal", "a-phone-call": "A phone call", "a-video-call": "A video call"
};
const WORRIES = ["The price or their budget", "Whether they can trust you", "How long it takes to start", "How hard it is to use", "Risk or security", "Whether it fits their needs", "Support after they buy", "The effort of switching from what they use now", "What others will think"];

/** The Emotional and Social needs as choices (Questions 13, section 10; owner 2026-11-03): Bain's Elements of Value [FUN-48, FUN-49] in plain words, by the Segment's kind. */
const EMOTIONAL_PEOPLE = ["Calm and worry-free", "Rewarded / treated", "Relaxed / looked after", "Entertained", "Attractive", "Healthy and well", "Delighted by how it looks", "Reminded of good times", "Motivated", "Hopeful", "Fulfilled, as they grow", "Proud of what they own or made"];
const EMOTIONAL_BUSINESS = ["Sure they made the right choice", "Glad to work with you", "Growing in their work", "Hopeful about their business", "Inspired about what comes next"];
const SOCIAL_PEOPLE = ["As having good taste / style", "As part of a group they value", "As one of the few with access", "As caring for others or the planet", "As leaving something for their family"];
/** When they buy (owner, 2026-11-07; L25, Research 3): optional, a people Segment's Profiles only. */
const BUY_TIMES = ["Weekday daytime", "Evenings", "Weekends", "Around seasons / holidays"];
/** The functional jobs (owner, 2026-11-07; L17, Research 3, 5.2c): Bain's functional elements no other question already holds [FUN-48], one word each. */
const FUNCTIONAL = ["Organisation", "Integration", "Connection", "Information", "Variety"];
const SOCIAL_BUSINESS = ["As someone others trust", "As well connected", "As more valued in their field", "As a responsible business"];
const NEEDS_INFO = (what: string, example: string) => ["The " + what + " that decide whether they buy. Choose up to three, then rate each.", example, "Based on: the Elements of Value {elementsOfValue}; {b2bElementsOfValue}."];

const slug = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
/** What an option says (owner, 2026-11-03): similar things are joined with a slash ("Laptop / desktop"), different things with the word "or" ("Win customers or earn more"). The words shown are the ones written, or their entry in WORDS; the id stays the slug of the words it was first written with. */
const list = (labels: readonly string[]): SegmentOption[] => labels.map(label => ({ id: slug(label), label: WORDS[slug(label)] ?? label }));
/** The goals' own words, by id ("save-time-money": "Save time / money"), for a sentence that says them (the Mission's draft: MissionChoices.ts). */
export const GOAL_PHRASES: Readonly<Record<string, string>> = Object.fromEntries(GOALS.map(label => [slug(label), label]));

const QUESTIONS: readonly ProfileQuestion[] = [
    {
        id: "a2", box: "personal", label: "What is this person's gender?", many: false,
        options: [{ id: "woman", label: "Woman" }, { id: "man", label: "Man" }, { id: "other", label: "Another gender" }],
        info: ["Asked when the Segment's gender mix leans one way (any point but 3); it starts from the mix. Change it freely."]
    },
    {
        id: "a1", box: "personal", label: "How old is {s}?", many: false, number: true, options: [],
        info: ["One age within the Segment's age group: a typical person, as you picture them.", "If the Segment's age group changes and this age falls outside it, the age is cleared."]
    },
    {
        id: "a7", box: "personal", label: "Who does {s} live with?", many: false, options: HOUSEHOLDS,
        info: ["Based on: household types {householdComposition}.", "Children: children living at home. With parents / relatives includes several generations under one roof."]
    },
    {
        id: "a3", box: "personal", label: "What kind of work does {s} do?", many: false, options: JOB_LEVELS,
        info: JOB_INFO
    },
    {
        id: "a3b", box: "personal", label: "What is {p} job level?", many: false, options: SENIORITY,
        info: [
            "Based on: the seniority levels B2B platforms use (LinkedIn), merged into five.",
            "Senior executive: the chief executive, a C-level or a vice president.", "Trainees and interns: Specialist / team member.",
            "It starts the role in buying: an owner or senior executive makes the final decision; a specialist uses it."
        ]
    },
    {
        id: "a5", box: "personal", label: "What is {p} role in buying?", many: true,
        options: [
            { id: "use", label: "Uses it" }, { id: "influence", label: "Influences the decision" }, { id: "order", label: "Places the order" },
            { id: "decide", label: "Makes the final decision" }, { id: "gate", label: "Controls who reaches the decision-maker" }
        ],
        info: ["The five buying-centre roles credited to Webster and Wind (1972).", "\"Uses it\" is the person who uses the offering day to day; the one who pays and the one who decides can be other people."]
    },
    {
        id: "b1", box: "psychographics", label: "What matters most to {o}?", many: true, max: 5, options: list(CARES), rating: { low: "Optional", high: "Essential" },
        info: ["What they weigh when choosing between offers. Tick up to five, then rate how much each matters.", "For example, a busy parent may weigh Speed and Convenience; a collector, Quality.",
            "Affordability: a price they can pay.", "Convenience: easy to find, buy and use.", "Reputation: a name they trust.", "Expertise: deep knowledge.",
            "Personalisation: made just for them.", "Safety / security: low risk, nothing goes wrong.", "Values: it stands for what they believe in.", "Write their interests, lifestyle and hopes in the note."]
    },
    {
        // (Limits: I10, the channels plan, 2026-12-19; a name written under Other counts as one.)
        id: "c2", box: "hubs", label: "Which social media does {s} use?", many: true, max: 3,
        options: [...["Instagram", "Facebook", "LinkedIn", "YouTube", "TikTok", "Pinterest", "X (Twitter)"].map(label => ({ id: slug(label), label })), OTHER], other: true,
        info: ["The platforms they actually use, if any.", "Tick Other to write another.", "Choose up to three. A name written under Other counts as one."]
    },
    {
        id: "c3", box: "hubs", label: "Which communities does {s} belong to?", many: true, max: 2,
        options: [...["Facebook Group", "Discord", "Reddit", "Slack", "Meetup"].map(label => ({ id: slug(label), label })), OTHER], other: true,
        info: ["Where they ask, read and recommend.", "Write the names of the groups in the note.", "Choose up to two. A name written under Other counts as one."]
    },
    {
        id: "c4", box: "hubs", label: "Which events does {s} attend?", many: true, max: 2,
        // (Named as the In Person channels a founder adds for them, so a Profile's events, a Competitor's and the founder's own channels read alike: owner,
        // 2026-12-13, "Values, and texts should be the same".)
        options: [{ id: "market", label: "Market / Pop-up" }, { id: "fair", label: "Trade Fair / Exhibition" }, { id: "workshop", label: "Workshop / Class" }, { id: "talk", label: "Event / Talk" }, OTHER], other: true,
        info: ["The kinds of events a typical person of the Segment goes to.", "Write the names of the events in the note.", "Choose up to two. A name written under Other counts as one."]
    },
    // C1 opens Information & Shopping Habits (owner, 2026-11-08, P8): the devices they find and buy on are a shopping habit, not a place they meet (the code stays C1).
    {
        id: "c1", box: "habits", label: "Which devices does {s} use?", many: true,
        options: [{ id: "phone", label: "Smartphone" }, { id: "computer", label: "Laptop / desktop" }, { id: "tablet", label: "Tablet" }, { id: "shared", label: "A shared / public device" }, OTHER], other: true,
        info: ["The devices they use to find and buy.", "The Segment's choice of where they buy starts this; change it freely."]
    },
    {
        id: "d1", box: "habits", label: "How does {s} compare options?", many: true, max: 3,
        // The ids stay those of the first wording (they are saved answers and the Segment reads them): only the words changed, so a review online and a recommendation by people are told apart.
        // (Owner, 2026-11-16 17:38: "A demo, trial or sample" is five ways to try it first. Every one is shown: the Offering never shapes the Profile (owner, 2026-12-26
        // 22:47 UTC+2); the activity codes put first the ways that fit their kinds, TRIES_OF_KIND.)
        // (Owner, 2026-12-17: "A meeting or call" is a phone call or a video call, each its own channel; a saved one reads as a video call, d1Migrated.)
        // (I9, 2026-12-19: "Comparison sites" merged into the online reviews, a saved one reads there (d1Migrated); I1: "Seeing or trying it in person" added.)
        options: list(["Your website", "Reviews and recommendations online", "Seeing or trying it in person", "A free sample", "A free trial", "A demo", "A taster session or free class", "A catalogue or brochure", "A quote or proposal", "What other people recommend", "A phone call", "A video call"]).map(option => option.id === "reviews-and-recommendations-online" ? { ...option, label: "Online reviews & comparison sites" } : option.id === "what-other-people-recommend" ? { ...option, label: "Word of mouth / referrals" } : option),
        info: ["How they weigh options before choosing.", "How they pay and where they buy are the Segment's questions.", "Choose up to three."]
    },
    {
        id: "d2", box: "habits", label: "How much help does {s} want before buying?", many: false,
        options: [{ id: "alone", label: "Works it out alone" }, { id: "little", label: "Likes a little guidance" }, { id: "person", label: "Wants to talk to a person" }, { id: "formal", label: "Needs a formal demonstration or proposal" }],
        info: ["The help a typical person wants before buying; it can differ from how comfortable the Segment is online."]
    },
    { id: "d3", box: "habits", label: "When does {s} usually buy?", many: true, options: list(BUY_TIMES), info: ["When they actually buy; the Segment's work schedule says when they work."] },
    { id: "e1", box: "goals", label: "What does {s} want to achieve?", many: true, max: 3, options: list(GOALS), rating: { low: "Minor", high: "Main" }, info: ["The results they are after; what they weigh when choosing goes in \"What matters most\". Choose up to three, then rate each.", "For example, to learn a new craft, or to win more clients.", "Accessibility: getting something hard to reach.", "Development: learning something new.", "Expression: showing who they are.", "Revenue: winning customers or income.", "Compliance: meeting a requirement or staying within the rules, at work or by law.", "Efficiency: saving time or money.", "Resolution: getting a specific problem fixed.", "Enjoyment: having fun or a good time.", "Based on: gains {valuePropositionDesign}."] },
    { id: "e2", box: "challenges", label: "What frustrates {o} today?", many: true, max: 3, options: list(FRUSTRATIONS), rating: { low: "Mild", high: "Severe" }, info: ["What goes wrong with the way they do it now, before they buy from you. Choose up to three, then rate how much each bothers them.", "For example, the cheap version breaks too soon, or nobody explains how to start.", "Cost: too costly, or unclear prices.", "Delays: it takes too long.", "Inconsistency: results vary.", "Trust: hard to find someone reliable.", "Skills gap: not knowing how, or fearing a mistake.", "Capacity: no time or staff.", "Hassle: too complicated, or poor support.", "Based on: pains {valuePropositionDesign}."] },
    // The Needs (Questions 13, section 10): Emotional and Social ticked and rated, by the Segment's kind; Functional stays the numbered list. Each kind's list stays as its note.
    { id: "functional", box: "needs", label: "What does {s} need?", many: true, max: 3, options: list(FUNCTIONAL), rating: { low: "Mild", high: "Strong" }, info: ["The main jobs they need done. Choose up to three and rate each, then add their own tasks in the list below.", "Organisation: keeps tasks, records or belongings in order.", "Integration: works with the tools or routines they already use.", "Connection: helps them reach or work with other people.", "Variety: gives more options than they had.", "Information: gives the answers or facts they need right now.", "Based on: the Elements of Value {elementsOfValue}."] },
    { id: "emotional", box: "needs", label: "How does {s} want to feel?", many: true, max: 3, options: list(EMOTIONAL_PEOPLE), rating: { low: "Mild", high: "Strong" }, info: [...NEEDS_INFO("feelings", "For example, calm when a delivery arrives on time, or delighted by how a room looks."), "Rewarded: treated to something special.", "Nurtured: looked after.", "Delighted: by how it looks.", "Nostalgic: reminded of good times.", "Fulfilled: growing as a person.", "Proud: a sense of self-worth or achievement in what they own or made (Desmet's 25 product emotions, 2012)."] },
    { id: "emotional-b2b", box: "needs", label: "How does {s} want to feel?", many: true, max: 3, options: list(EMOTIONAL_BUSINESS), rating: { low: "Mild", high: "Strong" }, info: [...NEEDS_INFO("feelings", "For example, sure they chose the right supplier, or satisfied enough to come back."), "Confident: sure they made the right choice.", "Satisfied: glad to work with you again.", "Prosperous: growing in their work.", "Optimistic: hopeful about their business."] },
    { id: "social", box: "needs", label: "How does {s} want to be seen?", many: true, max: 3, options: list(SOCIAL_PEOPLE), rating: { low: "Mild", high: "Strong" }, info: [...NEEDS_INFO("ways of being seen by others", "For example, as stylish when friends visit, or as caring for the planet."), "Included: part of a group they value.", "Exclusive: one of the few with access.", "Altruistic: caring for others or the planet.", "Impactful: leaving a legacy."] },
    { id: "social-b2b", box: "needs", label: "How does {s} want to be seen?", many: true, max: 3, options: list(SOCIAL_BUSINESS), rating: { low: "Mild", high: "Strong" }, info: [...NEEDS_INFO("ways of being seen by others", "For example, as someone colleagues trust, or as a responsible business."), "Influential: well connected.", "Respected: valued in their field."] },
    { id: "e3", box: "objections", label: "What might hold {o} back?", many: true, max: 3, options: list(WORRIES), rating: { low: "Minor", high: "Blocking" }, info: ["Their doubts about buying from you; today's frustrations have their own question. Choose up to three, then rate each.", "For example, whether a beginner can keep up, or whether you will still be there after the sale.", "Credibility: whether you can be trusted.", "Onboarding: the time to get started.", "Complexity: how hard it is to use.", "Fit: whether it suits their need.", "Support: help after buying.", "Migration: the work of leaving what they use now.", "Risk: risk or security.", "Image: what others will think of them.", "Starts with the price where the Segment's household income is rated 1; change it freely."] }
];

export const PROFILE_QUESTIONS = QUESTIONS;

/*
 * THE BUYER AND THE END USER (owner, 2026-11-08: "If the buyer is proxy, the profile should contain questions for both buyer and end user."). On a Segment whose own buyer is
 * Proxy or Dual-Intent (`context.endsUser`), each Profile holds two parts in one card: the buyer (the person who chooses and pays) and the end user (the person it is for; for a
 * Dual-Intent buyer, who also uses it, the people they buy for besides themselves). One rule splits the questions: who they are, how they use it and what they want from it belong to
 * the end user; choosing, paying and deciding belong to the buyer. A Direct Segment's Profile is one person and keeps every question in one part, as before.
 *
 * Saved data. The buyer's answers stay where every Profile's are (`questions`), no key changed. The questions only the end user is asked (E1, E2 and the Needs) keep their keys there
 * too, because a Direct Segment asks them of its one person and the Offerings tick the functional tasks by id: on a Proxy or Dual-Intent Segment they are the end user's. The end
 * user's own answers, to the questions both parts ask with answers that can differ (A1, A7) and to the end user's own (A8 online comfort, E4 the outcome), are saved under
 * `user.questions` on the Profile, its Personal note under `user.note`.
 */

/** Which part of a Proxy or Dual-Intent Segment's Profile asks a question: "buyer" or "user" (the end user). */
export type ProfilePart = "buyer" | "user";

/** The questions of `questions` asked in the end user's part (E1, E2 and the Needs): what they want from it and the jobs, feelings and image they want. */
const USER_PART = ["e1", "e2", "functional", "emotional", "emotional-b2b", "social", "social-b2b"];

/** The part a question of `questions` stands in: the end user's for E1, E2 and the Needs where the Segment has an end user; else the buyer's (a Direct Segment's one person). */
export function profilePartOf(question: Pick<ProfileQuestion, "id">, context: Pick<SegmentContext, "endsUser">): ProfilePart {
    return context.endsUser && USER_PART.includes(question.id) ? "user" : "buyer";
}

const OUTCOME = SEGMENT_QUESTIONS.find(question => question.id === "u-outcome");

/**
 * The end user's own questions (saved under `user.questions`): A1 and A7 asked again of the end user, where the answer can differ from the buyer's; A8 how comfortable the end user
 * is online (from the Segment's End user, 8); E4 the outcome for the end user (the Segment's End user, 9 until 2026-11-08, and Positioning's 10 before it: both are its start).
 */
const USER_QUESTIONS: readonly ProfileQuestion[] = [
    {
        id: "a1", box: "personal", label: "How old is {s}?", many: false, number: true, options: [],
        info: ["One age within the Segment's end-user stage: a typical end user, as you picture them.", "If the Segment's end-user stage changes and this age falls outside it, the age is cleared."]
    },
    {
        id: "a7", box: "personal", label: "Who does {s} live with?", many: false, options: HOUSEHOLDS,
        info: ["Asked of an adult end user, who can live apart from the buyer.", "Based on: household types {householdComposition}.", "Children: children living at home. With parents / relatives includes several generations under one roof."]
    },
    // (A8, the end user's online comfort, is retired: the Segment's End user, 8 owns it; owner, 2026-11-17.)
    {
        // Named by the relationship as the rest of the part ("Outcome for the child"; owner, 2026-11-09): profileUserWho.
        id: "outcome", box: "goals", label: (OUTCOME?.label ?? "Outcome for the end user").replace("the end user", "{s}"), many: true, options: OUTCOME?.options ?? [],
        info: [
            "What matters most to the end user, apart from the buyer's own reasons for paying: the result the end user gets.",
            ...(OUTCOME?.info.slice(1) ?? []),
            "The Segment's answer saved before (or Positioning's) starts this; change it freely."
        ]
    }
];

export const PROFILE_USER_QUESTIONS = USER_QUESTIONS;

/** A question of the end user's part, written of the end user ("How old is the end user?"), or of the end user named by the relationship ("How old is the child?": profileUserName). */
export function profileUserWho(label: string, name = "the end user"): string {
    return label.replace(/{s}|{o}/g, name).replace(/{p}/g, name + "'s");
}

/** The end user named by the Segment's relationship (Positioning's End User; 2026-11-09). */
const USER_NAMES: Readonly<Record<string, string>> = {
    "rel:parent": "the child", "rel:partner": "the partner", "rel:caregiver": "the person cared for", "rel:employer": "the employee", "rel:serving": "the client", "rel:institution": "the person it serves"
};

/**
 * How the end user's part names the end user (2026-11-09): from the relationship where one name fits every relationship chosen (Parent or guardian, the child; Spouse or partner,
 * the partner; Caregiver, the person cared for; Employer, the employee; Business serving clients, the client; Institution or membership body, the person it serves), else "the end user".
 */
export function profileUserName(context: Pick<SegmentContext, "relations">): string {
    const names = [...new Set(context.relations.map(id => USER_NAMES[id] ?? "the end user"))];
    return names.length === 1 ? names[0] : "the end user";
}

/** Who a Dual-Intent Segment's end-user part asks E1, E2 and the Needs about: the buyer uses it too, so a typical user, the buyer or the others (2026-11-09). */
export const DUAL_USER = "a typical user";

/** The ages each of the Segment's end-user stages holds (first number up to, not including, the second). */
const USER_AGE_RANGES: Record<string, [number, number]> = {
    baby: [0, 3], child: [3, 11], teen: [11, 18], young: [18, 25], established: [25, 40], peak: [40, 55], mature: [55, 65], active: [65, 75], dependent: [75, 130]
};
const ADULT_USER_AGES = ["young", "established", "peak", "mature", "active", "dependent"];

/** The working ages of a business Segment's end user (its staff): Young adult to Mature, 18 to 64 (phase 5, 2026-11-08). */
const WORKING_USER_AGES = ["young", "established", "peak", "mature"];

/**
 * The range of years the Segment's end-user stage allows (End user, 1), or null where none is chosen. A business Segment's end user is of working age: its range is the stage's where
 * that is a working stage, else 18 to 64 (a retiree's stage saved before is not offered there). The people an institution serves are of any age, so their range is the stage's.
 */
export function profileUserAgeRange(segment: SegmentAnswers, context?: Pick<SegmentContext, "frame" | "relations">): [number, number] | null {
    const stage = (segment["u-age"] ?? [])[0];
    if (context?.frame === "business" && !segmentServesPeople(context) && !WORKING_USER_AGES.includes(stage)) {
        return [18, 65];
    }
    return USER_AGE_RANGES[stage] ?? null;
}

/**
 * Whether the end user's part asks one of its own questions. Only where the Segment has an end user. A7 only of an adult end user of a people Segment (a baby, child or teenager
 * lives with the buyer; a business Segment's end users are staff or clients); A8 not of a baby (as the Segment's End user, 8).
 */
export function profileUserQuestionAsked(question: Pick<ProfileQuestion, "id">, segment: SegmentAnswers, context: SegmentContext): boolean {
    if (!context.endsUser) {
        return false;
    }
    const age = (segment["u-age"] ?? [])[0];
    switch (question.id) {
        case "a7":
            return context.frame !== "business" && ADULT_USER_AGES.includes(age);
        default:
            return true;
    }
}

/** What the outcome (E4) allows at the business stage: Positioning's outcome limit, as the Segment's End user, 9 had it. */
export function profileOutcomeLimit(context: Pick<SegmentContext, "stage">): number | null {
    return choiceLimit(context.stage, "outcome");
}

/**
 * The end user's own answers settled: an age within the end-user stage, an option offered, the outcome within the stage's limit (over it, back to empty, as on Positioning; a
 * cleared outcome stays cleared, an empty list saved). Nothing is kept where the Segment has no end user.
 */
export function profileUserSettle(saved: SegmentAnswers, segment: SegmentAnswers, context: SegmentContext): SegmentAnswers {
    const settled: SegmentAnswers = {};
    for (const question of USER_QUESTIONS) {
        const chosen = saved[question.id];
        if (!chosen || !profileUserQuestionAsked(question, segment, context)) {
            continue;
        }
        if (question.number) {
            const age = Number(chosen[0]);
            const range = profileUserAgeRange(segment, context);
            if (Number.isFinite(age) && chosen[0] !== "" && (!range || (age >= range[0] && age < range[1]))) {
                settled[question.id] = chosen;
            }
            continue;
        }
        const offered = chosen.filter(id => question.options.some(option => option.id === id));
        if (question.id === "outcome") {
            const limit = profileOutcomeLimit(context);
            settled[question.id] = limit !== null && offered.length > limit ? [] : offered;
            continue;
        }
        settled[question.id] = question.many ? offered : offered.slice(0, 1);
    }
    return settled;
}

/**
 * The end user's own answers as the part shows them: its own, with a start where it never answered (no key saved): A8 from the Segment's End user, 8, E4 from the Segment's End user,
 * 9 (with Positioning's answer saved before as its own start: pass the Segment's answers as `segmentPositioningShown` gives them), within the stage's limit. A saved answer wins, even an
 * empty one.
 */
export function profileUserShown(answers: SegmentAnswers, segment: SegmentAnswers, context: SegmentContext): SegmentAnswers {
    const shown: SegmentAnswers = { ...answers };
    if (!("outcome" in shown) && (segment["u-outcome"] ?? []).length > 0) {
        const limit = profileOutcomeLimit(context);
        shown.outcome = limit === null ? [...segment["u-outcome"]] : segment["u-outcome"].slice(0, limit);
    }
    return profileUserSettle(shown, segment, context);
}

/** The end user's own questions of one box that the part asks. */
export function profileUserQuestionsOf(box: ProfileBox, segment: SegmentAnswers, context: SegmentContext): ProfileQuestion[] {
    return USER_QUESTIONS.filter(question => question.box === box && profileUserQuestionAsked(question, segment, context));
}

/** What the end user's own answers say, as lines for the documents and the exports, written of the end user. */
export function profileUserAnswerLines(answers: SegmentAnswers): { label: string; value: string }[] {
    return USER_QUESTIONS.flatMap(question => {
        const chosen = answers[question.id] ?? [];
        if (chosen.length === 0) {
            return [];
        }
        const value = question.number ? chosen[0] + " years"
            : question.rating ? ratingWords(chosen[0], question.rating)
                : question.options.filter(option => chosen.includes(option.id)).map(option => option.label).join("; ");
        return [{ label: profileUserWho(question.label), value }];
    });
}

/**
 * A Profile is one person, so its questions are written of one: she, he, her, him, his once the gender is answered (the first question), "this person" until then
 * and for any other answer. The questions are stored with {s} (subject: she, he), {o} (object: her, him) and {p} (possessive: her, his); the documents list them as "this person".
 */
/**
 * The Emotional or Social needs ticked on a Segment's Profiles (owner, 2026-11-07), for the Value Proposition: each option once, the strongest first (its
 * highest rating on any Profile; ties, and options ticked unrated, in the options' order), in its words. Pass each Profile's shown answers (profileShown).
 */
export function segmentNeedTicks(profiles: readonly SegmentAnswers[], kind: "emotional" | "social"): string[] {
    const ranked: { label: string; point: number; order: number }[] = [];
    let order = 0;
    for (const question of QUESTIONS.filter(entry => entry.id === kind || entry.id === kind + "-b2b")) {
        for (const option of question.options) {
            order += 1;
            const ticked = profiles.filter(answers => (answers[question.id] ?? []).includes(option.id));
            if (ticked.length > 0) {
                ranked.push({ label: option.label, point: Math.max(0, ...ticked.map(answers => profileRatings(answers, question)[option.id] ?? 0)), order });
            }
        }
    }
    return ranked.sort((a, b) => b.point - a.point || a.order - b.order).map(entry => entry.label);
}

/** The kind of work (A3) and the job level (A3b) in a sentence ("a professional", "in office work"). */
const WORK_PHRASE: Readonly<Record<string, string>> = {
    manager: "a manager or director", professional: "a professional", technician: "a technician", office: "in office work", service: "in service, care or sales work",
    farming: "in farming, forestry or fishing", trade: "in a skilled trade", operator: "a machine operator or driver", routine: "in routine or manual work",
    owner: "an owner or senior leader", specialist: "a specialist"
};
/** Who they live with (A7) in a sentence, {p} the possessive ("lives with her partner and children"). */
const HOME_PHRASE: Readonly<Record<string, string>> = {
    alone: "lives alone", partner: "lives with {p} partner", family: "lives with {p} partner and children", "single-parent": "lives with {p} children",
    relatives: "lives with {p} parents or relatives", sharing: "lives with friends or housemates"
};

/**
 * THE PERSONA LINE (owner, 2026-11-17): a Profile in one sentence for the Business Plan, from its name, age (A1), work (A3, or the job level A3b) and household
 * (A7): "Sara, 34, a professional, lives with her partner and children." Only the answered parts; "" where none of them is answered.
 */
export function profilePersona(name: string, answers: SegmentAnswers): string {
    const age = answers.a1?.[0] ?? "";
    const work = WORK_PHRASE[answers.a3?.[0] ?? ""] ?? WORK_PHRASE[answers.a3b?.[0] ?? ""] ?? "";
    const gender = answers.a2?.[0];
    const own = gender === "woman" ? "her" : gender === "man" ? "his" : "their";
    const home = (HOME_PHRASE[answers.a7?.[0] ?? ""] ?? "").replace("{p}", own);
    if (!age && !work && !home) {
        return "";
    }
    const lead = [name.trim() || "This customer", age, work].filter(Boolean).join(", ");
    return lead + (home ? ", " + home : "") + ".";
}

export function profileWho(label: string, gender?: string): string {
    const woman = gender === "woman", man = gender === "man";
    return label
        .replace(/{s}/g, woman ? "she" : man ? "he" : "this person")
        .replace(/{o}/g, woman ? "her" : man ? "him" : "this person")
        .replace(/{p}/g, woman ? "her" : man ? "his" : "this person's");
}

/** What the note under each box is for: what the questions above it do not ask (the questions already hold the rest). A point is at most 160 characters. */
export const PROFILE_NOTE_HINTS: Record<ProfileBox, string> = {
    personal: "Use Notes for a name, a job title and where they live.",
    psychographics: "Use Notes for what they value, believe in and enjoy, in your words.",
    hubs: "Use Notes for names: their groups, accounts, events and places.",
    habits: "Use Notes for how they buy, in their words.",
    goals: "Use Notes for what they want, in their own words.",
    challenges: "Use Notes for what goes wrong for them, in their words.",
    objections: "Use Notes for their doubts, in their own words.",
    needs: "Use Notes for needs in your own words, one a line; the Value Proposition lists these lines."
};

/** The ages each of the Segment's age terms holds (first number up to, not including, the second). */
const AGE_RANGES: Record<string, [number, number]> = {
    minor: [13, 18], young: [18, 25], established: [25, 40], peak: [40, 55], mature: [55, 65], active: [65, 75], dependent: [75, 130]
};

/** The range of years the Segment's age group allows, or null where it holds none (no group chosen). */
export function profileAgeRange(segment: SegmentAnswers): [number, number] | null {
    const ranges = (segment.age ?? []).map(id => AGE_RANGES[id]).filter((range): range is [number, number] => !!range);
    return ranges.length === 0 ? null : [Math.min(...ranges.map(range => range[0])), Math.max(...ranges.map(range => range[1]))];
}

export function profileQuestionAsked(question: ProfileQuestion, segment: SegmentAnswers, context: SegmentContext): boolean {
    const business = context.frame === "business";
    switch (question.id) {
        case "a2":
            // The gender mix, a rating: 3 is a balanced mix, where the Profile's gender is not asked.
            return !business && !!segment.gender?.length && !segment.gender.includes("3");
        case "a3":
            return !business && (segment.work ?? []).includes("working");
        case "a3b":
            // Self-employed customers: the job level is Owner / partner, set and not asked (profileSettle).
            return business && !(segment.orgtype ?? []).includes("self");
        case "a7": {
            const ages = segment.age ?? [];
            // Asked of the buyer of a Proxy or Dual-Intent Segment too (a parent buying for a child: the buyer's household); the end user's part asks its own A7
            // only of an adult end user (profileUserQuestionAsked).
            return !business && !(ages.length > 0 && ages.every(id => id === "minor"));
        }
        case "a5":
            // (SELF-EMPLOYED CUSTOMERS (H1, the Profile plan; owner's go 2026-12-24 00:27 UTC+2): the one person uses it, decides, orders and pays, so every role is set
            // and not asked (profileSettle).)
            return (business && !selfEmployed(segment, context)) || (!business && (context.endsUser || (segment.age ?? []).includes("minor")));
        case "c2":
            // Asked unless the Segment's online comfort is rated 1, Uneasy (Questions 13).
            return !(segment.comfort ?? []).includes("1");
        case "c3":
            return (segment.discover ?? []).includes("communities");
        case "c4":
            // A business Segment is not asked how it socialises: its Profiles are asked about events always (owner, 2026-11-08).
            // (And where the Segment discovers at events or trade shows (G3, the Profile plan): which events, even where it socialises mostly online.)
            // (Socialising rated 3 to 5, online & in person to in person: the Profile & Segment plan, change 9.)
            return business || (segment.social ?? []).some(id => id === "3" || id === "4" || id === "5") || (segment.discover ?? []).includes("events");
        case "d1":
            // A Segment that buys on impulse, or when it urgently needs it, does not compare options first (2026-11-08); one that buys out of habit is asked, with no start.
            return !(segment.path ?? []).some(id => id === "impulse" || id === "urgent");
        // When they buy (owner, 2026-11-07): a people Segment's Profiles only.
        case "d3":
            return !business;
        // The Needs' lists follow the Segment's kind: a business buyer's, or a person's (Questions 13, section 10).
        case "emotional": case "social":
            return !business;
        case "emotional-b2b": case "social-b2b":
            return business;
        default:
            return true;
    }
}

/** The questions of one box a Profile is asked; with a part, only those that part asks (profilePartOf: a Direct Segment's are all the buyer's). */
export function profileQuestionsOf(box: ProfileBox, segment: SegmentAnswers, context: SegmentContext, part?: ProfilePart): ProfileQuestion[] {
    return QUESTIONS.filter(question => question.box === box && profileQuestionAsked(question, segment, context) && (!part || profilePartOf(question, context) === part))
        .map(question => ({ ...question, options: profileOptionsOf(question, context) }));
}

/**
 * The options a question offers a Profile: a business Segment's Profile is not offered a Market / Pop-up, a consumer's event (C4; owner, 2026-11-08), nor the
 * goal Enjoyment, a person's own (E1; 2026-11-08).
 */
export function profileOptionsOf(question: ProfileQuestion, context: SegmentContext): ProfileQuestion["options"] {
    if (context.frame !== "business") {
        return question.options;
    }
    return question.id === "c4" ? question.options.filter(option => option.id !== "market")
        : question.id === "e1" ? question.options.filter(option => !PEOPLE_GOALS.includes(option.id))
            : question.options;
}

/** E1's goals and E2's frustrations a minor end user is not offered (2026-11-09): Revenue, Compliance and Efficiency are an adult's goals; Cost is the buyer's (E3's Price). */
const NOT_FOR_MINORS: Readonly<Record<string, readonly string[]>> = { e1: ["win-customers-or-earn-more", "meet-a-requirement", "save-time-money"], e2: ["it-costs-too-much"] };
/** How a baby or a child wants to be seen (2026-11-09): with friends and in style; being one of the few, caring for the planet or leaving a legacy are an older person's. */
const SEEN_BY_A_CHILD = ["as-having-good-taste-style", "as-part-of-a-group-they-value"];
/** How a teenager wants to be seen: all but leaving something for their family, a legacy. */
const NOT_SEEN_BY_A_TEEN = ["as-leaving-something-for-their-family"];
/** Who the buyer lives with, put first by the relationship (A7; 2026-11-09): a parent with a partner and children or a single parent; a partner with a partner. */
const HOUSEHOLD_FIRST: Readonly<Record<string, readonly string[]>> = { "rel:parent": ["family", "single-parent"], "rel:partner": ["partner", "family"] };
/** The worries (E3) the values a Profile ticks in B1 put first (2026-11-09): Affordability, Price; Reputation, Credibility; Safety / security, Risk; Support, Support. */
const VALUE_WORRY: Readonly<Record<string, string>> = {
    "lower-price": "the-price-or-their-budget", "trust-and-reputation": "whether-they-can-trust-you", "safety-and-low-risk": "risk-or-security", "good-support": "support-after-they-buy"
};

/** Whether the Segment's customers are self-employed, or Positioning chose Solopreneurs & Freelancers only (H1): one person in every buying role. */
function selfEmployed(segment: SegmentAnswers, context: SegmentContext): boolean {
    return (segment.orgtype ?? []).includes("self") || ((context.scales ?? []).length > 0 && (context.scales ?? []).every(scale => scale === "solo"));
}

/**
 * A MINOR BUYING FOR THEMSELVES (P2, the Profile plan; owner's go 2026-12-24 00:27 UTC+2): a Direct Segment of Minors only gets the goals and the ways of being seen of a
 * teenage end user, one rule for a minor; Cost stays offered, as a teenage buyer pays.
 */
function profileMinorBuyer(segment: SegmentAnswers, context: SegmentContext): boolean {
    const ages = segment.age ?? [];
    return !context.endsUser && context.frame !== "business" && ages.length > 0 && ages.every(id => id === "minor");
}

/** Whether the Segment's end user is a minor of a Proxy buyer: a baby, a child or a teenager (End user, 1), or only minors chosen in Positioning where that is not answered. */
function profileMinorUser(segment: SegmentAnswers, context: SegmentContext): "baby" | "child" | "teen" | "" {
    if (!context.endsUser || context.dual) {
        return "";
    }
    const age = (segment["u-age"] ?? [])[0];
    if (age === "baby" || age === "child" || age === "teen") {
        return age;
    }
    return !age && context.userStages.length > 0 && context.userStages.every(stage => stage === "age:minor") ? "teen" : "";
}

/**
 * A question's options as the Profile card shows them (2026-11-09), from the options profileQuestionsOf gives: a minor end user of a Proxy buyer is not offered an adult's goals
 * (E1) nor the cost (E2), and a baby or child only the ways of being seen that fit one (the social need), a teenager all but a legacy; the buyer's household (A7) puts the
 * relationship's households first; the worries (E3) put first those the values ticked in B1 point to, the highest rated first. Never a lock: a saved tick not offered stays shown.
 */
export function profileOptionsShown(question: ProfileQuestion, segment: SegmentAnswers, context: SegmentContext, answers: SegmentAnswers): ProfileQuestion["options"] {
    const chosen = answers[question.id] ?? [];
    const buyer = profileMinorBuyer(segment, context);
    const minor = profileMinorUser(segment, context) || (buyer ? "teen" : "");
    const unfit = question.id === "social" ? question.options.map(option => option.id).filter(id => minor === "teen" ? NOT_SEEN_BY_A_TEEN.includes(id) : !SEEN_BY_A_CHILD.includes(id)) : [];
    // (A baby or a child does not want to feel attractive or nostalgic (G5, the Profile plan); a teenager keeps them.)
    const young = question.id === "emotional" && (minor === "baby" || minor === "child") ? NOT_FELT_BY_A_CHILD : [];
    const hidden = minor ? [...(NOT_FOR_MINORS[question.id] ?? []).filter(id => !(buyer && id === "it-costs-too-much")), ...unfit, ...young] : [];
    // (HIDDEN WHERE AN EARLIER ANSWER MAKES IT IMPOSSIBLE (the Profile plan, 6a; Questions 13 s9): a Segment that buys and is reached only online is not seen or tried in
    // person (G4); a kind of work that cannot happen where the customers work (H2). Every other link below only orders.)
    const setting = segment.setting ?? [];
    const online = setting.length > 0 && setting.every(id => id === "online" || id === "marketplace") && (segment.reach ?? []).length > 0 && (segment.reach ?? []).every(id => id === "online");
    const impossible = question.id === "d1" && online ? ["seeing-or-trying-it-in-person"]
        : question.id === "a3" && working(segment) ? WORK_NOT_THERE[(segment.workenv ?? [])[0] ?? ""] ?? [] : [];
    // (THE OFFERING NEVER SHAPES THE PROFILE (owner, 2026-12-26 22:47 UTC+2: "positioning (identity) could effect segment and profile, segment and profile, could effect the
    // offering. But offering cannot effect the segment or the profile."): D1 shows every way to try it, the quote and the calls; Identity's codes only order them.)
    const options = question.options.filter(option => (!hidden.includes(option.id) && !impossible.includes(option.id)) || chosen.includes(option.id));
    let first: string[] = [];
    if (question.id === "a7") {
        first = [...new Set(context.relations.flatMap(id => HOUSEHOLD_FIRST[id] ?? []))];
    } else if (question.id === "c4" && (segment.education ?? []).includes("postgraduate")) {
        // (Postgraduates: talks and conferences first; owner, 2026-11-17.)
        first = ["talk"];
    } else if (question.id === "c2") {
        // (A business Segment or postgraduates: LinkedIn first; under 25, or school or college: TikTok and Instagram first; owner, 2026-11-17.)
        const education = segment.education ?? [];
        const young = (segment.age ?? []).some(id => id === "minor" || id === "young");
        first = context.frame === "business" || education.includes("postgraduate") ? ["linkedin"] : young ? ["tiktok", "instagram"] : education.includes("school") || education.includes("college") ? ["instagram", "tiktok"] : [];
    } else if (question.id === "d1") {
        // (THE BUYING ROLE (A5; owner, 2026-11-17): the person who uses it tries it first, a free trial or a demo; the one who makes the final decision asks for a quote.)
        const roles = answers.a5 ?? [];
        first = [...(roles.includes("use") ? ["a-free-trial", "a-demo"] : []), ...(roles.includes("decide") ? ["a-quote-or-proposal"] : [])];
    } else if (question.id === "a3" && (segment.education ?? []).includes("postgraduate")) {
        // (Postgraduates: professional and manager work first; owner, 2026-11-17.)
        first = ["professional", "manager"];
    } else if (question.id === "e3") {
        const b1 = QUESTIONS.find(entry => entry.id === "b1")!;
        const ratings = profileRatings(answers, b1);
        first = [...(answers.b1 ?? [])].sort((a, b) => (ratings[b] ?? 0) - (ratings[a] ?? 0)).map(value => VALUE_WORRY[value]).filter((id): id is string => !!id);
    }
    // (THE ORDERS OF THE PROFILE PLAN (owner's go 2026-12-24 00:27 UTC+2; Questions 13 s9): after the orders above, the card's own answers (W2 to W8), then the
    // Segment's (G2, G6, S1 to S4), then Positioning's (G1). Only an order: every option stays.)
    first = [...new Set([...first, ...profileOrder(question.id, segment, context, answers)])];
    // (Last: what an earlier answer makes rare, never impossible -- Professional work for school or college only.)
    const educations = segment.education ?? [];
    const last = question.id === "a3" && !educations.some(entry => entry === "degree" || entry === "postgraduate") ? [...new Set(educations.flatMap(entry => WORK_LAST[entry] ?? []))] : [];
    const rank = (id: string) => last.includes(id) ? first.length + 1 : first.includes(id) ? first.indexOf(id) : first.length;
    return first.length > 0 || last.length > 0 ? [...options].sort((a, b) => rank(a.id) - rank(b.id)) : options;
}

/** The kinds of work that cannot happen where the Segment's customers work (H2): an office has no farming or driving; at home, no driving; on the road, no office work. */
const WORK_NOT_THERE: Readonly<Record<string, readonly string[]>> = { office: ["farming", "operator"], remote: ["operator"], field: ["office"] };
/**
 * The kinds of work most likely at each level of education (owner's yes 2026-12-24 01:46 UTC+2). Professional work is skill level 4 in ISCO-08, which normally
 * takes a degree but can come from long experience (ILO, 2012), so it goes last for school or college, never hidden (WORK_LAST).
 */
const WORK_BY_EDUCATION: Readonly<Record<string, readonly string[]>> = {
    degree: ["professional", "manager", "technician"], college: ["technician", "trade", "service"], school: ["service", "trade", "routine"]
};
/** The kinds of work that go last at each level of education. */
const WORK_LAST: Readonly<Record<string, readonly string[]>> = { college: ["professional"], school: ["professional"] };
/** The kinds of work most likely where the customers work (G6). */
const WORK_THERE: Readonly<Record<string, readonly string[]>> = { office: ["office", "professional", "manager"], onsite: ["service", "trade"], field: ["operator", "trade"], remote: ["professional", "office"] };
/** How a baby or a child does not want to feel (G5): attractive and nostalgic are an older person's feelings. */
const NOT_FELT_BY_A_CHILD = ["attractive", "reminded-of-good-times"];
/** Positioning's purposes, the goal each puts first (G1). */
const PURPOSE_GOAL: Readonly<Record<string, string>> = {
    learning: "learn-something-new", creation: "express-who-they-are", growth: "win-customers-or-earn-more", productivity: "save-time-money", compliance: "meet-a-requirement",
    access: "get-easier-access", entertainment: "enjoy-themselves", social: "enjoy-themselves",
    // (P1 to P3, the Profile & Segment plan: Everyday Needs saves time or money; Health and Protection fix a problem.)
    everyday: "save-time-money", health: "get-a-problem-fixed", protection: "get-a-problem-fixed"
};
/**
 * THE PROFILE & SEGMENT PLAN'S ORDERS (owner's go 2026-12-26 23:16 UTC+2, every pairing as proposed but C8): what Positioning's purposes put first on each
 * question (P4 to P26). Sources: Research 5 and the Elements of Value (FUN-48, FUN-49); the rest are the owner's assumptions, kept on his go. Only an order.
 */
const PURPOSE_FIRST: Readonly<Record<string, Readonly<Record<string, readonly string[]>>>> = {
    b1: { protection: ["safety-and-low-risk"], compliance: ["safety-and-low-risk"], everyday: ["ease-and-convenience", "lower-price"], learning: ["expert-knowledge"], social: ["shared-values-or-identity"] },
    c2: { growth: ["linkedin"], creation: ["pinterest", "instagram"], gifting: ["pinterest", "instagram"] },
    c3: { social: ["meetup", "facebook-group"] },
    c4: { learning: ["workshop"], creation: ["workshop"], growth: ["talk"] },
    e2: { productivity: ["it-takes-too-long", "they-have-no-time-or-capacity"], learning: ["they-lack-the-know-how"] },
    emotional: {
        health: ["healthy-and-well"], gifting: ["rewarded-treated"], protection: ["calm-and-worry-free"], creation: ["proud-of-what-they-own-or-made"],
        learning: ["fulfilled-as-they-grow"], entertainment: ["entertained"]
    },
    social: { gifting: ["as-caring-for-others-or-the-planet"], social: ["as-part-of-a-group-they-value"] },
    e3: { health: ["risk-or-security", "whether-they-can-trust-you"], protection: ["risk-or-security", "whether-they-can-trust-you"], gifting: ["what-others-will-think"] }
};
/** One social medium, the community of the same platform it puts first (C1, C2). */
const MEDIUM_COMMUNITY: Readonly<Record<string, string>> = { facebook: "facebook-group", linkedin: "slack" };
/** The end user's outcome (End user, 9), the goal it puts first (G1). */
const OUTCOME_GOAL: Readonly<Record<string, string>> = { learning: "learn-something-new", enjoy: "enjoy-themselves" };
/** The Segment's Differentiation, the values it puts first in B1 (G2). */
const DIFFERENCE_VALUES: Readonly<Record<string, readonly string[]>> = {
    cost: ["lower-price"], convenience: ["ease-and-convenience"], compliance: ["safety-and-low-risk"], premium: ["quality-and-results"], performance: ["quality-and-results", "speed"],
    personal: ["a-service-made-for-them"]
};
/** The industries where buyers carry compliance work (S3): Compliance first in E1, Risk first in E3. */
const REGULATED = ["health", "finance", "education", "government", "construction"];
/** A value in B1, the frustration it puts first in E2 (W5). */
const VALUE_FRUSTRATION: Readonly<Record<string, string>> = {
    speed: "it-takes-too-long", "lower-price": "it-costs-too-much", "quality-and-results": "the-quality-is-inconsistent", "trust-and-reputation": "it-is-hard-to-find-someone-they-trust",
    "expert-knowledge": "they-lack-the-know-how", "ease-and-convenience": "it-is-too-complicated"
};
/** A frustration in E2, the worry it puts first in E3 (W6). */
const FRUSTRATION_WORRY: Readonly<Record<string, string>> = {
    "it-is-hard-to-find-someone-they-trust": "whether-they-can-trust-you", "they-lack-the-know-how": "how-hard-it-is-to-use", "it-is-too-complicated": "how-long-it-takes-to-start"
};
/** A goal in E1, the needs it puts first (W7, W8). */
const GOAL_NEEDS: Readonly<Record<string, Readonly<Record<string, readonly string[]>>>> = {
    functional: { "learn-something-new": ["information"], "save-time-money": ["organisation", "integration"], "get-easier-access": ["connection"] },
    emotional: { "enjoy-themselves": ["entertained"] },
    "emotional-b2b": { "win-customers-or-earn-more": ["growing-in-their-work"] },
    social: { "express-who-they-are": ["as-having-good-taste-style"] },
    "social-b2b": { "win-customers-or-earn-more": ["as-more-valued-in-their-field"] }
};

/** A rated question's ticks, the highest rated first. */
function byRating(answers: SegmentAnswers, id: string): string[] {
    const question = QUESTIONS.find(entry => entry.id === id);
    const ratings = question ? profileRatings(answers, question) : {};
    return [...(answers[id] ?? [])].sort((a, b) => (ratings[b] ?? 0) - (ratings[a] ?? 0));
}

/** The options a question puts first from the card's own answers, the Segment's and Positioning's (the Profile plan): an order only. */
function profileOrder(id: string, segment: SegmentAnswers, context: SegmentContext, answers: SegmentAnswers): string[] {
    const discover = segment.discover ?? [];
    const setting = segment.setting ?? [];
    const industry = (segment.industry ?? [])[0] ?? "";
    const purposes = (context.purposes ?? []).flatMap(entry => PURPOSE_FIRST[id]?.[entry] ?? []);
    const age = (answers.a1 ?? [])[0] ? Number((answers.a1 ?? [])[0]) : NaN;
    const ageGroup = (segment.age ?? [])[0] ?? "";
    const comfort = Number((segment.comfort ?? [])[0] ?? 0);
    const uneasy = comfort >= 1 && comfort <= 2;
    switch (id) {
        case "c2": {
            const age = Number((answers.a1 ?? [])[0]);
            const job = (answers.a3 ?? [])[0];
            return [
                ...(Number.isFinite(age) && (answers.a1 ?? [])[0] !== "" && age > 0 && age < 25 ? ["tiktok", "instagram"] : []),
                ...(job === "manager" || job === "professional" ? ["linkedin"] : []),
                ...(discover.includes("creators") ? ["youtube", "instagram", "tiktok"] : []),
                ...purposes
            ];
        }
        case "c3": {
            // (C1 to C3, S5, P26: the community of a platform she uses; Discord and Reddit for the young (Ofcom, 2025) or a Segment that socialises online.)
            const social = Number((segment.social ?? [])[0] ?? 0);
            return [
                ...(answers.c2 ?? []).map(entry => MEDIUM_COMMUNITY[entry]).filter((entry): entry is string => !!entry),
                ...((age > 0 && age < 25) || ageGroup === "minor" || ageGroup === "young" ? ["discord", "reddit"] : []),
                ...(social === 1 || social === 2 ? ["discord", "reddit"] : []),
                ...purposes
            ];
        }
        case "c1":
            // (C4: 65 or over, or a Segment of 65 or over, the tablet first.)
            return age >= 65 || ageGroup === "active" || ageGroup === "dependent" ? ["tablet"] : [];
        case "c4": {
            const job = (answers.a3 ?? [])[0];
            // (S4: a Segment that buys at markets, the market first; then Positioning's purposes, P23 and P24.)
            return [
                ...(job === "manager" || job === "professional" ? ["talk"] : []), ...(industry === "manufacturing" || industry === "construction" ? ["fair"] : []),
                ...(setting.includes("markets") ? ["market"] : []), ...purposes
            ];
        }
        case "d1":
            return [
                // (C5, C6: a market or a fair, seeing or trying it in person; a workshop, a taster.)
                ...((answers.c4 ?? []).some(entry => entry === "market" || entry === "fair") ? ["seeing-or-trying-it-in-person"] : []),
                ...((answers.c4 ?? []).includes("workshop") ? ["a-taster-session-or-free-class"] : []),
                ...((answers.c3 ?? []).length > 0 ? ["what-other-people-recommend", "reviews-and-recommendations-online"] : []),
                ...(discover.includes("peers") ? ["what-other-people-recommend"] : []),
                ...(discover.includes("search") ? ["reviews-and-recommendations-online"] : []),
                ...(discover.includes("passing") || setting.some(entry => entry === "shop" || entry === "markets") ? ["seeing-or-trying-it-in-person"] : []),
                ...(setting.includes("marketplace") ? ["reviews-and-recommendations-online"] : []),
                // (Owner's yes 2026-12-24 01:46 UTC+2: your website where they buy online; a quote where a business buys formally; a call where they buy directly from you.)
                ...(setting.includes("online") ? ["your-website"] : []),
                ...(context.frame === "business" && (segment.authorise ?? []).some(entry => entry === "executive" || entry === "multi" || entry === "procurement") ? ["a-quote-or-proposal"] : []),
                ...(setting.includes("direct") ? ["a-phone-call", "a-video-call"] : []),
                ...(discover.includes("samples") ? TRIED_OPTIONS : []),
                // (Identity last (Questions 13 s9.1): the ways to try it the activity codes' kinds fit, and a quote where a business buys or a code is work priced
                // for each customer; the Profile & Segment plan, change 11.)
                ...(context.frame === "business" || quotedFromCodes(context.country ?? "", context.codes ?? []) ? ["a-quote-or-proposal"] : []),
                ...kindsFromCodes(context.country ?? "", context.codes ?? []).flatMap(kind => kind === "service" && context.frame === "business" ? ["a-demo"] : TRIES_OF_KIND[kind] ?? [])
            ];
        case "a3":
            // (Education before the workplace: owner's yes 2026-12-24 01:46 UTC+2.)
            return [...(segment.education ?? []).flatMap(entry => WORK_BY_EDUCATION[entry] ?? []), ...(WORK_THERE[(segment.workenv ?? [])[0] ?? ""] ?? [])];
        case "b1":
            // (C7: a household with children, safety first; then the Differentiation, then Positioning's purposes, P4 to P9.)
            return [
                ...((answers.a7 ?? []).some(entry => entry === "family" || entry === "single-parent") ? ["safety-and-low-risk"] : []),
                ...(segment.differentiation ?? []).flatMap(entry => DIFFERENCE_VALUES[entry] ?? []),
                ...purposes
            ];
        case "e1":
            return [
                ...((segment.trigger ?? []).includes("need") ? ["get-a-problem-fixed"] : []),
                ...(REGULATED.includes(industry) || (segment.trends ?? []).includes("regulation") ? ["meet-a-requirement"] : []),
                ...(context.endsUser ? (segment["u-outcome"] ?? []).flatMap(entry => OUTCOME_GOAL[entry] ?? []) : []),
                ...(context.purposes ?? []).flatMap(entry => PURPOSE_GOAL[entry] ?? [])
            ];
        case "e2": {
            // (C11: saving time or money, delays and cost; S1: a low income, cost; S2: uneasy online, hassle; then P18 and P19.)
            const income = Number((segment.income ?? [])[0] ?? 0);
            return [
                ...byRating(answers, "b1").map(value => VALUE_FRUSTRATION[value]).filter((entry): entry is string => !!entry),
                ...((answers.e1 ?? []).includes("save-time-money") ? ["it-takes-too-long", "it-costs-too-much"] : []),
                ...(income >= 1 && income <= 2 ? ["it-costs-too-much"] : []),
                ...(uneasy ? ["it-is-too-complicated"] : []),
                ...purposes
            ];
        }
        case "e3":
            return [
                ...byRating(answers, "e2").map(entry => FRUSTRATION_WORRY[entry]).filter((entry): entry is string => !!entry),
                // (C9, C10: the one who decides weighs the price and the risk, the one who uses it how hard it is (OU); C12: who compares by reviews or
                // word of mouth weighs trust; C13, C14: a way to be seen, what others think; a need, whether it fits.)
                ...((answers.a5 ?? []).includes("decide") ? ["the-price-or-their-budget", "risk-or-security"] : []),
                ...((answers.a5 ?? []).includes("use") ? ["how-hard-it-is-to-use"] : []),
                ...((answers.d1 ?? []).some(entry => entry === "reviews-and-recommendations-online" || entry === "what-other-people-recommend") || discover.includes("peers") ? ["whether-they-can-trust-you"] : []),
                ...([...(answers.social ?? []), ...(answers["social-b2b"] ?? [])].some(Boolean) ? ["what-others-will-think"] : []),
                ...((answers.functional ?? []).some(Boolean) ? ["whether-it-fits-their-needs"] : []),
                // (S3: uneasy online, how hard it is to use.)
                ...(uneasy ? ["how-hard-it-is-to-use"] : []),
                ...(REGULATED.includes(industry) ? ["risk-or-security"] : []),
                ...purposes
            ];
        case "functional": case "emotional": case "emotional-b2b": case "social": case "social-b2b":
            return [
                ...byRating(answers, "e1").flatMap(goal => GOAL_NEEDS[id]?.[goal] ?? []),
                ...(id === "emotional" && (segment.trigger ?? []).includes("boredom") ? ["entertained"] : []),
                // (S6: who shop for sales, seasons or planned gifts, rewarded; S7: a premium Differentiation, delighted by how it looks.)
                ...(id === "emotional" && (segment.trigger ?? []).includes("seasonal") ? ["rewarded-treated"] : []),
                ...(id === "emotional" && (segment.differentiation ?? []).includes("premium") ? ["delighted-by-how-it-looks"] : []),
                ...purposes
            ];
        default:
            return [];
    }
}

/**
 * D1's ways to try it that fit each kind of Offering the activity codes name (kindsFromCodes; the Profile & Segment plan, change 11): goods a free sample and a
 * catalogue; software or publishing a free trial and a demo; education, arts or recreation a taster; another service a demo, and a taster for people (a business
 * buyer is shown a demo). Only an order.
 */
const TRIES_OF_KIND: Readonly<Record<string, readonly string[]>> = {
    physical: ["a-free-sample", "a-catalogue-or-brochure"], digital: ["a-free-trial", "a-demo"], classes: ["a-taster-session-or-free-class"], service: ["a-demo", "a-taster-session-or-free-class"]
};
/** D1's options where they tried it: the sales funnel's middle step is a trial (funnelIsTrial). */

export const TRIED_OPTIONS: readonly string[] = ["a-free-sample", "a-free-trial", "a-demo", "a-taster-session-or-free-class"];
/** D1's single option before 2026-11-16, read as the ways that fit. */
const OLD_DEMO = "a-demo-trial-or-sample";
/** D1's "A meeting or call" before 2026-12-17, read as a video call (it made an Online / Live channel). */
const OLD_MEETING = "a-meeting-or-call";
/** D1's "Comparison sites" before 2026-12-19 (I9), read as the online reviews it merged into. */
const OLD_COMPARISON = "comparison-sites";

/** D1 saved before 2026-11-16: "A demo, trial or sample" becomes A demo (the Offering never shapes the Profile: owner, 2026-12-26 22:47 UTC+2). */
function d1Migrated(saved: readonly string[]): string[] {
    const chosen = [...new Set(saved.map(id => id === OLD_MEETING ? "a-video-call" : id === OLD_COMPARISON ? "reviews-and-recommendations-online" : id))];
    if (!chosen.includes(OLD_DEMO)) {
        return chosen;
    }
    return [...new Set(chosen.flatMap(id => id === OLD_DEMO ? ["a-demo"] : [id]))];
}

/** Whether the Segment's customers are working (Are your customers working? Yes): its work questions count only then, and Why are they not working? only otherwise. */
function working(segment: SegmentAnswers): boolean {
    return (segment.work ?? []).includes("working");
}

/** What the Segment sets for a question that is not shown, or starts for one that is (the user can change a start). */
function startOf(question: ProfileQuestion, segment: SegmentAnswers, context: SegmentContext, answers: SegmentAnswers = {}): string[] | undefined {
    const first = (ids: readonly string[] | undefined) => ids?.[0];
    switch (question.id) {
        case "a2": {
            const mix = first(segment.gender);
            return mix === "1" || mix === "2" ? ["man"] : mix === "4" || mix === "5" ? ["woman"] : undefined;
        }
        case "a5": {
            if ((segment.authorise ?? []).includes("solo")) {
                return ["use", "influence", "order", "decide", "gate"];
            }
            if (context.endsUser) {
                // A Dual-Intent buyer also uses it (2026-11-09).
                return context.dual ? ["use", "order", "decide"] : ["order", "decide"];
            }
            const level = answers.a3b?.[0];
            return level === "owner" ? ["decide"] : level === "specialist" ? ["use"] : undefined;
        }
        case "c1": {
            // (Buying online starts a Smartphone and a Laptop / desktop: I2, 2026-12-19, the devices asked here only.)
            if ((segment.setting ?? []).includes("online")) {
                return ["phone", "computer"];
            }
            // (Working on the road: a smartphone; owner, 2026-11-17.)
            return working(segment) && first(segment.workenv) === "field" ? ["phone"] : undefined;
        }
        case "d3": {
            // (WHEN THEY BUY, FROM WHEN THEY WORK (owner, 2026-11-17): standard daytime hours, the evenings and weekends; shifts, weekday daytime and weekends; their own
            // hours, weekday daytime; retired, weekday daytime.)
            const schedule = working(segment) ? first(segment.workschedule) : undefined;
            const worked = schedule
                ? schedule === "standard" ? ["evenings", "weekends"] : schedule === "shift" ? ["weekday-daytime", "weekends"] : schedule === "flexible" ? ["weekday-daytime"] : []
                : !working(segment) && (segment.work2 ?? []).includes("retired") ? ["weekday-daytime"] : [];
            // (And around seasons and holidays where sales, seasons or planned gifts make them shop: 2.12, the second batch of the review; owner, 2026-11-18 00:46.)
            const seasonal = (segment.trigger ?? []).includes("seasonal") ? ["around-seasons-holidays"] : [];
            const started = [...worked, ...seasonal];
            return started.length > 0 ? started : undefined;
        }
        case "d1": {
            const path = first(segment.path);
            const byPath = path === "researcher" ? ["reviews-and-recommendations-online"] : path === "validator" ? ["what-other-people-recommend"] : [];
            // (FROM WHERE THE SEGMENT DISCOVERS (1.3 and 2.6, the second batch of the review; owner, 2026-11-18 00:46): media, reviews and comparison sites start Online
            // reviews / ratings. Free samples, tasters or trials put the four ways to try it first, unticked (profileOrder): the Offering never shapes the Profile.)
            const discover = segment.discover ?? [];
            const reviews = discover.includes("media") ? ["reviews-and-recommendations-online"] : [];
            const started = [...new Set([...byPath, ...reviews])];
            return started.length > 0 ? started : undefined;
        }
        case "d2": {
            if ((segment.authorise ?? []).includes("procurement")) {
                return ["formal"];
            }
            const comfort = first(segment.comfort);
            // The online comfort, a rating: 4 or 5 starts Works it out alone, 1 or 2 Wants to talk to a person.
            if (comfort === "4" || comfort === "5" || comfort === "1" || comfort === "2") {
                return comfort === "4" || comfort === "5" ? ["alone"] : ["person"];
            }
            // With no other start, how they compare options (D1; 2026-11-09): a demo, trial or sample, or a quote or proposal, needs a formal one; a phone or video call, a person.
            const compare = answers.d1 ?? [];
            return compare.includes("a-demo") || compare.includes(OLD_DEMO) || compare.includes("a-quote-or-proposal") ? ["formal"] : compare.some(id => id === "a-phone-call" || id === "a-video-call" || id === OLD_MEETING) ? ["person"] : undefined;
        }
        case "b1":
            // (An end user in the early years: the buyer cares first for safety; owner, 2026-11-17.)
            return (segment["u-school"] ?? []).includes("early") ? ["safety-and-low-risk"] : undefined;
        case "e3":
            // The household income, a rating: 1 (low) starts the worry about price; so does being a student (owner, 2026-11-17).
            return (segment.income ?? []).includes("1") || (!working(segment) && (segment.work2 ?? []).includes("student")) ? ["the-price-or-their-budget"] : undefined;
        default:
            return undefined;
    }
}

/** The answers a Profile shows: its own, with a start for each question asked and never answered. */
export function profileShown(answers: SegmentAnswers, segment: SegmentAnswers, context: SegmentContext): SegmentAnswers {
    const shown: SegmentAnswers = { ...answers };
    for (const question of QUESTIONS) {
        if (!(question.id in shown) && profileQuestionAsked(question, segment, context)) {
            const start = startOf(question, segment, context, shown);
            if (start) {
                shown[question.id] = start;
            }
        }
    }
    return profileSettle(shown, segment, context);
}

/** The ratings of a question's ticks, by option id (1 to 5); a tick not rated has none. */
export function profileRatings(answers: SegmentAnswers, question: ProfileQuestion): Partial<Record<string, 1 | 2 | 3 | 4 | 5>> {
    const ratings: Partial<Record<string, 1 | 2 | 3 | 4 | 5>> = {};
    for (const entry of answers[question.id + "-rating"] ?? []) {
        const [id, point] = entry.split(":");
        const value = Number(point);
        if (value >= 1 && value <= 5) {
            ratings[id] = value as 1 | 2 | 3 | 4 | 5;
        }
    }
    return ratings;
}

/** A tick rated, or its rating cleared (`undefined`). */
export function profileRate(question: ProfileQuestion, answers: SegmentAnswers, id: string, point: number | undefined): SegmentAnswers {
    const others = (answers[question.id + "-rating"] ?? []).filter(entry => entry.split(":")[0] !== id);
    const next = point === undefined ? others : [...others, id + ":" + point];
    const result = { ...answers };
    if (next.length > 0) {
        result[question.id + "-rating"] = next;
    } else {
        delete result[question.id + "-rating"];
    }
    return result;
}

/** A choice made on a question: a limit is held. */
export function profileChoose(question: ProfileQuestion, answers: SegmentAnswers, next: string[]): SegmentAnswers {
    let chosen = next;
    if (question.max !== undefined) {
        chosen = chosen.slice(0, question.max);
    }
    return { ...answers, [question.id]: chosen };
}

/** The answers settled against what is asked now: a question no longer asked, an option not offered, an age outside the Segment's group, a limit passed, is removed. */
export function profileSettle(saved: SegmentAnswers, segment: SegmentAnswers, context: SegmentContext): SegmentAnswers {
    const settled: SegmentAnswers = {};
    const business = context.frame === "business";
    const answers: SegmentAnswers = { ...saved };
    // The job as saved before 2026-11-03: a B2B Profile's kind of work becomes its job level; a retired kind of work reads as the one it is now.
    if (business && answers.a3 && !answers.a3b) {
        const level = LEVEL_OF_WORK[answers.a3[0]];
        if (level) {
            answers.a3b = [level];
        }
    }
    if (answers.a3) {
        answers.a3 = answers.a3.map(id => JOB_RENAMED[id] ?? id);
    }
    if (business && (segment.orgtype ?? []).includes("self")) {
        settled.a3b = ["owner"];
    }
    if (business && selfEmployed(segment, context)) {
        settled.a5 = [...ALL_ROLES];
    }
    if (answers.d1) {
        answers.d1 = d1Migrated(answers.d1);
    }
    for (const question of QUESTIONS) {
        const chosen = answers[question.id];
        if (!chosen || !profileQuestionAsked(question, segment, context)) {
            continue;
        }
        if (question.number) {
            const age = Number(chosen[0]);
            const range = profileAgeRange(segment);
            if (Number.isFinite(age) && chosen[0] !== "" && (!range || (age >= range[0] && age < range[1]))) {
                settled[question.id] = chosen;
            }
            continue;
        }
        const offered = chosen.filter(id => profileOptionsOf(question, context).some(option => option.id === id));
        // (A saved answer over its limit stays until it is changed; the Review lists it: I10, 2026-12-19. A change keeps within the limit, profileChoose.)
        const held = offered;
        settled[question.id] = question.many ? held : held.slice(0, 1);
        const written = answers[question.id + "-other"];
        if (question.other && held.includes("other") && written) {
            settled[question.id + "-other"] = written;
        }
        // A tick's rating stays while it is ticked; an untick takes its rating with it.
        if (question.rating) {
            const rated = (answers[question.id + "-rating"] ?? []).filter(entry => {
                const [id, point] = entry.split(":");
                return held.includes(id) && ["1", "2", "3", "4", "5"].includes(point);
            });
            if (rated.length > 0) {
                settled[question.id + "-rating"] = rated;
            }
        }
    }
    return settled;
}

/**
 * What a Profile's answers say, as lines for the documents and the exports. With a part (a Segment with an end user), only that part's questions: the end user's are written
 * of the end user ("What does the end user want to achieve?").
 */
export function profileAnswerLines(answers: SegmentAnswers, part?: ProfilePart): { label: string; value: string }[] {
    return QUESTIONS.flatMap(question => {
        const chosen = answers[question.id] ?? [];
        if (chosen.length === 0 || (part && profilePartOf(question, { endsUser: true }) !== part)) {
            return [];
        }
        const other = (answers[question.id + "-other"]?.[0] ?? "").trim();
        const ratings = question.rating ? profileRatings(answers, question) : {};
        // A rated list prints each tick with its rating, the highest first; a tick not rated follows, in the order ticked (Questions 13, section 11).
        const order = question.rating ? [...chosen].sort((a, b) => (ratings[b] ?? 0) - (ratings[a] ?? 0)) : chosen;
        const words = question.number ? chosen[0] + " years" : order.map(id => {
            const label = id === "other" && other ? "Other: " + other : question.options.find(option => option.id === id)?.label ?? id;
            return ratings[id] ? label + " (" + ratings[id] + "/5)" : label;
        }).join("; ");
        return [{ label: part === "user" ? profileUserWho(question.label) : profileWho(question.label, answers.a2?.[0]), value: words }];
    });
}

export function asProfileAnswers(source: unknown): SegmentAnswers {
    if (!source || typeof source !== "object") {
        return {};
    }
    const result: SegmentAnswers = {};
    for (const [key, value] of Object.entries(source as Record<string, unknown>)) {
        if (Array.isArray(value) && value.every(entry => typeof entry === "string")) {
            result[key] = value as string[];
        }
    }
    // Merged options (owner, 2026-11-06): a tick of a merged one is a tick of the one kept, counted once; its rating is kept where it is the higher.
    for (const [id, merged] of Object.entries(MERGED)) {
        const into = (option: string) => merged[option] ?? option;
        if (result[id]) {
            result[id] = [...new Set(result[id].map(into))];
        }
        const ratings = result[id + "-rating"];
        if (ratings) {
            const best = new Map<string, string>();
            for (const entry of ratings) {
                const [option, point] = entry.split(":");
                const kept = into(option);
                if (!best.has(kept) || Number(point) > Number(best.get(kept))) {
                    best.set(kept, point);
                }
            }
            result[id + "-rating"] = [...best].map(([option, point]) => option + ":" + point);
        }
    }
    return result;
}

/** A Profile the app proposes for a business Segment: its name and its roles in buying (A5), set when it is added. */
interface ProposedProfile {
    id: "decider" | "user" | "checker" | "buyer" | "checker-buyer";
    name: string;
    roles: string[];
}

const ALL_ROLES = ["use", "influence", "order", "decide", "gate"];

/**
 * The Profiles proposed for a business Segment, by buying role (Webster and Wind, 1972), read from its "Who decides to buy?":
 * one person decides, one Profile with every role; a team or a manager, a user and a decider; several departments, a checker;
 * formal procurement, a buyer; both of the last two, one checker and buyer, so never more than three. A proposal whose name a
 * Profile of the Segment already has is not offered again. Nothing is proposed for people, or before the question is answered.
 */
export function proposedBusinessProfiles(segment: SegmentAnswers, context: SegmentContext, names: string[] = []): ProposedProfile[] {
    if (context.frame !== "business") {
        return [];
    }
    const decides = segment.authorise ?? [];
    const has = (id: string) => decides.includes(id);
    const team = has("champions") || has("executive") || has("multi") || has("procurement");
    const proposed: ProposedProfile[] = [];
    if (team) {
        proposed.push({ id: "user", name: "User", roles: ["use", "influence"] });
        proposed.push({ id: "decider", name: "Decider", roles: ["decide"] });
        if (has("multi") && has("procurement")) {
            proposed.push({ id: "checker-buyer", name: "Checker & buyer", roles: ["influence", "order", "gate"] });
        } else if (has("multi")) {
            proposed.push({ id: "checker", name: "Checker", roles: ["influence"] });
        } else if (has("procurement")) {
            proposed.push({ id: "buyer", name: "Buyer", roles: ["order", "gate"] });
        }
    } else if (has("solo")) {
        proposed.push({ id: "decider", name: "Decider", roles: ALL_ROLES });
    }
    // (A Profile added before 2026-11-19 is named with "and" -- "Checker and buyer" --: read as the "&" name, so it is not proposed again.)
    const taken = new Set(names.map(name => name.trim().toLowerCase().replace(/ and /g, " & ")));
    return proposed.filter(profile => !taken.has(profile.name.toLowerCase()));
}

/**
 * THE "i" OF A PROFILE'S OWN TASKS (the numbered list under the functional jobs; owner, 2026-11-10: "Do online research, and work internally on different
 * scenarios, and think about the best label. Also, its i needs much further improvement"): the practical tasks of the Value Proposition Canvas's customer jobs,
 * written as the person says them. Each point at most 160 characters.
 */
export const OWN_TASKS_INFO: string[] = [
    "The practical tasks this person is trying to get done, one a line, in their own words: \"furnish my home to last\", \"send an invoice in a minute\".",
    "Start each with a verb and keep it to their situation, as they would tell a friend; the jobs ticked above are the kind, these lines are the detail.",
    "Your Offerings tick these lines, so each task can be matched with what does it for them.",
    "Based on: customer jobs {valuePropositionDesign}."
];
