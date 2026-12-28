import { SOURCES, type Source } from "./Sources.ts";

/**
 * WHAT A USEFUL LIFE IS, AND WHERE EACH COUNTRY'S DEFAULTS COME FROM (Global Settings > Assets > Useful life).
 *
 * The useful life of an asset is the number of years it is expected to serve the business before it is worn out, outdated or replaced. The cost is spread over
 * those years (straight line) instead of being counted all in the year it is bought.
 *
 * EACH COUNTRY'S OWN LIVES (owner, 2026-12-28 11:24 UTC+2, "C - Go on": "use asset lives for each country"; the coordinator's pick of 11:39 UTC+2 for the
 * countries with none): a government's own table of useful lives where it publishes one, read on its own page:
 *   - Australia: the ATO's effective lives (the Income Tax (Effective Life of Depreciating Assets) Determination 2025, Tables A and B).
 *   - the United States: the IRS class lives (Publication 946, Table B-1, the "Class Life" column, the IRS's measure of an asset's useful life).
 * The UK, Ireland and Canada publish no useful lives for a business's assets (their tax reliefs are capital allowances, wear and tear and capital cost
 * allowance rates, which measure tax relief, not wear), so they take the IRS class lives as a guide, and their "i" says so. New Zealand's IRD table is not
 * read yet (its page is not reachable from here), so it takes the same guide until it is (Records 2).
 * Only what the table lists is shown. A group's default is the figure its main items share, or the middle of them. It is edited in the Settings and on a card.
 * Before 2026-12-28 every country took one Texas state schedule (Texas DFPS, Asset Management Handbook, Appendix B).
 */

export const USEFUL_LIFE_MEANING: readonly { title: string; text: string }[] = [
    { title: "What it is", text: "The years an asset serves the business before it is worn out, outdated or replaced." },
    { title: "What it does", text: "The cost (CapEx) is spread over those years, a share in each year of use." }
];

/** One item of an asset group and its useful life in years, as the table gives it. */
interface UsefulLifeItem {
    item: string;
    years: string;
}

/** A country's table: its source, each group's default and items, and why it is a guide where it is one. */
interface UsefulLifeSchedule {
    source: Source;
    groups: Readonly<Record<string, { years: string; items: readonly UsefulLifeItem[] }>>;
}

/** The IRS class lives (Publication 946, Table B-1, checked 2026-12-28): class 00.11, 00.12, 00.13, 00.22, 00.23, 00.241, 00.242, 00.27, 20.4, 24.4 and 57.0. */
const IRS: UsefulLifeSchedule = {
    source: SOURCES.irsClassLives,
    groups: {
        "furniture-fittings": { years: "10", items: [
            { item: "Desks, Chairs & Tables", years: "10" },
            { item: "Files & Cabinets", years: "10" },
            { item: "Safes", years: "10" }
        ] },
        "devices-tools": { years: "6", items: [
            { item: "Computers & Their Equipment", years: "6" },
            { item: "Copiers & Calculators", years: "6" },
            { item: "Shop & Service Equipment", years: "9" }
        ] },
        "company-vehicles": { years: "4", items: [
            { item: "Cars", years: "3" },
            { item: "Light Trucks & Vans", years: "4" },
            { item: "Buses", years: "9" }
        ] },
        "fixtures-displays": { years: "9", items: [
            { item: "Shop Fixtures, Displays & Scales", years: "9" }
        ] },
        "production-machinery": { years: "10", items: [
            { item: "Shop & Service Equipment", years: "9" },
            { item: "Wood & Furniture Making", years: "10" },
            { item: "Food & Drink Making", years: "12" }
        ] },
        "delivery-vehicles": { years: "6", items: [
            { item: "Light Trucks & Vans", years: "4" },
            { item: "Heavy Trucks", years: "6" },
            { item: "Trailers", years: "6" }
        ] }
    }
};

/** The ATO's effective lives (Determination 2025, Table B, and Table A's Retail Trade and Accommodation & Food Services where noted, checked 2026-12-28). */
const ATO: UsefulLifeSchedule = {
    source: SOURCES.atoEffectiveLives,
    groups: {
        "furniture-fittings": { years: "15", items: [
            { item: "Desks", years: "20" },
            { item: "Chairs", years: "10" },
            { item: "Tables", years: "10" },
            { item: "Timber Cabinets & Credenzas", years: "15" },
            { item: "Metal Cabinets & Credenzas", years: "20" }
        ] },
        "devices-tools": { years: "4", items: [
            { item: "Desktop Computers", years: "4" },
            { item: "Laptops & Tablets", years: "2" },
            { item: "Monitors", years: "4" },
            { item: "Servers", years: "4" },
            { item: "Network Equipment", years: "5" },
            { item: "Till Equipment & Printers", years: "6" },
            { item: "Electric Power Tools", years: "5" },
            { item: "Battery Power Tools", years: "3" },
            { item: "Hand Tools", years: "10" }
        ] },
        "company-vehicles": { years: "8", items: [
            { item: "Cars", years: "8" },
            { item: "Motorcycles", years: "7" },
            { item: "Light Commercial Vehicles", years: "12" },
            { item: "Minibuses", years: "12" }
        ] },
        "fixtures-displays": { years: "10", items: [
            { item: "Display Shelving & Racking", years: "10" },
            { item: "Weighing Machines & Scales", years: "10" },
            { item: "Platform Scales", years: "15" }
        ] },
        "production-machinery": { years: "10", items: [
            { item: "Conveyors", years: "15" },
            { item: "Forklifts", years: "11" },
            { item: "Pallet Jacks & Trucks", years: "10" },
            { item: "Large Commercial Cooking Appliances", years: "10" },
            { item: "3D Printers", years: "3" }
        ] },
        "delivery-vehicles": { years: "12", items: [
            { item: "Light Commercial Vehicles", years: "12" },
            { item: "Trucks over 3.5 Tonnes", years: "15" },
            { item: "Trailers over 4.5 Tonnes", years: "15" },
            { item: "Aluminium or Galvanised Light Trailers", years: "10" },
            { item: "Mild Steel Light Trailers", years: "5" }
        ] }
    }
};

/** Each country's table: its own where its government publishes one, otherwise the IRS class lives as a guide. */
const SCHEDULES: Readonly<Record<string, UsefulLifeSchedule>> = { AU: ATO, US: IRS };

/** Why a country takes the IRS class lives as a guide: no useful lives published, or its own table not read yet. */
const GUIDE_REASON: Readonly<Record<string, string>> = {
    GB: "The UK government publishes no useful lives for a business's assets. These are the US federal (IRS) class lives, as a guide.",
    IE: "The Irish government publishes no useful lives for a business's assets. These are the US federal (IRS) class lives, as a guide.",
    CA: "The Canadian government publishes no useful lives for a business's assets. These are the US federal (IRS) class lives, as a guide.",
    NZ: "These are the US federal (IRS) class lives, as a guide, until Inland Revenue's own table is added."
};

const scheduleOf = (country: string): UsefulLifeSchedule => SCHEDULES[country.trim().toUpperCase()] ?? IRS;

/** The sources of a country's useful lives, for the "i". */
export function usefulLifeSources(country: string): readonly Source[] {
    return [scheduleOf(country).source];
}

/** Where a country's lives are a guide: the sentence that says so, first in the "i". Empty where they are its government's own. */
export function usefulLifeGuide(country: string): string[] {
    const code = country.trim().toUpperCase();
    return SCHEDULES[code] ? [] : [GUIDE_REASON[code] ?? GUIDE_REASON.GB];
}

/** The default useful life of each group, in years, for a country. */
export function defaultUsefulLife(country: string): Record<string, string> {
    return Object.fromEntries(Object.entries(scheduleOf(country).groups).map(([group, entry]) => [group, entry.years]));
}

/** The note of one group: each item with its years, in the country's table. */
export function usefulLifePoints(groupId: string, country: string): { title: string; text: string }[] {
    return (scheduleOf(country).groups[groupId]?.items ?? []).map(entry => ({ title: entry.item, text: entry.years + " years" }));
}
