import { afterEach, describe, expect, it, vi } from "vitest";
import { OPEN_EVENT, type OpenRequest } from "./SectionTileTypes";
import { channelTileId, openChannelCard } from "./openChannel";
import { primaryOf } from "../../../framework/engine/PageGroups";

/*
    EVERY LINK TO A CHANNEL OPENS ITS CARD (Design 2 s10; owner, 2026-12-16: "The links to channels do not work properly"). A channel's card floats from its
    category's tile, inside the Segment's Channels & Journey dialog: the dialog is opened, then the card asked for from the category's tile. From another page
    the link opens Foundation & Engagement, the page Customer Engagement stands on, never Customer Engagement alone (it then had no Foundation to read).
*/

afterEach(() => {
    vi.useRealTimers();
    document.body.innerHTML = "";
});

function tile(id: string) {
    const element = document.createElement("button");
    element.className = "section-tile";
    element.dataset.tile = id;
    document.body.append(element);
}

describe("openChannelCard", () => {

    it("opens the Segment's Channels & Journey dialog, then asks the category's tile for the channel's card", () => {
        vi.useFakeTimers();
        const asked: OpenRequest[] = [];
        const listen = (event: Event) => {
            const request = (event as CustomEvent<OpenRequest>).detail;
            asked.push(request);
            // (The dialog draws its category tiles once it opens.)
            if (request.tile === "seg-1:channels") {
                tile(channelTileId("seg-1", "channel-a"));
            }
        };
        document.addEventListener(OPEN_EVENT, listen);
        // (The page is still drawing when the link is pressed from another page.)
        openChannelCard("seg-1", "channel-b", "channel-a");
        vi.advanceTimersByTime(300);
        tile("seg-1:channels");
        vi.advanceTimersByTime(2000);
        document.removeEventListener(OPEN_EVENT, listen);

        expect(asked).toEqual([
            { tile: "seg-1:channels", box: "open" },
            { tile: "channel-tile-seg-1-channel-a", card: "channel-b" }
        ]);
    });

    it("opens Customer Engagement on its page, Foundation & Engagement (the Business System's first section)", () => {
        expect(primaryOf(3, 2)).toBe(1);
    });

});
