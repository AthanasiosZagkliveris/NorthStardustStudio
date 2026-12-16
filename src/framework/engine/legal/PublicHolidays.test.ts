import { describe, expect, it } from "vitest";

import { HOLIDAY_LISTS, deviceHolidayPlace, easterSunday, holidayListsDue, holidayPlaceOf, holidayWeekdays, publicHolidaysBetween } from "./PublicHolidays";
import { publicHolidayCardDates } from "../cards/CalendarCardDates";
import { zonePlace } from "../BrowserRegion";

/* THE PUBLIC HOLIDAYS REGISTER (the merged time plan, holidays 1; Questions 19 s4.14): each list's rules give the dates its official page lists, read
   2026-12-16. A failing row here means a rule or a page changed: read the source again (the list's `source`). */

const dates = (ids: string[], year: number) => publicHolidaysBetween(ids, year + "-01-01", year + "-12-31").map(holiday => holiday.date.slice(5));

describe("the public holidays register", () => {

    it("works Easter out for any year", () => {
        expect(easterSunday(2026)).toBe("2026-04-05");
        expect(easterSunday(2027)).toBe("2027-03-28");
        expect(easterSunday(2028)).toBe("2028-04-16");
    });

    it("gives GOV.UK's bank holidays for 2027, the weekend days moved to the next weekdays", () => {
        expect(dates(["GB-ENG"], 2027)).toEqual(["01-01", "03-26", "03-29", "05-03", "05-31", "08-30", "12-27", "12-28"]);
        expect(dates(["GB-SCT"], 2027)).toEqual(["01-01", "01-04", "03-26", "05-03", "05-31", "08-02", "11-30", "12-27", "12-28"]);
        expect(dates(["GB-NIR"], 2027)).toEqual(["01-01", "03-17", "03-26", "03-29", "05-03", "05-31", "07-12", "08-30", "12-27", "12-28"]);
        // (2026: Boxing Day on a Saturday, the Monday after; the Boyne on a Sunday, the Monday after.)
        expect(dates(["GB-ENG"], 2026).slice(-2)).toEqual(["12-25", "12-28"]);
        expect(dates(["GB-NIR"], 2026)).toContain("07-13");
    });

    it("gives Ireland's ten public holidays, St Brigid's Day on the first Monday in February", () => {
        expect(dates(["IE"], 2027)).toEqual(["01-01", "02-01", "03-17", "03-29", "05-03", "06-07", "08-02", "10-25", "12-25", "12-26"]);
    });

    it("gives the 11 US federal holidays, a Saturday's on the Friday before (1 January 2028 on 31 December 2027)", () => {
        expect(dates(["US"], 2027)).toEqual(["01-01", "01-18", "02-15", "05-31", "06-18", "07-05", "09-06", "10-11", "11-11", "11-25", "12-24", "12-31"]);
        // (1 January 2028 is a Saturday: observed on Friday 31 December 2027.)
        expect(publicHolidaysBetween(["US"], "2027-12-31", "2027-12-31").map(holiday => holiday.name)).toEqual(["New Year's Day"]);
    });

    it("gives the provinces' own lists, as their governments list them", () => {
        expect(dates(["CA-BC"], 2027)).toEqual(["01-01", "02-15", "03-26", "05-24", "07-01", "08-02", "09-06", "09-30", "10-11", "11-11", "12-25"]);
        expect(dates(["CA-SK"], 2026)).toEqual(["01-01", "02-16", "04-03", "05-18", "07-01", "08-03", "09-07", "10-12", "11-11", "12-25"]);
        expect(dates(["CA-ON"], 2027)).toHaveLength(9);
        expect(HOLIDAY_LISTS.filter(list => list.country === "CA")).toHaveLength(14);
    });

    it("gives each Australian state's list as Fair Work does, the extra Monday where the state adds one", () => {
        expect(dates(["AU-QLD"], 2027)).toEqual(["01-01", "01-26", "03-26", "03-27", "03-28", "03-29", "04-26", "05-03", "10-04", "12-25", "12-26", "12-27", "12-28"]);
        expect(dates(["AU-ACT"], 2027)).toEqual(["01-01", "01-26", "03-08", "03-26", "03-27", "03-28", "03-29", "04-25", "04-26", "05-31", "06-14", "10-04", "12-25", "12-26", "12-27", "12-28"]);
        expect(dates(["AU-TAS"], 2027)).toEqual(["01-01", "01-26", "03-08", "03-26", "03-29", "04-25", "06-14", "12-25", "12-27", "12-28"]);
        expect(dates(["AU-WA"], 2026)).toContain("04-27");
        expect(dates(["AU-VIC"], 2026)).toEqual(expect.arrayContaining(["09-25", "11-03"]));
        expect(dates(["AU-WA"], 2027)).toContain("09-27");
    });

    it("adds Queensland's show holidays: Brisbane's by its rule, the other areas by the year's dates", () => {
        expect(dates(["AU-QLD-BNE"], 2026)).toEqual(["08-12"]);
        expect(dates(["AU-QLD-BNE"], 2027)).toEqual(["08-11"]);
        expect(dates(["AU-QLD-GCT"], 2027)).toEqual(["08-27"]);
    });

    it("gives New Zealand's holidays, Mondayised, Matariki from its Act, and each region's anniversary day", () => {
        expect(dates(["NZ"], 2027)).toEqual(["01-01", "01-04", "02-08", "03-26", "03-29", "04-26", "06-07", "06-25", "10-25", "12-27", "12-28"]);
        expect(dates(["NZ-AUK"], 2027)).toEqual(["02-01"]);
        expect(dates(["NZ-WGN"], 2026)).toEqual(["01-19"]);
        expect(dates(["NZ-CAN"], 2026)).toEqual(["11-13"]);
        expect(dates(["NZ-HKB"], 2027)).toEqual(["10-22"]);
        expect(dates(["NZ-MBH"], 2026)).toEqual(["11-02"]);
        expect(dates(["NZ-STC"], 2027)).toEqual(["09-27"]);
        expect(dates(["NZ-STL"], 2026)).toEqual(["04-07"]);
        expect(dates(["NZ-WTL"], 2027)).toEqual(["11-29"]);
    });

    it("counts each weekday holiday once, and never a weekend day", () => {
        // (QLD 2027: 13 days listed, 4 on a weekend; Brisbane's show day added once.)
        expect(holidayWeekdays(["AU-QLD", "AU-QLD-BNE"], "2027-01-01", "2027-12-31")).toHaveLength(10);
        expect(holidayWeekdays(["GB-ENG", "GB-ENG"], "2027-01-01", "2027-12-31")).toHaveLength(8);
    });

    it("cites an official page for every list and lists none as due before its review day", () => {
        expect(HOLIDAY_LISTS).toHaveLength(52);
        for (const list of HOLIDAY_LISTS) {
            expect(list.source.url).toMatch(/^https:\/\//);
            expect(list.holidays.length).toBeGreaterThan(0);
        }
        expect(holidayListsDue("2026-12-16")).toEqual([]);
        expect(holidayListsDue("2027-12-02").length).toBe(HOLIDAY_LISTS.length);
    });
});

describe("whose holidays, read from the Legal Entity", () => {

    it("reads GB's nation from the postcode's area, and needs one", () => {
        expect(holidayPlaceOf("GB", "", "Unit 4, Hackney Wick Maker Yard, 92 Wallis Road\nLondon\nE9 5LN")).toEqual({ lists: ["GB-ENG"], label: "England & Wales" });
        expect(holidayPlaceOf("GB", "", "1 High St\nEdinburgh\nEH1 1AA")?.lists).toEqual(["GB-SCT"]);
        expect(holidayPlaceOf("GB", "", "Belfast BT1 5GS")?.lists).toEqual(["GB-NIR"]);
        expect(holidayPlaceOf("GB", "", "Berwick-upon-Tweed TD15 1BN")?.lists).toEqual(["GB-ENG"]);
        expect(holidayPlaceOf("GB", "", "London")).toBeNull();
    });

    it("takes the US federal list and the Canadian province already asked", () => {
        expect(holidayPlaceOf("US", "NY", "")?.label).toBe("United States (federal)");
        expect(holidayPlaceOf("CA", "ON", "")?.lists).toEqual(["CA-ON"]);
        expect(holidayPlaceOf("CA", "", "")?.lists).toEqual(["CA"]);
    });

    it("reads Australia's state, with Queensland's show area, and New Zealand's region from the postcode", () => {
        expect(holidayPlaceOf("AU", "", "12 Eagle St\nBrisbane QLD 4000")?.lists).toEqual(["AU-QLD", "AU-QLD-BNE"]);
        expect(holidayPlaceOf("AU", "", "Canberra ACT 2601")?.lists).toEqual(["AU-ACT"]);
        expect(holidayPlaceOf("AU", "", "Darwin NT 0800")?.lists).toEqual(["AU-NT"]);
        expect(holidayPlaceOf("NZ", "", "Wellington 6011")).toEqual({ lists: ["NZ", "NZ-WGN"], label: "New Zealand, Wellington" });
        expect(holidayPlaceOf("NZ", "", "Christchurch 8011")?.lists).toEqual(["NZ", "NZ-CAN"]);
        expect(holidayPlaceOf("NZ", "", "Timaru 7910")?.lists).toEqual(["NZ", "NZ-STC"]);
    });
});

describe("whose holidays on the user's own Calendar, read from the device's time zone", () => {

    it("takes the one place a zone is kept in", () => {
        expect(deviceHolidayPlace(zonePlace("America/Vancouver"))?.lists).toEqual(["CA-BC"]);
        expect(deviceHolidayPlace(zonePlace("Australia/Perth"))?.lists).toEqual(["AU-WA"]);
        expect(deviceHolidayPlace(zonePlace("Europe/Dublin"))?.lists).toEqual(["IE"]);
        expect(deviceHolidayPlace(zonePlace("America/Chicago"))?.lists).toEqual(["US"]);
        expect(deviceHolidayPlace(zonePlace("Pacific/Chatham"))?.lists).toEqual(["NZ", "NZ-CIT"]);
    });

    it("where a zone is kept in more than one place, an organisation's place among them, else the national list", () => {
        const edinburgh = holidayPlaceOf("GB", "", "EH1 1AA");
        const brisbane = holidayPlaceOf("AU", "", "Brisbane QLD 4000");
        const wellington = holidayPlaceOf("NZ", "", "Wellington 6011");
        expect(deviceHolidayPlace(zonePlace("Europe/London"), [brisbane, edinburgh])?.lists).toEqual(["GB-SCT"]);
        expect(deviceHolidayPlace(zonePlace("Europe/London"))?.label).toBe("England & Wales");
        expect(deviceHolidayPlace(zonePlace("Australia/Brisbane"), [brisbane])?.lists).toEqual(["AU-QLD", "AU-QLD-BNE"]);
        expect(deviceHolidayPlace(zonePlace("Pacific/Auckland"), [wellington])?.lists).toEqual(["NZ", "NZ-WGN"]);
        expect(deviceHolidayPlace(zonePlace("Pacific/Auckland"))?.lists).toEqual(["NZ"]);
        expect(deviceHolidayPlace(zonePlace("America/Toronto"))?.lists).toEqual(["CA"]);
        expect(deviceHolidayPlace(zonePlace("America/Toronto"), [holidayPlaceOf("CA", "QC", "")])?.lists).toEqual(["CA-QC"]);
    });

    it("gives nothing outside the six countries", () => {
        expect(deviceHolidayPlace(zonePlace("Europe/Berlin"))).toBeNull();
    });

    it("lays each holiday on the Calendar from last year to three years on, the substitute days named", () => {
        const dates = publicHolidayCardDates(["GB-ENG"], "2026-12-16");
        expect(dates[0].date).toBe("2025-01-01");
        expect(dates[dates.length - 1].date).toBe("2029-12-26");
        expect(dates.find(entry => entry.date === "2027-12-28")).toMatchObject({ kind: "public-holiday", name: "Boxing Day", label: "Public holiday (substitute day)" });
    });
});
