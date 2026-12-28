import { describe, expect, test } from "vitest";
import { InterviewSession } from "../interview";
import { businessForecast, businessForecastContent, businessModelCanvas, businessModelCanvasData, businessPlan, businessPlanForExport, financialPlan, fundingRequest, strategySwotSuggestions, currentSituationDraft, financialPlanRange, readFoundation } from "./BusinessDocuments.ts";
import { financialPosition, stressTest, sustainability, whatItWouldTake, withWhatIf } from "./financial/FinancialModel.ts";
import { financialForecast, forecastView, splitMonthlyTableByYear } from "./financial/FinancialForecast.ts";
import { frameworkRegistry } from "./FrameworkRegistry.ts";
import { MarkdownExporter } from "./export/MarkdownExporter.ts";
import exampleText from "../../data/examples/lumen-and-loom-studio.json?raw";
import quillfieldText from "../../data/examples/quillfield-automation-llc.json?raw";
import { AnswerType } from "../enums/AnswerType.ts";
import { buildExportContent } from "./export/ExportContentBuilder.ts";
import { asFinancialFoundationValue, financialFoundationSectionsEmpty } from "./financial/FinancialModel.ts";

/** The Business Plan as it exports: with the Financial Documents as its appendix (Questions 20, section 14; owner, 2026-11-20 20:47 UTC+2). */

const planExport = (sessions: Parameters<typeof businessPlan>[0]) => businessPlanForExport(businessPlan(sessions), [fundingRequest(sessions), financialPlan(sessions)]);

/* The two documents, built from the Lumen & Loom Studio example. */

const example = JSON.parse(exampleText) as { systems: Record<string, Parameters<typeof InterviewSession.fromJSON>[0]> };

const load = (number: number, id: string) =>
    InterviewSession.fromJSON(example.systems[String(number)], frameworkRegistry.getFramework(id));

const sessions = {
    identity: load(1, "identity"),
    brand: load(2, "brand"),
    business: load(3, "business"),
    strategy: load(4, "strategy"),
    organisationName: "Lumen & Loom Studio"
};

describe("the forecast's accounting conventions", () => {

    const quill = JSON.parse(quillfieldText) as typeof example;
    const loadQuill = (number: number, id: string) =>
        InterviewSession.fromJSON(quill.systems[String(number)], frameworkRegistry.getFramework(id));
    // The example holds Identity and Business only: all the forecast reads.
    const quillSessions = {
        ...sessions,
        identity: loadQuill(1, "identity"),
        business: loadQuill(3, "business"),
        organisationName: "Quillfield Automation"
    };

    test("a sole proprietor's own self-employment tax: on 92.35% of each plan year's profit, in no statement (Questions 19 s4.30)", () => {
        const { forecast } = businessForecast(quillSessions);
        const own = forecast.ownContributions!;
        expect(own.title).toBe("Owners' Own Contributions");
        expect(own.rows.map(row => row.label)).toEqual(["Jordan Ellis: Self-employment tax"]);
        const profit = forecast.profitAndLoss.rows.find(entry => entry.label === "Profit before tax")!.values;
        const year = (values: number[], from: number) => values.slice(from, from + 12).reduce((sum, amount) => sum + amount, 0);
        for (const from of [0, 12, 24]) {
            const earnings = Math.max(0, year(profit, from)) * 0.9235;
            expect(year(own.rows[0].values, from)).toBeCloseTo(earnings < 400 ? 0 : earnings * 0.153, 1);
        }
        expect(forecast.profitAndLoss.rows.some(entry => /self-employment/i.test(entry.label))).toBe(false);
        expect(forecast.cashFlow.rows.some(entry => /self-employment/i.test(entry.label))).toBe(false);
    });

    test("a sole proprietor's founder pay is drawings, and the balance sheet still balances", () => {
        const { forecast } = businessForecast(quillSessions);
        const pl = (label: string) => forecast.profitAndLoss.rows.find(entry => entry.label === label);
        const sheet = (label: string) => forecast.balanceSheet.rows.find(entry => entry.label === label)!.values;
        // Never a line of the profit and loss: a financing payment, and less equity.
        expect(forecast.profitAndLoss.rows.some(entry => /drawings/i.test(entry.label))).toBe(false);
        expect(pl("Salaries")).toBeUndefined();
        // The plan now starts in Aug 2026 (the formation fee), and the drawings begin with the founder's pay, in Jan 2027.
        const first = forecast.months.indexOf("Jan 2027");
        expect(first).toBe(5);
        const drawings = forecast.cashFlow.rows.find(entry => entry.label === "Owner's drawings")!.values;
        drawings.slice(0, first).forEach(amount => expect(amount).toBeCloseTo(0, 6));
        expect(drawings[first]).toBeCloseTo(-4500, 6);
        expect(sheet("Less: owner's drawings")[first]).toBeCloseTo(-4500, 6);
        sheet("Total assets").forEach((amount, index) =>
            expect(amount).toBeCloseTo(sheet("Total liabilities and equity")[index], 6));
        // The annual insurance and fees are a twelfth a month; what is paid ahead is prepaid.
        expect(sheet("Prepaid expenses")[first]).toBeGreaterThan(0);
        // $120 of formation fees (the NYC county clerk's) are paid in the plan's first month (Aug 2026): the opening cash is the $10,700 received, and $10,580 is left after it.
        const cashFlow = (label: string) => forecast.cashFlow.rows.find(entry => entry.label === label)!.values;
        expect(cashFlow("Cash at start of period")[0]).toBeCloseTo(10700, 6);
        expect(cashFlow("Cash at end of period")[0]).toBeCloseTo(10580, 6);
    });

    test("reward crowdfunding is pre-sales, its fees a finance cost, and the balance sheet still balances (Questions 20 s22, s24)", () => {
        // (A Kickstarter added to Lumen, approved: £7,000 in Jun 2025, £480 of fees.)
        const changed = JSON.parse(exampleText) as typeof example;
        const funding = (changed.systems["3"] as unknown as { responses: { value: { funding: Record<string, unknown>[] } }[] }).responses[3].value.funding;
        funding.push({
            ...funding[0], id: "funding-test-kickstarter", name: "Kickstarter", category: "other", type: "reward-crowdfunding", amount: "7000",
            status: "approved", received: "", fees: "480", needIds: [], conditions: "", purpose: "",
            schedule: { kind: "one-time", month: { month: "06", year: "2025" }, count: "", instalments: [], milestones: [] }
        });
        const { forecast } = businessForecast({ ...sessions, business: InterviewSession.fromJSON(changed.systems["3"], frameworkRegistry.getFramework("business")) });
        const june = forecast.months.indexOf("Jun 2025");
        const pl = (label: string) => forecast.profitAndLoss.rows.find(entry => entry.label === label)?.values ?? [];
        const cash = (label: string) => forecast.cashFlow.rows.find(entry => entry.label === label)?.values ?? [];
        const sheet = (label: string) => forecast.balanceSheet.rows.find(entry => entry.label === label)!.values;
        expect(pl("Other income (crowdfunding pre-sales)")[june]).toBeCloseTo(7000, 6);
        expect(pl("Finance costs (funding fees)")[june]).toBeCloseTo(480, 6);
        expect(cash("Crowdfunding pre-sales received")[june]).toBeCloseTo(7000, 6);
        expect(cash("Funding fees paid")[june]).toBeCloseTo(-480, 6);
        expect(cash("Capital introduced")[june] ?? 0).toBeCloseTo(0, 6);
        sheet("Total assets").forEach((amount, index) =>
            expect(amount).toBeCloseTo(sheet("Total liabilities and equity")[index], 6));
    });

    test("a company's founders are paid a salary; a grant is never capital", () => {
        const { forecast } = businessForecast(sessions);
        expect(forecast.profitAndLoss.rows.some(entry => /drawings/i.test(entry.label))).toBe(false);
        expect(forecast.profitKept).toBeNull();
        // Their salaries are a cost, analysed by nature.
        // (The plan starts in Feb 2025 with the trade mark and ICO fees; the salaries begin when the studio opens, in Apr 2025.)
        const salaries = forecast.profitAndLoss.rows.find(entry => entry.label === "Staff and subcontractors")!.values;
        const opens = forecast.months.indexOf("Apr 2025");
        salaries.slice(0, opens).forEach(amount => expect(amount).toBeCloseTo(0, 6));
        expect(salaries[opens]).toBeCloseTo(3000, 6);
        // Lumen's founders put in £10,000; the Hackney grant is income, not capital.
        expect(forecast.balanceSheet.rows.find(entry => entry.label === "Share capital")!.values[0]).toBeCloseTo(10000, 6);
        expect(forecast.balanceSheet.rows.some(entry => entry.label === "Retained earnings")).toBe(true);
    });

});

describe("Quillfield: an unresolved funding gap", () => {

    const quill = JSON.parse(quillfieldText) as typeof example;
    const loadQuill = (number: number, id: string) =>
        InterviewSession.fromJSON(quill.systems[String(number)], frameworkRegistry.getFramework(id));
    const quillSessions = {
        ...sessions,
        identity: loadQuill(1, "identity"),
        business: loadQuill(3, "business"),
        organisationName: "Quillfield Automation"
    };
    const f = readFoundation(quillSessions);

    test("the Current Situation is drafted from the Business System", () => {
        const draft = currentSituationDraft(quillSessions);
        const lines = draft.split("\n");
        expect(lines[0]).toContain("We sell AI Workflow Audit ($2,500 a project)");
        expect(lines[0]).toContain("Automation Care Retainer ($1,200 a month)");
        expect(draft).toContain("Customers find and reach us through");
        expect(draft).toContain("are seeking $15,000 (SBA Microloan)");
        expect(draft).toContain("breaking even in");
        expect(draft).not.toMatch(/undefined|NaN/);
    });

    test("reads the Foundation once a draw: the same sessions give the one reading until the work in hand ends (Research 12, s4)", async () => {
        const first = readFoundation(quillSessions);
        expect(readFoundation(quillSessions)).toBe(first);
        expect(readFoundation(quillSessions, { wholeOnly: true })).not.toBe(first);
        await Promise.resolve();
        expect(readFoundation(quillSessions)).not.toBe(first);
    });

    test("the Strategy System reads the financial plan's dates", () => {
        expect(financialPlanRange(quillSessions)).toEqual({ start: { month: "08", year: "2026" }, end: { month: "07", year: "2029" } });
    });

    test("the Funding Need covers the whole plan", () => {
        // $3,210 of establishment costs (the $450 video kit and the $60 webcam and headset included) and the operating need. (The Care Retainer builds up as
        // its Demand says, 0.34 new clients a month to 3.4, the clients who stay each month (2026-12-28), not from the 1 once typed on the stream: Questions 20, 15.1; 2026-11-21.)
        // The channels' costs now sit on their own cards (Squarespace, Calendly, Mailchimp, Zoom, payment fees, referral
        // fees, meetups, LinkedIn Premium), counted once; the work tools moved to Infrastructure (QuickBooks, Miro and Loom).
        // (2026-11-22, the examples checked against research: the $120 county fee, Make at $12 and $1,500 a year of tech E&O and cyber insurance: $25,135 -> $26,681.)
        // (2026-12-16, the audits' seasons, fewer in August and December (Questions 18, section 3, C10): $26,681 -> $26,785.)
        // (2026-12-16, the costs backed by published prices (owner: "find real expenses to back up them"): the coworking desk $300 -> $270 (Regus's
        // Brooklyn access plan), QuickBooks $35 -> $38, Zoom $17 -> $14.16 on the annual plan: $26,785 -> $26,547.)
        // (2026-12-17, Seasons removed (owner: "Remove the seasons."; Questions 18, C10): every month counts the same: $26,547 -> $26,473.)
        // (2026-12-27, Squarespace Core at its own page's monthly price, $39 (was $36): $26,473 -> $26,494.)
        // (2026-12-28, the retainer's clients who stay and its recommended clients (Questions 20, 15.1): $26,494 -> $26,678.)
        expect(f.position.need).toBeCloseTo(26678.36, 1);
    });

    test("the loan's repayments are scheduled", () => {
        const loan = f.position.loans.find(entry => entry.source.name === "SBA Microloan")!;
        expect(loan.schedule.firstPayment).toBeCloseTo(470.05, 2);
        expect(loan.schedule.totalInterest).toBeCloseTo(1921.64, 1);
    });

    test("the Financial Forecast says, under the Cash-Flow Forecast, whether each loan's repayments are counted", () => {
        const notes = businessForecast(quillSessions).loanNotes;
        expect(notes.some(note => note.startsWith("SBA Microloan ("))).toBe(true);
        expect(notes[notes.length - 1]).toMatch(/^Only loans that are Approved/);
        const exported = businessForecastContent(quillSessions, "annual", 1);
        expect(exported.sections.map(entry => entry.title)).toContain("Loan Repayments");
    });

    test("the gap is found: $10,700 in hand against $26,678", () => {
        expect(f.position.availableNow).toBeCloseTo(10700, 6);
        expect(f.position.gap).toBeCloseTo(15978.36, 1);
        expect(f.position.signals.some(signal => signal.title === "Funding Gap")).toBe(true);
    });

    test("the $15,000 being sought still leaves cash short once it is repaid", () => {
        expect(f.position.sought).toMatchObject({ amount: 15000, lowestLabel: "Aug 2027" });
        expect(f.position.sought!.shortfall).toBeCloseTo(3477.99, 1);
        expect(f.position.signals.some(signal => signal.title === "Funding Being Sought Falls Short")).toBe(true);
    });

    test("the stress test: short as planned, and more so in every worse case", () => {
        const test = stressTest(f.revenuePage, f.financial, f.lines, f.legalEntity, f.format);
        expect(test.sought).toBe(15000);
        const short = Object.fromEntries(test.scenarios.map(scenario => [scenario.id, Math.round(scenario.shortfall)]));
        expect(short).toEqual({ planned: 3478, sales: 8247, delay: 20767, costs: 4809, late: 9949, downside: 35478 });
        expect(test.scenarios[0].lowestLabel).toBe("Aug 2027");
    });

    test("what it would take: any one of these closes the gap", () => {
        const take = whatItWouldTake(f.revenuePage, f.financial, f.lines, f.legalEntity, f.format);
        expect(take.holds).toBe(false);
        expect(Math.round(take.shortfall)).toBe(3478);
        expect(take.shortBy).toBe("Jun 2027");
        expect({ prices: take.prices, sales: take.sales, costs: take.costs, earlier: take.earlier })
            .toEqual({ prices: 21, sales: 23, costs: 29, earlier: 1 });
        // (One combined change only where no single one is enough: the funding doc, section 6.)
        expect(take.together).toBeNull();
    });

    test("before and after: the cash without any funding runs below the cash with it (Questions 20 s28)", () => {
        const outlook = sustainability(f.revenuePage, f.financial, f.lines, f.legalEntity, f.format, f.calculated);
        expect(outlook.withoutFundingTimeline).toHaveLength(outlook.revenueTimeline.length);
        outlook.withoutFundingTimeline.forEach((month, index) => expect(month.balance).toBeLessThanOrEqual(outlook.revenueTimeline[index].balance + 0.005));
        expect(Math.min(...outlook.withoutFundingTimeline.map(month => month.balance))).toBeLessThan(Math.min(...outlook.revenueTimeline.map(month => month.balance)));
    });

    test("what if: prices 30% higher close it; a $16,000 loan does not", () => {
        // 21% is what it takes (above); the what-if is 30%.
        const dearer = withWhatIf(f.revenuePage, { price: 30, volume: 0, delay: 0 }, f.financial.planStart);
        const priced = financialPosition(f.financial, f.lines, f.legalEntity, f.currency, f.format, dearer);
        expect(priced.gap).toBeCloseTo(12040.19, 1);
        expect(priced.sought!.shortfall).toBe(0);

        const bigger = {
            ...f.financial,
            funding: f.financial.funding.map(source => source.name === "SBA Microloan" ? { ...source, amount: "16000" } : source)
        };
        const borrowed = financialPosition(bigger, f.lines, f.legalEntity, f.currency, f.format, f.revenuePage);
        expect(borrowed.sought!.shortfall).toBeCloseTo(2666.01, 1);
    });


});

describe("Quillfield: the documents tie together", () => {

    const quill = JSON.parse(quillfieldText) as typeof example;
    const loadQuill = (number: number, id: string) =>
        InterviewSession.fromJSON(quill.systems[String(number)], frameworkRegistry.getFramework(id));
    const all = {
        identity: loadQuill(1, "identity"),
        brand: loadQuill(2, "brand"),
        business: loadQuill(3, "business"),
        strategy: loadQuill(4, "strategy"),
        organisationName: "Quillfield Automation"
    };
    const f = readFoundation(all);
    const planMd = new MarkdownExporter().toMarkdown(all.business, "Foundation", planExport(all));
    const count = (text: string, part: string) => text.split(part).length - 1;

    test("names the channels' journey stages as the page does, and their new channel names", () => {
        expect(planMd).toContain("Main Website");
        expect(planMd).toContain("Event / Talk");
        expect(planMd).toMatch(/Discover, Evaluation/);
        expect(planMd).not.toMatch(/Discovery, /);
        expect(planMd).toContain("Support & Follow Up");
    });

    test("negative cash is funding still to be found, and the balance sheet still balances", () => {
        const { forecast } = businessForecast(all);
        const sheet = (label: string) => forecast.balanceSheet.rows.find(entry => entry.label === label)!;
        const closing = forecast.cashFlow.rows.find(entry => entry.label === "Cash at end of period")!.values;
        // Quillfield's cash runs below zero in 2027.
        expect(Math.min(...closing)).toBeLessThan(0);
        closing.forEach((amount, index) => {
            expect(sheet("Cash").values[index]).toBeCloseTo(Math.max(0, amount), 6);
            expect(sheet("Cash shortfall (unfunded)").values[index]).toBeCloseTo(Math.max(0, -amount), 6);
            expect(sheet("Total assets").values[index]).toBeCloseTo(sheet("Total liabilities and equity").values[index], 6);
        });
        // The opening column balances too.
        expect(sheet("Total assets").opening).toBeCloseTo(sheet("Total liabilities and equity").opening!, 6);
        expect(sheet("Cash").opening).toBeCloseTo(10700, 6);
        expect(forecast.balanceSheet.rows.filter(row => row.heading).map(row => row.label))
            .toEqual(["Current assets", "Non-current assets", "Current liabilities", "Equity"]);
        const view = forecastView(forecast, "annual", 3);
        const balance = view.tables.find(table => table.title === "Balance Sheet")!;
        expect(balance.columns[0]).toBe("Opening (Aug 2026)");
        expect(balance.columns).toHaveLength(4);
    });

    test("profit kept in the business is Sustainability's monthly result", () => {
        // Without the one-time costs (which the profit and loss counts
        // when paid, and Sustainability leaves to the funding),
        // the two agree month by month.
        const onlyRecurring = readFoundation(all);
        // (A dated Per project card is a one-off payment, like a one-time cost: it is no part of the monthly result.)
        const lines = onlyRecurring.lines.filter(line => line.frequency !== "one-time" && line.frequency !== "per-project");
        const forecast = financialForecast(onlyRecurring.financial, onlyRecurring.revenuePage, lines, onlyRecurring.legalEntity, onlyRecurring.format);
        const outlook = sustainability(onlyRecurring.revenuePage, onlyRecurring.financial, lines, onlyRecurring.legalEntity, onlyRecurring.format);
        const after = forecast.profitKept!.rows.find(row => row.label === "Profit kept in the business")!.values;
        outlook.months.forEach((month, index) => expect(after[index]).toBeCloseTo(month.revenue - month.costs, 6));

        // With them, break even still falls in the same month: Aug 2027 (month 13 of a plan that starts in Aug 2026, with a registration; the costs start in Jan 2027, the sixth month).
        const full = businessForecast(all).forecast.profitKept!.rows.find(row => row.label === "Profit kept in the business")!.values;
        const costsStart = 5;
        expect(full.findIndex((amount, index) => index >= costsStart && amount >= 0) + 1).toBe(f.outlook.breakEvenMonth);
        expect(f.outlook.breakEvenMonth).toBe(13);
    });

    test("founders' pay is the owner's drawings in the plan and the canvas", () => {
        expect(planMd).toContain("Founder pay (owner's drawings): Jordan Ellis");
        expect(planMd).not.toContain("Salary: Jordan Ellis");
        expect(businessModelCanvasData(all).blocks.costs.join(" | ")).toContain("Founder pay (owner's drawings): Jordan Ellis");
    });

    test("the funding request reconciles", () => {
        expect(f.position.need - f.position.availableNow - f.position.confirmedFuture).toBeCloseTo(f.position.gap, 1);
        const request = planMd.slice(planMd.indexOf("Funding Request"));
        expect(request).toContain("Funding need: $26,678");
        expect(request).toContain("Available now: $10,700");
        expect(request).toContain("Funding gap: $15,978");
        expect(request).toContain("Amount sought: $15,000 (SBA Microloan)");
        expect(request).toContain("Still short after repayments: $3,478 at the lowest point, in Aug 2027");
        expect(request).toContain("| Total | $26,678 |");
    });

    test("with a grant sought instead of a loan, the funding request speaks of no repayments", () => {
        // The same $15,000 sought, as a grant: nothing is repaid.
        const asGrant = JSON.parse(quillfieldText.replace('"type": "microloan"', '"type": "grant"')) as typeof example;
        const business = InterviewSession.fromJSON(asGrant.systems["3"], frameworkRegistry.getFramework("business"));
        const md = new MarkdownExporter().toMarkdown(business, "Foundation", planExport({ ...all, business }));
        // The Funding Request section only, up to the next section.
        const from = md.indexOf("Funding Request\n");
        const request = md.slice(from, md.indexOf("\n## ", from + 1));
        expect(request).not.toMatch(/\brepaid\b|\brepayments included\b/);
        expect(request).not.toContain("Still short after repayments");
        expect(request).toMatch(/Still short with the funding sought: (\$[\d,]+ at the lowest point, in \w+ \d{4}, even with the funding sought|Nothing: with the funding sought, cash stays above zero)/);
    });

    test("the Current Situation draft says the market and the competition, each Segment (Questions 21, sections 2.3 and 10)", () => {
        const draft = currentSituationDraft(all);
        expect(draft).toContain("The market for NYC Service Firms is growing.");
        expect(draft).toContain("We have named 5 competitors for NYC Service Firms. We stand out for making things easy.");
    });

    test("SW2 offers each quadrant the suggestions its answers support (Questions 21, sections 2.3 and 10)", () => {
        const suggestions = strategySwotSuggestions(all);
        expect(suggestions.weaknesses).toContain("Funding gap of $15,978");
        expect(suggestions.strengths.some(line => line.startsWith("Your chosen point of difference: "))).toBe(true);
        // (Each line once, in every quadrant.)
        for (const lines of Object.values(suggestions)) expect(new Set(lines).size).toBe(lines.length);
    });

    test("the Funding Request says the contingency funds the Funding tile showed, from the Global Settings (Questions 20, section 14)", () => {
        const settings = (quill as unknown as { globalSettings?: unknown }).globalSettings;
        const md = new MarkdownExporter().toMarkdown(all.business, "Foundation", fundingRequest({ ...all, globalSettings: settings }));
        expect(md).toContain("### Cash to Raise Before the Opening");
        expect(md).toMatch(/| Startup Contingency Fund | $[d,]+ |/);
        expect(md).toContain("### Operational Contingency Fund");
        expect(md).toMatch(/Months to reach the target:/);
        // Without an Opening Date there is nothing before the opening to say.
        expect(new MarkdownExporter().toMarkdown(all.business, "Foundation", fundingRequest(all))).not.toContain("Cash to Raise Before the Opening");
    });

    test("the Financial Plan's Funding Need has a Loan repayments column only while a loan is recorded", () => {
        const asGrant = JSON.parse(quillfieldText.replace('"type": "microloan"', '"type": "grant"')) as typeof example;
        const business = InterviewSession.fromJSON(asGrant.systems["3"], frameworkRegistry.getFramework("business"));
        const head = "| Month | Running costs | Costs of sales | Loan repayments |";
        expect(new MarkdownExporter().toMarkdown(all.business, "Foundation", financialPlan(all))).toContain(head);
        expect(new MarkdownExporter().toMarkdown(business, "Foundation", financialPlan({ ...all, business }))).not.toContain(head);
    });

    test("the plan runs in the standard order: the request, then the financials, then the Appendix", () => {
        const titles = [...planMd.matchAll(/^## [0-9]+\. (.+)$/gm)].map(match => match[1]);
        expect(titles).toEqual(["Executive Summary", "Company Description", "Market Analysis", "Products and Services",
            "Marketing and Sales", "Operations", "Management and Organisation", "Strategy and Milestones", "Risks",
            "Financial Documents", "Appendix", "Financial Appendix A: Funding Request",
            "Financial Appendix A: Funding Request, Financial Projections", "Financial Appendix B: Financial Plan",
            "Financial Appendix B: Financial Plan, Each Offering's Economics",
            "Financial Appendix B: Financial Plan, Costs in Full"]);
        const part = (title: string) => {
            const from = planMd.indexOf(title);
            const next = planMd.slice(from + 1).search(/^## [0-9]+\. /m);
            return planMd.slice(from, next < 0 ? undefined : from + 1 + next);
        };
        // The legal structure under Management, the licences under Operations.
        expect(part("## 7. Management and Organisation")).toContain("### Legal Structure");
        expect(part("## 7. Management and Organisation")).toContain("Legal form: Sole Proprietorship");
        expect(part("## 6. Operations")).toContain("### Licences and Registrations");
        expect(part("## 2. Company Description")).not.toContain("Legal Structure");
        // What the answers do not collect is left out, never made up.
        expect(part("## 4. Products and Services")).not.toContain("Intellectual Property and Product Lifecycle");
        expect(planMd).not.toContain("Not covered by the Foundation answers.");
        // Each founder's profile is, from the Founders Profile.
        expect(part("## 7. Management and Organisation")).toContain("### Founder Profiles");
        expect(part("## 7. Management and Organisation")).not.toContain("Experience and CVs");
    });

    test("the funding request states its terms, debt and equity, period and repayment", () => {
        const request = planMd.slice(planMd.indexOf("## 12. Financial Appendix A: Funding Request"), planMd.indexOf("## 13. "));
        expect(request).toContain("| Source | Type | Amount | Status | Received | Terms |");
        expect(request).toContain("| SBA Microloan | Microloan | $15,000 | Requested / Applied | $0 | 8% a year, fixed, 36 monthly repayments of $470 from Mar 2027 |");
        expect(request).toContain("**Debt and equity:** Debt: $15,000, equity and owner's capital: $10,700");
        expect(request).toContain("**Period covered:** The plan's 36 months, Aug 2026 – Jul 2029.");
        expect(request).toContain("**Repayment:** SBA Microloan: repaid from the business's cash over 36 repayments, the last in Feb 2030.");
    });

    test("the projections: Year 1 by quarter, the later years by year, capital expenditure and assumptions", () => {
        const projections = planMd.slice(planMd.indexOf("## 13. Financial Appendix A: Funding Request, Financial Projections"), planMd.indexOf("## 14. "));
        const headings = [...projections.matchAll(/^### (.+)$/gm)].map(match => match[1]);
        expect(headings).toEqual(["Profit & Loss", "Profit Kept in the Business", "Owners' Own Contributions", "Balance Sheet", "Cash Flow", "Capital Expenditure", "Assumptions"]);
        expect(projections).toContain("| USD | Q1 | Q2 | Q3 | Q4 | Year 1 | Year 2 | Year 3 |");
        expect(projections).toContain("**Periods:** Q1: Aug – Oct 2026, Q2: Nov 2026 – Jan 2027, Q3: Feb – Apr 2027, Q4: May – Jul 2027, Year 2: Aug 2027 – Jul 2028, Year 3: Aug 2028 – Jul 2029.");
        expect(projections).toContain("They are not extended to five years");
        // The drawings are not in the profit and loss; the reconciliation below it ties to Page 5.
        const pl = projections.slice(projections.indexOf("### Profit & Loss"), projections.indexOf("### Profit Kept"));
        expect(pl).not.toMatch(/drawings/i);
        expect(projections).toContain("| Less: owner's drawings | $0 | -$4,500 | -$13,500 | -$13,500 | -$31,500 | -$54,000 | -$54,000 |");
        expect(projections).toContain("the result Sustainability shows as revenue less costs");
        // The $450 video kit and the $60 webcam and headset.
        expect(projections).toContain("| Purchase of equipment | $0 | -$60 | -$450 | $0 | -$510 | $0 | $0 |");
        expect(projections).toContain("| Total capital expenditure | $0 | $60 | $450 | $0 | $510 | $0 | $0 |");
        expect(projections).toContain("- There is no income tax at business level: as a pass-through business");
    });

    test("the plan carries every saved answer the review asked for", () => {
        const at = (title: string) => planMd.slice(planMd.indexOf(title));
        // The cover.
        expect(planMd).toMatch(/Prepared: [A-Z][a-z]{2} [0-9]{4}/);
        expect(planMd).toContain("Website: quillfieldautomation.com");
        // Financial Projections, with the drawings line.
        expect(at("Financial Projections")).toContain("### Profit & Loss");
        expect(at("Financial Projections")).toContain("### Profit Kept in the Business");
        expect(at("Financial Projections")).toContain("| Profit kept in the business |");
        expect(at("Financial Projections")).toContain("### Balance Sheet");
        // Strategy.
        expect(planMd).toContain("| Internal | • Founder with hands-on automation");
        expect(planMd).toContain("### Key Performance Indicators");
        expect(planMd).toContain("| Confirmed funding | $0 | $15,000 | Monthly | Jordan Ellis |");
        expect(planMd).toContain("### Roadmap");
        expect(planMd).toContain("| 1. Financial Stability | Close the funding gap");
        expect(planMd).toContain("### Current Situation");
        // Identity and legal.
        expect(planMd).toContain("### Manifesto");
        expect(planMd).toContain("Tax identification number (EIN): 93-4567812");
        expect(planMd).toContain("Formation date: Aug 2026");
        // The address's lines (street, city, ZIP), then the state and the country.
        expect(planMd).toContain("120 Clinton Street, Suite 3R, Brooklyn, 11201, New York, United States of America");
        expect(planMd).toContain("| Jordan Ellis | 100% | $10,700 | Founder & Automation Consultant, Solutions Architect | Full-time (about 38 hours a week) | $4,500 a month (owner's drawings) |");
        expect(planMd).toContain("| Full-time (about 38 hours a week) | $4,500 a month (owner's drawings) |");
        // Brand & Voice under Marketing and Sales; the style guide in the Appendix.
        const marketing = planMd.slice(planMd.indexOf("## 5. Marketing and Sales"), planMd.indexOf("## 6. Operations"));
        expect(marketing).toContain("### Brand & Voice");
        expect(marketing).toContain("#### Body Language");
        expect(planMd).not.toMatch(/^## [0-9]+[.] Brand$/m);
        expect(at("## 11. Appendix")).toContain("### Brand Style Guide");
        expect(at("## 16. Financial Appendix B: Financial Plan, Costs in Full")).toContain("### Costs");
        // (Each Offering's Economics, before the costs in full: Questions 20, 15.4.)
        expect(at("## 15. Financial Appendix B: Financial Plan, Each Offering's Economics")).toMatch(/Offering | Price | Direct cost | Contribution | Full cost | Margin | Sales a month/);
        // Products with their prices.
        expect(planMd).toContain("| $2,500 per project | Project / Contract |");
        expect(planMd).toContain("| $1,200 per client a month | Subscription / Retainer |");
    });

    test("the forecast exports as a document", () => {
        const md = new MarkdownExporter().toMarkdown(all.business, "Foundation", businessForecastContent(all, "annual", 3));
        expect(md).toContain("# Financial Forecast: Quillfield Automation");
        expect(md).toContain("## 1. Profit & Loss Forecast");
        expect(md).toContain("## 2. Profit Kept in the Business");
        expect(md).toContain("| Profit kept in the business |");
        expect(md).toContain("| Cash shortfall (unfunded) |");
        expect(md).toContain("| Income tax | None at business level |");
        expect(md).not.toContain("-$0");
    });

    test("the canvas: crucial work, resources by kind, streams by segment", () => {
        const { blocks } = businessModelCanvasData(all);
        const everything = Object.values(blocks).flat();
        everything.forEach(entry => expect(entry, entry).not.toContain(") ("));
        // A few short items a block: the partners by kind, the channels by kind, the costs by main group (Questions 20, section 9).
        expect(blocks.partners.map(entry => entry.split(":")[0])).toEqual(["Professionals", "Providers"]);
        expect(blocks.partners.join(" ")).toContain("Developer (Automation Build)");
        expect(blocks.channels).toContain("Social Media: LinkedIn");
        expect(blocks.activities).toEqual(["Deliver AI Workflow Audit", "Deliver Automation Build", "Deliver Automation Care Retainer",
            "Marketing and sales through social media, website, email and 7 more"]);
        // The relationships are their own block, not repeated as activities.
        expect(blocks.activities.join(" ")).not.toMatch(/Support|Assistance|^Run /);
        expect(blocks.activities.join(" ")).not.toContain("Set up bookkeeping");
        expect(planMd).toContain("### Launch and Setup Tasks");
        expect(planMd).toContain("Set up bookkeeping");
        const resources = blocks.resources.join(" ");
        // Strategyzer's four kinds, with the software as its essentials.
        expect(blocks.resources.map(entry => entry.split(":")[0])).toEqual(["Human", "Physical", "Physical (systems)", "Intellectual", "Financial"]);
        // The equipment under Physical; the software as its essentials, the Offerings' own first (the website, booking and email), then how many more
        // (owner, 2026-12-14: compared with real published canvases, a few items a block).
        expect(resources).toContain("Physical: Laptop, 27-inch monitor, Webcam and headset, Video kit");
        expect(resources).toContain("Physical (systems): Squarespace Core, Calendly Standard, Mailchimp Standard and 10 more");
        expect(resources).toContain("Intellectual: the Quillfield Automation brand, the website quillfieldautomation.com");
        expect(resources).toContain("Financial: $10,700 in hand, $15,000 sought (SBA Microloan)");
        expect(resources).not.toMatch(/Electricity|AI usage|Coworking Space/);
        expect(blocks.costs).toContain("Founder pay (owner's drawings): Jordan Ellis ($4,500 a month)");
        // $45 of running costs on each month’s retainer (the card or ACH fee is a calculated percent of revenue now, not a cost per unit).
        expect(blocks.costs.filter(entry => entry.startsWith("Costs of each sale: "))).toHaveLength(1);
        expect(blocks.costs.join(" ")).toContain("$45 per client a month (Automation Care Retainer)");
        // The audit’s $40 of AI usage (the payment fees and the referral fees are calculated percents of the audit’s revenue).
        expect(blocks.costs.join(" ")).toContain("$40 per project (AI Workflow Audit)");
        expect(blocks.costs.join(" ")).not.toMatch(/[.][0-9][0-9]/);
        expect(blocks.revenue).toContain("AI Workflow Audit (NYC Service Firms): $2,500 per project, one-time");
        expect(blocks.revenue).toContain("Automation Care Retainer (NYC Service Firms): $1,200 per client a month, recurring");
        expect(blocks.revenue.join(" ")).not.toContain("×");
        // One segment: the relationships need not name it.
        expect(blocks.relationships).toContain("AI Workflow Audit: Personal Assistance");
        // One segment (Lumen) too: the relationships need not name it.
        expect(businessModelCanvasData(sessions).blocks.relationships)
            .toContain("Needle Weaving Workshops: Community");
        const content = businessModelCanvas(all, "Deliver Value");
        expect(content.capability).toBe("Deliver Value");
        expect(content.canvas).toHaveLength(9);
        const md = new MarkdownExporter().toMarkdown(all.business, "Deliver Value", content);
        expect(md).toContain("| Key Partners | Key Activities | Value Propositions | Customer Relationships | Customer Segments |");
        expect(md).toContain("| Cost Structure | Revenue Streams |");
    });

    test("the documents' formatting: whole amounts, one date format, bold labels", () => {
        // Whole amounts: no cents anywhere in the plan.
        expect(planMd).not.toMatch(/\$[0-9,]+\.[0-9]{2}/);
        // "Jan 2027", never "January 2027".
        expect(planMd).not.toMatch(/(January|February|March|April|June|July|August|September|October|November|December) 20[0-9]{2}/);
        expect(planMd).toContain("**Mission:**");
        expect(planMd).toContain("#### Values");
        expect(planMd).toContain("#### Principles");
        expect(planMd).toContain("#### Customer Profiles");
        expect(planMd).toContain("#### Competitors");
        expect(planMd).toContain("| Competitor | Type | Strengths and weaknesses | Insights |");
        // Funds run out before break even: no buffer, said so.
        expect(planMd).toContain("Sustainability buffer: None");
        expect(planMd).toContain("$1,200 / client a month");
        // (The $120 formation fee is inside the plan now: the plan starts with the registration, so nothing is "paid before the plan".)
        expect(planMd).toContain("Available Now: $10,700");
        // Segment names lower-case mid-sentence.
        expect(planMd).toContain("to NYC Service Firms.");
        expect(planMd).toContain("### For NYC Service Firms");
        // The costs, by group, with subtotals and a total, without their source.
        const appendix = planMd.slice(planMd.indexOf("## 16. Financial Appendix B: Financial Plan, Costs in Full"));
        expect(appendix).toContain("#### Establishment");
        expect(appendix).toContain("| Subtotal | $630 one-time |");
        expect(appendix).toContain("**Total:** $630 one-time, $5,320 a month");
        expect(appendix).not.toContain("| Source |");
        // The Roadmap numbers each Theme's Objectives from 1.
        expect(planMd).toContain("| 1. Financial Stability | 1. Close the funding gap (Jan 2027 – Jun 2027)<br>2. Reach monthly break even");
    });

    test("the forecast tables: no all-zero lines, year subtotals by month", () => {
        const { forecast } = businessForecast(all);
        const annual = forecastView(forecast, "annual", 3);
        annual.tables.forEach(table => table.rows
            .filter(row => !row.heading && !row.total && row.text === undefined)
            .forEach(row => expect(row.values.some(amount => Math.abs(amount) > 0.005), row.label).toBe(true)));
        expect(annual.tables.map(table => table.title))
            .toEqual(["Profit & Loss Forecast", "Profit Kept in the Business", "Owners' Own Contributions", "Balance Sheet", "Cash-Flow Forecast"]);
        const byTitle = (view: typeof annual, title: string) => view.tables.find(table => table.title === title)!;
        expect(byTitle(annual, "Cash-Flow Forecast").rows.some(row => row.label === "Interest paid")).toBe(false);
        const monthly = forecastView(forecast, "monthly", 2);
        expect(monthly.columns).toHaveLength(26);
        expect(monthly.columns[12]).toBe("Year 1");
        expect(byTitle(monthly, "Cash-Flow Forecast").subtotalColumns).toEqual([12, 25]);
        expect(byTitle(monthly, "Balance Sheet").subtotalColumns).toEqual([13, 26]);
        const receipts = byTitle(monthly, "Cash-Flow Forecast").rows.find(row => row.label === "Receipts from customers")!.values;
        expect(receipts[12]).toBeCloseTo(receipts.slice(0, 12).reduce((a, b) => a + b, 0), 6);
    });

    test("each financial signal is said once, and capacity once", () => {
        expect(count(planMd, "Funding Dependency:")).toBe(1);
        expect(count(planMd, "Financial Risk:")).toBeLessThanOrEqual(2);
        expect(count(planMd, "The founders' hours the expected sales need")).toBe(1);
        expect(planMd).toContain("### Capacity");
    });

    test("Risks names the SWOT's weaknesses and threats themselves", () => {
        const swot = planMd.slice(planMd.indexOf("### SWOT Analysis"), planMd.indexOf("### Strategic Themes"));
        expect(swot).toContain("Larger agencies packaging low-cost automation offers for small firms");
        expect(swot).toContain("A single founder's capacity limits how many builds can run at once");

        const risks = planMd.slice(planMd.indexOf("## 9. Risks"), planMd.indexOf("## 10. Financial Documents"));
        expect(risks).not.toContain("See SWOT");
        expect(risks).toContain("### Internal Weaknesses");
        expect(risks).toContain("### External Threats");
        expect(risks).toContain("Larger agencies packaging low-cost automation offers for small firms");
        expect(risks).toContain("A single founder's capacity limits how many builds can run at once");
        // What is not in the SWOT stays: the financial signals.
        expect(risks).toContain("### Financial Signals");
        expect(risks).toContain("Funding Dependency:");
    });

    test("the Financial Forecast PDF/Markdown is landscape, and a wide monthly forecast is one table per year", () => {
        const monthly = businessForecastContent(all, "monthly", 3);
        expect(monthly.landscape).toBe(true);
        expect(monthly.sections.map(entry => entry.title)).toEqual([
            "Profit & Loss Forecast: Year 1", "Profit & Loss Forecast: Year 2", "Profit & Loss Forecast: Year 3",
            "Profit Kept in the Business: Year 1", "Profit Kept in the Business: Year 2", "Profit Kept in the Business: Year 3",
            "Owners' Own Contributions: Year 1", "Owners' Own Contributions: Year 2", "Owners' Own Contributions: Year 3",
            "Balance Sheet: Year 1", "Balance Sheet: Year 2", "Balance Sheet: Year 3",
            "Cash-Flow Forecast: Year 1", "Cash-Flow Forecast: Year 2", "Cash-Flow Forecast: Year 3",
            "Loan Repayments", "Notes"
        ]);
        // Every split table's own table block has one column per month
        // plus its year subtotal (the Balance Sheet's Year 1 also
        // carries the Opening column, once).
        const table = (title: string) => monthly.sections.find(entry => entry.title === title)!.blocks[0] as { kind: "table"; headers: string[] };
        expect(table("Cash-Flow Forecast: Year 1").headers).toHaveLength(1 + 13);
        expect(table("Cash-Flow Forecast: Year 2").headers).toHaveLength(1 + 13);
        expect(table("Balance Sheet: Year 1").headers).toHaveLength(1 + 14);
        expect(table("Balance Sheet: Year 2").headers).toHaveLength(1 + 13);

        // A single plan year is already narrow enough: left as one table.
        const oneYear = businessForecastContent(all, "monthly", 1);
        expect(oneYear.sections.map(entry => entry.title)).toEqual([
            "Profit & Loss Forecast", "Profit Kept in the Business", "Owners' Own Contributions", "Balance Sheet", "Cash-Flow Forecast", "Loan Repayments", "Notes"
        ]);

        // The annual view is narrow regardless of plan length: never split.
        const annual = businessForecastContent(all, "annual", 3);
        expect(annual.landscape).toBe(true);
        expect(annual.sections.map(entry => entry.title)).toEqual([
            "Profit & Loss Forecast", "Profit Kept in the Business", "Owners' Own Contributions", "Balance Sheet", "Cash-Flow Forecast", "Loan Repayments", "Notes"
        ]);
    });

    test("splitMonthlyTableByYear keeps the Opening column with Year 1 only, and each year's own subtotal", () => {
        const { forecast } = businessForecast(all);
        const view = forecastView(forecast, "monthly", 2);
        const cashFlow = view.tables.find(table => table.title === "Cash-Flow Forecast")!;
        const balanceSheet = view.tables.find(table => table.title === "Balance Sheet")!;

        const cashParts = splitMonthlyTableByYear(cashFlow);
        expect(cashParts).toHaveLength(2);
        expect(cashParts[0].columns).toEqual(cashFlow.columns.slice(0, 13));
        expect(cashParts[0].subtotalColumns).toEqual([12]);
        expect(cashParts[1].columns).toEqual(cashFlow.columns.slice(13, 26));
        expect(cashParts[1].subtotalColumns).toEqual([12]);
        const receiptsYear1 = cashParts[0].rows.find(row => row.label === "Receipts from customers")!.values;
        const receiptsYear1FromFull = cashFlow.rows.find(row => row.label === "Receipts from customers")!.values.slice(0, 13);
        expect(receiptsYear1).toEqual(receiptsYear1FromFull);

        const sheetParts = splitMonthlyTableByYear(balanceSheet);
        expect(sheetParts[0].columns[0]).toBe("Opening (Aug 2026)");
        expect(sheetParts[1].columns[0]).not.toBe("Opening (Aug 2026)");

        // A table already one plan year comes back unchanged.
        expect(splitMonthlyTableByYear(forecastView(forecast, "monthly", 1).tables[0])).toEqual([forecastView(forecast, "monthly", 1).tables[0]]);
    });

});

describe("the forecast statements' structure", () => {

    const quill = JSON.parse(quillfieldText) as typeof example;
    const loadQuill = (number: number, id: string) =>
        InterviewSession.fromJSON(quill.systems[String(number)], frameworkRegistry.getFramework(id));
    const quillSessions = {
        ...sessions,
        identity: loadQuill(1, "identity"),
        business: loadQuill(3, "business"),
        organisationName: "Quillfield Automation"
    };
    const examples: [string, typeof sessions][] = [["Lumen", sessions], ["Quillfield", quillSessions]];

    type Row = { label: string; total?: boolean; heading?: boolean; values: number[]; opening?: number };
    /** The rows under each heading, and the total that closes them. */
    const sections = (rows: Row[]) => {
        const found: { title: string; lines: Row[]; total: Row }[] = [];
        rows.forEach((row, index) => {
            if (!row.heading) {
                return;
            }
            const rest = rows.slice(index + 1);
            const end = rest.findIndex(entry => entry.total || entry.heading);
            found.push({ title: row.label, lines: rest.slice(0, end), total: rest[end] });
        });
        return found;
    };
    const added = (rows: Row[], index: number) => rows.reduce((sum, row) => sum + row.values[index], 0);

    test.each(examples)("%s: the cash flow's activities each add up, and together make the net change in cash", (_, which) => {
        const { forecast } = businessForecast(which);
        const rows = forecast.cashFlow.rows;
        const row = (label: string) => rows.find(entry => entry.label === label)!;
        const activities = sections(rows);
        expect(activities[0].title).toBe("Operating activities");
        expect(activities.every(entry => /^(Operating|Investing|Financing) activities$/.test(entry.title))).toBe(true);
        forecast.months.forEach((_month, index) => {
            activities.forEach(activity => expect(activity.total.values[index], activity.title)
                .toBeCloseTo(added(activity.lines, index), 6));
            expect(row("Net change in cash").values[index]).toBeCloseTo(added(activities.map(entry => entry.total), index), 6);
            expect(row("Cash at end of period").values[index])
                .toBeCloseTo(row("Cash at start of period").values[index] + row("Net change in cash").values[index], 6);
        });
        // Money out is negative: the drawings, repayments and equipment.
        rows.filter(entry => /^(Owner's drawings|Loan repayments|Purchase of equipment|Deposits paid|Interest paid)$/.test(entry.label))
            .forEach(entry => entry.values.forEach(amount => expect(amount, entry.label).toBeLessThanOrEqual(0)));
    });

    test("equipment and deposits are investing; capital, loans and drawings financing", () => {
        const lumen = businessForecast(sessions).forecast.cashFlow.rows.map(row => row.label);
        const under = (rows: string[], heading: string, label: string) => {
            const from = rows.indexOf(heading);
            const to = rows.findIndex((entry, index) => index > from && entry.startsWith("Net cash"));
            return rows.indexOf(label) > from && rows.indexOf(label) < to;
        };
        expect(under(lumen, "Investing activities", "Purchase of equipment")).toBe(true);
        expect(under(lumen, "Investing activities", "Deposits paid")).toBe(true);
        expect(under(lumen, "Financing activities", "Loan repayments")).toBe(true);
        expect(under(lumen, "Operating activities", "Grants received")).toBe(true);
        expect(under(lumen, "Operating activities", "Interest paid")).toBe(true);
        const quillCash = businessForecast(quillSessions).forecast.cashFlow.rows;
        expect(under(quillCash.map(row => row.label), "Financing activities", "Owner's drawings")).toBe(true);
        // The $450 video kit and the $60 webcam and headset are investing, not operating payments.
        expect(quillCash.find(row => row.label === "Purchase of equipment")!.values.reduce((a, b) => a + b, 0)).toBeCloseTo(-510, 6);
    });

    test.each(examples)("%s: the balance sheet is classified, its groups add up, and it balances", (_, which) => {
        const { forecast } = businessForecast(which);
        const rows = forecast.balanceSheet.rows;
        const row = (label: string) => rows.find(entry => entry.label === label);
        const groups = sections(rows);
        const total = (label: string) => groups.find(entry => entry.total.label === label)?.total;
        // Every month, and the Opening column (-1).
        const columns = [...forecast.months.map((_month, index) => index), -1];
        const at = (entry: Row | undefined, index: number) => !entry ? 0 : index < 0 ? entry.opening ?? 0 : entry.values[index];
        columns.forEach(index => {
            groups.forEach(group => expect(at(group.total, index), group.title)
                .toBeCloseTo(group.lines.reduce((sum, line) => sum + at(line, index), 0), 6));
            expect(at(row("Total assets"), index))
                .toBeCloseTo(at(total("Total current assets"), index) + at(total("Total non-current assets"), index), 6);
            expect(at(row("Total liabilities"), index))
                .toBeCloseTo(at(total("Total current liabilities"), index) + at(total("Total non-current liabilities"), index), 6);
            expect(at(row("Total liabilities and equity"), index))
                .toBeCloseTo(at(row("Total liabilities"), index) + at(total("Total equity"), index), 6);
            expect(at(row("Total assets"), index)).toBeCloseTo(at(row("Total liabilities and equity"), index), 6);
        });
    });

    test("a loan's next 12 months of repayments are current, the rest non-current", () => {
        const { forecast } = businessForecast(sessions);
        const sheet = (label: string) => forecast.balanceSheet.rows.find(entry => entry.label === label)!;
        const repaid = forecast.cashFlow.rows.find(entry => entry.label === "Loan repayments")!.values.map(amount => -amount);
        // Lumen's £25,000 Start Up Loan runs 60 months: both parts show.
        expect(sheet("Loans: due within 12 months").values[0]).toBeCloseTo(repaid.slice(1, 13).reduce((a, b) => a + b, 0), 6);
        expect(sheet("Loans: due after 12 months").values[0]).toBeGreaterThan(0);
        expect(sheet("Loans: due within 12 months").opening! + sheet("Loans: due after 12 months").opening!).toBeCloseTo(25000, 6);
    });

    test.each(examples)("%s: the profit and loss runs by nature down to profit before tax, then its income tax", (name, which) => {
        const { forecast } = businessForecast(which);
        const rows = forecast.profitAndLoss.rows;
        const row = (label: string) => rows.find(entry => entry.label === label);
        const expenses = sections(rows).find(entry => entry.title === "Operating expenses")!;
        expect(expenses.total.label).toBe("Total operating expenses");
        expect(expenses.lines.some(line => /Establishment|Operating costs|Offering costs/.test(line.label))).toBe(false);
        forecast.months.forEach((_month, index) => {
            expect(expenses.total.values[index]).toBeCloseTo(added(expenses.lines, index), 6);
            expect(row("Operating profit")!.values[index])
                .toBeCloseTo(row("Gross profit")!.values[index] - expenses.total.values[index], 6);
            expect(row("Profit before tax")!.values[index]).toBeCloseTo(row("Operating profit")!.values[index] +
                (row("Other income (grants)")?.values[index] ?? 0) - (row("Finance costs (loan interest)")?.values[index] ?? 0), 6);
        });
        // Lumen (a UK Ltd) at a 19% rate on profit, named Corporation tax (HMRC); Quillfield (a sole proprietorship) pass-through, Income tax.
        const taxName = name === "Lumen" ? "Corporation tax" : "Income tax";
        expect(rows.slice(-2).map(entry => entry.label)).toEqual([taxName, "Net profit"]);
        expect(row(taxName)!.text).toBe(name === "Lumen" ? undefined : "None at business level");
    });

    test("Quillfield: profit, less the owner's drawings, is the profit kept in the business", () => {
        const { forecast } = businessForecast(quillSessions);
        const kept = forecast.profitKept!;
        const line = (label: string) => kept.rows.find(entry => entry.label === label)!.values;
        const profit = forecast.profitAndLoss.rows.find(entry => entry.label === "Profit before tax")!.values;
        // The plan starts in Aug 2026 (the formation fee); the owner's drawings begin with the founder's pay, in Jan 2027.
        const paid = forecast.months.indexOf("Jan 2027");
        expect(paid).toBe(5);
        forecast.months.forEach((_month, index) => {
            const drawings = index < paid ? 0 : -4500;
            expect(line("Profit for the period (before tax)")[index]).toBeCloseTo(profit[index], 6);
            expect(line("Less: owner's drawings")[index]).toBeCloseTo(drawings, 6);
            expect(line("Profit kept in the business")[index]).toBeCloseTo(profit[index] + drawings, 6);
        });
        // By plan year too, directly below the profit and loss.
        const annual = forecastView(forecast, "annual", 3);
        expect(annual.tables[1].title).toBe("Profit Kept in the Business");
        expect(annual.tables[1].rows.find(entry => entry.label === "Less: owner's drawings")!.values).toEqual([-31500, -54000, -54000]);
    });

    test("the quarterly view: four quarters and the year, adding up to the annual figures", () => {
        const { forecast } = businessForecast(quillSessions);
        const quarterly = forecastView(forecast, "quarterly", 3);
        const annual = forecastView(forecast, "annual", 3);
        expect(quarterly.columns.slice(0, 5)).toEqual(["Q1 (Aug – Oct 2026)", "Q2 (Nov 2026 – Jan 2027)", "Q3 (Feb – Apr 2027)", "Q4 (May – Jul 2027)", "Year 1"]);
        expect(quarterly.columns).toHaveLength(15);
        const pl = (view: typeof annual) => view.tables[0].rows.find(row => row.label === "Revenue")!.values;
        expect(pl(quarterly)[4]).toBeCloseTo(pl(quarterly).slice(0, 4).reduce((a, b) => a + b, 0), 6);
        expect(pl(quarterly)[9]).toBeCloseTo(pl(annual)[1], 6);
        const sheet = (view: typeof annual) => view.tables.find(table => table.title === "Balance Sheet")!
            .rows.find(row => row.label === "Total assets")!.values;
        // A balance takes the quarter's last month: Q4 is the year's end.
        expect(sheet(quarterly)[4]).toBeCloseTo(sheet(quarterly)[5], 6);
        expect(sheet(quarterly)[5]).toBeCloseTo(sheet(annual)[1], 6);

        // The plan's view: Year 1 by quarter, then by year.
        const plan = forecastView(forecast, "quarterly", 3, { quarterlyYears: 1 });
        expect(plan.columns).toEqual(["Q1 (Aug – Oct 2026)", "Q2 (Nov 2026 – Jan 2027)", "Q3 (Feb – Apr 2027)", "Q4 (May – Jul 2027)", "Year 1",
            "Year 2 (Aug 2027 – Jul 2028)", "Year 3 (Aug 2028 – Jul 2029)"]);
        expect(plan.tables[0].subtotalColumns).toEqual([4]);
        expect(pl(plan).slice(4)).toEqual(pl(annual));

        // Its document splits by year, like the monthly one.
        const content = businessForecastContent(quillSessions, "quarterly", 2);
        expect(content.sections[0].title).toBe("Profit & Loss Forecast: Year 1");
        expect(content.systemName).toContain("quarterly");
    });

});

describe("income tax in the forecast", () => {

    const quill = JSON.parse(quillfieldText) as typeof example;
    const loadQuill = (number: number, id: string) =>
        InterviewSession.fromJSON(quill.systems[String(number)], frameworkRegistry.getFramework(id));
    /** An example's sessions with the Financial Foundation's income tax set. */
    const taxed = (which: "Lumen" | "Quillfield", incomeTax: string, incomeTaxRate = "") => {
        const business = which === "Lumen"
            ? InterviewSession.fromJSON(example.systems["3"], frameworkRegistry.getFramework("business"))
            : loadQuill(3, "business");
        const section = business.getFramework().sections.find(candidate => candidate.answer?.type === AnswerType.FinancialFoundation)!;
        business.saveResponse(section.number, { ...(business.getResponse(section.number) as object), incomeTax, incomeTaxRate });
        return which === "Lumen"
            ? { ...sessions, business }
            : { ...sessions, identity: loadQuill(1, "identity"), business, organisationName: "Quillfield Automation" };
    };
    type Row = { label: string; values: number[]; text?: string; opening?: number };
    const rowOf = (rows: Row[], label: string) => rows.find(entry => entry.label === label);
    const yearTotals = (values: number[]) =>
        Array.from({ length: Math.ceil(values.length / 12) }, (_, year) =>
            values.slice(year * 12, year * 12 + 12).reduce((a, b) => a + b, 0));
    const added = (values: number[]) => values.reduce((a, b) => a + b, 0);

    test("saved answers without it load as not chosen, and the page asks for it", () => {
        const value = asFinancialFoundationValue({ planYears: "3" });
        expect(value.incomeTax).toBe("");
        expect(value.incomeTaxRate).toBe("");
        expect(asFinancialFoundationValue({ incomeTax: "bogus" }).incomeTax).toBe("");
        const section = sessions.business.getFramework().sections.find(candidate => candidate.answer?.type === AnswerType.FinancialFoundation)!;
        const saved = sessions.business.getResponse(section.number) as object;
        expect(financialFoundationSectionsEmpty({ ...saved, incomeTax: "pass-through" })[0]).toBe(false);
        expect(financialFoundationSectionsEmpty({ ...saved, incomeTax: "" })[0]).toBe(true);
        expect(financialFoundationSectionsEmpty({ ...saved, incomeTax: "rate", incomeTaxRate: "" })[0]).toBe(true);
        expect(financialFoundationSectionsEmpty({ ...saved, incomeTax: "rate", incomeTaxRate: "19" })[0]).toBe(false);
    });

    test("not chosen yet: the statements stay before tax, and say so", () => {
        const { forecast } = businessForecast(taxed("Lumen", ""));
        expect(rowOf(forecast.profitAndLoss.rows, "Corporation tax")).toMatchObject({ text: "Not chosen yet" });
        expect(forecast.notes.join(" ")).toContain("Income tax is not included: no income tax basis has been chosen in Settings.");
        expect(forecast.notes.join(" ")).not.toMatch(/income tax[^.]*not estimated/i);
    });

    test("not chosen yet: the statements are as they were before income tax was asked", () => {
        // Lumen's answers as saved before the question existed: no incomeTax keys at all.
        const legacy = taxed("Lumen", "");
        const section = legacy.business.getFramework().sections.find(candidate => candidate.answer?.type === AnswerType.FinancialFoundation)!;
        const { incomeTax: _tax, incomeTaxRate: _rate, ...saved } = legacy.business.getResponse(section.number) as Record<string, unknown>;
        legacy.business.saveResponse(section.number, saved);
        const before = businessForecast(legacy).forecast;
        const after = businessForecast(taxed("Lumen", "")).forecast;
        expect(after.profitAndLoss).toEqual(before.profitAndLoss);
        expect(after.balanceSheet).toEqual(before.balanceSheet);
        expect(after.cashFlow).toEqual(before.cashFlow);
        expect(after.notes).toEqual(before.notes);
    });

    test("pass-through: no tax at business level, net profit is the profit before tax", () => {
        const { forecast } = businessForecast(taxed("Quillfield", "pass-through"));
        const rows = forecast.profitAndLoss.rows;
        expect(rowOf(rows, "Income tax")).toMatchObject({ text: "None at business level" });
        expect(rowOf(rows, "Net profit")!.values).toEqual(rowOf(rows, "Profit before tax")!.values);
        expect(rowOf(forecast.balanceSheet.rows, "Income tax payable")).toBeUndefined();
        expect(forecast.notes.join(" ")).toContain("pass-through");
    });

    test.each(["Lumen", "Quillfield"] as const)("%s at 25 percent: tax on each year's profit, accrued, and paid the next year", (which) => {
        const { forecast } = businessForecast(taxed(which, "rate", "25"));
        const pl = forecast.profitAndLoss.rows;
        const before = rowOf(pl, "Profit before tax")!.values;
        // Named by the legal form: a UK Ltd pays Corporation tax (HMRC); a US sole proprietor's is income tax (IRS).
        const taxName = which === "Lumen" ? "Corporation tax" : "Income tax";
        const tax = rowOf(pl, taxName)!.values;
        const net = rowOf(pl, "Net profit")!.values;
        expect(rowOf(pl, taxName)!.text).toBeUndefined();

        // Per plan year: 25% of the profit before tax less the earlier years' losses carried forward (Questions 20 s31): all of a year's profit in
        // the UK (HMRC), at most 80% of it in the United States (IRS, Publication 536).
        const cap = which === "Quillfield" ? 0.8 : 1;
        let pool = 0;
        const taxableYears = yearTotals(before).map(amount => {
            if (amount <= 0) {
                pool += -amount;
                return 0;
            }
            const relief = Math.min(pool, amount * cap);
            pool -= relief;
            return amount - relief;
        });
        const expected = taxableYears.map(amount => amount * 0.25);
        yearTotals(tax).forEach((amount, year) => expect(amount).toBeCloseTo(expected[year], 6));
        // Each example has a year with profit: taxed, or (Lumen since 2026-12-28, its workshops at about 14 places a month) wholly covered by the
        // earlier years' losses, so the rule's relief is tested too.
        expect(yearTotals(before).some(amount => amount > 0), "a year with profit").toBe(true);
        expect(expected.some(amount => amount > 0), "a year with profit to tax").toBe(which === "Quillfield");
        // Accrued on the year-to-date profit after the losses held at the year's start: none while the year is still at a loss.
        let toDate = 0;
        let taxToDate = 0;
        let held = 0;
        tax.forEach((amount, month) => {
            if (month % 12 === 0) {
                const year = month / 12;
                const totals = yearTotals(before).slice(0, year);
                held = 0;
                totals.forEach((total, earlier) => { held += total <= 0 ? -total : -(total - taxableYears[earlier]); });
                toDate = 0;
                taxToDate = 0;
            }
            toDate += before[month];
            taxToDate += amount;
            const relief = toDate <= 0 ? 0 : Math.min(held, toDate * cap);
            expect(taxToDate).toBeCloseTo(Math.max(0, toDate - relief) * 0.25, 6);
            expect(net[month]).toBeCloseTo(before[month] - amount, 6);
        });

        // Paid in cash in the first month of the next plan year; the last year's is still owed.
        const paid = rowOf(forecast.cashFlow.rows, taxName + " paid")?.values ?? forecast.months.map(() => 0);
        const payable = rowOf(forecast.balanceSheet.rows, taxName + " payable")?.values ?? forecast.months.map(() => 0);
        paid.forEach((amount, month) => {
            const due = month % 12 === 0 && month > 0 ? expected[month / 12 - 1] : 0;
            expect(amount).toBeCloseTo(-due, 6);
        });
        expected.forEach((amount, year) => expect(payable[year * 12 + 11]).toBeCloseTo(amount, 6));

        // The balance sheet still balances.
        const sheet = (label: string) => rowOf(forecast.balanceSheet.rows, label)!;
        forecast.months.forEach((_month, index) =>
            expect(sheet("Total assets").values[index]).toBeCloseTo(sheet("Total liabilities and equity").values[index], 6));
        expect(sheet("Total assets").opening).toBeCloseTo(sheet("Total liabilities and equity").opening!, 6);

        // The cash flow still reconciles: activities add up, and cash rolls forward.
        const cash = forecast.cashFlow.rows;
        const change = rowOf(cash, "Net change in cash")!.values;
        const totals = cash.filter(entry => /^Net cash/.test(entry.label));
        forecast.months.forEach((_month, index) => {
            expect(change[index]).toBeCloseTo(totals.reduce((sum, entry) => sum + entry.values[index], 0), 6);
            expect(rowOf(cash, "Cash at end of period")!.values[index])
                .toBeCloseTo(rowOf(cash, "Cash at start of period")!.values[index] + change[index], 6);
        });
        const untaxed = businessForecast(taxed(which, "")).forecast.cashFlow.rows;
        expect(added(rowOf(cash, "Net cash from operating activities")!.values))
            .toBeCloseTo(added(rowOf(untaxed, "Net cash from operating activities")!.values) + added(paid), 6);

        // What is kept in the business is after tax.
        if (forecast.profitKept) {
            expect(rowOf(forecast.profitKept.rows, "Profit for the period (after tax)")!.values).toEqual(net);
        }

        const notes = forecast.notes.join(" ");
        expect(notes).toContain("25%");
        expect(notes).toContain("a loss is carried forward against the later years' profits");
        if (which === "Quillfield") {
            expect(notes).toContain("up to 80% of a year's profit (IRS)");
        }
        expect(notes).toContain("paid in the first month of the following plan year");
        expect(notes).toContain("before " + taxName.toLowerCase());
    });

    test("the Business System export says which basis is used", () => {
        const all = taxed("Quillfield", "rate", "21");
        const md = new MarkdownExporter().toMarkdown(all.business, "Foundation", buildExportContent(all.business, "Foundation"));
        expect(md).toContain("Income tax is estimated at 21% of each plan year's profit, after the earlier years' losses.");
        const through = taxed("Quillfield", "pass-through");
        expect(new MarkdownExporter().toMarkdown(through.business, "Foundation", buildExportContent(through.business, "Foundation")))
            .toContain("No income tax at business level (pass-through).");
    });

});
