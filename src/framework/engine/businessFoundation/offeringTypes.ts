/* The Offering's Types as saved before 2026-12-18, read as today's (Questions 16): no imports, so the page's reader (foundationPage.ts) can use it. */

type OfferingAnswers = Record<string, string[]>;

/** The forms O1 offered before 2026-12-18, and the Type and group each reads as now. */
const FORM_BEFORE: Readonly<Record<string, { type: string; group?: string }>> = {
    physical: { type: "Physical product" }, digital: { type: "Digital product" }, app: { type: "Digital product" }, access: { type: "Digital product" },
    live: { type: "Service", group: "classes" }, inperson: { type: "Service", group: "appointments" }, project: { type: "Service", group: "projects" }, ongoing: { type: "Service", group: "appointments" }
};

/**
 * THE TYPES OF 2026-12-18 (owner: Product, Service and Hybrid become Physical product, Digital product and Service; "why not to create 2 or more offerings that would
 * cover this hybrid offering?"; "remove food and drinks"), read from what was saved before: a Product by its form (no form, a physical one), a Service with its form
 * as its group, a Hybrid by its form (no form, a Service), marked `wasHybrid` so the Review asks for an Offering for the other part. O1's old forms become the
 * groups; O24's Food or drink leaves, marked `wasFood` (Tiles does not cover food: Questions 4 s17). Saved answers of today pass unchanged.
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
    if (Object.keys(answers).length > 0) {
        out.questions = answers;
    }
    return out;
}
