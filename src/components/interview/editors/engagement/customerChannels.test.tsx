import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";
import { act, cleanup, fireEvent, render as renderBase, screen } from "@testing-library/react";
import { openFolds } from "../../../../test/openFolds.ts";

/** The page as it opens, its structural sections opened (every fold arrow starts closed: see openFolds). */
function render(ui: Parameters<typeof renderBase>[0], options?: Parameters<typeof renderBase>[1]) {
    const result = renderBase(ui, options);
    openFolds(result.container);
    return result;
}
import { useState } from "react";

import BusinessEngagementEditor from "../BusinessEngagementEditor";
import { channelNameOptions, stageIsUsual, stageOptionsFor } from "../BusinessEngagementModel";
import {
    BUSINESS_CHANNEL_CATEGORIES,
    BUSINESS_CHANNEL_OTHER,
    BUSINESS_JOURNEY_STAGES,
    asBusinessEngagementValue,
    asBusinessFoundationValue,
    channelCategoryHelp,
    channelOptionHelp,
    asBusinessCapabilityValue,
    createBusinessChannel,
    createBusinessCustomerSegment,
    createBusinessResourceSlot,
    createBusinessSegmentEngagement
} from "../../../../framework/engine/answers/AnswerUtils";

/** Opens a fold that is closed; where the item starts OPEN (Customer Engagement, the financial pages) it is left as it is. */
function openFold(toggle: Element) {
    if (toggle.getAttribute("aria-expanded") !== "true") {
        fireEvent.click(toggle);
    }
}

/** Opens every fold that starts closed: Customer Engagement's items start OPEN, and then there is nothing to expand (the button says Collapse all). */
function expandAll(name: string) {
    const button = screen.queryByRole("button", { name });
    if (button) {
        fireEvent.click(button);
    }
}

/** The Customer Channels specification (final taxonomy), as one table: each category's channels and stages. */
const SPEC: [string, string[], string[]][] = [
    ["Social Media", ["Instagram", "Facebook", "LinkedIn", "YouTube", "TikTok", "Pinterest", "X (Twitter)"], ["Discover", "Evaluation", "Support & Follow Up"]],
    ["Community", ["Facebook Group", "Discord", "Reddit", "Slack", "Meetup"], ["Discover", "Evaluation", "Support & Follow Up"]],
    ["Website", ["Main Website", "Online Store", "Landing Page", "Booking / Registration Page", "Contact Page", "Live Chat", "Help Centre / FAQ"], ["Discover", "Evaluation", "Purchase", "Delivery", "Support & Follow Up"]],
    ["Marketplace", ["Etsy", "Folksy", "Not On The High Street", "Wolf & Badger", "Amazon", "eBay", "OnBuy", "Trade Me", "TikTok Shop", "Faire", "Bandcamp", "CGTrader", "Envato", "Creative Market", "Redbubble", "Amazon KDP", "Apple Books", "Kobo", "Leanpub", "Steam", "itch.io", "Apple App Store", "Google Play", "Gumroad", "MyTutor", "Preply", "ClassBento", "Eventbrite", "Airbnb Services & Experiences", "Udemy", "Skillshare", "Domestika", "Tes", "Teachers Pay Teachers", "Fiverr", "Upwork", "PeoplePerHour", "Freelancer.com", "Airtasker", "TaskRabbit", "Treatwell", "Fresha", "Mad Paws", "Rover", "Pawshake", "Vimeo On Demand", "Substack"], ["Discover", "Evaluation", "Purchase", "Delivery", "Support & Follow Up"]],
    ["Online Reviews", ["Review Sites"], ["Discover", "Evaluation", "Support & Follow Up"]],
    ["In Person", ["Studio / Shop", "Market / Pop-up", "Trade Fair / Exhibition", "Workshop / Class", "Event / Talk", "Sales Visit", "Customer Location", "Pickup / Collection"], ["Discover", "Evaluation", "Purchase", "Delivery", "Support & Follow Up"]],
    ["Email", ["Direct Email", "Newsletter", "Email Campaign", "Automated Email"], ["Evaluation", "Purchase", "Delivery", "Support & Follow Up"]],
    // (Support channels defined, owner 2026-12-17.)
    ["Phone & Messaging", ["Phone Call", "Text / SMS", "WhatsApp", "Viber", "Telegram"], ["Evaluation", "Purchase", "Support & Follow Up"]],
    ["Online / Live", ["Zoom", "Google Meet", "Microsoft Teams", "Live Stream"], ["Evaluation", "Delivery", "Support & Follow Up"]],
    ["Direct Payment", ["Card", "Cash", "Bank Transfer", "Payment Link", "Invoice"], ["Purchase"]],
    ["File Delivery", ["WeTransfer", "Google Drive", "Dropbox", "OneDrive", "Email Attachment", "Client Portal"], ["Delivery"]],
    ["Physical Delivery", ["Courier", "Postal Service", "Local Delivery", "Pallet / Freight"], ["Delivery"]],
    ["Retail & Wholesale", ["Retail Stockist", "Distributor", "Wholesale Account", "Reseller", "Concession / Shop-in-shop"], ["Discover", "Evaluation", "Purchase", "Delivery"]],
    ["Referral & Affiliates", ["Referral Partner", "Affiliate", "Influencer / Ambassador", "Customer Referral"], ["Discover", "Evaluation", "Purchase", "Support & Follow Up"]],
    // (Owner, 2026-11-16 17:38: the traditional ways of being found, and trying it first.)
    ["Advertising", ["Newspaper / Magazine", "Radio", "TV", "Billboard / Outdoor"], ["Discover", "Evaluation"]],
    ["Print & Mail", ["Flyers / Posters", "Direct Mail", "Catalogue / Brochure"], ["Discover", "Evaluation", "Support & Follow Up"]],
    ["Samples & Trials", ["Free Sample", "Free Trial", "Demo", "Taster Session / Free Class"], ["Discover", "Evaluation"]],
    ["Other", [], ["Discover", "Evaluation", "Purchase", "Delivery", "Support & Follow Up"]]
];

const stageLabel = (id: string) => BUSINESS_JOURNEY_STAGES.find(stage => stage.id === id)?.label;

describe("the customer channel categories", () => {

    it("are the specification's, in its order, each with its channels and its journey stages", () => {
        expect(BUSINESS_CHANNEL_CATEGORIES.map(category => category.label)).toEqual(SPEC.map(([label]) => label));
        for (const [label, channels, stages] of SPEC) {
            const category = BUSINESS_CHANNEL_CATEGORIES.find(entry => entry.label === label)!;
            expect(category.channels.map(channel => channel.label)).toEqual(channels);
            // Every category and every channel says what it is, in a sentence, with no dash for a colon.
            expect(category.description).toMatch(/^[A-Z].*\.$/);
            expect(category.otherDescription).toMatch(/^[A-Z].*\.$/);
            for (const channel of category.channels) {
                expect(channel.description).toMatch(/^[A-Z].*\.$/);
                expect(channel.description).not.toMatch(/\u2014/);
            }
            expect(category.stages.map(stageLabel)).toEqual(stages);
        }
        expect(BUSINESS_JOURNEY_STAGES.map(stage => stage.label)).toEqual(["Discover", "Evaluation", "Purchase", "Delivery", "Support & Follow Up"]);
        // The stored id of Discover is unchanged.
        expect(BUSINESS_JOURNEY_STAGES[0].id).toBe("discovery");
    });

    it("offers each category's channels, then Other, which lets the name be typed", () => {
        for (const [label, channels] of SPEC.filter(([, channels]) => channels.length > 0)) {
            expect(channelNameOptions(label, [])).toEqual([...channels, BUSINESS_CHANNEL_OTHER]);
        }
    });

    it("offers a channel only its category's journey stages", () => {
        const channel = { ...createBusinessChannel(), category: "Direct Payment" };
        expect(stageOptionsFor("Direct Payment", channel).map(stage => stage.label)).toEqual(["Purchase"]);
        expect(stageOptionsFor("A category of my own", channel)).toHaveLength(5);
    });

    it("loses nothing saved before: a channel named outside the list keeps its name, and a stage its category does not take is kept, marked as not usual", () => {
        const old = { ...createBusinessChannel(), category: "Email", name: "Monthly newsletter (Klaviyo)", stages: ["evaluation", "discovery"] };
        // The name is offered back as it was, beside the category's own.
        expect(channelNameOptions("Email", [old])).toContain("Monthly newsletter (Klaviyo)");
        // The stage stays on offer and chosen; it is only called not usual.
        expect(stageOptionsFor("Email", old).map(stage => stage.id)).toContain("discovery");
        expect(stageIsUsual("Email", "discovery")).toBe(false);
        expect(stageIsUsual("Email", "evaluation")).toBe(true);
        expect(stageIsUsual("A category of my own", "purchase")).toBe(true);
    });

});

describe("the channel help", () => {

    it("explains a channel's own category alone, and every category for one not chosen yet", () => {
        expect(channelCategoryHelp("File Delivery")).toEqual([{ title: "File Delivery", text: "Services or methods used to deliver digital files or downloadable products to customers." }]);
        expect(channelCategoryHelp("").map(point => point.title).sort()).toEqual(SPEC.map(([label]) => label).sort());
    });

    it("explains a category's channels and its Other, the chosen one first, and nothing for a category of one's own", () => {
        const help = channelOptionHelp("Physical Delivery", "Local Delivery");
        expect(help.map(point => point.title)).toEqual(["Local Delivery", "Courier", "Postal Service", "Pallet / Freight", "Other"]);
        expect(help[help.length - 1].text).toBe("Another physical delivery method.");
        expect(channelOptionHelp("A category of my own", "")).toEqual([]);
    });

});

describe("the examples, on the new categories", () => {

    for (const file of ["lumen-and-loom-studio.json", "quillfield-automation-llc.json"]) {

        it(file + " loads with every channel, stage and action kept", () => {
            const document = JSON.parse(readFileSync("src/data/examples/" + file, "utf8"));
            const stored = document.systems["3"].responses.find((response: { sectionNumber: number }) => response.sectionNumber === 2).value;
            const loaded = asBusinessEngagementValue(stored);
            const summary = (value: typeof loaded) => value.segments.flatMap(segment => segment.channels.map(channel => ({
                category: channel.category, name: channel.name, stages: channel.stages, actions: channel.actions
            })));
            // As saved: the texts, or (a Segment whose actions are shared) its actions by id.
            type Saved = { actions?: { id: string; text: string }[]; channels: { category: string; name: string; stages: string[]; actions?: Record<string, string[]>; actionIds?: Record<string, string[]> }[] };
            const saved = (stored.segments as Saved[]).flatMap(segment => segment.channels.map(channel => ({
                category: channel.category, name: channel.name, stages: channel.stages,
                actions: channel.actionIds
                    ? Object.fromEntries(Object.entries(channel.actionIds).map(([stage, ids]) => [stage, ids.map(id => segment.actions?.find(action => action.id === id)?.text ?? "")]))
                    : channel.actions
            })));
            expect(summary(loaded)).toEqual(saved);
            // Every channel is on a category of the table (Other is for a typed one).
            for (const channel of summary(loaded)) {
                expect(BUSINESS_CHANNEL_CATEGORIES.some(category => category.label === channel.category)).toBe(true);
            }
        });

    }

    it("draws a stage its category does not usually take with a quiet note, and a usual one without", () => {
        function Harness() {
            const [{ foundation, engagement }] = useState(() => {
                const segment = createBusinessCustomerSegment([]);
                return {
                    foundation: { ...asBusinessFoundationValue(undefined), segments: [{ ...segment, name: "Firms" }] },
                    engagement: {
                        ...asBusinessEngagementValue(undefined),
                        segments: [{
                            ...createBusinessSegmentEngagement(segment.id),
                            channels: [
                                { ...createBusinessChannel(), id: "email", category: "Email", name: "Newsletter", stages: ["discovery"] },
                                { ...createBusinessChannel(), id: "web", category: "Website", name: "Main Website", stages: ["purchase"] }
                            ]
                        }]
                    }
                };
            });
            const [value, setValue] = useState<unknown>(engagement);
            return <BusinessEngagementEditor value={value} onChange={setValue} foundation={foundation} />;
        }
        render(<Harness />);
        expandAll("Expand all channel categories");
        expect(screen.getAllByText("Not usual for this category")).toHaveLength(1);
        // Each category and each channel picker has its "i"; the two rows share one shape.
        expect(screen.getAllByRole("button", { name: "Channel: what this means" })).toHaveLength(2);
        expect(screen.getAllByRole("button", { name: "Channel: what this means" })).toHaveLength(2);
        // Both open as the wide note (1.5 times the standard width).
        fireEvent.click(screen.getAllByRole("button", { name: "Channel: what this means" })[0]);
        expect(document.querySelector(".info-note-panel")?.classList.contains("info-note-panel-wide")).toBe(true);
        fireEvent.keyDown(document.querySelector(".info-note-panel")!, { key: "Escape" });
        const name = document.querySelector(".business-channel-name")!;
        expect(name.querySelector(".business-channel-nest")).toBeTruthy();
        expect(document.querySelector(".business-channel-cell-nested")).toBeTruthy();
    });

});

describe("a Segment's shared channel actions, in the table", () => {

    it("offers the Segment's other actions as a line is typed, shares the one chosen, and takes a line out of one row only", () => {
        cleanup();
        let saved: ReturnType<typeof asBusinessEngagementValue> | undefined;
        function Harness() {
            const [{ foundation, engagement }] = useState(() => {
                const segment = createBusinessCustomerSegment([]);
                return {
                    foundation: { ...asBusinessFoundationValue(undefined), segments: [{ ...segment, name: "Homes" }] },
                    engagement: {
                        ...asBusinessEngagementValue(undefined),
                        segments: [{
                            ...createBusinessSegmentEngagement(segment.id),
                            channels: [
                                { ...createBusinessChannel(), id: "insta", category: "Social Media", name: "Instagram", stages: ["discovery"], actions: { discovery: ["Post weaving reels"] } },
                                { ...createBusinessChannel(), id: "pin", category: "Social Media", name: "Pinterest", stages: ["discovery"] }
                            ]
                        }]
                    }
                };
            });
            const [value, setValue] = useState<unknown>(engagement);
            return <BusinessEngagementEditor value={value} onChange={(next) => { saved = next; setValue(next); }} foundation={foundation} />;
        }
        render(<Harness />);
        openFold(document.querySelector(".business-channel-category .strategy-box-toggle")!);

        const pinLine = screen.getByLabelText("Discover actions for Subchannel 2 1");
        fireEvent.change(pinLine, { target: { value: "Post" } });
        fireEvent.mouseDown(screen.getByRole("option", { name: "Post weaving reels" }));

        const segment = saved!.segments[0];
        const [insta, pin] = segment.channels;
        expect(pin.actionIds.discovery).toEqual(insta.actionIds.discovery);
        expect(segment.actions).toHaveLength(1);
        // No shared mark on either row (owner, 2026-12-19 11:47 UTC+2), and no note.
        expect(screen.queryByRole("button", { name: /^Shared in/ })).toBeNull();
        expect(screen.queryByText(/^also in/)).toBeNull();

        // Out of Pinterest's row: still in Instagram's.
        fireEvent.click(screen.getByRole("button", { name: "Remove action 1 from Discover actions for Subchannel 2" }));
        expect(saved!.segments[0].channels[1].actionIds.discovery).toEqual([]);
        expect(saved!.segments[0].channels[0].actions.discovery).toEqual(["Post weaving reels"]);
    });

    function renderPair(pinActions: string[] = []) {
        cleanup();
        const holder: { saved?: ReturnType<typeof asBusinessEngagementValue> } = {};
        function Harness() {
            const [{ foundation, engagement }] = useState(() => {
                const segment = createBusinessCustomerSegment([]);
                return {
                    foundation: { ...asBusinessFoundationValue(undefined), segments: [{ ...segment, name: "Homes" }] },
                    engagement: {
                        ...asBusinessEngagementValue(undefined),
                        segments: [{
                            ...createBusinessSegmentEngagement(segment.id),
                            channels: [
                                { ...createBusinessChannel(), id: "insta", category: "Social Media", name: "Instagram", stages: ["discovery"], actions: { discovery: ["Post weaving reels", "Answer DMs"] } },
                                { ...createBusinessChannel(), id: "pin", category: "Social Media", name: "Pinterest", stages: ["discovery"], actions: { discovery: pinActions } }
                            ]
                        }]
                    }
                };
            });
            const [value, setValue] = useState<unknown>(engagement);
            return <BusinessEngagementEditor value={value} onChange={(next) => { holder.saved = next; setValue(next); }} foundation={foundation} />;
        }
        render(<Harness />);
        openFold(document.querySelector(".business-channel-category .strategy-box-toggle")!);
        return holder;
    }

    it("leaves a typed number as typed: an action is shared by its words, not by a number (the plan, C4)", () => {
        const holder = renderPair(["Pin room sets"]);
        const line = screen.getByLabelText("Discover actions for Subchannel 2 1");
        for (const typed of ["#9", "#0", "#", "# 3 4", "#3"]) {
            fireEvent.change(line, { target: { value: typed } });
            // #3 is this row's own action ("Pin room sets" is typed over by now): nothing to offer.
            expect(screen.queryByRole("option")).toBeNull();
        }
        fireEvent.keyDown(line, { key: "Enter" });
        expect(holder.saved!.segments[0].channels[1].actions.discovery[0]).toBe("#3");
    });

    it("lets an empty line go when focus leaves it, and keeps the one line of an empty row", async () => {
        renderPair(["Pin room sets"]);
        const first = screen.getByLabelText("Discover actions for Subchannel 2 1");
        first.focus();
        // Enter opens a new line to type in...
        fireEvent.keyDown(first, { key: "Enter" });
        const second = screen.getByLabelText("Discover actions for Subchannel 2 2");
        expect(document.activeElement).toBe(second);
        // ...it stays while it is being typed in or only just opened...
        await act(() => new Promise(resolve => window.setTimeout(resolve, 260)));
        expect(screen.queryByLabelText("Discover actions for Subchannel 2 2")).not.toBeNull();
        // ...and goes when focus leaves it empty.
        second.blur();
        await act(() => new Promise(resolve => window.setTimeout(resolve, 260)));
        expect(screen.queryByLabelText("Discover actions for Subchannel 2 2")).toBeNull();
        expect((screen.getByLabelText("Discover actions for Subchannel 2 1") as HTMLTextAreaElement).value).toBe("Pin room sets");
    });

    it("keeps the one empty line of a row with no action, whatever focus does", async () => {
        renderPair();
        const lone = screen.getByLabelText("Discover actions for Subchannel 2 1");
        lone.focus();
        lone.blur();
        await act(() => new Promise(resolve => window.setTimeout(resolve, 260)));
        expect(screen.getByLabelText("Discover actions for Subchannel 2 1")).toBeTruthy();
        expect(screen.queryByLabelText("Discover actions for Subchannel 2 2")).toBeNull();
    });

});

describe("action markers in the Customer Channel table", () => {

    function renderTable() {
        cleanup();
        function Harness() {
            const [{ foundation, engagement, capability }] = useState(() => {
                const segment = createBusinessCustomerSegment([]);
                const capability = asBusinessCapabilityValue(undefined);
                return {
                    foundation: { ...asBusinessFoundationValue(undefined), segments: [{ ...segment, name: "Homes" }] },
                    capability: {
                        ...capability,
                        offering: {
                            ...capability.offering,
                            resources: [
                                { ...createBusinessResourceSlot(), id: "card-shop", name: "Shopify Basic" },
                                { ...createBusinessResourceSlot(), id: "card-ads", name: "Mail ads" }
                            ]
                        }
                    },
                    engagement: {
                        ...asBusinessEngagementValue(undefined),
                        channelResources: [
                            { id: "link-shop", segmentId: segment.id, channelId: "insta", resourceId: "card-shop", actionIds: ["a-reels", "a-plain"] },
                            { id: "link-ads", segmentId: segment.id, channelId: "mail", resourceId: "card-ads", actionIds: ["a-news"] }
                        ],
                        segments: [{
                            ...createBusinessSegmentEngagement(segment.id),
                            actions: [{ id: "a-reels", text: "Post reels" }, { id: "a-pins", text: "Pin room sets" }, { id: "a-plain", text: "Answer DMs" }, { id: "a-news", text: "Send the monthly note" }],
                            channels: [
                                { ...createBusinessChannel(), id: "insta", category: "Social Media", name: "Instagram", offerings: ["*"], stages: ["discovery"], actionIds: { discovery: ["a-reels", "a-plain"] } },
                                { ...createBusinessChannel(), id: "pin", category: "Social Media", name: "Pinterest", offerings: ["*"], stages: ["discovery"], actionIds: { discovery: ["a-reels", "a-pins"] } },
                                { ...createBusinessChannel(), id: "mail", category: "Email", name: "Newsletter", offerings: ["*"], stages: ["discovery"], actionIds: { discovery: ["a-news"] } }
                            ]
                        }]
                    }
                };
            });
            const [value, setValue] = useState<unknown>(engagement);
            return <BusinessEngagementEditor value={value} onChange={setValue} foundation={foundation} capability={capability} onChangeCapability={() => undefined} />;
        }
        render(<Harness />);
        for (const toggle of document.querySelectorAll(".business-channel-category .strategy-box-toggle")) {
            openFold(toggle);
        }
    }

    const rowOf = (id: string) => [...document.querySelectorAll(`.numbered-list-row[data-action-id="${id}"]`)];

    it("draws an action cell as its number on the first line, its words and its x: no shared or cost tag, no line at its edge, no page number (owner, 2026-12-19 11:47 UTC+2)", () => {
        renderTable();
        // "Post reels" stands in two rows and is still one action; neither row carries a mark.
        expect(rowOf("a-reels")).toHaveLength(2);
        expect(document.querySelector(".action-symbol, .action-marks")).toBeNull();
        expect(screen.queryByRole("button", { name: /^Shared in|^Linked to / })).toBeNull();
        for (const row of document.querySelectorAll(".numbered-list-row.is-action-line")) {
            expect(row.classList.contains("has-line-right") || row.classList.contains("has-line-left")).toBe(false);
            expect(row.querySelector(".numbered-list-number")?.textContent).toMatch(/^\d+\.$/);
        }
        expect(document.querySelector(".numbered-list-order")).toBeNull();
        // The channel card holds no Expenses and no Fees.
        expect(document.querySelector("[data-channel-resource]")).toBeNull();
        expect(screen.queryByRole("button", { name: /Add expense to/ })).toBeNull();
        expect(screen.queryByText("Fees")).toBeNull();
        // Pointing at a row lights nothing, and nothing isolates.
        fireEvent.mouseEnter(rowOf("a-reels")[0]);
        expect(document.querySelector(".numbered-list-row.is-lit, .business-channel-table.is-isolating")).toBeNull();
    });

});
