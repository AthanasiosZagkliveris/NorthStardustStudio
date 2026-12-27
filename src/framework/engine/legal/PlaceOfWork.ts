import { subdivisionOption } from "./LegalEntityJurisdictions.ts";

/*
    THE PLACE WHERE THE BUSINESS WORKS (the law by place proposal P1, owner's go 2026-12-27 07:19 UTC+2; Research 27 s4): the state, province, territory or nation
    whose own rules an employer, a seller and a premises keep, read from the address the founder already types in the Legal Entity, so no question is added. A
    company's filings keep its place of formation (the State or the Province or Territory asked); every rule for staff, sales tax and premises reads this.
    - The US state from the ZIP code: each three-digit ZIP prefix's state in the IRS's ZIP code data (Statistics of Income, tax year 2022), the state where most
      returns with that prefix were filed (one prefix, 834, crosses into Wyoming by a few hundred returns).
    - The Canadian province or territory from the postal code's first letter (Statistics Canada, after Canada Post). X serves both the Northwest Territories and
      Nunavut, so there the territory chosen is kept.
    - The Australian state or territory from Australia Post's postcode ranges; the UK nation from the postcode area (BT is Northern Ireland; Wales by its areas and districts).
    Where the address holds no code the place of formation stands (a code that no list holds, too); Ireland and New Zealand make their rules nationally.
*/

/** The IRS's ZIP code data, by three-digit prefix: [state, first prefix, last prefix]. Prefixes with no returns between two of one state's are that state's. */
const US_ZIP_PREFIXES: readonly [string, number, number][] = [
    ["MA", 10, 27], ["RI", 28, 29], ["NH", 30, 38], ["ME", 39, 49], ["VT", 50, 59], ["CT", 60, 69], ["NJ", 70, 89], ["NY", 100, 149], ["PA", 150, 196], ["DE", 197, 199], ["DC", 200, 200], ["VA", 201, 201], ["MD", 206, 219], ["VA", 220, 246], ["WV", 247, 268], ["NC", 270, 289], ["SC", 290, 299], ["GA", 300, 319], ["FL", 320, 349], ["AL", 350, 369], ["TN", 370, 385], ["MS", 386, 397], ["GA", 398, 398], ["KY", 400, 427], ["OH", 430, 458], ["IN", 460, 479], ["MI", 480, 499], ["IA", 500, 528], ["WI", 530, 549], ["MN", 550, 567], ["SD", 570, 577], ["ND", 580, 588], ["MT", 590, 599], ["IL", 600, 629], ["MO", 630, 658], ["KS", 660, 679], ["NE", 680, 693], ["LA", 700, 714], ["AR", 716, 729], ["OK", 730, 749], ["TX", 750, 799], ["CO", 800, 816], ["WY", 820, 831], ["ID", 832, 838], ["UT", 840, 847], ["AZ", 850, 865], ["NM", 870, 884], ["NV", 890, 898], ["CA", 900, 961], ["HI", 967, 968], ["OR", 970, 979], ["WA", 980, 994], ["AK", 995, 999]
];

/** A postal code's first letter and its province or territory (X: the Northwest Territories or Nunavut). */
const CA_LETTERS: Readonly<Record<string, string>> = {
    A: "NL", B: "NS", C: "PE", E: "NB", G: "QC", H: "QC", J: "QC", K: "ON", L: "ON", M: "ON", N: "ON", P: "ON", R: "MB", S: "SK", T: "AB", V: "BC", Y: "YT"
};

// (GOV.UK and Royal Mail's postcode areas: BT is Northern Ireland; these areas are Scotland. TD15, Berwick-upon-Tweed, is England.)
const SCOTTISH_AREAS = ["AB", "DD", "DG", "EH", "FK", "G", "HS", "IV", "KA", "KW", "KY", "ML", "PA", "PH", "TD", "ZE"];

// (Royal Mail's postcode areas and districts in Wales: the whole of CF, LD, LL, NP and SA; Flintshire's CH5 to CH8; Powys's and Ceredigion's SY15 to SY25.
// A district on the border can hold a few addresses over it.)
const WELSH_AREAS = ["CF", "LD", "LL", "NP", "SA"];
const WELSH_DISTRICTS = ["CH5", "CH6", "CH7", "CH8", ...Array.from({ length: 11 }, (_, index) => "SY" + (15 + index))];

/** Australia Post's postcode ranges of each state and territory, the first that holds the postcode. */
const AU_RANGES: readonly [string, number, number][] = [
    ["ACT", 200, 299], ["ACT", 2600, 2618], ["ACT", 2900, 2920], ["NT", 800, 999], ["NSW", 1000, 2999],
    ["VIC", 3000, 3999], ["VIC", 8000, 8999], ["QLD", 4000, 4999], ["QLD", 9000, 9999], ["SA", 5000, 5999], ["WA", 6000, 6999], ["TAS", 7000, 7999]
];

/** The first of the ranges that holds a number. */
export const inRanges = (ranges: readonly [string, number, number][], code: number) => ranges.find(([, from, to]) => code >= from && code <= to)?.[0];

/** The last four-digit number in an address: an Australian or New Zealand postcode. */
export const fourDigits = (address: string) => [...address.matchAll(/(?<!\d)(\d{4})(?!\d)/g)].map(match => Number(match[1])).pop();

/** The UK nation of a postcode in an address ("GB-SCT", "GB-NIR", "GB-ENG" for England and Wales); undefined with no postcode. */
export function ukNationOf(address: string): string | undefined {
    const area = /\b([A-Z]{1,2})(\d[A-Z\d]?)\s*\d[A-Z]{2}\b/i.exec(address);
    if (!area) {
        return undefined;
    }
    const letters = area[1].toUpperCase();
    return letters === "BT" ? "GB-NIR" : SCOTTISH_AREAS.includes(letters) && !(letters === "TD" && area[2] === "15") ? "GB-SCT" : "GB-ENG";
}

/** Whether a postcode in an address is in Wales (WELSH_AREAS, WELSH_DISTRICTS): England's holidays, its own rate relief. */
export function inWales(address: string): boolean {
    const area = /\b([A-Z]{1,2})(\d[A-Z\d]?)\s*\d[A-Z]{2}\b/i.exec(address);
    return !!area && (WELSH_AREAS.includes(area[1].toUpperCase()) || WELSH_DISTRICTS.includes((area[1] + area[2]).toUpperCase()));
}

/** The Australian state or territory of the postcode in an address ("WA"); undefined with none. */
export function auStateOf(address: string): string | undefined {
    const code = fourDigits(address);
    return code === undefined ? undefined : inRanges(AU_RANGES, code);
}

/** The US state of the last ZIP code in an address ("CA"; a ZIP+4 too); undefined with none. */
export function usStateOfZip(address: string): string | undefined {
    const zip = [...address.matchAll(/(?<!\d)(\d{5})(?:-\d{4})?(?!\d)/g)].map(match => match[1]).pop();
    return zip === undefined ? undefined : inRanges(US_ZIP_PREFIXES, Number(zip.slice(0, 3)));
}

/** The Canadian province or territory of the last postal code in an address ("BC"); "X" for the two territories that share it; undefined with none. */
export function caProvinceOfPostalCode(address: string): string | undefined {
    const code = [...address.toUpperCase().matchAll(/\b([ABCEGHJ-NPRSTVXY])\d[ABCEGHJ-NPRSTV-Z]\s?\d[ABCEGHJ-NPRSTV-Z]\d\b/g)].map(match => match[1]).pop();
    return code === undefined ? undefined : code === "X" ? "X" : CA_LETTERS[code];
}

/**
 * The code of the place where an organisation works: "CA" for California, "BC" for British Columbia, "WA" for Western Australia, "SCT" for Scotland, "WLS" for Wales;
 * "" for Ireland and New Zealand, and where neither the address nor the place of formation names one.
 */
export function workPlaceOf(organisation: { country: string; subdivision: string; addressLine1: string }): string {
    const formed = subdivisionOption(organisation.country, organisation.subdivision)?.code ?? "";
    const address = organisation.addressLine1 ?? "";
    switch (organisation.country) {
        case "US":
            return usStateOfZip(address) ?? formed;
        case "CA": {
            const province = caProvinceOfPostalCode(address);
            return province === "X" ? (["NT", "NU"].includes(formed) ? formed : "") : province ?? formed;
        }
        case "AU":
            return auStateOf(address) ?? formed;
        case "GB":
            return inWales(address) ? "WLS" : ukNationOf(address)?.slice(3) ?? "";
        default:
            return "";
    }
}
