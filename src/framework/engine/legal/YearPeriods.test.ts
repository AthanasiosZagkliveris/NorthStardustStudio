import { describe, expect, test } from "vitest";
import { YEAR_PERIODS, yearPeriods, yearPeriodsDue } from "./YearPeriods.ts";
import { hostOf, isAcceptedHost } from "../Sources.ts";

// The year's periods register (Questions 18 s3, B1; Research 25).
describe("the year's periods register", () => {
    test("works each period's 2027 and 2028 dates out from its rule", () => {
        const gb = yearPeriods("GB", 2027, ["gift", "sale", "festival", "deadline", "budget"]);
        const on = (id: string) => gb.find(period => period.id === id)?.start;
        expect(on("black-friday")).toBe("2027-11-26");
        expect(on("easter")).toBe("2027-03-28");
        expect(on("filing-gb")).toBe("2027-01-31");
        expect(yearPeriods("US", 2028, ["sale"])[0].start).toBe("2028-11-24");
        expect(yearPeriods("NZ", 2027, ["school"])[0]).toMatchObject({ start: "2027-01-28", end: "2027-12-17" });
    });
    test("names a festival for each religion the census counts as its own group, with its share, and none where the census asks no question", () => {
        expect(yearPeriods("GB", 2027, ["festival"]).map(period => period.name)).toEqual(["Eid al-Fitr", "Easter", "Vaisakhi", "Eid al-Adha", "Vesak", "Diwali", "Hanukkah"]);
        expect(yearPeriods("US", 2027, ["festival"])).toEqual([]);
        expect(yearPeriods("CA", 2027, ["festival"]).find(period => period.id === "vaisakhi")?.share).toEqual({ group: "Sikh", percent: 2.1 });
    });
    test("leaves out a year its source has not set, and lists every period once its review day comes", () => {
        expect(yearPeriods("GB", 2028, ["festival"]).map(period => period.id)).toEqual(["easter"]);
        expect(yearPeriodsDue("2027-01-02")).toEqual([]);
        expect(yearPeriodsDue("2027-12-02").length).toBe(YEAR_PERIODS.length);
        for (const rule of YEAR_PERIODS) {
            expect(rule.countries.length, rule.id).toBeGreaterThan(0);
        }
    });
    test("cites an accepted source for every period in every country (Research 1 s2.1)", () => {
        for (const country of ["GB", "IE", "US", "CA", "AU", "NZ"]) {
            for (const period of yearPeriods(country, 2027, ["gift", "sale", "school", "deadline", "budget", "festival"])) {
                expect(isAcceptedHost(hostOf(period.source.url)), period.id + " " + country + " " + period.source.url).toBe(true);
            }
        }
    });
});
