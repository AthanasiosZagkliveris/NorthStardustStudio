import { afterEach, describe, expect, it } from "vitest";

import { installNoFocusZoom, isIos } from "./iosFocusZoom";

const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1";
const IPAD_AS_MAC = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15";
const ANDROID = "Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36";
const START = "width=device-width, initial-scale=1.0, viewport-fit=cover";

function viewport(): HTMLMetaElement {
    const meta = document.createElement("meta");
    meta.name = "viewport";
    meta.content = START;
    document.head.append(meta);
    return meta;
}

afterEach(() => {
    document.head.querySelectorAll("meta[name=viewport]").forEach(meta => meta.remove());
});

describe("no zoom when a cell is tapped on iOS", () => {
    it("knows an iPhone, and an iPad that says it is a Mac, from a Mac and an Android phone", () => {
        expect(isIos(IPHONE, 5)).toBe(true);
        expect(isIos(IPAD_AS_MAC, 5)).toBe(true);
        expect(isIos(IPAD_AS_MAC, 0)).toBe(false);
        expect(isIos(ANDROID, 5)).toBe(false);
    });

    it("adds maximum-scale=1 on iOS only, once, and leaves Android's pinch alone", () => {
        const meta = viewport();
        installNoFocusZoom(document, { userAgent: ANDROID, maxTouchPoints: 5 });
        expect(meta.content).toBe(START);
        installNoFocusZoom(document, { userAgent: IPHONE, maxTouchPoints: 5 });
        installNoFocusZoom(document, { userAgent: IPHONE, maxTouchPoints: 5 });
        expect(meta.content).toBe(START + ", maximum-scale=1");
    });
});
