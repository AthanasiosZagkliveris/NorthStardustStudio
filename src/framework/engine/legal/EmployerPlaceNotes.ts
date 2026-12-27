import { SOURCES, type Source } from "../Sources.ts";

/*
    WHAT THE PLACE WHERE THE BUSINESS WORKS ADDS TO A STAFF CARD'S PAY (the law by place proposal P2, P3, P4, P5 and P6; owner's go 2026-12-27 07:19 UTC+2): the
    rules a state, a province, a nation or a sector order sets on top of the country's, each with its official page, for the Pay "i". The costs the law fixes
    are worked out on the card (EmployerCosts.ts: Quebec's QPP, QPIP and Health Services Fund); the ones that hang on a figure the founder alone knows (a
    payroll past a tax-free line, an insurer's rate, an order's grade) are named here.

    - Canada: the provincial employer health taxes of Ontario, British Columbia, Manitoba and Newfoundland and Labrador, each due past its own yearly line, and
      Quebec's own contributions.
    - The United States: the state unemployment tax beside FUTA; California's ABC test for an employee or someone in business.
    - Australia: the state's payroll tax and workers' compensation; Western Australia's own system for an employer that is not a company; the modern award.
    - Ireland: the Employment Regulation Orders of contract cleaning, security and early years, by the main activity's NACE code.
    - Great Britain: the agricultural minimum wages of Scotland, Wales and Northern Ireland, by the main activity's SIC code (England sets none).
*/

type Point = string | { title: string; source: Source };

/** Each yearly line past which a province's employer health tax is due (each province's own page, read 2026-12-26 for Research 27 s6). */
const HEALTH_TAX: Readonly<Record<string, { name: string; line: string; source: Source }>> = {
    ON: { name: "Ontario's Employer Health Tax", line: "$1 million", source: SOURCES.onEht },
    BC: { name: "British Columbia's employer health tax", line: "$1 million", source: SOURCES.bcEht },
    MB: { name: "Manitoba's Health and Post Secondary Education Tax Levy", line: "$2.25 million", source: SOURCES.mbHeLevy },
    NL: { name: "Newfoundland and Labrador's Health and Post-Secondary Education Tax", line: "$2 million", source: SOURCES.nlHapset }
};

const AU_STATES: Readonly<Record<string, string>> = {
    NSW: "New South Wales", VIC: "Victoria", QLD: "Queensland", SA: "South Australia", WA: "Western Australia", TAS: "Tasmania", ACT: "the Australian Capital Territory", NT: "the Northern Territory"
};

/** Ireland's Employment Regulation Orders by NACE class (the Labour Court's list of orders in force, read 2026-12-27). */
const IE_ORDERS: readonly { codes: readonly string[]; sector: string }[] = [
    { codes: ["81.21", "81.22"], sector: "Contract cleaning" },
    { codes: ["80.10"], sector: "Security" },
    { codes: ["88.91"], sector: "Early years' services" }
];

/** The agricultural minimum wage of each UK nation that sets one, for farming (SIC division 01). */
const AGRICULTURAL_WAGES: Readonly<Record<string, { order: string; source: Source }>> = {
    SCT: { order: "the Agricultural Wages (Scotland) Order", source: SOURCES.scotAgriWages },
    WLS: { order: "the Agricultural Wages (Wales) Order", source: SOURCES.walesAgriWages },
    NIR: { order: "the Agricultural Wages Board for Northern Ireland's order", source: SOURCES.niAgriWages }
};

/** The Pay "i" points the place where the business works adds: country, the place's code (PlaceOfWork.ts), the legal form and the main activity's code. */
export function employerPlaceNotes(country: string, place: string, legalForm: string, activity: string): Point[] {
    const points: Point[] = [];
    const source = (of: Source) => points.push({ title: "Source", source: of });
    if (country === "CA") {
        if (place === "QC") {
            points.push("In Quebec the employer pays the QPP in place of the CPP, the QPIP and the Health Services Fund, each worked out under the Pay. The Fund is 1.65% for a payroll of $1 million or less, and 1.25% in primary and manufacturing work.");
            source(SOURCES.qcEmployerRates2026);
        }
        const tax = HEALTH_TAX[place];
        if (tax) {
            points.push(tax.name + " is due on the year's pay past " + tax.line + ", so a smaller payroll pays none.");
            source(tax.source);
        }
    }
    if (country === "US") {
        points.push("The state's unemployment tax is due beside FUTA, at the rate the state gives a new employer, on each person's pay up to the state's wage base. Register with the state's workforce agency before the first pay.");
        source(SOURCES.usStateUiLaws);
        if (place === "CA") {
            points.push("California counts a worker as an employee unless all three parts of its ABC test hold, so check this before paying someone as a contractor.");
            source(SOURCES.usCaAbcTest);
        }
    }
    if (country === "AU") {
        const state = AU_STATES[place];
        points.push("Payroll tax is " + (state ? state + "'s" : "the state's") + ". It is due only once the year's Australian wages pass the tax-free threshold, which is $1 million or more in every state and territory.");
        source(SOURCES.auPayrollTax);
        points.push("Every employer takes out workers' compensation insurance for the staff, with " + (state ? state + "'s" : "the state's") + " scheme.");
        source(SOURCES.auWorkersComp);
        if (place === "WA" && !/Pty Ltd|Limited|Ltd/.test(legalForm)) {
            points.push("In Western Australia an employer that is not a company, such as a sole trader or a partnership, is under the state's own employment system, which sets its own minimum wage and leave.");
            source(SOURCES.waWhichSystem);
        }
    }
    if (country === "IE") {
        const order = IE_ORDERS.find(entry => entry.codes.includes(activity));
        if (order) {
            points.push(order.sector + " is covered by an Employment Regulation Order, which sets higher minimum rates for the whole sector. Type the order's rate for the grade.");
            source(SOURCES.ieEros);
        }
    }
    if (country === "GB" && /^01/.test(activity)) {
        const wages = AGRICULTURAL_WAGES[place];
        if (wages) {
            points.push("Farm work is paid at least the rates of " + wages.order + ", which can be higher than the National Minimum Wage. Type the order's rate for the grade.");
            source(wages.source);
        }
    }
    return points;
}
