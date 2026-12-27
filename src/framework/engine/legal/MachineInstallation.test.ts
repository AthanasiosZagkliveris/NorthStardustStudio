import { describe, expect, it } from "vitest";
import { connectionsFromCodes, installationHelp } from "./MachineInstallation.ts";
import { isAcceptedUrl } from "../Sources.ts";

describe("what a machine needs before its first run, by the activity code and the country", () => {

    it("reads each country's own scheme for the same work", () => {
        expect(connectionsFromCodes("GB", ["31090"])).toEqual(["extraction"]);
        expect(connectionsFromCodes("US", ["337122"])).toEqual(["extraction"]);
        expect(connectionsFromCodes("AU", ["2511"])).toEqual(["extraction"]);
        expect(connectionsFromCodes("NZ", ["C251170"])).toEqual(["extraction"]);
        expect(connectionsFromCodes("IE", ["45.20"])).toEqual(["pressure", "drains", "lifting"]);
        expect(connectionsFromCodes("CA", ["811111"])).toEqual(["pressure", "drains", "lifting"]);
        expect(connectionsFromCodes("NZ", ["S953925"])).toEqual(["water", "drains"]);
    });

    it("names no connection for work whose machines plug in", () => {
        expect(connectionsFromCodes("GB", ["13200"])).toEqual([]);
        expect(connectionsFromCodes("GB", ["62020"])).toEqual([]);
        expect(connectionsFromCodes("NZ", ["C131230"])).toEqual([]);
    });

    it("gives every country a point for each connection, the check before first use, and an accepted page for each", () => {
        for (const [country, code] of [["GB", "45200"], ["IE", "45.20"], ["US", "811111"], ["CA", "811111"], ["AU", "941"], ["NZ", "S941910"]]) {
            const help = installationHelp(country, [code]);
            expect(help.lead, country).toContain(code);
            expect(help.points.map(point => point.title), country).toEqual(["Pressure", "Drains", "Lifting", "First use"]);
            for (const point of help.points) {
                expect(point.text, country + " " + point.title).not.toMatch(/[;\u2014]/);
                expect(point.text.length, country + " " + point.title).toBeLessThanOrEqual(100);
            }
            expect(help.sources.length, country).toBeGreaterThan(0);
            help.sources.forEach(({ source }) => expect(isAcceptedUrl(source.url), source.url).toBe(true));
        }
    });

    it("keeps the check before first use without a code that needs an installer, and says nothing for a country it has no rules for", () => {
        const weaving = installationHelp("GB", ["13200"]);
        expect(weaving.lead).toBe("Before the first run:");
        expect(weaving.points.map(point => point.title)).toEqual(["First use"]);
        expect(installationHelp("", ["31090"]).points).toEqual([]);
    });

});
