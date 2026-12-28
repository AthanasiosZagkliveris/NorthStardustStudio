import { describe, expect, test } from "vitest";
import { InterviewSession } from "../../interview";
import { businessForecast, financialPlan, fundingRequest } from "../BusinessDocuments.ts";
import { frameworkRegistry } from "../FrameworkRegistry.ts";
import { MarkdownExporter } from "../export/MarkdownExporter.ts";
import lumenText from "../../../data/examples/lumen-and-loom-studio.json?raw";
import quillfieldText from "../../../data/examples/quillfield-automation-llc.json?raw";

/*
    THE FINANCIAL CARDS AGREE WITH THE FORECAST (owner's go 2026-12-28, "Check Costs, Revenue & Funding figures", errors 1 to 3; Questions 20 s1,
    s18 and s21): each card counts what the Financial Forecast counts, so that the same plan gives the same cash wherever it is read.
    1. The Stress Test's "As planned" is the plan Break Even and the forecast show: its fees, commissions, employer costs and the equipment's wear in it.
    2. The Funding Need's first-year months are the forecast's net change in cash: channel fees counted, the opening stock counted once.
    3. A yearly cost paid before the opening is paid in full then: the part not yet used is a prepaid expense in the Establishment need.
*/

type Example = { name: string; systems: Record<string, Parameters<typeof InterviewSession.fromJSON>[0]> };

function sessionsOf(text: string) {
    const example = JSON.parse(text) as Example & { globalSettings?: unknown };
    const load = (number: number, id: string) => InterviewSession.fromJSON(example.systems[String(number)], frameworkRegistry.getFramework(id));
    return { identity: load(1, "identity"), brand: load(2, "brand"), business: load(3, "business"), strategy: load(4, "strategy"), organisationName: example.name, globalSettings: example.globalSettings };
}

const money = (cell: string) => Number(cell.replace(/[£$,\s]/g, "").replace(/^-/, "-"));
const rowsOf = (markdown: string, first: RegExp) => markdown.split("\n").filter(line => first.test(line)).map(line => line.split(" | ").map(cell => cell.replace(/^\| | \|$/g, "").trim()));

/** The forecast's cash at the end of each month, and its net change in cash, by month label. */
function forecastCash(sessions: ReturnType<typeof sessionsOf>) {
    const { forecast } = businessForecast(sessions);
    const row = (label: string) => forecast.cashFlow.rows.find(entry => entry.label === label)!.values;
    const end = row("Cash at end of period");
    const change = row("Net change in cash");
    const lowest = end.reduce((low, amount, index) => amount < low.amount ? { amount, label: forecast.months[index] } : low, { amount: Infinity, label: "" });
    return { months: forecast.months, change, lowest };
}

describe("the financial cards count what the forecast counts", () => {

    test("Lumen: the Stress Test's As planned is the plan's own break even and lowest cash", () => {
        const sessions = sessionsOf(lumenText);
        const plan = new MarkdownExporter().toMarkdown(sessions.business, "Foundation", financialPlan(sessions));
        const [planned] = rowsOf(plan, /^\| As planned \|/);
        expect(planned[1]).toBe("Nov 2025 (Month 10)");
        expect(plan).toContain("- Expected break even: Nov 2025 (Month 10)");
        const { lowest } = forecastCash(sessions);
        expect(planned[2]).toBe((lowest.amount < 0 ? "-£" : "£") + Math.abs(Math.round(lowest.amount)).toLocaleString("en-GB") + ", " + lowest.label);
    });

    test("Lumen: the Funding Need's months before any funding arrives are the forecast's net change in cash", () => {
        const sessions = sessionsOf(lumenText);
        const plan = new MarkdownExporter().toMarkdown(sessions.business, "Foundation", financialPlan(sessions));
        const { months, change } = forecastCash(sessions);
        const operating = rowsOf(plan, /^\| (Apr|May|Jun|Jul|Aug|Sep) 2025 \| £/);
        expect(operating).toHaveLength(6);
        operating.forEach(row => {
            const index = months.indexOf(row[0]);
            expect(index, row[0]).toBeGreaterThan(-1);
            expect(Math.abs(money(row[5]) - Math.round(change[index])), row[0]).toBeLessThanOrEqual(1);
        });
    });

    test("Quillfield: the cyber insurance paid a year ahead before the opening is a prepaid expense, and the gap is the forecast's shortfall and the contingency", () => {
        const sessions = sessionsOf(quillfieldText);
        const request = new MarkdownExporter().toMarkdown(sessions.business, "Foundation", fundingRequest(sessions));
        const plan = new MarkdownExporter().toMarkdown(sessions.business, "Foundation", financialPlan(sessions));
        expect(request).toMatch(/^\| Prepaid expenses \| \$1,406 \|/m);
        expect(plan).toMatch(/^\| Establishment \| \$10,862 \|.*Prepaid expenses \$1,406/m);
        const contingency = money(/Startup Contingency Fund \(10%\) (\$[\d,]+)/.exec(plan)![1]);
        const gap = money(/funding gap of (\$[\d,]+)/.exec(request)?.[1] ?? /^\| Funding gap \| (\$[\d,]+)/m.exec(request)![1]);
        const { lowest } = forecastCash(sessions);
        expect(Math.abs(gap - contingency - Math.round(-lowest.amount))).toBeLessThanOrEqual(1);
    });

});
