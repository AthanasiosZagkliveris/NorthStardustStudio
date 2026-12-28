import { afterEach, describe, expect, it, vi } from "vitest";

import { openPlace } from "./openPlace";
import { focusCard, focusField, focusText } from "./jumpTo";
import { OPEN_EVENT, type OpenRequest } from "./SectionTileTypes";
import { capabilityCardDates, legalEntityCardDates } from "../../../framework/engine/cards/CalendarCardDates";
import { asBusinessCapabilityValue, asLegalEntityValue } from "../../../framework/engine/answers/AnswerUtils";

/*
    EVERY INTERNAL LINK OPENS THE EXACT CARD (Design 2 s10; owner, 2026-12-11: "I have already said to fix the internal links, to open the cards, on the
    specific parts"). One test for each kind of link: where openPlace sends it, and that the page then opens the card its tile holds and lands on the field.
*/

afterEach(() => {
    vi.useRealTimers();
    document.body.innerHTML = "";
});

/** A page with a tile that holds `held` and, asked for one of them, draws it as a floating card with these field ends. */
function pageWithTile(held: string[], fields: (card: string) => string[], prefix = "") {
    const tile = document.createElement("button");
    tile.className = "section-tile";
    tile.dataset.tile = "partners";
    tile.dataset.holds = held.join(" ");
    document.body.append(tile);
    const asked: string[] = [];
    const answer = (event: Event) => {
        const card = (event as CustomEvent<OpenRequest>).detail.card ?? "";
        asked.push(card);
        document.querySelector(".floating-card-host")?.remove();
        const host = document.createElement("div");
        host.className = "floating-card-host";
        host.setAttribute("role", "dialog");
        for (const end of fields(card)) {
            const field = document.createElement("div");
            field.dataset.fieldKey = "3.3:" + prefix + card + "/" + end;
            field.append(document.createElement("input"));
            host.append(field);
        }
        document.body.append(host);
    };
    document.addEventListener(OPEN_EVENT, answer);
    return { asked, done: () => document.removeEventListener(OPEN_EVENT, answer) };
}

describe("where each kind of link is sent (openPlace)", () => {

    it("a card: its page, with the card and its field to open there", () => {
        const navigate = vi.fn();
        openPlace(navigate, { kind: "card", systemNumber: 3, sectionNumber: 3, card: "professional-lawyer", field: "end-date" });
        expect(navigate).toHaveBeenCalledWith("/introduction", { state: expect.objectContaining({ targetSectionNumber: 3, focusField: { key: "", card: { ids: ["professional-lawyer"], field: "end-date" } } }) });
    });

    it("a field: its page, with the field to open there", () => {
        const navigate = vi.fn();
        openPlace(navigate, { kind: "field", key: "1.1:organization/opening-date" });
        expect(navigate).toHaveBeenCalledWith("/introduction", { state: expect.objectContaining({ targetSectionNumber: 1, focusField: { key: "1.1:organization/opening-date", anchors: [] } }) });
    });

    it("a setting: Settings, at its row, Back returning where the link was", () => {
        const navigate = vi.fn();
        openPlace(navigate, { kind: "setting", label: "Plan Start" }, { pathname: "/assistant" });
        expect(navigate).toHaveBeenCalledWith("/settings", { state: { land: "setting-plan-start", from: { pathname: "/assistant" } } });
    });

});

describe("the page lands on the card", () => {

    it("a card link (the Calendar, Card Notes, the Glossary) opens the floating card and focuses its field", () => {
        vi.useFakeTimers();
        window.scrollTo = () => undefined;
        Element.prototype.scrollIntoView = () => undefined;
        const page = pageWithTile(["professional-accountant", "professional-lawyer"], () => ["start-date", "end-date"]);
        focusCard(["professional-lawyer"], "end-date");
        vi.advanceTimersByTime(600);
        expect(page.asked).toContain("professional-lawyer");
        const field = document.querySelector<HTMLElement>("[data-field-key=\"3.3:professional-lawyer/end-date\"]");
        expect(document.activeElement).toBe(field?.querySelector("input"));
        page.done();
    });

    it("a card held with its kind's prefix (a founder's) and a pair stacked (a legal expense under its requirement) still lands on its own field", () => {
        vi.useFakeTimers();
        window.scrollTo = () => undefined;
        Element.prototype.scrollIntoView = () => undefined;
        const page = pageWithTile(["founder-founder-abc1"], () => ["salary", "start-date"]);
        focusCard(["founder-abc1"], "start-date");
        vi.advanceTimersByTime(600);
        expect(page.asked).toEqual(expect.arrayContaining(["founder-founder-abc1"]));
        expect((document.activeElement?.parentElement as HTMLElement | null)?.dataset.fieldKey).toBe("3.3:founder-founder-abc1/start-date");
        page.done();
    });

    it("a field link (Search's Fields, a Note's link) to a field on a floating card opens the card first", () => {
        vi.useFakeTimers();
        window.scrollTo = () => undefined;
        Element.prototype.scrollIntoView = () => undefined;
        const page = pageWithTile(["professional-lawyer"], () => ["price"]);
        focusField("3.3:professional-lawyer/price");
        vi.advanceTimersByTime(600);
        expect(page.asked).toContain("professional-lawyer");
        expect((document.activeElement?.parentElement as HTMLElement | null)?.dataset.fieldKey).toBe("3.3:professional-lawyer/price");
        page.done();
    });

    it("an answer link (Search's Your answers) on a floating card opens the card and focuses the answer", () => {
        vi.useFakeTimers();
        window.scrollTo = () => undefined;
        Element.prototype.scrollIntoView = () => undefined;
        const page = pageWithTile(["professional-lawyer"], () => ["provider-2-name"]);
        focusText("Lawyer", ["professional-lawyer"]);
        vi.advanceTimersByTime(200);
        const input = document.querySelector<HTMLInputElement>(".floating-card-host input");
        expect(input).toBeTruthy();
        input!.value = "Lawyer";
        // (jsdom lays nothing out: the control counts as shown.)
        Object.defineProperty(input!, "offsetParent", { get: () => document.body });
        vi.advanceTimersByTime(400);
        expect(page.asked).toContain("professional-lawyer");
        expect(document.activeElement).toBe(input);
        page.done();
    });

    it("a field in a tile's dialog: the tile that holds it is pressed", () => {
        vi.useFakeTimers();
        window.scrollTo = () => undefined;
        const tile = document.createElement("button");
        tile.className = "section-tile";
        tile.dataset.tile = "organization";
        tile.dataset.fieldKey = "1.1:organization";
        tile.addEventListener("click", () => {
            const dialog = document.createElement("div");
            dialog.className = "section-tile-dialog";
            const field = document.createElement("div");
            field.dataset.fieldKey = "1.1:organization/opening-date";
            field.append(document.createElement("input"));
            dialog.append(field);
            document.body.append(dialog);
        });
        document.body.append(tile);
        focusField("1.1:organization/opening-date");
        vi.advanceTimersByTime(800);
        expect((document.activeElement?.parentElement as HTMLElement | null)?.dataset.fieldKey).toBe("1.1:organization/opening-date");
    });

});

describe("the Calendar's dates name their card and field", () => {

    it("a supplier's start and end, and a legal fee", () => {
        const capability = asBusinessCapabilityValue({
            providers: [{ id: "professional-lawyer", category: "suppliers", name: "Lawyer", startDate: "2025-04-01", endDate: "2026-04-01", paymentPlan: { on: false } }]
        });
        const dates = capabilityCardDates(capability);
        expect(dates.find(date => date.label === "Starts")).toMatchObject({ card: "professional-lawyer", field: "start-date" });
        expect(dates.find(date => date.label === "Ends")).toMatchObject({ card: "professional-lawyer", field: "end-date" });
        const legal = legalEntityCardDates(asLegalEntityValue({ expenses: [{ id: "expense-1", name: "Confirmation statement", date: "2026-03-02" }] }));
        // (A fee sits on its Registrations & Compliance card: the date names that card and its Start date, the card a fee with none becomes on read.)
        expect(legal[0]).toMatchObject({ card: "requirement-from-expense-1", field: "start-date", name: "Confirmation statement" });
    });

});
