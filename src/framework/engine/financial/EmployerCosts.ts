import { figureOn, legalFigure, legalFigureWhere } from "../legal/LegalFigures.ts";
import { workPlaceOf } from "../legal/PlaceOfWork.ts";
import type { ContractKind } from "../legal/Contracts.ts";
import accWorkLevy from "../../../data/levies/nz-acc-work-levy-2026-27.json";

/**
 * WHAT AN EMPLOYER PAYS ON TOP OF THE PAY, BY COUNTRY: TAX AND PENSION (Questions 19 s4.28; owner's go 2026-12-27 07:49 UTC+2 on "Staff cards: the build plan", PR 2): each
 * country's own employer tax on each person's pay, month by month, as a line of its own beside the pay. It replaces the one Settings % (Records 2 A4: a figure
 * the law sets belongs where it applies). The rules read the figures register (`employer-tax`), so a new year's rate is a new dated value, never code.
 *
 * Each rule is one line: `applies` says whether it holds for the business, `monthly` what it costs for one person in a month, from that month's pay and the pay
 * of the person's tax year so far. A state's, a province's or a sector's rule (the place rules) is one more entry with its `place`, into the same lines.
 */

/** What a rule reads for one person in one month. */
interface EmployerFacts {
    country: string;
    /** The state's or province's code ("QC"), "" where none is chosen. */
    place: string;
    legalForm: string;
    /** The month, "YYYY-MM". */
    month: string;
    /** One person's pay that month. */
    monthPay: number;
    /** That person's pay in the tax year before this month. */
    yearPaySoFar: number;
    /** A founder paid as a company director. */
    director: boolean;
    /** The organisation's main activity: the first code of its classification (New Zealand's ACC work levy reads it). */
    activity: string;
    /** The card's contract, read from its End date and the Taskbook (Contracts.ts); null for a founder or while unknown. */
    contract: ContractKind | null;
    /** A fixed-term card's length in months, from its Start date to its End date; null where it has none. */
    termMonths: number | null;
}

interface EmployerRule {
    /** The line's id, after the card's: "<cardId>:employer:<id>". */
    id: string;
    country: string;
    /** A state's or province's code, for a rule that holds only there. */
    place?: string;
    /** The line's name after the card's: "Packer: Employer's National Insurance". */
    label: string;
    /** The register row it reads. */
    figureId: string;
    /** The first month of the tax year (1 = January; Great Britain's starts on 6 April, held as April). */
    yearStarts: number;
    applies: (facts: Pick<EmployerFacts, "country" | "place" | "legalForm" | "activity">) => boolean;
    /** One person's cost that month; 0 where none is due. */
    monthly: (facts: EmployerFacts) => number;
    /** More pay, not a cost on pay: worked out first, and the other rules read the month's pay with it (holiday pay carries tax and pension). */
    pay?: boolean;
}

type Rates = Record<string, number>;
const ratesOn = (country: string, month: string, id = "employer-tax"): Rates | null =>
    figureOn<Rates>(id, country, month + "-15")?.value
    ?? ((legalFigure(id, country)?.values[0]?.value as Rates | undefined) ?? null);
/** The part of this month's pay that falls between two yearly amounts, given the year so far. */
const between = (facts: EmployerFacts, from: number, to: number) =>
    Math.max(0, Math.min(facts.yearPaySoFar + facts.monthPay, to) - Math.max(facts.yearPaySoFar, from));

const EMPLOYER_RULES: readonly EmployerRule[] = [
    {
        // (HOLIDAY PAY ON HOURS THAT CHANGE, Questions 19 s4.29: Great Britain's rolled-up 12.07% for an irregular hours worker (leave years from 1 April 2024);
        // Ireland's 8% of the hours worked; New Zealand's pay-as-you-go 8% for irregular work or a fixed term under 12 months. A steady contract's pay already
        // runs on through its holidays, and an Australian casual's loading stands in for leave.)
        id: "holiday", country: "", label: "Holiday pay", figureId: "holiday-pay-rate", yearStarts: 1, pay: true,
        applies: facts => ["GB", "IE", "NZ"].includes(facts.country),
        monthly: facts => {
            const owed = facts.contract === "irregular" || (facts.country === "NZ" && facts.contract === "fixed-term" && facts.termMonths !== null && facts.termMonths < 12);
            const rate = owed ? figureOn<number>("holiday-pay-rate", facts.country, facts.month + "-15")?.value ?? (legalFigure("holiday-pay-rate", facts.country)?.values[0]?.value as number | undefined) : undefined;
            return rate ? facts.monthPay * rate / 100 : 0;
        }
    },
    {
        // (VACATION PAY IN CANADA, by province and territory: 4% of gross pay in most, Saskatchewan's 3/52, on the pay of hours that change, as for Great
        // Britain. A steady contract's pay runs on through its vacation. Ontario's is the country's row, for a business with no province. The law by place
        // proposal, 2026-12-27.)
        id: "vacation", country: "CA", label: "Vacation pay", figureId: "holiday-pay-rate", yearStarts: 1, pay: true,
        applies: facts => facts.country === "CA",
        monthly: facts => {
            const row = facts.contract === "irregular" ? legalFigureWhere("holiday-pay-rate", "CA", facts.place) : undefined;
            const rate = row ? figureOn<number>("holiday-pay-rate", row.country, facts.month + "-15")?.value ?? (row.values[0]?.value as number | undefined) : undefined;
            return rate ? facts.monthPay * rate / 100 : 0;
        }
    },
    {
        // (HMRC: 15% of pay above the Secondary Threshold, £5,000 a year, in each pay period: a month's twelfth. The Employment Allowance comes after, over
        // the whole payroll: employerCosts.)
        id: "ni", country: "GB", label: "Employer's National Insurance", figureId: "employer-tax", yearStarts: 4,
        applies: facts => facts.country === "GB",
        monthly: facts => {
            const rates = ratesOn("GB", facts.month);
            return rates ? Math.max(0, facts.monthPay - rates.threshold / 12) * rates.rate / 100 : 0;
        }
    },
    {
        // (Department of Social Protection, Class A: the lower rate where the week's pay is up to the band, the higher above it; none under the floor.)
        id: "prsi", country: "IE", label: "Employer's PRSI", figureId: "employer-tax", yearStarts: 1,
        applies: facts => facts.country === "IE",
        monthly: facts => {
            const rates = ratesOn("IE", facts.month);
            const week = facts.monthPay * 12 / 52;
            return !rates || week < rates.floor ? 0 : facts.monthPay * (week <= rates.band ? rates.lower : rates.higher) / 100;
        }
    },
    {
        // (SSA: Social Security on pay up to the wage base, Medicare on all of it.)
        id: "fica", country: "US", label: "Employer's Social Security & Medicare", figureId: "employer-tax", yearStarts: 1,
        applies: facts => facts.country === "US",
        monthly: facts => {
            const rates = ratesOn("US", facts.month);
            return rates ? between(facts, 0, rates.base) * rates.socialSecurity / 100 + facts.monthPay * rates.medicare / 100 : 0;
        }
    },
    {
        // (IRS Topic 759: 6.0% on the first $7,000 of each person's pay a year, less the state credit of up to 5.4%: 0.6%.)
        id: "futa", country: "US", label: "Federal unemployment tax (FUTA)", figureId: "employer-tax", yearStarts: 1,
        applies: facts => facts.country === "US",
        monthly: facts => {
            const rates = ratesOn("US", facts.month);
            return rates ? between(facts, 0, rates.futaBase) * rates.futa / 100 : 0;
        }
    },
    {
        // (CRA: CPP on pay above the basic exemption (a month's twelfth) up to the YMPE, CPP2 from the YMPE to the YAMPE. Quebec has the QPP instead: the
        // province's rule.)
        id: "cpp", country: "CA", label: "Employer's CPP & CPP2", figureId: "employer-tax", yearStarts: 1,
        applies: facts => facts.country === "CA" && facts.place !== "QC",
        monthly: facts => {
            const rates = ratesOn("CA", facts.month);
            if (!rates) {
                return 0;
            }
            const pensionable = Math.max(0, between(facts, 0, rates.ympe) - rates.exemption / 12);
            return pensionable * rates.cpp / 100 + between(facts, rates.ympe, rates.yampe) * rates.cpp2 / 100;
        }
    },
    {
        // (CRA: EI at 1.4 times the employee's rate, on pay up to the maximum insurable earnings; Quebec's lower rate there.)
        id: "ei", country: "CA", label: "Employer's EI", figureId: "employer-tax", yearStarts: 1,
        applies: facts => facts.country === "CA",
        monthly: facts => {
            const rates = ratesOn("CA", facts.month);
            return rates ? between(facts, 0, rates.mie) * (facts.place === "QC" ? rates.eiQc : rates.ei) * rates.eiTimes / 100 : 0;
        }
    },
    // QUEBEC (the law by place proposal P2, G3 and G14; register row `employer-tax` "CA-QC", Revenu Québec's principal changes of the year): the QPP in place of
    // the CPP, the QPIP employer premium, and the Health Services Fund at its rate for a payroll of $1 million or less (a start-up's; primary and manufacturing
    // pay less, which the "i" names).
    {
        id: "qpp", country: "CA", place: "QC", label: "Employer's QPP & QPP2", figureId: "employer-tax", yearStarts: 1,
        applies: facts => facts.country === "CA" && facts.place === "QC",
        monthly: facts => {
            const rates = ratesOn("CA-QC", facts.month);
            if (!rates) {
                return 0;
            }
            const pensionable = Math.max(0, between(facts, 0, rates.mpe) - rates.exemption / 12);
            return pensionable * rates.qpp / 100 + between(facts, rates.mpe, rates.ampe) * rates.qpp2 / 100;
        }
    },
    {
        id: "qpip", country: "CA", place: "QC", label: "Employer's QPIP", figureId: "employer-tax", yearStarts: 1,
        applies: facts => facts.country === "CA" && facts.place === "QC",
        monthly: facts => {
            const rates = ratesOn("CA-QC", facts.month);
            return rates ? between(facts, 0, rates.qpipMie) * rates.qpip / 100 : 0;
        }
    },
    {
        id: "hsf", country: "CA", place: "QC", label: "Health Services Fund", figureId: "employer-tax", yearStarts: 1,
        applies: facts => facts.country === "CA" && facts.place === "QC",
        monthly: facts => {
            const rates = ratesOn("CA-QC", facts.month);
            return rates ? facts.monthPay * rates.hsfSmall / 100 : 0;
        }
    },
    // THE PENSION DUTY (PR 2 S2; register rows `employer-pension`). No age is asked (Questions 20 s19), so each person is counted as in the duty's ages.
    {
        // (GOV.UK: at least 3% of pay between £6,240 and £50,270 a year, a month's twelfth, for a worker earning at least £10,000 a year. A director with no
        // contract of employment is not a worker for the duty (The Pensions Regulator), so a founder's salary carries none.)
        id: "pension", country: "GB", label: "Workplace pension", figureId: "employer-pension", yearStarts: 4,
        applies: facts => facts.country === "GB",
        monthly: facts => {
            const rates = ratesOn("GB", facts.month, "employer-pension");
            return !rates || facts.director || facts.monthPay * 12 < rates.trigger ? 0 : Math.max(0, Math.min(facts.monthPay, rates.upper / 12) - rates.lower / 12) * rates.rate / 100;
        }
    },
    {
        // (gov.ie: MyFutureFund, 1.5% of gross pay from 2026, rising every 3 years, for pay of €20,000 a year or more; pay over €80,000 not counted.)
        id: "pension", country: "IE", label: "MyFutureFund", figureId: "employer-pension", yearStarts: 1,
        applies: facts => facts.country === "IE",
        monthly: facts => {
            const rates = ratesOn("IE", facts.month, "employer-pension");
            return !rates || facts.monthPay * 12 < rates.trigger ? 0 : between(facts, 0, rates.cap) * rates.rate / 100;
        }
    },
    {
        // (ATO: 12% of ordinary time earnings, up to the maximum contribution base, over the year from 1 July.)
        id: "super", country: "AU", label: "Super guarantee", figureId: "employer-pension", yearStarts: 7,
        applies: facts => facts.country === "AU",
        monthly: facts => {
            const rates = ratesOn("AU", facts.month, "employer-pension");
            return rates ? between(facts, 0, rates.cap) * rates.rate / 100 : 0;
        }
    },
    {
        // (Inland Revenue: the compulsory 3.5% from 1 April 2026, on a member's gross pay.)
        id: "kiwisaver", country: "NZ", label: "KiwiSaver employer contribution", figureId: "employer-pension", yearStarts: 4,
        applies: facts => facts.country === "NZ",
        monthly: facts => {
            const rates = ratesOn("NZ", facts.month, "employer-pension");
            return rates ? facts.monthPay * rates.rate / 100 : 0;
        }
    },
    {
        // (ACC, Levy Guidebook 2026/27: the employer's Work Account levy for the classification unit of the business's main BIC code, and WorkSafe's Working
        // Safer levy, each per $100 of a person's liable earnings, up to the maximum liable earnings of the year (Inland Revenue, IR335). Excluding GST.)
        id: "acc", country: "NZ", label: "ACC work levy", figureId: "acc-work-levy", yearStarts: 4,
        applies: facts => facts.country === "NZ" && accUnitOf(facts.activity) !== null,
        monthly: facts => {
            const unit = accUnitOf(facts.activity);
            const rates = ratesOn("NZ", facts.month, "acc-work-levy");
            return unit && rates ? between(facts, 0, rates.maxLiable) * (unit.rate + rates.workingSafer) / 100 : 0;
        }
    }
];

/** The ACC classification unit of a New Zealand BIC code, from ACC's levy rates table (Levy Guidebook 2026/27); null for a code it does not list. */
export function accUnitOf(bic: string): { code: string; title: string; rate: number } | null {
    const units = accWorkLevy.units as Record<string, { title: string; rate: number; bic: string[] }>;
    for (const [code, unit] of Object.entries(units)) {
        if (unit.bic.includes(bic)) {
            return { code, title: unit.title, rate: unit.rate };
        }
    }
    return null;
}

/** One person's or one card's pay, month by month over the plan. */
export interface PayStream {
    /** The card's id, or a founder's salary line's. */
    id: string;
    name: string;
    /** People on the card; each is paid the same. */
    people: number;
    /** A founder who is a director (a company's salary line). */
    director: boolean;
    /** The card's whole pay each plan month (every person). */
    months: readonly number[];
    /** A Staff card's contract (Contracts.ts), and a fixed term's length in months: holiday pay reads them. */
    contract?: ContractKind | null;
    termMonths?: number | null;
}

export interface EmployerLine {
    /** "<cardId>:employer:<rule id>". */
    id: string;
    cardId: string;
    ruleId: string;
    /** "<card name>: <rule label>". */
    name: string;
    values: number[];
}

/** "YYYY-MM" of a plan month. */
function monthOf(start: { month: string; year: string }, index: number): string {
    const first = Number(start.year) * 12 + Number(start.month) - 1 + index;
    return Math.floor(first / 12) + "-" + String(first % 12 + 1).padStart(2, "0");
}

/** Whether a company's only person paid above the threshold is one director: Great Britain's Employment Allowance is not then given (HMRC). */
function allowanceGiven(streams: readonly PayStream[], legalForm: string, threshold: number): boolean {
    const company = /Limited by Shares|Limited by Guarantee|Community Interest Company/.test(legalForm);
    const above = streams.filter(stream => stream.months.some(amount => amount / Math.max(1, stream.people) > threshold / 12));
    return !(company && above.length === 1 && above[0].director && above[0].people === 1);
}

/**
 * EVERY EMPLOYER LINE OF A PLAN: for each card and each rule that holds, its cost each month (every person on the card). Great Britain's Employment Allowance
 * then takes the first £10,500 of the year's National Insurance off, the earliest months first, across the cards in their order.
 */
export function employerCosts(streams: readonly PayStream[], given: { country: string; place: string; legalForm: string; activity?: string; start: { month: string; year: string }; allowance?: boolean }): EmployerLine[] {
    const facts = { ...given, activity: given.activity ?? "", contract: null, termMonths: null };
    const rules = EMPLOYER_RULES.filter(rule => rule.applies(facts) && (rule.place === undefined || rule.place === facts.place))
        .sort((a, b) => Number(b.pay === true) - Number(a.pay === true));
    const lines: EmployerLine[] = [];
    for (const stream of streams) {
        const people = Math.max(1, stream.people);
        // (The month's pay with any holiday pay on it: the rules after it read this.)
        const paid = [...stream.months];
        for (const rule of rules) {
            const values = stream.months.map(() => 0);
            let yearSoFar = 0;
            paid.forEach((amount, index) => {
                const month = monthOf(facts.start, index);
                if (Number(month.slice(5)) === rule.yearStarts) {
                    yearSoFar = 0;
                }
                const monthPay = amount / people;
                const own = { ...facts, month, monthPay, yearPaySoFar: yearSoFar, director: stream.director, contract: stream.contract ?? null, termMonths: stream.termMonths ?? null };
                values[index] = monthPay > 0 ? Math.round(rule.monthly(own) * people * 100) / 100 : 0;
                yearSoFar += monthPay;
            });
            if (rule.pay) {
                values.forEach((value, index) => { paid[index] += value; });
            }
            if (values.some(value => value > 0)) {
                lines.push({ id: stream.id + ":employer:" + rule.id, cardId: stream.id, ruleId: rule.id, name: (stream.name.trim() || "Staff") + ": " + rule.label, values });
            }
        }
    }
    // (THE EMPLOYMENT ALLOWANCE, Great Britain: off the year's employer's National Insurance, month by month until it is used.)
    const gb = ratesOn("GB", monthOf(facts.start, 0));
    const ni = lines.filter(line => line.ruleId === "ni");
    if (facts.allowance !== false && facts.country === "GB" && gb && ni.length > 0 && allowanceGiven(streams, facts.legalForm, gb.threshold)) {
        const months = ni[0].values.length;
        let left = 0;
        for (let index = 0; index < months; index++) {
            const month = monthOf(facts.start, index);
            if (index === 0 || Number(month.slice(5)) === 4) {
                left = ratesOn("GB", month)?.allowance ?? 0;
            }
            for (const line of ni) {
                const taken = Math.min(left, line.values[index]);
                line.values[index] = Math.round((line.values[index] - taken) * 100) / 100;
                left -= taken;
            }
        }
    }
    return lines.filter(line => line.values.some(value => value > 0));
}

/** The place and legal form the employer costs read, from the Legal Entity's organisation. */
export function employerPlaceOf(organisation: { country: string; subdivision: string; legalForm: string; addressLine1?: string; activities?: readonly { code: string }[] }): { place: string; legalForm: string; activity: string } {
    // (The place where the business works, from its address (PlaceOfWork.ts, the place rules' P1): "every rule for staff reads this"; the place of formation
    // where the address holds no code.)
    return { place: workPlaceOf({ ...organisation, addressLine1: organisation.addressLine1 ?? "" }), legalForm: organisation.legalForm, activity: organisation.activities?.[0]?.code ?? "" };
}

/**
 * A STAFF CARD'S OWN EMPLOYER COSTS IN ITS FIRST MONTH (Questions 19 s4.28), each rule's, before Great Britain's Employment Allowance (which is the whole payroll's):
 * the line under its Pay. Empty where the country sets none or the pay is not known.
 */
export function cardEmployerCosts(monthPay: number, people: number, organisation: { country: string; subdivision: string; legalForm: string; activities?: readonly { code: string }[] }, startDay: string, contract: ContractKind | null = null, termMonths: number | null = null): { label: string; amount: number }[] {
    if (!(monthPay > 0) || !/^\d{4}-\d{2}/.test(startDay)) {
        return [];
    }
    const stream: PayStream = { id: "card", name: "", people: Math.max(1, people), director: false, months: [monthPay * Math.max(1, people)], contract, termMonths };
    return employerCosts([stream], { country: organisation.country, ...employerPlaceOf(organisation), start: { year: startDay.slice(0, 4), month: startDay.slice(5, 7) }, allowance: false })
        .map(line => ({ label: line.name.slice(line.name.indexOf(": ") + 2), amount: line.values[0] }));
}
