import { describe, expect, it, vi } from "vitest";
import { fireEvent } from "@testing-library/react";

import { frameworkRegistry } from "../framework/engine/FrameworkRegistry";
import { describeExamplePages, EXAMPLES, openPage, useExamplesSaved } from "./examplePagesShared";

/* Every page of Lumen & Loom Studio, as it reads today (examplePagesShared.tsx says why), and the Financials page. */

vi.mock("../components/calendar/OrganizationCalendarPanel", () => ({ default: () => null }));

useExamplesSaved();
describeExamplePages(EXAMPLES.lumen);

/* THE FINANCIALS IN ONE CHAPTER (owner, 2026-11-20 02:11 UTC+2: "The financials should be in a single page. Maybe they should all be under only one chapter."):
   one frame, its six Master Tiles in the order each reads only what stands before it (Questions 20, section 11). */
describe("the Financials page", () => {
    it("draws one chapter of Master Tiles that ask, each after what it reads, the Survival Budget last for a UK plan with a loan (Questions 20, sections 14 and 18)", () => {
        const section = frameworkRegistry.getFramework("business").sections.find(candidate => candidate.title.startsWith("Revenue & Pricing"))!;
        const { container } = openPage(EXAMPLES.lumen.id, "business", section.number);
        expect([...container.querySelectorAll(".tiles-frame-head")].map(head => head.textContent?.trim())).toEqual(["Financial Foundation"]);
        const titles = [...container.querySelectorAll<HTMLElement>("[data-anchor^=\"column-tiles\"] .section-tile-title")].map(title => title.textContent?.replace(/\s+/g, " ").trim().toLowerCase());
        expect(titles).toEqual(["costs", "revenue streams", "funding", "survival budget"]);
    });
});

/* THE TEAM'S HOURS ON A CHANNEL (channel cards, B8; Questions 18 s1.5): a subchannel's card ends with a row for each founder, typed hours a month. */
describe("a subchannel card's Working Hours a Month", () => {
    it("lists each founder with a box for their hours on the channel", () => {
        const section = frameworkRegistry.getFramework("business").sections.find(candidate => candidate.title.includes("Engagement"))!;
        const { container } = openPage(EXAMPLES.lumen.id, "business", section.number);
        const channels = [...container.querySelectorAll<HTMLElement>("button.section-tile[data-tile$=\":channels\"]")][0];
        fireEvent.click(channels);
        const instagram = [...document.querySelectorAll<HTMLElement>(".section-tile-dialog button")].find(button => button.textContent?.trim() === "Instagram")!;
        fireEvent.click(instagram);
        const card = [...document.querySelectorAll<HTMLElement>(".business-channel-hours")].pop()!;
        expect(card.textContent).toContain("Working Hours a Month");
        expect([...card.querySelectorAll(".delivery-person-name")].map(name => name.textContent)).toEqual(["Maya Chen", "Oliver Grant", "Priya Shah", "Studio weaver"]);
        const box = card.querySelector<HTMLInputElement>("input[aria-label$=\"hours a month of Oliver Grant\"]")!;
        fireEvent.change(box, { target: { value: "6" } });
        expect([...document.querySelectorAll<HTMLInputElement>("input[aria-label$=\"hours a month of Oliver Grant\"]")].pop()!.value).toBe("6");
    });
});
