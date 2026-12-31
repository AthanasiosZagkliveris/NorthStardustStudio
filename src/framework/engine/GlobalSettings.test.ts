import { describe, expect, it } from "vitest";
import { asGlobalSettings, capitalisationLimitOf, channelFeePoints, createChannelFeeRow, createGlobalSettings, targetReserveMonthsOf, usefulLifeOf } from "./GlobalSettings";
import { CHANNEL_FEE_DATA, CHANNEL_FEE_PROVIDERS, FEE_COUNTRIES, K1_PROVIDERS, providerOffered } from "./channels/ChannelFeeData";
import { ownFeeChannelNames, resetChannelFees, shownChannelFees } from "./financial/CalculatedLines";
import { asBusinessEngagementValue } from "./businessFoundation/engagementReaders";
import { BUSINESS_CHANNEL_CATEGORIES } from "./businessFoundation/channelCategories";
import { browserCountryHint } from "./BrowserRegion.ts";
import { usefulLifeGuide, usefulLifePoints, usefulLifeSources } from "./UsefulLifeReferences.ts";

/** The marketplaces K1 added, Amazon KDP among them, in the fee data's order. */
const K1_NAMES = [...new Set(CHANNEL_FEE_DATA.map(row => row.provider).filter(name => (K1_PROVIDERS as readonly string[]).includes(name) || name === "Amazon KDP"))];

/* I1: Global Settings, the one store of the rates and limits the calculated lines read. */

describe("the starting values", () => {

    it("hold the cost model's examples and leave a country's or the user's own figure empty", () => {
        const settings = createGlobalSettings();
        expect(settings.channelFees.filter(row => row.country === "GB" && row.status === "checked").map(row => [row.channel, row.commission, row.fixedFee, row.chargeback])).toEqual([
            ["Stripe Terminal", "1.4", "0.10", "0.5"],
            ["Stripe", "1.5", "0.20", "0.5"],
            ["SumUp", "1.69", "0", "0.5"],
            ["Square", "1.75", "0", "0.5"],
            ["Zettle", "1.75", "0", "0.5"],
            ["Shopify Payments", "2", "0.25", "0.5"],
            ["PayPal", "2.9", "0.30", "1"],
            ["Etsy", "10.98", "0.35", "0"],
            ["Amazon Handmade", "12.24", "0", "0"],
            ["Amazon", "15", "0", "0"],
            // (Checked 2026-11-17, the owner's yes of 07:16: eBay's two UK rows, Not On The High Street, Folksy, Fiverr, Upwork, TikTok Shop.)
            ["eBay (private seller)", "0", "0", "0"],
            ["eBay", "12.9", "0.40", "0.35"],
            ["Not On The High Street", "25", "0", "0"],
            ["Folksy", "6", "0", "0"],
            ["Gumroad", "12.9", "0.61", "0"],
            ["Fiverr", "20", "0", "0"],
            ["Upwork", "15", "0", "0"],
            // (Checked 2026-12-22, the Offering cards plan: the booking sites and digital platforms that publish their share.)
            ["ClassBento", "20", "0", "0"],
            // (Checked 2026-12-31, the owner's "Of course you should fix it": a booking through the founder's own ClassBento link.)
            ["ClassBento Booking System", "3.9", "0.25", "0"],
            ["Airtasker", "20", "0", "0"],
            ["Bandcamp", "15", "0", "0"],
            ["Leanpub", "20", "0", "0"],
            ["Apple App Store", "15", "0", "0"],
            ["Google Play", "15", "0", "0"],
            ["TikTok Shop", "9", "0", "0"],
            // (Checked 2026-12-23, K1: the marketplaces added that publish their share in the UK.)
            ["Faire", "15", "0", "0"],
            ["Envato", "50", "0", "0"],
            ["Creative Market", "50", "0", "0"],
            ["Amazon KDP", "30", "0", "0"],
            ["Apple Books", "30", "0", "0"],
            ["Kobo", "30", "0", "0"],
            ["itch.io", "10", "0", "0"],
            ["Udemy", "63", "0", "0"],
            ["Tes", "40", "0", "0"],
            ["Eventbrite", "0", "0", "0"],
            ["Airbnb Services & Experiences", "20", "0", "0"],
            ["Preply", "33", "0", "0"],
            ["PeoplePerHour", "20", "0", "0"],
            ["Freelancer.com", "10", "0", "0"],
            ["TaskRabbit", "0", "0", "0"],
            ["Fresha", "20", "0", "0"],
            ["Rover", "15", "0", "0"],
            ["Pawshake", "19", "0", "0"]
        ]);
        expect(settings.channelFees).toHaveLength(CHANNEL_FEE_DATA.length);
        // (A row not checked yet holds no rate unless its note names a secondary source; a row not available holds none.)
        expect(settings.channelFees.filter(row => row.status === "not-available").every(row => row.commission === "" && row.fixedFee === "")).toBe(true);
        expect(settings.channelFees.filter(row => row.status === "not-checked" && row.commission !== "").every(row => row.note.includes("secondary source"))).toBe(true);
        expect(settings.targetReserveMonths).toBe("3");
        // (No life typed: each group takes its country's own, UsefulLifeReferences.ts.)
        expect(settings.usefulLife).toEqual({});
        expect(settings.capitalisationLimit).toBe("");
        // (No employer on-cost %: each country's employer costs are worked out from the pay, Questions 19 s4.28.)
        expect("onCostRate" in settings).toBe(false);
        // (No income tax rate: Page 4's Plan Settings own it.)
        expect("incomeTaxRate" in settings).toBe(false);
        expect(capitalisationLimitOf(settings)).toBeNull();
    });

    it("an Organisation that never saved any has them", () => {
        expect(asGlobalSettings(undefined)).toMatchObject({ targetReserveMonths: "3" });
        expect(asGlobalSettings(undefined).channelFees).toHaveLength(CHANNEL_FEE_DATA.length);
    });

});

describe("reading what was saved", () => {

    it("keeps exactly what was saved: a cleared figure stays cleared, a removed channel stays removed", () => {
        const settings = asGlobalSettings({ targetReserveMonths: "", channelFees: [], channelFeeDataVersion: 8, usefulLife: {} });
        expect(settings.targetReserveMonths).toBe("");
        expect(settings.channelFees).toEqual([]);
        expect(settings.usefulLife).toEqual({});
    });

    it("adds the app stores' rows once to a table of version 5, a removed row of another channel staying removed (2026-12-22)", () => {
        const settings = asGlobalSettings({ channelFees: [], channelFeeDataVersion: 5 });
        expect([...new Set(settings.channelFees.map(row => row.channel))]).toEqual(["ClassBento Booking System", "Apple App Store", "Google Play", ...K1_NAMES]);
        expect(settings.channelFees).toHaveLength(18 + 6 * K1_NAMES.length);
    });

    it("adds the new marketplaces' rows once to a table of version 6, one row for each country (K1, 2026-12-23)", () => {
        const settings = asGlobalSettings({ channelFees: [], channelFeeDataVersion: 6 });
        expect([...new Set(settings.channelFees.map(row => row.channel))]).toEqual(["ClassBento Booking System", ...K1_NAMES]);
        expect(settings.channelFees).toHaveLength(6 + 6 * K1_NAMES.length);
        expect(settings.channelFeeDataVersion).toBe(8);
    });

    it("adds ClassBento's booking system once to a table of version 7, so a booking through the founder's own link takes its own rate (owner, 2026-12-31)", () => {
        const settings = asGlobalSettings({ channelFees: [], channelFeeDataVersion: 7 });
        expect([...new Set(settings.channelFees.map(row => row.channel))]).toEqual(["ClassBento Booking System"]);
        expect(settings.channelFees.filter(row => row.status === "checked").map(row => [row.country, row.commission, row.fixedFee, row.currency])).toEqual([["GB", "3.9", "0.25", "GBP"], ["US", "3.9", "0.30", "USD"], ["AU", "3.9", "0.30", "AUD"]]);
    });

    it("cleans a figure to digits and one point", () => {
        const settings = asGlobalSettings({ affiliateRate: "2,5%", capitalisationLimit: "5.0.0", royaltyRate: 40, incomeTaxRate: "-9", insurancePerEmployee: "30" });
        expect([settings.affiliateRate, settings.capitalisationLimit, settings.royaltyRate]).toEqual(["25", "5.00", "40"]);
        expect("incomeTaxRate" in settings).toBe(false);
        // (No insurance per employee: the key-person or health card's own price is the one figure, owner 2026-12-14. An older save's figure is let go.)
        expect("insurancePerEmployee" in settings).toBe(false);
    });

    it("is idempotent", () => {
        const once = asGlobalSettings(createGlobalSettings());
        expect(asGlobalSettings(JSON.parse(JSON.stringify(once)))).toEqual(once);
    });

    it("keeps only the useful life of the known asset groups", () => {
        expect(asGlobalSettings({ usefulLife: { "devices-tools": "4", premises: "30" } }).usefulLife).toEqual({ "devices-tools": "4" });
    });

});

describe("the readers", () => {

    it("takes the country's low-value limit while no capitalisation limit is typed: US 2,500, CA 500, NZ 1,000, none in GB, IE or AU (P6, 2026-12-20)", () => {
        const empty = createGlobalSettings();
        expect(["US", "CA", "NZ", "GB", "IE", "AU"].map(country => capitalisationLimitOf(empty, country))).toEqual([2500, 500, 1000, null, null, null]);
        expect(capitalisationLimitOf({ ...empty, capitalisationLimit: "750" }, "US")).toBe(750);
    });

    it("give the useful life of a group, the capitalisation limit and the reserve", () => {
        const settings = { ...createGlobalSettings(), capitalisationLimit: "500", targetReserveMonths: "6" };
        // (Each country's own lives, owner 2026-12-28 "C - Go on": the IRS class lives in the US, the ATO's effective lives in Australia, the IRS lives as a guide elsewhere.)
        expect(usefulLifeOf(settings, "production-machinery", "US")).toBe(10);
        expect(usefulLifeOf(settings, "furniture-fittings", "AU")).toBe(15);
        expect(usefulLifeOf(settings, "company-vehicles", "AU")).toBe(8);
        expect(usefulLifeOf(settings, "company-vehicles", "GB")).toBe(4);
        expect(usefulLifeOf({ ...settings, usefulLife: { "furniture-fittings": "7" } }, "furniture-fittings", "AU")).toBe(7);
        expect(capitalisationLimitOf(settings)).toBe(500);
        expect(targetReserveMonthsOf(settings)).toBe(6);
        expect(targetReserveMonthsOf({ ...settings, targetReserveMonths: "" })).toBe(3);
    });

});

/* THE CHANNEL FEE DATA (owner, 2026-11-15 15:10 and 15:11): every listed provider in each of the six countries; the screen shows what the answers use. */
describe("the channel fee data", () => {

    it("gives a table saved at version 2 the rows checked on 2026-11-17, keeps a row the founder changed, and adds the new providers in the data's order", () => {
        const v2 = createGlobalSettings().channelFees.map(row => row.channel === "Square" || (row.channel === "eBay" && row.country !== "NZ") || row.channel === "Wolt" && row.country === "GB"
            ? { ...row, status: "not-checked" as const, commission: "", fixedFee: "", chargeback: "", note: "Not checked yet" }
            : row).filter(row => row.channel !== "PayPal Point of Sale" && row.channel !== "eBay (private seller)");
        // (The founder filled in Square's US rate by hand: it stays theirs.)
        const own = v2.map(row => row.channel === "Square" && row.country === "US" ? { ...row, commission: "2.7" } : row);
        const read = asGlobalSettings({ channelFees: [...own, { ...createChannelFeeRow("GB"), channel: "Vinted", commission: "5" }], channelFeeDataVersion: 2 }).channelFees;
        expect(read.find(row => row.channel === "Square" && row.country === "GB")).toMatchObject({ status: "checked", commission: "1.75" });
        expect(read.find(row => row.channel === "Square" && row.country === "US")).toMatchObject({ status: "not-checked", commission: "2.7" });
        expect(read.find(row => row.channel === "Wolt" && row.country === "GB")?.status).toBe("not-available");
        // (PayPal Point of Sale before PayPal, so a card named after it takes its own row.)
        const at = (channel: string) => read.findIndex(row => row.channel === channel && row.country === "US");
        expect(at("PayPal Point of Sale")).toBeGreaterThan(-1);
        expect(at("PayPal Point of Sale")).toBeLessThan(at("PayPal"));
        expect(read[read.length - 1].channel).toBe("Vinted");
    });

    it("gives a table saved at version 3 the marketplace rows checked again on 2026-12-14, and keeps a row the founder changed", () => {
        const v3 = createGlobalSettings().channelFees.map(row => {
            if (row.id === "fee-etsy-gb") return { ...row, commission: "10.5", fixedFee: "0.20", note: "old" };
            if (row.id === "fee-etsy-us") return { ...row, commission: "11" };
            if (row.id === "fee-ebay-ie") return { ...row, status: "not-checked" as const, commission: "", fixedFee: "", chargeback: "" };
            return row;
        });
        const read = asGlobalSettings({ channelFees: v3, channelFeeDataVersion: 3 }).channelFees;
        expect(read.find(row => row.id === "fee-etsy-gb")).toMatchObject({ commission: "10.98", fixedFee: "0.35", status: "checked" });
        expect(read.find(row => row.id === "fee-etsy-gb")?.note).toContain("0.48%");
        expect(read.find(row => row.id === "fee-etsy-us")?.commission).toBe("11");
        expect(read.find(row => row.id === "fee-ebay-ie")).toMatchObject({ commission: "11", status: "checked" });
        expect(read).toHaveLength(v3.length);
    });

    it("never offers a provider where it does not sell", () => {
        expect(providerOffered("Square", "NZ")).toBe(false);
        expect(providerOffered("Square", "GB")).toBe(true);
        expect(providerOffered("Folksy", "US")).toBe(false);
        expect(providerOffered("Folksy", undefined)).toBe(true);
    });

    it("holds a row for every listed provider and marketplace in each of the six countries", () => {
        const marketplaces = BUSINESS_CHANNEL_CATEGORIES.find(category => category.label === "Marketplace")!.channels.map(channel => channel.label);
        const listed = [...new Set([...CHANNEL_FEE_PROVIDERS, ...marketplaces])];
        const missing = listed.flatMap(provider => FEE_COUNTRIES.filter(country => !CHANNEL_FEE_DATA.some(row => row.country === country.code &&
            (row.provider === provider || provider.toLowerCase().includes(row.provider.toLowerCase())))).map(country => provider + " in " + country.code));
        expect(missing).toEqual([]);
        // (One row only for each provider in each country.)
        expect(new Set(CHANNEL_FEE_DATA.map(row => row.provider + "|" + row.country)).size).toBe(CHANNEL_FEE_DATA.length);
    });

    it("migrates a saved table: its rows become the UK's, and the rows it lacks are added once", () => {
        const saved = asGlobalSettings({ channelFees: [{ id: "fee-1", channel: "Stripe", commission: "1.5", fixedFee: "0.20", chargeback: "0.5", note: "" }, { id: "fee-2", channel: "Wolt, Amazon", commission: "25", fixedFee: "0", chargeback: "0", note: "" }] });
        expect(saved.channelFees[0]).toMatchObject({ id: "fee-1", country: "GB", currency: "GBP", status: "checked" });
        // (The old combined "Wolt, Amazon" row is gone: Wolt and Amazon have rows of their own.)
        expect(saved.channelFees.some(row => row.channel === "Wolt, Amazon")).toBe(false);
        expect(saved.channelFees.filter(row => row.country === "GB" && (row.channel === "Wolt" || row.channel === "Amazon"))).toHaveLength(2);
        expect(saved.channelFees.filter(row => row.channel === "Stripe" && row.country === "GB")).toHaveLength(1);
        expect(saved.channelFees.some(row => row.channel === "Stripe" && row.country === "NZ")).toBe(true);
        // (Saved again, a row the user removed stays removed.)
        const again = asGlobalSettings({ ...saved, channelFees: saved.channelFees.filter(row => !(row.channel === "PayPal" && row.country === "GB")) });
        expect(again.channelFees.some(row => row.channel === "PayPal" && row.country === "GB")).toBe(false);
    });

    it("shows only the country's rows that the answers name; a row made by hand that no channel names leaves (owner, 2026-11-15 16:37)", () => {
        const table = [...createGlobalSettings().channelFees, { ...createChannelFeeRow("GB"), channel: "Vinted" }];
        expect(shownChannelFees(table, "GB", ["Etsy", "Shopify Payments", "TikTok Shop"]).map(row => row.channel)).toEqual(["Shopify Payments", "Etsy", "TikTok Shop"]);
        expect(shownChannelFees(table, "GB", ["Vinted"]).map(row => row.channel)).toEqual(["Vinted"]);
        expect(shownChannelFees(table, "NZ", ["Amazon"]).map(row => [row.channel, row.status])).toEqual([["Amazon", "not-available"]]);
        expect(shownChannelFees(table, "US", [])).toEqual([]);
    });

});

/* THE USER'S OWN SUBCHANNELS AND THE RESET (owner, 2026-11-15 15:54). */
describe("a subchannel named by the user, and the reset of the Channel Fee Table", () => {

    it("lists each subchannel of a paying category named by the user, once; a listed one, a blank one or one not yet named is not", () => {
        const engagement = asBusinessEngagementValue({
            segments: [
                { segmentId: "a", channels: [
                    { id: "1", category: "Marketplace", name: "Vinted", offerings: ["*"], stages: [] },
                    { id: "2", category: "Marketplace", name: "Etsy", offerings: ["*"], stages: [] },
                    { id: "3", category: "Direct Payment", name: "Other", offerings: ["*"], stages: [] },
                    { id: "4", category: "Social Media", name: "Bluesky", offerings: ["*"], stages: [] }
                ] },
                { segmentId: "b", channels: [{ id: "5", category: "Marketplace", name: "vinted", offerings: ["*"], stages: [] }] }
            ]
        });
        expect(ownFeeChannelNames(engagement)).toEqual(["Vinted"]);
    });

    it("the reset gives back the country's rows from the app's data and keeps the rows the user made and other countries' rows", () => {
        const data = createGlobalSettings().channelFees;
        const own = { ...createChannelFeeRow("GB"), channel: "Vinted", commission: "25" };
        const edited = data.map(row => row.channel === "Stripe" && row.country === "GB" ? { ...row, commission: "9" } : row)
            .filter(row => !(row.channel === "PayPal" && row.country === "GB"))
            .map(row => row.channel === "Stripe" && row.country === "US" ? { ...row, commission: "7" } : row);
        const reset = resetChannelFees([...edited, own], "GB", data);
        expect(reset.find(row => row.channel === "Stripe" && row.country === "GB")?.commission).toBe("1.5");
        expect(reset.some(row => row.channel === "PayPal" && row.country === "GB")).toBe(true);
        expect(reset.find(row => row.channel === "Stripe" && row.country === "US")?.commission).toBe("7");
        expect(reset.find(row => row.channel === "Vinted")?.commission).toBe("25");
        expect(reset).toHaveLength(data.length + 1);
    });

});

const SIX = ["GB", "IE", "US", "CA", "AU", "NZ"];

describe("the country a browser suggests", () => {

    it("is the region of the language", () => {
        expect(browserCountryHint(["en-GB"], "", SIX)).toBe("GB");
        expect(browserCountryHint(["fr-CA", "en-US"], "", SIX)).toBe("CA");
        expect(browserCountryHint(["en_AU"], "", SIX)).toBe("AU");
    });

    it("falls back to the time zone where the language names no region of the six", () => {
        expect(browserCountryHint(["en"], "Europe/Dublin", SIX)).toBe("IE");
        expect(browserCountryHint(["de-DE"], "Pacific/Auckland", SIX)).toBe("NZ");
        expect(browserCountryHint([], "America/Chicago", SIX)).toBe("US");
    });

    it("suggests nothing for any other country", () => {
        expect(browserCountryHint(["de-DE"], "Europe/Berlin", SIX)).toBe("");
        expect(browserCountryHint([], "", SIX)).toBe("");
    });

});

describe("an app fee's note in an \"i\" beside its name (owner, 2026-12-28 10:58 UTC+2: \"Place the notes in i next to the related part\")", () => {

    it("lists what a Cardiff potter's Etsy rate covers one point each, then the page and the day it was checked", () => {
        const points = channelFeePoints("fee-etsy-gb", "");
        expect(points[0]).toBe("Transaction fee 6.5%.");
        expect(points).toContain("Payment processing 4% + 20p.");
        expect(points[points.length - 1]).toEqual({ title: "Source", text: "etsy.com/legal/fees, Etsy Payments Policy, help 1500011073202, checked 14/12/2026", group: "references" });
        // (One thing a point: no point joins two with a semicolon, and none runs past a short line.)
        for (const row of CHANNEL_FEE_DATA) {
            for (const point of row.points) {
                expect(point, row.provider + " " + row.country).not.toMatch(/;|\u2014/);
            }
        }
    });

    it("shows a row the founder made, a Leeds bakery's own courier, as its typed note", () => {
        expect(channelFeePoints("fee-own-courier-gb", "Paid by the week")).toEqual(["Paid by the week"]);
        expect(channelFeePoints("fee-own-courier-gb", "")).toEqual([]);
    });

    it("gives a saved app row today's note on every load, so its Reset compares only the rates", () => {
        const fresh = createGlobalSettings();
        const saved = asGlobalSettings({ ...fresh, channelFees: fresh.channelFees.map(row => row.id === "fee-square-gb" ? { ...row, note: "In person, no fixed fee, checked 17/11/2026 (squareup.com/gb/en/pricing)" } : row) });
        expect(saved.channelFees.find(row => row.id === "fee-square-gb")?.note).toBe("In person. No fixed fee. Checked 17/11/2026 on squareup.com/gb/en/pricing.");
    });

});

describe("each country's own asset lives (owner, 2026-12-28 11:24 UTC+2, \"C - Go on\")", () => {

    it("gives a Brisbane bakery's oven the ATO's life, and a Dublin printer's van the IRS lives as a guide, said in the \"i\"", () => {
        expect(usefulLifePoints("production-machinery", "AU")).toContainEqual({ title: "Large Commercial Cooking Appliances", text: "10 years" });
        expect(usefulLifeSources("AU")[0].url).toContain("legislation.gov.au");
        expect(usefulLifeGuide("AU")).toEqual([]);
        expect(usefulLifeGuide("US")).toEqual([]);
        expect(usefulLifePoints("delivery-vehicles", "IE")).toContainEqual({ title: "Light Trucks & Vans", text: "4 years" });
        expect(usefulLifeGuide("IE")[0]).toContain("as a guide");
        expect(usefulLifeSources("IE")[0].url).toContain("irs.gov");
    });

    it("takes a table saved with the old Texas lives as untyped, once, and keeps a life typed after that", () => {
        const old = asGlobalSettings({ usefulLife: { "furniture-fittings": "10", "production-machinery": "15", "devices-tools": "4" } });
        expect(old.usefulLife).toEqual({ "devices-tools": "4" });
        expect(old.usefulLifeVersion).toBe(2);
        expect(asGlobalSettings({ usefulLife: { "production-machinery": "15" }, usefulLifeVersion: 2 }).usefulLife).toEqual({ "production-machinery": "15" });
    });

});
