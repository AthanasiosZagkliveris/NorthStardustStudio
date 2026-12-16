/**
 * THE COUNTRY A BROWSER SUGGESTS (owner, 2026-11-01): the region of the browser's language ("en-GB" gives GB) or, where the language names none, the time zone ("Europe/London" gives GB). Only the six
 * countries of the first version are suggested; anything else gives "". It is shown as a soft hint in the empty Country picker and never chosen for the user.
 */
/**
 * THE PLACE A TIME ZONE TELLS (the merged time plan, holidays 3; owner, 2026-12-16 10:40 UTC+2, "Your calendar would define the location from the user's
 * location"): the country, and the states, provinces or nations that keep that zone, most people first (IANA time zone database, zone1970.tab). One
 * subdivision is the place; more than one, the zone alone can't tell which.
 */
const ZONE_PLACES: Record<string, readonly [string, ...string[]]> = {
    "Europe/London": ["GB", "ENG", "SCT", "NIR"], "Europe/Belfast": ["GB", "NIR"],
    "Europe/Dublin": ["IE"],
    "America/New_York": ["US"], "America/Detroit": ["US"], "America/Indiana/Indianapolis": ["US"], "America/Kentucky/Louisville": ["US"], "America/Chicago": ["US"],
    "America/Denver": ["US"], "America/Boise": ["US"], "America/Phoenix": ["US"], "America/Los_Angeles": ["US"], "America/Anchorage": ["US"], "America/Juneau": ["US"],
    "Pacific/Honolulu": ["US"],
    "America/Toronto": ["CA", "ON", "QC"], "America/Montreal": ["CA", "QC"], "America/Vancouver": ["CA", "BC"], "America/Edmonton": ["CA", "AB", "NT"],
    "America/Yellowknife": ["CA", "NT"], "America/Regina": ["CA", "SK"], "America/Winnipeg": ["CA", "MB"], "America/Halifax": ["CA", "NS", "PE"],
    "America/Moncton": ["CA", "NB"], "America/St_Johns": ["CA", "NL"], "America/Goose_Bay": ["CA", "NL"], "America/Whitehorse": ["CA", "YT"],
    "America/Iqaluit": ["CA", "NU"], "America/Rankin_Inlet": ["CA", "NU"],
    "Pacific/Auckland": ["NZ"], "Pacific/Chatham": ["NZ", "CIT"],
    "Australia/Sydney": ["AU", "NSW", "ACT"], "Australia/Canberra": ["AU", "ACT"], "Australia/Broken_Hill": ["AU", "NSW"], "Australia/Lord_Howe": ["AU", "NSW"],
    "Australia/Melbourne": ["AU", "VIC"], "Australia/Brisbane": ["AU", "QLD"], "Australia/Lindeman": ["AU", "QLD"], "Australia/Perth": ["AU", "WA"],
    "Australia/Eucla": ["AU", "WA"], "Australia/Adelaide": ["AU", "SA"], "Australia/Hobart": ["AU", "TAS"], "Australia/Darwin": ["AU", "NT"]
};

/** The place a time zone tells: its country and the subdivisions that keep it (none for Ireland, the US and New Zealand's main islands); null for any other zone. */
export function zonePlace(timeZone: string): { country: string; subdivisions: readonly string[] } | null {
    const place = ZONE_PLACES[timeZone];
    return place ? { country: place[0], subdivisions: place.slice(1) } : null;
}

/** This device's time zone ("" where the browser reports none). */
export function deviceTimeZone(): string {
    try {
        return Intl.DateTimeFormat().resolvedOptions().timeZone ?? "";
    } catch {
        return "";
    }
}

export function browserCountryHint(languages: readonly string[], timeZone: string, offered: readonly string[]): string {

    for (const language of languages) {
        const region = /^[a-z]{2,3}[-_]([A-Za-z]{2})\b/.exec(language)?.[1]?.toUpperCase();
        if (region && offered.includes(region)) {
            return region;
        }
    }

    const zone = ZONE_PLACES[timeZone]?.[0];

    return zone && offered.includes(zone) ? zone : "";

}

/** The hint of this browser (the language list and the time zone it reports); "" where there is none. */
export function currentBrowserCountryHint(offered: readonly string[]): string {

    if (typeof navigator === "undefined") {
        return "";
    }

    return browserCountryHint(navigator.languages?.length ? navigator.languages : [navigator.language ?? ""], deviceTimeZone(), offered);

}
