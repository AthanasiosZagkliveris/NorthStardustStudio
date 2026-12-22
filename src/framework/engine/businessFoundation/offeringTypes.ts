/* The Offering's Types as saved before 2026-12-18, read as today's (Questions 16): no imports, so the page's reader (foundationPage.ts) can use it. */

type OfferingAnswers = Record<string, string[]>;

/** The forms O1 offered before 2026-12-18, and the Type each reads as now, with O1's tick where it was a class or event (a live session). */
const FORM_BEFORE: Readonly<Record<string, { type: string; group?: string }>> = {
    physical: { type: "Physical product" }, digital: { type: "Digital product" }, app: { type: "Digital product" }, access: { type: "Digital product" },
    live: { type: "Service", group: "classes" }, inperson: { type: "Service" }, project: { type: "Service" }, ongoing: { type: "Service" },
    // (The groups of 2026-12-18 14:20 UTC+2, gone at 16:21 (owner: "So no groups at all"): a Service is ticked as a class or event, or not.)
    projects: { type: "Service" }, appointments: { type: "Service" }
};

/**
 * THE TYPES OF 2026-12-18 (owner: Product, Service and Hybrid become Physical product, Digital product and Service; "why not to create 2 or more offerings that would
 * cover this hybrid offering?"; "remove food and drinks"), read from what was saved before: a Product by its form (no form, a physical one), a Service with its form
 * ticked as a class or event where it was a live session, a Hybrid by its form (no form, a Service), marked `wasHybrid` so the Review asks for an Offering for the
 * other part; O24's Food or drink leaves, marked `wasFood` (Tiles does not cover food: Questions 4 s17). Saved answers of today pass unchanged.
 */
export function offeringTypeRead(category: string, questions: OfferingAnswers | undefined): { category: string; questions?: OfferingAnswers; wasHybrid?: boolean; wasFood?: boolean } {
    const answers: OfferingAnswers = { ...(questions ?? {}) };
    const before = FORM_BEFORE[answers.o1?.[0] ?? ""];
    const out: { category: string; questions?: OfferingAnswers; wasHybrid?: boolean; wasFood?: boolean } = { category };
    if (category === "Product" || category === "Hybrid" || (category === "Service" && before)) {
        const type = before ? (category === "Product" && before.type === "Service" ? "Physical product" : category === "Service" ? "Service" : before.type)
            : category === "Product" ? "Physical product" : "Service";
        out.category = type;
        if (type === "Service" && before?.group) {
            answers.o1 = [before.group];
        } else {
            delete answers.o1;
        }
        if (category === "Hybrid") {
            out.wasHybrid = true;
        }
    }
    if ((answers.o24 ?? []).includes("food")) {
        answers.o24 = answers.o24.filter(id => id !== "food");
        if (answers.o24.length === 0) {
            delete answers.o24;
        }
        out.wasFood = true;
    }
    const read = answersRead(out.category, answers);
    if (Object.keys(read).length > 0) {
        out.questions = read;
    }
    return out;
}

/** The questions retired on 2026-12-22 (the plan "Offering cards: Physical, Digital and Service"): read as today's, then dropped. */
const RETIRED_2026_12_22: readonly string[] = ["o1", "o2", "o3", "o3t", "o6", "o10", "o14", "o18", "o24"];

/**
 * THE ANSWERS SAVED BEFORE 2026-12-22, read as today's questions (the plan, sections 2, 11 and 12): the terms (O3) and their timing (O3t) as one sale, how they buy and
 * how they pay; how they receive it (O6) and what they give you (O10) as how they get it and where; Made to order (O14) as made after the order; a class (O1) as a skill
 * learnt in a session. A question already answered today keeps its answer. The readiness (O2) moves to Ready From on the Sales Forecast, the conditions of sale (O18)
 * and the product kinds (O24) leave: the activity code's "i" and the Notes hold them.
 */
function answersRead(category: string, saved: OfferingAnswers): OfferingAnswers {
    if (!RETIRED_2026_12_22.some(id => id in saved)) {
        return saved;
    }
    const answers: OfferingAnswers = {};
    for (const [id, value] of Object.entries(saved)) {
        if (!RETIRED_2026_12_22.includes(id)) {
            answers[id] = value;
        }
    }
    const one = (id: string) => saved[id]?.[0] ?? "";
    const terms = one("o3");
    const ways = saved.o6 ?? [];
    const set = (id: string, value: string[]) => {
        if (!(id in answers) && value.length > 0) {
            answers[id] = value;
        }
    };
    const subscribed = ["subscription", "retainer", "payg"].includes(terms);
    if (category === "Physical product") {
        set("o28", terms === "subscription" ? ["subscription"] : terms ? ["once"] : []);
        set("o29", [...new Set(ways.flatMap(way => way === "shipped" ? ["delivered"] : way === "collect" || way === "inperson" ? ["pickup"] : []))]);
        set("o27", (saved.o14 ?? []).includes("custom") ? ["after"] : (saved.o14 ?? []).length > 0 ? ["before"] : []);
        set("o30", ({ before: ["before"], deposit: ["deposit"], after: ["after"], invoice: ["invoice"] } as Record<string, string[]>)[one("o3t")] ?? []);
    }
    if (category === "Digital product") {
        set("o25", terms === "licence" ? ["seat"] : subscribed || ways.includes("access") ? ["access"] : terms ? ["copy"] : []);
        set("o28", subscribed ? ["subscription"] : terms ? ["once"] : []);
        set("o29", [...new Set(ways.flatMap(way => way === "auto" || way === "byyou" ? ["download"] : way === "access" ? ["online"] : []))]);
        set("o30", ({ before: ["before"], monthly: subscribed ? ["before"] : ["instalments"], invoice: ["invoice"] } as Record<string, string[]>)[one("o3t")] ?? []);
    }
    if (category === "Service") {
        const classes = (saved.o1 ?? []).includes("classes");
        set("o34", classes ? ["skill"] : []);
        set("o25", ({ project: ["project"], session: ["session"], retainer: ["retainer"], commission: ["share"], payg: ["hours"] } as Record<string, string[]>)[terms]
            ?? (classes ? ["session"] : []));
        set("o28", terms === "subscription" ? ["subscription"] : terms && terms !== "retainer" && terms !== "commission" ? ["once"] : []);
        // (Ongoing online access, as a retainer looked after online, is work sent by you online.)
        set("o29", [...new Set(ways.flatMap(way => way === "inperson" ? ["inperson"] : way === "live" ? ["live"] : way === "byyou" || way === "auto" || way === "access" ? ["byyou"] : []))]);
        const theirs = (saved.o10 ?? []).some(id => id === "home" || id === "place");
        set("o29w", ways.includes("inperson") ? [theirs ? "theirs" : "yours"] : []);
        set("o30", ({ before: ["before"], deposit: ["deposit"], after: ["after"], invoice: ["invoice"], monthly: terms === "retainer" || terms === "subscription" ? ["before"] : ["stages"] } as Record<string, string[]>)[one("o3t")] ?? []);
    }
    return answers;
}
