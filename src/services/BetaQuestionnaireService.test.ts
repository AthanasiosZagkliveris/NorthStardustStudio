import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { BETA_KEY, BetaQuestionnaireService, missingAnswers, toolPressed } from "./BetaQuestionnaireService";
// @ts-expect-error The receiver is plain JavaScript, run by Cloudflare Pages beside the app.
import { onRequestPost } from "../../functions/api/beta.js";

/** The beginning's required answers. */
function answerBeginning() {
    BetaQuestionnaireService.answer("B1", "My own business");
    BetaQuestionnaireService.answer("B2", "This is my first plan");
    BetaQuestionnaireService.answer("B3", "A friend or colleague");
    BetaQuestionnaireService.answer("B4", true);
}

const receipt = (value = "r-1") => new Response(JSON.stringify({ receipt: value }), { status: 200 });

/** The Beta questionnaire on this device, part by part (Research 8, sections 2 and 8.3). */
describe("the Beta questionnaire's parts", () => {
    beforeEach(() => localStorage.clear());
    afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });

    it("keeps every download open outside the Beta, and in it opens them once the end is saved", () => {
        expect(BetaQuestionnaireService.downloadsOpen(false)).toBe(true);
        expect(BetaQuestionnaireService.downloadsOpen(true)).toBe(false);
    });

    it("saves a part only once its required answers are given, and asks for the email once contact is allowed", () => {
        vi.stubGlobal("fetch", vi.fn().mockImplementation(async () => receipt()));
        expect(BetaQuestionnaireService.save("beginning")).toBe(false);
        answerBeginning();
        BetaQuestionnaireService.answer("B5", true);
        expect(missingAnswers("beginning", BetaQuestionnaireService.read())).toEqual(["B5:email"]);
        BetaQuestionnaireService.email("founder@example.com");
        expect(missingAnswers("beginning", BetaQuestionnaireService.read())).toEqual([]);
        BetaQuestionnaireService.answer("B2", "With a planning app");
        expect(missingAnswers("beginning", BetaQuestionnaireService.read())).toEqual(["B2.1"]);
    });

    it("makes each part due once, and lists the unsaved ones as waiting", () => {
        expect(BetaQuestionnaireService.reach("beginning")).toBe(true);
        expect(BetaQuestionnaireService.reach("beginning")).toBe(false);
        expect(BetaQuestionnaireService.waiting(true)).toEqual(["beginning"]);
        expect(BetaQuestionnaireService.waiting(false)).toEqual([]);
    });

    it("makes a System due when it is completed, and says once when all four are", () => {
        expect(BetaQuestionnaireService.noteCompleted("org-1", ["identity"])).toBeNull();
        expect(BetaQuestionnaireService.waiting(true)).toEqual(["identity"]);
        expect(BetaQuestionnaireService.documentsShown(["identity"], true)).toBe(false);
        expect(BetaQuestionnaireService.noteCompleted("org-1", ["identity", "brand", "business", "strategy"])).toBe("foundation");
        expect(BetaQuestionnaireService.noteCompleted("org-1", ["identity", "brand", "business", "strategy"])).toBeNull();
        expect(BetaQuestionnaireService.documentsShown(["identity", "brand", "business", "strategy"], true)).toBe(true);
        expect(BetaQuestionnaireService.waiting(true)).toEqual(["identity", "brand", "business", "strategy"]);
    });

    it("makes the end due when the first document opened is closed", () => {
        BetaQuestionnaireService.noteCompleted("org-1", ["identity", "brand", "business", "strategy"]);
        expect(BetaQuestionnaireService.documentsFlash(true)).toBe(true);
        BetaQuestionnaireService.noteDocument("Business Plan");
        expect(BetaQuestionnaireService.documentsFlash(true)).toBe(false);
        BetaQuestionnaireService.documentClosed(true);
        expect(BetaQuestionnaireService.waiting(true)).toContain("end");
        expect(BetaQuestionnaireService.read().context.documentsOpened).toEqual(["Business Plan"]);
    });

    it("sends each part with the device's number, once the consent is given, and keeps it waiting offline", async () => {
        const post = vi.fn().mockImplementation(async () => receipt());
        vi.stubGlobal("fetch", post);
        vi.spyOn(navigator, "onLine", "get").mockReturnValue(false);
        answerBeginning();
        expect(BetaQuestionnaireService.save("beginning", { country: "GR" })).toBe(true);
        await BetaQuestionnaireService.flush();
        expect(post).not.toHaveBeenCalled();
        expect(BetaQuestionnaireService.read().parts.beginning).toBe("waiting");

        vi.spyOn(navigator, "onLine", "get").mockReturnValue(true);
        await BetaQuestionnaireService.flush();
        expect(post).toHaveBeenCalledTimes(1);
        const sent = JSON.parse(post.mock.calls[0][1].body);
        expect(sent).toMatchObject({ version: 2, part: "beginning", consent: true, facts: { country: "GR" } });
        expect(sent.device).toBe(BetaQuestionnaireService.read().device);
        expect(sent.email).toBeUndefined();
        expect(BetaQuestionnaireService.read().parts.beginning).toBe("sent");
    });

    it("keeps a part waiting until the consent is given", async () => {
        const post = vi.fn().mockImplementation(async () => receipt());
        vi.stubGlobal("fetch", post);
        BetaQuestionnaireService.answer("ID1", 4); BetaQuestionnaireService.answer("ID2", 4); BetaQuestionnaireService.answer("ID3", 4); BetaQuestionnaireService.answer("ID4", 4);
        expect(BetaQuestionnaireService.save("identity")).toBe(true);
        await BetaQuestionnaireService.flush();
        expect(post).not.toHaveBeenCalled();
        answerBeginning();
        BetaQuestionnaireService.save("beginning");
        await BetaQuestionnaireService.flush();
        expect(post).toHaveBeenCalledTimes(2);
        expect(BetaQuestionnaireService.read().parts).toEqual({ identity: "sent", beginning: "sent" });
    });

    it("counts as sent only with the receiver's receipt", async () => {
        answerBeginning();
        vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("<!doctype html>", { status: 200 })));
        BetaQuestionnaireService.save("beginning");
        await BetaQuestionnaireService.flush();
        expect(BetaQuestionnaireService.read().parts.beginning).toBe("waiting");
    });

    it("opens the downloads once the end is saved, offline too", () => {
        vi.spyOn(navigator, "onLine", "get").mockReturnValue(false);
        answerBeginning();
        BetaQuestionnaireService.noteCompleted("org-1", ["identity", "brand", "business", "strategy"]);
        BetaQuestionnaireService.answer("E2", { "Seeing my business as a whole": 4, "Knowing my customers": 4, "Knowing whether the money works": 4, "Having a plan to act on": 4 });
        BetaQuestionnaireService.answer("E4", ["A pitch deck"]);
        BetaQuestionnaireService.answer("E5", { "Confused to Confident": 4, "Stressed to Calm": 4, "Lost to In control": 4 });
        BetaQuestionnaireService.answer("E6", Object.fromEntries(["Using TILES overall: Hard to Easy", "Reading the text: Hard to Easy", "Understanding the words: Hard to Easy", "After a session: Tired to Fresh", "Contrast and colours: Hard to see to Clear", "Text size: Too small to Comfortable", "The reading mode you used: Uncomfortable to Comfortable"].map(row => [row, 4])));
        BetaQuestionnaireService.answer("E7", 4);
        expect(missingAnswers("end", BetaQuestionnaireService.read())).toEqual(["E9"]);
        BetaQuestionnaireService.answer("E9", { amount: 12, currency: "GBP" });
        expect(BetaQuestionnaireService.save("end")).toBe(true);
        expect(BetaQuestionnaireService.downloadsOpen(true)).toBe(true);
    });

    it("starts again for a questionnaire of another version", () => {
        localStorage.setItem(BETA_KEY, JSON.stringify({ version: 1, answers: { 3: "An idea" }, status: "sent" }));
        const record = BetaQuestionnaireService.read();
        expect(record.version).toBe(2);
        expect(record.answers).toEqual({});
    });

    it("names the tool a press opened", () => {
        const button = document.createElement("button");
        button.setAttribute("aria-label", "Search");
        expect(toolPressed(button)).toBe("Search");
        button.setAttribute("aria-label", "Workbook (Ctrl+B)");
        expect(toolPressed(button)).toBe("Workbook");
        button.setAttribute("aria-label", "Add note");
        expect(toolPressed(button)).toBeNull();
    });
});

/** The receiver (functions/api/beta.js): one row for each part, a receipt back, nothing it does not need. */
describe("the Beta questionnaire's receiver", () => {
    const database = () => {
        const rows: unknown[][] = [];
        return {
            rows,
            prepare: () => ({ run: async () => ({}), bind: (...values: unknown[]) => ({ run: async () => { rows.push(values); return {}; } }) })
        };
    };
    const post = (body: unknown) => new Request("http://localhost/api/beta", { method: "POST", body: typeof body === "string" ? body : JSON.stringify(body) });

    it("keeps a part with its device number and replies with its receipt, the email only with its permission", async () => {
        const BETA_DB = database();
        const response = await onRequestPost({ request: post({ version: 2, part: "beginning", device: "d-1", consent: true, answers: { B1: "My own business", B5: false }, email: "a@b.co" }), env: { BETA_DB } });
        expect(response.status).toBe(200);
        expect((await response.json()).receipt).toMatch(/[0-9a-f-]{36}/);
        expect(BETA_DB.rows[0][2]).toBe(2);
        expect(JSON.parse(BETA_DB.rows[0][3] as string)).toMatchObject({ part: "beginning", device: "d-1" });
        expect(BETA_DB.rows[0][4]).toBeNull();
        await onRequestPost({ request: post({ version: 2, part: "beginning", device: "d-1", consent: true, answers: { B5: true }, email: "a@b.co" }), env: { BETA_DB } });
        expect(BETA_DB.rows[1][4]).toBe("a@b.co");
    });

    it("still keeps a version 1 questionnaire", async () => {
        const BETA_DB = database();
        expect((await onRequestPost({ request: post({ version: 1, answers: { 1: true, 3: "An idea" } }), env: { BETA_DB } })).status).toBe(200);
    });

    it("refuses what is not a questionnaire, and waits while the database is not set up", async () => {
        expect((await onRequestPost({ request: post("not json"), env: { BETA_DB: database() } })).status).toBe(400);
        expect((await onRequestPost({ request: post({ answers: [] }), env: { BETA_DB: database() } })).status).toBe(400);
        expect((await onRequestPost({ request: post({ version: 2, part: "middle", device: "d", consent: true, answers: {} }), env: { BETA_DB: database() } })).status).toBe(400);
        expect((await onRequestPost({ request: post({ version: 2, part: "end", device: "d", consent: true, answers: {} }), env: {} })).status).toBe(503);
    });

    it("keeps nothing without the consent to use the answers", async () => {
        const BETA_DB = database();
        expect((await onRequestPost({ request: post({ version: 2, part: "end", device: "d", answers: { E7: 4 } }), env: { BETA_DB } })).status).toBe(400);
        expect(BETA_DB.rows).toHaveLength(0);
    });

    it("asks for the human check once its secret is set", async () => {
        const response = await onRequestPost({ request: post({ version: 2, part: "end", device: "d", consent: true, answers: {} }), env: { BETA_DB: database(), TURNSTILE_SECRET: "secret" } });
        expect(response.status).toBe(403);
    });
});
